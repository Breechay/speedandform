// What a revision sends to revise_session. Dec 13: a text-only save wrote a version without duration or
// effort, because a field the caller did not mention went out as null. So every scalar is filled from the
// version being revised, and a field is emptied only when the caller names it in payload.clear.
export function revisionArguments(plannedSessionId, payload, previous = {}) {
  const clear = new Set(payload.clear || []);
  const field = (name, value, was) => (clear.has(name) ? null : (value || was || null));
  const distance = field('prescribed_distance', payload.prescribedDistance, previous.prescribed_distance);
  // The unit is part of the number: a kept distance keeps its own unit.
  const unit = distance === null ? null
    : payload.prescribedDistance ? (payload.distanceUnit || 'mi') : (previous.distance_unit || 'mi');
  const args = {
    p_planned_session_id: plannedSessionId,
    p_title: payload.title,
    p_intent: payload.intent,
    p_change_reason: payload.changeReason || '',
    p_prescribed_distance: distance,
    p_distance_unit: unit,
    p_prescribed_duration_minutes: field('prescribed_duration_minutes', payload.prescribedDurationMinutes, previous.prescribed_duration_minutes),
    p_rpe_low: field('rpe_low', payload.rpeLow, previous.rpe_low),
    p_rpe_high: field('rpe_high', payload.rpeHigh, previous.rpe_high),
    p_components: payload.components ?? null,
    p_details: field('details', payload.details, previous.details)
  };
  // Sent only when something is being emptied, so an ordinary save does not depend on the newer writer.
  if (clear.size) args.p_clear = [...clear];
  return args;
}

// Which fields a coach emptied on a form that opened with them filled in.
export function emptiedFields(version, payload) {
  return [
    ['prescribed_distance', payload.prescribedDistance],
    ['prescribed_duration_minutes', payload.prescribedDurationMinutes],
    ['rpe_low', payload.rpeLow],
    ['rpe_high', payload.rpeHigh],
    ['details', payload.details]
  ].filter(([name, value]) => version?.[name] && !value).map(([name]) => name);
}
