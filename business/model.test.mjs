// node --test business/model.test.mjs · made-up assumptions; the real workbook comparison is kept privately.
import test from 'node:test'; import assert from 'node:assert/strict';
import { project, membersFor, score, calls } from './model.mjs';
const a = { price_month: 10, price_year: 100, store_fee: .1, starts: 100, growth: 0, convert: .1, yearly_share: 0, keep_first: 1, keep_later: 1, renew_year: 0, look_price: 0, look_share: 0, look_hours: 0, block_price: 0, clients: 0, client_hours: 0, tools: 90, developer_year: 0, serve_cost: 0, marketing: 0, people: 0 };
test('ten join each month and all stay', () => { const p = project(a); assert.equal(p[0].members, 10); assert.equal(p[11].members, 120); assert.equal(p[0].app, 0); assert.equal(membersFor(a), 10); });
test('a sale is money at once and scores later', () => assert.deepEqual(score([{ kind: 'app', amount_cents: 5 }, { kind: 'cost', amount_cents: 2 }]), { paid: 5, sales: 1, kept: 0, spent: 2 }));
test('a good decision can go badly', () => { const c = calls([{ as_expected: false, good_decision: true }]); assert.equal(c.expected.yes, 0); assert.equal(c.good.yes, 1); });
