// node --test business/model.test.mjs · made-up assumptions; the real workbook comparison is kept privately.
import test from 'node:test'; import assert from 'node:assert/strict';
import { project, membersFor, score, calls, together } from './model.mjs';
const a = { price_month: 10, price_year: 100, store_fee: .1, starts: 100, growth: 0, convert: .1, yearly_share: 0, keep_first: 1, keep_later: 1, renew_year: 0, look_price: 0, look_share: 0, look_hours: 0, block_price: 0, clients: 0, client_hours: 0, tools: 90, developer_year: 0, serve_cost: 0, marketing: 0, people: 0 };
test('ten join each month and all stay', () => { const p = project(a); assert.equal(p[0].members, 10); assert.equal(p[11].members, 120); assert.equal(p[0].app, 0); assert.equal(membersFor(a), 10); });
test('a sale is money at once and scores later', () => assert.deepEqual(score([{ kind: 'app', amount_cents: 5 }, { kind: 'cost', amount_cents: 2 }]), { paid: 5, sales: 1, kept: 0, spent: 2 }));
test('a good decision can go badly', () => { const c = calls([{ as_expected: false, good_decision: true }]); assert.equal(c.expected.yes, 0); assert.equal(c.good.yes, 1); });
test('what is ahead, by day; the eye lands on the first day that has not passed', () => {
  const t = together([{ on_date: '2026-12-30', title: 'b' }, { on_date: '2026-12-28', title: 'late' }, { on_date: '2026-12-30', title: 'a' }, { on_date: '2026-12-29', title: 'done', done_on: '2026-12-29' }, { on_date: '2026-12-29', title: 'gone', dropped: true }, { on_date: '2027-03-01', title: 'far' }], '2026-12-29');
  assert.deepEqual(t.days.map((d) => [d.on, d.late, d.items.map((i) => i.title)]), [['2026-12-28', true, ['late']], ['2026-12-30', false, ['a', 'b']]]); assert.equal(t.land, '2026-12-30');
});
test('nothing ahead lands nowhere', () => assert.deepEqual(together([], '2026-12-29'), { days: [], land: null }));
