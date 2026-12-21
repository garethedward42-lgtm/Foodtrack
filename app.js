import { BarcodeScanner, BarcodeFormat } from "@capacitor-mlkit/barcode-scanning";
const $=id=>document.getElementById(id);
const dateKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
let diary=JSON.parse(localStorage.getItem("foodtrack-diary")||"{}"),goal=Number(localStorage.getItem("foodtrack-goal")||2000),selected=null;
$("goal").value=goal;$("today").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});
const items=()=>diary[dateKey()]||[];
function save(){localStorage.setItem("foodtrack-diary",JSON.stringify(diary));localStorage.setItem("foodtrack-goal",String(goal));render()}
function n(v){return Number.isFinite(Number(v))?Number(v):0}
function fmt(v){return n(v).toFixed(1).replace(/\\.0$/,"")}
function render(){const list=items(),sum=k=>list.reduce((a,x)=>a+n(x[k]),0),kcal=sum("calories"),target=Math.max(1,goal);$("totalCalories").textContent=Math.round(kcal).toLocaleString();$("protein").textContent=fmt(sum("p"))+"g";$("carbs").textContent=fmt(sum("c"))+"g";$("fat").textContent=fmt(sum("f"))+"g";$("fibre").textContent=fmt(sum("fibre"))+"g";$("sugar").textContent=fmt(sum("sugar"))+"g";$("salt").textContent=fmt(sum("salt"))+"g";$("progress").style.width=Math.min(100,kcal/target*100)+"%";$("remaining").textContent=kcal<=target?Math.round(target-kcal).toLocaleString()+" kcal remaining":Math.round(kcal-target).toLocaleString()+" kcal over target";$("entries").innerHTML=list.length?list.map((x,i)=>'<div class="entry"><div><strong>'+esc(x.name)+'</strong><small>'+x.grams+'g · Protein '+fmt(x.p)+'g · Carbs '+fmt(x.c)+'g · Fat '+fmt(x.f)+'g</small></div><span class="kcal">'+Math.round(x.calories)+' kcal</span><button class="delete" data-i="'+i+'" aria-label="Delete '+esc(x.name)+'">×</button></div>').join(""):'<p class="empty">Nothing logged yet. Search for your first food above.</p>'}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function nutrients(p){const e=p.nutriments||{};return {calories:n(e["energy-kcal_100g"])||n(e["energy-kcal_value"]),p:n(e.proteins_100g),c:n(e.carbohydrates_100g),f:n(e.fat_100g),fibre:n(e.fiber_100g),sugar:n(e.sugars_100g),salt:n(e.salt_100g)}}
function searchResults(products){$("results").innerHTML="";products.forEach((p,i)=>{const b=document.createElement("button");b.type="button";b.className="result";const brand=p.brands? " · "+p.brands:"";b.textContent=(p.product_name||p.generic_name||"Unnamed food")+brand+" — "+(p.quantity||"nutrition per 100g");b.addEventListener("click",()=>choose(p));$("results").appendChild(b)})}
async function searchFood(q){$("status").textContent="Searching food database…";$("results").innerHTML="";try{const url="https://world.openfoodfacts.org/cgi/search.pl?search_terms="+encodeURIComponent(q)+"&search_simple=1&action=process&json=1&page_size=12&fields=product_name,generic_name,brands,quantity,nutriments";const r=await fetch(url);if(!r.ok)throw Error("Network response");const data=await r.json();const valid=(data.products||[]).filter(p=>p.product_name&&p.nutriments&&("energy-kcal_100g" in p.nutriments||"proteins_100g" in p.nutriments));if(!valid.length){$("status").textContent="No matching nutrition found. Try a brand or a more specific food name.";return}$("status").textContent="Choose the closest match. Check the product and portion.";searchResults(valid)}catch(e){$("status").textContent="Couldn't reach the food database. Check your internet connection, or try again shortly."}}
function choose(p){const t=nutrients(p);selected={name:p.product_name||p.generic_name,per100:t};$("selectedName").textContent=selected.name;$("grams").value=100;$("portionPanel").hidden=false;preview();$("portionPanel").scrollIntoView({behavior:"smooth",block:"nearest"})}
function preview(){if(!selected)return;const g=Math.max(1,n($("grams").value)||100),t=selected.per100,m=g/100;$("preview").textContent=Math.round(t.calories*m)+" kcal · Protein "+fmt(t.p*m)+"g · Carbs "+fmt(t.c*m)+"g · Fat "+fmt(t.f*m)+"g · Fibre "+fmt(t.fibre*m)+"g"}
$("searchForm").addEventListener("submit",e=>{e.preventDefault();searchFood($("search").value.trim())});$("grams").addEventListener("input",preview);
$("addSelected").addEventListener("click",()=>{if(!selected)return;const g=Math.max(1,n($("grams").value)||100),m=g/100,t=selected.per100;const item={name:selected.name,grams:g,calories:t.calories*m,p:t.p*m,c:t.c*m,f:t.f*m,fibre:t.fibre*m,sugar:t.sugar*m,salt:t.salt*m};(diary[dateKey()]??=[]).push(item);selected=null;$("portionPanel").hidden=true;$("status").textContent="Added to today's diary.";$("results").innerHTML="";$("search").value="";save()});
$("goal").addEventListener("change",e=>{goal=Math.max(1,n(e.target.value)||2000);save()});$("entries").addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(!b)return;items().splice(Number(b.dataset.i),1);save()});$("clear").addEventListener("click",()=>{if(confirm("Clear all food entries for today?")){diary[dateKey()]=[];save()}});render();
async function lookupBarcode(code){
 const clean=String(code||"").replace(/[^0-9]/g,"");
 if(!clean){$("status").textContent="Please scan or enter a product barcode.";return}
 $("status").textContent="Looking up barcode "+clean+"…";$("results").innerHTML="";
 try{
  const r=await fetch("https://world.openfoodfacts.org/api/v2/product/"+encodeURIComponent(clean)+".json?fields=product_name,generic_name,brands,quantity,nutriments");
  if(!r.ok)throw Error("Network response");
  const data=await r.json(),p=data.product;
  if(data.status!==1||!p||!p.nutriments){$("status").textContent="No nutrition record found for this barcode. Try searching by product name.";return}
  if(!p.product_name&&!p.generic_name)p.product_name="Barcode "+clean;
  $("status").textContent="Barcode found. Check the product and nutrition before adding.";
  choose(p);
 }catch(e){$("status").textContent="Couldn't look up this barcode. Check your internet connection and try again."}
}
$("lookupBarcode").addEventListener("click",()=>lookupBarcode($("barcodeInput").value));
$("barcodeInput").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();lookupBarcode(e.target.value)}});
$("scanBarcode").addEventListener("click",async()=>{
 try{
  const supported=await BarcodeScanner.isSupported();
  if(!supported){$("status").textContent="Barcode scanning isn't available on this device. Enter the barcode manually below.";return}
  const module=await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();
  if(!module){$("status").textContent="Preparing Google's barcode scanner. Please try Scan again in a moment.";await BarcodeScanner.installGoogleBarcodeScannerModule();return}
  const result=await BarcodeScanner.scan({formats:[BarcodeFormat.Ean13,BarcodeFormat.Ean8,BarcodeFormat.UpcA,BarcodeFormat.UpcE]});
  const code=result.barcodes&&result.barcodes[0]&&result.barcodes[0].rawValue;
  if(code){$("barcodeInput").value=code;await lookupBarcode(code)}else{$("status").textContent="No barcode detected. Please try again."}
 }catch(e){$("status").textContent="Scanner couldn't start. Check Google Play services, or enter the barcode manually."}
});
