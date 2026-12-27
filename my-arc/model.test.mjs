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
  assert.equal(m.today(rows, '2026-12-28', 'midday'), null); assert.equal(m.today(rows, '2026-12-27', 'midday').body.text, 'own');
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
test('the training arc starts from now and says when', () => {
  const arc = { phases: [{ name: 'Old', from: '2026-01-01', to: '2026-02-01' }, { name: 'Speed', from: '2026-11-30', to: '2027-01-31', line: 'x' }, { name: 'Fast · 305', from: '2027-02-01', to: '2027-03-07', line: 'y' }, { name: 'Ultra', from: '2028-01-01', to: '2028-12-31' }] };
  assert.deepEqual(m.seasons(arc, '2026-12-27'), [{ name: 'Speed', when: 'Now', line: '' }, { name: 'Fast, 305', when: 'Feb to Mar 2027', line: 'y' }, { name: 'Ultra', when: '2028', line: '' }]);
  assert.deepEqual(m.seasons(null, '2026-12-27'), []);
});
test('an idea about owning what you make has its own page at midday', () => {
  assert.equal(m.pages('midday')[1], 'own'); assert.ok(!m.pages('night').includes('own')); assert.ok(!m.pages('morning').includes('own'));
});
test('what he knows leaves the page and is kept, newest first', () => {
  const rows = [w('own', { text: 'a', order: '1', known: '2026-12-28' }), w('own', { text: 'b', order: '2' }), w('own', { text: 'c', order: '3', thought: 'yes', thought_on: '2026-12-30' })];
  assert.deepEqual(m.choices(rows, 'own', 'midday', '2026-12-27').map((r) => r.body.text).sort(), ['b', 'c']); assert.deepEqual(m.learned(rows).map((r) => r.body.text), ['c', 'a']);
  const all = ['a', 'b', 'c', 'd'].map((t, i) => w('own', { text: t, order: String(i) })), say = (d) => m.choices(all, 'own', 'midday', d)[0].body.text, before = say('2026-12-30');
  all.find((r) => r.body.text === say('2026-12-28')).body.known = 'yes'; assert.equal(say('2026-12-30'), before);
});
