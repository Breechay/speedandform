import test from 'node:test'; import assert from 'node:assert/strict';
import * as m from './model.mjs';
const w = (part, body, on_date = '2026-12-01') => ({ kind: 'words', part, body, on_date, id: part + JSON.stringify(body) });
const a = (text, on_date, body = {}) => ({ kind: 'ambition', body: { text, ...body }, on_date, id: text });
test('the night belongs to the day it closes', () => {
  assert.equal(m.dayOf(new Date(2026, 11, 28, 1)), '2026-12-27'); assert.equal(m.moment(new Date(2026, 11, 28, 1)), 'night');
  assert.equal(m.moment(new Date(2026, 11, 28, 5)), 'morning'); assert.equal(m.moment(new Date(2026, 11, 28, 11)), 'midday');
});
test('a different one each day, all of them before any repeats', () => {
  const rows = [w('why', { text: 'a', order: '1' }), w('why', { text: 'b', order: '2' }), w('why', { text: 'c', order: '3' })];
  const seen = ['2026-12-27', '2026-12-28', '2026-12-29'].map((d) => m.choices(rows, 'why', 'morning', d)[0].body.text);
  assert.deepEqual([...seen].sort(), ['a', 'b', 'c']);
});
test('a day with its own words says them, and only that day', () => {
  const rows = [w('today', { text: 'own', dated: 'yes' }, '2026-12-27'), a('next', '2026-12-28')];
  assert.equal(m.today(rows, '2026-12-27').body.text, 'own'); assert.equal(m.today(rows, '2026-12-28').body.text, 'next');
  assert.equal(m.today(rows, '2026-12-26').body.text, 'next'); assert.equal(m.today([], '2026-12-26'), null);
});
test('night shows only what was written for the night', () => {
  const rows = [w('learn', { text: 'day' }), w('learn', { text: 'night', when: 'night' })];
  assert.deepEqual(m.choices(rows, 'learn', 'night', '2026-12-27').map((r) => r.body.text), ['night']);
  assert.deepEqual(m.choices(rows, 'learn', 'midday', '2026-12-27').map((r) => r.body.text), ['day']);
});
test('done and let go leave the road; far ones stand apart', () => {
  const rows = [a('x', '2026-12-29', { did: 'yes' }), a('y', '2026-12-30', { let_go: '2026-12-27' }), a('z', '2026-12-31'), a('f', '2027-12-31', { far: 'yes', order: '2' }), a('g', '2027-12-31', { goal: 'yes' })];
  assert.deepEqual(m.road(rows).map((r) => r.body.text), ['z']); assert.deepEqual(m.far(rows).map((r) => r.body.text), ['f']);
});
test('days are said like a person says them', () => {
  assert.equal(m.said('2026-12-27', '2026-12-27'), 'Today'); assert.equal(m.said('2026-12-28', '2026-12-27'), 'Tomorrow');
  assert.equal(m.said('2026-12-31', '2026-12-27'), 'Thursday'); assert.equal(m.said('2027-01-06', '2026-12-27'), 'Jan 6'); assert.equal(m.said('2026-12-26', '2026-12-27'), 'When you can');
});
