const fs = require('fs');
const path = require('path');
const root = process.cwd();
const javaDir = path.join(root, 'android/app/src/main/java/uk/co/nexdesk/desktop');
fs.mkdirSync(javaDir, { recursive: true });
fs.copyFileSync(path.join(root, 'native/AppLauncherPlugin.java'), path.join(javaDir, 'AppLauncherPlugin.java'));
fs.writeFileSync(path.join(javaDir, 'MainActivity.java'), `package uk.co.nexdesk.desktop;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(AppLauncherPlugin.class);
    super.onCreate(savedInstanceState);
  }
}
`);
const manifestPath = path.join(root, 'android/app/src/main/AndroidManifest.xml');
let manifest = fs.readFileSync(manifestPath, 'utf8');
if (!manifest.includes('android.intent.category.LAUNCHER</category>')) {
  manifest = manifest.replace('<application', '<queries>\n    <intent>\n      <action android:name="android.intent.action.MAIN" />\n      <category android:name="android.intent.category.LAUNCHER" />\n    </intent>\n  </queries>\n  <application');
  fs.writeFileSync(manifestPath, manifest);
}
