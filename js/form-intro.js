/* The FORM intro: the curve runs, the word lands with it, the logo rests, and the page comes through it.
   Chosen by Brice on Dec 25 2026 (FORM-iOS docs/next/intro/SPEC.md, DECISIONS C97). The app's opening uses the same motion.
   This file is that page's intro.js, unchanged below this line. Do not tune it here: change it there and copy it over. */
/* FORM intro · Taking shape.
   The curve forms along its own length, the word arrives on the same breath, the logo rests, and the page comes through it.
   One file. The app drawing and speedandform.com both load it, so there is one motion to keep.
   The shape is the logo file's own (docs/next/growth/source/form.svg): the band is built between that file's two edges,
   so when it is whole it is the logo exactly. Nothing here redraws it. */
(function () {
  const NS = 'http://www.w3.org/2000/svg', S = .0826446281, RX = 270, RY = 367;
  const CURVE = 'M 270 567 H 347.5 C 516.7 567 490.2 367 706.6 367 H 754 V 457 H 705.9 C 527.5 457 555.5 657 353.9 657 H 270 Z';
  const WORD = ['M49 2H65V5.85H53.6V10.5H63.35V14.3H53.6V22H49Z',
    'M77 1.6C83.3 1.6 87.55 5.8 87.55 12S83.3 22.4 77 22.4 66.45 18.2 66.45 12 70.7 1.6 77 1.6ZM77 5.6C73.35 5.6 71.2 8.1 71.2 12S73.35 18.4 77 18.4 82.8 15.9 82.8 12 80.65 5.6 77 5.6Z',
    'M90.4 2H99.5C104.55 2 107.45 4.45 107.45 8.65 107.45 11.6 105.9 13.65 103.3 14.65L108.5 22H103.05L98.55 15.35H95V22H90.4ZM95 5.8V11.6H99.25C101.55 11.6 102.8 10.55 102.8 8.7S101.55 5.8 99.25 5.8Z',
    'M111 22V2H117L123.4 15.45 129.7 2H135.6V22H131.2V8.9L125 22H121.65L115.4 8.9V22Z'].join('');
  const LOCK = { w: 136, h: 24, wx: 49, ww: 86.6, th: 90 * S };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, p) => a + (b - a) * p, seg = (t, a, d) => clamp((t - a) / d);
  const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  function bez(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const fx = t => ((ax * t + bx) * t + cx) * t, fy = t => ((ay * t + by) * t + cy) * t, dx = t => (3 * ax * t + 2 * bx) * t + cx;
    return x => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x; for (let i = 0; i < 8; i++) { const e = fx(t) - x; if (Math.abs(e) < 1e-5) break; const d = dx(t); if (Math.abs(d) < 1e-6) break; t -= e / d; } return fy(t); };
  }
  const HOUSE = bez(.22, .61, .36, 1), SOFT = bez(.3, .0, .2, 1), LAND = bez(.16, .84, .3, 1);

  // The band, sampled between the logo's own two edges: middle point and half-width at each step along it.
  const SAMPLES = (() => {
    const u = (x, y) => [(x - RX) * S, (y - RY) * S], cub = (p, t) => { const m = 1 - t; return [0, 1].map(i => m * m * m * p[0][i] + 3 * m * m * t * p[1][i] + 3 * m * t * t * p[2][i] + t * t * t * p[3][i]); };
    const top = [[347.5, 567], [516.7, 567], [490.2, 367], [706.6, 367]].map(p => u(...p)), bot = [[353.9, 657], [555.5, 657], [527.5, 457], [705.9, 457]].map(p => u(...p));
    const pts = [], add = (a, b) => pts.push({ m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], h: [(a[0] - b[0]) / 2, (a[1] - b[1]) / 2] });
    for (let i = 0; i < 14; i++) add([lerp(0, top[0][0], i / 14), top[0][1]], [lerp(0, bot[0][0], i / 14), bot[0][1]]);
    for (let i = 0; i <= 120; i++) add(cub(top, i / 120), cub(bot, i / 120));
    for (let i = 1; i <= 10; i++) add([lerp(top[3][0], 40, i / 10), top[3][1]], [lerp(bot[3][0], 40, i / 10), bot[3][1]]);
    let L = 0; pts.forEach((p, i) => { if (i) L += Math.hypot(p.m[0] - pts[i - 1].m[0], p.m[1] - pts[i - 1].m[1]); p.s = L; });
    return { pts, L };
  })();

  // The feel. Each is the same gesture; only the craft differs. 'stride' is the one FORM uses.
  const FEEL = {
    stride: { ease: [.42, 0, .14, 1], nose: [.5, 1.9], form: 700, word: .64, wordD: 500, carry: 1.7, drift: .016, lean: .07 },   // gathers, lets go through the climb, lands soft
    pour: { ease: [.42, 0, .3, 1], nose: [.5, .9], form: 760, word: .7, wordD: 480, carry: 1.2, drift: .012, lean: 0 },        // even, round, like filling a channel
    thread: { ease: [.45, 0, .16, 1], nose: [1.2, 7.5], form: 720, word: .6, wordD: 520, carry: 1.7, drift: .016, lean: .1 },    // a fine point leads, the weight follows
    breath: { ease: [.7, 0, .1, 1], nose: [.55, 2.2], form: 940, word: .68, wordD: 560, carry: 2.2, drift: .02, lean: .07 },     // long in, long out
    cut: { ease: [.3, 0, .1, 1], nose: [.04, .04], form: 520, word: .55, wordD: 380, carry: 1, drift: .008, lean: 0 },         // a square edge, quick
  };
  const PACE = { daily: [.68, 170, 340], first: [1, 340, 460], film: [1.5, 700, 620] };                              // motion scale, rest, handoff (ms)

  function times(feel, pace) {
    const F = FEEL[feel] || FEEL.stride, P = PACE[pace] || PACE.first, T = { f0: 50 * P[0], fD: F.form * P[0] };
    T.w0 = T.f0 + F.word * T.fD; T.wD = F.wordD * P[0]; T.set = Math.max(T.f0 + T.fD, T.w0 + T.wD); T.a0 = T.set + P[1]; T.aD = P[2]; T.end = T.a0 + T.aD; return T;
  }

  function mount(o) {
    const host = o.host, W = host.clientWidth, H = host.clientHeight, f = n => (+n).toFixed(2);
    const F = FEEL[o.feel] || FEEL.stride, T = times(o.feel, o.pace), EASE = bez(...F.ease);
    const bw = Math.round(Math.min(W * (o.size || .46), 210)), k = bw / LOCK.w, bx = (W - bw) / 2, by = H * (o.at || .455) - 12 * k, cx = W / 2, cy = by + 12 * k;
    const ink = o.ink || '#161916', uid = 'fi' + Math.random().toString(36).slice(2, 7);
    const ov = document.createElement('div'); ov.className = 'form-intro'; ov.setAttribute('aria-hidden', 'true');
    ov.style.cssText = `position:${o.fixed ? 'fixed' : 'absolute'};inset:0;z-index:${o.z || 90};pointer-events:none;overflow:hidden`;
    const base = document.createElement('div'); base.style.cssText = `position:absolute;inset:0;background-color:${o.groundColor || 'transparent'};background-image:${o.groundImage || 'none'}`; ov.appendChild(base);
    const svg = el('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }); svg.style.cssText = 'position:absolute;left:0;top:0;overflow:visible'; ov.appendChild(svg);
    const defs = el('defs', {}, svg), stage = el('g', {}, svg), lock = el('g', { transform: `translate(${f(bx)} ${f(by)}) scale(${k})` }, stage);
    const tipG = el('radialGradient', { id: uid + 'r' }, defs); el('stop', { offset: 0, 'stop-color': o.light || '#fff', 'stop-opacity': .9 }, tipG); el('stop', { offset: 1, 'stop-color': o.light || '#fff', 'stop-opacity': 0 }, tipG);
    const band = el('path', { fill: ink }, lock), exact = el('path', { d: CURVE, fill: ink, transform: `scale(${S}) translate(${-RX} ${-RY})`, visibility: 'hidden' }, lock);
    const lit = o.light ? el('circle', { r: LOCK.th * 1.5, fill: `url(#${uid}r)`, opacity: 0 }, lock) : null; if (lit) lit.style.mixBlendMode = 'screen';
    const wg = el('linearGradient', { id: uid + 'g', gradientUnits: 'userSpaceOnUse', x1: 0, x2: 1, y1: 0, y2: 0 }, defs); el('stop', { offset: 0, 'stop-color': '#fff' }, wg); el('stop', { offset: 1, 'stop-color': '#000' }, wg);
    const mask = el('mask', { id: uid + 'm', maskUnits: 'userSpaceOnUse', x: 40, y: -4, width: 104, height: 32 }, defs), mrect = el('rect', { x: 40, y: -4, width: 104, height: 32, fill: `url(#${uid}g)` }, mask);
    const word = el('path', { d: WORD, fill: ink, 'fill-rule': 'evenodd' }, el('g', { mask: `url(#${uid}m)` }, lock));
    host.appendChild(ov);
    const under = o.under || [], P = SAMPLES.pts, L = SAMPLES.L, th = LOCK.th; let done = false;
    const speed = x => { const d = .012; return (EASE(clamp(x + d)) - EASE(clamp(x - d))) / (2 * d); }, vmax = (() => { let m = 0; for (let i = 0; i <= 200; i++) m = Math.max(m, speed(i / 200)); return m; })();

    function shape(q, tau, lean = 1) {                                   // the band filled to length q, its leading end a nose tau long
      const up = [], dn = []; let tip = null;
      for (let i = 0; i < P.length; i++) {
        const p = P[i], x = (q - p.s) / tau; if (x <= 0) { const a = P[i - 1] || p, r = clamp((q - a.s) / Math.max(1e-6, p.s - a.s)); tip = [lerp(a.m[0], p.m[0], r), lerp(a.m[1], p.m[1], r)]; break; }
        const back = clamp((q - p.s) / (th * 4)), g = (x >= 1 ? 1 : Math.sqrt(1 - (1 - x) * (1 - x))) * lerp(lean, 1, back * back); up.push(f(p.m[0] + p.h[0] * g) + ',' + f(p.m[1] + p.h[1] * g)); dn.push(f(p.m[0] - p.h[0] * g) + ',' + f(p.m[1] - p.h[1] * g));
      }
      if (!up.length) return { d: '', tip: P[0].m }; return { d: 'M' + up.join('L') + (tip ? 'L' + f(tip[0]) + ',' + f(tip[1]) : '') + 'L' + dn.reverse().join('L') + 'Z', tip: tip || P[P.length - 1].m };
    }
    function seek(t) {
      const still = !!o.reduced, x = still ? 1 : seg(t, T.f0, T.fD), v = still ? 0 : speed(x) / vmax, tau = th * lerp(F.nose[0], F.nose[1], v), q = EASE(x) * (L + th * F.nose[0] + .02);
      const whole = x >= 1, touch = th * .62 * Math.min(1, x * 9 + (t > 0 ? .55 : 0)), sh = whole ? null : shape(Math.max(q, touch), Math.max(.02, tau), 1 - F.lean * v);
      band.setAttribute('opacity', f(still ? 1 : seg(t, 0, T.f0 + 45)));
      band.setAttribute('visibility', whole ? 'hidden' : 'visible'); exact.setAttribute('visibility', whole ? 'visible' : 'hidden'); if (sh) band.setAttribute('d', sh.d);
      if (lit) { const a = still ? 0 : Math.sin(Math.PI * clamp(x)) ** .7 * (o.lightAmount || .5); lit.setAttribute('opacity', f(a)); if (sh) { lit.setAttribute('cx', f(sh.tip[0])); lit.setAttribute('cy', f(sh.tip[1])); } }
      // the word arrives on the same breath: one soft edge crossing it, the letters settling the way the curve was going
      const w = still ? seg(t, 0, 200) : LAND(seg(t, T.w0, T.wD)), feather = 24, wx = lerp(LOCK.wx - feather - F.carry - 3, LOCK.wx + LOCK.ww + 1, w);
      wg.setAttribute('x1', f(wx)); wg.setAttribute('x2', f(wx + feather)); word.setAttribute('transform', `translate(${f(-(1 - w) * F.carry)} 0)`);
      if (still) { exact.setAttribute('opacity', seg(t, 0, 200)); }
      // everything eases toward rest, then leaves the way it was heading: forward
      const out = seg(t, T.a0, T.aD), sc = lerp(1 + F.drift, 1, SOFT(seg(t, 0, T.set)));
      stage.setAttribute('transform', `translate(${f(cx)} ${f(cy)}) scale(${sc.toFixed(4)}) translate(${f(-cx)} ${f(-cy)})`);
      stage.setAttribute('opacity', f(1 - SOFT(clamp(out / .52))));
      base.style.opacity = f(1 - HOUSE(seg(t, T.a0 + T.aD * .08, T.aD * .8)));
      const pg = HOUSE(seg(t, T.a0 + T.aD * .3, T.aD * .7));
      under.forEach(n => { n.style.opacity = pg >= 1 ? '' : f(pg); n.style.scale = pg < 1 && !still ? lerp(1.012, 1, pg).toFixed(4) : ''; if (o.focus) n.style.filter = pg < 1 && !still ? `blur(${f((1 - pg) * 4)}px)` : ''; });
      const over = t >= T.end; if (over !== done) { done = over; ov.style.display = over ? 'none' : ''; if (over && o.onEnd) o.onEnd(); }
    }
    let skipAt = 0;
    function play(rate = 1) { const s = performance.now(); const fr = n => { let t = (n - s) * rate; if (skipAt) t = Math.max(t, T.a0 + (n - skipAt)); seek(t); if (t < T.end + 40) requestAnimationFrame(fr); }; requestAnimationFrame(fr); }
    function skip() { if (!skipAt) skipAt = performance.now(); }                   // any touch: straight to the page
    function remove() { under.forEach(n => { n.style.opacity = n.style.scale = n.style.filter = ''; }); ov.remove(); }
    seek(0);
    return { seek, play, skip, remove, T, el: ov };
  }
  window.FORMIntro = { mount, times, FEEL, PACE, LOCK };
})();
