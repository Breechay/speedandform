// Pure renderers, shared by every surface.
//
// These were in coach/coach.js and are now imported from there rather than
// copied. Two surfaces rendering the same session from two copies of this file
// would drift within a week, and the thing that drifts is what a session says
// it asks for.
//
// Only pure functions live here. doseOf and qualifyingWords stayed in the
// Console because they read the selected athlete's mark out of module state;
// they move when they take the mark as an argument.

export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export function initials(name) {
  return String(name || '').split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();
}

// A first name is pleasant until two coached athletes share it. Make those
// identities distinct in every coach roster, without changing roster order or
// leaking an internal ID. Do not lengthen names that already identify one person.
export function coachRosterLabel(entry, roster = []) {
  const first = String(entry?.first_name || entry?.display_name || 'Athlete').trim();
  const peers = roster.filter((person) => String(person.first_name || person.display_name || '')
    .trim().toLocaleLowerCase() === first.toLocaleLowerCase());
  if (peers.length < 2) return first;
  const full = String(entry?.display_name || '').trim();
  const sameFull = peers.filter((person) => String(person.display_name || '').trim().toLocaleLowerCase()
    === full.toLocaleLowerCase());
  if (full && full.toLocaleLowerCase() !== first.toLocaleLowerCase() && sameFull.length === 1) return full;
  const slug = String(entry?.slug || '').trim();
  const parts = slug.split('-').filter(Boolean);
  const tail = parts[0]?.toLocaleLowerCase() === first.toLocaleLowerCase() ? parts.slice(1) : parts;
  const readable = tail.map((part) => part.charAt(0).toLocaleUpperCase() + part.slice(1)).join(' ');
  return readable ? `${full || first}${full && full !== first ? ' ·' : ''} ${readable}` : (full || first);
}

export const dayLabel = (iso) => {
  const date = new Date(`${iso}T12:00:00`);
  return `${MONTHS[date.getMonth()]} ${date.getDate()}`;
};

// "Aug 31 to Sep 6" collapses to "Aug 31–Sep 6"; a range inside one month
// collapses further to "Sep 7–13", which is how the dates read on paper.
export const rangeLabel = (from, to) => {
  if (!from || !to) return '';
  const a = new Date(`${from}T12:00:00`);
  const b = new Date(`${to}T12:00:00`);
  return a.getMonth() === b.getMonth()
    ? `${MONTHS[a.getMonth()]} ${a.getDate()}–${b.getDate()}`
    : `${dayLabel(from)}–${dayLabel(to)}`;
};

// Whether a session's title already states its dose. Compared on letters and digits
// only, so "3 x 2 mi at race pace" and "3 X 2 MI" are recognised as the same claim
// however either was typed.
export function titleAlreadySays(title, line) {
  const flatten = (text) => String(text || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const dose = flatten(line);
  return dose.length > 0 && flatten(title).includes(dose);
}

// Some legacy authoring paths stored a whole interval sequence as the session
// title. A week index and a large inspector heading are not places to repeat
// that sequence: the typed components below already carry every rep and rest.
// Keep genuinely named sessions unchanged, and keep the source title in data.
export function sessionReadingTitle(version) {
  const title = String(version?.title || '').trim() || 'Session';
  const parts = (version?.components || []).filter((part) => part.role === 'work');
  if (parts.length < 2) return title;
  const notation = /(?:\d\s*[×x]\s*\d|@\s*\d+:\d+)/i.test(title);
  if (notation && (title.includes('→') || title.length > 72)) return 'Interval session';
  return title;
}

// The structure line, DERIVED from the authored pieces.
//
// Brice's library stores a notation string — "15e + 4 × [5 min LT2 / 2 min steady
// float]" — and the plain-language version was hand-written beside it. That is two
// sources of truth for one fact, and the moment a session's pieces change the
// sentence keeps describing the old one.
//
// So neither string is read. Both renderings come off the typed components, which
// means a session that is re-authored re-renders and cannot lie about itself.
//
//   console form   6 × 30s / 90s jog → 15 min @ 6:30–6:45
//   plain form     6 × 30 sec, 90 sec jog between, then 15 min at race pace
//
// The plain form is what leaves the Console. LT2, HM and 15e are internal
// vocabulary, and a line an athlete reads should say what it means in the words a
// coach would use standing next to them.
// A rep's visible magnitude follows the track distance, not decimal kilometres.
// Keep the stored unit for the math; this function changes presentation only.
export function workMagnitude(part) {
  if (part?.duration_seconds != null) {
    const secs = Number(part.duration_seconds);
    return secs % 60 === 0 ? `${secs / 60} min` : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  }
  const distance = Number(part?.distance);
  if (part?.distance_unit === 'km' && distance < 1) return `${Math.round(distance * 1000)} m`;
  return `${distance} ${part?.distance_unit || 'mi'}`;
}

export function structureOf(version, { plain = false } = {}) {
  const parts = (version?.components || [])
    .filter((part) => part.role === 'work')
    .sort((a, b) => a.position - b.position);
  if (!parts.length) return null;

  const clock = (secs) => secs % 60 === 0 ? `${secs / 60} min` : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  const brief = (secs) => secs < 60 ? `${secs}s` : clock(secs);
  const spoken = (secs) => secs < 60 ? `${secs} sec` : clock(secs);
  const unit = plain ? spoken : brief;

  // The numbers that were authored, and nothing inferred from them. A single number
  // is a ceiling ("8:00 or slower"); two are a band. What a pace means for this
  // athlete is the coach's to say: a fixed cutoff once called every easy mile
  // slower than 6:30 "race pace".
  const effort = (part) => {
    if (part.pace_low == null) return '';
    const pace = part.pace_high ? `${part.pace_low}–${part.pace_high}` : `${part.pace_low} or slower`;
    return plain ? ` at ${pace}` : ` @ ${pace}`;
  };

  const magnitude = (part) => {
    if (part.duration_seconds != null) return unit(part.duration_seconds);
    return workMagnitude(part);
  };

  return parts.map((part) => {
    if (part.shape !== 'repetitions') return `${magnitude(part)}${effort(part)}`;
    const reps = `${part.repeat_count} × ${magnitude(part)}${effort(part)}`;
    if (part.recovery_seconds == null) return reps;
    const rest = `${unit(part.recovery_seconds)} ${part.recovery_kind || ''}`.trim();
    return plain ? `${reps}, ${rest} between` : `${reps} / ${rest}`;
  }).join(plain ? ', then ' : ' → ');
}

// The authored distance of a whole session.
//
// `prescribed_distance` is the expected TOTAL SESSION DISTANCE and the
// components describe the work inside it. That ruling landed on 4 September and
// it inverted this function: summing the components used to be the answer, and
// it undercounted every session by its warm-up, its cool-down and its running
// recoveries. Hills + strides types three minutes of running and is five miles.
//
// So the version's own number wins wherever it exists, and the components are
// the fallback for a session authored before the distinction, or one authored
// in time rather than distance.
export function authoredMiles(version) {
  if (version?.prescribed_distance != null) {
    const total = Number(version.prescribed_distance);
    if (!Number.isFinite(total)) return null;
    return version.distance_unit === 'km' ? total * 0.621371 : total;
  }
  const parts = (version?.components || []);
  if (!parts.length) return null;
  let miles = 0;
  let sawDistance = false;
  parts.forEach((part) => {
    if (part.distance == null) return;
    const each = part.distance_unit === 'km' ? Number(part.distance) * 0.621371 : Number(part.distance);
    const reps = part.shape === 'repetitions' ? (part.repeat_count || 1) : 1;
    miles += each * reps;
    sawDistance = true;
  });
  return sawDistance ? Number(miles.toFixed(2)) : null;
}

// The Week's headline is the complete RUN, not the first structured piece.
// Structured pieces still describe how to run it. Never add a 20-minute warm-up
// to a mileage total by guessing its distance, or silently treat km as miles.
export function sessionTotalDistance(version) {
  const authored = Number(version?.prescribed_distance);
  if (version?.prescribed_distance != null && Number.isFinite(authored) && authored > 0
      && ['mi', 'km'].includes(version.distance_unit)) {
    return { amount: authored, unit: version.distance_unit };
  }
  const parts = (version?.components || []).filter((part) =>
    ['work', 'warm_up', 'cool_down'].includes(part.role));
  if (!parts.some((part) => part.role === 'work') || parts.some((part) => part.distance == null
    || !['mi', 'km'].includes(part.distance_unit) || !Number.isFinite(Number(part.distance)))) return null;
  const unit = parts[0].distance_unit;
  const amount = parts.reduce((sum, part) => {
    const each = Number(part.distance) * (part.shape === 'repetitions' ? (part.repeat_count || 1) : 1);
    return sum + (part.distance_unit === unit ? each : (unit === 'km' ? each * 1.609344 : each * 0.621371));
  }, 0);
  return amount > 0 ? { amount: Number(amount.toFixed(2)), unit } : null;
}

export function sessionTotalLabel(version) {
  const total = sessionTotalDistance(version);
  return total ? `${Number(total.amount.toFixed(2))} ${total.unit}` : '';
}

// The work inside the session, as distinct from the session. Six miles at race
// pace inside a nine-and-a-half mile Tuesday: the first number is what the
// session asks the athlete to do, the second is what it costs the week.
export function workMiles(version) {
  const parts = (version?.components || []).filter((part) => part.role === 'work');
  let miles = 0;
  let saw = false;
  parts.forEach((part) => {
    if (part.distance == null) return;
    const each = part.distance_unit === 'km' ? Number(part.distance) * 0.621371 : Number(part.distance);
    miles += each * (part.shape === 'repetitions' ? (part.repeat_count || 1) : 1);
    saw = true;
  });
  return saw ? Number(miles.toFixed(2)) : null;
}

// The work figure in a session detail is not the entire run. Preserve the
// coach's distance unit where all work parts are measured in the same unit,
// and never present a partial (distance + timed) workout as a full work total.
export function sessionWorkDistanceLabel(version) {
  const parts = (version?.components || []).filter((part) => part.role === 'work');
  if (!parts.length || parts.some((part) => part.distance == null
      || !Number.isFinite(Number(part.distance))
      || !['mi', 'km'].includes(part.distance_unit))) return '';
  const units = new Set(parts.map((part) => part.distance_unit));
  if (units.size > 1) {
    const miles = workMiles(version);
    return miles == null ? '' : `${Number(miles.toFixed(2))} mi`;
  }
  const amount = parts.reduce((total, part) => total
    + Number(part.distance) * (part.shape === 'repetitions' ? (part.repeat_count || 1) : 1), 0);
  return `${Number(amount.toFixed(2))} ${parts[0].distance_unit}`;
}

// A filed total and a duration may disagree. Preserve both values but do not
// turn an impossible ratio into a plausible-looking performance headline.
// The 2:00/mi floor is below a plausible all-out sprint pace, let alone a
// complete run, and catches malformed durations without re-writing evidence.
export function completionPaceReading(completion) {
  const seconds = Number(completion?.duration_seconds);
  const distance = Number(completion?.actual_distance);
  const unit = completion?.distance_unit || 'mi';
  if (!['mi', 'km'].includes(unit) || !Number.isFinite(seconds)
      || !Number.isFinite(distance) || seconds <= 0 || distance <= 0) {
    return { secondsPerUnit: null, unit, needsReview: false };
  }
  const secondsPerUnit = seconds / distance;
  const secondsPerMile = unit === 'km' ? secondsPerUnit * 1.609344 : secondsPerUnit;
  if (secondsPerMile < 120) return { secondsPerUnit: null, unit, needsReview: true };
  return { secondsPerUnit, unit, needsReview: false };
}
