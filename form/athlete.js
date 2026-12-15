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
// Example plan. The athlete's position stays fixed when a different week is selected.
const stage = document.querySelector('.bendstage');
const lane = stage.querySelector('.lane');
const stones = stage.querySelectorAll('circle');
[.16,.67,.89].forEach((fraction,i)=>{
  const point=lane.getPointAtLength(lane.getTotalLength()*fraction);
  stones[i].setAttribute('cx',point.x);
  stones[i].setAttribute('cy',point.y);
});
const switcher=document.querySelector('.switch');
const weeks=[
 ['Two weeks ago · 5K','Week 8','80 min easy'],
 ['This week · Sunday’s long run','Sunday','80 min easy'],
 ['Four weeks ahead · Half marathon','Week 12','Half marathon']
];
const buttons=switcher.querySelectorAll('button');
buttons.forEach((button,index)=>button.addEventListener('click',()=>{
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  stones.forEach((stone,i)=>stone.classList.toggle('lit',i===index));
  document.querySelector('.milestone').textContent=weeks[index][0];
  stage.querySelector('.ahead b').textContent=weeks[index][1];
  stage.querySelector('.ahead').lastChild.textContent=weeks[index][2];
}));
switcher.hidden=false;
if ('IntersectionObserver' in window && !motion.matches) {
  const once=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){
      stage.classList.add('play');
      once.disconnect();
    }
  },{threshold:.26});
  once.observe(stage);
}
