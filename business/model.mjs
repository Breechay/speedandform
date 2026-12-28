// The money model, month by month. Same arithmetic as the workbook; business/model.test.mjs holds them together.
// No figure lives here: every number comes from the private workspace.
export const MONTHS = 24;

export function project(a, months = MONTHS) {
  const rows = [];
  let carried = 0, newMonthly = 0, total = 0;
  const paidYear = [], renewed = [];
  for (let t = 0; t < months; t += 1) {
    const starting = a.starts * (1 + a.growth) ** t;
    const joined = starting * a.convert;
    carried = t === 0 ? 0 : newMonthly * a.keep_first + carried * a.keep_later;
    newMonthly = joined * (1 - a.yearly_share);
    paidYear.push(joined * a.yearly_share);
    renewed.push(t < 12 ? 0 : paidYear[t - 12] * a.renew_year);
    const from = Math.max(0, t - 11);
    const yearly = sum(paidYear.slice(from)) + sum(renewed.slice(from));
    const members = newMonthly + carried + yearly;
    const paid = (newMonthly + carried) * a.price_month + (paidYear[t] + renewed[t]) * a.price_year;
    const looks = members * a.look_share * a.look_price;
    const coaching = (a.clients * a.block_price * 52) / 12 / 8;
    const fees = (paid + looks) * a.store_fee;
    const costs = fees + a.tools + a.developer_year / 12 + members * a.serve_cost + a.marketing + a.people;
    const left = paid + looks + coaching - costs;
    total += left;
    rows.push({ month: t + 1, members, cash: paid + looks + coaching, costs, left, total,
      app: left - coaching - looks * (1 - a.store_fee),
      hours: (a.clients * a.client_hours * 52) / 12 + members * a.look_share * a.look_hours });
  }
  return rows;
}

// What one member leaves each month, and how many it takes to cover the tools or reach an amount.
export function perMember(a) {
  return ((1 - a.yearly_share) * a.price_month + (a.yearly_share * a.price_year) / 12) * (1 - a.store_fee) - a.serve_cost;
}
export function membersFor(a, amount = 0) {
  const each = perMember(a);
  return each > 0 ? Math.ceil((a.tools + a.developer_year / 12 + a.marketing + a.people + amount) / each) : null;
}
const sum = (list) => list.reduce((x, y) => x + y, 0);

// Money is counted the day it is paid. The score waits until that person is still training a month later.
export function score(rows) {
  const money = rows ?? [];
  const sales = money.filter((m) => m.kind !== 'cost');
  return { paid: sum(sales.map((m) => m.amount_cents)), sales: sales.length, kept: sales.filter((m) => m.kept_on).length,
    spent: sum(money.filter((m) => m.kind === 'cost').map((m) => m.amount_cents)) };
}
// Two different things: did it go the way we expected, and was it a good decision.
export function calls(rows) {
  const weeks = rows ?? [];
  const count = (key) => { const asked = weeks.filter((w) => typeof w[key] === 'boolean'); return { yes: asked.filter((w) => w[key]).length, of: asked.length }; };
  return { expected: count('as_expected'), good: count('good_decision'), learned: weeks.filter((w) => w.learned?.trim()).length };
}

// How it's coming together: what is ahead, by day, nearest first, and which day the eye lands on.
// Steps that are done or dropped are left out; a step whose day has passed stays, so nothing quietly disappears.
export function together(steps, today, days = 28) {
  const ahead = (steps ?? []).filter((t) => !t.done_on && !t.dropped).sort((a, b) => a.on_date.localeCompare(b.on_date) || a.title.localeCompare(b.title));
  const until = new Date(`${today}T12:00:00`); until.setDate(until.getDate() + days);
  const last = `${until.getFullYear()}-${String(until.getMonth() + 1).padStart(2, '0')}-${String(until.getDate()).padStart(2, '0')}`;
  const byDay = new Map(); ahead.filter((t) => t.on_date <= last).forEach((t) => byDay.set(t.on_date, [...(byDay.get(t.on_date) ?? []), t]));
  const list = [...byDay].map(([on, items]) => ({ on, late: on < today, items }));
  const land = list.find((d) => !d.late)?.on ?? null;
  return { days: list, land };
}
