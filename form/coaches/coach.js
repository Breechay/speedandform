const motion = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !motion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrive');
      observer.unobserve(entry.target);
    }
  }, {threshold: .08});
  document.querySelectorAll('.chapter').forEach(section => observer.observe(section));
}
const options = document.querySelector('.switch');
const sessions = [...document.querySelectorAll('#change dd')];
const weeks = [
  ['Long run · 80 min', 'Rest', 'Lower body', 'No session shown'],
  sessions.map(item => item.textContent)
];
options.hidden = false;
const buttons = [...options.querySelectorAll('button')];
buttons.forEach((button,index) => button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') === 'true') return;
  buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  sessions.forEach((item,i) => {
    const previous = weeks[1-index].indexOf(weeks[index][i]);
    const offset = previous < 0 ? 0 : sessions[previous].offsetTop - item.offsetTop;
    item.textContent = weeks[index][i];
    if (!motion.matches && item.animate) item.animate([
      {transform:'translateY('+offset+'px)', opacity:0}, {transform:'translateY(0)', opacity:1}
    ], {duration:450,easing:'cubic-bezier(.22,1,.36,1)'});
  });
}));
