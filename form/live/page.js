// FORM's front page. One phone, the app's own drawing (live.html), and you scroll through it.
{
// parts strangers' build doesn't have yet. Take a name out the day it does: lift (Strength's first page), yours (picking a world)
const WAIT=['lift','yours'];WAIT.forEach(w=>document.querySelector(`[data-part=${w}]`)?.remove());
const $=i=>document.getElementById(i),live=$('live'),says=[...document.querySelectorAll('.say')],root=document.documentElement.style;
// one look all the way down: FORM by night. Only the world on the road changes, when they pick one
const WORLDS=[['form','FORM blue'],['miami','Miami'],['newyork','New York'],['norway','Norway'],['newport','Newport'],['coast','Coast'],['greece','Greece'],['desert','Desert']];
const STEPS=[{tab:'FORM'},{tab:'Week'},{part:'lift',tab:'Strength'},{tab:'FORM',h:-1,open:1},{tab:'FORM',walk:1},{part:'yours',tab:'FORM',h:null}].filter(s=>!WAIT.includes(s.part));
$('story').style.setProperty('--n',STEPS.length);
let ready=0,step=-1,hill=null,mine='form';
const tell=m=>ready&&live.contentWindow.postMessage({form:'show',...m},location.origin==='null'?'*':location.origin);
const wear=n=>document.querySelectorAll('#looks button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===n));
function scroll(){
 const box=$('story').getBoundingClientRect(),v=innerHeight,p=Math.max(0,-box.top/v),i=Math.min(STEPS.length-1,Math.round(p)),s=STEPS[i];
 if(i!==step){step=i;hill=null;says.forEach((e,k)=>{e.classList.toggle('on',k===i);e.inert=k!==i});tell({tab:s.tab,h:s.walk?-7:s.h,open:s.open})}
 // the page's own scroll walks the road, first run to race day
 if(s.walk){const h=Math.max(-7,Math.min(3,Math.round(-7+10*(p-i+.42)/.8)));if(h!==hill){hill=h;tell({h})}}
 $('dock').classList.toggle('off',box.bottom<v*.55)}
if($('looks')){$('looks').innerHTML=WORLDS.map(([k,n])=>`<button data-w="${k}" aria-pressed="false"><img src="/form/live/w-${k}.webp" alt="" width="58" height="58">${n}</button>`).join('');
$('looks').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;mine=b.dataset.w;wear(mine);tell({place:mine})})}
addEventListener('message',e=>{if(e.source!==live.contentWindow||!e.data||e.data.form!=='ready')return;ready=1;$('phone').classList.add('up');step=-1;scroll()});
let q=0;addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(()=>{q=0;scroll()})},{passive:true});addEventListener('resize',scroll);
// who sent them goes with them, and nothing else
const from=new URLSearchParams(location.search).get('from');if(/^[a-z_]{2,20}$/.test(from||''))document.querySelectorAll('[data-start]').forEach(a=>a.href+=(a.href.includes('?')?'&':'?')+'from='+from);
wear(mine);scroll();
}
