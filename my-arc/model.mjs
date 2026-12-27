// What shows, and when. No drawing in here. Every word comes from the rows.
const two = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
export const moment = (d) => { const h = d.getHours(); return h >= 21 || h < 4 ? 'night' : h >= 11 ? 'midday' : 'morning'; };
/// The night belongs to the day it closes: at 1 AM it is still yesterday's.
export const dayOf = (d) => { const e = new Date(d); if (e.getHours() < 4) e.setDate(e.getDate() - 1); return iso(e); };
export const count = (day) => Math.round(Date.parse(day + 'T00:00:00Z') / 864e5);
// Morning gives a direction, midday a wider view, night closes the day.
const order = { morning: ['today', 'picture', 'part', 'why', 'road', 'end'], midday: ['today', 'own', 'picture', 'learn', 'think', 'end'], night: ['today', 'good', 'tomorrow', 'end'] };
export const pages = (when) => order[when];

/// The rows for one page, today's first if today has its own, then a different one each day.
export function choices(rows, slot, when, day) {
  const mine = rows.filter((r) => r.kind === 'words' && r.part === slot && !r.body.off && (!r.body.when || r.body.when === when) && (when !== 'night' || r.body.when === 'night'));
  const dated = mine.filter((r) => r.body.dated && r.on_date === day);
  const rest = mine.filter((r) => !r.body.dated).sort((a, b) => (Number(a.body.order) || 0) - (Number(b.body.order) || 0));
  const turn = rest.length ? count(day) % rest.length : 0;
  // What he already knows is passed over without moving the others.
  return [...dated, ...rest.slice(turn), ...rest.slice(0, turn)].filter((r) => !r.body.known);
}

const stops = (rows) => rows.filter((r) => r.kind === 'ambition' && !r.body.did && !r.body.let_go && !r.body.goal);
/// Still to do, the nearest first. Something from a day gone by waits quietly at the front; it is never called late.
export const road = (rows) => stops(rows).filter((r) => !r.body.undated && !r.body.far).sort((a, b) => a.on_date < b.on_date ? -1 : 1);
export const far = (rows) => stops(rows).filter((r) => r.body.undated || r.body.far).sort((a, b) => (Number(a.body.order) || 9) - (Number(b.body.order) || 9));

/// Today's own words; else, in the morning only, what the road has today or next. Later in the day nothing here asks for anything.
export function today(rows, day, when = 'morning') {
  const said = choices(rows, 'today', 'day', day).find((r) => r.body.dated);
  if (said) return said;
  if (when !== 'morning') return null;
  const stop = road(rows).find((r) => r.on_date === day);
  if (stop) return stop;
  return choices(rows, 'today', 'day', day)[0] ?? road(rows)[0] ?? null;
}

export function said(day, now) {
  const gap = count(day) - count(now);
  if (gap < 0) return 'When you can';
  if (gap === 0) return 'Today';
  if (gap === 1) return 'Tomorrow';
  const d = new Date(day + 'T12:00:00Z');
  const f = (o) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...o }).format(d);
  return gap < 7 ? f({ weekday: 'long' }) : f({ month: 'short', day: 'numeric' });
}
export const steps = (text) => (text ?? '').split('\n').map((s) => s.trim()).filter(Boolean);

/// "Mar 2027": the months a season of training runs, once if they are the same.
export function span(from, to) {
  const f = (d) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', year: 'numeric' }).format(new Date(d + 'T12:00:00Z'));
  const a = f(from), b = f(to);
  if (from.endsWith('-01-01') && to.endsWith('-12-31')) return from.slice(0, 4);
  return a === b ? a : a.slice(-4) === b.slice(-4) ? `${a.slice(0, 3)} to ${b}` : `${a} to ${b}`;
}
/// The seasons still ahead, the one they're in first.
export const seasons = (arc, day) => (arc?.phases ?? []).filter((p) => p.to >= day && p.from <= p.to).map((p) => ({ name: p.name.split(' · ').join(', '), when: p.from <= day ? 'Now' : span(p.from, p.to), line: p.from <= day ? '' : p.line ?? '' }));
export const dated = (day) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(day + 'T12:00:00Z'));
/// What he's told us he knows, or has thought something about: the newest first.
export const learned = (rows) => rows.filter((r) => r.kind === 'words' && r.part === 'own' && !r.body.off && (r.body.known || r.body.thought)).sort((a, b) => (a.body.known || a.body.thought_on || '') < (b.body.known || b.body.thought_on || '') ? 1 : -1);
