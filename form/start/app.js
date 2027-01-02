// Your first week, on the web. Questions, the week, moving a run, keeping it, coming back.
// The rules are in engine.js and the words in copy.js: both are copies of FORM-iOS docs/next/first_week/engine.
// Health answers never leave this device and are never stored. Nothing personal goes in a URL.
import * as E from './engine.js';
import * as C from './copy.js';

const CONFIG = {
  keepUrl: 'https://pbgsjjegycacodiltbhn.supabase.co/functions/v1/form-first-week', // FORM keeps the week and gives its code. Never a health answer
  eventsUrl: 'https://pbgsjjegycacodiltbhn.supabase.co/functions/v1/form-first-week', // counts steps, never answers
  calendar: true,           // the week as a calendar file: the copy that outlives this browser
  openWeek: false, getForm: null,            // where the version that opens a web week is: the TestFlight link for the first ten, later the App Store
  appStore: 'https://apps.apple.com/us/app/speed-form/id6761313085',
  interestUrl: 'https://pbgsjjegycacodiltbhn.supabase.co/functions/v1/form-starting-point',
};
// The code is shown once there is somewhere to use it, or on a test walk (?walk).
// Opened from inside FORM (?app): the week goes straight back to it. Nothing about where to get the app.
const IN_APP = new URLSearchParams(location.search).has('app');
const APP = IN_APP || !!CONFIG.getForm || new URLSearchParams(location.search).has('walk');
const KEY = 'form.firstweek.v1';
const DAYS = E.DAYS;
const app = document.getElementById('app');
const pos = () => document.getElementById('pos');

// ---------------------------------------------------------------- icons (one runner glyph everywhere)
const I = {
  run: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle class="f" cx="12.7" cy="3.5" r="1.65"/><path d="M11.3 6.6L9.3 11.2M11.1 7.1l2.4 2.2 2.1-.9M11 7l-2.6.6-1.6 2M9.3 11.2l2.8 2-.6 3.8M9.3 11.2l-1.6 3.2-3.1.2"/></svg>',
  lift: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.6 10h8.8M5.6 6.4v7.2M14.4 6.4v7.2M2.9 8.2v3.6M17.1 8.2v3.6"/></svg>',
  off: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.6 12.1A6.1 6.1 0 0 1 7.9 4.4a6.1 6.1 0 1 0 7.7 7.7z"/></svg>',
  cls: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="7" cy="6.6" r="1.8"/><circle cx="13.4" cy="6.6" r="1.8"/><path d="M3.6 15.4c.3-2.7 1.6-4.1 3.4-4.1 1.300 0 2.300.700 2.900 2M10.200 15.400c.300-2.700 1.500-4.100 3.200-4.100s3 1.400 3.300 4.100"/></svg>',
  race: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3.6" y="4.4" width="12.8" height="11.2" rx="2"/><path d="M6.800 9.400h6.400M6.800 12.400h3.800"/></svg>',
  check: '<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10.500l3.200 3.200L15 6.800"/></svg>',
  far: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2.800 10h14M13 6l4.200 4-4.200 4"/></svg>',
  fast: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="11.200" r="5.600"/><path d="M10 11.200V8M8.400 3.200h3.200"/></svg>',
  go: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.500 10h13M12 5.500l4.500 4.500-4.500 4.500"/></svg>',
  less: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M4 14h20"/></svg>',
  more: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M4 14h20M14 4v20"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 5.500L8 12l6.500 6.500"/></svg>',
  look: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5"/><path d="M12.800 12.800L16.800 16.800"/></svg>',
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------- state
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const SOURCES = ['reddit', 'instagram', 'search', 'site', 'track', 'friend', 'instagram_ad', 'search_ad', 'creator', 'test']; // test: our own walks, never counted as people
function source() {
  const q = new URLSearchParams(location.search);
  const f = q.get('from');
  if (SOURCES.includes(f)) return f;
  if (!q.has('from') && q.get('utm_source') === 'google' && q.get('utm_medium') === 'profile') return 'search';
  return 'direct';
}
const store = {
  get() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } },
  set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } },
  clear() { try { localStorage.removeItem(KEY); } catch { /* private mode */ } },
};
const saved = store.get();
const metric = !/^en-(US|GB|LR|MM)/.test(navigator.language || 'en-US');
const S = {
  step: 0,
  a: { unit: metric ? 'km' : 'mi', days: [], liftDays: [], legDays: [], fixed: [] }, // answers that may be kept
  private: {},   // health answers and why they stopped: memory only, never stored, never sent
  plan: null,    // { answers, ops, weeks, done, kept, madeAt, source }
  stop: null,
  ...(saved && saved.v === 1 ? { started: true, step: saved.step || 0, a: saved.a || undefined, plan: saved.plan || null } : {}),
};
if (!S.a) S.a = { unit: metric ? 'km' : 'mi', days: [], liftDays: [], legDays: [], fixed: [] };
const resumed = !!(saved && !saved.plan && saved.step > 0);
function save() { sendChanges(); return store.set({ v: 1, step: S.step, a: S.a, plan: S.plan }); }
// A run moved after keeping: FORM's copy follows, until the week is in the app. Quiet if it fails; the next change sends all of them.
let changeTimer = null;
function sendChanges() {
  const p = S.plan;
  if (!CONFIG.keepUrl || !p || !p.token || p.sent === JSON.stringify(p.ops)) return;
  clearTimeout(changeTimer);
  changeTimer = setTimeout(flush, 900);
}
const behind = () => { const p = S.plan; return !!(CONFIG.keepUrl && p && p.kept && p.token && p.sent !== JSON.stringify(p.ops)); };
async function flush() {
    const p = S.plan; if (!behind()) return true;
    clearTimeout(changeTimer);
    const ops = JSON.stringify(p.ops);
    try { const r = await fetch(CONFIG.keepUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'update', token: p.token, ops: p.ops }) }); if (r.ok) { p.sent = ops; store.set({ v: 1, step: S.step, a: S.a, plan: S.plan }); } } catch { /* later */ }
    return !behind();
}
addEventListener('online', () => { flush(); });
// Kept on this phone, and FORM has never had it: it can be tried again whenever they come back.
let keeping = false; // FORM has been asked and hasn't answered: not a failure, and not to be asked twice
const unsent = () => !!(!keeping && CONFIG.keepUrl && S.plan && S.plan.kept && (!S.plan.token || S.plan.renew));
// Which step was reached, where they came from, and a random number for this visit. Never an answer, and never that someone was stopped.
const VISIT = (() => { try { return Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join(''); } catch { return null; } })();
function track(name, props) {
  if (new URLSearchParams(location.search).has('walk')) return; // our own test walks are never counted
  if (!CONFIG.eventsUrl || location.hostname !== 'speedandform.com') return; // previews and tests are not people
  const body = { action: 'event', name, source: (S.plan && S.plan.source) || source(), visit: VISIT };
  if (name === 'answered') body.props = { step: props.step };
  try { fetch(CONFIG.eventsUrl, { method: 'POST', body: JSON.stringify(body), keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(() => {}); } catch { /* counting must never break the page */ }
}

// ---------------------------------------------------------------- the questions
const GOALS = [['first', 'run my first miles'], ['farther', 'run farther'], ['faster', 'run faster'], ['race', 'race'], ['lift', 'plan runs around my lifts'], ['exploring', 'just look around']];
const runner = () => S.a.runsPerWeek > 0;
const steps = () => ['goal', 'runs', runner() ? 'lately' : 'before', 'days', 'lifts', 'race', 'checks'];
const opt = (group, value, label, pressed, icon = '') => `<button class="opt" data-set="${group}" data-v="${esc(value)}" aria-pressed="${pressed}">${icon}${esc(label)}</button>`;
const group = (key, list, cls = '') => `<div class="opts ${cls}">${list.map(([v, l]) => opt(key, v, l, String(S.a[key]) === String(v) || S.private[key] === v)).join('')}</div>`;

const stepper = (id, label, value) => `<div class="stepper"><input inputmode="decimal" id="${id}" aria-label="${label}" value="${value ?? ''}" placeholder="0"><div class="pms"><button class="pm" data-step="${id}:-1" aria-label="Less">−</button><button class="pm" data-step="${id}:1" aria-label="More">+</button></div></div>`;
const photo = (src, alt, set = '') => `<div class="photo"><img src="${src}" ${set ? `srcset="${set}" sizes="max(100vw, 67vh)"` : ''} alt="${alt}"></div>`;
const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];
const mid = (html, cls = '') => `<div class="mid ${cls}">${html}</div>`;
const screens = {
  goal: () => `${photo('./art/street.webp', '')}<h1 tabindex="-1">I want to</h1>
    <div class="lines">${GOALS.map(([v, l]) => `<button data-set="goal" data-v="${v}" aria-pressed="${S.a.goal === v}">${l}</button>`).join('')}</div>`,
  runs: () => { // one number, and a meter you can tap or slide
    const n = S.a.runsPerWeek ?? 0;
    return `<h1 tabindex="-1">How often do you run?</h1><p class="sub">Lately, over the last month.</p>
    <div class="dial"><button data-count="-1" aria-label="Fewer">${I.less}</button><output>${n}</output><button data-count="1" aria-label="More">${I.more}</button></div>
    <p class="under">${runsWords(n)}</p>
    <div class="meter">${[1, 2, 3, 4, 5, 6, 7].map(k => `<button data-runs="${k}" aria-label="${k}" class="${meterClass(k, n)}"><i style="height:${26 + k * 10.500}%"></i></button>`).join('')}</div>`;
  },
  lately: () => `<h1 tabindex="-1">What does that look like?</h1><p class="sub">Over the last 30 days. Rough is fine.</p>
    <div class="pair"><div><h2>A usual week</h2>${stepper('weekly', 'Distance in a usual week', S.a.weeklyDistance)}</div><div><h2>Longest run</h2>${stepper('longest', 'Longest run in the last 30 days', S.a.longest30)}</div></div>
    <div class="unit">${[['mi', 'Miles'], ['km', 'Kilometers']].map(([u, l]) => `<button data-set="unit" data-v="${u}" aria-pressed="${S.a.unit === u}">${l}</button>`).join('')}</div>
    <h2>Of the last four weeks, you ran in</h2>${group('weeksConsistent', [[4, 'All four'], [3, 'Three'], [2, 'Two'], [1, 'One']])}
    <h2>You've been running for</h2>${group('experience', [['under3m', 'Under 3 months'], ['under1y', 'Under a year'], ['over1y', 'Longer']])}`,
  before: () => `<h1 tabindex="-1">Have you run before?</h1>
    ${mid(`<div class="lines" style="margin:0 0 10px">${[['never', 'Never, really'], ['lately', 'Yes, but not lately']].map(([v, l]) => `<button data-set="ranBefore" data-v="${v}" aria-pressed="${S.a.ranBefore === v}">${l}</button>`).join('')}</div>
    ${S.a.ranBefore === 'lately' ? `<h2>Since you ran regularly</h2>${group('away', [['under1m', 'About a month'], ['1to3m', '1 to 3 months'], ['over3m', 'Longer']], 'center')}
      <h2>What stopped you</h2>${group('awayReason', [['life', 'Life'], ['injury', 'An injury']], 'two center')}
      ${S.private.awayReason === 'injury' ? `<h2>Has a doctor or physio cleared you to run</h2>${group('cleared', [['yes', 'Yes'], ['no', 'Not yet'], ['plan', "I'm on their plan"]], 'center')}` : ''}` : ''}
    <h2>Could you jog for 20 minutes without stopping?</h2>${group('canJog20', [['yes', 'Yes'], ['unsure', 'Not sure'], ['no', 'No']], 'center')}`, 'topped')}`,
  days: () => `<h1 tabindex="-1">Which days can you run?</h1><p class="sub">Tap your days. Tap one twice for your longest.</p>${standing('day')}`,
  lifts: () => { const any = S.a.liftDays.length > 0, legs = S.lastLift === 'legs' || (!S.lastLift && S.a.legDays.length > 0);
    return `<h1 tabindex="-1">Do you lift?</h1><p class="sub">Keep your own lifts. Tap once for a lift, twice for legs, three times for a class.</p>
    <div class="figure ${any ? 'lit' : ''}"><img src="./art/lift.webp" alt="" class="${legs ? '' : 'show'}"><img src="./art/legs.webp" alt="" class="${legs ? 'show' : ''}"></div>${standing('lift')}`; },
  race: () => {
    const km = S.a.unit === 'km', list = [['', 'None', 0], ['5k', '5K', km ? 5 : 3.1], ['10k', '10K', km ? 10 : 6.2], ['half', 'Half', km ? 21.1 : 13.1], ['marathon', 'Full', km ? 42.2 : 26.2]];
    const on = list.find(x => x[0] === (S.a.raceDistance || '')), top = list[4][2];
    return `<h1 tabindex="-1">Is there a race?</h1><p class="sub">FORM builds toward it.</p>
    <div class="dist"><output class="${on[0] ? '' : 'none'} tick">${on[0] ? on[2] : 'Not yet'}</output><p>${on[0] ? (km ? 'kilometers' : 'miles') : 'You can add one any time.'}</p></div>
    <div class="scale">${list.map(([v, l, d]) => `<button data-set="raceDistance" data-v="${v}" aria-pressed="${on[0] === v}"><span class="col"><i style="height:${d ? Math.round(150 * d / top) / 1.5 : 3}%"></i></span><small>${l}</small></button>`).join('')}</div>
    ${on[0] ? `<label class="hint" for="racedate" style="margin-bottom:6px">Race day</label><input type="date" id="racedate" min="${today()}" value="${S.a.raceDate || ''}">` : ''}`;
  },
  checks: () => {
    const p = S.private, none = p.none === true, line = (key, big, small) => `<button data-true="${key}" aria-pressed="${key === 'none' ? none : p[key] === true}"><span><b>${big}</b>${small ? `<small>${small}</small>` : ''}</span>${I.check.replace(' fill="none" stroke-linecap="round" stroke-linejoin="round"', '')}</button>`;
    const pick = (key, yes, no) => `<div class="two2"><button class="opt" data-check="${key}" data-v="true" aria-pressed="${p[key] === true}">${yes}</button><button class="opt" data-check="${key}" data-v="false" aria-pressed="${p[key] === false}">${no}</button></div>`;
    return `<h1 tabindex="-1">Anything we should look after?</h1><p class="sub">Tap what's true. FORM never saves or sends it.</p>
    <div class="true">${line('pain', 'Something hurts', 'Right now, when I run or walk')}${line('medical', 'A doctor limited my exercise', 'Or I get chest pain, dizziness or fainting when I push')}${line('condition', 'A condition my doctor follows', 'Heart, kidney, diabetes. Pregnant, or a recent baby or surgery')}${p.condition ? `<h2>Has your doctor said running is fine?</h2>${pick('conditionCleared', 'Yes', 'Not asked')}<p class="hint">FORM can't clear you to run. Only they can.</p>` : ''}${line('lastYear', 'Injured this past year', 'It stopped my running for over a week')}${line('none', 'None of these')}</div>
    ${asksWeek() ? pick('ranThisWeek', 'I ran this week', 'Not yet this week') : ''}${pick('adult', '18 or older', 'Under 18')}`;
  },
};
const asksWeek = () => runner() && (new Date().getDay() + 6) % 7 < 3;
function ready(name) {
  const a = S.a, p = S.private;
  if (name === 'goal') return !!a.goal;
  if (name === 'runs') return true;
  if (name === 'lately') return a.weeklyDistance > 0 && a.longest30 > 0 && !!a.weeksConsistent && !!a.experience;
  if (name === 'before') return !!a.ranBefore && !!a.canJog20 && (a.ranBefore === 'never' || (!!a.away && !!p.awayReason && (p.awayReason !== 'injury' || !!p.cleared)));
  if (name === 'days') return a.days.length > 0;
  if (name === 'lifts') return true;
  if (name === 'race') return !a.raceDistance || !!a.raceDate;
  if (name === 'checks') return typeof p.adult === 'boolean' && (p.none === true || p.pain === true || p.medical === true || p.condition === true || p.lastYear === true) && (!p.condition || typeof p.conditionCleared === 'boolean') && (!asksWeek() || typeof p.ranThisWeek === 'boolean');
  return true;
}
const runsWords = n => (n ? `${['', 'One day', 'Two days', 'Three days', 'Four days', 'Five days', 'Six days', 'Every day'][n]}${n < 7 ? ' a week' : ''}` : "Not yet, and that's fine");
const meterClass = (k, n) => (k === n ? 'on last' : k < n ? 'on' : '');
function setRuns(n) {
  n = Math.max(0, Math.min(7, n)); if (n === S.a.runsPerWeek) return;
  S.a.runsPerWeek = n; save();
  const o = app.querySelector('.dial output'); if (!o) return;
  o.textContent = n; o.classList.remove('tick'); void o.offsetWidth; o.classList.add('tick');
  app.querySelector('.under').textContent = runsWords(n);
  app.querySelectorAll('.meter button').forEach((b, i) => { b.className = meterClass(i + 1, n); });
}
// seven days that stand up when you tap them
function dayState(mode, day) {
  const a = S.a;
  if (mode === 'day') return !a.days.includes(day) ? ['', '', ''] : day === a.longDay ? ['is long', 'Long', ''] : ['is run', 'Run', ''];
  return a.legDays.includes(day) ? ['is legs', 'Legs', I.lift] : a.liftDays.includes(day) ? ['is lift', 'Lift', I.lift] : a.fixed.some(f => f.day === day) ? ['is cls', 'Class', I.cls] : ['', '', ''];
}
function standing(mode) {
  return `<div class="stand ${mode === 'lift' ? 'low' : ''}" data-tap="${mode}">${DAYS.map(day => { const [cls, word, icon] = dayState(mode, day);
    return `<button class="day ${cls}" data-day="${day}" aria-pressed="${!!cls}" aria-label="${C.dayName(day)}${word ? `: ${word}` : ''}"><span class="col"><i>${icon}</i></span><small>${day}</small><b>${word}</b></button>`; }).join('')}</div>`;
}
function repaintDays(mode) {
  app.querySelectorAll('.stand .day').forEach(el => { const [cls, word, icon] = dayState(mode, el.dataset.day); el.className = `day ${cls}`; el.setAttribute('aria-pressed', String(!!cls)); el.setAttribute('aria-label', `${C.dayName(el.dataset.day)}${word ? `: ${word}` : ''}`); el.querySelector('b').textContent = word; el.querySelector('i').innerHTML = icon; });
  const f = app.querySelector('.figure'); if (f) { const legs = S.lastLift === 'legs'; f.classList.toggle('lit', S.a.liftDays.length > 0); f.children[0].classList.toggle('show', !legs); f.children[1].classList.toggle('show', legs); }
  const b = app.querySelector('[data-next]'); if (b) b.disabled = !ready(steps()[S.step]);
}
// a session in cut paper: one block a mile, strides thin and tall, run/walk as it is really run
function cutPaper(run, big) {
  const v = run.amount.v, H = big ? 74 : 30, seg = [];
  if (run.kind === 'runwalk' && run.pattern === '1:2') { seg.push([5, 0]); for (let t = 10; t < v; t += 3) { seg.push([1, 1]); if (t + 1 < v) seg.push([Math.min(2, v - t - 1), 0]); } seg.push([5, 0]); }
  else { const step = run.amount.u === 'min' ? 5 : 1; for (let t = 0; t < v - 0.01; t += step) seg.push([Math.min(step, v - t) / step, 0]); for (let k = 0; k < (run.strides || 0); k++) seg.push([run.amount.u === 'min' ? 0.300 : 0.140, 1]); }
  const long = run.role === 'long';
  return seg.map(([w, hi], i) => `<i class="${hi || long ? 'hi' : ''}" style="flex:${w} 1 0;height:${hi ? H : long ? Math.round(H * .74) : Math.round(H * .5)}px;animation-delay:${200 + i * 70}ms"></i>`).join('');
}
// the week standing up: height is distance
const runH = (v, top) => Math.round(46 + 98 * Math.min(1, v / (top || 1)));
function tiles(list, o = {}) {
  return `<div class="tiles ${o.cls || ''}" ${o.mh ? `style="--mh:${o.mh}px"` : ''}>${list.map((t, i) => `<button class="tile ${t.kind} ${t.cls || ''}" data-day="${t.day}" ${t.run ? 'data-run' : ''} aria-label="${C.dayName(t.day)}: ${esc(t.aria || t.label)}">
    <span class="stage"><span class="sq" style="--h:${t.h}px;animation-delay:${i * 60}ms">${t.h ? `${t.done ? I.check : ''}${t.icon}` : ''}</span></span><small>${t.day}</small><b>${esc(t.note || t.label)}</b></button>`).join('')}</div>`;
}

// ---------------------------------------------------------------- the week
function answersNow() {
  const a = S.a, p = S.private;
  return {
    unit: a.unit, goal: a.goal, runsPerWeek: a.runsPerWeek, weeklyDistance: a.weeklyDistance, longest30: a.longest30, weeksConsistent: a.weeksConsistent,
    experience: runner() ? a.experience : (a.ranBefore === 'never' ? 'none' : 'over1y'), canJog20: a.canJog20, away: runner() || a.ranBefore === 'never' ? null : a.away,
    awayReason: runner() ? null : p.awayReason, cleared: p.cleared, days: a.days, longDay: a.longDay || null, liftDays: a.liftDays, legDays: a.legDays, fixed: a.fixed,
    race: a.raceDistance && a.raceDate ? { distance: a.raceDistance, date: a.raceDate } : null, today: today(),
    ranThisWeek: p.ranThisWeek === false ? false : undefined,
    safety: { adult: p.adult, pain: p.pain === true, medical: p.medical === true, lastYear: p.lastYear === true, condition: p.condition === true, conditionCleared: p.conditionCleared },
  };
}
function makeWeek() {
  const ans = answersNow();
  const first = E.firstWeek(ans);
  if (!first.ok) { S.stop = { code: first.stop, race: first.race }; S.private = {}; save(); return render(); } // never sent: the page promises the checks stay here, and a stop would hint at them
  S.stop = null;
  S.plan = { answers: E.keepable(ans), ops: [], weeks: [first.week], done: {}, kept: false, madeAt: today(), source: source(), version: E.VERSION };
  S.private = {}; // the health answers have done their job
  save(); track('week_made', {});
  reveal(first);
}
const firstOf = () => E.rebuild(S.plan.answers, S.plan.ops);
const weekNow = () => S.plan.weeks[S.plan.weeks.length - 1];
function weekDates(first, n) { // ISO date of each day of week n
  if (!first.weekStart) return null;
  const [y, m, d] = first.weekStart.split('-').map(Number);
  return DAYS.map((_, i) => new Date(Date.UTC(y, m - 1, d + (n - 1) * 7 + i)).toISOString().slice(0, 10));
}
let helloGiven = 0;
function weekTiles(week, o = {}) {
  helloGiven = 0;
  const done = (S.plan.done[week.n] || {}), top = E.longOf(week);
  return week.days.map(d => {
    const run = d.items.find(i => i.kind === 'run' || i.kind === 'runwalk' || i.kind === 'own');
    const lift = d.items.find(i => i.kind === 'lift'), cls = d.items.find(i => i.kind === 'class'), race = d.items.find(i => i.kind === 'race');
    let t;
    if (race) t = { kind: 'race', icon: I.race, label: 'Race', h: 144 };
    else if (run) t = { kind: run.role === 'long' ? 'key' : 'easy', icon: lift ? I.lift : cls ? I.cls : '', label: run.kind === 'own' ? 'Yours' : run.role === 'long' ? 'Long' : 'Easy', run: true, aria: C.title(run), h: runH(run.amount.v, top) };
    else if (lift) t = { kind: 'lift', icon: I.lift, label: lift.legs ? 'Legs' : 'Lift', h: 40 };
    else if (cls) t = { kind: 'lift', icon: I.cls, label: 'Class', h: 40 };
    else t = { kind: 'off', icon: '', label: '', aria: 'Open', h: 0 };
    return { ...t, day: d.day, done: !!done[d.day], cls: `${d.past ? 'past ' : ''}${(o.cls && o.cls(d.day)) || ''}${t.run && t.kind === 'easy' && !S.plan.taught && !helloGiven++ ? ' hello' : ''}`, note: o.note && o.note(d.day) };
  });
}
const NOTE_ORDER = ['long_after_legs', 'after_legs', 'back_to_back_new', 'back_to_back', 'not_your_day', 'run_first', 'class_day', 'day_before_long', 'clear'];
const SHORT = { long_after_legs: 'After legs', after_legs: 'After legs', back_to_back_new: 'Back to back', back_to_back: 'Back to back', not_your_day: 'Not your day', run_first: 'Run first', class_day: 'Class day', day_before_long: 'Before long', clear: 'Clear', taken: '', past: '' };
const worst = notes => NOTE_ORDER.find(n => notes.includes(n)) || notes[0];

// a day they never gave, or one beside another run, is never FORM's pick
const clean = o => !o.notes.some(x => x === 'not_your_day' || x.startsWith('back_to_back'));
// the days a run can go to now: a day already gone is not one of them
function optsFor(day) {
  const dates = weekDates(firstOf(), weekNow().n);
  const opts = E.moveOptions(firstOf(), weekNow(), day).map(o => (dates && dates[DAYS.indexOf(o.day)] < today() ? { ...o, ok: false, notes: ['past'], cost: 99 } : o)).map(o => ({ ...o, best: false }));
  const open = opts.filter(o => o.ok); if (open.length) open.reduce((a, b) => (b.cost < a.cost ? b : a)).best = true;
  return opts;
}
let ui = { move: null, lit: null, toast: null, undo: null };
function tileModels(week) {
  const mv = ui.move;
  return weekTiles(week, mv ? {
    cls: day => (day === mv.from ? 'held' : (() => { const x = mv.opts.find(q => q.day === day); return !x ? '' : x.ok ? `target${x.best && clean(x) ? ' best' : ''}` : 'no'; })()),
    note: day => { if (day === mv.from) return 'Moving'; const x = mv.opts.find(q => q.day === day); return x ? (x.best && clean(x) ? C.pick : SHORT[worst(x.notes)] || ' ') : ' '; },
  } : { cls: day => (ui.lit ? (ui.lit.includes(day) ? 'lit' : 'dimmed') : '') });
}
const sayHTML = () => (ui.move
  ? `<span>Where should ${C.dayName(ui.move.from)}'s run go?</span><button data-cancel>Cancel</button>`
  : ui.toast ? `<span>${esc(ui.toast)}</span>${ui.undo ? '<button data-undo>Undo</button>' : ''}` : S.plan && !S.plan.taught && weekNow().n === 1 && !Object.keys(S.plan.done[1] || {}).length ? `<span class="teach">${esc(C.teachMove)}</span>` : '');
// Repaint the seven tiles and the line under them without replacing them, so a finger that is dragging keeps its tile.
function paint() {
  const models = tileModels(weekNow());
  if (ui.move) app.querySelector('.tiles').style.setProperty('--mh', `${models.find(t => t.day === ui.move.from).h}px`);
  app.querySelectorAll('.tiles .tile').forEach((el, i) => {
    const t = models[i];
    el.className = `tile ${t.kind} ${t.cls || ''}`; 
    el.querySelector('.sq').style.animation = 'none';
    el.querySelector('b').textContent = t.note || t.label;
  });
  const say = document.getElementById('say'); if (say) say.innerHTML = sayHTML();
}
function weekScreen(o = {}) {
  const first = firstOf();
  if (!first.ok) { S.plan = null; S.step = 0; save(); return screens.goal(); }
  const week = weekNow(), n = week.n, dates = weekDates(first, n);
  const pv = E.previewFrom(first, 6); // first is firstOf(): the kept rules and moves, not today's
  const over = dates && today() > dates[6];
  const runs = E.runsOf(week), done = S.plan.done[n] || {};
  const allDone = runs.length > 0 && runs.every(r => done[r.day]);
  const mv = ui.move;
  const tl = tiles(tileModels(week), { cls: o.fresh === true ? 'rise' : '' });
  const isRunItem = i => i.kind === 'run' || i.kind === 'runwalk' || i.kind === 'own';
  const longest = E.longOf(week) || 1;
  const nextDay = mv ? null : (week.days.find(d => !d.past && (!dates || dates[DAYS.indexOf(d.day)] >= today()) && d.items.some(isRunItem) && !done[d.day]) || {}).day;
  const rows = week.days.map(d => {
    const run = d.items.find(isRunItem), race = d.items.find(i => i.kind === 'race'), others = d.items.filter(i => !isRunItem(i) && i.kind !== 'race');
    const iso = dates && dates[DAYS.indexOf(d.day)], day = `<span class="d">${d.day}</span>`;
    if (race) return `<div class="row">${day}<span class="t"><b>${esc(C.title(race))}</b><small>${esc(C.detail(race))}</small></span><span></span></div>`;
    if (run && d.day === nextDay) return `<button class="sheet" data-open="${d.day}"><span class="d">${iso ? (iso === today() ? 'Today' : esc(C.dateWords(iso))) : C.dayName(d.day)}</span><h3>${esc(C.title(run))}</h3><p>${esc(C.tag(run, others) || C.feel(run))}</p><span class="cut">${cutPaper(run, true)}</span><span class="go">How to run it ${I.go}</span></button>`;
    if (run) return `<button class="row ${done[d.day] ? 'isdone' : ''}" data-open="${d.day}">${day}<span class="t"><b>${esc(C.title(run))}</b>${C.tag(run, others) ? `<small>${esc(C.tag(run, others))}</small>` : ''}</span>${done[d.day] ? '<span class="ok">Done</span>' : `<span class="cut" style="width:${Math.round(34 + 70 * run.amount.v / longest)}px">${cutPaper(run)}</span>`}</button>`;
    if (others.length) return `<div class="row">${day}<span class="t"><b>${esc(others.map(C.title).join(', '))}</b></span><span class="mark">${others.some(i => i.legs) ? '<img src="./art/legs.webp" alt="">' : others.some(i => i.kind === 'lift') ? '<img src="./art/lift.webp" alt="">' : I.cls}</span></div>`;
    return `<div class="row open">${day}<span class="t"><b>Open</b></span><span></span></div>`;
  }).join('');
  const whys = n === 1 ? first.why.map((w, i) => `<li><button data-why="${i}" aria-pressed="${ui.why === i}">${esc(C.why(w))}</button></li>`).join('') : '';
  const rw = pv.raceWeek, span = rw ? Math.min(rw, 40) : 8;
  const season = span > pv.weeks.length ? E.previewFrom(first, span).weeks : pv.weeks;
  const unit = week.unit === 'min' ? 'minutes' : week.unit === 'km' ? 'km' : 'miles';
  const raceLen = pv.race && week.unit !== 'min' ? C.raceDistance[pv.race.distance][week.unit] : 0;
  const peak = Math.max(...season.filter(w => !w.raceWeek).map(E.longOf), 1), top = Math.max(peak, raceLen);
  const peakAt = season.findIndex(w => !w.raceWeek && E.longOf(w) === peak);
  const bars = season.map((w, i) => {
    const v = E.longOf(w), label = w.raceWeek ? 'Race' : (i === 0 || i === peakAt || w.n === n) ? C.num(v) : '';
    const h = w.raceWeek ? (raceLen ? 131 * raceLen / top : 131) : Math.max(6, 131 * v / top); // px, so every bar and the dashed line share one scale
    return `<div class="bar ${w.n === n ? 'now' : ''} ${w.raceWeek ? 'race' : ''}"><em>${label}</em><i style="height:${Math.round(h)}px;animation-delay:${Math.min(w.n * 40, 800)}ms"></i><small>${i === 0 || i === season.length - 1 || (season.length <= 10) ? w.n : ''}</small></div>`;
  }).join('');
  const usualLine = pv.race && pv.race.known ? `<div class="usual" style="bottom:${Math.round(20 + 131 * pv.race.usual / top)}px"><span>The usual for a ${esc(C.raceName(pv.race.distance))}: ${C.num(pv.race.usual)} ${week.unit}</span></div>` : '';
  const head = n === 1
    ? `<h1 tabindex="-1">${esc(C.headline(week))}</h1><p class="sub">${esc(C.starts(first))}</p>`
    : `<h1 tabindex="-1">Week ${n}</h1><p class="sub">${esc(C.weekNote(week) || 'Built from how the last one went.')}</p>`;
  const review = S.plan.kept && (over || allDone) ? `<div class="toast"><span>${allDone ? 'Every run done.' : 'This week has finished.'} How did it feel?</span></div><div class="felt">${[['easy', 'Easy'], ['right', 'About right'], ['hard', 'Hard']].map(([v, l]) => `<button class="opt" data-felt="${v}">${l}</button>`).join('')}</div><button class="text" data-hurt>Something hurts</button>` : '';
  const after = first.grows || pv.raceWeek
    ? `<h2>${rw ? 'To race day' : 'The weeks after'}</h2><p class="reach">${esc(C.reach(peak, week.unit, pv.race))}</p><div class="chart"><div class="bars" style="--gap:${season.length > 20 ? 2 : season.length > 10 ? 3 : 6}px">${bars}</div>${usualLine}</div>${pv.race ? `<p class="note">${esc(C.raceLine(pv.race))}</p>` : ''}`
    : `<h2>The weeks after</h2><p class="note">${first.profile === 'high' ? 'FORM holds your week where you have it until it has seen you run.' : S.plan.answers.hold ? 'Your week stays at this size.' : E.runsOf(week).some(q => q.strides) ? 'Your week holds at this size.' : 'Your week holds at this size, and strides arrive when it has gone well.'}</p>${first.profile === 'high' || S.plan.answers.hold ? '' : '<button class="text" data-build>Build it up instead</button>'}`;
  const action = mv ? '' : !S.plan.kept ? `<button class="pill" data-keep>Keep this week ${I.go}</button>` : unsent() ? `<p class="note">${S.plan.token ? 'FORM still has the week from before your change.' : 'This week is only in this browser. FORM couldn\'t be reached.'}</p><button class="pill" data-retry>Try again</button>` : APP && S.plan.code && phone() !== 'android' ? `<button class="pill" data-code>${IN_APP ? 'Open my week' : 'Open it in FORM'}</button>` : CONFIG.calendar && weekDates(first, n) ? `<button class="pill" data-cal>Add to my calendar</button>` : '';
  return `${head}
    ${tl}
    <div class="say" id="say">${sayHTML()}</div>
    ${review}
    <div class="rows">${rows}</div>
    ${whys ? `<h2>Why it looks like this</h2><ul class="why">${whys}</ul>` : ''}
    <div class="after">${after}</div>
    <div class="foot"><button class="text" data-change>Change answers</button>${action}</div>
    ${briceLine()}
    <p class="small">${esc(C.disclaimer)} <a href="/form/privacy/">Privacy</a></p>`;
}
const briceLine = () => `<div class="brice"><img src="/assets/home/20261001/brice-owner-640.webp" alt="Brice" width="60" height="60" loading="lazy"><p>I'm Brice. I coach runners in Miami. FORM writes this the way I would, a little slower, because it can't watch you run.</p></div><div class="links"><a class="text" href="/coaching/miami/">Coaching with me</a><a class="text" href="/form/try/">Try the whole app</a></div>`;
const phone = () => (/iPhone|iPad|iPod/.test(navigator.userAgent) ? 'ios' : /Android/.test(navigator.userAgent) ? 'android' : 'other');

// The reveal: FORM says back what it understood, and the week stands up as it does. A tap skips it.
let revealing = null;
function reveal(first) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return render({ fresh: true });
  const lines = C.heard(S.plan.answers), week = first.week, top = E.longOf(week);
  const has = (d, k) => d.items.find(i => (k === 'run' ? i.kind === 'run' || i.kind === 'runwalk' : i.kind === k));
  document.body.className = 'revealing'; pos().innerHTML = '';
  app.innerHTML = `<section class="screen heard" data-skip><div class="said" aria-live="polite"></div><div class="tiles big">${week.days.map(d => { const run = has(d, 'run'), lift = has(d, 'lift'), cls = has(d, 'class');
    const other = lift || cls ? `<span class="sq other" style="--h:54px">${lift ? I.lift : I.cls}</span>` : '';
    return `<div class="tile ${run ? (run.role === 'long' ? 'key' : 'easy') : 'off'}"><span class="stage">${other}${run ? `<span class="sq runner" style="--h:${Math.round(110 + 210 * run.amount.v / top)}px">${lift ? I.lift : cls ? I.cls : ''}</span>` : ''}</span><small>${d.day}</small><b>${run ? C.num(run.amount.v) : ''}</b></div>`; }).join('')}</div></section>`;
  const said = app.querySelector('.said'), box = app.querySelector('.heard'), stop = () => { clearTimeout(revealing); revealing = null; };
  let i = 0;
  const step = () => {
    if (i < lines.length) { said.innerHTML = `<h1>${esc(lines[i].say)}</h1>`; if (lines[i].lights) box.classList.add(lines[i].lights); i++; revealing = setTimeout(step, 1500); }
    else if (i === lines.length) { said.innerHTML = `<h1>${esc(C.headline(week))}</h1>`; box.classList.add('others', 'runs'); i++; revealing = setTimeout(step, 2300); }
    else { stop(); render({ fresh: 'after' }); }
  };
  scrollTo(0, 0); revealing = setTimeout(step, 250);
  box.addEventListener('click', () => { stop(); render({ fresh: 'after' }); }, { once: true });
}
function coverScreen() {
  return `${photo('./art/road.webp', 'Runners on the bridge, low sun', './art/road.webp 1267w, ./art/road-large.webp 1600w')}
    <h1 tabindex="-1">Your first week of running.</h1><p class="sub">Seven questions. No account.</p>
    <div class="foot"><a class="text" href="/form/try/">See a sample week</a><button class="pill" data-start>Start ${I.go}</button></div>`;
}
function stopScreen() {
  const s = C.stop(S.stop.code, S.stop);
  return `<h1 tabindex="-1">${esc(s.title)}</h1><p class="sub">${esc(s.body)}</p>
    ${mid(`<ol class="steps">${s.next.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`, 'topped')}
    <div class="foot"><button class="text" data-change>Change answers</button>${s.brice ? `<a class="pill soft" href="/contact">${esc(s.brice)}</a>` : ''}</div>`;
}

// ---------------------------------------------------------------- drawing
function render(o = {}) {
  let html, name = null;
  const cover = !S.stop && !S.plan && !S.started;
  if (cover) html = coverScreen();
  else if (S.stop) html = stopScreen();
  else if (S.plan) html = weekScreen(o);
  else { name = steps()[S.step] || 'goal'; html = screens[name](); }
  const asking = !!name;
  document.body.className = `${cover || name === 'goal' ? 'lit' : ''} ${asking ? 'asking' : ''} ${cover ? 'covering' : ''}`;
  pos().innerHTML = asking ? `<button class="backbtn" data-back aria-label="Back">${I.back}</button><span class="count">${S.step + 1} of ${steps().length}</span>` : '';
  const foot = asking && name !== 'goal' ? `<div class="foot"><span class="hint">${resumed && !o.moved ? 'Picking up where you left off.' : ''}</span>${name === 'goal' ? '' : `<button class="pill" data-next ${ready(name) ? '' : 'disabled'}>${name === 'checks' ? 'Write my week' : 'Next'} ${I.go}</button>`}</div>` : '';
  const keepScroll = o.keep ? scrollY : 0;
  // the page is drawn again after an answer: whoever moves by keyboard or VoiceOver stays on the answer they just gave
  const at = o.keep && app.contains(document.activeElement) && document.activeElement.tagName === 'BUTTON' ? { ...document.activeElement.dataset } : null;
  app.innerHTML = `<section class="screen ${cover ? 'cover pic' : name === 'goal' ? 'wish pic' : ''}" ${o.keep ? 'style="animation:none"' : ''}>${html}${foot}</section>`;
  if (o.keep) {
    scrollTo(0, keepScroll);
    const same = at && Object.keys(at).length && [...app.querySelectorAll('button')].find(b => Object.keys(at).every(k => b.dataset[k] === at[k]));
    if (same) same.focus({ preventScroll: true });
  } else { scrollTo(0, 0); const h = app.querySelector('h1'); if (h && !o.first) h.focus({ preventScroll: true }); }
}
const again = () => render({ keep: true });

// ---------------------------------------------------------------- panels (frosted, centred, the dim stays put)
let lastFocus = null;
function panel(html) {
  closePanel();
  lastFocus = document.activeElement;
  document.body.insertAdjacentHTML('beforeend', `<div class="dim" data-close></div><div class="panel" role="dialog" aria-modal="true">${html}</div>`);
  const h = document.querySelector('.panel h3'); if (h) { h.tabIndex = -1; h.focus(); }
}
function closePanel() { document.querySelectorAll('.dim,.panel').forEach(e => e.remove()); if (lastFocus && document.contains(lastFocus)) lastFocus.focus(); lastFocus = null; }

function finishRun(day) {
  const n = weekNow().n;
  const prior = S.plan.done[n];
  if (prior && prior[day]) return;
  S.plan.done[n] = { ...prior, [day]: true };
  // Completions live in browser storage. A plan link only carries edits.
  if (!save()) {
    if (prior) S.plan.done[n] = prior;
    else delete S.plan.done[n];
    const error = document.querySelector('.panel [data-save-error]');
    error.textContent = 'This browser couldn’t save your run. Check your storage and tap “I did it” again.';
    return;
  }
  if (n === 1 && Object.keys(S.plan.done[n]).length === 1) track('first_run');
  closePanel();
  ui.toast = null;
  return again();
}

function openRun(day) {
  if (ui.move) { ui.move = null; paint(); }
  const week = weekNow(), item = week.days.find(d => d.day === day).items.find(i => i.kind === 'run' || i.kind === 'runwalk' || i.kind === 'own');
  const first = firstOf(), done = (S.plan.done[week.n] || {})[day];
  const dates = weekDates(first, week.n), reached = !dates || dates[DAYS.indexOf(day)] <= today();
  const steps = C.steps(item);
  panel(`<h3>${esc(C.title(item))}</h3>${steps ? `<ul class="steps">${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ul><p>${esc(C.walkIt)}</p>` : `<p>${esc(C.detail(item))}</p>`}
    <div role="alert" data-save-error></div>
    <div class="acts">${S.plan.kept && reached && !done ? `<button class="pill" data-done="${day}">I did it</button>` : ''}${!done ? `<button class="pill soft" data-move="${day}">Move it</button>` : ''}
    ${!done && first.ownWorkout && item.kind === 'run' && item.role === 'easy' ? `<button class="text" data-own="${day}">Make it my own workout</button>` : ''}
    ${!done ? `<button class="text" data-leave="${day}">Leave it out</button>` : ''}<button class="text" data-close>Close</button></div>`);
}
function keepPanel(state) {
  const p = phone();
  const where = p === 'other' ? 'in this browser' : 'on this phone';
  const cal = CONFIG.calendar && weekDates(firstOf(), weekNow().n);
  const head = state === 'saving' ? '<h3>Keeping your week</h3><p>One moment.</p>'
    : `<h3>Your week is kept</h3><p>${state === 'offline' ? `FORM couldn't be reached, so it is saved ${where} only.` : `Saved ${where}, on this page.`}</p>`;
  const lasts = S.plan.token ? '' : `<p>${cal ? 'Browsers can forget a page after a week away. Your calendar won\'t.' : 'Browsers can forget a page after a week away, so look in once a week.'}</p>`;
  const main = cal ? '<button class="pill" data-cal>Add to my calendar</button>' : '<button class="pill" data-close>Got it</button>';
  if (S.plan.code && APP && p !== 'android' && state === 'kept') return codePanel();
  const next = `<div class="acts">${main}${cal ? '<button class="text" data-close>Done</button>' : ''}${p === 'android' ? '<button class="text" data-android>Tell me when Android is ready</button>' : ''}</div>`;
  panel(state === 'saving' ? head : head + lasts + next + (state === 'offline' ? '<div class="acts"><button class="text" data-retry>Try again</button></div>' : ''));
}
// Their week, in the app. The words in quotes are the app's own: FORMCoachCode.swift, FORMArrivalAccountScreens.swift.
async function codePanel() {
  if (behind()) { // the code opens FORM's copy, so the copy has to be this week first
    panel('<h3>Sending your last change</h3><p>One moment.</p>');
    if (!(await flush())) return panel('<h3>Your last change hasn\'t reached FORM</h3><p>It\'s safe here. The code would open the week from before it.</p><div class="acts"><button class="pill" data-code>Try again</button><button class="text" data-close>Not now</button></div>');
  }
  const c = S.plan.code;
  if (IN_APP) return panel(`<h3>Your week is ready</h3>
    <div class="acts"><a class="pill" href="form://week/${esc(c)}">Open my week</a><button class="text" data-close>Look at it first</button></div>
    <p class="hint">Next you sign in with Apple, or any email. We keep your week, never your health answers.</p>`);
  const tf = (CONFIG.getForm || '').includes('testflight');
  // openWeek waits for the build that reads form://week/<code> (255). Until then they type it.
  const tap = CONFIG.openWeek && phone() === 'ios';
  panel(`<h3>Your week is ready in FORM</h3>${tap ? '' : '<p>Take this code with you.</p>'}${tap ? '' : codeButton(c)}
    <ol class="how"><li>${tf ? 'Tap Get FORM. Apple asks you to add TestFlight first, then FORM.' : 'Get FORM.'}</li>${tap ? '<li>Come back here and tap Open my week.</li><li>Sign in with Apple, or any email.</li>' : '<li>Open it. Tap \u201cSign in or join\u201d, then \u201cI have a code\u201d.</li><li>Type the code, then sign in with any email.</li>'}</ol>
    <div class="acts">${CONFIG.getForm ? `<a class="pill" href="${CONFIG.getForm}" data-getform>Get FORM</a>` : ''}${tap ? `<a class="pill soft" href="form://week/${esc(c)}">Open my week</a>` : ''}<button class="text" data-close>Stay here</button></div>
    <p class="hint">${tap ? `If it asks for a code, yours is ${esc(c.slice(0, 3))} ${esc(c.slice(3))}. ` : phone() === 'ios' ? '' : 'FORM is on iPhone. Open this on yours, or type the code there. '}We keep your week, never your health answers.</p>`);
}
const codeButton = c => `<button class="code" data-copy aria-label="Copy your code, ${esc(c.split('').join(' '))}">${esc(c.slice(0, 3))} ${esc(c.slice(3))}</button>`;
// The week as a calendar file. Runs only, with how to do each one. No answers, nothing about health.
function calendarFile() {
  const first = firstOf(), week = weekNow(), dates = weekDates(first, week.n);
  const x = t => String(t).replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n');
  const fold = l => { const out = []; let cur = ''; for (const ch of l) { if (new TextEncoder().encode(cur + ch).length > 73) { out.push(cur); cur = ' '; } cur += ch; } return [...out, cur].join('\r\n'); };
  const day = iso => iso.replace(/-/g, ''), after = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10); };
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ev = E.runsOf(week).map(r => { const i = week.days.find(d => d.day === r.day).items.find(q => q.role), iso = dates[DAYS.indexOf(r.day)];
    return ['BEGIN:VEVENT', `UID:${day(iso)}-w${week.n}@speedandform.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day(iso)}`, `DTEND;VALUE=DATE:${day(after(iso))}`, `SUMMARY:${x(C.title(i))}`, `DESCRIPTION:${x(`${C.detail(i)}\n\nYour week: https://speedandform.com/form/start/`)}`, 'TRANSP:TRANSPARENT', 'END:VEVENT']; }).flat();
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Speed and Form//First week//EN', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
function toCalendar() {
  const url = URL.createObjectURL(new Blob([calendarFile()], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = `FORM week ${weekNow().n}.ics`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}
async function keep() {
  if (keeping) return;
  S.plan.kept = true;
  const ok = save();
  if (!CONFIG.keepUrl) track('week_kept', {}); // the server counts it when it keeps the week
  if (!ok) return panel(`<h3>This browser won't save</h3><p>Private browsing is on, so the week can't be kept here. Take a screenshot, or open this page in a normal tab.</p><div class="acts"><button class="pill" data-close>Got it</button></div>`);
  keeping = !!CONFIG.keepUrl;
  again();
  if (!CONFIG.keepUrl) return keepPanel('kept');
  keepPanel('saving');
  let state = 'offline';
  try {
    const r = await fetch(CONFIG.keepUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'keep', visit: VISIT, platform: phone(), version: S.plan.version, answers: S.plan.answers, ops: S.plan.ops, source: S.plan.source }) });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json(); S.plan.token = j.token; S.plan.code = j.code; delete S.plan.renew; S.plan.sent = JSON.stringify(S.plan.ops); save(); state = 'kept';
  } catch { /* offline */ } finally { keeping = false; }
  if (S.plan) again(); // the page behind the panel says what FORM answered
  keepPanel(state);
}
function androidPanel(msg = '') {
  panel(`<h3>When Android is ready</h3><p>Leave an email and Brice will write once, when it is.</p><div class="num" style="margin-top:16px"><input id="aemail" type="email" autocomplete="email" placeholder="you@example.com" style="width:100%" aria-label="Email"></div><p class="hint">${esc(msg)}</p><div class="acts"><button class="pill" data-android-send>Send</button><button class="text" data-close>Not now</button></div>`);
}
async function androidSend() {
  const email = (document.getElementById('aemail').value || '').trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return androidPanel('That email looks off.');
  try {
    const r = await fetch(CONFIG.interestUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: crypto.randomUUID(), kind: 'interest', answers: { interest: 'Android', notify: email } }) });
    if (!r.ok) throw new Error(String(r.status));
    panel(`<h3>Noted</h3><p>One email, when Android is ready. Nothing else.</p><div class="acts"><button class="pill" data-close>Done</button></div>`);
  } catch { androidPanel("That didn't send. Check your connection and try again."); }
}

// ---------------------------------------------------------------- moving a run: tap or drag
function startMove(day) {
  if (isDone(day)) return openRun(day);
  const opts = optsFor(day);
  if (!opts.length) return;
  ui = { ...ui, move: { from: day, opts }, lit: null, why: null, toast: null, undo: null };
  closePanel(); paint();
  app.querySelectorAll('.why button').forEach(b => b.setAttribute('aria-pressed', 'false'));
}
const isDone = day => !!(S.plan.done[weekNow().n] || {})[day];
function drop(to, o = {}) {
  const mv = ui.move; if (!mv || isDone(mv.from)) return;
  const pick = mv.opts.find(x => x.day === to); if (!pick || !pick.ok) return;
  // a day they never gave, beside another run: they say it's free, FORM never assumes it
  if (!o.sure && !o.last && pick.notes.includes('not_your_day') && pick.notes.some(x => x.startsWith('back_to_back'))) return panel(C.askDay(mv.from, to));
  const first = firstOf(), before = weekNow();
  const r = E.applyMove(first, before, mv.from, to);
  if (!r.ok) return;
  const n = before.n;
  if (n === 1) S.plan.ops.push({ op: 'move', from: mv.from, to });
  const doneBefore = JSON.stringify(S.plan.done), doneMap = S.plan.done[n];
  if (doneMap && doneMap[mv.from]) { doneMap[to] = doneMap[mv.from]; delete doneMap[mv.from]; }
  S.plan.weeks[S.plan.weeks.length - 1] = r.week;
  S.plan.taught = true;
  ui = { move: null, lit: o.first ? [o.first, to] : [to], toast: C.moved(to, r.notes), undo: o.last && ui.back ? ui.back : { week: before, ops: n === 1 ? S.plan.ops.length - 1 : null, done: doneBefore } };
  if (o.last && o.first) ui.toast = `${C.dayName(o.first)} and ${C.dayName(to)}: both runs moved.`;
  save(); track('run_moved', { best: r.best });
  again();
  if (r.also && !o.last && !isDone(r.also.from)) panel(`<h3>One more?</h3><p>${esc(C.alsoOffer(r.also))}</p><div class="acts"><button class="pill" data-also="${r.also.from}:${r.also.to}">Do it</button><button class="text" data-close>Leave it</button></div>`);
}
function undo() {
  if (!ui.undo) return;
  S.plan.weeks[S.plan.weeks.length - 1] = ui.undo.week;
  if (ui.undo.ops != null) S.plan.ops.length = ui.undo.ops;
  if (ui.undo.done) S.plan.done = JSON.parse(ui.undo.done);
  ui = { move: null, lit: null, toast: 'Put back.', undo: null };
  save(); again();
}
let sliding = false; // the meter, slid with a finger
const meterAt = e => { const m = app.querySelector('.meter'); if (!m) return; const q = m.getBoundingClientRect(); setRuns(Math.ceil(7 * (e.clientX - q.left) / q.width)); };
app.addEventListener('pointerdown', e => { if (e.target.closest('.meter')) { sliding = true; meterAt(e); } });
addEventListener('pointermove', e => { if (sliding) meterAt(e); }); addEventListener('pointerup', () => { sliding = false; }); addEventListener('pointercancel', () => { sliding = false; });
let drag = null;
app.addEventListener('pointerdown', e => {
  const t = e.target.closest('.tile[data-run]');
  if (!t || !S.plan || S.stop || t.classList.contains('past')) return;
  drag = { day: t.dataset.day, x: e.clientX, y: e.clientY, on: false, ghost: null, id: e.pointerId };
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 9) {
    drag.on = true;
    if (!ui.move || ui.move.from !== drag.day) startMove(drag.day);
    if (!ui.move) { drag = null; return; }
    drag.ghost = document.createElement('div'); drag.ghost.className = 'ghost'; { const h = getComputedStyle(app.querySelector(`.tile[data-day=${drag.day}] .sq`)).height; drag.ghost.style.height = h; } document.body.appendChild(drag.ghost);
  }
  if (drag.on) { drag.ghost.style.left = `${e.clientX}px`; drag.ghost.style.top = `${e.clientY}px`; e.preventDefault(); }
}, { passive: false });
addEventListener('pointerup', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  if (!d.on) return;
  d.ghost.remove();
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const tile = el && el.closest('.tile');
  suppressClick = true; setTimeout(() => { suppressClick = false; }, 60);
  if (tile && tile.dataset.day !== d.day) drop(tile.dataset.day);
});
addEventListener('pointercancel', () => { if (drag && drag.ghost) drag.ghost.remove(); drag = null; });
let suppressClick = false;

// ---------------------------------------------------------------- taps
function setAnswer(key, v) {
  const a = S.a;
  if (key === 'runsPerWeek' || key === 'weeksConsistent') a[key] = Number(v);
  else if (key === 'awayReason' || key === 'cleared') S.private[key] = v; // why they stopped is theirs
  else if (key === 'longDay') a.longDay = v || null;
  else if (key === 'raceDistance') { a.raceDistance = v || null; if (!v) a.raceDate = null; }
  else a[key] = v;
}
function nextStep() {
  const list = steps(), name = list[S.step];
  if (!ready(name)) return;
  if (name === 'runs' && !Number.isInteger(S.a.runsPerWeek)) S.a.runsPerWeek = 0;
  if (name === 'checks') return makeWeek();
  S.step = Math.min(S.step + 1, list.length - 1); save(); track('answered', { step: name }); render({ moved: true });
}
function readNumbers() {
  const w = document.getElementById('weekly'), l = document.getElementById('longest'), r = document.getElementById('racedate');
  const n = el => { const v = parseFloat(String(el.value).replace(',', '.')); return v > 0 ? v : null; };
  if (w) S.a.weeklyDistance = n(w);
  if (l) S.a.longest30 = n(l);
  if (r) S.a.raceDate = r.value && r.value >= today() ? r.value : null;
}
document.addEventListener('input', e => {
  if (!e.target.matches('#weekly,#longest,#racedate')) return;
  readNumbers(); save();
  const b = app.querySelector('[data-next]'); if (b) b.disabled = !ready(steps()[S.step]);
});
document.addEventListener('click', e => {
  if (suppressClick) return;
  const t = e.target.closest('button,a,[data-close]');
  if (!t) return;
  const d = t.dataset;
  if ('close' in d) return closePanel();
  if ('start' in d) { S.started = true; return render({ moved: true }); }
  if ('back' in d) { if (S.step === 0) S.started = false; S.step = Math.max(0, S.step - 1); save(); return render({ moved: true }); }
  if ('next' in d) { readNumbers(); return nextStep(); }
  if (d.set) {
    readNumbers(); setAnswer(d.set, d.v);
    if (d.set === 'runsPerWeek' && S.step >= steps().length) S.step = steps().length - 1;
    save();
    if (d.set === 'goal') return nextStep();
    return again();
  }
  if (d.count) return setRuns((S.a.runsPerWeek || 0) + Number(d.count));
  if (d.runs) return setRuns(Number(d.runs));
  if (d.true) { // tapping a line answers them all: what is not tapped is a no, and "None of these" says so out loud
    const p = S.private;
    if (d.true === 'none') { const on = !p.none; Object.assign(p, { pain: false, medical: false, condition: false, conditionCleared: undefined, lastYear: false, none: on }); }
    else { p[d.true] = !p[d.true]; p.none = false; }
    if (!p.condition) p.conditionCleared = undefined;
    if (d.true === 'condition' || app.querySelector('[data-check=conditionCleared]')) return again();
    app.querySelectorAll('[data-true]').forEach(b => b.setAttribute('aria-pressed', String(p[b.dataset.true] === true)));
    const b = app.querySelector('[data-next]'); if (b) b.disabled = !ready(steps()[S.step]); return;
  }
  if (d.check) { S.private[d.check] = d.v === 'true'; return again(); }
  if (d.step) { const [id, by] = d.step.split(':'), el = document.getElementById(id); const v = Math.max(0, (parseFloat(el.value) || 0) + Number(by)); el.value = v ? String(Math.round(v * 10) / 10) : ''; readNumbers(); save(); const b = app.querySelector('[data-next]'); if (b) b.disabled = !ready(steps()[S.step]); return; }
  const tile = t.closest('.tile,.day');
  if (tile) {
    const day = tile.dataset.day, mode = tile.parentElement.dataset.tap, a = S.a;
    if (mode === 'day') { // off, run, the long one, off
      if (!a.days.includes(day)) a.days = DAYS.filter(x => a.days.includes(x) || x === day);
      else if (a.longDay !== day) a.longDay = day;
      else { a.days = a.days.filter(x => x !== day); a.longDay = null; }
      save(); return repaintDays(mode); }
    if (mode === 'lift') { // none → lift → legs → class → none
      const lift = a.liftDays.includes(day), legs = a.legDays.includes(day), cls = a.fixed.some(f => f.day === day);
      a.liftDays = a.liftDays.filter(x => x !== day); a.legDays = a.legDays.filter(x => x !== day); a.fixed = a.fixed.filter(f => f.day !== day);
      if (!lift && !cls) a.liftDays.push(day);
      else if (lift && !legs) { a.liftDays.push(day); a.legDays.push(day); }
      else if (lift && legs) a.fixed.push({ day, label: 'Class' });
      a.liftDays = DAYS.filter(x => a.liftDays.includes(x)); a.legDays = DAYS.filter(x => a.legDays.includes(x));
      S.lastLift = a.legDays.includes(day) ? 'legs' : 'lift';
      save(); return repaintDays(mode);
    }
    if (S.plan && !S.stop) {
      if (ui.move) { if (day === ui.move.from) { ui.move = null; return paint(); } const o = ui.move.opts.find(x => x.day === day); if (o && o.ok) return drop(day); return; }
      if ('run' in tile.dataset && !tile.classList.contains('past')) return startMove(day);
    }
    return;
  }
  if ('cancel' in d) { ui.move = null; closePanel(); return paint(); }
  if ('undo' in d) return undo();
  if (d.open) return openRun(d.open);
  if (d.move) return startMove(d.move);
  if (d.leave) { const w = weekNow(); S.plan.weeks[S.plan.weeks.length - 1] = E.leaveOut(w, d.leave); if (w.n === 1) S.plan.ops.push({ op: 'leave', day: d.leave }); ui = { move: null, lit: null, toast: `${C.dayName(d.leave)}'s run is out. The rest of the week stands.`, undo: { week: w, ops: w.n === 1 ? S.plan.ops.length - 1 : null } }; save(); closePanel(); return again(); }
  if (d.own) { const w = weekNow(); S.plan.weeks[S.plan.weeks.length - 1] = E.ownWorkout(firstOf(), w, d.own); if (w.n === 1) S.plan.ops.push({ op: 'own', day: d.own }); save(); closePanel(); return again(); }
  if (d.sure) { closePanel(); return drop(d.sure, { sure: true }); }
  if (d.also) { const [from, to] = d.also.split(':'); closePanel(); const firstTo = ui.lit && ui.lit[0]; ui = { ...ui, back: ui.undo, move: { from, opts: optsFor(from) } }; return drop(to, { last: true, first: firstTo }); } // one follow-up, never a chain
  if (d.why != null) { const first = firstOf(), w = first.why[Number(d.why)], week = weekNow(), runs = E.runsOf(week); const on = ui.why === Number(d.why);
    const days = !w ? [] : w.code === 'cap_longest' ? runs.filter(r => r.role === 'long').map(r => r.day) : w.code === 'run_first' ? [w.day] : w.code.startsWith('strides') ? (runs.some(r => r.strides) ? runs.filter(r => r.strides) : runs.filter(r => r.role === 'easy')).map(r => r.day) : w.code === 'added_day' || w.code === 'own_workout' ? runs.filter(r => r.role === 'easy').map(r => r.day) : runs.map(r => r.day);
    ui = { ...ui, move: null, why: on ? null : Number(d.why), lit: on ? null : days };
    app.querySelectorAll('.why button').forEach((b, i) => b.setAttribute('aria-pressed', String(ui.why === i))); return paint(); }
  if ('keep' in d) return keep();
  if ('retry' in d) return keep();
  if ('code' in d) return codePanel();
  if ('copy' in d) { try { navigator.clipboard.writeText(S.plan.code).then(() => { const h = document.querySelector('.panel .code'); if (h) h.dataset.done = 'Copied'; }, () => {}); } catch { /* they can read it */ } return; }
  if ('cal' in d) return toCalendar();
  if ('getform' in d) return track('get_form', {});
  if ('android' in d) return androidPanel();
  if ('androidSend' in d) return androidSend();
  if (d.done) return finishRun(d.done);
  if (d.felt || 'hurt' in d) {
    const first = firstOf(), week = weekNow(), runs = E.runsOf(week), done = S.plan.done[week.n] || {};
    const r = E.nextWeek(first, S.plan.weeks, { planned: runs.length, done: runs.filter(x => done[x.day]).length, felt: d.felt || null, hurt: 'hurt' in d });
    if (!r.ok) { S.stop = { code: r.stop, race: first._n.race }; return render(); }
    S.plan.weeks.push(r.week); ui = { move: null, lit: null, toast: null, undo: null }; save(); if (r.week.n === 2) track('week_two'); if (r.week.n === 6) track('week_six'); return render({ fresh: true });
  }
  if ('build' in d) { // the weeks ahead grow; this week, its moves and what's done stay as they are
    S.plan.answers.goal = 'farther'; const had = !!S.plan.token; if (had) S.plan.renew = true; save(); again();
    return had ? keep() : undefined; } // other answers: a new code
  if ('change' in d) { // every answer reopens prefilled; the checks are asked again because they were never stored
    if (S.plan && S.plan.kept) return panel(`<h3>Change your answers?</h3><p>FORM will write a new first week from them. The one you kept is replaced.</p><div class="acts"><button class="pill" data-change-yes>Change them</button><button class="text" data-close>Keep my week</button></div>`);
    return startOver();
  }
  if ('changeYes' in d) { closePanel(); return startOver(); }
});
function startOver() { S.plan = null; S.stop = null; S.started = true; S.step = 0; ui = { move: null, lit: null, toast: null, undo: null }; save(); render({ moved: true }); }
addEventListener('keydown', e => { if (e.key === 'Escape') { if (document.querySelector('.panel')) closePanel(); else if (ui.move) { ui.move = null; paint(); } } });

track('opened', {});
flush();
render({ first: true, back: !!(S.plan && saved && S.plan.kept) });
