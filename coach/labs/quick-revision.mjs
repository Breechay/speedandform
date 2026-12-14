// The quick editor's payload: title, dose, setup, intent, reason. Everything it does not edit goes back
// exactly as the version has it, and the steps are sent only when the dose itself changed.
import { emptiedFields } from '../../private/revision-arguments.mjs';

// Every key the writer accepts for a step, from the column that holds it.
const WIRE = [
  ['distanceUnit', 'distance_unit'], ['durationSeconds', 'duration_seconds'],
  ['paceLowSeconds', 'pace_low_seconds'], ['paceHighSeconds', 'pace_high_seconds'],
  ['recoveryKind', 'recovery_kind'], ['recoverySeconds', 'recovery_seconds'], ['repeatCount', 'repeat_count'],
  ['repeatMinimum', 'repeat_minimum'], ['repeatTarget', 'repeat_target'],
  ['repeatProgression', 'repeat_progression'], ['repeatCeiling', 'repeat_ceiling'],
  ['rpeLow', 'rpe_low'], ['rpeHigh', 'rpe_high'], ['rpeSource', 'rpe_source'],
  ['rpeDefaultVersion', 'rpe_default_version'],
  // Eligibility travels with the piece, or a dose edit silently un-eligibles it.
  ['countsTowardMarkId', 'counts_toward_mark_id']
];

function wirePart(part) {
  const wire = { role: part.role, shape: part.shape, position: part.position };
  if (part.distance != null) wire.distance = Number(part.distance);
  for (const [key, column] of WIRE) {
    if (part[column] != null && (key !== 'distanceUnit' || part.distance != null)) wire[key] = part[column];
  }
  return wire;
}

export function quickRevision(version, dose, form) {
  const changed = !!dose && form.dose != null && Number(form.dose) !== Number(dose.distance);
  let components = null;
  let total = version?.prescribed_distance == null ? null : Number(version.prescribed_distance);
  if (changed) {
    components = (version.components || []).slice().sort((a, b) => a.position - b.position)
      .map((part) => {
        const wire = wirePart(part);
        if (part.id === dose.id) wire.distance = Number(form.dose);
        return wire;
      });
    // The total follows the parts, never typed.
    total = Number(components.reduce((sum, part) => {
      const reps = part.shape === 'repetitions' ? (part.repeatCount || 1) : 1;
      if (part.distance != null) {
        return sum + (part.distanceUnit === 'km' ? part.distance * 0.621371 : part.distance) * reps;
      }
      if (part.durationSeconds != null) return sum + (part.durationSeconds * reps) / (part.paceLowSeconds || 525);
      return sum;
    }, 0).toFixed(2));
  }
  const payload = {
    title: form.title,
    intent: form.intent || null,
    changeReason: form.reason,
    details: form.details || null,
    prescribedDistance: total,
    distanceUnit: version?.distance_unit || 'mi',
    prescribedDurationMinutes: version?.prescribed_duration_minutes ?? null,
    rpeLow: version?.rpe_low ?? null,
    rpeHigh: version?.rpe_high ?? null,
    components
  };
  payload.clear = emptiedFields(version, payload).filter((name) => name === 'details');
  return payload;
}
