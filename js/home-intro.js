/* Homepage only, once a visit. The head sets html.form-intro-wait when the intro is due (see index.html).
   Any touch, key or scroll ends it. Reduce Motion gets the still logo and the same handoff. If anything fails, the page simply shows. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('form-intro-wait')) return;
  var show = function () { root.classList.remove('form-intro-wait'); };
  try {
    if (!window.FORMIntro) { show(); return; }
    var host = document.createElement('div');
    host.style.cssText = 'position:fixed;inset:0;z-index:9999;pointer-events:none';
    document.body.appendChild(host);
    var under = [document.querySelector('.header'), document.querySelector('.hero-copy')].filter(Boolean);
    var events = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    var intro = window.FORMIntro.mount({
      host: host, fixed: true, groundColor: '#0B0B0B', ink: '#F4F2EC', pace: 'first',
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches, under: under,
      onEnd: function () { events.forEach(function (e) { removeEventListener(e, skip); }); intro.remove(); host.remove(); }
    });
    function skip() { intro.skip(); }
    window.__formIntro = 1;
    show();                                   // the intro's own ground covers the page from here
    events.forEach(function (e) { addEventListener(e, skip, { passive: true }); });
    intro.play(1);
  } catch (e) { show(); }
})();
