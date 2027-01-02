import { selfAuditSessionCopy, prescriptionPresentationIssues } from '/private/session-editorial-standard.mjs';
import { bindAccountSecurity, authErrorMessage, getAccessContext, rememberWorkspace, renderDoorway, signOut } from '/private/auth.js';
import { activatePublishedGlutePriority, addPrivateNote, authorInitialTrainingBlock, authorSession, canAuthorCoachAthletes, createCoachAthlete, createAthleteInvite, decideConfidence, proofCoverage, setConfidence, setEstablishedProofState, createDirection, createRead, editFiledSession, fileForAthlete, fileCoachStrengthDuration, loadCoachStrengthDays, judgeClaim, moveCheckpoint, loadAthleteRecord, loadAttentionFor, loadCoachRoster, loadCoachCopyReview, publishCoachEditorialCopy, publishRecordExcerpt, publishReviewAndDirection, rescheduleSession, resolveCoachTask, reviseSession, scheduleTrainingBlock } from '/private/data.js';
import { emptiedFields } from '/private/revision-arguments.mjs';
import { existingAthleteMatch, newYorkWeekMonday, normalizeNewAthlete } from '/private/athlete-onboarding.mjs';
import { buildEditorialProposal, STRENGTH_EMPHASIS, suggestRunIntent, validateAthleteCopy } from '/private/editorial-copy.js';
import { directionWords, escapeHtml, formatDate } from '/private/record.js';
import { coachNoteReadingHtml } from '/private/coach-note-reading.mjs';
import { coachedCount, faceHtml, filterRoster, groupRoster, paintFaces, rosterHtml as sharedRosterHtml } from './roster.mjs';
import { filingVersionContext, filingVersionExplanation } from '/private/filing-version-context.mjs';
import { MONTHS, coachRosterLabel, dayLabel, initials, rangeLabel, sessionReadingTitle, sessionTotalLabel, structureOf, titleAlreadySays, workMagnitude } from '/private/render.js';
import { loadStrengthFallback } from '/athlete/strength-fallback.js';
import { renderDeliveryOverview, renderCoachAthletePreview } from '/coach/delivery-view.js';
import { renderCoachReviewChain } from '/coach/review-chain-view.js';
import { athleteWording, reviewChainFor } from '/private/review-chain.js';

// Account states only. The desk no longer labels athletes by a stored state —
// the queue is derived from the record.
const stateLabels = {
  needs_you: 'Needs you', ready_to_publish: 'Ready to publish', plan_changed: 'Plan changed',
  on_track: 'On track', nothing_needed: 'Nothing needed', resolved: 'Resolved'
};

// What each kind of attention actually asks the coach to do. The primary act
// follows the situation instead of offering every object every time.
const attentionKinds = {
  recovery_flag:     { label: 'Recovery',  act: 'read',      cta: 'Respond' },
  authored:          { label: 'Needs you', act: 'decision',  cta: 'Decide' },
  unread_session:    { label: 'Waiting on you', act: 'read',     cta: 'Respond' },
  missing_direction: { label: 'No Direction', act: 'direction', cta: 'Set the plan' },
  week_unclosed:     { label: 'Week open', act: 'decision',  cta: 'Decide' }
};

const app = document.getElementById('app');
const signOutButton = document.getElementById('signOut');
const userEmail = document.getElementById('userEmail');
const dialogs = [...document.querySelectorAll('dialog')];
const decisionDialog = document.getElementById('decisionDialog');
const decisionForm = document.getElementById('decisionForm');
const coachingDialog = document.getElementById('coachingDialog');
const coachingForm = document.getElementById('coachingForm');
const reviewNextDialog = document.getElementById('reviewNextDialog');
const reviewNextForm = document.getElementById('reviewNextForm');
const noteDialog = document.getElementById('noteDialog');
const noteForm = document.getElementById('noteForm');
const shareDialog = document.getElementById('shareDialog');
const shareForm = document.getElementById('shareForm');
const publicationQueueDialog = document.getElementById('publicationQueueDialog');
const editorialDialog = document.getElementById('editorialDialog');
const inviteDialog = document.getElementById('inviteDialog');
const inviteForm = document.getElementById('inviteForm');
const newAthleteDialog = document.getElementById('newAthleteDialog');
const newAthleteForm = document.getElementById('newAthleteForm');
const blockDialog = document.getElementById('blockDialog');
const blockForm = document.getElementById('blockForm');
const sessionDialog = document.getElementById('sessionDialog');
const sessionForm = document.getElementById('sessionForm');
const rescheduleDialog = document.getElementById('rescheduleDialog');
const rescheduleForm = document.getElementById('rescheduleForm');
let reschedulingSessionId = null;
const fileDialog = document.getElementById('fileDialog');
const fileForm = document.getElementById('fileForm');
const strengthFileDialog = document.getElementById('strengthFileDialog');
const strengthFileForm = document.getElementById('strengthFileForm');
// Set when the filing dialog is correcting an existing entry rather than adding one.
let editingCompletionId = null;
const judgeDialog = document.getElementById('judgeDialog');
const judgeForm = document.getElementById('judgeForm');
const confidenceDialog = document.getElementById('confidenceDialog');
const proposalDialog = document.getElementById('proposalDialog');
const confidenceForm = document.getElementById('confidenceForm');
const ladderDialog = document.getElementById('ladderDialog');
const rungDialog = document.getElementById('rungDialog');
const rungForm = document.getElementById('rungForm');
let editingCheckpointId = null;
let judgingCompletionId = null;
let reviewNextCompletionId = null;
let reviewNextExistingReadId = null;
// Set when the session dialog is revising rather than authoring. A revision
// appends a version; authoring makes the session.
let revisingSessionId = null;
let originalSessionEditorialCopy = null;
let roster = [];
let rosterQuery = '';
let selectedId = null;
let selectedBlockId = null;
let selectedRecord = null;
let shownWeekId = null;
let shownSessionId = null;
// Set when an ad hoc filing is open rather than an authored session.
let shownCompletionId = null;
// Ordering is a mode, never a permanent rearrangement of the roster.
let attentionOrder = false;
let editorialReview = null;
let editorialOverrides = {};
let copyAuditWarning = '';
let athleteCreationAllowed = false;
let onboardingNotice = '';

async function authView() {
  document.body.classList.add('auth-only');
  await renderDoorway(app, { destination: '/coach/labs/', label: 'Coach sign in' });
}

function pendingView(email) {
  app.innerHTML = `<section class="auth-page"><div class="auth-card"><p class="eyebrow">Signed in</p><h1>No coach assignment yet.</h1><p>${escapeHtml(email)} is authenticated, but this account has not been assigned to the roster.</p></div></section>`;
}

function emptyCoachRosterView() {
  app.innerHTML = `<section class="auth-page"><div class="auth-card">
    <h1>Start your athlete roster</h1>
    <p>Create a private athlete record, then author the first training block from their Programming page.</p>
    <button class="button primary" id="createAthlete" type="button">Add athlete</button>
  </div></section>`;
  bindCreateAthleteButton();
}

function bindCreateAthleteButton() {
  document.getElementById('createAthlete')?.addEventListener('click', () => {
    newAthleteForm.reset();
    document.getElementById('newAthleteStatus').textContent = '';
    newAthleteForm.querySelector('button[type="submit"]').disabled = false;
    newAthleteDialog.showModal();
    newAthleteForm.elements.displayName.focus();
  });
}


// The standing authored confidence: the newest read nothing has superseded, read
// from mark_standing_confidence through the roster. One source for every surface
// that shows the figure, because the tabs and the hero showing different numbers
// is how confidence and coverage got conflated in the first place. Proof coverage
// is a different instrument and never stands in for this.
function standingConfidence(athleteId, markId) {
  const read = roster.find((entry) => entry.id === athleteId)?.mark?.confidence || null;
  // Filtered by the active mark. A read belonging to another mark is another
  // claim's judgment and must never stand in for this one.
  if (!read) return null;
  return !markId || read.mark_id === markId ? read : null;
}

// Provenance, not permission. A rung whose source is legacy moved before anything
// recorded what moved it, so it is shown with that said out loud rather than
// hidden. The program clock never waits on a review: the week advances, the next
// session is there, and an unreviewed ladder is a note beside a number, not a
// gate in front of one.
function ladderProvenance(mark) {
  const points = (mark?.checkpoints || []).filter((point) =>
    point.state === 'reached' || point.state === 'repeated');
  if (!points.length) return null;
  if (points.every((point) => point.source === 'legacy')) return 'legacy state, not evidenced here';
  if (points.some((point) => point.source === 'legacy')) return 'some rungs are legacy state';
  if (points.every((point) => point.source === 'automatic')) return 'advanced on filed evidence';
  return null;
}

function rosterListHtml() {
  // The same grouped list as Athletes. It selects a person and says one thing about
  // them: what is waiting on the coach here, or how sure the goal looks.
  const line = (athlete) => {
    const publishCount = (athlete.publicationQueue || []).length;
    if (publishCount) return `<em>${publishCount} to publish</em>`;
    if ((athlete.attention || []).length) return '<em>Waiting on you</em>';
    const read = standingConfidence(athlete.id, athlete.mark?.id);
    return read ? `${escapeHtml(read.score)}% goal confidence` : '';
  };
  const order = attentionOrder
    ? roster.slice().sort((a, b) => (standingConfidence(a.id, a.mark?.id)?.score ?? -1) - (standingConfidence(b.id, b.mark?.id)?.score ?? -1))
    : roster;
  return sharedRosterHtml(order, {
    activeSlug: roster.find((athlete) => athlete.id === selectedId)?.slug || null,
    attribute: (athlete) => `data-select-athlete="${escapeHtml(athlete.id)}"`,
    line
  });
}

function athleteMenuHtml() {
  const account = selectedRecord.adminStatus;
  const notes = selectedRecord.privateNotes.slice(0, 3).map((note) =>
    `<article class="private-note"><time>${new Date(note.created_at).toLocaleDateString()}</time>${coachNoteReadingHtml(note.body, { createdAt: note.created_at })}</article>`).join('');
  return `<details class="athlete-menu" id="athleteMenu">
    <summary aria-label="Coach only">\u2026</summary>
    <div class="control-menu wide">
      <p class="control-who">${escapeHtml(account?.relationship_label || selectedRecord.athlete.account_label)}</p>
      ${notes || '<p class="control-who">No private notes.</p>'}
      <button class="control-item" id="setPassword" type="button">Set a password</button>
      <button class="control-item" id="linkApple" type="button" hidden>Link Apple</button>
      <button class="control-item" id="inviteAthlete" type="button">Invite athlete</button>
      <button class="control-item" id="newSession" type="button">Add a session</button>
      <button class="control-item" data-console-action="file-run" type="button">File a run</button>
      <button class="control-item" data-console-action="file-strength" type="button">File strength</button>
      <button class="control-item" id="addPrivateNote" type="button">Add a private note</button>
      <button class="control-item" id="shareExcerpt" type="button">Create a share card</button>
    </div>
  </details>`;
}


// Marcus's evidence standard is outside. A treadmill run is a real completion and
// real tolerance; it simply cannot answer the question the claim is asking, and
// saying so in words is the whole point of recording surface.
function qualifyingWords(completion) {
  const needs = selectedRecord.primaryMark?.evidence_surface_requirement;
  if (needs === 'outdoor' && completion.surface === 'treadmill') {
    return 'Completed \u00b7 non qualifying proof';
  }
  return 'Completed';
}

// The proof-bearing dose, read from the stored anatomy. Never from the title and
// never from the total: three doubles with floats, six continuous miles and a six
// mile session containing a warm up all total six, and they establish different
// things. A session with no structured dose says so rather than guessing.
// A rail is drawn only for a field the prescription stated as a RANGE. Pace and
// recovery were open on this session, so they get observation and no rail: a band
// drawn around an open field invents a target nobody set, and the athlete would be
// measured against it forever after.
//
// Geometry travels as SVG attributes rather than inline styles. style-src is 'self'
// with no unsafe-inline, so a style attribute written into markup is dropped and
// every mark would collapse to the left edge.
function railSvg({ min, max, ticks, actual, fillFromMin, sublabels, band }) {
  const left = 10;
  const right = 310;
  const at = (value) => max === min ? left : left + ((value - min) / (max - min)) * (right - left);
  const judged = band || { from: min, to: max };
  const outside = actual != null && (actual < judged.from || actual > judged.to);
  const markerClass = outside ? 'rail__mark rail__mark--out' : 'rail__mark';
  const fill = fillFromMin && actual != null
    ? `<line class="rail__done" x1="${at(min)}" y1="14" x2="${at(actual)}" y2="14"></line>` : '';
  // A prescribed window drawn inside a wider scale, so the reader sees both where
  // she was asked to be and how much scale sits either side of it.
  const window = band
    ? `<line class="rail__band" x1="${at(band.from)}" y1="14" x2="${at(band.to)}" y2="14"></line>` : '';
  const mark = actual != null
    ? `<circle class="${markerClass}" cx="${at(Math.min(Math.max(actual, min), max))}" cy="14" r="4.5"></circle>` : '';
  const tickText = ticks.map((tick) =>
    `<text class="rail__tick" x="${at(tick)}" y="34" text-anchor="middle">${escapeHtml(tick)}</text>`).join('');
  const subText = (sublabels || []).map((entry) =>
    `<text class="rail__sub" x="${at(entry.at)}" y="48" text-anchor="middle">${escapeHtml(entry.text)}</text>`).join('');
  return `<svg class="rail__svg" viewBox="0 0 320 56" role="presentation" focusable="false">
    <line class="rail__span" x1="${left}" y1="14" x2="${right}" y2="14"></line>
    ${window}${fill}${mark}${tickText}${subText}
  </svg>`;
}

// Chronology, not ranking. The story of these six reps is 6:42, 6:47, then four
// inside three seconds -- she found it and held it. Sorting by pace would draw a
// tidy line and destroy the only thing the splits actually say.
function paceRunSvg(seconds) {
  if (seconds.length < 2) return '';
  const fastest = Math.min(...seconds);
  const slowest = Math.max(...seconds);
  const span = Math.max(1, slowest - fastest);
  const left = 12, right = 708, top = 10, bottom = 46;
  const x = (i) => left + (i * (right - left)) / (seconds.length - 1);
  // Faster sits higher, which is the direction a runner already reads.
  const y = (value) => top + ((value - fastest) / span) * (bottom - top);
  const points = seconds.map((value, i) => `${x(i)},${y(value)}`).join(' ');
  const dots = seconds.map((value, i) =>
    `<circle class="paceRun__dot" cx="${x(i)}" cy="${y(value)}" r="3"></circle>`).join('');
  return `<svg class="paceRun__svg" viewBox="0 0 720 56" role="presentation" focusable="false">
    <polyline class="paceRun__line" points="${points}"></polyline>${dots}
  </svg>`;
}

function doseOf(version) {
  const works = (version?.components || []).filter((part) => part.role === 'work');
  const work = works[0];
  if (!work) return null;
  // Rep distance and pace denominator are independent. Elijah can run 1 km reps
  // from a mile-authored plan; that remains 6:13–6:20/mi, never 6:13/km.
  const unit = version?.distance_unit || work.distance_unit || 'mi';
  const amount = workMagnitude(work);
  const total = work.shape === 'repetitions' && work.distance != null
    ? Number((work.distance * work.repeat_count).toFixed(2)) : null;
  const line = works.length > 1 ? structureOf(version) : work.shape === 'repetitions'
    ? `${work.repeat_count} \u00d7 ${amount}`
    : `${amount} continuous`;
  // The runway has room for two lines and reads better spelling it out. A week
  // row does not, and "9 mi continuous" wrapping into the title beside it is
  // worse than saying continuous once, quietly, with the other qualifiers.
  const shortLine = works.length > 1
    ? (sessionTotalLabel(version) || structureOf(version))
    : work.shape === 'repetitions' ? `${work.repeat_count} \u00d7 ${amount}` : amount;
  // The week list is a navigation index. A mixed workout's structure can be a
  // full sentence (with paces and recoveries), which must not become the width
  // of its numeric column. The title and inspector retain the full prescription.
  const weekSummary = works.length > 1 ? `${works.length} parts` : shortLine;
  // Four reps of a mile is four miles of work and one mile held. The total is
  // said so nobody reads it as the other thing, and it is never proof on its own.
  const totalLine = total != null ? `${total} ${unit} total work` : null;
  const band = [work.pace_low, work.pace_high].filter(Boolean).join('\u2013');
  // A pace band is what makes a session proof bearing. An easy run and a long run
  // are authored against effort, so they are real work and not evidence for this
  // claim, and the outside condition does not apply to them.
  const proofBearing = Boolean(band);
  const qualifiers = [];
  if (band) qualifiers.push(`${band}/${unit}`);
  else if (version.rpe_low ?? work.rpe_low) {
    const low = version.rpe_low ?? work.rpe_low;
    const high = version.rpe_high ?? work.rpe_high ?? low;
    qualifiers.push(low === high ? `RPE ${low}` : `RPE ${low}\u2013${high}`);
  }
  if (work.recovery_seconds != null) {
    qualifiers.push(`${Math.floor(work.recovery_seconds / 60)}:${String(work.recovery_seconds % 60).padStart(2, '0')} ${work.recovery_kind}`);
  } else if (work.recovery_kind === 'equal') {
    qualifiers.push('equal recovery');
  }
  if (proofBearing && selectedRecord.primaryMark?.evidence_surface_requirement === 'outdoor') {
    // Not an authored surface on the session. The mark requires outdoor evidence,
    // and this is a session that could carry proof, so the rule is shown where it
    // applies rather than left to be remembered.
    qualifiers.push('proof \u00b7 outdoor only');
  }
  if (totalLine) qualifiers.unshift(totalLine);
  // `line` already says continuous; `shortLine` does not. The word belongs to
  // whichever headline is missing it, and never to both.
  const shapeWord = work.shape === 'continuous' ? 'continuous' : null;
  const shortQualifiers = works.length > 1
    // The row title identifies the mixed session; the inspector owns its full
    // anatomy. Reprinting six reps here turns a navigation row into a paragraph.
    ? qualifiers.filter((item) => item !== totalLine).slice(0, 2)
    : shapeWord ? [shapeWord, ...qualifiers] : qualifiers;
  const runwaySummary = works.length > 1
    ? `${works.length} work segments`
    : shortLine;
  const runwayContext = works.length > 1
    ? (sessionTotalLabel(version) || 'Mixed-pace session')
    : qualifiers.filter((item) => item !== totalLine).slice(0, 2).join(' · ');
  return {
    line, shortLine, weekSummary, work, proofBearing, totalLine,
    runwaySummary, runwayContext,
    qualifiers: qualifiers.join(' \u00b7 '),
    shortQualifiers: shortQualifiers.join(' \u00b7 ')
  };
}

// The runway. Every authored week with its real dates, the key race-pace session
// in each, and the race. Weeks are a calendar and the ladder is a capability, so
// no rung appears here: this says when the chances to change the evidence fall.
//
// Stored dates are the authority. Week 1 is Sunday anchored and starts Aug 23;
// the Monday anchored dates in the illustrative mockups are not migrated to.

// THE BLOCK — the whole campaign on one screen, made to be photographed.
//
// Brice sends this to the group chat, so it has to survive being an image: no hover,
// no scroll, nothing that only reads beside the rest of the Console.
//
// OUT is weeks-to-race, never the campaign week index. That is what lets one picture
// serve three athletes — Marcus's calendar runs a week behind and his OUT column is
// identical, so there is nothing to explain.
//
// Nothing computed lives here. No volume, no owned distance, no lint state: this is
// the shape, not the instrument.
function blockShapeHtml() {
  const weeks = selectedRecord.weeks || [];
  const raceOn = selectedRecord.block?.race_on;
  if (!weeks.length || !raceOn) return '';

  const isEasy = (title) => /^(easy|recovery|rest|medium-long|easy week)$/i.test(String(title || '').trim());
  const DASH = '\u2014';

  const rows = weeks.map((week) => {
    const sessions = (selectedRecord.sessionsByWeek?.[week.id] || []);
    if (!sessions.length) return '';
    const out = week.starts_on
      ? Math.max(0, Math.round((new Date(raceOn) - new Date(week.starts_on)) / 604800000))
      : null;
    if (out === null) return '';

    const pick = (days) => {
      const found = sessions.filter((session) =>
        days.includes(String(session.day_label || '').slice(0, 3).toUpperCase()));
      // Where a day carries two, the quality one is the one that describes the week.
      return found.find((session) => !isEasy(session.currentVersion?.title)) || found[0] || null;
    };
    const name = (session) => {
      if (!session) return DASH;
      const version = session.currentVersion;
      const title = version?.title || DASH;
      // A race-pace session reads as its dose; a library session reads as its own
      // authored name, verbatim. Never generate one.
      return isEasy(title) && version?.prescribed_distance
        ? `${Number(version.prescribed_distance)} easy`
        : title;
    };
    // The description is Brice's own adaptation line, exactly as he wrote it in the
    // library. Never generated, never trimmed mid-sentence: a long one wraps. A
    // session without one renders the name alone -- the race-pace runs need no
    // sentence, because the name already is the session.
    const cell = (session) => {
      const label = escapeHtml(name(session));
      const version = session?.currentVersion;
      const why = version?.intent?.trim();
      // Plain form: this view gets photographed and sent to athletes.
      const what = structureOf(version, { plain: true });
      return `<div class="s-name">${label}</div>`
        + (why ? `<div class="s-desc">${escapeHtml(why)}</div>` : '')
        + (what ? `<div class="s-struct">${escapeHtml(what)}</div>` : '');
    };

    const weekend = pick(['SAT', 'SUN']);
    const weekendTitle = weekend?.currentVersion?.title || '';
    // The role decides the mark, never the word "continuous" in a name.
    const isReach = /continuous at race pace/i.test(weekendTitle);
    const isRace = week.starts_on <= raceOn && raceOn <= week.ends_on;

    return `<tr class="${isRace ? 'is-race' : isReach ? 'is-reach' : ''}">
      <td class="out">${escapeHtml(out)}</td>
      <td>${cell(pick(['TUE']))}</td>
      <td>${cell(pick(['THU']))}</td>
      <td>${isRace ? 'Race' : cell(weekend)}</td>
    </tr>`;
  }).filter(Boolean).join('');

  if (!rows) return '';
  const athlete = selectedRecord.athlete;
  const goal = [...new Set([athlete.goal_label, athlete.target_event].filter(Boolean).flatMap((text) => String(text).split(' \u00b7 ')))]
    .concat(raceOn ? fullDate(raceOn) : []).join(', ');

  return `<details class="planCard"><summary>Plan card to send</summary><section class="blockShape" id="blockShape">
    <header class="blockShape-head">
      <h2 class="blockShape-name">${escapeHtml(coachRosterLabel(athlete, roster))}</h2>
      <p class="blockShape-goal">${escapeHtml(goal)}</p>
    </header>
    <table class="blockShape-table">
      <thead><tr><th>Out</th><th>Tue</th><th>Thu</th><th>Weekend</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="blockShape-mark">FORM</p>
  </section></details>`;
}

function runwayHtml() {
  const weeks = (selectedRecord.weeks || []).slice().sort((a, b) => a.week_number - b.week_number);
  if (!weeks.length) return '';
  const today = new Date().toISOString().slice(0, 10);
  const shown = shownWeekId || selectedRecord.currentWeek?.id;
  const raceOn = selectedRecord.block?.race_on || null;
  // The race belongs to a week only when a week actually contains it. Marcus's
  // last authored week ends Dec 12 and he races Dec 13, so painting RACE into the
  // final column would put the race inside a week that ends before it happens.
  const raceWeek = raceOn
    ? weeks.find((week) => week.starts_on && week.ends_on && week.starts_on <= raceOn && raceOn <= week.ends_on)
    : null;

  const cells = weeks.map((week) => {
    // Today and selected are different states. Choosing another week must not
    // move today.
    const isToday = week.starts_on && week.ends_on && week.starts_on <= today && today <= week.ends_on;
    const isShown = week.id === shown;
    // The key session is the proof bearing one: the dose authored against a pace
    // band. Every session carries structure now, so "has a dose" would have made
    // the Sunday long run the headline of most weeks.
    const dose = (selectedRecord.sessionsByWeek?.[week.id] || [])
      .map((session) => doseOf(session.currentVersion))
      .filter((item) => item && item.proofBearing)[0] || null;
    // The runway is navigation, not a second prescription inspector. A mixed
    // workout can be six or more components; rendering its entire sequence in
    // fifteen narrow columns created a wall of text taller than the viewport.
    const summary = dose?.runwaySummary || '';
    const context = dose?.runwayContext || '';
    return `<button class="consoleWeek${isToday ? ' consoleWeek--today' : ''}${isShown ? ' consoleWeek--shown' : ''}"
      type="button" data-week="${escapeHtml(week.id)}"
      aria-current="${isShown ? 'true' : 'false'}"
      aria-label="Week ${escapeHtml(week.week_number)}, ${escapeHtml(rangeLabel(week.starts_on, week.ends_on))}">
      <span class="consoleWeek__no">W${escapeHtml(week.week_number)}</span>
      <span class="consoleWeek__when">${escapeHtml(rangeLabel(week.starts_on, week.ends_on))}</span>
      <span class="consoleWeek__now">${isToday ? 'current week' : ''}</span>
      <span class="consoleWeek__key">${escapeHtml(summary)}</span>
      <span class="consoleWeek__how">${escapeHtml(context)}</span>
      <span class="consoleWeek__race">${raceWeek && week.id === raceWeek.id ? 'race' : ''}</span>
    </button>`;
  }).join('');

  // When no authored week holds race day, it gets its own marker past the last
  // column rather than being folded into a week that does not contain it.
  const apart = raceOn && !raceWeek
    ? `<div class="consoleWeek consoleWeek--raceApart">
        <span class="consoleWeek__no">Race</span>
        <span class="consoleWeek__when">${escapeHtml(dayLabel(raceOn))}</span>
        <span class="consoleWeek__now"></span>
        <span class="consoleWeek__key"></span>
        <span class="consoleWeek__how"></span>
        <span class="consoleWeek__race"></span>
      </div>`
    : '';

  return `<section class="consoleRunwayViewport" aria-label="The block, week by week">
    <div class="consoleRunway">${cells}${apart}</div>
  </section>
  ${blockShapeHtml()}`;
}

// The chosen week's work, and the session under it. This is the band with
// something to act on, and it sits in the first viewport rather than below it.
function workbenchHtml() {
  const weeks = (selectedRecord.weeks || []);
  const shown = weeks.find((week) => week.id === (shownWeekId || selectedRecord.currentWeek?.id)) || weeks[0];
  if (!shown) return '';
  // Calendar order, from the stored dates. The long run is stored on the week's
  // first day, so a Sunday anchored week opens with it.
  const sessions = (selectedRecord.sessionsByWeek?.[shown.id] || [])
    .filter((session) => session.currentVersion)
    .sort((a, b) => String(a.scheduled_on).localeCompare(String(b.scheduled_on)));
  const picked = sessions.find((session) => session.id === shownSessionId) || sessions[0];

  // Two filings on one calendar date is a double. They stay two sessions with two
  // prescriptions; only the fact that they share a day is added.
  const filedPerDay = (selectedRecord.completions || []).reduce((map, item) => {
    const day = (item.filed_at || '').slice(0, 10);
    if (day) map[day] = (map[day] || 0) + 1;
    return map;
  }, {});
  const doubleOn = (date) => (filedPerDay[date] || 0) > 1;
  const ordinalIn = (session) => {
    const sameDay = sessions.filter((item) => item.scheduled_on === session.scheduled_on);
    return sameDay.length > 1 ? `${sameDay.indexOf(session) + 1} of ${sameDay.length}` : null;
  };

  const rows = sessions.map((session) => {
    const version = session.currentVersion;
    const done = (selectedRecord.completions || []).find((item) => item.planned_session_id === session.id);
    const dose = doseOf(version);
    return `<button class="consoleWorkRow${session.id === picked?.id ? ' consoleWorkRow--on' : ''}${done ? ' consoleWorkRow--done' : ''}"
      type="button" data-session="${escapeHtml(session.id)}">
      <span class="consoleWorkRow__day">${escapeHtml(String(session.day_label).slice(0, 3))}<em>${escapeHtml(session.scheduled_on ? dayLabel(session.scheduled_on) : '')}</em></span>
      <span class="consoleWorkRow__dose">${dose
        ? escapeHtml(dose.weekSummary)
        : version.prescribed_distance ? `${escapeHtml(Number(version.prescribed_distance))}<i>${escapeHtml(version.distance_unit || 'mi')}</i>`
        : version.prescribed_duration_minutes ? `${escapeHtml(version.prescribed_duration_minutes)}<i>min</i>` : ''}</span>
      <span class="consoleWorkRow__what">${escapeHtml(sessionReadingTitle(version))}
        ${doubleOn(session.scheduled_on)
          ? `<i class="consoleWorkRow__double">${escapeHtml(filedPerDay[session.scheduled_on])} results filed${ordinalIn(session)
            ? ` \u00b7 session ${escapeHtml(ordinalIn(session))}` : ''}</i>` : ''}
        ${dose ? `<em>${escapeHtml(dose.shortQualifiers)}</em>` : ''}</span>
    </button>`;
  }).join('');

  // Work that was filed against no prescription. It belongs to the record, but it
  // is not a planned session and must never be dressed as one.
  const adHoc = (selectedRecord.completions || []).filter((item) =>
    !item.planned_session_id && item.filed_at
      && item.filed_at.slice(0, 10) >= shown.starts_on && item.filed_at.slice(0, 10) <= shown.ends_on);

  return `<section class="consoleWorkbench">
    <div class="consoleWorkbench__week">
      <p class="consoleWorkbench__head">Week ${escapeHtml(shown.week_number)}<span>${escapeHtml(rangeLabel(shown.starts_on, shown.ends_on))}</span></p>
      ${rows || '<p class="consoleWorkbench__empty">Nothing authored for this week.</p>'}
      ${adHoc.map((item) => `<button class="consoleWorkRow consoleWorkRow--adhoc" type="button"
        data-completion="${escapeHtml(item.id)}">
        <span class="consoleWorkRow__day">${escapeHtml(dayLabel(item.filed_at.slice(0, 10)))}</span>
        <span class="consoleWorkRow__dose">${escapeHtml(Number(item.actual_distance || 0))}<i>mi</i></span>
        <span class="consoleWorkRow__what">Ad hoc${item.surface ? ` \u00b7 ${escapeHtml(item.surface)}` : ''}
          <em>${escapeHtml(qualifyingWords(item))}</em></span>
      </button>`).join('')}
    </div>
    <div class="consoleWorkbench__inspector">${
      shownCompletionId
        ? adHocInspectorHtml((selectedRecord.completions || []).find((item) => item.id === shownCompletionId))
        : picked ? sessionInspectorHtml(picked) : ''}</div>
  </section>`;
}

// A filing with no prescription behind it. It is shown as what it is: work that
// happened, with the record's own words about whether it can carry the claim.
function adHocInspectorHtml(completion) {
  if (!completion) return '';
  const clock = (seconds) => seconds ? `${Math.floor(seconds / 60)}:${String(Math.round(seconds) % 60).padStart(2, '0')}` : '';
  return `<div class="inspect">
    <p class="ins-when">${escapeHtml(dayLabel(completion.filed_at.slice(0, 10)))} \u00b7 ad hoc</p>
    <h3 class="ins-what">${escapeHtml(completion.title || 'Filed without a prescription')}</h3>
    <p class="ins-dose"><span>${escapeHtml([
      completion.actual_distance ? `${Number(completion.actual_distance)} mi total` : '',
      completion.duration_seconds ? clock(completion.duration_seconds) : ''
    ].filter(Boolean).join(' \u00b7 '))}</span></p>
    ${evidenceFactsHtml(completion)}
    ${renderCoachReviewChain(selectedRecord, completion.id)}
    <div class="ins-actions">
      <button type="button" data-correct="${escapeHtml(completion.id)}">Correct entry</button>
      <button type="button" data-judge="${escapeHtml(completion.id)}">Say what this did</button>
    </div>
  </div>`;
}

function sessionInspectorHtml(session) {
  const version = session.currentVersion;
  const done = (selectedRecord.completions || []).find((item) => item.planned_session_id === session.id);
  const filingVersion = done ? filingVersionContext(session, done) : null;
  const readingVersion = filingVersion?.filed || version;
  const readingTitle = sessionReadingTitle(readingVersion);
  const sourceWasSequence = readingTitle !== String(readingVersion.title || '').trim();
  const sameDay = (selectedRecord.sessions || []).filter((item) =>
    item.scheduled_on === session.scheduled_on && item.currentVersion);
  const filedThatDay = (selectedRecord.completions || []).filter((item) =>
    (item.filed_at || '').slice(0, 10) === session.scheduled_on).length;
  const head = `<p class="ins-when">${escapeHtml(session.day_label)}${session.scheduled_on ? ` \u00b7 ${escapeHtml(dayLabel(session.scheduled_on))}` : ''}${
    filedThatDay > 1 && sameDay.length > 1
      ? ` \u00b7 double, session ${escapeHtml(sameDay.indexOf(session) + 1)} of ${escapeHtml(sameDay.length)}` : ''}</p>
    <h3 class="ins-what">${escapeHtml(readingTitle)}${
      selectedRecord.primaryMark?.evidence_surface_requirement === 'outdoor' && /race pace/i.test(readingVersion.title || '')
        ? ' <em>outside</em>' : ''}</h3>`;

  // Once a session is filed the same inspector becomes the evidence, rather than
  // sending the coach to a different surface to read what happened.
  if (done) return `<div class="inspect">
    ${head}
    ${filingVersion && filingVersion.state !== 'current'
      ? `<p class="ins-audit">${escapeHtml(filingVersionExplanation(filingVersion))}</p>` : ''}
    ${sourceWasSequence ? `<p class="ins-detail">${escapeHtml(structureOf(readingVersion, { plain: true }) || readingVersion.title)}</p>` : ''}
    ${evidenceFactsHtml(done)}
    ${renderCoachReviewChain(selectedRecord, done.id)}
    <div class="ins-actions">
      <button type="button" data-correct="${escapeHtml(done.id)}">Correct entry</button>
      <button type="button" data-judge="${escapeHtml(done.id)}">Say what this did</button>
      ${(selectedRecord.evidenceFiles || []).some((file) => file.completion_id === done.id)
        ? `<button type="button" data-console-action="source-image" data-completion-id="${escapeHtml(done.id)}">Source image</button>` : ''}
    </div>
  </div>`;

  const band = [version.pace_low, version.pace_high].filter(Boolean).join('\u2013');
  const dose = doseOf(version);
  const multipleWorkParts = (version.components || []).filter((part) => part.role === 'work').length > 1;
  const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const parts = version.components || [];
  const anatomy = (parts.length > 1 ? parts : []).map((part) => {
    const what = part.shape === 'repetitions'
      ? `${part.repeat_count} \u00d7 ${workMagnitude(part)}`
      : part.distance != null ? `${Number(part.distance)} ${part.distance_unit} continuous`
      : `${Math.round((part.duration_seconds || 0) / 60)} min`;
    const at = [part.pace_low, part.pace_high].filter(Boolean).join('\u2013');
    const after = part.recovery_seconds != null
      ? `${clock(part.recovery_seconds)} ${part.recovery_kind}` : '';
    return `<div class="ins-part">
      <dt>${escapeHtml(String(part.role).replace('_', ' '))}</dt>
      <dd><b>${escapeHtml(what)}</b>${at ? `<span>${escapeHtml(at)}/${escapeHtml(version.distance_unit || part.distance_unit || 'mi')}</span>` : ''}
        ${after ? `<span>${escapeHtml(after)}</span>` : ''}</dd>
    </div>`;
  }).join('');

  return `<div class="inspect">
    ${head}
    ${dose && !multipleWorkParts ? `<p class="ins-dose">${
      // When the title already says the dose -- "3 x 2 mi at race pace" over a dose
      // line reading "3 x 2 mi" -- repeating it reads as two different facts about
      // the session when it is one fact printed twice. The qualifiers underneath are
      // not a repeat and always stay.
      titleAlreadySays(version.title, dose.line) ? '' : `<b>${escapeHtml(dose.line)}</b>`
    }<span>${escapeHtml(dose.qualifiers)}</span></p>` : ''}
    ${anatomy ? `<dl class="ins-anatomy">${anatomy}</dl>` : ''}
    ${!dose && (band || version.rpe_low) ? `<div class="ins-facts">
      ${band ? `<span><b>${escapeHtml(band)}</b>race pace</span>` : ''}
      ${version.rpe_low ? `<span><b>${escapeHtml(version.rpe_low)}\u2013${escapeHtml(version.rpe_high)}</b>RPE</span>` : ''}
    </div>` : ''}
    ${version.details ? `<p class="ins-detail">${escapeHtml(version.details)}</p>` : ''}
    ${version.intent ? `<p class="ins-why">${escapeHtml(version.intent)}</p>` : ''}
    ${version.version_number > 1 ? `<p class="ins-rev">version ${escapeHtml(version.version_number)}${
      version.change_reason ? ` \u00b7 ${escapeHtml(version.change_reason)}` : ''}</p>` : ''}
    <div class="ins-actions">
      <button type="button" data-revise="${escapeHtml(session.id)}">Change session</button>
      <button type="button" data-reschedule="${escapeHtml(session.id)}">Move day</button>
      <button type="button" data-file="${escapeHtml(session.id)}">Log result</button>
      <button type="button" data-write="direction" data-subject="${escapeHtml(session.id)}">Add instructions</button>
    </div>
  </div>`;
}

// Recovery first and largest, effort second, splits quiet. The reading order is
// the judgment: recovery decides whether the session can answer anything, and
// splits are the most seductive figure and the least decisive.
// What the session actually established, read against what was actually asked.
//
// The prescription comes from the stored components now, not the legacy verdict
// table. That table predates structured dose and says "not prescribed" for
// sessions that plainly were, which is how Hope's 3:00 float came to read as
// nothing being asked of her recovery.
//
// Order follows what carries the claim. For interval work the reps are the
// evidence: how many, at what range, how tight. Recovery earns the top of the
// page only when it was prescribed or when it materially changed the session,
// which is different from always. RPE is context and reads as context.
function evidenceFactsHtml(completion) {
  const pieces = (selectedRecord.pieces || []).filter((piece) => piece.completion_id === completion.id);
  const floats = pieces.filter((piece) => piece.kind === 'float');
  const reps = pieces.filter((piece) => piece.kind === 'rep');
  const pace = (seconds) => (seconds ? `${Math.floor(seconds / 60)}:${String(Math.round(seconds) % 60).padStart(2, '0')}` : '');
  const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const judgment = (selectedRecord.judgments || []).find((item) => item.completionIds.includes(completion.id));

  // The authored prescription behind this filing, when there is one.
  const session = (selectedRecord.sessions || []).find((item) => item.id === completion.planned_session_id);
  const filing = filingVersionContext(session, completion);
  const prescribedParts = filing.filed?.components || (filing.state === 'unverified' ? session?.currentVersion?.components : []) || [];
  const work = prescribedParts.find((part) => part.role === 'work');
  const askedBand = [work?.pace_low, work?.pace_high].filter(Boolean).join('\u2013');
  const askedRecovery = work?.recovery_seconds != null
    ? `${clock(work.recovery_seconds)} ${work.recovery_kind}`
    : work?.recovery_kind === 'equal' ? 'equal' : null;
  const askedEffort = work?.rpe_low ? `${work.rpe_low}\u2013${work.rpe_high}` : null;
  // The authored effort band, as numbers rather than a rendered string, because the
  // rail needs to place a marker inside it and cannot read a dash.
  const workRpeLow = work?.rpe_low ?? null;
  const workRpeHigh = work?.rpe_high ?? null;

  // The athlete's own easy pace that day decides whether a recovery was run at
  // all. Never another athlete's. It is computed per completion from the easy
  // pieces of that same session and exposed on the verdict, which is where the
  // prescription stops being the source and the athlete's own reference starts.
  const verdict = (selectedRecord.verdicts || []).find((item) => item.completion_id === completion.id);
  const easy = verdict?.easy_pace || null;
  const floatSeconds = floats.map((piece) => piece.pace_seconds).filter((value) => value != null);
  const restedInstead = Boolean(easy && floatSeconds.length && Math.min(...floatSeconds) > easy + 60);
  // Prescribed, or so far off that it changed what the session could answer.
  const recoveryMatters = Boolean(askedRecovery) || restedInstead;

  const repSeconds = reps.map((piece) => piece.pace_seconds).filter((value) => value != null);
  const spread = repSeconds.length ? Math.max(...repSeconds) - Math.min(...repSeconds) : null;

  const where = [completion.surface, completion.conditions].filter(Boolean).join(' \u00b7 ');
  const standing = qualifyingWords(completion);
  const nonQualifying = /non qualifying/i.test(standing);

  // ── Two rails, one grammar ───────────────────────────────────────────────
  //
  // Only two things were prescribed as a range on this session: how many reps, and
  // how hard. Both ask the same question -- where inside an allowed span did she
  // land -- so both get the same drawing, side by side, and nothing else does.
  const repsRail = (work && work.repeat_minimum != null && work.repeat_ceiling != null && reps.length)
    ? (() => {
        const min = work.repeat_minimum;
        const ceiling = work.repeat_ceiling;
        const ticks = [];
        for (let n = min; n <= ceiling; n += 1) ticks.push(n);
        const sublabels = [{ at: min, text: 'min' }];
        if (work.repeat_target != null) sublabels.push({ at: work.repeat_target, text: 'target' });
        sublabels.push({ at: ceiling, text: 'ceiling' });
        return `<div class="rail">
          <p class="rail__figure">${escapeHtml(reps.length)}<em>reps</em></p>
          ${railSvg({ min, max: ceiling, ticks, actual: reps.length, fillFromMin: true, sublabels })}
        </div>`;
      })()
    : '';

  const rpeRail = (completion.rpe != null && workRpeLow != null && workRpeHigh != null)
    ? `<div class="rail">
        <p class="rail__figure">RPE ${escapeHtml(completion.rpe)}</p>
        ${railSvg({
          min: 1, max: 10, ticks: [1, workRpeLow, workRpeHigh, 10],
          actual: completion.rpe, fillFromMin: false,
          band: { from: workRpeLow, to: workRpeHigh },
          sublabels: [{ at: (workRpeLow + workRpeHigh) / 2, text: 'asked' }]
        })}
      </div>`
    : '';

  const rails = (repsRail || rpeRail) ? `<div class="rails">${repsRail}${rpeRail}</div>` : '';

  // ── Pace: observed only, in the order it happened ────────────────────────
  const paceBlock = repSeconds.length > 1 ? `<div class="paceRun">
      <p class="paceRun__label">Pace<em>${askedBand ? escapeHtml(askedBand) : 'not prescribed'}</em></p>
      ${paceRunSvg(repSeconds)}
      <ol class="paceRun__values">${reps.map((piece) =>
        `<li>${escapeHtml(pace(piece.pace_seconds))}</li>`).join('')}</ol>
      ${spread != null ? `<p class="paceRun__spread">${escapeHtml(spread)} sec</p>` : ''}
    </div>` : '';

  // ── Recovery: what she actually took between reps ────────────────────────
  //
  // Five equal two-minute floats is a real filed fact and a good one. It was
  // previously drawn as a row of PACES under a duration label, which read as a
  // prescription FORM never made. The durations are the figure; the paces are detail.
  const recoveryDurations = floats.map((piece) => piece.duration_seconds).filter((v) => v != null);
  const recoveryBlock = recoveryDurations.length ? (() => {
    const same = new Set(recoveryDurations).size === 1;
    const clockOf = (secs) => `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
    return `<div class="recovery">
      <p class="recovery__label">Recovery<em>${askedRecovery ? escapeHtml(askedRecovery) : 'not prescribed'}</em></p>
      <p class="recovery__figure">${escapeHtml(recoveryDurations.length)} \u00d7 ${
        same ? escapeHtml(clockOf(recoveryDurations[0])) : 'varied'}</p>
      <ol class="recovery__blocks">${recoveryDurations.map((secs) =>
        `<li><span></span><em>${escapeHtml(clockOf(secs))}</em></li>`).join('')}</ol>
    </div>`;
  })() : '';

  // ── Everything else, behind a fold ───────────────────────────────────────
  //
  // The recovery figures are PACES. They were rendered under a duration label,
  // which read as though FORM had prescribed a float it never prescribed. Both the
  // paces and the filed durations live here now, each named as what it is.
  const detailRows = [
    reps.length ? `<div class="fold__row"><dt>Splits</dt><dd>${
      reps.map((piece) => escapeHtml(pace(piece.pace_seconds))).join(' \u00b7 ')}</dd></div>` : '',
    floats.length ? `<div class="fold__row"><dt>Recovery pace</dt><dd>${
      floats.map((piece) => escapeHtml(pace(piece.pace_seconds))).join(' \u00b7 ')}</dd></div>` : '',
    floats.some((piece) => piece.duration_seconds != null)
      ? `<div class="fold__row"><dt>Recovery time</dt><dd>${floats.map((piece) =>
          piece.duration_seconds != null
            ? escapeHtml(`${Math.floor(piece.duration_seconds / 60)}:${String(piece.duration_seconds % 60).padStart(2, '0')}`)
            : '\u2014').join(' \u00b7 ')}<em>${askedRecovery ? `asked ${escapeHtml(askedRecovery)}` : 'not prescribed'}</em></dd></div>`
      : '',
    completion.actual_distance != null
      ? `<div class="fold__row"><dt>Total</dt><dd>${escapeHtml(Number(completion.actual_distance))} ${escapeHtml(completion.distance_unit || 'mi')}</dd></div>` : ''
  ].filter(Boolean).join('');

  const details = detailRows
    ? `<details class="fold"><summary>Rep details</summary><dl class="fold__body">${detailRows}</dl></details>`
    : '';

  // The instruments first, then her words, then the fold. One divider on the
  // screen and it sits above the actions, which the caller draws.
  return `${where ? `<p class="ins-where">${escapeHtml(where)}<em${nonQualifying ? ' class="ins-where--flag"' : ''}>${escapeHtml(standing)}</em></p>` : ''}
    ${rails}
    ${paceBlock}
    ${recoveryBlock}
    ${completion.athlete_note ? `<blockquote class="ins-said">${escapeHtml(completion.athlete_note)}</blockquote>` : ''}
    ${completion.symptoms ? `<p class="ins-symptom">${escapeHtml(completion.symptoms)}</p>` : ''}
    ${!rails && completion.rpe ? `<p class="ins-felt__rpe">RPE ${escapeHtml(completion.rpe)}<em>${
      askedEffort ? `asked ${escapeHtml(askedEffort)}` : 'effort not prescribed'}</em></p>` : ''}
    ${details}
    ${judgment ? `<p class="ins-judgment ${escapeHtml(judgment.direction)}">
      <span>${escapeHtml(directionWords[judgment.direction] || judgment.direction)}</span>${escapeHtml(judgment.reason)}</p>` : ''}
`;
}

function currentRungHtml() {
  const mark = selectedRecord.primaryMark;
  if (!mark?.checkpoints?.length) return '';
  const points = mark.checkpoints.slice().sort((a, b) => a.position - b.position);
  const current = points.find((point) => point.state === 'current');
  // When the mark says its established proof is unknown, the reached rungs are
  // exactly what is not trusted. Showing one here would put the number back on
  // screen a line above the instrument that just refused to assert it, and the
  // next proof target means nothing until the established rung is known.
  const trusted = mark.established_proof_state !== 'unknown';
  const established = trusted
    ? points.filter((point) => point.state === 'reached' || point.state === 'repeated').pop()
    : null;
  const floor = trusted
    ? Math.max(current?.position ?? -1, established?.position ?? -1)
    : (current?.position ?? -1);
  const next = trusted
    ? points.find((point) => point.position > floor && point.state === 'proposed')
    : null;

  return `<button class="consoleRungLine" type="button" id="openLadder">
    <span class="consoleRungLine__label">Current test</span>
    ${current
      ? `<b>${escapeHtml(current.label)} mi</b>`
      : '<b class="consoleRungLine__unset">not set</b>'}
    ${established && trusted ? `<span class="consoleRungLine__label">Passed</span><b class="consoleRungLine__next">${escapeHtml(established.label)} mi</b>` : ''}
    ${trusted ? '' : '<span class="consoleRungLine__label">Owned</span><b class="consoleRungLine__unset">\u2014</b>'}
    ${next ? `<span class="consoleRungLine__label">Next</span><b class="consoleRungLine__next">${escapeHtml(next.label)} mi</b>` : ''}
    <em>${current ? 'change' : 'choose'} \u203a</em>
  </button>`;
}

// Discrete authored points only. No interpolation, no smoothing, no projection to
// race day: a line drawn between two readings would show days on which Brice said
// nothing. One reading is a legitimate state and renders as one mark.
function confidenceHistoryHtml() {
  const reads = (selectedRecord.confidenceReads || []).slice().reverse();
  if (!reads.length) return '';
  const times = reads.map((read) => new Date(read.created_at).getTime());
  const first = Math.min(...times);
  const span = Math.max(1, Math.max(...times) - first);
  const latest = reads[reads.length - 1];
  // Positions travel as data and are applied through the CSSOM. style-src is
  // 'self' with no unsafe-inline, so a style attribute written into markup is
  // dropped by the browser and every mark would stack at the left edge.
  return `<div class="consoleConfidenceHistory" role="img"
    aria-label="${escapeHtml(reads.map((read) => `${formatDate(read.created_at)} ${read.score} per cent`).join(', '))}">
    <span class="consoleConfidenceHistory__latest">${escapeHtml(formatDate(latest.created_at))} · ${escapeHtml(latest.score)}%</span>
    <span class="consoleConfidenceHistory__rail">${reads.map((read) =>
      `<i data-at="${Math.round(((new Date(read.created_at).getTime() - first) / span) * 100)}"></i>`).join('')}</span>
  </div>`;
}

// Confidence is Brice's judgment about the race. Coverage is the distance he has
// established. They sit in one column and never on one axis: five of 13.1 miles
// is 38 per cent proven and says nothing about whether he believes in the day.
function confidenceHtml() {
  const mark = selectedRecord.primaryMark;
  if (!mark) return '';
  const read = standingConfidence(selectedRecord.athlete.id, mark.id);
  const proven = proofCoverage(mark);
  const ownedNow = mark.current_value != null ? Number(mark.current_value) : proven?.established || 0;
  const cover = proven && { ...proven, established: ownedNow, percent: Math.min(100, Math.round((ownedNow / proven.target) * 100)) };
  const provenance = ladderProvenance(mark);

  // A proposal is not a confidence. It is an argument waiting for Brice, so it
  // renders as the number it would write and a way in — never as the standing
  // figure, which is what accepting is for.
  const proposal = selectedRecord.confidenceProposal || null;
  const score = read ? read.score : (proposal ? proposal.score : null);
  const wantsReview = !read && proposal;

  return `<div class="consoleInstrument consoleInstrument--confidence">
    <button class="consoleInstrument__score" type="button" id="setConfidence">
      ${score === null || score === undefined
        // Missing confidence is not zero. Nothing has been said yet, and 0% would
        // be a statement Brice never made. A dash says that and stops there: the
        // reasons it is absent are real states, but they belong in the review, not
        // narrated at a coach who came here to read a number.
        ? '<b class="consoleInstrument__unset">\u2014</b>'
        : `<b>${escapeHtml(score)}<i>%</i></b>`}
      <span class="consoleInstrument__read">
        <span class="consoleInstrument__label">Goal confidence</span>
        ${wantsReview
          ? '<span class="consoleInstrument__note consoleInstrument__review">Review \u203a</span>'
          : read
          ? `<span class="consoleInstrument__note">Updated ${escapeHtml(formatDate(read.created_at))}</span>`
          : ''}
      </span>
    </button>
    ${confidenceHistoryHtml()}
    ${read?.next_evidence
      ? `<p class="consoleInstrument__next">Next thing that can change confidence<em>${escapeHtml(read.next_evidence)}</em></p>`
      : ''}
  </div>
  <div class="consoleInstrument consoleInstrument--coverage">
    <span class="consoleInstrument__label">Distance owned</span>
    ${mark.established_proof_state === 'unknown'
      // Disowned. A dash and a way in, because the rung being unevidenced is a fact
      // about the record rather than something to tell an athlete's coach twice.
      ? `<b class="consoleInstrument__unset">\u2014</b>
         <button class="consoleInstrument__act" type="button" id="reviewLadder">Review \u203a</button>`
      : cover && cover.established > 0
      // Legacy proof shows its distance like any other. Where it came from is true
      // and kept, and it is in the ladder where someone can act on it.
      ? `<b>${escapeHtml(cover.established.toFixed(1))}<i>mi</i></b>
         <span class="consoleCoverageRail" aria-hidden="true"><i data-at="${escapeHtml(cover.percent)}"></i></span>
         <span class="consoleInstrument__note">${escapeHtml(cover.established.toFixed(1))} of ${escapeHtml(cover.target)} mi</span>`
      : '<b class="consoleInstrument__unset">\u2014</b>'}
  </div>`;
}

const fullDate = (iso) => {
  const date = new Date(`${iso}T12:00:00`);
  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
};

function blockPickerHtml() {
  const blocks = (selectedRecord.availableBlocks || [])
    .slice().sort((a, b) => String(a.starts_on).localeCompare(String(b.starts_on)));
  if (!blocks.length) return `<div class="consoleBlockPicker consoleBlockPicker--empty">
    <span class="consoleBlockPicker__label">Programming block</span>
    <span>No block yet</span>
    <button id="newBlock" class="consoleBlockPicker__new" type="button">Start first block</button>
    <span class="consoleBlockPicker__note">Create the dated weeks, then author their sessions before inviting the athlete into the app.</span>
  </div>`;
  return `<div class="consoleBlockPicker">
    <label class="consoleBlockPicker__label" for="blockPicker">Programming block</label>
    <select id="blockPicker" class="consoleBlockPicker__select" aria-label="Choose a running block">
      ${blocks.map((block) => `<option value="${escapeHtml(block.id)}"
        ${block.id === selectedRecord.block?.id ? 'selected' : ''}>
        ${escapeHtml(block.name)} · ${block.status === 'scheduled' ? 'Starts ' : 'Current · '}${escapeHtml(formatDate(block.starts_on))}
      </option>`).join('')}
    </select>
    <button id="newBlock" class="consoleBlockPicker__new" type="button">Schedule next block</button>
    <span class="consoleBlockPicker__note">${selectedRecord.block?.status === 'scheduled'
      ? 'Published work opens to the athlete on the block start date, after the current block.'
      : 'The current athlete plan stays live until the scheduled handoff.'}</span>
  </div>`;
}

function heroHtml() {
  const athlete = selectedRecord.athlete;
  const mark = selectedRecord.primaryMark;
  const raceOn = selectedRecord.block?.race_on;
  const goal = (selectedRecord.block?.status === 'scheduled'
    ? [selectedRecord.block.race_name, raceOn ? fullDate(raceOn) : '']
    : [...new Set([athlete.goal_label, athlete.target_event].filter(Boolean).flatMap((text) => String(text).split(' · ')))]
      .concat(raceOn ? fullDate(raceOn) : []))
    .filter(Boolean).join(', ');

  return `<section class="consoleHero">
    <div class="consoleHero__identity">
      <div class="consoleHero__identityHead">
        ${faceHtml(roster.find((entry) => entry.id === athlete.id) || athlete)}
        <h1 class="consoleHero__name">${escapeHtml(coachRosterLabel(athlete, roster))}</h1>
        ${athleteMenuHtml()}
      </div>
      ${goal ? `<p class="consoleHero__goal">${escapeHtml(goal)}</p>` : ''}
      ${blockPickerHtml()}
      ${currentRungHtml()}
      ${mark?.evidence_surface_requirement === 'outdoor'
        // A condition on whether evidence counts, said in words beside the goal.
        // It is not a rung and never sits on top of a numeral.
        ? '<p class="consoleHero__condition">Proof \u00b7 outdoor only</p>' : ''}
    </div>
    <div class="consoleHero__instruments">${confidenceHtml()}</div>
  </section>`;
}

// Five bands, in order, and nothing before them. The composition is replaced as a
// whole rather than patched, because every previous pass moved a component and
// left the page shape that put the work below the fold.
function deskHtml() {
  return `<div class="withRail"><aside class="ccRail">
    <label class="ccRosterSearch"><span class="srOnly">Find an athlete</span><input id="athleteQuickFind" type="search" autocomplete="off" placeholder="Find one of ${coachedCount(roster)} athletes" value="${escapeHtml(rosterQuery)}" aria-controls="squadStrip"></label>
    <button class="ccRosterFold" id="rosterFold" type="button" aria-expanded="false" aria-controls="squadStrip">All athletes</button>
    <nav class="ccRoster" id="squadStrip" aria-label="Athletes"></nav>
    ${athleteCreationAllowed ? '<div class="ccRailUtilities"><button class="consoleAddAthlete" id="createAthlete" type="button">Add athlete</button></div>' : ''}
  </aside><div class="coachConsole" id="deskMain">
    ${onboardingNotice ? `<p class="consoleOnboardingNotice" role="status">${escapeHtml(onboardingNotice)}</p>` : ''}
    ${heroHtml()}
    ${renderDeliveryOverview(selectedRecord.deliveryOverview)}
    ${runwayHtml()}
    ${workbenchHtml()}
    ${renderCoachAthletePreview(selectedRecord)}
  </div></div>`;
}

// Proportions arrive as data attributes and are applied here. style-src is 'self'
// with no unsafe-inline, so a width or offset written into a style attribute is
// dropped by the browser: on the deployed page every confidence mark sat at the
// left edge and the coverage rail read empty at any percentage.
function paintRails() {
  app.querySelectorAll('.consoleCoverageRail i, .consoleConfidenceHistory__rail i').forEach((mark) => {
    const at = Number(mark.dataset.at);
    if (!Number.isFinite(at)) return;
    if (mark.parentElement.classList.contains('consoleCoverageRail')) mark.style.width = `${at}%`;
    else mark.style.left = `${at}%`;
  });
}

// The chosen week is brought into view inside its own scroller. scrollIntoView
// would also move the page vertically, which on a phone throws away the hero the
// coach just read.
function revealShownWeek() {
  const viewport = app.querySelector('.consoleRunwayViewport');
  const shown = viewport?.querySelector('.consoleWeek--shown');
  if (!viewport || !shown) return;
  const left = shown.offsetLeft;
  const right = left + shown.offsetWidth;
  if (left < viewport.scrollLeft) viewport.scrollLeft = left - 12;
  else if (right > viewport.scrollLeft + viewport.clientWidth) {
    viewport.scrollLeft = right - viewport.clientWidth + 12;
  }
}

let rosterTop = 0;
function paintSquad() {
  const list = document.getElementById('squadStrip');
  if (!list) return;
  list.innerHTML = rosterListHtml();
  paintFaces(app, new Map(roster.map((athlete) => [athlete.slug, athlete])));
  if (rosterQuery) filterRoster(list, rosterQuery);
  // The list keeps its place while the desk beside it changes.
  list.scrollTop = rosterTop;
  list.onscroll = () => { rosterTop = list.scrollTop; };
  list.onclick = (event) => {
    const row = event.target.closest('[data-select-athlete]');
    if (row) selectAthlete(row.dataset.selectAthlete);
  };
  const toggle = document.getElementById('orderToggle');
  if (toggle) toggle.textContent = attentionOrder ? 'Least sure first' : 'In your order';
  const publicationButton = document.getElementById('publicationQueueToggle');
  const total = roster.reduce((sum, athlete) => sum + (athlete.publicationQueue || []).length, 0);
  if (publicationButton) publicationButton.textContent = `Publish queue · ${total}${copyAuditWarning ? ' · Copy audit unavailable' : ''}`;
}

// Non-blocking and fail-visible. An unavailable copy audit may never take the
// whole desk down or silently imply that all athlete descriptions are current.
async function refreshCopyAlerts(review = null) {
  try {
    const data = review || await loadCoachCopyReview();
    const counts = new Map();
    for (const day of data.strength.filter(day => !String(day.emphasis || '').trim())) {
      const next = counts.get(day.athlete_id) || { strength: 0, running: 0 };
      next.strength += 1; counts.set(day.athlete_id, next);
    }
    for (const day of data.running) {
      const next = counts.get(day.athlete_id) || { strength: 0, running: 0 };
      next.running += 1; counts.set(day.athlete_id, next);
    }
    roster.forEach(athlete => {
      athlete.publicationQueue = (athlete.publicationQueue || []).filter(item => item.kind !== 'editorial');
      const count = counts.get(athlete.id);
      if (count) athlete.publicationQueue.push({ kind: 'editorial', state: 'draft',
        label: `Athlete descriptions · ${count.strength} strength / ${count.running} running need publishing` });
    });
    const selected = roster.find(athlete => athlete.id === selectedId);
    if (selectedRecord && selected) selectedRecord.publicationQueue = selected.publicationQueue;
    copyAuditWarning = '';
  } catch (error) {
    copyAuditWarning = error.message || 'The copy review could not be loaded.';
  }
  paintSquad();
}

function openPublicationQueue() {
  const content = document.getElementById('publicationQueueRows');
  const queue = roster.flatMap(athlete => (athlete.publicationQueue || []).map(item => ({ athlete, item })));
  queue.sort((a, b) => (a.item.state === 'blocked' ? -1 : 0) - (b.item.state === 'blocked' ? -1 : 0)
    || (a.athlete.display_name || '').localeCompare(b.athlete.display_name || ''));
  content.innerHTML = (copyAuditWarning ? `<p class="status-message error">ATHLETE COPY AUDIT UNAVAILABLE · ${escapeHtml(copyAuditWarning)}</p>` : '') + (queue.length
    ? queue.map(({ athlete, item }) => `<button class="control-item" type="button" data-publish-athlete="${escapeHtml(athlete.id)}">
        <strong>${escapeHtml(athlete.display_name || athlete.first_name)}</strong>
        <span>${escapeHtml(item.label)} · ${escapeHtml(item.state)}</span></button>`).join('')
    : '<p class="dialog-note">No detected publication items. Check the athlete-side receipt before declaring the roster verified.</p>');
  const activation = document.getElementById('activateGlutePriority');
  if (activation) activation.hidden = !queue.some(row => row.item.label.includes('Glute Priority'));
  content.querySelectorAll('[data-publish-athlete]').forEach(button => button.addEventListener('click', () => {
    publicationQueueDialog.close();
    selectAthlete(button.dataset.publishAthlete);
  }));
  publicationQueueDialog.showModal();
}

document.getElementById('publicationQueueToggle')?.addEventListener('click', openPublicationQueue);
document.getElementById('activateGlutePriority')?.addEventListener('click', async () => {
  const button = document.getElementById('activateGlutePriority');
  const status = document.getElementById('gluteActivationStatus');
  button.disabled = true;
  status.textContent = 'Verifying five coach strength feeds.';
  try {
    const receipt = await activatePublishedGlutePriority();
    status.textContent = receipt.alreadyActive
      ? 'Group already active. Native device verification remains separate.'
      : 'Five athletes active; coach feed verified. Native device verification remains pending.';
    const access = await getAccessContext();
    roster = await loadCoachRoster(access.coachMemberships);
    paintSquad();
  } catch (error) {
    status.textContent = 'Activation stopped: ' + error.message;
  } finally { button.disabled = false; }
});

function editorialLabelFor(athleteId) {
  const athlete = roster.find(row => row.id === athleteId);
  return athlete?.display_name || athlete?.first_name || 'Assigned athlete';
}

function renderEditorialReview() {
  if (!editorialReview) return;
  const { strength, running } = editorialReview;
  document.getElementById('editorialSummary').textContent =
    `${strength.length} future strength sessions · ${running.length} future running sessions missing authored intent.`;

  const strengthGroups = new Map();
  for (const day of strength) {
    const key = 'strength:' + day.title;
    if (!strengthGroups.has(key)) strengthGroups.set(key, []);
    strengthGroups.get(key).push(day);
  }
  document.getElementById('editorialStrengthRows').innerHTML = [...strengthGroups].map(([key, rows]) => {
    const first = rows[0];
    const names = (first.exercises || []).slice(0, 9).map(ex => ex.name).filter(Boolean);
    const suggestion = editorialOverrides[key] ?? first.emphasis ?? STRENGTH_EMPHASIS[first.title] ?? '';
    return `<div class="coach-editorial-row">
      <p class="eyebrow">ATHLETE VISIBLE · ${rows.length} sessions</p>
      <label class="field-label">${escapeHtml(first.title)}
        <input class="field-input" data-editorial-key="${escapeHtml(key)}" value="${escapeHtml(suggestion)}" maxlength="120">
      </label>
      <p class="dialog-note">Exercises checked: ${escapeHtml(names.join(' · '))}</p>
      <p class="dialog-note">First: ${escapeHtml(first.scheduled_on)} · ${escapeHtml(editorialLabelFor(first.athlete_id))}</p>
    </div>`;
  }).join('') || '<p class="dialog-note">No strength days in this review window.</p>';

  const runGroups = new Map();
  for (const day of running) {
    const key = 'run:' + day.athlete_id + ':' + day.title;
    if (!runGroups.has(key)) runGroups.set(key, []);
    runGroups.get(key).push(day);
  }
  document.getElementById('editorialRunRows').innerHTML = [...runGroups].map(([key, rows]) => {
    const first = rows[0];
    const suggestion = editorialOverrides[key] ?? suggestRunIntent(first.title);
    return `<div class="coach-editorial-row">
      <p class="eyebrow">ATHLETE VISIBLE · ${rows.length} sessions · ${escapeHtml(editorialLabelFor(first.athlete_id))}</p>
      <label class="field-label">${escapeHtml(first.title)}
        <input class="field-input" data-editorial-key="${escapeHtml(key)}" value="${escapeHtml(suggestion)}" maxlength="180">
      </label>
      <p class="dialog-note">Structured prescription remains: ${escapeHtml((first.details || first.title).slice(0,240))}</p>
    </div>`;
  }).join('') || '<p class="dialog-note">All future published running sessions have authored intent.</p>';

  const firstStrength = strength[0], firstRun = running[0];
  document.getElementById('editorialWeekPreview').innerHTML =
    '<p class="eyebrow">WEEK · athlete-visible preview</p>' +
    (firstStrength ? `<p><strong>${escapeHtml(firstStrength.scheduled_on)} · ${escapeHtml(firstStrength.title)}</strong><br>${escapeHtml(editorialOverrides['strength:' + firstStrength.title] ?? firstStrength.emphasis ?? STRENGTH_EMPHASIS[firstStrength.title] ?? '')}</p>` : '') +
    (firstRun ? `<p><strong>${escapeHtml(firstRun.scheduled_on)} · ${escapeHtml(firstRun.title)}</strong><br>${escapeHtml(editorialOverrides['run:' + firstRun.athlete_id + ':' + firstRun.title] ?? suggestRunIntent(firstRun.title))}</p>` : '');

  editorialDialog.querySelectorAll('[data-editorial-key]').forEach(input => {
    input.addEventListener('input', () => {
      editorialOverrides[input.dataset.editorialKey] = input.value;
      const error = validateAthleteCopy(input.value, input.dataset.editorialKey.startsWith('strength:') ? 120 : 180);
      input.setAttribute('aria-invalid', error ? 'true' : 'false');
    });
  });
  document.getElementById('publishEditorial').disabled = !(strength.length || running.length);
}

document.getElementById('reviewAthleteCopy')?.addEventListener('click', async () => {
  publicationQueueDialog.close();
  editorialDialog.showModal();
  const status = document.getElementById('editorialStatus');
  status.textContent = 'Reading authenticated coach copy preview.';
  document.getElementById('publishEditorial').disabled = true;
  try {
    editorialReview = await loadCoachCopyReview();
    editorialOverrides = {};
    renderEditorialReview();
    status.textContent = 'Preview ready. Review each title against its exercises and structured work before publishing.';
  } catch (error) {
    status.textContent = 'Preview unavailable: ' + error.message;
  }
});

document.getElementById('publishEditorial')?.addEventListener('click', async () => {
  const button = document.getElementById('publishEditorial');
  const status = document.getElementById('editorialStatus');
  if (!editorialReview) return;
  let proposal;
  try {
    proposal = buildEditorialProposal(editorialReview, editorialOverrides);
  } catch (error) {
    status.textContent = 'Validation stopped: ' + error.message;
    return;
  }
  button.disabled = true;
  status.textContent = 'Publishing descriptions; original doses, dates and notes are unchanged.';
  try {
    const receipt = await publishCoachEditorialCopy(proposal.strength, proposal.running);
    const after = await loadCoachCopyReview();
    const actual = new Map(after.strength.map(day => [day.day_id, day.emphasis]));
    const strengthVerified = proposal.strength.every(day => actual.get(day.day_id) === day.emphasis);
    const remainingRunning = new Set(after.running.map(day => day.session_id));
    const runsVerified = proposal.running.every(day => !remainingRunning.has(day.session_id));
    if (!strengthVerified || !runsVerified) throw new Error('One or more athlete-facing descriptions failed server readback.');
    editorialReview = after;
    editorialOverrides = {};
    renderEditorialReview();
    await refreshCopyAlerts(after);
    status.textContent = `Published and server-verified: ${receipt.strength_updated} strength, ${receipt.running_updated} running · ${receipt.already_matching} already matching. Native 44.5 device receipt pending.`;
  } catch (error) {
    status.textContent = 'Publication stopped or verification pending: ' + error.message;
  } finally {
    button.disabled = false;
  }
});

function bindDesk() {
  paintSquad();
  bindCreateAthleteButton();
  // On a phone the list folds behind one button, so the open athlete's work is the
  // page and forty-nine names are not. Finding someone unfolds it.
  const rail = document.querySelector('.withRail > .ccRail');
  const unfold = (open) => {
    rail?.classList.toggle('unfolded', open);
    document.getElementById('rosterFold')?.setAttribute('aria-expanded', String(open));
  };
  document.getElementById('rosterFold')?.addEventListener('click', () => unfold(!rail.classList.contains('unfolded')));
  document.getElementById('athleteQuickFind')?.addEventListener('focus', () => unfold(true));
  document.getElementById('athleteQuickFind')?.addEventListener('input', (event) => {
    rosterQuery = event.target.value;
    filterRoster(document.getElementById('squadStrip'), rosterQuery);
  });
  paintRails();
  revealShownWeek();
  app.querySelectorAll('[data-week]').forEach((button) => button.addEventListener('click', () => {
    shownWeekId = button.dataset.week; shownSessionId = null;
    app.innerHTML = deskHtml(); bindDesk();
  }));
  app.querySelectorAll('[data-session]').forEach((button) => button.addEventListener('click', () => {
    shownSessionId = button.dataset.session; shownCompletionId = null;
    app.innerHTML = deskHtml(); bindDesk();
  }));
  app.querySelectorAll('[data-completion]').forEach((button) => button.addEventListener('click', () => {
    shownCompletionId = button.dataset.completion; app.innerHTML = deskHtml(); bindDesk();
  }));
  app.querySelectorAll('[data-week-step]').forEach((button) => button.addEventListener('click', () => {
    const weeks = (selectedRecord.weeks || []).slice().sort((a, b) => a.week_number - b.week_number);
    const current = weeks.findIndex((entry) => entry.id === (shownWeekId || selectedRecord.currentWeek?.id));
    const next = weeks[current + Number(button.dataset.weekStep)];
    if (next) { shownWeekId = next.id; app.innerHTML = deskHtml(); bindDesk(); }
  }));
  app.querySelectorAll('[data-task-action]').forEach((button) => button.addEventListener('click', () => openDecision(button.dataset.taskAction)));
  app.querySelectorAll('[data-write]').forEach((button) => button.addEventListener('click', () => {
    if (button.dataset.write === 'decision') openDecision(null);
    else openCoaching(button.dataset.write, button.dataset.subject);
  }));
  bindAccountSecurity();
  // Ordering is a mode, never a permanent rearrangement of the roster, so the
  // control sits with the account tools rather than inside the tab row.
  document.getElementById('orderToggle')?.addEventListener('click', () => {
    attentionOrder = !attentionOrder;
    paintSquad();
  });
  // A proposal waiting to be answered is what the instrument opens; the manual form
  // is only for when there is nothing proposed.
  document.getElementById('setConfidence')?.addEventListener('click', () =>
    (selectedRecord.confidenceProposal ? openProposal() : openConfidence()));
  document.getElementById('openLadder')?.addEventListener('click', openLadder);
  document.getElementById('reviewLadder')?.addEventListener('click', openLadder);
  document.getElementById('newSession')?.addEventListener('click', () => openSession(null));
  document.getElementById('newBlock')?.addEventListener('click', openBlockDialog);
  document.getElementById('blockPicker')?.addEventListener('change', (event) => {
    const next = event.target.value;
    selectAthlete(selectedId, next === selectedRecord.availableBlocks.find(block => block.status === 'active')?.id
      ? null : next);
  });
  document.getElementById('inviteAthlete')?.addEventListener('click', () => {
    inviteForm.reset();
    document.getElementById('inviteContext').textContent = 'Invite ' + (selectedRecord.athlete.display_name || selectedRecord.athlete.first_name);
    document.getElementById('inviteStatus').textContent = '';
    inviteDialog.showModal();
  });
  
  // Console actions using data-console-action
  app.querySelectorAll('[data-console-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.dataset.consoleAction;
      if (action === 'file-run') openFile('');
      else if (action === 'file-strength') openStrengthFile();
      else if (action === 'correct-entry' && button.dataset.completionId) openFile('', button.dataset.completionId);
      else if (action === 'judge' && button.dataset.completionId) openJudge(button.dataset.completionId);
      else if (action === 'source-image' && button.dataset.completionId) {
        // Find the evidence details for this specific completion
        const evidenceDetails = document.querySelector(`.ev-source[data-completion-id="${button.dataset.completionId}"]`);
        if (evidenceDetails) evidenceDetails.open = !evidenceDetails.open;
      }
    });
  });
  
  // Revise and file from the session itself, so the coach never re-finds it.
  app.querySelectorAll('[data-revise]').forEach((button) =>
    button.addEventListener('click', () => openSession(button.dataset.revise)));
  app.querySelectorAll('[data-reschedule]').forEach((button) =>
    button.addEventListener('click', () => openReschedule(button.dataset.reschedule)));
  app.querySelectorAll('[data-file]').forEach((button) =>
    button.addEventListener('click', () => openFile(button.dataset.file)));
  app.querySelectorAll('[data-correct]').forEach((button) =>
    button.addEventListener('click', () => openFile('', button.dataset.correct)));
  app.querySelectorAll('[data-review-next]').forEach((button) =>
    button.addEventListener('click', () => openReviewNext(button.dataset.reviewNext)));
  document.getElementById('addPrivateNote')?.addEventListener('click', () => { noteForm.reset(); document.getElementById('noteStatus').textContent = ''; noteDialog.showModal(); });
  document.getElementById('shareExcerpt')?.addEventListener('click', openShare);
}

async function selectAthlete(athleteId, blockId = null) {
  selectedId = athleteId;
  selectedBlockId = blockId;
  shownWeekId = null;
  app.innerHTML = '<div class="loading" aria-label="Loading athlete"></div>';
  selectedRecord = await loadAthleteRecord(athleteId, { coach: true, blockId: selectedBlockId });
  const rosterEntry = roster.find((entry) => entry.id === athleteId);
  selectedRecord.attention = rosterEntry?.attention || await loadAttentionFor(athleteId);
  selectedRecord.deliveryOverview = rosterEntry?.deliveryOverview || null;
  selectedRecord.fallbackProgram = await loadStrengthFallback(selectedRecord.athlete).catch(() => null);
  app.innerHTML = deskHtml(); bindDesk();
  history.replaceState(null, '', `/coach/?athlete=${encodeURIComponent(selectedRecord.athlete.slug)}`);
}

function liveSessionsForReview(completion) {
  const filedOn = String(completion?.filed_at || '').slice(0, 10);
  const sourceSession = (selectedRecord.sessions || []).find((item) => item.id === completion?.planned_session_id);
  const after = sourceSession?.scheduled_on || filedOn;
  const live = (selectedRecord.sessions || [])
    .filter((session) => session.currentVersion && session.state !== 'cancelled' && !session.withdrawn_at)
    .sort((a, b) => String(a.scheduled_on || '').localeCompare(String(b.scheduled_on || '')) || a.position - b.position);
  const future = live.filter((session) => !after || !session.scheduled_on || session.scheduled_on > after);
  return future.length ? future : live;
}

function toggleReviewNextDelivery() {
  const external = reviewNextForm.elements.deliveryState.value === 'delivered_externally';
  reviewNextForm.querySelector('[data-review-external]').hidden = !external;
  reviewNextForm.elements.directionDeliveredWording.required = external;
  reviewNextForm.elements.readDeliveredWording.required = external && !reviewNextExistingReadId;
}

function openReviewNext(completionId) {
  reviewNextForm.reset();
  reviewNextCompletionId = completionId;
  const completion = (selectedRecord.completions || []).find((item) => item.id === completionId);
  if (!completion) return;
  const chain = reviewChainFor(selectedRecord, completionId);
  reviewNextExistingReadId = chain.read?.id || null;

  const evidenceIds = chain.read?.completionIds?.length ? chain.read.completionIds : [completionId];
  reviewNextForm.elements.completionIds.innerHTML = (selectedRecord.completions || []).map((item) => {
    const session = (selectedRecord.sessions || []).find((candidate) => candidate.id === item.planned_session_id);
    const filedVersion = filingVersionContext(session, item).filed;
    const selected = evidenceIds.includes(item.id) ? ' selected' : '';
    return `<option value="${escapeHtml(item.id)}"${selected}>${escapeHtml(formatDate(item.filed_at))} · ${escapeHtml(filedVersion?.title || session?.currentVersion?.title || item.status)}</option>`;
  }).join('');

  const nextSessions = liveSessionsForReview(completion);
  reviewNextForm.elements.plannedSessionId.innerHTML = nextSessions.map((session) =>
    `<option value="${escapeHtml(session.id)}">${escapeHtml(session.day_label)} · ${escapeHtml(formatDate(session.scheduled_on))} · ${escapeHtml(session.currentVersion?.title || 'Session')}</option>`
  ).join('') || '<option value="" disabled>No live session available</option>';

  const readText = chain.read ? athleteWording(chain.read) : '';
  reviewNextForm.elements.readAthleteText.value = readText;
  reviewNextForm.elements.questionAnswered.value = chain.read?.question_answered || '';
  reviewNextForm.elements.readAthleteText.readOnly = Boolean(chain.read);
  reviewNextForm.elements.questionAnswered.readOnly = Boolean(chain.read);
  reviewNextForm.elements.completionIds.disabled = Boolean(chain.read);
  reviewNextForm.elements.deliveryState.value = chain.read?.delivery_state === 'delivered_externally'
    ? 'delivered_externally' : 'published';
  reviewNextForm.elements.readDeliveredWording.value = chain.read?.delivered_wording || '';
  reviewNextForm.elements.readDeliveredWording.readOnly = Boolean(chain.read);

  const session = (selectedRecord.sessions || []).find((item) => item.id === completion.planned_session_id);
  const filedVersion = filingVersionContext(session, completion).filed;
  document.getElementById('reviewNextContext').textContent =
    `${selectedRecord.athlete.first_name || selectedRecord.athlete.display_name} · ${filedVersion?.title || session?.currentVersion?.title || 'filed evidence'}`;
  document.getElementById('reviewNextStatus').textContent = '';
  toggleReviewNextDelivery();
  reviewNextDialog.showModal();
}

function openDecision(actionId) {
  decisionForm.reset(); document.getElementById('decisionStatus').textContent = '';
  const action = selectedRecord.taskActions.find((item) => item.id === actionId);
  decisionForm.elements.actionId.value = action?.id || '';
  decisionForm.elements.athleteText.value = action?.athlete_text || '';
  decisionForm.elements.rationale.value = action?.rationale || '';
  document.getElementById('decisionDialogTitle').textContent = action?.label || 'Write a different Decision';
  decisionDialog.showModal();
}

function openCoaching(objectType = 'direction', subjectId = '') {
  coachingForm.reset();
  const wanted = objectType === 'read' ? 'read' : 'direction';
  [...coachingForm.elements.objectType].forEach((radio) => { radio.checked = radio.value === wanted; });
  coachingForm.elements.plannedSessionId.innerHTML = selectedRecord.sessions.map((session) => `<option value="${session.id}">${escapeHtml(session.day_label)} · ${escapeHtml(session.currentVersion?.title || 'Session')}</option>`).join('');
  coachingForm.elements.completionIds.innerHTML = selectedRecord.completions.map((completion) => {
    const session = selectedRecord.sessions.find((item) => item.id === completion.planned_session_id);
    const filedVersion = filingVersionContext(session, completion).filed;
    const distance = completion.actual_distance ? ` · ${completion.actual_distance} ${completion.distance_unit || ''}` : '';
    return `<option value="${completion.id}">${escapeHtml(formatDate(completion.filed_at))} · ${escapeHtml(filedVersion?.title || session?.currentVersion?.title || completion.status)}${escapeHtml(distance)}</option>`;
  }).join('') || '<option value="" disabled>Nothing logged yet</option>';
  // Preselect what the situation pointed at, so the coach is not re-finding it.
  if (subjectId) {
    if (objectType === 'read') {
      [...coachingForm.elements.completionIds.options].forEach((option) => { option.selected = option.value === subjectId; });
    } else if ([...coachingForm.elements.plannedSessionId.options].some((option) => option.value === subjectId)) {
      coachingForm.elements.plannedSessionId.value = subjectId;
    }
  }
  // The dialog names the session it is for, so nothing has to be re-found.
  const session = selectedRecord.sessions.find((entry) => entry.id === subjectId);
  const version = session?.currentVersion;
  document.getElementById('coachingContext').textContent = session
    ? `${session.day_label} · ${version?.title || 'Session'}${version?.prescribed_distance ? ` · ${Number(version.prescribed_distance)} ${version.distance_unit || ''}` : ''}`
    : `${selectedRecord.athlete.first_name} · ${wanted === 'read' ? 'after the run' : 'before the run'}`;
  if (version?.intent) coachingForm.elements.athleteText.value = version.intent;
  document.getElementById('coachingStatus').textContent = '';
  toggleCoachingFields(); coachingDialog.showModal();
}

function toggleCoachingFields() {
  const read = [...coachingForm.elements.objectType].find((radio) => radio.checked)?.value === 'read';
  const external = coachingForm.elements.deliveryState.value === 'delivered_externally';
  coachingForm.querySelectorAll('[data-direction-only]').forEach((node) => { node.hidden = read; });
  coachingForm.querySelectorAll('[data-read-only]').forEach((node) => { node.hidden = !read; });
  coachingForm.querySelectorAll('[data-external-only]').forEach((node) => { node.hidden = !external; });
  coachingForm.elements.deliveredWording.required = external;
}

function openShare() {
  shareForm.reset();
  shareForm.elements.headline.value = `${selectedRecord.athlete.first_name}’s work, chosen week by week.`;
  shareForm.elements.summary.value = selectedRecord.decisions[0]?.athlete_text || '';
  const now = new Date(); now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  shareForm.elements.consentRecordedAt.value = now.toISOString().slice(0, 16);
  document.getElementById('shareStatus').textContent = '';
  shareDialog.showModal();
}

// mm:ss or h:mm:ss. A coach reads a watch, not a seconds counter.
function toSeconds(text) {
  const parts = String(text || '').trim().split(':').map(Number);
  if (!parts.length || parts.some((part) => Number.isNaN(part))) return null;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

// ── THE ANATOMY EDITOR ──────────────────────────────────────────────────────
//
// `planned_session_components` is the prescription. Until now nothing in this
// repository could write it from a form, which is why a block arrived as a
// hundred and fifty hand-written INSERTs and why authoring happened four times a
// year. This is the form.
//
// Two rules govern it.
//
// A piece is measured by distance OR duration, never neither — the database says
// so and the form should say so first, in words, rather than letting a coach
// find out by having a save rejected.
//
// And an editor that is opened and not touched sends NOTHING. `revise_session`
// reads a null component list as "I did not touch the structure" and carries the
// previous version's anatomy forward, provenance and all. That is not the same
// as restating what was on screen: what is on screen is what this form knows how
// to say, and the row knows more than the form does.

const PART_ROLES = [['work', 'Work'], ['warm_up', 'Warm up'], ['recovery', 'Recovery'], ['cool_down', 'Cool down']];
const RECOVERY_KINDS = [['', 'none'], ['float', 'float'], ['easy', 'easy'], ['jog', 'jog'], ['standing', 'standing'], ['equal', 'equal']];
let partsOpenedAs = '';

const clockText = (seconds) => seconds == null || seconds === ''
  ? '' : `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;

// Pace seconds are canonical seconds per mile in Postgres. The editor renders
// and accepts the athlete/session denominator without changing that storage
// contract (for example Simon's 370 sec/mi renders as 3:50/km).
const canonicalPaceSecondsToDisplay = (seconds, unit) => seconds == null ? null
  : Math.round(unit === 'km' ? Number(seconds) / 1.609344 : Number(seconds));
const displayPaceSecondsToCanonical = (seconds, unit) => seconds == null ? null
  : Math.round(unit === 'km' ? Number(seconds) * 1.609344 : Number(seconds));
let renderedPaceUnit = 'mi';

function partRowHtml(part = {}) {
  const shape = part.shape || 'continuous';
  const options = (list, chosen) => list
    .map(([value, label]) => `<option value="${value}"${String(chosen || '') === value ? ' selected' : ''}>${label}</option>`).join('');
  const field = (label, name, value, extra = '') =>
    `<label>${label}<input name="${name}" value="${value == null ? '' : value}" ${extra}></label>`;
  return `<div class="part" data-part>
    <select name="role">${options(PART_ROLES, part.role || 'work')}</select>
    <select name="shape">
      <option value="continuous"${shape === 'continuous' ? ' selected' : ''}>continuous</option>
      <option value="repetitions"${shape === 'repetitions' ? ' selected' : ''}>repetitions</option>
    </select>
    <div class="part-fields">
      ${shape === 'repetitions' ? field('Reps', 'repeatCount', part.repeat_count, 'type="number" min="1"') : ''}
      ${field('Distance', 'distance', part.distance == null ? '' : Number(part.distance), 'type="number" step="0.01" min="0"')}
      <label>Unit<select name="partDistanceUnit">${options([['mi', 'mi'], ['km', 'km']], part.distance_unit || 'mi')}</select></label>
      ${field('Minutes', 'durationMinutes', part.duration_seconds == null ? '' : Number((part.duration_seconds / 60).toFixed(2)), 'type="number" step="0.01" min="0"')}
      ${field('Band fast', 'paceLow', clockText(canonicalPaceSecondsToDisplay(part.pace_low_seconds, renderedPaceUnit)), 'placeholder="6:30"')}
      ${field('Band slow', 'paceHigh', clockText(canonicalPaceSecondsToDisplay(part.pace_high_seconds, renderedPaceUnit)), 'placeholder="6:45"')}
      ${shape === 'repetitions' ? field('Recovery', 'recovery', clockText(part.recovery_seconds), 'placeholder="3:00"') : ''}
      ${shape === 'repetitions' ? `<label>Kind<select name="recoveryKind">${options(RECOVERY_KINDS, part.recovery_kind)}</select></label>` : ''}
      ${shape === 'repetitions' ? field('Floor', 'repeatMinimum', part.repeat_minimum, 'type="number" min="1"') : ''}
      ${shape === 'repetitions' ? field('Ceiling', 'repeatCeiling', part.repeat_ceiling, 'type="number" min="1"') : ''}
    </div>
    <button class="part-drop" type="button" data-drop-part aria-label="Remove this piece">&times;</button>
  </div>`;
}

// Provenance the form cannot show travels invisibly, per row, so a coach editing
// the reps on a session does not silently reclassify an inherited RPE.
const CARRIED = ['rpe_source', 'rpe_default_version', 'rpe_low', 'rpe_high', 'repeat_target', 'repeat_progression', 'distance_unit'];
let carriedParts = [];

function paintParts(parts) {
  renderedPaceUnit = sessionForm.elements.distanceUnit.value === 'km' ? 'km' : 'mi';
  carriedParts = parts.map((part) => {
    const kept = {};
    CARRIED.forEach((key) => { if (part[key] != null) kept[key] = part[key]; });
    return kept;
  });
  const rows = document.getElementById('partsRows');
  rows.innerHTML = parts.length
    ? parts.map((part) => partRowHtml(part)).join('')
    : '<p class="parts-empty">No typed anatomy. Add a piece, or leave it empty and the session says only what its title says.</p>';
  partsOpenedAs = readParts({ raw: true });
  markPartsState();
}

function markPartsState() {
  const note = document.getElementById('partsNote');
  const changed = readParts({ raw: true }) !== partsOpenedAs;
  note.textContent = changed ? 'Edited — this rewrites the anatomy.' : 'Untouched — the previous anatomy is carried forward.';
  note.className = changed ? 'parts-note changed' : 'parts-note';
}

// Reads the rows into the wire shape. Pace goes out in seconds: the text columns
// are derived server-side so one fact keeps one source.
function readParts({ raw = false } = {}) {
  const rows = [...document.querySelectorAll('#partsRows [data-part]')];
  const parts = rows.map((row, index) => {
    const at = (name) => row.querySelector(`[name="${name}"]`)?.value.trim() || '';
    const number = (name) => at(name) === '' ? null : Number(at(name));
    const shape = at('shape');
    const minutes = number('durationMinutes');
    const carried = carriedParts[index] || {};
    const part = {
      role: at('role'),
      shape,
      repeatCount: shape === 'repetitions' ? number('repeatCount') : null,
      distance: number('distance'),
      distanceUnit: number('distance') == null ? null : (at('partDistanceUnit') || carried.distance_unit || 'mi'),
      durationSeconds: minutes == null ? null : Math.round(minutes * 60),
      recoverySeconds: shape === 'repetitions' && at('recovery') ? toSeconds(at('recovery')) : null,
      recoveryKind: shape === 'repetitions' ? (at('recoveryKind') || null) : null,
      paceLowSeconds: at('paceLow') ? displayPaceSecondsToCanonical(toSeconds(at('paceLow')), renderedPaceUnit) : null,
      paceHighSeconds: at('paceHigh') ? displayPaceSecondsToCanonical(toSeconds(at('paceHigh')), renderedPaceUnit) : null,
      rpeLow: carried.rpe_low ?? null,
      rpeHigh: carried.rpe_high ?? null,
      rpeSource: carried.rpe_source ?? null,
      rpeDefaultVersion: carried.rpe_default_version ?? null,
      repeatMinimum: shape === 'repetitions' ? number('repeatMinimum') : null,
      repeatTarget: shape === 'repetitions' ? (number('repeatCount') ?? carried.repeat_target ?? null) : null,
      repeatProgression: shape === 'repetitions' ? (carried.repeat_progression ?? null) : null,
      repeatCeiling: shape === 'repetitions' ? number('repeatCeiling') : null
    };
    Object.keys(part).forEach((key) => { if (part[key] === null) delete part[key]; });
    return part;
  });
  return raw ? JSON.stringify(parts) : parts;
}

// Said here, in the coach's words, rather than surfaced as a rejected save.
function partsComplaint(parts) {
  for (const [index, part] of parts.entries()) {
    const where = `Piece ${index + 1}`;
    if (part.distance == null && part.durationSeconds == null) return `${where} is not measured. Give it a distance or a number of minutes.`;
    if (part.shape === 'repetitions' && !part.repeatCount) return `${where} repeats, so it needs a number of reps.`;
    if (part.recoverySeconds != null && !part.recoveryKind) return `${where} has a recovery with no name. Say what it is: float, easy, jog or standing.`;
    if (part.paceLowSeconds != null && part.paceHighSeconds != null && part.paceLowSeconds > part.paceHighSeconds) {
      return `${where} has its band backwards. The fast end goes first.`;
    }
  }
  return null;
}

document.getElementById('addPart').addEventListener('click', () => {
  const rows = document.getElementById('partsRows');
  if (rows.querySelector('.parts-empty')) rows.innerHTML = '';
  carriedParts.push({});
  rows.insertAdjacentHTML('beforeend', partRowHtml({ role: 'work', shape: 'continuous' }));
  markPartsState();
});

document.getElementById('sessionParts').addEventListener('click', (event) => {
  const drop = event.target.closest('[data-drop-part]');
  if (!drop) return;
  const row = drop.closest('[data-part]');
  const index = [...row.parentElement.children].indexOf(row);
  carriedParts.splice(index, 1);
  row.remove();
  if (!document.querySelectorAll('#partsRows [data-part]').length) {
    document.getElementById('partsRows').innerHTML = '<p class="parts-empty">No typed anatomy. Add a piece, or leave it empty and the session says only what its title says.</p>';
  }
  markPartsState();
});

// Changing the shape changes which fields exist, so the row is redrawn. What the
// coach already typed is read back out of it first.
document.getElementById('sessionParts').addEventListener('change', (event) => {
  if (event.target.name === 'shape') {
    const row = event.target.closest('[data-part]');
    const index = [...row.parentElement.children].indexOf(row);
    const current = readParts()[index] || {};
    row.outerHTML = partRowHtml({
      role: current.role, shape: event.target.value, repeat_count: current.repeatCount,
      distance: current.distance, distance_unit: current.distanceUnit, duration_seconds: current.durationSeconds,
      pace_low_seconds: current.paceLowSeconds, pace_high_seconds: current.paceHighSeconds,
      recovery_seconds: current.recoverySeconds, recovery_kind: current.recoveryKind,
      repeat_minimum: current.repeatMinimum, repeat_ceiling: current.repeatCeiling
    });
  }
  markPartsState();
});
document.getElementById('sessionParts').addEventListener('input', markPartsState);
sessionForm.elements.distanceUnit.addEventListener('change', () => {
  const next = sessionForm.elements.distanceUnit.value === 'km' ? 'km' : 'mi';
  if (next === renderedPaceUnit) return;
  document.querySelectorAll('#partsRows [data-part]').forEach((row) => {
    ['paceLow', 'paceHigh'].forEach((name) => {
      const input = row.querySelector(`[name="${name}"]`);
      if (!input?.value.trim()) return;
      const canonical = displayPaceSecondsToCanonical(toSeconds(input.value), renderedPaceUnit);
      input.value = clockText(canonicalPaceSecondsToDisplay(canonical, next));
    });
  });
  renderedPaceUnit = next;
  markPartsState();
});

function openBlockDialog() {
  blockForm.reset();
  const isFirstBlock = !(selectedRecord.availableBlocks || []).length;
  const active = (selectedRecord.availableBlocks || []).find(block => block.status === 'active');
  const scheduled = (selectedRecord.availableBlocks || []).find(block => block.status === 'scheduled');
  const status = document.getElementById('blockStatus');
  status.textContent = scheduled
    ? 'A next block is already scheduled. Choose it from Programming to author its weeks.'
    : '';
  blockForm.querySelector('button[type="submit"]').disabled = Boolean(scheduled);
  const info = document.getElementById('blockExisting');
  info.textContent = active
    ? `Current: ${active.name}. It ends ${formatDate(active.ends_on)} and remains the athlete's plan until handoff.`
    : isFirstBlock ? 'The first block can start this week. Its sessions must still be authored.'
      : 'This will be the athlete’s next dated training block.';
  document.getElementById('blockDialogHeading').textContent = isFirstBlock ? 'Start the first running block' : 'Schedule a running block';
  document.getElementById('blockHandoffNote').textContent = isFirstBlock
    ? 'This creates a private week-by-week calendar, not a published training plan. Author and check the workouts before athlete delivery.'
    : 'A future block will not replace today’s plan. Author and publish the work in every week; the handoff is dated and automatic.';
  if (isFirstBlock) {
    blockForm.elements.startsOn.value = newYorkWeekMonday();
  }
  if (active?.ends_on) {
    const day = new Date(active.ends_on + 'T12:00:00Z');
    day.setUTCDate(day.getUTCDate() + 1);
    while (day.getUTCDay() !== 1) day.setUTCDate(day.getUTCDate() + 1);
    blockForm.elements.startsOn.value = day.toISOString().slice(0, 10);
  }
  blockDialog.showModal();
}

blockForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = document.getElementById('blockStatus');
  const button = blockForm.querySelector('button[type="submit"]');
  const f = blockForm.elements;
  button.disabled = true;
  status.textContent = 'Scheduling the block and checking all generated weeks…';
  try {
    const startsOn = f.startsOn.value;
    const weekday = new Date(startsOn + 'T12:00:00Z').getUTCDay() || 7;
    const payload = {
      athleteId: selectedId,
      name: f.name.value.trim(),
      purpose: f.purpose.value,
      totalWeeks: Number(f.totalWeeks.value),
      startsOn,
      raceOn: f.raceOn.value || null,
      raceName: f.raceName.value,
      racePlace: f.racePlace.value,
      goalStatement: f.goalStatement.value,
      weekStartsOn: weekday
    };
    const result = !(selectedRecord.availableBlocks || []).length
      ? await authorInitialTrainingBlock(payload)
      : await scheduleTrainingBlock(payload);
    blockDialog.close();
    await selectAthlete(selectedId, result.id);
  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

function openSession(plannedSessionId = null) {
  sessionForm.elements.dayLabel.querySelectorAll('option[data-existing-day]').forEach(option => option.remove());
  sessionForm.reset();
  revisingSessionId = plannedSessionId;
  const weeks = selectedRecord.weeks.slice().sort((a, b) => a.week_number - b.week_number);
  sessionForm.elements.scheduledOn.required = !plannedSessionId;
  sessionForm.elements.weekId.innerHTML = weeks
    .map((week) => `<option value="${week.id}">Week ${week.week_number}${week.starts_on ? ` · ${escapeHtml(formatDate(week.starts_on))}` : ''}</option>`)
    .join('');

  const session = plannedSessionId ? selectedRecord.sessions.find((entry) => entry.id === plannedSessionId) : null;
  const version = session?.currentVersion;
  originalSessionEditorialCopy = session ? {
    title: version?.title || '', intent: version?.intent || '', details: version?.details || ''
  } : null;
  document.getElementById('changeReasonField').hidden = !session;
  sessionForm.elements.changeReason.required = !!session;
  // Authoring is the moment a session has to say why it exists. Revising is not:
  // 284 of the versions in this database have no intent, and a required field on
  // a session that never had one is a machine asking a coach to write filler so
  // the save will go through. Blank means unchanged, server-side and here.
  sessionForm.elements.intent.required = !session;
  document.getElementById('intentHint').textContent = session
    ? 'Leave it as it is to keep what the session already says. Blank does not clear it.'
    : '';

  if (session) {
    // Revising starts from what is already there, so the coach edits rather than retypes.
    document.getElementById('sessionContext').textContent = `${session.day_label} · version ${(version?.version_number || 0) + 1}`;
    sessionForm.elements.weekId.value = session.week_id;
    // Older plans use THU/Thu while the editor options use Thursday.
    // Keep the exact stored label unless the coach deliberately changes it.
    const daySelect = sessionForm.elements.dayLabel;
    daySelect.value = session.day_label;
    if (daySelect.selectedIndex < 0 && session.day_label) {
      const currentDay = new Option(session.day_label, session.day_label, true, true);
      currentDay.dataset.existingDay = 'true';
      daySelect.add(currentDay);
    }
    sessionForm.elements.scheduledOn.value = session.scheduled_on || '';
    sessionForm.elements.title.value = version?.title || '';
    sessionForm.elements.prescribedDistance.value = version?.prescribed_distance || '';
    // The unit is part of the number. Re-saving a km session must not turn it into miles.
    sessionForm.elements.distanceUnit.value = version?.distance_unit === 'km' ? 'km' : 'mi';
    sessionForm.elements.prescribedDurationMinutes.value = version?.prescribed_duration_minutes || '';
    sessionForm.elements.intent.value = version?.intent || '';
    paintParts((version?.components || []).slice().sort((a, b) => a.position - b.position));
    sessionForm.elements.details.value = version?.details || '';
    sessionForm.elements.rpeLow.value = version?.rpe_low || '';
    sessionForm.elements.rpeHigh.value = version?.rpe_high || '';
  } else {
    paintParts([]);
    document.getElementById('sessionContext').textContent = `New session for ${selectedRecord.athlete.first_name}`;
    if (selectedRecord.currentWeek) sessionForm.elements.weekId.value = selectedRecord.currentWeek.id;
  }
  document.getElementById('sessionStatus').textContent = '';
  sessionDialog.showModal();
}

function openReschedule(sessionId) {
  const session = selectedRecord.sessions.find(item => item.id === sessionId);
  const week = selectedRecord.weeks.find(item => item.id === session?.week_id);
  if (!session || !week || (selectedRecord.completions || []).some(item => item.planned_session_id === sessionId)) return;
  reschedulingSessionId = sessionId;
  rescheduleForm.reset();
  document.getElementById('rescheduleContext').textContent = `Move ${session.currentVersion?.title || 'session'}`;
  document.getElementById('rescheduleCurrent').textContent = `Currently ${formatDate(session.scheduled_on)}. Keep this session and its workout history.`;
  const date = rescheduleForm.elements.targetDate;
  date.value = session.scheduled_on;
  date.min = week.starts_on;
  date.max = week.ends_on;
  document.getElementById('rescheduleStatus').textContent = '';
  updateRescheduleReplacements();
  rescheduleDialog.showModal();
}

function updateRescheduleReplacements() {
  const source = selectedRecord.sessions.find(item => item.id === reschedulingSessionId);
  const targetDate = rescheduleForm.elements.targetDate.value;
  const candidates = (selectedRecord.sessions || []).filter(item =>
    item.id !== source?.id && item.athlete_id === source?.athlete_id
    && item.week_id === source?.week_id && item.scheduled_on === targetDate
    && item.state === 'published' && !item.withdrawn_at
    && !(selectedRecord.completions || []).some(done => done.planned_session_id === item.id));
  rescheduleForm.elements.withdrawSessionId.innerHTML = '<option value="">Keep other sessions</option>' +
    candidates.map(item => `<option value="${escapeHtml(item.id)}">Withdraw ${escapeHtml(item.currentVersion?.title || 'run')} (${escapeHtml(item.currentVersion?.prescribed_distance || '?')} ${escapeHtml(item.currentVersion?.distance_unit || 'mi')})</option>`).join('');
}

rescheduleForm.elements.targetDate.addEventListener('change', updateRescheduleReplacements);
rescheduleForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const source = selectedRecord.sessions.find(item => item.id === reschedulingSessionId);
  const target = rescheduleForm.elements.targetDate.value;
  const reason = rescheduleForm.elements.reason.value.trim();
  const replacement = rescheduleForm.elements.withdrawSessionId.value || null;
  const status = document.getElementById('rescheduleStatus');
  const button = rescheduleForm.querySelector('[type="submit"]');
  if (!source || !target || target === source.scheduled_on || reason.length < 12) {
    status.textContent = 'Choose a different date and explain the move.';
    status.className = 'status-message error';
    return;
  }
  button.disabled = true;
  status.textContent = 'Saving the move and its history.';
  status.className = 'status-message';
  try {
    await rescheduleSession(source.id, source.scheduled_on, target, reason, replacement);
    rescheduleDialog.close();
    await refreshSelected(true);
  } catch (error) {
    status.textContent = error.message;
    status.className = 'status-message error';
  } finally {
    button.disabled = false;
  }
});

function secondsToClock(seconds) {
  const value = Math.round(seconds);
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
}

function pieceRowHtml(piece = null) {
  const kind = piece?.kind || 'rep';
  const sel = (value) => (kind === value ? ' selected' : '');
  return `<div class="piece-row">
    <select class="field-select" data-piece="kind">
      <option value="warmup"${sel('warmup')}>Warm up</option><option value="rep"${sel('rep')}>Rep</option>
      <option value="float"${sel('float')}>Float</option><option value="cooldown"${sel('cooldown')}>Cool down</option>
    </select>
    <input class="field-input" data-piece="distance" type="number" step="0.01" min="0" placeholder="1" value="${piece?.distance ?? ''}">
    <input class="field-input" data-piece="time" placeholder="6:29" value="${piece?.duration_seconds ? secondsToClock(piece.duration_seconds) : ''}">
    <input class="field-input" data-piece="pace" placeholder="pace" value="${piece?.pace_seconds ? secondsToClock(piece.pace_seconds) : ''}">
    <button class="button small" type="button" data-remove-piece aria-label="Remove">&times;</button>
  </div>`;
}

// A manual strength duration carries only measured time. The actual Forge
// movement log stays local until a native receipt is independently received.
async function openStrengthFile() {
  if (!selectedRecord?.athlete?.id) return;
  strengthFileForm.reset();
  const context = document.getElementById('strengthFileContext');
  const status = document.getElementById('strengthFileStatus');
  const select = strengthFileForm.elements.strengthDayId;
  const submit = strengthFileForm.querySelector('button[type="submit"]');
  context.textContent = 'File strength for ' + selectedRecord.athlete.first_name;
  select.innerHTML = '<option value="">Loading strength days…</option>';
  submit.disabled = true;
  status.textContent = '';
  strengthFileDialog.showModal();
  try {
    const days = await loadCoachStrengthDays(selectedRecord.athlete.id);
    select.innerHTML = '<option value="">Select a strength day</option>' + days.map((day) => {
      const date = String(day.scheduled_on);
      const name = day.title || 'Strength';
      const filed = day.coachFiling
        ? ' · already filed (' + secondsToClock(day.coachFiling.duration_seconds) + ')'
        : '';
      const future = day.scheduled_on > new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
      return `<option value="${escapeHtml(day.id)}" ${(day.coachFiling || future) ? 'disabled' : ''}>${escapeHtml(date)} · ${escapeHtml(name)}${escapeHtml(filed)}</option>`;
    }).join('');
    const todayNY = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    const eligible = days.filter((day) => !day.coachFiling && day.scheduled_on <= todayNY);
    if (eligible.length) {
      select.value = eligible[0].id;
      submit.disabled = false;
    } else {
      status.textContent = days.length
        ? 'No unfiled strength days through today (upcoming sessions cannot be filed early).'
        : 'No assigned strength days. Add the strength session to the athlete plan first.';
    }
  } catch (error) {
    select.innerHTML = '<option value="">Cannot load strength days</option>';
    status.textContent = error.message;
  }
}

function openFile(plannedSessionId = '', completionId = null) {
  fileForm.reset();
  editingCompletionId = completionId;
  const existing = completionId ? selectedRecord.completions.find((item) => item.id === completionId) : null;
  const existingPieces = completionId
    ? (selectedRecord.pieces || []).filter((piece) => piece.completion_id === completionId)
    : [];
  document.getElementById('pieceRows').innerHTML =
    (existingPieces.length ? existingPieces.map((piece) => pieceRowHtml(piece)).join('') : pieceRowHtml());
  fileForm.elements.plannedSessionId.innerHTML =
    '<option value="">Not one of her sessions</option>' +
    selectedRecord.sessions.map((session) =>
      `<option value="${session.id}">${escapeHtml(session.day_label)} · ${escapeHtml(session.currentVersion?.title || 'Session')}</option>`).join('');
  if (plannedSessionId) fileForm.elements.plannedSessionId.value = plannedSessionId;
  if (existing) {
    // Correcting starts from what is there, so a wrong number is changed rather
    // than the whole session retyped from the screenshot again.
    const f = fileForm.elements;
    f.plannedSessionId.value = existing.planned_session_id || '';
    f.status.value = existing.status;
    f.rpe.value = existing.rpe ?? '';
    f.actualDistance.value = existing.actual_distance ?? '';
    f.duration.value = existing.duration_seconds ? secondsToClock(existing.duration_seconds) : '';
    f.surface.value = existing.surface || '';
    f.temperatureF.value = existing.temperature_f ?? '';
    f.conditions.value = existing.conditions || '';
    f.athleteNote.value = existing.athlete_note || '';
  }
  // Correcting asks why and can move the date; filing takes the screenshot.
  fileForm.querySelectorAll('[data-correct-only]').forEach((node) => { node.hidden = !existing; });
  fileForm.querySelectorAll('[data-file-only]').forEach((node) => { node.hidden = !!existing; });
  fileForm.elements.reason.required = !!existing;
  if (existing) fileForm.elements.filedOn.value = String(existing.filed_at).slice(0, 10);
  document.getElementById('fileContext').textContent = existing
    ? `Correct ${escapeHtml(formatDate(existing.filed_at))}`
    : `File a run for ${selectedRecord.athlete.first_name}`;
  document.getElementById('fileStatus').textContent = '';
  fileDialog.showModal();
}

document.getElementById('addPiece').addEventListener('click', () => {
  document.getElementById('pieceRows').insertAdjacentHTML('beforeend', pieceRowHtml());
});
document.getElementById('pieceRows').addEventListener('click', (event) => {
  if (event.target.closest('[data-remove-piece]')) event.target.closest('.piece-row').remove();
});

function openJudge(completionId) {
  judgeForm.reset();
  judgingCompletionId = completionId;
  const mark = selectedRecord.primaryMark;
  document.getElementById('judgeClaimText').textContent = mark?.claim || mark?.current_question || '';
  // A judgment can rest on more than one session; the one clicked is implied.
  judgeForm.elements.completionIds.innerHTML = selectedRecord.completions
    .filter((completion) => completion.id !== completionId)
    .map((completion) => `<option value="${completion.id}">${escapeHtml(formatDate(completion.filed_at))} · ${escapeHtml(completion.status)}</option>`)
    .join('') || '<option value="" disabled>Nothing else filed</option>';
  document.getElementById('judgeStatus').textContent = '';
  judgeDialog.showModal();
}

// Saying a rung is not evidenced changes no rung. It stops the screen asserting a
// distance the ladder behind it cannot support.
async function doubtEstablishedProof() {
  const reason = window.prompt('What is missing behind this rung?');
  if (!reason?.trim()) return;
  try {
    await setEstablishedProofState(selectedRecord.primaryMark.id, 'unknown', reason);
    ladderDialog.close();
    await refreshSelected(true);
  } catch (error) { window.alert(error.message); }
}

// What a number means, so the figure is never read as a percentage of nothing.
// 100 is reserved for the goal being achieved, not for a plan going well.
function confidenceBand(score) {
  if (score >= 100) return 'Achieved';
  if (score >= 95) return 'Exceptionally corroborated';
  if (score >= 85) return 'Race-ready';
  if (score >= 70) return 'Strong';
  if (score >= 55) return 'Credible';
  if (score >= 40) return 'Building';
  return 'Unsupported';
}

// Brice's reading of a reported effort, in the words he uses for it. The database
// keeps the full sentence; this is the label a coach scans.
//
// A 6 is the interesting one: outstanding, achieved with headroom, and NOT a reason
// to accelerate anything. Three comparable 6s inside six weeks say the paces may
// have gone stale, and even then the Console recommends a review and never moves a
// pace on its own.
function effortLabel(reported, askedHigh) {
  if (reported === null || reported === undefined) return 'AWAITING RPE';
  if (reported <= 5) return 'CHEAPER THAN DESIGNED \u00b7 VERIFY EXECUTION';
  if (reported === 6) return 'OUTSTANDING \u00b7 HEADROOM';
  if (reported <= 8) return 'AT DESIGNED EFFORT';
  if (reported === 9) return 'MORE COSTLY THAN DESIGNED \u00b7 COACH ATTENTION';
  return 'MAXIMAL \u00b7 IMMEDIATE REVIEW';
}

// The proposal, opened. Everything the rule used is on the page: a score nobody can
// argue with is the black box this replaced, so the argument is the interface.
function openProposal() {
  const proposal = selectedRecord.confidenceProposal;
  if (!proposal) return;
  document.getElementById('proposalScore').textContent = `${proposal.score}%`;
  document.getElementById('proposalBand').textContent = confidenceBand(proposal.score);
  document.getElementById('proposalRule').textContent =
    `confidence.${proposal.rule_version}, on ${proposal.evidence_completion_ids?.length || 0} filed session(s).`;

  document.getElementById('proposalFactors').innerHTML = (proposal.factors || [])
    .map((factor) => `<p class="proposalFactor"><b>+${escapeHtml(factor.points)}</b>${escapeHtml(factor.says)}</p>`)
    .join('') || '<p class="dialog-note">No factor fired.</p>';

  // How each session was reported to feel against what it asked. Recorded, never
  // scored: no factor awards points for effort, and none will until Brice writes one.
  document.getElementById('proposalEffort').innerHTML = (proposal.effort_observations || [])
    .map((seen) => `<p class="proposalEffort${seen.exception ? ' proposalEffort--exception' : ''}">
      <b>${escapeHtml(formatDate(seen.on))}</b>
      RPE ${seen.reported === null ? 'awaiting' : escapeHtml(seen.reported)}
      ${seen.asked_low ? `\u00b7 asked ${escapeHtml(seen.asked_low)}\u2013${escapeHtml(seen.asked_high)}` : ''}
      <em>${escapeHtml(effortLabel(seen.reported, seen.asked_high))}</em>
      ${seen.said ? `<span>${escapeHtml(seen.said)}</span>` : ''}</p>`)
    .join('');

  document.getElementById('proposalLimiting').textContent = proposal.limiting || '';
  document.getElementById('proposalNext').textContent = '';
  document.getElementById('proposalStatus').textContent = '';
  document.getElementById('proposalOverride').hidden = true;
  proposalDialog.showModal();
}

async function decide(decision) {
  const proposal = selectedRecord.confidenceProposal;
  if (!proposal) return;
  const form = document.getElementById('proposalForm');
  const status = document.getElementById('proposalStatus');
  status.textContent = 'Working\u2026';
  try {
    await decideConfidence(proposal.id, decision,
      form.elements.overrideScore?.value, form.elements.overrideReason?.value);
    proposalDialog.close();
    await refreshSelected(true);
  } catch (error) {
    status.textContent = error.message;
  }
}

document.getElementById('proposalAccept')?.addEventListener('click', () => decide('accept'));
document.getElementById('proposalHold')?.addEventListener('click', () => decide('hold'));
document.getElementById('proposalOverrideOpen')?.addEventListener('click', () => {
  const panel = document.getElementById('proposalOverride');
  if (panel.hidden) { panel.hidden = false; return; }
  decide('override');
});

const stateWords = {
  proposed: 'Proposed', current: 'Current', reached: 'Owned',
  repeated: 'Owned again', retired: 'Retired'
};

// The ladder, reachable without occupying the page. Opening it writes nothing.
function openLadder() {
  const mark = selectedRecord.primaryMark;
  if (!mark?.checkpoints?.length) return;
  document.getElementById('ladderContext').textContent =
    `${selectedRecord.athlete.first_name || selectedRecord.athlete.display_name}\u2019s ladder`;
  document.getElementById('ladderRows').innerHTML = mark.checkpoints
    .slice().sort((a, b) => a.position - b.position)
    .map((point) => `<button class="ladderRow" type="button"
      data-cycle-checkpoint="${escapeHtml(point.id)}" data-state="${escapeHtml(point.state)}">
      <b>${escapeHtml(point.label)}<i>mi</i></b>
      <span class="ladderRow__state ${escapeHtml(point.state)}">${escapeHtml(stateWords[point.state] || point.state)}</span>
    </button>`).join('');
  document.getElementById('ladderRows').querySelectorAll('[data-cycle-checkpoint]').forEach((button) =>
    button.addEventListener('click', () => {
      ladderDialog.close();
      openRung(button.dataset.cycleCheckpoint, button.dataset.state, button.querySelector('b').textContent.replace('mi', '').trim());
    }));
  const provenance = ladderProvenance(mark);
  document.getElementById('ladderProvenance').textContent = provenance || '';
  // The control that says a rung is not evidenced. It lives here now, beside the
  // rungs, rather than on the main screen where it read as an accusation.
  const acts = document.getElementById('ladderActs');
  acts.innerHTML = mark.established_proof_state !== 'unknown'
    ? '<button class="consoleInstrument__act" type="button" id="doubtProof">Not evidenced here \u203a</button>'
    : '';
  document.getElementById('doubtProof')?.addEventListener('click', doubtEstablishedProof);
  ladderDialog.showModal();
}

let editingCheckpointSource = null;

function openRung(checkpointId, state, label) {
  rungForm.reset();
  editingCheckpointId = checkpointId;
  const point = (selectedRecord.primaryMark?.checkpoints || []).find((item) => item.id === checkpointId);
  editingCheckpointSource = point?.source || null;
  // A rung that predates provenance is being corrected, not decided. Saying so
  // is the difference between repairing the erasure and quietly overwriting it.
  document.getElementById('rungProvenance').textContent = editingCheckpointSource === 'legacy'
    ? 'This rung moved before anything recorded what moved it. Changing it is filed as a correction and the old value stays in the ledger.'
    : '';
  document.getElementById('rungContext').textContent = `${label} miles`;
  [...rungForm.elements.state].forEach((radio) => { radio.checked = radio.value === state; });
  document.getElementById('rungStatus').textContent = '';
  rungDialog.showModal();
}

rungForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = document.getElementById('rungStatus');
  const button = rungForm.querySelector('button[type="submit"]');
  const chosen = [...rungForm.elements.state].find((radio) => radio.checked)?.value;
  if (!chosen) { status.textContent = 'Pick one.'; return; }
  button.disabled = true; status.textContent = 'Saving.';
  try {
    // Correcting a rung nobody can vouch for is an override; setting one that
    // was properly recorded is a coach decision. Both name a reason, and the
    // previous value survives in the append-only ledger either way.
    await moveCheckpoint(editingCheckpointId, chosen, {
      source: editingCheckpointSource === 'legacy' ? 'override' : 'coach',
      decision: chosen === 'proposed' ? 'reduce' : 'advance',
      reason: rungForm.elements.reason.value
    });
    rungDialog.close();
    await refreshSelected(true);
  } catch (error) { status.textContent = error.message; }
  finally { button.disabled = false; }
});

function openConfidence() {
  confidenceForm.reset();
  const mark = selectedRecord.primaryMark;
  const read = mark?.confidence || (selectedRecord.confidenceReads || [])[0] || null;
  document.getElementById('confidenceGoal').textContent =
    [selectedRecord.athlete.goal_label, selectedRecord.athlete.target_event, selectedRecord.athlete.race_on]
      .filter(Boolean).join(' · ');
  confidenceForm.elements.completionIds.innerHTML = selectedRecord.completions
    .map((completion) => `<option value="${completion.id}">${escapeHtml(formatDate(completion.filed_at))} · ${escapeHtml(completion.status)}</option>`)
    .join('') || '<option value="" disabled>Nothing filed yet</option>';
  // Amending starts from what stands, so the change is visible as a change.
  if (read) {
    confidenceForm.elements.score.value = read.score;
    confidenceForm.elements.nextEvidence.value = read.next_evidence || '';
    confidenceForm.elements.interveneIf.value = read.intervene_if || '';
  }
  document.getElementById('confidenceStatus').textContent = '';
  confidenceDialog.showModal();
}

confidenceForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = document.getElementById('confidenceStatus');
  const button = confidenceForm.querySelector('button[type="submit"]');
  const mark = selectedRecord.primaryMark;
  const standing = mark?.confidence || (selectedRecord.confidenceReads || [])[0] || null;
  const f = confidenceForm.elements;
  button.disabled = true; status.textContent = 'Saving.';
  try {
    await setConfidence({
      athleteId: selectedRecord.athlete.id,
      markId: mark.id,
      score: f.score.value,
      reason: f.reason.value,
      nextEvidence: f.nextEvidence.value,
      interveneIf: f.interveneIf.value,
      // Amending names what it replaces, so the earlier reading stays readable.
      supersedes: standing?.id || null,
      completionIds: [...f.completionIds.selectedOptions].map((option) => option.value).filter(Boolean)
    });
    confidenceDialog.close();
    await refreshSelected(true);
  } catch (error) { status.textContent = error.message; }
  finally { button.disabled = false; }
});

judgeForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = document.getElementById('judgeStatus');
  const button = judgeForm.querySelector('button[type="submit"]');
  const also = [...judgeForm.elements.completionIds.selectedOptions].map((option) => option.value).filter(Boolean);
  button.disabled = true; status.textContent = 'Saving.';
  try {
    await judgeClaim({
      athleteId: selectedRecord.athlete.id,
      markId: selectedRecord.primaryMark.id,
      direction: [...judgeForm.elements.direction].find((radio) => radio.checked).value,
      reason: judgeForm.elements.reason.value,
      completionIds: [judgingCompletionId, ...also]
    });
    judgeDialog.close();
    await refreshSelected(true);
  } catch (error) { status.textContent = error.message; }
  finally { button.disabled = false; }
});

inviteForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = document.getElementById('inviteStatus');
  const button = inviteForm.querySelector('button[type="submit"]');
  const athleteId = selectedRecord?.athlete?.id;
  const email = inviteForm.elements.email.value.trim().toLowerCase();
  if (!athleteId) { status.textContent = 'Select an athlete before inviting.'; return; }
  button.disabled = true;
  status.textContent = 'Reserving access.';
  try {
    const invite = await createAthleteInvite(athleteId, email);
    if (invite?.athlete_id !== athleteId || invite?.email !== email) {
      throw new Error('Invite receipt does not match the selected athlete and email.');
    }
    await refreshSelected(true);
    status.textContent = 'Access reserved for ' + email + '. No email has been sent. Verify delivery separately.';
  } catch (error) {
    status.textContent = error.message;
  } finally { button.disabled = false; }
});

newAthleteForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = document.getElementById('newAthleteStatus');
  const button = newAthleteForm.querySelector('button[type="submit"]');
  const fields = newAthleteForm.elements;
  let authorAttempted = false;
  try {
    const payload = normalizeNewAthlete({
      displayName: fields.displayName.value, firstName: fields.firstName.value,
      email: fields.email.value, programName: fields.programName.value,
      accountLabel: fields.accountLabel.value, targetEvent: fields.targetEvent.value,
      goalLabel: fields.goalLabel.value
    });
    const existing = existingAthleteMatch(roster, payload);
    if (existing) throw new Error('That athlete is already in the roster. Select their existing profile.');
    button.disabled = true;
    status.textContent = 'Creating the private record and checking coach access…';
    authorAttempted = true;
    const created = await createCoachAthlete(payload, roster);

    let inviteProblem = null;
    if (created.email) {
      status.textContent = 'Athlete saved. Reserving access for the verified email…';
      try {
        const invite = await createAthleteInvite(created.id, created.email);
        if (invite?.athlete_id !== created.id || invite?.email !== created.email) {
          throw new Error('The access reservation did not match this athlete and email.');
        }
      } catch (error) { inviteProblem = error.message; }
    }

    const access = await getAccessContext();
    roster = await loadCoachRoster(access.coachMemberships);
    if (!roster.some(athlete => athlete.id === created.id)) {
      throw new Error('The athlete was saved, but the updated coach roster is not yet visible. Reload before trying again.');
    }
    onboardingNotice = inviteProblem
      ? `Private profile saved and verified. Access reservation needs attention: ${inviteProblem}. Open Invite athlete to retry.`
      : `Private profile saved and verified.${created.email ? ' Sign-in access reserved; no email sent.' : ' No email linked yet.'} Author the training block and verify the athlete-facing Week before sharing it.`;
    newAthleteDialog.close();
    await selectAthlete(created.id);
  } catch (error) {
    status.textContent = authorAttempted
      ? `${error.message} Check the roster before trying to create another profile.`
      : error.message;
    if (!authorAttempted) button.disabled = false;
  }
});

sessionForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = document.getElementById('sessionStatus');
  const button = sessionForm.querySelector('button[type="submit"]');
  const f = sessionForm.elements;
  const payload = {
    athleteId: selectedRecord.athlete.id,
    weekId: f.weekId.value,
    dayLabel: f.dayLabel.value,
    scheduledOn: f.scheduledOn.value || null,
    title: f.title.value.trim(),
    prescribedDistance: f.prescribedDistance.value ? Number(f.prescribedDistance.value) : null,
    distanceUnit: f.distanceUnit.value === 'km' ? 'km' : 'mi',
    prescribedDurationMinutes: f.prescribedDurationMinutes.value ? Number(f.prescribedDurationMinutes.value) : null,
    intent: f.intent.value.trim(),
    details: f.details.value.trim() || null,
    rpeLow: f.rpeLow.value ? Number(f.rpeLow.value) : null,
    rpeHigh: f.rpeHigh.value ? Number(f.rpeHigh.value) : null,
    changeReason: f.changeReason.value.trim() || null
  };

  if (!revisingSessionId) {
    const week = selectedRecord.weeks.find(week => week.id === payload.weekId);
    if (!week || !payload.scheduledOn || payload.scheduledOn < week.starts_on ||
        payload.scheduledOn > week.ends_on) {
      status.textContent = 'Choose a date inside the selected week. Work without a date cannot reach the athlete.';
      status.className = 'status-message error';
      return;
    }
  }

  // Untouched means untouched: the field is omitted, revise_session carries the
  // previous anatomy forward, and nothing this form cannot express is lost. A new
  // session has nothing to carry, so what is on screen is what it gets.
  if (revisingSessionId) {
    const existing = selectedRecord.sessions.find((session) => session.id === revisingSessionId);
    if (existing && (payload.scheduledOn !== existing.scheduled_on || payload.dayLabel !== existing.day_label || payload.weekId !== existing.week_id)) {
      status.textContent = 'This editor revises the workout only; it cannot move an existing session. The date and week have not changed. Use a dedicated reschedule workflow.';
      status.className = 'status-message error';
      return;
    }
  }

  const parts = readParts();
  const touched = readParts({ raw: true }) !== partsOpenedAs;
  // A single work piece cannot silently retain the prior session's RPE after
  // the coach rewrites its dose. The session's explicit RPE is the authority.
  if (touched && parts.filter(part => part.role === 'work').length === 1
      && payload.rpeLow != null && payload.rpeHigh != null) {
    const work = parts.find(part => part.role === 'work');
    work.rpeLow = payload.rpeLow;
    work.rpeHigh = payload.rpeHigh;
    delete work.rpeSource;
    delete work.rpeDefaultVersion;
  }
  if (!revisingSessionId || touched) payload.components = parts;

  const editorialReview = selfAuditSessionCopy(payload, originalSessionEditorialCopy);
  if (!editorialReview.ok) {
    status.textContent = editorialReview.issues.map(issue => `${issue.field}: ${issue.message}`).join(' ');
    status.className = 'status-message error';
    return;
  }
  const complaint = partsComplaint(payload.components || []);
  if (complaint) { status.textContent = complaint; status.className = 'status-message error'; return; }
  const existingParts = revisingSessionId
    ? selectedRecord.sessions.find(session => session.id === revisingSessionId)?.currentVersion?.components || []
    : [];
  const presentationIssues = prescriptionPresentationIssues(payload.title, payload.components || existingParts);
  if (presentationIssues.length) {
    status.textContent = presentationIssues.join(' ');
    status.className = 'status-message error';
    return;
  }
  // The form opens filled in, so a field now empty was emptied on purpose.
  if (revisingSessionId) payload.clear = emptiedFields(
    selectedRecord.sessions.find(session => session.id === revisingSessionId)?.currentVersion, payload);
  button.disabled = true; status.textContent = 'Saving.';
  try {
    if (revisingSessionId) await reviseSession(revisingSessionId, payload);
    else {
      // Position orders the week. Take the next free slot rather than asking.
      const inWeek = selectedRecord.sessions.filter((entry) => entry.week_id === payload.weekId);
      payload.position = inWeek.reduce((highest, entry) => Math.max(highest, entry.position), 0) + 1;
      await authorSession(payload);
    }
    sessionDialog.close();
    await refreshSelected(true);
  } catch (error) {
    status.textContent = error.message;
  } finally { button.disabled = false; }
});

strengthFileForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = document.getElementById('strengthFileStatus');
  const button = strengthFileForm.querySelector('button[type="submit"]');
  const f = strengthFileForm.elements;
  const clock = String(f.duration.value || '').trim();
  const parts = clock.split(':');
  if (!/^\d{1,2}:\d{2}(?::\d{2})?$/.test(clock)
      || parts.some((part) => !Number.isFinite(Number(part)))
      || Number(parts.at(-1)) >= 60
      || (parts.length === 3 && Number(parts[1]) >= 60)) {
    status.textContent = 'Enter duration as mm:ss or h:mm:ss (for example 1:07:27).';
    return;
  }
  const durationSeconds = toSeconds(clock);
  if (!durationSeconds || durationSeconds > 43200) {
    status.textContent = 'Duration must be longer than zero and no more than 12 hours.';
    return;
  }
  button.disabled = true;
  status.textContent = 'Filing strength duration…';
  try {
    await fileCoachStrengthDuration({
      athleteId: selectedRecord.athlete.id,
      strengthDayId: f.strengthDayId.value,
      durationSeconds,
      durationSource: f.durationSource.value,
      privateNote: f.privateNote.value.trim() || null
    });
    strengthFileDialog.close();
    await refreshSelected(true);
  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

fileForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = document.getElementById('fileStatus');
  const button = fileForm.querySelector('button[type="submit"]');
  const f = fileForm.elements;
  const pieces = [...document.querySelectorAll('.piece-row')].map((row) => {
    const value = (name) => row.querySelector(`[data-piece="${name}"]`).value.trim();
    const distance = value('distance') ? Number(value('distance')) : null;
    const durationSeconds = toSeconds(value('time'));
    // Pace typed wins. Otherwise derive it, but only when both parts are there.
    const paceSeconds = toSeconds(value('pace'))
      || (distance && durationSeconds ? Math.round(durationSeconds / distance) : null);
    return { kind: value('kind'), distance, distanceUnit: 'mi', durationSeconds, paceSeconds };
  }).filter((piece) => piece.distance || piece.durationSeconds || piece.paceSeconds);

  button.disabled = true; status.textContent = 'Filing.';
  try {
    const payload = {
      athleteId: selectedRecord.athlete.id,
      plannedSessionId: f.plannedSessionId.value || null,
      status: f.status.value,
      actualDistance: f.actualDistance.value ? Number(f.actualDistance.value) : null,
      distanceUnit: 'mi',
      durationSeconds: toSeconds(f.duration.value),
      rpe: f.rpe.value ? Number(f.rpe.value) : null,
      surface: f.surface.value || null,
      temperatureF: f.temperatureF.value ? Number(f.temperatureF.value) : null,
      conditions: f.conditions.value.trim() || null,
      athleteNote: f.athleteNote.value.trim() || null,
      recoveredNextDay: null,
      reason: f.reason.value,
      // A date without a time would move the session to midnight; keep the clock.
      filedAt: f.filedOn.value
        ? new Date(`${f.filedOn.value}T${String(editingCompletionId
            ? (selectedRecord.completions.find((item) => item.id === editingCompletionId)?.filed_at || '')
            : '').slice(11, 19) || '12:00:00'}`).toISOString()
        : null
    };
    if (editingCompletionId) await editFiledSession(editingCompletionId, payload, pieces);
    else await fileForAthlete(payload, pieces, f.evidence.files[0] || null);
    fileDialog.close();
    await refreshSelected(true);
  } catch (error) {
    status.textContent = error.message;
  } finally { button.disabled = false; }
});

dialogs.forEach((dialog) => dialog.querySelectorAll('[data-close-dialog]').forEach((button) => button.addEventListener('click', () => dialog.close())));
[...coachingForm.elements.objectType].forEach((radio) => radio.addEventListener('change', toggleCoachingFields));
coachingForm.elements.deliveryState.addEventListener('change', toggleCoachingFields);
reviewNextForm.elements.deliveryState.addEventListener('change', toggleReviewNextDelivery);

decisionForm.addEventListener('submit', async (event) => {
  event.preventDefault(); const form = new FormData(decisionForm); const status = document.getElementById('decisionStatus'); const button = decisionForm.querySelector('button[type="submit"]');
  button.disabled = true; status.textContent = 'Publishing the Decision…';
  try {
    if (!selectedRecord.task) throw new Error('This situation has no coach task to resolve. Publish a Read or Direction instead.');
    await resolveCoachTask(selectedRecord.task.id, form.get('actionId') || null, form.get('actionId') ? null : { athleteText: form.get('athleteText'), rationale: form.get('rationale') });
    decisionDialog.close(); await refreshSelected(true);
  } catch (error) { status.textContent = error.message; status.className = 'status-message error'; button.disabled = false; }
});

coachingForm.addEventListener('submit', async (event) => {
  event.preventDefault(); const form = new FormData(coachingForm); const status = document.getElementById('coachingStatus'); const button = coachingForm.querySelector('button[type="submit"]');
  button.disabled = true; status.textContent = 'Publishing…';
  try {
    const deliveryState = form.get('deliveryState');
    const deliveredWording = deliveryState === 'delivered_externally' ? form.get('deliveredWording') : null;
    if (form.get('objectType') !== 'read') {
      // Surface is the purpose for some marks, not metadata: a treadmill completion
      // produces the numbers without answering an outdoor question.
      const executionContext = {};
      if (form.get('surface')) executionContext.surface = form.get('surface');
      if (form.get('company')) executionContext.company = form.get('company');
      if (String(form.get('heatAllowance') || '').trim()) executionContext.heat_allowance = form.get('heatAllowance').trim();
      const priorityTargets = String(form.get('priorityTargets') || '').split('\n').map((line) => line.trim()).filter(Boolean);
      await createDirection({
        athleteId: selectedId, plannedSessionId: form.get('plannedSessionId'),
        protectedVariable: form.get('protectedVariable'), movableVariable: form.get('movableVariable'),
        stopOrChangeIf: form.get('stopOrChangeIf'),
        priorityTargets: priorityTargets.length ? priorityTargets : [form.get('protectedVariable')],
        athleteText: form.get('athleteText'), executionContext, deliveryState, deliveredWording
      });
    } else {
      await createRead({
        athleteId: selectedId, athleteText: form.get('athleteText'), questionAnswered: form.get('questionAnswered'),
        completionIds: form.getAll('completionIds').filter(Boolean), deliveryState, deliveredWording
      });
    }
    coachingDialog.close(); await refreshSelected(true);
  } catch (error) { status.textContent = error.message; status.className = 'status-message error'; button.disabled = false; }
});

reviewNextForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = new FormData(reviewNextForm);
  const status = document.getElementById('reviewNextStatus');
  const button = reviewNextForm.querySelector('button[type="submit"]');
  button.disabled = true;
  status.textContent = 'Publishing review and next instruction…';
  try {
    const completionIds = reviewNextExistingReadId
      ? (reviewChainFor(selectedRecord, reviewNextCompletionId).read?.completionIds || [reviewNextCompletionId])
      : form.getAll('completionIds').filter(Boolean);
    const executionContext = {};
    if (form.get('surface')) executionContext.surface = form.get('surface');
    const priorityTargets = String(form.get('priorityTargets') || '').split('\n').map((line) => line.trim()).filter(Boolean);
    await publishReviewAndDirection({
      athleteId: selectedId,
      completionIds,
      readAthleteText: form.get('readAthleteText'),
      questionAnswered: form.get('questionAnswered'),
      plannedSessionId: form.get('plannedSessionId'),
      directionAthleteText: form.get('directionAthleteText'),
      protectedVariable: form.get('protectedVariable'),
      movableVariable: form.get('movableVariable'),
      stopOrChangeIf: form.get('stopOrChangeIf'),
      priorityTargets,
      executionContext,
      deliveryState: form.get('deliveryState'),
      readDeliveredWording: reviewNextExistingReadId ? null : form.get('readDeliveredWording'),
      directionDeliveredWording: form.get('directionDeliveredWording'),
      existingReadId: reviewNextExistingReadId
    });
    reviewNextDialog.close();
    reviewNextCompletionId = null;
    reviewNextExistingReadId = null;
    await refreshSelected(true);
  } catch (error) {
    status.textContent = error.message;
    status.className = 'status-message error';
    button.disabled = false;
  }
});

noteForm.addEventListener('submit', async (event) => {
  event.preventDefault(); const status = document.getElementById('noteStatus'); const button = noteForm.querySelector('button[type="submit"]'); button.disabled = true; status.textContent = 'Saving privately…';
  try { await addPrivateNote(selectedId, new FormData(noteForm).get('body')); noteDialog.close(); await refreshSelected(true); }
  catch (error) { status.textContent = error.message; status.className = 'status-message error'; button.disabled = false; }
});

shareForm.addEventListener('submit', async (event) => {
  event.preventDefault(); const form = new FormData(shareForm); const status = document.getElementById('shareStatus'); const button = shareForm.querySelector('button[type="submit"]'); const mark = selectedRecord.primaryMark; button.disabled = true; status.textContent = 'Freezing the approved excerpt…';
  try {
    const publication = await publishRecordExcerpt({ athleteId: selectedId, publicationSlug: selectedRecord.athlete.slug, athleteDisplayName: selectedRecord.athlete.display_name, headline: form.get('headline'), markLabel: mark?.label || 'The mark', markValue: mark?.current_value == null ? 'In progress' : `${mark.current_value}${mark.unit ? ` ${mark.unit}` : ''}`, summary: form.get('summary'), consentRecordedAt: new Date(form.get('consentRecordedAt')).toISOString(), consentNote: form.get('consentNote') });
    status.innerHTML = `Published safely: <a href="/record/${encodeURIComponent(publication.publication_slug)}" target="_blank" rel="noopener">open share card</a>`; status.className = 'status-message success'; button.disabled = false;
  } catch (error) { status.textContent = error.message; status.className = 'status-message error'; button.disabled = false; }
});

async function refreshSelected(animate = false) {
  const access = await getAccessContext(); roster = await loadCoachRoster(access.coachMemberships); selectedRecord = await loadAthleteRecord(selectedId, { coach: true, blockId: selectedBlockId });
  const rosterEntry = roster.find((entry) => entry.id === selectedId);
  selectedRecord.attention = rosterEntry?.attention || [];
  selectedRecord.publicationQueue = rosterEntry?.publicationQueue || [];
  selectedRecord.deliveryOverview = rosterEntry?.deliveryOverview || null;
  selectedRecord.fallbackProgram = await loadStrengthFallback(selectedRecord.athlete).catch(() => null);
  app.innerHTML = deskHtml(); if (animate) document.querySelector('.situation')?.classList.add('resolve-in'); bindDesk();
}

signOutButton.addEventListener('click', signOut);

async function boot() {
  try {
    const access = await getAccessContext();
    if (!access.session) { await authView(); return; }
    document.body.classList.remove('auth-only');
    const email = access.session.user.email || '';
    userEmail.textContent = email;
    document.getElementById('userInitials').textContent = (email[0] || 'B').toUpperCase();
    // The signed-in administrator check only controls visibility. The RPC
    // authoring endpoint must enforce the same permission independently.
    athleteCreationAllowed = await canAuthorCoachAthletes().catch(() => false);
    if (!access.coachMemberships.length && !athleteCreationAllowed && access.athleteMemberships.length) {
      window.location.replace('/athlete/'); return;
    }
    if (!access.coachMemberships.length && !athleteCreationAllowed) {
      pendingView(access.session.user.email || 'This account'); return;
    }
    rememberWorkspace('coach');
    roster = await loadCoachRoster(access.coachMemberships);
    if (!roster.length && athleteCreationAllowed) { emptyCoachRosterView(); return; }
    const requested = new URLSearchParams(location.search).get('athlete');
    selectedId = roster.find((athlete) => athlete.slug === requested)?.id
      || groupRoster(roster)[0]?.entries[0]?.id;
    await selectAthlete(selectedId);
    await refreshCopyAlerts();
  } catch (error) {
    app.innerHTML = `<section class="auth-page"><div class="auth-card"><p class="eyebrow">Could not open the desk</p><h1>Try that again.</h1><p class="status-message error">${escapeHtml(authErrorMessage(error))}</p><button class="button" id="retry" type="button">Retry</button></div></section>`;
    document.getElementById('retry').addEventListener('click', () => window.location.reload());
  }
}

boot();
