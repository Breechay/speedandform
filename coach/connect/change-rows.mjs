// The fields a change moves, from the database's own before and after. Nothing here is written by the assistant.
const LABELS = {
  title: 'Title', intent: 'Intent', details: 'Details', change_reason: 'Reason for the change',
  prescribed_distance: 'Distance', distance_unit: 'Unit', prescribed_duration_minutes: 'Minutes',
  rpe_low: 'Effort from', rpe_high: 'Effort to', matters_because: 'Why it matters',
};

const shown = (value) => (value === null || value === undefined || value === '' ? 'empty' : String(value));
const step = (part) => Object.entries(part)
  .filter(([key, value]) => key !== 'position' && value !== null)
  .map(([key, value]) => `${key.replaceAll('_', ' ')}: ${value}`).join(', ');
const steps = (parts) => (parts?.length ? parts.map((part, i) => `${i + 1}. ${step(part)}`).join('\n') : 'none');

export function changeRows({ operation, changes, before, after }) {
  if (operation === 'athlete_note') {
    const old = before?.current?.find((note) => note.id === changes.supersedes);
    return [
      { label: `Note (${changes.facet})`, before: old ? old.observation : null, after: changes.observation },
      { label: 'Observed on', before: null, after: shown(changes.observed_on) },
    ];
  }
  const key = operation === 'week_explanation' ? 'week' : 'version';
  const was = before?.[key] ?? {};
  const now = after?.[key] ?? {};
  const rows = Object.keys(LABELS)
    .filter((field) => (was[field] ?? null) !== (now[field] ?? null))
    .map((field) => ({ label: LABELS[field], before: shown(was[field]), after: shown(now[field]) }));
  if (operation === 'session_revision' && steps(before?.components) !== steps(after?.components)) {
    rows.push({ label: 'Steps', before: steps(before?.components), after: steps(after?.components) });
  }
  if (!rows.length) rows.push({ label: 'Change', before: null, after: 'Confirms the text as it stands.' });
  return rows;
}
