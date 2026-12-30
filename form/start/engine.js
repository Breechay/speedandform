// FORM first-week engine (fw1). One file, no imports: runs in a browser, Node and Deno.
//
// It writes a first week, and the weeks after it, for someone no coach has looked at.
// When it should not write one, it says why with a code, and copy.mjs gives the next step.
// Every number is in BOUNDS and explained in RULES.md beside this file: change both together.
// The engine returns facts and codes. Words live in copy.mjs.

export const VERSION = 'fw1';
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const BOUNDS = {
  GUARD: 1.10,           // no run more than 10% longer than the longest run of the last 30 days
  WEEK1_GUARD: 1.00,     // week one: nothing longer than they have already done
  WEEK_GROWTH: 1.10,     // a week is at most 10% bigger than the biggest of the three before it
  CUTBACK_EVERY: 4,      // three weeks forward, the fourth goes back to where the cycle began
  RACE_TOO_CLOSE_DAYS: 21,
  REGULAR_WEEK: { mi: 10, km: 16 },
  HIGH_WEEK: { mi: 40, km: 64 },
  SHORT_RUN: { mi: 2, km: 3 },      // the size of an added third run
  THIRD_RUN_WEEK: 5,     // two runs a week become three after four weeks of their own
  MIN_RUN: { mi: 1, km: 1.5, min: 10 },
  CONSISTENCY: [0.5, 0.6, 0.8, 1, 1], // share of their usual week, by weeks run of the last four
  LONG_SHARE: [1, 1, 0.65, 0.45, 0.36, 0.31, 0.28, 0.26], // long run's share of the week, by runs a week
  RUNWALK: { short: 20, long: 30, step: 5, shortCap: 40, longCap: { none: 60, '5k': 45, '10k': 75, half: 120, marathon: 180 } }, // minutes, walking included
  STEADY: [20, 20, 25],             // minutes, for someone who can jog 20 minutes but has no recent running
  STRIDES: 4,
  BUILD_GOALS: ['first', 'farther', 'race'], // other goals hold the week where it is until the person asks to build
  LONG_CEILING: { mi: 10, km: 16, min: 60 }, // with no race, the long run builds to here and holds
  PEAK_LONG: { '5k': { mi: 3, km: 5 }, '10k': { mi: 6, km: 10 }, half: { mi: 10, km: 16 }, marathon: { mi: 18, km: 29 } },
  TAPER_WEEKS: { '5k': 1, '10k': 1, half: 2, marathon: 3 },
};

// ---------------------------------------------------------------- small tools
const r2 = v => Math.round(v * 100) / 100;
const floorTo = (v, g) => r2(Math.floor((v + 1e-9) / g) * g);
// Numbers a person would say: halves under ten, whole numbers above. Tenths only where a half
// is too coarse: under two miles (three km), and for a building long run under five, where 10% is less than a half.
const small = u => (u === 'km' ? 3 : 2);
const gridLong = (v, u, fine) => (u === 'min' ? 1 : v < small(u) || (fine && v < 5) ? 0.1 : v < 10 ? 0.5 : 1);
const gridEasy = (v, u) => (u === 'min' ? 1 : v < small(u) ? 0.1 : v < 10 ? 0.5 : 1);
const int = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(Number(v) || 0)));
const num = (v, hi) => Math.min(hi, Math.max(0, Number(v) || 0));
const di = d => DAYS.indexOf(d);
const dayBefore = d => DAYS[(di(d) + 6) % 7];
const gap = (a, b) => { const x = Math.abs(di(a) - di(b)); return Math.min(x, 7 - x); };
const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s);
const utc = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
const addDays = (s, k) => new Date(utc(s) + k * 864e5).toISOString().slice(0, 10);
const weekdayOf = s => (new Date(utc(s)).getUTCDay() + 6) % 7; // Mon = 0
const isRun = i => i.kind === 'run' || i.kind === 'runwalk' || i.kind === 'own';

// ---------------------------------------------------------------- answers
export function normalize(a = {}) {
  const u = a.unit === 'km' ? 'km' : 'mi';
  const pick = list => DAYS.filter(d => Array.isArray(list) && list.includes(d));
  const lifts = pick(a.liftDays);
  let runs = int(a.runsPerWeek, 0, 7);
  let longest = num(a.longest30, u === 'mi' ? 60 : 100);
  let weekly = num(a.weeklyDistance, u === 'mi' ? 150 : 240);
  if (!runs || !longest) { runs = 0; longest = 0; weekly = 0; }
  if (runs) { weekly = Math.max(weekly, longest); weekly = Math.min(weekly, longest * runs); }
  const s = a.safety || {};
  const today = isDate(a.today) ? a.today : null;
  let race = a.race && ['5k', '10k', 'half', 'marathon'].includes(a.race.distance) && isDate(a.race.date)
    ? { distance: a.race.distance, date: a.race.date } : null;
  if (race && today && daysBetween(today, race.date) < 0) race = null; // a race that has been run is not a race to plan for
  return {
    u, goal: ['first', 'faster', 'farther', 'stronger', 'lift', 'race', 'exploring'].includes(a.goal) ? a.goal : 'exploring', runs, weekly: r2(weekly), longest: r2(longest),
    consistent: runs ? int(a.weeksConsistent ?? 4, 1, 4) : 0,
    exp: ['none', 'under3m', 'under1y', 'over1y'].includes(a.experience) ? a.experience : (runs ? 'under3m' : 'none'),
    canJog20: ['yes', 'unsure', 'no'].includes(a.canJog20) ? a.canJog20 : 'unsure',
    away: ['under1m', '1to3m', 'over3m'].includes(a.away) ? a.away : null,
    awayReason: a.awayReason === 'injury' ? 'injury' : (a.away ? 'life' : null),
    cleared: ['yes', 'no', 'plan'].includes(a.cleared) ? a.cleared : null,
    days: pick(a.days), longDay: DAYS.includes(a.longDay) ? a.longDay : null,
    lifts, legs: lifts.filter(d => Array.isArray(a.legDays) && a.legDays.includes(d)),
    fixed: (Array.isArray(a.fixed) ? a.fixed : []).filter(f => f && DAYS.includes(f.day)).slice(0, 7)
      .map(f => ({ day: f.day, label: String(f.label || 'Class').slice(0, 40) })),
    race, today,
    safety: { adult: s.adult === true ? true : s.adult === false ? false : null, pain: s.pain === true, medical: s.medical === true, lastYear: s.lastYear === true,
      condition: s.condition === true, conditionCleared: s.conditionCleared === true ? true : s.conditionCleared === false ? false : null },
    gentlyFlag: a.gently === true, holdFlag: a.hold === true, startAsNew: a.startAsNew === true, notRunYet: a.ranThisWeek === false,
  };
}

// Already running, most weeks, for months. FORM doesn't stop what they do, and doesn't add to it without their doctor's word.
export const alreadyRunning = n => n.runs >= 2 && n.longest >= BOUNDS.MIN_RUN[n.u] && n.consistent >= 3 && (n.exp === 'under1y' || n.exp === 'over1y');
export const holdsStill = n => n.holdFlag || (n.safety.condition && n.safety.conditionCleared === false);
// ---------------------------------------------------------------- when FORM writes nothing
// Each code has an explanation and a next step in copy.mjs. Nobody is left waiting.
export function stopFor(n) {
  if (n.safety.adult === false) return 'minor';
  if (n.safety.adult !== true) return 'ask_age';
  if (n.safety.medical) return 'medical';
  if (n.safety.pain) return 'pain';
  if (n.safety.condition && n.safety.conditionCleared === null) return 'ask_condition';
  // Someone starting from nothing asks their doctor first. Someone already running keeps what they do now: see holdsStill.
  if (n.safety.condition && n.safety.conditionCleared === false && !alreadyRunning(n)) return 'condition';
  if (n.awayReason === 'injury' && !n.startAsNew) {
    if (n.cleared === 'no') return 'not_cleared';
    if (n.cleared === 'plan') return 'their_plan';
    if (n.cleared !== 'yes') return 'ask_cleared';
  }
  if (!n.days.length) return 'no_days';
  if (n.race && n.today && daysBetween(n.today, n.race.date) < BOUNDS.RACE_TOO_CLOSE_DAYS) return 'race_close';
  return null;
}

// ---------------------------------------------------------------- who this is
export function profileOf(n) {
  const afterInjury = n.startAsNew || (n.awayReason === 'injury' && n.cleared === 'yes');
  if (afterInjury) return { kind: 'returning', track: 'minutes', mode: 'runwalk' };
  if (!n.runs) {
    const kind = n.exp === 'none' && !n.away ? 'new' : 'returning';
    return { kind, track: 'minutes', mode: n.canJog20 === 'yes' ? 'steady' : 'runwalk' };
  }
  if (n.longest < BOUNDS.MIN_RUN[n.u]) return { kind: 'light', track: 'minutes', mode: 'runwalk' };
  if (n.weekly >= BOUNDS.HIGH_WEEK[n.u] || n.runs >= 6) return { kind: 'high', track: 'distance' };
  if (n.runs >= 3 && n.weekly >= BOUNDS.REGULAR_WEEK[n.u]) return { kind: 'regular', track: 'distance' };
  return { kind: 'light', track: 'distance' };
}

// A gentler start: week two repeats week one, and no fast running in the first four weeks.
export function gentlyOf(n) {
  if (n.gentlyFlag || n.startAsNew || n.safety.lastYear || n.safety.condition) return true;
  if (n.awayReason === 'injury') return true;
  if (n.runs > 0 && n.consistent <= 1) return true;
  return !n.runs && n.away === '1to3m';
}

// Does the week grow? People not yet running always build toward running. A high-volume runner holds:
// FORM has not seen them run. Everyone else builds only when the goal asks for it.
export function growOf(n, prof) {
  if (holdsStill(n)) return false;
  if (prof.track === 'minutes') return true;
  if (prof.kind === 'high') return false;
  return !!n.race || BOUNDS.BUILD_GOALS.includes(n.goal);
}
function longCeiling(n, unit) {
  if (unit === 'min') return BOUNDS.LONG_CEILING.min;
  const top = n.race ? BOUNDS.PEAK_LONG[n.race.distance][n.u] : BOUNDS.LONG_CEILING[n.u];
  return Math.max(top, n.longest);
}

// The first position in the plan where strides may appear. 99 = not in this plan.
export function stridesFrom(n, prof, gently) {
  if (prof.mode === 'runwalk' || holdsStill(n)) return 99;
  if (gently || prof.track === 'minutes') return 5;
  if (n.legacyReplay) {
    const settled = n.consistent >= 3 && (n.exp === 'under1y' || n.exp === 'over1y');
    if (prof.kind === 'high' || (prof.kind === 'regular' && settled)) return 1;
  }
  return 2;
}

// ---------------------------------------------------------------- where the runs go
function combos(list, k) {
  if (k === 0) return [[]];
  if (list.length < k) return [];
  const [h, ...t] = list;
  return [...combos(t, k - 1).map(c => [h, ...c]), ...combos(t, k)];
}
function minGap(days) {
  let m = 7;
  for (let i = 0; i < days.length; i++) for (let j = i + 1; j < days.length; j++) m = Math.min(m, gap(days[i], days[j]));
  return m;
}
// The long run: the day they asked for; else the weekend; never the day after legs if another day works.
// On a lifting day the run goes first, which is better than running on tired legs the day after.
function longIn(n, set) {
  if (n.longDay && set.includes(n.longDay)) return n.longDay;
  const afterLegs = d => n.legs.includes(dayBefore(d));
  const lift = d => n.lifts.includes(d);
  const weekend = ['Sat', 'Sun'].filter(d => set.includes(d));
  const late = ['Fri', 'Thu', 'Wed', 'Tue', 'Mon'].filter(d => set.includes(d));
  return weekend.find(d => !afterLegs(d) && !lift(d)) || weekend.find(d => !afterLegs(d))
    || late.find(d => !afterLegs(d) && !lift(d)) || late.find(d => !afterLegs(d)) || weekend[0] || late[0];
}
// spaced: people new to running get a day between runs, or fewer runs.
export function place(n, count, spaced, days = n.days) {
  const avail = days.slice();
  if (count === 2 && tightWindow(n) && avail.length === 3) spaced = true;
  count = Math.max(1, Math.min(count, avail.length));
  if (spaced) while (count > 1 && !combos(avail, count).some(c => minGap(c) >= 2)) count--;
  const wantLong = n.longDay && avail.includes(n.longDay) ? [n.longDay] : ['Sat', 'Sun'].filter(d => avail.includes(d));
  let best = null;
  for (const c of combos(avail, count)) {
    if (spaced && count > 1 && minGap(c) < 2) continue;
    const long = longIn(n, c);
    let adjacent = 0;
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) if (gap(c[i], c[j]) === 1) adjacent++;
    const score = 100 * Math.min(minGap(c), 3)
      + (wantLong.some(d => c.includes(d)) ? 50 : 0)
      - 3 * adjacent
      - 6 * c.filter(d => n.legs.includes(dayBefore(d))).length
      - 5 * c.filter(d => n.legs.includes(d)).length
      - 2 * c.filter(d => n.lifts.includes(d) && !n.legs.includes(d)).length
      - 1 * c.filter(d => n.fixed.some(f => f.day === d)).length
      - (c.includes(DAYS[(di(long) + 1) % 7]) ? 2 : 0)
      - 0.01 * c.reduce((s, d) => s + di(d), 0);
    if (!best || score > best.score) best = { score, days: c };
  }
  if (best.days.length === 3 && tightWindow(n)) {
    const middle = middleOfWindow(n);
    const ends = best.days.filter(d => d !== middle);
    const long = longIn(n, ends);
    return { long, easy: [ends.find(d => d !== long), middle], count: 3 };
  }
  const long = longIn(n, best.days);
  const easy = best.days.filter(d => d !== long).sort((x, y) => di(x) - di(y));
  return { long, easy, count: best.days.length };
}
// Strides never land on a leg day or the day after one. No such day, no strides that week.
function strideDays(n, p, howMany) {
  const ok = p.easy.filter(d => !n.legs.includes(d) && !n.legs.includes(dayBefore(d)));
  const first = ok.filter(d => d !== dayBefore(p.long));
  return [...first, ...ok.filter(d => !first.includes(d))].slice(0, howMany);
}

// ---------------------------------------------------------------- a week as rows
function rows(n, runsByDay) {
  return DAYS.map(day => {
    const items = [];
    const run = runsByDay[day];
    const lift = n.lifts.includes(day);
    if (run) items.push(tag(n, run, day));
    if (lift) items.push({ kind: 'lift', legs: n.legs.includes(day) });
    for (const f of n.fixed) if (f.day === day) items.push({ kind: 'class', label: f.label });
    return { day, items };
  });
}
function tag(n, run, day) {
  const { runFirst, afterLegs, day: _d, ...rest } = run;
  const out = { ...rest };
  if (n.lifts.includes(day)) out.runFirst = true;
  if (n.legs.includes(dayBefore(day))) out.afterLegs = true;
  return out;
}
export const runsOf = week => week.days.flatMap(d => d.items.filter(isRun).map(i => ({ ...i, day: d.day })));
export const totalOf = week => r2(runsOf(week).reduce((s, i) => s + i.amount.v, 0));
export const longOf = week => Math.max(0, ...runsOf(week).map(i => i.amount.v));

// ---------------------------------------------------------------- run/walk, by minutes
// Total time, walking included. The pattern is Brice's own for a first-time runner:
// five minutes of walking at each end and 1 min jog / 2 min walk for two weeks, then by feel.
function runwalkWeek(n, pos, k, days) {
  const R = BOUNDS.RUNWALK;
  const c = Math.floor((pos - 1) / 4), j = (pos - 1) % 4;
  const longStart = R.long + 15 * c, shortStart = R.short + 5 * c;
  const long = Math.min(R.longCap[n.race ? n.race.distance : 'none'], j === 3 ? longStart : longStart + R.step * j);
  const short = Math.min(R.shortCap, j === 2 ? shortStart + R.step : shortStart);
  const p = place(n, 3, true, days);
  const item = (v, role) => ({ kind: 'runwalk', role, amount: { v, u: 'min' }, pattern: pos <= 2 ? '1:2' : 'feel', strides: 0 });
  const by = {};
  for (const d of p.easy) by[d] = item(short, 'easy');
  by[p.long] = item(long, 'long');
  const w = { n: k, unit: 'min', days: rows(n, by), runs: p.count };
  if (j === 3) w.cutback = true;
  return w;
}

// ---------------------------------------------------------------- runs, by distance or steady minutes
function build(n, prof, k, unit, W, count, cap, o, days) {
  const B = BOUNDS;
  let p = place(n, count, prof.track === 'minutes', days);
  let L, sizes;
  for (;;) {
    const m = p.count - 1;
    if (o.fine) { // a building week: growth goes to the long run first, as far as the guard allows
      const keep = Math.max(B.MIN_RUN[unit], o.easyFloor || 0);
      L = Math.min(cap, m ? Math.max(W - m * keep, W * B.LONG_SHARE[p.count]) : W);
      L = floorTo(L, gridLong(L, unit, true));
    } else { // a first or holding week: the long run takes its usual share, as a number a person would say
      L = Math.min(cap, m ? W * B.LONG_SHARE[p.count] : W);
      const g = gridLong(L, unit);
      L = Math.min(floorTo(cap, gridLong(cap, unit, true)), r2(Math.round(L / g) * g));
    }
    L = Math.max(L, Math.min(B.MIN_RUN[unit], floorTo(cap, gridLong(cap, unit, true))), Math.min(o.floorLong || 0, cap));
    sizes = [];
    if (m) { // easy runs share what is left; none longer than the long run
      const each = Math.min((W - L) / m, L);
      const g = gridEasy(each, unit);
      const base = floorTo(each, g);
      let spare = unit === 'min' ? 0 : Math.min(W - L, L * m) - base * m;
      for (let i = 0; i < m; i++) { const up = spare >= g - 1e-9 && base + g <= L + 1e-9; sizes.push(r2(base + (up ? g : 0))); if (up) spare -= g; }
      if (base < B.MIN_RUN[unit]) { p = place(n, p.count - 1, prof.track === 'minutes', days); continue; }
    }
    break;
  }
  // Drop one easy run rather than folding its miles into the other days.
  // Only the full, three-day availability window qualifies, never a partial start.
  if (p.count === 3 && twoOnly(n, prof)) {
    p = place(n, 2, true, days);
    sizes = [Math.min(...sizes)];
  }
  const middle = p.count === 3 ? middleOfWindow(n) : null;
  const sd = o.strides ? strideDays(n, p, prof.kind === 'high' ? 2 : 1) : [];
  // the bigger easy runs go to the days with nothing else on them
  const busy = d => (n.lifts.includes(d) || n.legs.includes(dayBefore(d)) ? 2 : 0) + (sd.includes(d) ? 1 : 0);
  const order = middle ? p.easy : p.easy.slice().sort((x, y) => busy(x) - busy(y));
  sizes.sort((x, y) => y - x);
  // Break a rounded tie by trimming the middle. Never increase either endpoint.
  if (middle && sizes[1] === sizes[0] && sizes[1] > B.MIN_RUN[unit])
    sizes[1] = r2(Math.max(B.MIN_RUN[unit], sizes[1] - gridEasy(sizes[1], unit)));
  const by = {};
  order.forEach((d, i) => { by[d] = { kind: 'run', role: 'easy', amount: { v: sizes[i], u: unit }, strides: sd.includes(d) ? B.STRIDES : 0 }; });
  by[p.long] = { kind: 'run', role: 'long', amount: { v: L, u: unit }, strides: 0 };
  const w = { n: k, unit, days: rows(n, by), runs: p.count };
  if (o.added) w.added = true;
  return w;
}

function weekOne(n, prof, gently, days) {
  const B = BOUNDS;
  if (prof.mode === 'runwalk') return runwalkWeek(n, 1, 1, days);
  if (prof.track === 'minutes') { // steady: can jog 20 minutes, no running in the last 30 days
    const p = place(n, 3, true, days);
    const mins = p.count === 3 ? B.STEADY : p.count === 2 ? B.STEADY.slice(1) : B.STEADY.slice(2);
    const by = {};
    p.easy.forEach((d, i) => { by[d] = { kind: 'run', role: 'easy', amount: { v: mins[i], u: 'min' }, strides: 0 }; });
    by[p.long] = { kind: 'run', role: 'long', amount: { v: mins[mins.length - 1], u: 'min' }, strides: 0 };
    return { n: 1, unit: 'min', days: rows(n, by), runs: p.count };
  }
  let W = n.weekly * B.CONSISTENCY[n.consistent];
  let count = Math.min(n.runs, days.length);
  let added = false;
  const settled = n.consistent >= 3;
  // someone running once a week gets the same distance over two days. Week one is never bigger than their usual week.
  if (!gently && settled && growOf(n, prof) && n.runs === 1 && days.length > 1) { count = 2; added = true; }
  const strides = stridesFrom(n, prof, gently) <= 1;
  const cap = n.longest * B.WEEK1_GUARD;
  const w = build(n, prof, 1, n.u, W, count, cap, { strides, added }, days);
  if (!added || w.runs > n.runs) return w;
  // the added run was too small to be worth a day: back to their own week
  return build(n, prof, 1, n.u, n.weekly * B.CONSISTENCY[n.consistent], Math.min(n.runs, days.length), cap, { strides }, days);
}

// ---------------------------------------------------------------- the calendar
// Weeks run Monday to Sunday, like the app. Week one is this week only when every run still fits on
// the days left AND FORM knows nothing has been run since Monday: someone not yet running, or a runner
// who says they have not run yet this week. Otherwise they finish this week their way and start Monday.
function calendar(n, prof, gently) {
  const full = weekOne(n, prof, gently, n.days);
  if (!n.today) return { week: full, weekStart: null, startsThisWeek: false };
  const t = weekdayOf(n.today);
  const monday = addDays(n.today, -t);
  const left = n.days.filter(d => di(d) > t);
  if ((prof.track === 'minutes' || n.notRunYet) && left.length) {
    const now = weekOne(n, prof, gently, left);
    const crowded = tightWindow(n) && now.runs === 2 && minGap(runsOf(now).map(r => r.day)) < 2;
    if (!crowded && now.runs === full.runs) {
      now.days = now.days.map(d => (di(d.day) <= t ? { ...d, past: true } : d));
      return { week: now, weekStart: monday, startsThisWeek: true };
    }
  }
  return { week: full, weekStart: addDays(monday, 7), startsThisWeek: false };
}

// ---------------------------------------------------------------- first week
export function firstWeek(answers) { return generate(answers, false); }

// Only an existing saved week may use the pre-C228 rules.
function generate(answers, legacyReplay) {
  const n = normalize(answers);
  if (legacyReplay) n.legacyReplay = true;
  const stop = stopFor(n);
  if (stop) return { version: VERSION, ok: false, stop, unit: n.u, race: n.race };
  const prof = profileOf(n), gently = gentlyOf(n);
  const cal = calendar(n, prof, gently);
  const from = stridesFrom(n, prof, gently);
  const out = {
    version: VERSION, ok: true, profile: prof.kind, track: prof.track, mode: prof.mode || null, gently,
    basis: { unit: n.u, usualRuns: n.runs, usualWeek: n.weekly, longest30: n.longest, weeksOfFour: n.consistent },
    week: cal.week, weekStart: cal.weekStart, startsThisWeek: cal.startsThisWeek,
    grows: growOf(n, prof), stridesFrom: from, why: why(n, prof, gently, cal.week, from), rules: rulesUsed(n, prof, gently, cal.week, from),
    _n: n, _prof: prof,
  };
  if (prof.kind === 'high') out.ownWorkout = true;
  return out;
}
// Up to three reasons a person can use, most important first.
// Does a third run join later? Two runs a week, steady, building, a free day, and time for it before a race steps back.
function middleOfWindow(n) {
  return !n.legacyReplay && n.days.length === 3 && n.days.find(mid =>
    n.days.filter(day => gap(day, mid) === 1).length === 2);
}

const tightWindow = n => Boolean(middleOfWindow(n));
const twoOnly = (n, prof) => tightWindow(n) &&
  (prof.mode === 'runwalk' || n.weekly < BOUNDS.REGULAR_WEEK[n.u]);

function thirdRun(n, prof, gently) {
  if (twoOnly(n, prof)) return false;
  return prof.track === 'distance' && !gently && n.consistent >= 3 && growOf(n, prof) && n.runs === 2 && n.days.length > 2;
}
const inTime = n => !n.race || daysBetween(n.today, n.race.date) > 7 * (BOUNDS.THIRD_RUN_WEEK + BOUNDS.TAPER_WEEKS[n.race.distance] + 2);
function why(n, prof, gently, week, from) {
  const out = [];
  if (prof.mode === 'runwalk') out.push({ code: 'runwalk_start' });
  else if (prof.track === 'minutes') out.push({ code: 'steady_start' });
  else out.push({ code: 'cap_longest', v: n.longest, u: n.u });
  if (week.runs === 2 && twoOnly(n, prof)) out.push({ code: 'space_between' });
  if (week.added) out.push({ code: 'added_day' });
  else if (week.runs === 2 && thirdRun(n, prof, gently) && inTime(n)) out.push({ code: 'third_run_later' });
  if (n.runs && n.consistent <= 2) out.push({ code: 'patchy_month', weeks: n.consistent });
  if (gently) out.push({ code: 'gently' });
  const stacked = week.days.find(d => d.items.some(i => i.runFirst));
  if (stacked) out.push({ code: 'run_first', day: stacked.day });
  if (prof.kind === 'high') out.push({ code: 'own_workout' });
  else if (!growOf(n, prof)) out.push({ code: 'holds' });
  if (from === 2 && runsOf(week).some(i => i.role === 'easy')) out.push({ code: 'strides_week2' });
  if (from === 1 && runsOf(week).some(i => i.strides)) out.push({ code: 'strides_now' });
  return out.slice(0, 3);
}
// Every rule that shaped the week, for the record a coach reads.
function rulesUsed(n, prof, gently, week, from) {
  const r = [`profile:${prof.kind}`, `track:${prof.track}${prof.mode ? ':' + prof.mode : ''}`];
  if (prof.track === 'distance') r.push('week1_longest_guard', `consistency:${n.consistent}of4`);
  if (week.added) r.push('added_day');
  if (gently) r.push('gently');
  r.push(growOf(n, prof) ? 'builds' : 'holds');
  r.push(from === 99 ? 'strides:none' : `strides:from${from}`);
  if (n.lifts.length) r.push('lifting_kept');
  if (n.fixed.length) r.push('classes_kept');
  if (week.days.some(d => d.items.some(i => i.runFirst))) r.push('run_first_on_lift_day');
  if (week.days.some(d => d.items.some(i => i.afterLegs))) r.push('run_after_legs_unavoidable');
  if (n.race) r.push('race_outlook');
  return r;
}

// ---------------------------------------------------------------- the weeks after
// fb: what happened in the week just finished. null = it went as written.
//   { planned, done, felt: 'easy'|'right'|'hard'|null, hurt: bool, longest30?: number }
const raceWeekOf = first => {
  const n = first._n;
  return n.race && first.weekStart ? Math.floor(daysBetween(first.weekStart, n.race.date) / 7) + 1 : null;
};
const fresh = w => { const { added, moved, held, cutback, taper, ...base } = w; return { ...base, days: base.days.map(({ past, ...d }) => d) }; };

// The same runs, placed again on the person's full week. Used when the week being repeated was a
// mid-week start, whose runs sat on whatever days were left.
function relay(first, w) {
  const n = first._n, prof = first._prof;
  const all = runsOf(w);
  const long = all.find(i => i.role === 'long') || all[0];
  const easy = all.filter(i => i !== long).sort((x, y) => y.amount.v - x.amount.v);
  const p = place(n, all.length, prof.track === 'minutes', n.days);
  if (p.count !== all.length) return w;
  const sd = strideDays(n, p, easy.filter(i => i.strides).length);
  const busy = d => (n.lifts.includes(d) || n.legs.includes(dayBefore(d)) ? 2 : 0) + (sd.includes(d) ? 1 : 0);
  const order = p.count === 3 && tightWindow(n) ? p.easy : p.easy.slice().sort((x, y) => busy(x) - busy(y));
  const by = {};
  order.forEach((d, i) => { const { day, ...item } = easy[i]; by[d] = { ...item, strides: sd.includes(d) ? BOUNDS.STRIDES : 0 }; });
  const { day, ...l } = long;
  by[p.long] = l;
  return { ...w, days: rows(n, by) };
}
// A week written again (held, stepped back, tapering) still obeys the guard against what they really ran.
function again(first, base, k, flags, fb) {
  const moved = base.days.some(d => d.past);
  const w = { ...fresh(moved ? relay(first, base) : base), n: k, ...flags };
  if (!fb || !(fb.longest30 > 0) || first._prof.mode === 'runwalk') return w;
  const cap = fb.longest30 * BOUNDS.GUARD;
  if (longOf(w) <= cap + 1e-9) return w;
  const strides = runsOf(w).some(i => i.strides);
  return { ...build(first._n, first._prof, k, w.unit, totalOf(w), w.runs, cap, { strides }, first._n.days), ...flags };
}

export function nextWeek(first, weeks, fb) {
  const n = first._n, prof = first._prof, B = BOUNDS;
  const k = weeks.length + 1, last = weeks[weeks.length - 1];
  if (fb && fb.hurt) return { ok: false, stop: 'hurt' };
  const rw = raceWeekOf(first);
  if (rw && k > rw) return { ok: false, stop: 'after_race' };
  if (rw && k === rw) return { ok: true, week: raceWeek(first, weeks, k) };
  const missed = !!(fb && fb.planned > 0 && fb.done < Math.ceil(fb.planned / 2));
  if (fb && (fb.felt === 'hard' || missed)) return { ok: true, week: again(first, last, k, { held: missed ? 'missed' : 'hard' }, fb) };
  if (first.gently && weeks.length === 1) return { ok: true, week: again(first, last, k, { held: 'gentle' }, fb) };
  const forward = weeks.filter(w => !w.held); // held weeks do not move the plan forward
  const pos = forward.length + 1;
  const cycleStart = forward[Math.floor((forward.length - 1) / 4) * 4] || forward[0];
  if (rw && k >= rw - B.TAPER_WEEKS[n.race.distance]) return { ok: true, week: again(first, cycleStart, k, { taper: true }, fb) };
  const strides = pos >= first.stridesFrom;
  const unit = last.unit;
  if (!first.grows) { // the week holds its size; strides arrive when their turn comes
    const base = fresh(weeks[0]);
    let cap = longOf(base);
    if (fb && fb.longest30 > 0) cap = Math.min(cap, fb.longest30 * B.GUARD); // what they really ran wins when it is less
    return { ok: true, week: build(n, prof, k, unit, totalOf(base), base.runs, cap, { strides }, n.days) };
  }
  if (prof.mode === 'runwalk') return { ok: true, week: runwalkWeek(n, pos, k, n.days) };
  if (pos % B.CUTBACK_EVERY === 0) return { ok: true, week: again(first, forward[forward.length - 3] || forward[0], k, { cutback: true }, fb) };
  const recent = weeks.slice(-4).map(longOf);
  if (weeks.length < 4 && unit !== 'min') recent.push(n.longest);
  const ceiling = longCeiling(n, unit);
  let cap = Math.min(Math.max(...recent) * B.GUARD, ceiling);
  if (fb && fb.longest30 > 0) cap = Math.min(cap, fb.longest30 * B.GUARD); // what they really ran wins when it is less
  const biggest = Math.max(...weeks.slice(-3).map(totalOf));
  const atCeiling = Math.max(...forward.map(longOf)) >= ceiling;
  const W = atCeiling ? biggest : biggest * B.WEEK_GROWTH; // once the long run reaches its ceiling, the week stops growing
  const lastForward = forward[forward.length - 1];
  const count = lastForward.runs;
  const easyBefore = runsOf(lastForward).filter(i => i.role === 'easy').map(i => i.amount.v);
  const o = { strides, fine: true, easyFloor: easyBefore.length ? Math.min(...easyBefore) : 0, floorLong: Math.max(...forward.slice(-3).map(longOf)) };
  // Once, after a full month of their own two runs: a short third one. The long run waits that week,
  // so no single run grows. This is the only week allowed past WEEK_GROWTH.
  if (pos === B.THIRD_RUN_WEEK && thirdRun(n, prof, first.gently) && count === 2) {
    const add = B.SHORT_RUN[unit], hold = Math.min(cap, o.floorLong);
    const w = build(n, prof, k, unit, Math.min(biggest, hold + o.easyFloor) + add, 3, hold, { ...o, easyFloor: 0 }, n.days);
    if (w.runs === 3) return { ok: true, week: { ...w, added: true } };
  }
  return { ok: true, week: build(n, prof, k, unit, W, count, cap, o, n.days) };
}

// Race week: at most two short easy runs early in the week, nothing the day before, then the race.
function raceWeek(first, weeks, k) {
  const n = first._n;
  const raceDay = DAYS[weekdayOf(n.race.date)];
  const base = weeks.find(w => !w.held) || weeks[0];
  const easy = runsOf(base).filter(i => i.role === 'easy');
  const u = base.unit;
  const half = v => Math.max(Math.min(BOUNDS.MIN_RUN[u], v), floorTo(v / 2, gridEasy(v / 2, u)));
  const size = easy.length ? Math.min(...easy.map(i => i.amount.v)) : half(longOf(base)); // one run a week: half of it
  const open = n.days.filter(d => di(d) < di(raceDay) - 1);
  const by = {};
  if (open.length) {
    const p = place({ ...n, longDay: null }, Math.min(2, open.length, Math.max(1, easy.length)), true, open);
    for (const d of [...p.easy, p.long]) by[d] = first.mode === 'runwalk'
      ? { kind: 'runwalk', role: 'easy', amount: { v: size, u: 'min' }, pattern: 'feel', strides: 0 }
      : { kind: 'run', role: 'easy', amount: { v: size, u: base.unit }, strides: 0 };
  }
  const days = rows(n, by).map(d => (d.day === raceDay ? { ...d, items: [{ kind: 'race', distance: n.race.distance }, ...d.items] } : d));
  return { n: k, unit: base.unit, days, runs: Object.keys(by).length, raceWeek: true };
}

export function preview(answers, count = 6) {
  return previewFrom(firstWeek(answers), count);
}

// A saved chart starts from the same restored rules and moves as the visible week.
export function previewFrom(first, count = 6) {
  if (!first.ok) return first;
  const weeks = [first.week];
  while (weeks.length < count) { const r = nextWeek(first, weeks, null); if (!r.ok) break; weeks.push(r.week); }
  return { ...first, weeks, raceWeek: raceWeekOf(first), race: raceOutlook(first) };
}

// Where the build reaches by race day. FORM never hurries a build to meet a date: it says where it gets to.
export function raceOutlook(first) {
  const n = first._n;
  if (!n.race) return null;
  const base = { distance: n.race.distance, date: n.race.date };
  const rw = raceWeekOf(first);
  if (!rw || first.track !== 'distance') return { ...base, known: false, raceWeek: rw };
  const all = [first.week];
  while (all.length < Math.min(rw - 1, 80)) { const r = nextWeek(first, all, null); if (!r.ok) break; all.push(r.week); }
  const peakLong = Math.max(...all.map(longOf));
  const usual = BOUNDS.PEAK_LONG[n.race.distance][n.u];
  return { ...base, known: true, raceWeek: rw, peakLong, usual, unit: n.u, enough: peakLong >= usual };
}

// ---------------------------------------------------------------- moving a run
// Any open day can take a run. Each day says what it costs, and FORM marks the one it would pick.
function costAt(first, run, day, others) {
  const n = first._n, fresh = first.track === 'minutes';
  const notes = [];
  let cost = 0;
  if (!n.days.includes(day)) { notes.push('not_your_day'); cost += 4; }
  const near = others.filter(i => gap(i.day, day) === 1).map(i => i.day);
  if (near.length) { notes.push(fresh ? 'back_to_back_new' : 'back_to_back'); cost += fresh ? 5 : 1; }
  if (n.legs.includes(dayBefore(day))) { notes.push(run.role === 'long' ? 'long_after_legs' : 'after_legs'); cost += run.role === 'long' ? 4 : 2; }
  if (n.lifts.includes(day)) { notes.push('run_first'); cost += 1.5; }
  const longDay = (others.find(i => i.role === 'long') || {}).day;
  if (run.role !== 'long' && longDay && day === dayBefore(longDay) && !fresh) { notes.push('day_before_long'); cost += 0.5; }
  if (run.strides && (n.legs.includes(day) || n.legs.includes(dayBefore(day)))) notes.push('strides_off');
  if (n.fixed.some(f => f.day === day)) { notes.push('class_day'); cost += 0.5; }
  return { notes, near, cost };
}
export function moveOptions(first, week, fromDay) {
  const src = week.days.find(d => d.day === fromDay);
  const run = src && src.items.find(isRun);
  if (!run) return [];
  const others = runsOf(week).filter(i => i.day !== fromDay);
  const opts = week.days.filter(d => d.day !== fromDay).map(({ day, past }) => {
    if (past) return { day, ok: false, notes: ['past'], cost: 99 };
    if (others.some(i => i.day === day)) return { day, ok: false, notes: ['taken'], cost: 99 };
    const c = costAt(first, run, day, others);
    const notes = c.notes.filter(x => x !== 'day_before_long' || !c.notes.some(y => y.startsWith('back_to_back')));
    return { day, ok: true, notes: notes.length ? notes : ['clear'], near: c.near, cost: r2(c.cost + 0.01 * Math.abs(di(day) - di(fromDay))) };
  });
  const open = opts.filter(o => o.ok);
  if (open.length) open.reduce((a, b) => (b.cost < a.cost ? b : a)).best = true;
  return opts;
}
function put(first, week, fromDay, toDay, stridesOff) {
  const run = week.days.find(d => d.day === fromDay).items.find(isRun);
  const landed = tag(first._n, stridesOff ? { ...run, strides: 0 } : run, toDay);
  return {
    ...week, moved: true,
    days: week.days.map(d => {
      if (d.day === fromDay) return { ...d, items: d.items.filter(i => i !== run) };
      if (d.day === toDay) return { ...d, items: [landed, ...d.items] };
      return d;
    }),
  };
}
export function applyMove(first, week, fromDay, toDay) {
  const opt = moveOptions(first, week, fromDay).find(o => o.day === toDay);
  if (!opt || !opt.ok) return { ok: false };
  const next = put(first, week, fromDay, toDay, opt.notes.includes('strides_off'));
  return { ok: true, week: next, notes: opt.notes, best: !!opt.best, also: alsoMove(first, next, toDay) };
}
// After a move, one more change FORM would make so the week still works: a run that is now
// back to back, or one now sitting behind leg day. Offered, never done for them.
function weekCost(first, week) {
  const all = runsOf(week);
  return all.reduce((s, i) => s + costAt(first, i, i.day, all.filter(x => x.day !== i.day)).cost, 0);
}
export function alsoMove(first, week, pinnedDay) {
  const now = weekCost(first, week);
  let best = null;
  for (const i of runsOf(week)) {
    if (i.day === pinnedDay || i.role === 'long') continue; // never the run they just placed, never the long run: it anchors the week
    for (const o of moveOptions(first, week, i.day)) {
      if (!o.ok || o.notes.includes('not_your_day')) continue;
      const c = weekCost(first, put(first, week, i.day, o.day, o.notes.includes('strides_off')));
      if (c < now - 0.9 && (!best || c < best.cost)) best = { from: i.day, to: o.day, cost: c };
    }
  }
  return best ? { from: best.from, to: best.to } : null;
}
export function leaveOut(week, day) {
  return { ...week, days: week.days.map(d => (d.day === day ? { ...d, items: d.items.filter(i => !isRun(i)) } : d)), moved: true };
}
// One easy run of a high-volume runner's week can be their own workout.
// FORM does not write hard sessions for someone it has not seen run.
export function ownWorkout(first, week, day) {
  if (!first.ownWorkout) return week;
  return { ...week, days: week.days.map(d => (d.day === day ? { ...d, items: d.items.map(i => (i.kind === 'run' && i.role === 'easy' ? { ...i, kind: 'own', strides: 0 } : i)) } : d)) };
}

// ---------------------------------------------------------------- keeping a week
// What may leave the device. No pain answer, no medical answer, no reason for time away.
// What those answers changed travels as two plain flags: gently, startAsNew.
export function keepable(answers) {
  const n = normalize(answers);
  return {
    weekRules: 'C228',
    unit: n.u, goal: n.goal, runsPerWeek: n.runs, weeklyDistance: n.weekly, longest30: n.longest, weeksConsistent: n.consistent,
    experience: n.exp, canJog20: n.canJog20, away: n.away, days: n.days, longDay: n.longDay, liftDays: n.lifts, legDays: n.legs,
    fixed: n.fixed, race: n.race, today: n.today, ranThisWeek: n.notRunYet ? false : undefined, gently: gentlyOf(n), hold: holdsStill(n) || undefined,
    startAsNew: n.startAsNew || (n.awayReason === 'injury' && n.cleared === 'yes'),
    safety: { adult: n.safety.adult === true },
  };
}
// The server rebuilds the week from kept answers and the person's own changes, in order.
// ops: [{ op: 'move', from, to } | { op: 'leave', day } | { op: 'own', day }]
export function rebuild(kept, ops = []) {
  if (kept?.weekRules != null && kept.weekRules !== 'C228') return { ok: false, stop: 'unknown_rules' };
  const first = generate(kept, kept?.weekRules == null);
  if (!first.ok) return first;
  let week = first.week;
  for (const o of (Array.isArray(ops) ? ops : []).slice(0, 40)) {
    if (o && o.op === 'move') { const r = applyMove(first, week, o.from, o.to); if (!r.ok) return { ok: false, stop: 'bad_change' }; week = r.week; }
    else if (o && o.op === 'leave' && DAYS.includes(o.day)) week = leaveOut(week, o.day);
    else if (o && o.op === 'own' && DAYS.includes(o.day)) week = ownWorkout(first, week, o.day);
    else return { ok: false, stop: 'bad_change' };
  }
  return { ...first, week };
}

