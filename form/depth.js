// Keep the athlete, labels and road in one coordinate system.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const layers = [
    ['.opening-art', 'strong', 54],
    ['.opening-art', 'img', 16],
    ['.intro .road', 'strong', 48],
    ['.meal', 'img', -18],
    ['.lift', 'img', 20],
    ['#change figure', 'img', 16],
    ['.club', 'img', 24],
    ['.end', 'img', 24]
  ].flatMap(([selector, child, distance]) => {
    const frame = document.querySelector(selector);
    const art = frame?.querySelector(child);
    return art ? [{frame, art, distance}] : [];
  });
  let request = 0;
  function paint(){
    request = 0;
    const height = innerHeight;
    const factor = innerWidth < 780 ? .58 : 1;
    const bounds = layers.map(({frame}) => frame.getBoundingClientRect());
    layers.forEach(({art,distance},i) => {
      const {top,bottom} = bounds[i];
      if (bottom < -60 || top > height + 60) return;
      const offset = (height-top-bottom)/(height+bottom-top);
      art.style.setProperty('--drift', (factor*distance*offset).toFixed(2)+'px');
    });
  }
  function queue(){
    if (!request && !reduced.matches) request = requestAnimationFrame(paint);
  }
  function sync(){
    if (reduced.matches) {
      cancelAnimationFrame(request);
      request = 0;
      layers.forEach(({art})=>art.style.removeProperty('--drift'));
      return;
    }
    queue();
  }
  reduced.addEventListener('change',sync);
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue);
  addEventListener('pageshow',queue);
  sync();
})();
