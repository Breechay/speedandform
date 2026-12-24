// Your first week, on the web. Questions, the week, moving a run, keeping it, coming back.
// The rules are in engine.js and the words in copy.js: both are copies of FORM-iOS docs/next/first_week/engine.
// Health answers never leave this device and are never stored. Nothing personal goes in a URL.
import * as E from './engine.js';
import * as C from './copy.js';

const CONFIG = {
  keepUrl: null,            // set when the server keeps weeks (FORM-iOS docs/next/first_week/SERVER.md)
  eventsUrl: null,          // set when the server counts steps
  calendar: true,           // the week as a calendar file: the copy that outlives this browser
  appCanClaim: false,       // set when a shipped app build can bring a web week across
  appStore: 'https://apps.apple.com/us/app/speed-form/id6761313085',
  interestUrl: 'https://pbgsjjegycacodiltbhn.supabase.co/functions/v1/form-starting-point',
};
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
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.500 5.500L8 12l6.500 6.500"/></svg>',
  look: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5"/><path d="M12.800 12.800L16.800 16.800"/></svg>',
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------- state
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const SOURCES = ['reddit', 'instagram', 'search', 'site', 'track', 'friend'];
function source() { const f = new URLSearchParams(location.search).get('from'); return SOURCES.includes(f) ? f : 'direct'; }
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
function save() { return store.set({ v: 1, step: S.step, a: S.a, plan: S.plan }); }
function track(name, props) {
  if (!CONFIG.eventsUrl) return;
  try { navigator.sendBeacon(CONFIG.eventsUrl, new Blob([JSON.stringify({ name, source: (S.plan && S.plan.source) || source(), props: props || {} })], { type: 'application/json' })); } catch { /* counting must never break the page */ }
}

// ---------------------------------------------------------------- the questions
const GOALS = [['first', 'Run my first miles', I.run], ['farther', 'Run farther', I.far], ['faster', 'Run faster', I.fast], ['race', 'A race', I.race], ['lift', 'Run and lift', I.lift], ['stronger', 'Get stronger', I.lift], ['exploring', 'Still exploring', I.look]];
const runner = () => S.a.runsPerWeek > 0;
const steps = () => ['goal', 'runs', runner() ? 'lately' : 'before', 'days', 'lifts', 'race', 'checks'];
const opt = (group, value, label, pressed, icon = '') => `<button class="opt" data-set="${group}" data-v="${esc(value)}" aria-pressed="${pressed}">${icon}${esc(label)}</button>`;
const group = (key, list, cls = '') => `<div class="opts ${cls}">${list.map(([v, l]) => opt(key, v, l, String(S.a[key]) === String(v) || S.private[key] === v)).join('')}</div>`;

const stepper = (id, label, value, unit = true) => `<div class="stepper"><button class="pm" data-step="${id}:-1" aria-label="Less">−</button><input inputmode="decimal" id="${id}" aria-label="${label}" value="${value ?? ''}" placeholder="0"><button class="pm" data-step="${id}:1" aria-label="More">+</button>${unit ? `<span class="u">${S.a.unit === 'km' ? 'km' : 'miles'}</span>` : ''}`;
const mid = (html, cls = '') => `<div class="mid ${cls}">${html}</div>`;
const screens = {
  goal: () => `<h1 tabindex="-1">What brings you here?</h1><p class="sub">FORM writes your first week from a few answers. No account.</p>
    ${mid(`<div class="opts list">${GOALS.map(([v, l, i]) => opt('goal', v, l, S.a.goal === v, i)).join('')}</div>`)}`,
  runs: () => {
    const n = S.a.runsPerWeek, has = Number.isInteger(n), word = ['', 'One run', 'Two runs', 'Three runs', 'Four runs', 'Five runs', 'Six runs', 'Seven runs'][n];
    return `<h1 tabindex="-1">How many days a week do you run?</h1><p class="sub">Lately, over the last month. Zero is a fine answer.</p>
    ${mid(`<div class="opts count">${[0, 1, 2, 3, 4, 5, 6, 7].map(k => opt('runsPerWeek', k, k, n === k)).join('')}</div>
    ${has ? `<p class="sub" style="margin-top:18px">${n ? `${word} a week. FORM starts there.` : 'Then this is where it starts.'}</p>` : ''}
    ${n ? `<div class="sketch" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<i style="height:${k === n - 1 ? 148 : 84}px;animation-delay:${k * 60}ms"></i>`).join('')}</div>` : ''}`, 'grow')}`;
  },
  lately: () => `<h1 tabindex="-1">Your running, in three numbers</h1><p class="sub">Rough is fine. Week one is never bigger than these.</p>
    ${mid(`<h2 class="withunit">A usual week<span class="unit">${['mi', 'km'].map(u => `<button data-set="unit" data-v="${u}" aria-pressed="${S.a.unit === u}">${u}</button>`).join('')}</span></h2>${stepper('weekly', 'Distance in a usual week', S.a.weeklyDistance)}</div>
    <h2>Longest single run, last 30 days</h2>${stepper('longest', 'Longest run in the last 30 days', S.a.longest30)}</div>
    <h2>Of the last four weeks, you ran in</h2>${group('weeksConsistent', [[4, 'All four'], [3, 'Three'], [2, 'Two'], [1, 'One']], 'center')}
    <h2>You have been running for</h2>${group('experience', [['under3m', 'Under 3 months'], ['under1y', 'Under a year'], ['over1y', 'Over a year']], 'center')}`, 'topped')}`,
  before: () => `<h1 tabindex="-1">Have you run before?</h1><p class="sub">Either answer gets a week.</p>
    ${mid(`${group('ranBefore', [['never', 'Never, really'], ['lately', 'Yes, but not lately']], 'two center')}
    ${S.a.ranBefore === 'lately' ? `<h2>Since you ran regularly</h2>${group('away', [['under1m', 'About a month'], ['1to3m', '1 to 3 months'], ['over3m', 'Longer']], 'center')}
      <h2>What stopped you</h2>${group('awayReason', [['life', 'Life'], ['injury', 'An injury']], 'two center')}
      ${S.private.awayReason === 'injury' ? `<h2>Has a doctor or physio cleared you to run</h2>${group('cleared', [['yes', 'Yes'], ['no', 'Not yet'], ['plan', "I'm on their plan"]], 'center')}` : ''}` : ''}
    <h2>Could you jog for 20 minutes without stopping?</h2>${group('canJog20', [['yes', 'Yes'], ['unsure', 'Not sure'], ['no', 'No']], 'center')}`, 'topped')}`,
  days: () => `<h1 tabindex="-1">Which days can you run?</h1><p class="sub">FORM picks from these and leaves the rest alone.</p>
    ${mid(`${dayRows('day')}
    ${S.a.days.length > 1 ? `<h2>Best day for your longest one</h2><div class="opts center">${[...S.a.days.map(d => [d, d]), ['', 'No preference']].map(([v, l]) => opt('longDay', v, l, (S.a.longDay || '') === v)).join('')}</div>` : ''}`)}`,
  lifts: () => `<h1 tabindex="-1">Lifting or classes?</h1><p class="sub">Tap a day once for lifting, twice for legs, three times for a class.</p>
    ${mid(dayRows('lift'))}`,
  race: () => `<h1 tabindex="-1">A race on the calendar?</h1><p class="sub">FORM builds toward it and tells you where you will be by race day.</p>
    ${mid(`<div class="opts list">${[['', 'No race'], ['5k', '5K'], ['10k', '10K'], ['half', 'Half marathon'], ['marathon', 'Marathon']].map(([v, l]) => opt('raceDistance', v, l, (S.a.raceDistance || '') === v)).join('')}</div>
    ${S.a.raceDistance ? `<h2>Race day</h2><input type="date" id="racedate" min="${today()}" value="${S.a.raceDate || ''}" aria-label="Race date">` : ''}`)}`,
  checks: () => {
    const q = (key, label, yesFirst) => `<div class="q"><span>${label}</span><span class="yn">${(yesFirst ? [[true, 'Yes'], [false, 'No']] : [[false, 'No'], [true, 'Yes']]).map(([v, l]) => `<button data-check="${key}" data-v="${v}" aria-pressed="${S.private[key] === v}">${l}</button>`).join('')}</span></div>`;
    const wd = (new Date().getDay() + 6) % 7;
    return `<h1 tabindex="-1">Anything we should look after?</h1><p class="sub">These answers stay with you. FORM never saves or sends them.</p>
    ${mid(`<div class="checks">${q('adult', "I'm 18 or older", true)}${q('pain', 'Something hurts right now when I run or walk')}${q('medical', 'A doctor has told me to limit exercise, or I get chest pain, dizziness or fainting when I push')}${q('lastYear', 'An injury stopped my running for over a week in the last 12 months')}${runner() && wd < 3 ? q('ranThisWeek', "I've already run this week") : ''}</div>`, 'topped')}`;
  },
};
function ready(name) {
  const a = S.a, p = S.private;
  if (name === 'goal') return !!a.goal;
  if (name === 'runs') return Number.isInteger(a.runsPerWeek);
  if (name === 'lately') return a.weeklyDistance > 0 && a.longest30 > 0 && !!a.weeksConsistent && !!a.experience;
  if (name === 'before') return !!a.ranBefore && !!a.canJog20 && (a.ranBefore === 'never' || (!!a.away && !!p.awayReason && (p.awayReason !== 'injury' || !!p.cleared)));
  if (name === 'days') return a.days.length > 0;
  if (name === 'lifts') return true;
  if (name === 'race') return !a.raceDistance || !!a.raceDate;
  if (name === 'checks') return ['adult', 'pain', 'medical', 'lastYear'].every(k => typeof p[k] === 'boolean') && (!(runner() && (new Date().getDay() + 6) % 7 < 3) || typeof p.ranThisWeek === 'boolean');
  return true;
}
// seven days, one to a row
function dayRows(mode) {
  return `<div class="days" data-tap="${mode}">${DAYS.map(day => {
    const run = S.a.days.includes(day), legs = S.a.legDays.includes(day), lift = S.a.liftDays.includes(day), cls = S.a.fixed.some(f => f.day === day);
    const own = legs ? 'Legs' : lift ? 'Lift' : cls ? 'Class' : '';
    const on = mode === 'day' ? run : !!own;
    const what = mode === 'day' ? (run ? (day === S.a.longDay ? 'Longest run' : 'Run') : '') : own ? `${own}${cls && !lift ? I.cls : I.lift}` : run ? 'Can run' : '';
    return `<button class="day ${on ? 'on' : 'quiet'}" data-day="${day}" aria-pressed="${on}">${C.dayName(day)}<span class="what">${what}</span></button>`;
  }).join('')}</div>`;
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
    safety: { adult: p.adult, pain: p.pain === true, medical: p.medical === true, lastYear: p.lastYear === true },
  };
}
function makeWeek() {
  const ans = answersNow();
  const first = E.firstWeek(ans);
  if (!first.ok) { S.stop = { code: first.stop, race: first.race }; S.private = {}; save(); track('stopped', { code: first.stop }); return render(); }
  S.stop = null;
  S.plan = { answers: E.keepable(ans), ops: [], weeks: [first.week], done: {}, kept: false, madeAt: today(), source: source(), version: E.VERSION };
  S.private = {}; // the health answers have done their job
  save(); track('week_made', { profile: first.profile, track: first.track });
  render({ fresh: true });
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

let ui = { move: null, lit: null, toast: null, undo: null };
function tileModels(week) {
  const mv = ui.move;
  return weekTiles(week, mv ? {
    cls: day => (day === mv.from ? 'held' : (() => { const x = mv.opts.find(q => q.day === day); return !x ? '' : x.ok ? `target${x.best ? ' best' : ''}` : 'no'; })()),
    note: day => { if (day === mv.from) return 'Moving'; const x = mv.opts.find(q => q.day === day); return x ? (x.best ? C.pick : SHORT[worst(x.notes)] || ' ') : ' '; },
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
  const pv = E.preview(S.plan.answers, 6);
  const over = dates && today() > dates[6];
  const runs = E.runsOf(week), done = S.plan.done[n] || {};
  const allDone = runs.length > 0 && runs.every(r => done[r.day]);
  const mv = ui.move;
  const tl = tiles(tileModels(week), { cls: o.fresh ? 'rise' : '' });
  const isRunItem = i => i.kind === 'run' || i.kind === 'runwalk' || i.kind === 'own';
  const longest = E.longOf(week) || 1;
  const nextDay = mv ? null : (week.days.find(d => !d.past && d.items.some(isRunItem) && !done[d.day]) || {}).day;
  const rows = week.days.map(d => {
    const run = d.items.find(isRunItem), race = d.items.find(i => i.kind === 'race'), others = d.items.filter(i => !isRunItem(i) && i.kind !== 'race');
    const iso = dates && dates[DAYS.indexOf(d.day)], day = `<span class="d">${d.day}</span>`;
    if (race) return `<div class="row">${day}<span class="t"><b>${esc(C.title(race))}</b><small>${esc(C.detail(race))}</small></span><span></span></div>`;
    if (run && d.day === nextDay) return `<button class="sheet" data-open="${d.day}"><span class="d">${iso ? (iso === today() ? 'Today' : esc(C.dateWords(iso))) : C.dayName(d.day)}</span><h3>${esc(C.title(run))}</h3><p>${esc(C.tag(run, others) || C.feel(run))}</p><span class="block" style="--w:${Math.round(34 + 66 * run.amount.v / longest)}%"></span><span class="go">How to run it<i>${I.go}</i></span></button>`;
    if (run) return `<button class="row ${done[d.day] ? 'isdone' : ''}" data-open="${d.day}">${day}<span class="t"><b>${esc(C.title(run))}</b>${C.tag(run, others) ? `<small>${esc(C.tag(run, others))}</small>` : ''}</span>${done[d.day] ? '<span class="ok">Done</span>' : `<span class="block ${run.role === 'long' ? 'long' : ''}" style="width:${Math.round(30 + 66 * run.amount.v / longest)}px;height:${run.role === 'long' ? 26 : 14}px"></span>`}</button>`;
    if (others.length) return `<div class="row">${day}<span class="t"><b>${esc(others.map(C.title).join(', '))}</b></span><span class="mark">${others.some(i => i.kind === 'lift') ? I.lift : I.cls}</span></div>`;
    return `<div class="row open">${day}<span class="t"><b>Open</b></span><span></span></div>`;
  }).join('');
  const whys = n === 1 ? first.why.map((w, i) => `<li><button data-why="${i}" aria-pressed="${ui.why === i}">${esc(C.why(w))}</button></li>`).join('') : '';
  const rw = pv.raceWeek, span = rw ? Math.min(rw, 40) : 8;
  const season = span > pv.weeks.length ? E.preview(S.plan.answers, span).weeks : pv.weeks;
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
    ? `<h1 tabindex="-1">${o.back ? 'Your week, as you left it' : 'Your first week'}</h1><p class="sub">${esc(C.starts(first))}</p>`
    : `<h1 tabindex="-1">Week ${n}</h1><p class="sub">${esc(C.weekNote(week) || 'Built from how the last one went.')}</p>`;
  const review = S.plan.kept && (over || allDone) ? `<div class="toast"><span>${allDone ? 'Every run done.' : 'This week has finished.'} How did it feel?</span></div><div class="felt">${[['easy', 'Easy'], ['right', 'About right'], ['hard', 'Hard']].map(([v, l]) => `<button class="opt" data-felt="${v}">${l}</button>`).join('')}</div><button class="text" data-hurt>Something hurts</button>` : '';
  const after = first.grows || pv.raceWeek
    ? `<h2>${rw ? 'To race day' : 'The weeks after'}: your long run, in ${unit}</h2><div class="chart"><div class="bars" style="--gap:${season.length > 20 ? 2 : season.length > 10 ? 3 : 6}px">${bars}</div>${usualLine}</div>${pv.race ? `<p class="note">${esc(C.raceLine(pv.race))}</p>` : ''}`
    : `<h2>The weeks after</h2><p class="note">${first.profile === 'high' ? 'FORM holds your week where you have it until it has seen you run.' : 'Your week holds at this size, and strides arrive when it has gone well.'}</p>${first.profile === 'high' ? '' : '<button class="text" data-build>Build it up instead</button>'}`;
  const action = mv ? '' : !S.plan.kept ? `<button class="pill" data-keep>Keep this week ${I.go}</button>` : CONFIG.appCanClaim && phone() === 'ios' ? `<a class="pill" href="${CONFIG.appStore}" data-getform>Get FORM</a>` : CONFIG.calendar && weekDates(first, n) ? `<button class="pill" data-cal>Add to my calendar</button>` : '';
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

function coverScreen() {
  return `<div class="photo" style="z-index:0"><img src="/assets/home/20261001/brice-owner-1021.webp" alt="Brice at the track"></div>
    <h1 tabindex="-1">Your first week, written around you.</h1><p class="sub">Seven questions. No account.</p>
    <div class="foot"><a class="text" href="/form/try/">See the app</a><button class="pill" data-start>Start ${I.go}</button></div>`;
}
function stopScreen() {
  const s = C.stop(S.stop.code, S.stop);
  return `<h1 tabindex="-1">${esc(s.title)}</h1><p class="sub">${esc(s.body)}</p>
    ${mid(`<ol class="steps">${s.next.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`)}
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
  document.body.className = `${cover || S.stop || name === 'checks' ? 'night' : ''} ${asking ? 'asking' : ''} ${cover ? 'covering' : ''}`;
  pos().innerHTML = asking ? `<button class="backbtn" data-back aria-label="Back">${I.back}</button><span class="count">${S.step + 1} of ${steps().length}</span>` : '';
  const foot = asking ? `<div class="foot"><span class="hint">${resumed && !o.moved ? 'Picking up where you left off.' : ''}</span>${name === 'goal' ? '' : `<button class="pill" data-next ${ready(name) ? '' : 'disabled'}>${name === 'checks' ? 'Write my week' : 'Next'} ${I.go}</button>`}</div>` : '';
  const keepScroll = o.keep ? scrollY : 0;
  app.innerHTML = `<section class="screen ${cover ? 'cover' : ''}" ${o.keep ? 'style="animation:none"' : ''}>${html}${foot}</section>`;
  if (o.keep) scrollTo(0, keepScroll); else { scrollTo(0, 0); const h = app.querySelector('h1'); if (h && !o.first) h.focus({ preventScroll: true }); }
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

function openRun(day) {
  if (ui.move) { ui.move = null; paint(); }
  const week = weekNow(), item = week.days.find(d => d.day === day).items.find(i => i.kind === 'run' || i.kind === 'runwalk' || i.kind === 'own');
  const first = firstOf(), done = (S.plan.done[week.n] || {})[day];
  const dates = weekDates(first, week.n), reached = !dates || dates[DAYS.indexOf(day)] <= today();
  panel(`<h3>${esc(C.title(item))}</h3><p>${esc(C.detail(item))}</p>
    <div class="acts">${S.plan.kept && reached && !done ? `<button class="pill" data-done="${day}">I did it</button>` : ''}${!done ? `<button class="pill soft" data-move="${day}">Move it</button>` : ''}
    ${!done && first.ownWorkout && item.kind === 'run' && item.role === 'easy' ? `<button class="text" data-own="${day}">Make it my own workout</button>` : ''}
    ${!done ? `<button class="text" data-leave="${day}">Leave it out</button>` : ''}<button class="text" data-close>Close</button></div>`);
}
function keepPanel(state) {
  const p = phone();
  const where = p === 'other' ? 'in this browser' : 'on this phone';
  const cal = CONFIG.calendar && weekDates(firstOf(), weekNow().n);
  const head = state === 'saving' ? '<h3>Keeping your week</h3><p>One moment.</p>'
    : `<h3>Your week is kept</h3><p>${state === 'offline' ? `FORM couldn't be reached, so it is saved ${where} only.` : `It is saved ${where}, on this page.`} Come back here to move a run or mark one done.</p>`;
  const lasts = S.plan.token ? '' : `<p>Browsers can clear a page you haven't opened in a week. ${cal ? 'Your calendar keeps a copy that stays.' : 'Open this page once a week and it stays.'}</p>`;
  const code = S.plan.code ? `<p>Your code, if you ever need it</p><div class="code">${esc(S.plan.code)}</div>` : '';
  const main = cal ? '<button class="pill" data-cal>Add to my calendar</button>' : '<button class="pill" data-close>Got it</button>';
  const next = p === 'ios' && CONFIG.appCanClaim
    ? `<p>Get FORM, then open this page again: it hands your week to the app.</p><div class="acts"><a class="pill" href="${CONFIG.appStore}" data-getform>Get FORM</a><button class="text" data-close>Stay here</button></div>`
    : `<div class="acts">${main}${cal ? '<button class="text" data-close>Done</button>' : ''}${p === 'android' ? '<button class="text" data-android>Tell me when Android is ready</button>' : ''}</div>`;
  panel(state === 'saving' ? head : head + lasts + code + next + (state === 'offline' ? '<div class="acts"><button class="text" data-retry>Try again</button></div>' : ''));
}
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
  track('calendar', {});
}
async function keep() {
  S.plan.kept = true;
  const ok = save();
  track('week_kept', {});
  if (!ok) return panel(`<h3>This browser won't save</h3><p>Private browsing is on, so the week can't be kept here. Take a screenshot, or open this page in a normal tab.</p><div class="acts"><button class="pill" data-close>Got it</button></div>`);
  again();
  if (!CONFIG.keepUrl) return keepPanel('kept');
  keepPanel('saving');
  try {
    const r = await fetch(CONFIG.keepUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ version: S.plan.version, answers: S.plan.answers, ops: S.plan.ops, source: S.plan.source }) });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json(); S.plan.token = j.token; S.plan.code = j.code; save(); keepPanel('kept');
  } catch { keepPanel('offline'); }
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
  const opts = E.moveOptions(firstOf(), weekNow(), day);
  if (!opts.length) return;
  ui = { ...ui, move: { from: day, opts }, lit: null, why: null, toast: null, undo: null };
  closePanel(); paint();
  app.querySelectorAll('.why button').forEach(b => b.setAttribute('aria-pressed', 'false'));
}
function drop(to, o = {}) {
  const mv = ui.move; if (!mv) return;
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
  if (r.also && !o.last) panel(`<h3>One more?</h3><p>${esc(C.alsoOffer(r.also))}</p><div class="acts"><button class="pill" data-also="${r.also.from}:${r.also.to}">Do it</button><button class="text" data-close>Leave it</button></div>`);
}
function undo() {
  if (!ui.undo) return;
  S.plan.weeks[S.plan.weeks.length - 1] = ui.undo.week;
  if (ui.undo.ops != null) S.plan.ops.length = ui.undo.ops;
  if (ui.undo.done) S.plan.done = JSON.parse(ui.undo.done);
  ui = { move: null, lit: null, toast: 'Put back.', undo: null };
  save(); again();
}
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
  if (d.check) { S.private[d.check] = d.v === 'true'; return again(); }
  if (d.step) { const [id, by] = d.step.split(':'), el = document.getElementById(id); const v = Math.max(0, (parseFloat(el.value) || 0) + Number(by)); el.value = v ? String(Math.round(v * 10) / 10) : ''; readNumbers(); save(); const b = app.querySelector('[data-next]'); if (b) b.disabled = !ready(steps()[S.step]); return; }
  const tile = t.closest('.tile,.day');
  if (tile) {
    const day = tile.dataset.day, mode = tile.parentElement.dataset.tap, a = S.a;
    if (mode === 'day') { a.days = a.days.includes(day) ? a.days.filter(x => x !== day) : DAYS.filter(x => a.days.includes(x) || x === day); if (!a.days.includes(a.longDay)) a.longDay = null; save(); return again(); }
    if (mode === 'lift') { // none → lift → legs → class → none
      const lift = a.liftDays.includes(day), legs = a.legDays.includes(day), cls = a.fixed.some(f => f.day === day);
      a.liftDays = a.liftDays.filter(x => x !== day); a.legDays = a.legDays.filter(x => x !== day); a.fixed = a.fixed.filter(f => f.day !== day);
      if (!lift && !cls) a.liftDays.push(day);
      else if (lift && !legs) { a.liftDays.push(day); a.legDays.push(day); }
      else if (lift && legs) a.fixed.push({ day, label: 'Class' });
      a.liftDays = DAYS.filter(x => a.liftDays.includes(x)); a.legDays = DAYS.filter(x => a.legDays.includes(x));
      save(); return again();
    }
    if (S.plan && !S.stop) {
      if (ui.move) { if (day === ui.move.from) { ui.move = null; return paint(); } const o = ui.move.opts.find(x => x.day === day); if (o && o.ok) return drop(day); return; }
      if ('run' in tile.dataset && !tile.classList.contains('past')) return startMove(day);
    }
    return;
  }
  if ('cancel' in d) { ui.move = null; return paint(); }
  if ('undo' in d) return undo();
  if (d.open) return openRun(d.open);
  if (d.move) return startMove(d.move);
  if (d.leave) { const w = weekNow(); S.plan.weeks[S.plan.weeks.length - 1] = E.leaveOut(w, d.leave); if (w.n === 1) S.plan.ops.push({ op: 'leave', day: d.leave }); ui = { move: null, lit: null, toast: `${C.dayName(d.leave)}'s run is out. The rest of the week stands.`, undo: { week: w, ops: w.n === 1 ? S.plan.ops.length - 1 : null } }; save(); closePanel(); return again(); }
  if (d.own) { const w = weekNow(); S.plan.weeks[S.plan.weeks.length - 1] = E.ownWorkout(firstOf(), w, d.own); if (w.n === 1) S.plan.ops.push({ op: 'own', day: d.own }); save(); closePanel(); return again(); }
  if (d.also) { const [from, to] = d.also.split(':'); closePanel(); const firstTo = ui.lit && ui.lit[0]; ui = { ...ui, back: ui.undo, move: { from, opts: E.moveOptions(firstOf(), weekNow(), from) } }; return drop(to, { last: true, first: firstTo }); } // one follow-up, never a chain
  if (d.why != null) { const first = firstOf(), w = first.why[Number(d.why)], week = weekNow(), runs = E.runsOf(week); const on = ui.why === Number(d.why);
    const days = !w ? [] : w.code === 'cap_longest' ? runs.filter(r => r.role === 'long').map(r => r.day) : w.code === 'run_first' ? [w.day] : w.code.startsWith('strides') ? (runs.some(r => r.strides) ? runs.filter(r => r.strides) : runs.filter(r => r.role === 'easy')).map(r => r.day) : w.code === 'added_day' || w.code === 'own_workout' ? runs.filter(r => r.role === 'easy').map(r => r.day) : runs.map(r => r.day);
    ui = { ...ui, move: null, why: on ? null : Number(d.why), lit: on ? null : days };
    app.querySelectorAll('.why button').forEach((b, i) => b.setAttribute('aria-pressed', String(ui.why === i))); return paint(); }
  if ('keep' in d) return keep();
  if ('retry' in d) return keep();
  if ('cal' in d) return toCalendar();
  if ('getform' in d) return track('get_form', {});
  if ('android' in d) return androidPanel();
  if ('androidSend' in d) return androidSend();
  if (d.done) { const n = weekNow().n; (S.plan.done[n] = S.plan.done[n] || {})[d.done] = true; save(); track('run_done', { week: n }); closePanel(); ui.toast = null; return again(); }
  if (d.felt || 'hurt' in d) {
    const first = firstOf(), week = weekNow(), runs = E.runsOf(week), done = S.plan.done[week.n] || {};
    const r = E.nextWeek(first, S.plan.weeks, { planned: runs.length, done: runs.filter(x => done[x.day]).length, felt: d.felt || null, hurt: 'hurt' in d });
    if (!r.ok) { S.stop = { code: r.stop, race: first._n.race }; track('stopped', { code: r.stop }); return render(); }
    S.plan.weeks.push(r.week); ui = { move: null, lit: null, toast: null, undo: null }; save(); track('next_week', { week: r.week.n, held: r.week.held || null }); return render({ fresh: true });
  }
  if ('build' in d) { S.plan.answers.goal = 'farther'; const f = E.firstWeek(S.plan.answers); if (f.ok) { S.plan.ops = []; S.plan.weeks = [f.week]; S.plan.done = {}; } save(); return render({ fresh: true }); }
  if ('change' in d) { // every answer reopens prefilled; the checks are asked again because they were never stored
    if (S.plan && S.plan.kept) return panel(`<h3>Change your answers?</h3><p>FORM will write a new first week from them. The one you kept is replaced.</p><div class="acts"><button class="pill" data-change-yes>Change them</button><button class="text" data-close>Keep my week</button></div>`);
    return startOver();
  }
  if ('changeYes' in d) { closePanel(); return startOver(); }
});
function startOver() { S.plan = null; S.stop = null; S.started = true; S.step = 0; ui = { move: null, lit: null, toast: null, undo: null }; save(); render({ moved: true }); }
addEventListener('keydown', e => { if (e.key === 'Escape') { if (document.querySelector('.panel')) closePanel(); else if (ui.move) { ui.move = null; paint(); } } });

track('opened', {});
render({ first: true, back: !!(S.plan && saved && S.plan.kept) });
