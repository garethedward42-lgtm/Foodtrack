package uk.co.nexdesk.desktop;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.util.Base64;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

@CapacitorPlugin(name = "AppLauncher")
public class AppLauncherPlugin extends Plugin {
  @PluginMethod
  public void getApps(PluginCall call) {
    Intent query = new Intent(Intent.ACTION_MAIN, null);
    query.addCategory(Intent.CATEGORY_LAUNCHER);
    PackageManager pm = getContext().getPackageManager();
    List<ResolveInfo> matches = pm.queryIntentActivities(query, 0);
    Collections.sort(matches, new Comparator<ResolveInfo>() {
      @Override public int compare(ResolveInfo a, ResolveInfo b) {
        return a.loadLabel(pm).toString().compareToIgnoreCase(b.loadLabel(pm).toString());
      }
    });
    JSArray apps = new JSArray();
    for (ResolveInfo info : matches) {
      String packageName = info.activityInfo.packageName;
      if (packageName.equals(getContext().getPackageName())) continue;
      JSObject item = new JSObject();
      item.put("packageName", packageName);
      item.put("name", info.loadLabel(pm).toString());
      item.put("icon", iconData(info.loadIcon(pm)));
      apps.put(item);
    }
    JSObject result = new JSObject();
    result.put("apps", apps);
    call.resolve(result);
  }

  @PluginMethod
  public void launchApp(PluginCall call) {
    String packageName = call.getString("packageName");
    if (packageName == null || packageName.isEmpty()) {
      call.reject("A package name is required");
      return;
    }
    Intent launch = getContext().getPackageManager().getLaunchIntentForPackage(packageName);
    if (launch == null) {
      call.reject("This app cannot be launched");
      return;
    }
    launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    getContext().startActivity(launch);
    call.resolve();
  }

  private String iconData(Drawable drawable) {
    int width = Math.max(1, drawable.getIntrinsicWidth());
    int height = Math.max(1, drawable.getIntrinsicHeight());
    Bitmap bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888);
    Canvas canvas = new Canvas(bitmap);
    drawable.setBounds(0, 0, canvas.getWidth(), canvas.getHeight());
    drawable.draw(canvas);
    ByteArrayOutputStream output = new ByteArrayOutputStream();
    bitmap.compress(Bitmap.CompressFormat.PNG, 100, output);
    return "data:image/png;base64," + Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP);
  }
}
