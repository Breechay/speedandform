// Aggregate allowlist. No raw account, intervention or message fields enter this view.
const count = x => Number.isSafeInteger(x) && x >= 0;
export function independence(t) {
  if (!t || ![t.joined, t.started, t.independent, t.assisted, t.unclassified,
    t.eligible, t.week_two].every(count) || t.started > t.joined ||
    t.independent + t.assisted + t.unclassified !== t.started ||
    t.eligible > t.joined || t.week_two > t.eligible) return null;

  if (!t.joined) return { headline: 'Waiting for the first person to join.', rows: [], note: '' };
  const scored = t.started - t.unclassified;
  const headline = !t.started ? 'Waiting for the first session.' :
    !scored ? 'First sessions are waiting for review.' :
    `${t.independent} of ${scored} started without help.`;
  const rows = [];
  if (t.unclassified) rows.push(['Starts awaiting review', t.unclassified]);
  if (t.eligible) {
    rows.push(['Trained in week two', `${t.week_two} of ${t.eligible}`]);
    rows.push(['Coach time', count(t.minutes) ? t.minutes + ' min' : 'Unknown']);
    if (count(t.decisions) && count(t.reversed) && t.reversed <= t.decisions) {
      rows.push(['Decisions FORM made', t.decisions], ['Coach reversals', t.reversed]);
    } else rows.push(['Decisions and reversals', 'Unknown']);
  }
  const note = [
    'Only reviewed starts count. A conversation the coach chose still counts as independent.',
    t.eligible ? 'Week two, coach time and decisions cover people whose second week has ended.' :
      'Week two counts once the full week has passed.'
  ].join(' ');
  return { headline, rows, note };
}

export function independencePanel(h, section, t) {
  const v = independence(t);
  if (!v) return null;
  return section('independence', 'How much FORM handles',
    h('p', { textContent: v.headline }),
    v.rows.length > 0 && h('ul', { className: 'doors steps' }, v.rows.map(([label, value]) =>
      h('li', {}, h('div', { className: 'line' },
        h('span', { textContent: label }), h('span', { className: 'n', textContent: String(value) }))))),
    !!v.note && h('p', { className: 'soft', textContent: v.note }));
}
