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
  // Something read on an earlier day is passed over, without moving the others, until it's brought back or there's nothing new.
  const all = [...dated, ...rest.slice(turn), ...rest.slice(0, turn)], fresh = all.filter((r) => !r.body.read_on || r.body.read_on >= day || (r.body.back && r.body.back <= day));
  return fresh.length ? fresh : all;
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
/// The ideas he has opened, the newest first. Opening one isn't knowing it: his own words and what he used are kept beside it.
const last = (b) => [b.read_on, b.thought_on, b.used].filter(Boolean).sort().at(-1) ?? '';
export const opened = (rows) => rows.filter((r) => r.kind === 'words' && r.part === 'own' && !r.body.off && last(r.body)).sort((a, b) => last(a.body) < last(b.body) ? 1 : -1);

/// Ideas with numbers he can move. Each answers with one figure and one line. The starting numbers live in the row.
const say = (x) => Math.round(x).toLocaleString('en-US');
export const plays = {
  /// What one more person costs: a tap, how many of a hundred taps join, how many of a hundred who join pay.
  cost([tap, join, pay], price) {
    const each = tap / (join / 100), member = each / (pay / 100), money = (x) => `$${x < 10 ? x.toFixed(2) : say(x)}`;
    return [`${money(each)} for each person who joins`, `${money(member)} for each member. A year of FORM would bring in ${money(price)}.`];
  },
  /// A price and how many say yes to it, beside what the usual price would need.
  price([each, people], usual) {
    const total = each * people, need = Math.ceil(total / usual);
    return [`$${say(total)} a year, before costs`, each === usual ? 'Move the price, then the people' : `At $${say(usual)} it would take ${say(need)} ${need === 1 ? 'person' : 'people'} to bring in the same`];
  },
  chain([reached, tried, stayed], price) {
    const t = reached * tried / 100, n = t * stayed / 100;
    return [`${say(n)} ${Math.round(n) === 1 ? 'person stays' : 'people stay'}`, `${say(t)} tried it.${price ? ` $${say(Math.round(n) * price)} a year, before costs.` : ''}`];
  },
  hours([people, minutes]) {
    const h = people * minutes / 60, jobs = h / 160;
    return [`${say(h)} hours a month`, jobs < 1 ? `${say(jobs * 100)}% of a full-time month` : `${(Math.round(jobs * 10) / 10).toLocaleString('en-US')} ${jobs < 1.05 ? 'person' : 'people'} working full time`];
  },
  stay([joined, left]) {
    let n = 0; for (let i = 0; i < 24; i++) n = n * (1 - left / 100) + joined;
    return [`${say(n)} people after two years`, !joined ? 'Nobody new, so nobody stays' : left ? `It never gets past ${say(joined * 100 / left)}` : 'Nobody leaves, so it keeps growing'];
  },
};
