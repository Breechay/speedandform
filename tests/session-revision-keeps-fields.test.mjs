import test from 'node:test';
import assert from 'node:assert/strict';
import { quickRevision } from '../coach/labs/quick-revision.mjs';
import { revisionArguments, emptiedFields } from '../private/revision-arguments.mjs';

// Invented session: one work piece with effort, repeats and recovery.
const version = {
  title: '6 x 400', intent: 'Quick and relaxed.', details: 'Old cue.',
  prescribed_distance: 5, distance_unit: 'mi', prescribed_duration_minutes: 45, rpe_low: 6, rpe_high: 7,
  components: [{ id: 'p1', position: 1, role: 'work', shape: 'repetitions', repeat_count: 6, distance: 0.4,
    distance_unit: 'km', recovery_seconds: 90, recovery_kind: 'jog', rpe_low: 6, rpe_high: 7, rpe_source: 'authored' }]
};
const dose = version.components[0];
const form = { title: '6 x 400', reason: 'Cue wording.', dose: 0.4, intent: '', details: 'New cue.' };
const save = (changes = {}) => revisionArguments('s', quickRevision(version, dose, { ...form, ...changes }), version);

test('a text-only edit keeps duration, effort, distance and the steps', () => {
  const args = save();
  assert.equal(args.p_prescribed_duration_minutes, 45);
  assert.equal(args.p_rpe_low, 6);
  assert.equal(args.p_rpe_high, 7);
  assert.equal(args.p_prescribed_distance, 5);
  assert.equal(args.p_distance_unit, 'mi');
  assert.equal(args.p_components, null, 'untouched steps are not resent, so the writer carries them whole');
  assert.equal(args.p_details, 'New cue.');
  assert.ok(!('p_clear' in args));
});

test('a dose edit keeps every other step field', () => {
  const [part] = save({ dose: 0.3 }).p_components;
  assert.deepEqual(part, { role: 'work', shape: 'repetitions', position: 1, distance: 0.3, distanceUnit: 'km',
    recoveryKind: 'jog', recoverySeconds: 90, repeatCount: 6, rpeLow: 6, rpeHigh: 7, rpeSource: 'authored' });
  assert.equal(save({ dose: 0.3 }).p_prescribed_duration_minutes, 45);
});

test('emptying the setup field clears only the setup', () => {
  const args = save({ details: '' });
  assert.equal(args.p_details, null);
  assert.deepEqual(args.p_clear, ['details']);
  assert.equal(args.p_rpe_low, 6);
});

test('a caller that leaves a scalar out sends the version\'s own value', () => {
  const args = revisionArguments('s', { title: 'T', changeReason: 'r' }, version);
  assert.equal(args.p_prescribed_duration_minutes, 45);
  assert.equal(args.p_rpe_high, 7);
  assert.equal(args.p_details, 'Old cue.');
  assert.equal(args.p_prescribed_distance, 5);
});

test('the console form clears what the coach emptied', () => {
  const payload = { title: 'T', changeReason: 'r', prescribedDistance: null, prescribedDurationMinutes: 40,
    rpeLow: null, rpeHigh: null, details: 'Old cue.' };
  payload.clear = emptiedFields(version, payload);
  const args = revisionArguments('s', payload, version);
  assert.deepEqual(args.p_clear, ['prescribed_distance', 'rpe_low', 'rpe_high']);
  assert.equal(args.p_prescribed_distance, null);
  assert.equal(args.p_distance_unit, null);
  assert.equal(args.p_prescribed_duration_minutes, 40);
});
