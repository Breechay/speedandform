// FORM's front page. One phone, the app's own drawing (live.html), and you scroll through it.
{
// parts strangers' build doesn't have yet. Take a name out the day it does: lift (Strength's first page), yours (picking a world)
const WAIT=['lift','yours'];WAIT.forEach(w=>document.querySelector(`[data-part=${w}]`)?.remove());
const $=i=>document.getElementById(i),live=$('live'),says=[...document.querySelectorAll('.say')],root=document.documentElement.style;
// one look all the way down: FORM by night. Only the world on the road changes, when they pick one
const WORLDS=[['form','FORM blue'],['miami','Miami'],['newyork','New York'],['norway','Norway'],['newport','Newport'],['coast','Coast'],['greece','Greece'],['desert','Desert']];
const STEPS=[{tab:'Week',week:'first1',still:0},{tab:'Week',week:'first2',down:176,still:1},{part:'lift',tab:'Strength'},{tab:'FORM',h:-1,open:1,still:2},{tab:'FORM',walk:1,still:3},{part:'yours',tab:'FORM',h:null}].filter(s=>!WAIT.includes(s.part));
$('story').style.setProperty('--n',STEPS.length);
let ready=0,step=-1,hill=null,mine='form';
const tell=m=>ready&&live.contentWindow.postMessage({form:'show',...m},location.origin==='null'?'*':location.origin);
const wear=n=>document.querySelectorAll('#looks button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.w===n));
// a picture of each part stands in the phone until the drawing is ready, and stays if it never is
let late=0;const still=()=>{const n=STEPS[step]?.still;if(!ready&&n!=null&&(n||late))$('still').src='/form/live/still-'+n+'.jpg'};
function scroll(){
 const box=$('story').getBoundingClientRect(),v=innerHeight,p=Math.max(0,-box.top/v),i=Math.min(STEPS.length-1,Math.round(p)),s=STEPS[i];
 if(i!==step){step=i;hill=null;says.forEach((e,k)=>{e.classList.toggle('on',k===i);e.querySelector('button')&&(e.inert=k!==i)});tell({tab:s.tab,week:s.week||'',down:innerWidth<860&&s.down||0,h:s.walk?-7:s.h,open:s.open});still()}
 // the page's own scroll walks the road, first run to race day
 if(s.walk){const h=Math.max(-7,Math.min(3,Math.round(-7+10*(p-i+.42)/.8)));if(h!==hill){hill=h;tell({h})}}
 $('dock').classList.toggle('off',box.bottom<v*.55)}
if($('looks')){$('looks').innerHTML=WORLDS.map(([k,n])=>`<button data-w="${k}" aria-pressed="false"><img src="/form/live/w-${k}.webp" alt="" width="58" height="58">${n}</button>`).join('');
$('looks').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;mine=b.dataset.w;wear(mine);tell({place:mine})})}
addEventListener('message',e=>{if(e.source!==live.contentWindow||!e.data||e.data.form!=='ready')return;ready=1;$('phone').classList.add('up');step=-1;scroll()});
let q=0;addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(()=>{q=0;scroll()})},{passive:true});addEventListener('resize',scroll);
// who sent them, and which picture they tapped, go with them. Nothing else does
const q0=new URLSearchParams(location.search),go=['from','ad'].filter(k=>/^[a-z0-9_]{2,24}$/.test(q0.get(k)||'')).map(k=>k+'='+q0.get(k)).join('&');
if(go)document.querySelectorAll('[data-start]').forEach(a=>a.href+=(a.href.includes('?')?'&':'?')+go);
setTimeout(()=>{late=1;still()},4500);
wear(mine);scroll();
}
