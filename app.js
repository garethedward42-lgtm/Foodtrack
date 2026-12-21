const $=id=>document.getElementById(id);
const dateKey=()=>new Date().toISOString().slice(0,10);
let diary=JSON.parse(localStorage.getItem("foodtrack-diary")||"{}");
let goal=Number(localStorage.getItem("foodtrack-goal")||2000);
$("goal").value=goal;
$("today").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"});
const items=()=>diary[dateKey()]||[];
function save(){localStorage.setItem("foodtrack-diary",JSON.stringify(diary));localStorage.setItem("foodtrack-goal",String(goal));render()}
function render(){
 const list=items(),sum=k=>list.reduce((a,x)=>a+Number(x[k]||0),0);
 const kcal=sum("calories"),target=Math.max(1,goal);
 $("totalCalories").textContent=Math.round(kcal).toLocaleString();
 $("protein").textContent=sum("p").toFixed(1).replace(/\.0$/,"")+"g";
 $("carbs").textContent=sum("c").toFixed(1).replace(/\.0$/,"")+"g";
 $("fat").textContent=sum("f").toFixed(1).replace(/\.0$/,"")+"g";
 $("progress").style.width=Math.min(100,kcal/target*100)+"%";
 $("remaining").textContent=kcal<=target?Math.round(target-kcal).toLocaleString()+" kcal remaining":Math.round(kcal-target).toLocaleString()+" kcal over target";
 $("entries").innerHTML=list.length?list.map((x,i)=>'<div class="entry"><div><strong>'+escapeHtml(x.name)+'</strong><small>Protein '+x.p+'g · Carbs '+x.c+'g · Fat '+x.f+'g</small></div><span class="kcal">'+x.calories+' kcal</span></div>').join(""):'<p class="empty">Nothing logged yet. Add your first food above.</p>';
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("goal").addEventListener("change",e=>{goal=Math.max(1,Number(e.target.value)||2000);save()});
$("foodForm").addEventListener("submit",e=>{e.preventDefault();const item={name:$("foodName").value.trim(),calories:Number($("calories").value),p:Number($("p").value)||0,c:Number($("c").value)||0,f:Number($("f").value)||0};if(!item.name||item.calories<0)return;(diary[dateKey()]??=[]).push(item);e.target.reset();$("p").value=$("c").value=$("f").value=0;save()});
$("clear").addEventListener("click",()=>{if(confirm("Clear all food entries for today?")){diary[dateKey()]=[];save()}});
render();