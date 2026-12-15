const motion = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !motion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrive');
      observer.unobserve(entry.target);
    }
  }, {threshold: .08});
  document.querySelectorAll('.chapter:not(.route)').forEach(section => observer.observe(section));
}
const preview = document.querySelector('.device');
function choose(group, update) {
  const buttons = [...group.querySelectorAll('button')];
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    update(i);
  }));
  group.hidden=false;
}
choose(preview.querySelector('.dock'),i=>{
  preview.querySelectorAll('.screen').forEach((panel,j)=>panel.hidden=i!==j);
});
choose(preview.querySelector('.switch'),i=>{
  preview.querySelectorAll('.menu').forEach((menu,j)=>menu.hidden=i!==j);
});
const road=preview.querySelector('.road');
const notes=[
  'Two weeks ago · 18 minutes of intervals. Last Thursday you added a minute to each rep.',
  'This week · 24 minutes of intervals. Open Week for the workout or Body for meals around training.',
  'Four weeks ahead · Half marathon. The intervals build time at a harder effort. Long runs build time on your feet.'
];
function focusWeek(i){
  road.dataset.stop=i;
  drawTo(i);
  preview.querySelector('.step').textContent=notes[i];
}
choose(road,focusWeek);
let start;
road.addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
road.addEventListener('touchend',e=>{
  if(!start)return;
  const dx=e.changedTouches[0].clientX-start.clientX;
  if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY)){
    road.querySelectorAll('button')[Math.max(0,Math.min(2,Number(road.dataset.stop)-Math.sign(dx)))].click();
  }
  start=null;
},{passive:true});

// Draw from today towards the chosen milestone, including backwards.
const journey=road.querySelector('.journey');
const path=road.querySelector('#route');
const length=path.getTotalLength();
function nearest(x,y){
  let at=0,best=Infinity;
  for(let d=0;d<=length;d+=2){
    const point=path.getPointAtLength(d);
    const error=(point.x-x)**2+(point.y-y)**2;
    if(error<best){best=error;at=d;}
  }
  return at;
}
const today=nearest(165,283);
const ends=[nearest(93,330),today,nearest(293,56)];
function drawTo(index){
  const end=ends[index];
  const dash=d=>'0 '+Math.min(d,today)+' '+Math.abs(d-today)+' '+(length+1);
  journey.setAttribute('stroke-dasharray',dash(end));
  journey.style.visibility=end===today?'hidden':'visible';
  journey.getAnimations?.().forEach(animation=>animation.cancel());
  if(motion.matches || !journey.animate || end===today)return;
  journey.animate([{strokeDasharray:dash(today)},{strokeDasharray:dash(end)}],
    {duration:650,easing:'cubic-bezier(.22,1,.36,1)'});
}
drawTo(1);
