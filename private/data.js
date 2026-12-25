import { publicPortraitUrl } from '/private/portraits.mjs';
import { supabase } from './supabase-client.js';
import { deliveryOverviewFor } from './delivery-status.js';
import { selfAuditSessionCopy, prescriptionPresentationIssues } from './session-editorial-standard.mjs';
import { revisionArguments } from './revision-arguments.mjs';
import { normalizeNewAthlete, existingAthleteMatch, normalizeInviteEmail } from './athlete-onboarding.mjs';

// Shared publication boundary: both the Console editor and Labs call these
// functions. A second writing surface must not bypass the editorial gate.
async function preflightSessionPublication(payload, previousSessionId = null) {
  let previous = null;
  let components = payload.components;
  if (previousSessionId) {
    const { data, error } = await supabase.from('planned_session_versions')
      .select('id,title,intent,details').eq('planned_session_id', previousSessionId)
      .order('version_number', { ascending: false }).limit(1).maybeSingle();
    if (error) throw error;
    if (!data) throw new Error('Publication hold: the session has no current version. Reread the athlete.');
    previous = data;
    if (components == null) {
      const response = await supabase.from('planned_session_components')
        .select('role,distance,distance_unit').eq('version_id', data.id);
      if (response.error) throw response.error;
      components = response.data || [];
    }
  }
  const review = selfAuditSessionCopy(payload, previous);
  const presentation = prescriptionPresentationIssues(payload.title, components || []);
  if (!review.ok || presentation.length) {
    throw new Error('Publication hold: ' + [
      ...review.issues.map(issue => `${issue.field}: ${issue.message}`), ...presentation
    ].join(' '));
  }
}

// The version being revised: whatever a save does not mention is sent back from here.
async function currentVersion(sessionId) {
  const { data, error } = await supabase.from('planned_session_versions')
    .select('intent,details,prescribed_distance,distance_unit,prescribed_duration_minutes,rpe_low,rpe_high')
    .eq('planned_session_id', sessionId).order('version_number', { ascending: false }).limit(1).maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('Publication hold: the session has no current version. Reread the athlete.');
  return data;
}

async function readbackSessionPublication(sessionId, payload, expectedVersionId = null) {
  const { data: versions, error } = await supabase.from('planned_session_versions')
    .select('id,version_number,planned_session_id,title,intent,details,prescribed_distance,distance_unit')
    .eq('planned_session_id', sessionId).order('version_number', { ascending: false }).limit(1);
  if (error) throw new Error(`Saved; publication readback failed: ${error.message}`);
  const latest = versions?.[0];
  if (!latest || (expectedVersionId && latest.id !== expectedVersionId) ||
      latest.title !== String(payload.title || '').trim() ||
      String(latest.intent || '').trim() !== String(payload.intent || '').trim()) {
    throw new Error('Saved; publication readback disagrees with the returned version. Reread before retrying; do not duplicate the write.');
  }
  return { sessionId, versionId: latest.id, versionNumber: latest.version_number,
    sourceReadbackVerified: true, athleteFeedVerified: false, nativeDeviceVerified: false };
}

function result(data, error) {
  if (error) throw error;
  return data || [];
}

// A long id list in one `.in()` becomes one URL, and the URL has a ceiling.
// The coach bench asks for every version of every session it shows, so the
// list grows each time a session is revised until the request is refused
// (400) and the console cannot open. Ask in batches and join the rows.
// Supabase's API caps a single read (normally 1,000 rows). An athlete's
// version history can exceed that cap, and ordering every component by position
// then silently dropping the tail hides the final stages of published workouts.
// Page complete histories with a stable tie-breaker before assembling sessions.
const ATHLETE_HISTORY_PAGE = 500;
async function selectCompleteAthleteHistory(table, athleteId, orderColumn, ascending = true) {
  const rows = [];
  for (let start = 0; ; start += ATHLETE_HISTORY_PAGE) {
    const { data, error } = await supabase.from(table).select('*')
      .eq('athlete_id', athleteId)
      .order(orderColumn, { ascending })
      .order('id', { ascending: true })
      .range(start, start + ATHLETE_HISTORY_PAGE - 1);
    if (error) return { data: null, error };
    rows.push(...(data || []));
    if (!data || data.length < ATHLETE_HISTORY_PAGE) break;
  }
  return { data: rows, error: null };
}

const IN_BATCH = 100;
async function selectIn(table, column, ids, orderColumn, ascending = true) {
  const rows = [];
  for (let i = 0; i < ids.length; i += IN_BATCH) {
    const { data, error } = await supabase.from(table).select('*')
      .in(column, ids.slice(i, i + IN_BATCH)).order(orderColumn, { ascending });
    if (error) return { data: null, error };
    rows.push(...(data || []));
  }
  rows.sort((a, b) => (a[orderColumn] > b[orderColumn] ? 1 : a[orderColumn] < b[orderColumn] ? -1 : 0) * (ascending ? 1 : -1));
  return { data: rows, error: null };
}

// Publish queue is coach-only. A held intake and an old superseded group are not
// actionable drafts. More than one pending group for an athlete is deduplicated
// against the newest approved cohort, while independent future block drafts remain.
export function publicationQueueForAthlete(athleteId, { members = [], groups = [], draftBlocks = [], directionDrafts = [] }) {
  const mine = members.filter(row => row.athlete_id === athleteId && row.status !== 'ended' && row.status !== 'held');
  const group = key => groups.find(row => row.group_key === key);
  const member = key => mine.find(row => row.group_key === key);
  const items = [];
  const v2 = member('strength-sculpt02-full-v2-candidate');
  if (v2) {
    if (v2.status === 'planned') items.push({ kind: 'strength', state: 'blocked', label: 'Sculpt 02 (+ Arms) · publish and verify' });
    else if (group(v2.group_key)?.status !== 'active') items.push({ kind: 'strength', state: 'verify', label: 'Sculpt 02 (+ Arms) · group verification' });
  } else if (member('strength-sculpt02-full')) {
    items.push({ kind: 'strength', state: 'review', label: 'Sculpt 02 · activation review' });
  }
  const glutes = member('strength-sculpt02-glute-only');
  if (glutes && (glutes.status !== 'active' || group(glutes.group_key)?.status !== 'active')) {
    items.push({ kind: 'strength', state: 'verify', label: 'Glute Priority · activate and confirm athlete feed' });
  }
  const individualKeys = ['strength-runner-mass-individual', 'strength-durable-frame-individual'];
  for (const key of individualKeys) {
    const own = member(key);
    if (!own || (key === 'strength-durable-frame-individual' && v2)) continue;
    if (own.status !== 'active' || group(key)?.status !== 'active') {
      items.push({ kind: 'strength', state: 'review', label: key === 'strength-runner-mass-individual'
        ? 'Runner Mass · activation review' : 'Durable Frame · activation review' });
    }
  }
  for (const block of draftBlocks.filter(row => row.athlete_id === athleteId)) {
    items.push({ kind: 'run', state: 'draft', label: 'Draft block · ' + block.name });
  }
  if (directionDrafts.some(row => row.athlete_id === athleteId)) {
    items.push({ kind: 'direction', state: 'draft', label: 'Unpublished coaching direction' });
  }
  return items;
}

// Who each athlete is on a coach surface: their face, their group, and whether
// they are a test account. The photo is the one the app shows, read from the same
// coach_preview_roster() the phone uses, so the two can never disagree. Groups are
// Brice's own rosters. Every read here is supplementary: if one is unavailable the
// Console still opens, with initials or one ungrouped list.
export const ROSTER_GROUP_KEYS = ['core-group', 'active-group', 'strength', 'foundations'];
const CROP_FIELDS = ['portrait_x', 'portrait_y', 'portrait_zoom', 'portrait_exposure', 'portrait_contrast', 'portrait_grade'];

// Whose photo wins. One the athlete uploaded in the app always does, shown as they
// cropped it. After that, one Brice framed in the Console (a random file name under
// the athlete's folder), then whatever photo the app shows.
export function photoOf(own, appPath) {
  const uncropped = Object.fromEntries(CROP_FIELDS.map((field) => [field, null]));
  if (/^avatars\//.test(appPath || '')) return { path: appPath, crop: { ...uncropped, portrait_x: 50, portrait_y: 50 } };
  const framedHere = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.[a-z0-9]+$/i.test(own.portrait_path || '');
  const path = framedHere ? own.portrait_path : appPath || own.portrait_path || null;
  return { path, crop: path === own.portrait_path
    ? Object.fromEntries(CROP_FIELDS.map((field) => [field, own[field]])) : uncropped };
}

async function loadRosterIdentity(athleteIds) {
  const [own, app, ...groups] = await Promise.all([
    supabase.from('athletes').select(`id,is_test,dormant_since,portrait_path,${CROP_FIELDS.join(',')}`).in('id', athleteIds),
    supabase.rpc('coach_preview_roster'),
    ...ROSTER_GROUP_KEYS.map((key) => supabase.rpc('coach_roster_group', { p_key: key }))
  ]);
  const appPath = new Map((app.error ? [] : app.data || []).map((row) => [row.athlete_id, row.portrait_path]));
  const groupOf = new Map();
  groups.forEach((response, index) => {
    if (response.error) return;
    (response.data || []).forEach((row) => {
      if (!groupOf.has(row.athlete_id)) groupOf.set(row.athlete_id, ROSTER_GROUP_KEYS[index]);
    });
  });
  const identity = new Map();
  (own.error ? [] : own.data || []).forEach((row) => {
    const { path, crop } = photoOf(row, appPath.get(row.id));
    identity.set(row.id, {
      ...crop, portrait_path: path,
      is_test: row.is_test === true,
      dormant_since: row.dormant_since || null
    });
  });
  return { identity, groupOf, grouped: groups.some((response) => !response.error) };
}

// The coach's front page: who needs a look, how Core is doing, and what was
// changed in the plans this week. Each part stands alone, and a part that could
// not be read says so (null) instead of rendering as an empty, reassuring list.
export async function loadTeamRead() {
  const [core, quiet] = await Promise.all([supabase.rpc('coach_core_read'), supabase.rpc('coach_gone_quiet_v1')]);
  return { core: core.error ? null : core.data, quiet: quiet.error ? null : quiet.data };
}

// Strength days live beside the running plan, not inside it. A week that shows only
// planned_sessions tells the coach an athlete is resting on the day they lift.
export async function loadStrengthWeek(athleteId, from, to) {
  const { data, error } = await supabase.rpc('coach_preview_strength_days', {
    p_athlete_id: athleteId, p_from: from, p_to: to
  });
  return error ? null : data?.days || [];
}

export async function loadPlanChanges(days = 7) {
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const { data, error } = await supabase.from('planned_session_versions')
    .select('id,athlete_id,planned_session_id,version_number,title,change_reason,created_at')
    .gte('created_at', since).order('created_at', { ascending: false }).limit(1000);
  return error ? null : data || [];
}

export async function loadCoachRoster(coachMemberships) {
  const athleteIds = coachMemberships.map((item) => item.athlete_id);
  if (!athleteIds.length) return [];
  const [
    attentionResponse, markResponse, checkpointResponse, confidenceResponse,
    ownedResponse, preferenceResponse, athleteMembershipResponse, inviteResponse,
    assignmentResponse, blockResponse, formReceiptResponse, forgeReceiptResponse,
    strengthMembersResponse, strengthGroupsResponse, draftBlocksResponse, who
  ] = await Promise.all([
    supabase.from('coach_attention').select('*').in('athlete_id', athleteIds)
      .order('priority').order('occurred_at', { ascending: false, nullsFirst: false }),
    supabase.from('athlete_marks').select('*').in('athlete_id', athleteIds).eq('active', true).eq('is_primary', true),
    supabase.from('mark_checkpoints').select('*').in('athlete_id', athleteIds).order('position'),
    supabase.from('mark_standing_confidence').select('*').in('athlete_id', athleteIds),
    // What they own, derived. athlete_marks.current_value is a stored copy that
    // drifts the moment anything is filed; this is computed from the pieces.
    supabase.from('athlete_continuous_owned').select('*').in('athlete_id', athleteIds),
    // Optional until the roster reconciliation migration is applied. A missing
    // preference table must not take the existing Console down during rollout.
    supabase.from('console_preferences').select('*').maybeSingle(),
    // Delivery status is a coach read, not an authorization shortcut. Never load
    // invite email here; the Console only needs whether the athlete has claimed.
    supabase.from('athlete_memberships').select('athlete_id,user_id,role,status,created_at')
      .in('athlete_id', athleteIds).eq('role', 'athlete'),
    supabase.from('access_invites').select('athlete_id,role,claimed_at,expires_at,created_at')
      .in('athlete_id', athleteIds).eq('role', 'athlete'),
    supabase.from('plan_assignments').select('athlete_id,plan_id,plan_version_id,block_id,starts_on,assigned_at')
      .in('athlete_id', athleteIds),
    supabase.from('training_blocks').select('athlete_id,name,status,source,plan_id,plan_version_id')
      .in('athlete_id', athleteIds).eq('status', 'active'),
    supabase.from('session_completions').select('athlete_id,source,filed_at,evidence_id')
      .in('athlete_id', athleteIds).eq('source', 'form').order('filed_at', { ascending: false }),
    supabase.from('forge_strength_receipts').select('athlete_id,program_id,received_at,receipt_id')
      .in('athlete_id', athleteIds).order('received_at', { ascending: false }),
    supabase.from('coach_strength_group_members').select('group_key,athlete_id,status')
      .in('athlete_id', athleteIds),
    supabase.from('coach_strength_groups').select('group_key,title,status,program_digest'),
    supabase.from('training_blocks').select('athlete_id,name,status,starts_on')
      .in('athlete_id', athleteIds).eq('status', 'draft'),
    loadRosterIdentity(athleteIds)
  ]);
  [
    attentionResponse, markResponse, checkpointResponse, confidenceResponse, ownedResponse,
    athleteMembershipResponse, inviteResponse, assignmentResponse, blockResponse,
    formReceiptResponse, forgeReceiptResponse,
    strengthMembersResponse, strengthGroupsResponse, draftBlocksResponse
  ].forEach(({ error }) => { if (error) throw error; });
  const attention = attentionResponse.data || [];
  // Ordered by what actually needs the coach, not by a stored priority column.
  const rows = coachMemberships.map((membership) => {
    const items = attention.filter((item) => item.athlete_id === membership.athlete_id);
    const athlete = membership.athletes;
    const face = who.identity.get(membership.athlete_id) || {};
    return {
      ...athlete,
      ...face,
      is_test: face.is_test === true || /-fixture$/.test(athlete?.slug || ''),
      roster_group: who.groupOf.get(membership.athlete_id) || null,
      roster_grouped: who.grouped,
      membership,
      attention: items,
      publicationQueue: publicationQueueForAthlete(membership.athlete_id, {
        members: strengthMembersResponse.data || [],
        groups: strengthGroupsResponse.data || [],
        draftBlocks: draftBlocksResponse.data || []
      }),
      topItem: items[0] || null,
      deliveryOverview: deliveryOverviewFor(athlete, {
        athleteMemberships: (athleteMembershipResponse.data || []).filter((item) => item.athlete_id === membership.athlete_id),
        invites: (inviteResponse.data || []).filter((item) => item.athlete_id === membership.athlete_id),
        assignments: (assignmentResponse.data || []).filter((item) => item.athlete_id === membership.athlete_id),
        blocks: (blockResponse.data || []).filter((item) => item.athlete_id === membership.athlete_id),
        formReceipts: (formReceiptResponse.data || []).filter((item) => item.athlete_id === membership.athlete_id),
        forgeReceipts: (forgeReceiptResponse.data || []).filter((item) => item.athlete_id === membership.athlete_id)
      }),
      mark: (() => {
        const mark = markResponse.data?.find((item) => item.athlete_id === membership.athlete_id) || null;
        const derived = (ownedResponse?.data || []).find((row) => row.athlete_id === membership.athlete_id);
        return mark
          ? {
              ...mark,
              // Derived wins. The stored column stays for anything still reading
              // it, but nothing on a surface should show a number a human typed.
              current_value: derived ? Number(derived.owned_mi) : mark.current_value,
              owned_from_segments: derived?.qualifying_segments ?? null,
              checkpoints: (checkpointResponse.data || []).filter((point) => point.mark_id === mark.id),
              confidence: (confidenceResponse.data || []).find((read) => read.mark_id === mark.id) || null
            }
          : null;
      })()
    };
  });
  const preferenceMissing = preferenceResponse.error
    && ['42P01', 'PGRST205'].includes(preferenceResponse.error.code);
  if (preferenceResponse.error && !preferenceMissing) throw preferenceResponse.error;
  const preference = preferenceResponse.data || null;
  if (!preference) return signPortraits(rows);
  const hidden = new Set(preference.hidden_athlete_ids || []);
  const visible = rows.filter((row) => !hidden.has(row.id));
  const position = new Map((preference.roster_order || []).map((id, index) => [id, index]));
  visible.sort((a, b) => (position.get(a.id) ?? 999) - (position.get(b.id) ?? 999)
    || a.first_name.localeCompare(b.first_name));
  // Roster order is stable. Attention sorts the queue, never the navigation:
  // tabs that rearrange themselves whenever an exception opens or closes teach
  // the coach that position means nothing, and the position is how you find
  // someone. The attention is shown on the tab instead of moving it.
  return signPortraits(visible);
}

export async function loadConsolePreferences() {
  const { data, error } = await supabase.from('console_preferences').select('*').maybeSingle();
  if (error && ['42P01', 'PGRST205'].includes(error.code)) return null;
  if (error) throw error;
  return data || null;
}

export async function saveConsolePreferences(patch) {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error('Sign in before changing Console preferences.');
  const { data: current, error: currentError } = await supabase.from('console_preferences')
    .select('*').eq('user_id', user.id).maybeSingle();
  if (currentError) throw currentError;
  const { data, error } = await supabase.from('console_preferences').upsert({
    user_id: user.id,
    roster_order: current?.roster_order || [],
    hidden_athlete_ids: current?.hidden_athlete_ids || [],
    rail_collapsed: current?.rail_collapsed || false,
    layout: current?.layout || {},
    ...patch,
    updated_at: new Date().toISOString()
  }).select('*').single();
  if (error) throw error;
  return data;
}

// THE BENCH. One column per athlete, and every column is composed to the same
// baselines: the race, the week, the goal, what was last run or is due today,
// what is next, the note, and the instrument.
//
// Deliberately NOT loadAthleteRecord per athlete. That is 26 queries each and 182
// for seven columns, and it would have been discovered in production. RLS already
// permits .in() across the athletes a coach holds, so the whole bench is one
// Promise.all of seven cross-athlete reads.
// Which rung a session would move, if any.
//
// A rung is a continuous run held in band for a distance the ladder is asking
// for — not a long run, not an interval set. Derived here from the components
// and the checkpoints because `planned_sessions` does not yet name the rung it
// establishes; when asks_checkpoint_id lands this reads the column
// instead and stops inferring.
export function rungFor(session, mark) {
  const rungs = (mark?.checkpoints || []).slice().sort((a, b) => a.position - b.position);
  const earned = rungs.filter((rung) => rung.state === 'reached');
  const opening = rungs[0];
  const nothingEarnedYet = earned.every((rung) => rung.id === opening?.id);

  // AUTHORED FIRST. A session says what it asks; it is not deduced from its
  // shape. Everything below this is the old inference, kept only for sessions
  // authored before the ask existed — and it cannot see W12's Saturday at all,
  // because that session has two work components (four easy, then twelve at the
  // band) and the inference requires exactly one.
  if (session?.asks_checkpoint_id) {
    const asked = rungs.find((rung) => rung.id === session.asks_checkpoint_id);
    if (!asked || asked.state === 'reached') return null;
    return { rung: asked, first: nothingEarnedYet };
  }

  const parts = (session?.currentVersion?.components || []).filter((part) => part.role === 'work');
  if (parts.length !== 1) return null;
  const work = parts[0];
  if (work.shape !== 'continuous' || work.pace_low_seconds == null || work.distance == null) return null;
  // A ceiling is not something you hold. The weekly easy budget is a single
  // continuous work component carrying a one-sided 8:45 and a distance, which
  // is the same shape as a rung — and Hope's cutback budget is exactly 10 miles,
  // so her easy running was reading as the session that would move her to the
  // ten-mile rung. Ownership needs a band with a floor to fall out of.
  if (work.pace_high_seconds == null) return null;
  const match = rungs.find((rung) => Math.abs(Number(rung.value) - Number(work.distance)) < 0.05);
  if (!match || match.state === 'reached') return null;
  // "First" means nothing above the opening rung has been earned yet — not
  // simply that this is the next unreached row. José's ladder marks 2.00 as
  // current, but no authored session anywhere is a continuous two miles in band,
  // so that rung cannot be moved and the five on 8 September really is the first
  // thing he can own.
  return { rung: match, first: nothingEarnedYet };
}

export async function loadCoachBench(coachMemberships, known = null) {
  const roster = known || await loadCoachRoster(coachMemberships);
  if (!roster.length) return [];
  const athleteIds = roster.map((entry) => entry.id);
  const today = new Date().toISOString().slice(0, 10);
  const windowStart = new Date(Date.now() - 60 * 86400000).toISOString();
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  const weekAhead = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

  const [blocksResponse, weeksResponse, completionsResponse] = await Promise.all([
    supabase.from('training_blocks').select('*').in('athlete_id', athleteIds).eq('status', 'active'),
    supabase.from('training_weeks').select('*').in('athlete_id', athleteIds).order('week_number'),
    // A recency window rather than a row cap. A flat limit means one athlete
    // filing heavily hides another athlete's last session entirely, and the
    // column would say "nothing filed" about someone who ran on Tuesday.
    supabase.from('session_completions').select('*').in('athlete_id', athleteIds)
      .gte('filed_at', windowStart).order('filed_at', { ascending: false })
  ]);
  [blocksResponse, weeksResponse, completionsResponse].forEach(({ error }) => { if (error) throw error; });

  const weeks = weeksResponse.data || [];
  // The current week is found from the WEEK's own dates, never from a session
  // date: a Saturday long run and a Sunday long run in one week fall into
  // different buckets the moment the session date is the key. And the dates
  // outrank training_weeks.state, which goes stale the day a week ends.
  const currentWeekFor = (athleteId) => {
    const mine = weeks.filter((week) => week.athlete_id === athleteId);
    return mine.find((week) => week.starts_on && week.ends_on && week.starts_on <= today && today <= week.ends_on)
      || mine.find((week) => week.state === 'in_progress')
      || mine.find((week) => week.state !== 'complete')
      || mine[0] || null;
  };

  // The week after, too. The brief looks seven days forward, and on a Friday or
  // a Sunday most of what is coming belongs to next week's rows.
  const nextWeekFor = (athleteId) => {
    const current = currentWeekFor(athleteId);
    if (!current) return null;
    return weeks.filter((week) => week.athlete_id === athleteId && week.week_number > current.week_number)
      .sort((a, b) => a.week_number - b.week_number)[0] || null;
  };
  const currentWeeks = athleteIds.map(currentWeekFor).filter(Boolean);
  const weekIds = currentWeeks.concat(athleteIds.map(nextWeekFor).filter(Boolean)).map((week) => week.id);
  let completions = completionsResponse.data || [];
  // Anyone silent for longer than the window still has a last session, and the
  // column should say what it was. One more query, only for those athletes.
  const silent = athleteIds.filter((id) => !completions.some((item) => item.athlete_id === id));
  if (silent.length) {
    // One row each, not one query with a shared limit: a shared limit lets the
    // athlete with the most history push the quieter one out of the result.
    const older = await Promise.all(silent.map((id) => supabase.from('session_completions')
      .select('*').eq('athlete_id', id).order('filed_at', { ascending: false }).limit(1)));
    older.forEach(({ data, error }) => {
      if (error) throw error;
      completions = completions.concat(data || []);
    });
  }
  const latestIds = athleteIds
    .map((id) => completions.find((item) => item.athlete_id === id)?.id)
    .filter(Boolean);
  // Widened deliberately: the filing the bench shows is chosen further down, by
  // which prescription can be judged, and its pieces have to already be here.
  const candidateIds = athleteIds.flatMap((id) =>
    completions.filter((item) => item.athlete_id === id).slice(0, 6).map((item) => item.id));

  const [sessionsResponse, piecesResponse] = await Promise.all([
    weekIds.length
      ? supabase.from('planned_sessions').select('*').in('week_id', weekIds).order('position')
      : Promise.resolve({ data: [] }),
    candidateIds.length
      ? supabase.from('session_pieces').select('*').in('completion_id', candidateIds).order('position')
      : Promise.resolve({ data: [] })
  ]);
  [sessionsResponse, piecesResponse].forEach(({ error }) => { if (error) throw error; });

  const sessions = sessionsResponse.data || [];

  // Splits with no session attached tell you nothing. The filing usually points
  // at a week that is already behind us, so its title is fetched on its own.
  const filedAgainst = [...new Set(completions.map((item) => item.planned_session_id).filter(Boolean))];
  const pastResponse = filedAgainst.length
    ? await selectIn('planned_session_versions', 'planned_session_id', filedAgainst, 'version_number', false)
    : { data: [] };
  if (pastResponse.error) throw pastResponse.error;
  const versionFor = new Map();
  (pastResponse.data || []).forEach((row) => {
    if (!versionFor.has(row.planned_session_id)) versionFor.set(row.planned_session_id, row);
  });
  const pastVersionIds = [...versionFor.values()].map((row) => row.id);
  const pastPartsResponse = pastVersionIds.length
    ? await selectIn('planned_session_components', 'version_id', pastVersionIds, 'position')
    : { data: [] };
  if (pastPartsResponse.error) throw pastPartsResponse.error;
  versionFor.forEach((row) => {
    row.components = (pastPartsResponse.data || []).filter((part) => part.version_id === row.id);
  });
  const sessionIds = sessions.map((session) => session.id);
  const versionsResponse = sessionIds.length
    ? await selectIn('planned_session_versions', 'planned_session_id', sessionIds, 'version_number', false)
    : { data: [] };
  if (versionsResponse.error) throw versionsResponse.error;
  const versions = versionsResponse.data || [];
  const versionIds = versions.map((version) => version.id);
  const componentsResponse = versionIds.length
    ? await selectIn('planned_session_components', 'version_id', versionIds, 'position')
    : { data: [] };
  if (componentsResponse.error) throw componentsResponse.error;
  const components = componentsResponse.data || [];

  const withComponents = versions.map((version) => ({
    ...version,
    components: components.filter((part) => part.version_id === version.id)
      .sort((a, b) => a.position - b.position)
  }));

  return roster.map((entry) => {
    const block = (blocksResponse.data || []).find((item) => item.athlete_id === entry.id) || null;
    const currentWeek = currentWeekFor(entry.id);
    const mine = sessions.filter((session) => session.week_id === currentWeek?.id)
      .map((session) => ({
        ...session,
        currentVersion: withComponents.find((version) => version.planned_session_id === session.id) || null
      }));
    const mineFiled = completions.filter((item) => item.athlete_id === entry.id);
    // The last filing against KEY work. An easy run filed yesterday is true and
    // it is not the argument; the bench is for what the hard work said.
    // Preferred: the newest filing whose prescription carries a band, because
    // that is the one that can be judged. José filed twice on 25 August — a
    // banded 4 × 1 mi and an unbanded 4 × 1 km — and showing the second one gave
    // four paces with nothing to hold them against.
    const banded = (id) => (versionFor.get(id)?.components || [])
      .some((part) => part.role === 'work' && part.pace_low_seconds != null);
    const latest = mineFiled.find((item) => item.planned_session_id && banded(item.planned_session_id))
      || mineFiled.find((item) => item.planned_session_id && versionFor.has(item.planned_session_id))
      || mineFiled[0] || null;
    return {
      ...entry,
      block,
      currentWeek,
      weekCount: weeks.filter((week) => week.athlete_id === entry.id).length,
      // Today is a session scheduled today. Next is the next one after it, and
      // when nothing is due today the last filing is what the column shows.
      today: mine.find((session) => session.scheduled_on === today) || null,
      // The next KEY session, not the next session. Once easy running is authored
      // as a weekly budget, the very next thing on the calendar is usually an
      // easy run — true, and not what you open the bench to find out.
      // Across the week boundary, and chosen by WEIGHT rather than by date.
      //
      // On Friday 4 September the nearest key session was Sunday's ten-mile long
      // run, so that is what the bench showed. Tuesday the 8th is five miles
      // continuous in band — the first rung on the ownership ladder, the first
      // time either of them owns anything. Picking the nearer one buried the
      // most important session in their next ten days behind a long run.
      next: (() => {
        const coming = sessions
          .filter((session) => (session.week_id === currentWeek?.id || session.week_id === nextWeekFor(entry.id)?.id)
            && session.role === 'key' && session.scheduled_on && session.scheduled_on > today
            && session.scheduled_on <= weekAhead)
          .map((session) => ({ ...session, currentVersion: withComponents.find((v) => v.planned_session_id === session.id) || null }))
          .sort((a, b) => a.scheduled_on.localeCompare(b.scheduled_on));
        return coming.find((session) => rungFor(session, entry.mark)) || coming[0] || null;
      })(),
      latestCompletion: latest,
      latestVersion: latest?.planned_session_id ? versionFor.get(latest.planned_session_id) || null : null,
      // The judgeable filings, newest first, each with the prescription it was
      // run against and the pieces that came back. One session is an instance;
      // two is a pattern, and only this list can tell them apart.
      judgeable: mineFiled
        .filter((item) => item.planned_session_id && banded(item.planned_session_id))
        .slice(0, 4)
        .map((item) => ({
          completion: item,
          version: versionFor.get(item.planned_session_id),
          pieces: (piecesResponse.data || []).filter((piece) => piece.completion_id === item.id)
        })),
      // 6.1 owned means nothing without 13.1. The target is the top rung.
      markTarget: (() => {
        const rungs = entry.mark?.checkpoints || [];
        if (entry.mark?.target_value != null) return Number(entry.mark.target_value);
        return rungs.length ? Math.max(...rungs.map((rung) => Number(rung.value))) : null;
      })(),
      latestPieces: latest ? (piecesResponse.data || []).filter((piece) => piece.completion_id === latest.id) : [],
      // What the brief needs and the bench does not: everything filed in the
      // last seven days, and everything asked of them in the next seven.
      recentFilings: completions.filter((item) => item.athlete_id === entry.id && item.filed_at.slice(0, 10) >= weekAgo),
      coming: sessions.filter((session) => session.week_id === currentWeek?.id || session.week_id === nextWeekFor(entry.id)?.id)
        .filter((session) => session.scheduled_on && session.scheduled_on >= today && session.scheduled_on <= weekAhead)
        .map((session) => ({
          ...session,
          currentVersion: withComponents.find((version) => version.planned_session_id === session.id) || null
        }))
        .sort((a, b) => a.scheduled_on.localeCompare(b.scheduled_on)),
      nextWeek: nextWeekFor(entry.id)
    };
  });
}

export async function loadAttentionFor(athleteId) {
  const { data, error } = await supabase.from('coach_attention').select('*')
    .eq('athlete_id', athleteId).order('priority').order('occurred_at', { ascending: false, nullsFirst: false });
  if (error) throw error;
  return data || [];
}

export function publishedCalendarSessions(sessions) {
  return (sessions || []).filter(session => session.state === 'published' && !session.withdrawn_at);
}

export async function loadAthleteRecord(athleteId, { coach = false, blockId = null } = {}) {
  const queries = [
    supabase.from('athletes').select('*').eq('id', athleteId).single(),
    supabase.from('training_blocks').select('*').eq('athlete_id', athleteId).eq('status', 'active').maybeSingle(),
    supabase.from('training_weeks').select('*').eq('athlete_id', athleteId).order('week_number', { ascending: false }),
    supabase.from('planned_sessions').select('*').eq('athlete_id', athleteId).order('position'),
    selectCompleteAthleteHistory('planned_session_versions', athleteId, 'version_number', false),
    selectCompleteAthleteHistory('planned_session_components', athleteId, 'position'),
    supabase.from('athlete_baselines').select('*').eq('athlete_id', athleteId).order('captured_at', { ascending: false }),
    supabase.from('athlete_measurements').select('*').eq('athlete_id', athleteId)
      .order('measured_at', { ascending: false }).order('created_at', { ascending: false }),
    supabase.from('session_completions').select('*').eq('athlete_id', athleteId).order('filed_at', { ascending: false }),
    supabase.from('directions').select('*').eq('athlete_id', athleteId).in('delivery_state', ['published', 'delivered_externally']).order('published_at', { ascending: false }),
    supabase.from('reads').select('*').eq('athlete_id', athleteId).in('delivery_state', ['published', 'delivered_externally']).order('published_at', { ascending: false }),
    supabase.from('read_completions').select('*'),
    supabase.from('decisions').select('*').eq('athlete_id', athleteId).in('delivery_state', ['published', 'delivered_externally']).order('effective_on', { ascending: false }),
    supabase.from('athlete_marks').select('*').eq('athlete_id', athleteId).eq('active', true).order('is_primary', { ascending: false }),
    supabase.from('mark_signals').select('*').eq('athlete_id', athleteId).order('position'),
    supabase.from('mark_checkpoints').select('*').eq('athlete_id', athleteId).order('position'),
    supabase.from('mark_gate_conditions').select('*').eq('athlete_id', athleteId).order('position'),
    supabase.from('movement_reads').select('*').eq('athlete_id', athleteId).order('position'),
    supabase.from('support_prescriptions').select('*').eq('athlete_id', athleteId).eq('active', true).maybeSingle(),
    supabase.from('support_items').select('*').eq('athlete_id', athleteId).order('group_position').order('item_position'),
    // The three mechanical verdicts, and the pieces they were computed from. The
    // easy pace matters as much as the verdict: 10:01 is only evidence of resting
    // next to her own 8:48.
    supabase.from('session_verdicts').select('*').eq('athlete_id', athleteId),
    supabase.from('session_pieces').select('*').eq('athlete_id', athleteId).order('position'),
    supabase.from('mark_standing_judgments').select('*').eq('athlete_id', athleteId).order('created_at', { ascending: false }),
    supabase.from('mark_judgment_completions').select('*'),
    supabase.from('mark_confidence_reads').select('*').eq('athlete_id', athleteId).order('created_at', { ascending: false }),
    supabase.from('mark_confidence_completions').select('*'),
    supabase.from('completion_evidence').select('*').eq('athlete_id', athleteId).order('created_at'),
    // What confidence.v1 proposes and nobody has answered yet. Never a standing
    // score: the Console shows it as a number to review, and only a decision writes.
    supabase.from('mark_open_confidence_proposal').select('*').eq('athlete_id', athleteId)
      .order('created_at', { ascending: false }),
    // What the athlete said about a session, and what a rule found, kept as
    // different kinds of fact. The queue shows these through coach_attention,
    // which drops the exception's own id — and the id is what reviewing one
    // needs. So the rows are read directly.
    supabase.from('session_exception_state').select('*').eq('athlete_id', athleteId)
      .order('created_at', { ascending: false }),
    // The block's pace key, authored once rather than counted off the components.
    // Empty for a block that has not authored one, and the surface derives what
    // it can in that case.
    supabase.from('block_pace_bands').select('*').eq('athlete_id', athleteId).order('position'),
    // Standing facts. The newest per facet that nothing has superseded — what is
    // true about this athlete right now, as distinct from what happened.
    supabase.from('athlete_standing_observations').select('*').eq('athlete_id', athleteId)
      .order('observed_on', { ascending: false })
  ];

  if (coach) {
    queries.push(
      supabase.from('coach_tasks').select('*').eq('athlete_id', athleteId).is('resolved_at', null).maybeSingle(),
      supabase.from('coach_task_evidence').select('*').eq('athlete_id', athleteId).order('position'),
      supabase.from('coach_task_actions').select('*').eq('athlete_id', athleteId).order('position'),
      supabase.from('coach_private_notes').select('*').eq('athlete_id', athleteId).order('created_at', { ascending: false }),
      supabase.from('coach_admin_status').select('*').eq('athlete_id', athleteId).maybeSingle(),
      // What the athlete actually did in Forge: performed sets from native receipts.
      // Kept apart from session_completions, which are runs and other filed sessions.
      supabase.from('forge_strength_receipts').select('receipt_id,program_id,received_at,native_payload')
        .eq('athlete_id', athleteId).not('native_payload', 'is', null)
        .order('received_at', { ascending: false }).limit(10)
    );
  }

  // One number for the distance someone owns. The stored figure drifts the moment
  // anything is filed, and it had: Programming and the athlete page disagreed.
  const ownedRead = coach
    ? supabase.from('athlete_continuous_owned').select('owned_mi').eq('athlete_id', athleteId).maybeSingle()
    : null;
  const responses = await Promise.all(queries);
  // The Forge receipt read is supplementary evidence: if it is unavailable the record
  // must still load, so its error is not fatal (it renders as no receipts).
  const forgeIndex = coach ? queries.length - 1 : -1;
  responses.forEach(({ error }, index) => { if (error && index !== forgeIndex) throw error; });

  const [
    athleteResponse, blockResponse, weeksResponse, sessionsResponse, versionsResponse,
    componentsResponse, baselinesResponse, measurementsResponse, completionsResponse, directionsResponse, readsResponse,
    readLinksResponse, decisionsResponse, marksResponse, signalsResponse, checkpointsResponse,
    gatesResponse, movementResponse, supportResponse, supportItemsResponse,
    verdictsResponse, piecesResponse, judgmentsResponse, judgmentLinksResponse,
    confidenceResponse, confidenceLinksResponse, evidenceFilesResponse, proposalResponse,
    exceptionsResponse, paceBandsResponse, observationsResponse,
    taskResponse, evidenceResponse, actionsResponse, privateNotesResponse, adminResponse,
    forgeReceiptsResponse
  ] = responses;

  const components = result(componentsResponse.data, componentsResponse.error);
  const versions = result(versionsResponse.data, versionsResponse.error)
    .map((version) => ({
      ...version,
      components: components.filter((item) => item.version_id === version.id)
        .sort((a, b) => a.position - b.position)
    }));
  const sessions = result(sessionsResponse.data, sessionsResponse.error).map((session) => ({
    ...session,
    versions: versions.filter((version) => version.planned_session_id === session.id),
    currentVersion: versions.find((version) => version.planned_session_id === session.id) || null
  }));

  const marks = result(marksResponse.data, marksResponse.error).map((mark) => ({
    ...mark,
    signals: result(signalsResponse.data, signalsResponse.error).filter((item) => item.mark_id === mark.id),
    checkpoints: result(checkpointsResponse.data, checkpointsResponse.error).filter((item) => item.mark_id === mark.id),
    gates: result(gatesResponse.data, gatesResponse.error).filter((item) => item.mark_id === mark.id),
    evidence_surface_requirement: mark.evidence_surface_requirement || 'any'
  }));

  const primaryMark = marks.find((mark) => mark.is_primary) || marks[0] || null;
  const owned = ownedRead ? await ownedRead : null;
  if (primaryMark && owned && !owned.error && owned.data?.owned_mi != null) primaryMark.current_value = Number(owned.data.owned_mi);

  const task = taskResponse?.data || null;
  const { data: availableBlocks, error: blockListError } = await supabase.from('training_blocks')
    .select('*').eq('athlete_id', athleteId).in('status', ['active', 'scheduled'])
    .order('starts_on', { ascending: true });
  if (blockListError) throw blockListError;
  if (blockId && !coach) throw new Error('Only a signed-in coach can inspect a future block.');
  const selectedBlock = blockId
    ? (availableBlocks || []).find(block => block.id === blockId)
    : blockResponse.data;
  if (blockId && !selectedBlock) throw new Error('The requested block is unavailable to this coach.');
  const weeks = result(weeksResponse.data, weeksResponse.error)
    .filter(week => week.block_id === selectedBlock?.id);
  const blockSessions = sessions.filter(session => weeks.some(week => week.id === session.week_id));
  // Keep cancelled and replaced versions for completions/history, but never
  // offer withdrawn prescriptions as current work in the coach calendar.
  const calendarSessions = publishedCalendarSessions(blockSessions);
  // "Current" is the week in progress, or the one today falls inside — not the
  // highest week number, which becomes week 8 the moment a block is authored ahead.
  const today = new Date().toISOString().slice(0, 10);
  // The CALENDAR first, the stored state second. `in_progress` is set by hand and
  // nothing in the app has ever moved it: on 2 September every athlete's week 1
  // still said in_progress three days after it ended, so both surfaces called
  // week 1 current and drew last week's sessions as this week's work. Dates are a
  // fact; the state column is an opinion nobody is maintaining.
  const currentWeek =
    weeks.find((week) => week.starts_on && week.ends_on && week.starts_on <= today && today <= week.ends_on)
    || weeks.find((week) => week.state === 'in_progress')
    || weeks.slice().sort((a, b) => a.week_number - b.week_number).find((week) => week.state !== 'complete')
    || weeks[0] || null;
  const nextWeek = currentWeek
    ? weeks.filter((week) => week.week_number > currentWeek.week_number)
        .sort((a, b) => a.week_number - b.week_number)[0] || null
    : null;
  const [signedAthlete] = await signPortraits([athleteResponse.data || {}]);

  return {
    athlete: signedAthlete,
    block: selectedBlock,
    availableBlocks: availableBlocks || [],
    weeks,
    currentWeek,
    nextWeek,
    // Sessions belong to a week. Rendering them unfiltered puts the whole block
    // on one screen the moment more than one week exists.
    currentSessions: currentWeek ? calendarSessions.filter((item) => item.week_id === currentWeek.id) : calendarSessions,
    sessionsByWeek: weeks.reduce((map, week) => {
      map[week.id] = calendarSessions.filter((item) => item.week_id === week.id);
      return map;
    }, {}),
    nextSessions: nextWeek ? calendarSessions.filter((item) => item.week_id === nextWeek.id) : [],
    sessions: blockSessions,
    baselines: result(baselinesResponse.data, baselinesResponse.error),
    measurements: result(measurementsResponse.data, measurementsResponse.error),
    completions: result(completionsResponse.data, completionsResponse.error),
    directions: result(directionsResponse.data, directionsResponse.error),
    reads: result(readsResponse.data, readsResponse.error).map((read) => ({
      ...read,
      completionIds: result(readLinksResponse.data, readLinksResponse.error)
        .filter((link) => link.read_id === read.id).map((link) => link.completion_id)
    })),
    decisions: result(decisionsResponse.data, decisionsResponse.error),
    marks,
    paceBands: result(paceBandsResponse.data, paceBandsResponse.error),
    observations: result(observationsResponse.data, observationsResponse.error),
    primaryMark,
    movementReads: result(movementResponse.data, movementResponse.error),
    support: supportResponse.data,
    supportItems: result(supportItemsResponse.data, supportItemsResponse.error),
    verdicts: result(verdictsResponse.data, verdictsResponse.error),
    confidenceReads: result(confidenceResponse.data, confidenceResponse.error).map((read) => ({
      ...read,
      completionIds: result(confidenceLinksResponse.data, confidenceLinksResponse.error)
        .filter((link) => link.read_id === read.id).map((link) => link.completion_id)
    })),
    evidenceFiles: await signEvidence(result(evidenceFilesResponse.data, evidenceFilesResponse.error)),
    // The newest proposal nobody has answered. One per mark by construction, so the
    // primary mark's is the one the instrument shows.
    confidenceProposal: result(proposalResponse.data, proposalResponse.error)[0] || null,
    pieces: result(piecesResponse.data, piecesResponse.error),
    exceptions: result(exceptionsResponse.data, exceptionsResponse.error),
    judgments: result(judgmentsResponse.data, judgmentsResponse.error).map((judgment) => ({
      ...judgment,
      completionIds: result(judgmentLinksResponse.data, judgmentLinksResponse.error)
        .filter((link) => link.judgment_id === judgment.id).map((link) => link.completion_id)
    })),
    task,
    taskEvidence: task ? result(evidenceResponse?.data, evidenceResponse?.error).filter((item) => item.task_id === task.id) : [],
    taskActions: task ? result(actionsResponse?.data, actionsResponse?.error).filter((item) => item.task_id === task.id) : [],
    privateNotes: result(privateNotesResponse?.data, privateNotesResponse?.error),
    adminStatus: adminResponse?.data || null,
    forgeReceipts: coach && !forgeReceiptsResponse?.error ? result(forgeReceiptsResponse?.data, null) : []
  };
}

// A future block is a published coach-authored container, not a replacement
// for the currently active plan. Dated activation is handled by the database.
export async function authorInitialTrainingBlock(payload) {
  if (!payload?.athleteId || !payload?.name?.trim() || !payload?.startsOn ||
      !Number.isInteger(payload?.totalWeeks) || payload.totalWeeks < 1 || payload.totalWeeks > 24) {
    throw new Error('Choose the athlete, name, start date, and 1–24 weeks for their first block.');
  }
  const { data: blockId, error } = await supabase.rpc('author_initial_training_block', {
    p_athlete_id: payload.athleteId,
    p_name: payload.name.trim(),
    p_purpose: payload.purpose,
    p_total_weeks: payload.totalWeeks,
    p_starts_on: payload.startsOn,
    p_race_on: payload.raceOn || null,
    p_race_name: payload.raceName?.trim() || null,
    p_race_place: payload.racePlace?.trim() || null,
    p_goal_statement: payload.goalStatement?.trim() || null,
    p_week_starts_on: payload.weekStartsOn
  });
  if (error) throw error;
  const [block, weeks] = await Promise.all([
    supabase.from('training_blocks').select('id,athlete_id,status,name,starts_on,total_weeks')
      .eq('id', blockId).eq('athlete_id', payload.athleteId).maybeSingle(),
    supabase.from('training_weeks').select('id,week_number,starts_on')
      .eq('block_id', blockId).eq('athlete_id', payload.athleteId).order('week_number')
  ]);
  if (block.error || weeks.error || !['active', 'scheduled'].includes(block.data?.status) ||
      block.data?.starts_on !== payload.startsOn || weeks.data?.length !== payload.totalWeeks ||
      weeks.data?.[0]?.week_number !== 1) {
    throw new Error('The first block may be saved, but its dated weeks were not fully verified. Reload before trying again.');
  }
  return { id: blockId, block: block.data, weeks: weeks.data,
    sourceReadbackVerified: true, athleteFeedVerified: false, nativeDeviceVerified: false };
}

export async function scheduleTrainingBlock(payload) {
  if (!payload?.athleteId || !payload?.name?.trim() || !payload?.startsOn ||
      !Number.isInteger(payload?.totalWeeks) || payload.totalWeeks < 1 || payload.totalWeeks > 24) {
    throw new Error('Select an athlete, name, start date, and 1–24 weeks.');
  }
  const { data: blockId, error } = await supabase.rpc('schedule_training_block', {
    p_athlete_id: payload.athleteId,
    p_name: payload.name.trim(),
    p_purpose: payload.purpose,
    p_total_weeks: payload.totalWeeks,
    p_starts_on: payload.startsOn,
    p_race_on: payload.raceOn || null,
    p_race_name: payload.raceName?.trim() || null,
    p_race_place: payload.racePlace?.trim() || null,
    p_goal_statement: payload.goalStatement?.trim() || null,
    p_week_starts_on: payload.weekStartsOn
  });
  if (error) throw error;
  // A write can succeed even when its response/readback fails. Never retry it
  // blindly; the duplicate guard protects the previous active block.
  const [blockResponse, weekResponse] = await Promise.all([
    supabase.from('training_blocks').select('id,athlete_id,status,name,starts_on,total_weeks')
      .eq('id', blockId).eq('athlete_id', payload.athleteId).maybeSingle(),
    supabase.from('training_weeks').select('id,block_id,week_number,starts_on')
      .eq('block_id', blockId).eq('athlete_id', payload.athleteId)
      .order('week_number')
  ]);
  if (blockResponse.error || weekResponse.error ||
      blockResponse.data?.status !== 'scheduled' ||
      blockResponse.data?.starts_on !== payload.startsOn ||
      weekResponse.data?.length !== payload.totalWeeks) {
    throw new Error('The block may have been saved, but verification was incomplete. Reload the athlete before attempting another write.');
  }
  return { id: blockId, block: blockResponse.data, weeks: weekResponse.data,
    sourceReadbackVerified: true, athleteFeedVerified: false, nativeDeviceVerified: false };
}

export async function fileSession(payload, evidenceFile = null) {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error('Sign in before filing a session.');

  const { data: completion, error } = await supabase
    .from('session_completions')
    .insert({
      athlete_id: payload.athleteId,
      planned_session_id: payload.plannedSessionId || null,
      status: payload.status,
      actual_distance: payload.actualDistance || null,
      distance_unit: payload.distanceUnit || 'mi',
      duration_seconds: payload.durationSeconds || null,
      felt: payload.felt || null,
      knee_during: payload.kneeDuring || null,
      knee_after: payload.kneeAfter || null,
      recovered_next_day: payload.recoveredNextDay,
      athlete_note: payload.athleteNote || null,
      strava_url: payload.stravaUrl || null,
      source: 'athlete',
      filed_by: user.id
    })
    .select('*')
    .single();
  if (error) throw error;

  if (evidenceFile) await uploadEvidence(payload.athleteId, completion.id, evidenceFile, user.id);
  return completion;
}

export async function updateCompletion(completionId, payload) {
  const { data, error } = await supabase
    .from('session_completions')
    .update({
      status: payload.status,
      actual_distance: payload.actualDistance || null,
      distance_unit: payload.distanceUnit || 'mi',
      duration_seconds: payload.durationSeconds || null,
      felt: payload.felt || null,
      knee_during: payload.kneeDuring || null,
      knee_after: payload.kneeAfter || null,
      recovered_next_day: payload.recoveredNextDay,
      athlete_note: payload.athleteNote || null,
      strava_url: payload.stravaUrl || null
    })
    .eq('id', completionId)
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

async function uploadEvidence(athleteId, completionId, file, userId) {
  const extension = String(file.name || 'evidence').split('.').pop().replace(/[^a-z0-9]/gi, '').toLowerCase() || 'bin';
  const path = `${athleteId}/${userId}/${completionId}/${crypto.randomUUID()}.${extension}`;
  const { error: uploadError } = await supabase.storage.from('session-evidence').upload(path, file, { upsert: false });
  if (uploadError) throw uploadError;
  const { error } = await supabase.from('completion_evidence').insert({
    athlete_id: athleteId,
    completion_id: completionId,
    storage_path: path,
    created_by: userId
  });
  if (error) throw error;
}

export async function resolveCoachTask(taskId, actionId = null, custom = null) {
  const { data, error } = await supabase.rpc('resolve_coach_task', {
    target_task_id: taskId,
    target_action_id: actionId,
    custom_athlete_text: custom?.athleteText || null,
    custom_rationale: custom?.rationale || null
  });
  if (error) throw error;
  return data;
}

// Reviewing an athlete's report. The exception itself is immutable; the workflow
// beside it is an append-only ledger, and every move names who made it and why.
// This is what makes filing a read actually clear the item off the bench.
export async function setExceptionStatus(exceptionId, status, reason) {
  if (!String(reason || '').trim()) throw new Error('Closing a report needs your reason.');
  const { error } = await supabase.rpc('set_exception_status', {
    p_exception_id: exceptionId, p_status: status, p_reason: String(reason).trim()
  });
  if (error) throw error;
}

// The only write any surface has on `athletes`. Uploads the file under the
// athlete's own folder — the prefix the storage policy authorises on — and then
// points the row at it. Two steps, and the row is written second: a pointer to a
// file that failed to upload is worse than a file nobody points at.
export async function savePortrait(athleteId, file, crop = {}) {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error('Sign in before setting a portrait.');

  let path = null;
  if (file) {
    const extension = String(file.name || 'portrait').split('.').pop()
      .replace(/[^a-z0-9]/gi, '').toLowerCase() || 'jpg';
    path = `${athleteId}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from('athlete-portraits')
      .upload(path, file, { upsert: false, contentType: file.type || 'image/jpeg' });
    if (error) throw error;
  }

  const { error } = await supabase.rpc('set_athlete_portrait', {
    p_athlete_id: athleteId,
    p_path: path,
    p_x: crop.x ?? null,
    p_y: crop.y ?? null,
    p_zoom: crop.zoom ?? null,
    p_exposure: crop.exposure ?? null,
    p_contrast: crop.contrast ?? null,
    p_grade: crop.grade ?? null,
    p_clear: crop.clear === true
  });
  if (error) throw error;
  return path;
}

// Portraits are signed for the same reason session evidence is: a face is not
// public. An hour is longer than a read and shorter than a shared link being
// worth anything, and the bench re-signs when the tab comes back into view.
//
// Degrades to no portrait rather than throwing. The columns and the bucket may
// not exist yet, and an athlete without a photograph is a monogram.
// A signed URL carries a fresh token every time it is minted, and a fresh string
// in an <img src> is a fresh download: the photograph blanks, then redraws. The
// portraits were "appearing and disappearing" on every navigation because every
// navigation re-signed them, not because anything was expiring. So a path is
// signed once and the same string is handed back until the signature is nearly
// spent. The browser then sees the same src it already has, and does nothing.
const PORTRAIT_SIGNED_FOR = 3600;
const PORTRAIT_RESIGN_WITHIN = 300;
const signedPortraits = new Map();

export async function signPortraits(athletes) {
  const now = Date.now();
  const fresh = (path) => {
    const held = signedPortraits.get(path);
    return held && held.expires - now > PORTRAIT_RESIGN_WITHIN * 1000 ? held.url : null;
  };
  const paths = [...new Set(athletes.map((athlete) => athlete.portrait_path).filter(Boolean))];
  const wanted = paths.filter((path) => !publicPortraitUrl(path) && !fresh(path));
  if (wanted.length) {
    const { data, error } = await supabase.storage.from('athlete-portraits')
      .createSignedUrls(wanted, PORTRAIT_SIGNED_FOR);
    if (!error) {
      (data || []).forEach((item) => {
        if (item.signedUrl) signedPortraits.set(item.path, { url: item.signedUrl, expires: now + PORTRAIT_SIGNED_FOR * 1000 });
      });
    }
  }
  const byPath = new Map(paths.map((path) => [path, publicPortraitUrl(path) || fresh(path)]).filter(([, url]) => url));
  // A pointer that exists and could not be signed is not the same state as no
  // photograph. The monogram is drawn for both, but only one of them is a fault.
  return athletes.map((athlete) => ({
    ...athlete,
    portraitUrl: athlete.portrait_path ? byPath.get(athlete.portrait_path) || null : null,
    portraitUnreachable: Boolean(athlete.portrait_path) && !byPath.get(athlete.portrait_path)
  }));
}

// A standing fact, written the way a judgment is written: sourced, dated, and
// superseding rather than overwriting. WHAT HELPS for a runner and WHAT I'M
// SEEING for a strength athlete are the same object, which is why the facets are
// deliberately small and shared.
export async function addObservation({ athleteId, facet, source, observation, direction, supersedes, observedOn, evidenceCompletionIds }) {
  if (!athleteId || !['body','capacity','practice','helps','aspiration','means','pattern'].includes(facet))
    throw new Error('Choose a verified athlete and observation facet.');
  if (!['athlete_reported','coach_observed','system_detected'].includes(source))
    throw new Error('Identify who supplied the observation.');
  const original = String(observation || '').trim();
  if (!original || original.length > 2000) throw new Error('Preserve a nonempty source observation (up to 2,000 characters).');
  if (observedOn && !/^\d{4}-\d{2}-\d{2}$/.test(observedOn)) throw new Error('Use an exact observation date.');
  if (evidenceCompletionIds && (!Array.isArray(evidenceCompletionIds) || evidenceCompletionIds.length > 12))
    throw new Error('Evidence links must be a bounded list.');
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error('Sign in as an authorized coach before recording feedback.');
  // An agent may receive the same screenshot twice. Recheck the exact source
  // observation before inserting; the database remains the canonical owner.
  if (observedOn) {
    const existing = await supabase.from('athlete_observations').select('id')
      .eq('athlete_id', athleteId).eq('facet', facet).eq('source', source)
      .eq('observed_on', observedOn).eq('observation', original).limit(1);
    if (existing.error) throw existing.error;
    if (existing.data?.length) return { id: existing.data[0].id, alreadyPresent: true };
  }
  const { data, error } = await supabase.from('athlete_observations').insert({
    athlete_id: athleteId,
    facet,
    source,
    observation: original,
    direction: direction || null,
    supersedes: supersedes || null,
    ...(observedOn ? { observed_on: observedOn } : {}),
    ...(evidenceCompletionIds ? { evidence_completion_ids: evidenceCompletionIds } : {}),
    authored_by: user.id
  }).select('*').single();
  if (error) throw error;
  return data;
}

export async function addPrivateNote(athleteId, body) {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  const { data, error } = await supabase.from('coach_private_notes').insert({
    athlete_id: athleteId,
    body: String(body || '').trim(),
    authored_by: user.id
  }).select('*').single();
  if (error) throw error;
  return data;
}

export async function addAthleteMeasurement({ athleteId, measurementType, value, unit, measuredAt, method, source }) {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error('Sign in before adding a measurement.');
  const { data, error } = await supabase.from('athlete_measurements').insert({
    athlete_id: athleteId,
    measurement_type: measurementType,
    value: Number(value),
    unit,
    measured_at: measuredAt,
    method: String(method || '').trim() || null,
    source: String(source || '').trim(),
    authored_by: user.id
  }).select('*').single();
  if (error) throw error;
  return data;
}

export async function createDirection(payload) {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  const { data, error } = await supabase.from('directions').insert({
    athlete_id: payload.athleteId,
    planned_session_id: payload.plannedSessionId,
    protected_variable: payload.protectedVariable,
    movable_variable: payload.movableVariable || null,
    stop_or_change_if: payload.stopOrChangeIf || null,
    priority_targets: payload.priorityTargets,
    execution_context: payload.executionContext || {},
    athlete_text: payload.athleteText,
    delivery_state: payload.deliveryState || 'published',
    delivered_wording: payload.deliveredWording || null,
    authored_by: user.id,
    published_at: new Date().toISOString()
  }).select('*').single();
  if (error) throw error;
  return data;
}

export async function publishReviewAndDirection(payload) {
  const priorityTargets = (payload.priorityTargets || []).filter(Boolean);
  const { data, error } = await supabase.rpc('publish_review_and_direction', {
    p_athlete_id: payload.athleteId,
    p_completion_ids: payload.completionIds,
    p_read_athlete_text: payload.readAthleteText,
    p_question_answered: payload.questionAnswered,
    p_planned_session_id: payload.plannedSessionId,
    p_direction_athlete_text: payload.directionAthleteText,
    p_protected_variable: payload.protectedVariable,
    p_movable_variable: payload.movableVariable || null,
    p_stop_or_change_if: payload.stopOrChangeIf || null,
    p_priority_targets: priorityTargets.length ? priorityTargets : [payload.protectedVariable],
    p_execution_context: payload.executionContext || {},
    p_delivery_state: payload.deliveryState || 'published',
    p_read_delivered_wording: payload.readDeliveredWording || null,
    p_direction_delivered_wording: payload.directionDeliveredWording || null,
    p_existing_read_id: payload.existingReadId || null
  });
  if (error) throw error;
  return data;
}

export async function createRead(payload) {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  const { data, error } = await supabase.from('reads').insert({
    athlete_id: payload.athleteId,
    athlete_text: payload.athleteText,
    question_answered: payload.questionAnswered,
    delivery_state: payload.deliveryState || 'published',
    delivered_wording: payload.deliveredWording || null,
    authored_by: user.id,
    published_at: new Date().toISOString()
  }).select('*').single();
  if (error) throw error;
  if (payload.completionIds?.length) {
    const { error: linkError } = await supabase.from('read_completions').insert(
      payload.completionIds.map((completionId) => ({ read_id: data.id, completion_id: completionId }))
    );
    if (linkError) throw linkError;
  }
  return data;
}

export async function publishRecordExcerpt(payload) {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  const { data: previous, error: previousError } = await supabase
    .from('record_publications')
    .select('revision')
    .eq('publication_slug', payload.publicationSlug)
    .order('revision', { ascending: false })
    .limit(1);
  if (previousError) throw previousError;
  const revision = (previous?.[0]?.revision || 0) + 1;
  const { data, error } = await supabase.from('record_publications').insert({
    athlete_id: payload.athleteId,
    publication_slug: payload.publicationSlug,
    revision,
    athlete_display_name: payload.athleteDisplayName,
    headline: payload.headline,
    mark_label: payload.markLabel,
    mark_value: payload.markValue,
    summary: payload.summary,
    consent_recorded_at: payload.consentRecordedAt,
    consent_note: payload.consentNote,
    published_at: new Date().toISOString(),
    created_by: user.id
  }).select('*').single();
  if (error) throw error;
  return data;
}

export async function loadPublication(slug) {
  const { data, error } = await supabase
    .from('record_publications')
    .select('athlete_display_name, headline, mark_label, mark_value, summary, publication_slug, revision, published_at')
    .eq('publication_slug', slug)
    .not('published_at', 'is', null)
    .is('revoked_at', null)
    .order('revision', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

// Sign-in is passwordless, so there is no password to change. The email is the
// identity, and Supabase confirms a change from the new address before it
// takes effect.
export async function changeEmail(nextEmail, returnTo = '/athlete/') {
  const normalized = String(nextEmail || '').trim().toLowerCase();
  if (!normalized.includes('@')) throw new Error('Enter a valid email address.');
  const { error } = await supabase.auth.updateUser(
    { email: normalized },
    { emailRedirectTo: `${window.location.origin}/auth/record-callback/?return_to=${encodeURIComponent(returnTo)}` }
  );
  if (error) throw error;
  return normalized;
}

// Authoring a key session. Until now this only happened in SQL migrations, which
// meant every Tuesday cost a deploy. A session is a planned_session plus its first
// version; revising it appends a version rather than editing one, so the band a
// verdict was judged against is still there after the band moves.
// Authoring and revising both go through the database now, not through two
// inserts from here.
//
// The reason is `planned_session_components`. It is the prescription, and until
// today no JavaScript in this repository wrote it — so a revision changing the
// reps wrote a new version row and left the typed anatomy untouched, and every
// surface rendering structure from components carried on describing the old work
// under the new name. Silently. `revise_session` writes both or neither.
//
// Two smaller things came with it. The version number is assigned server-side,
// so a read-then-write race between two revisions is gone. And components travel
// with pace in SECONDS; the text columns are derived in the database, which ends
// the two-representations problem at the door rather than downstream.
//
// `components` omitted means "I did not touch the structure" and the previous
// version's anatomy is carried forward. An explicit [] means the session has no
// typed structure. Those are different statements and the RPC keeps them apart.
// Create or reuse an access reservation through the authenticated, coach-scoped RPC.
// This is not an Auth user, a claimed membership, or an email delivery receipt.
export async function canAuthorCoachAthletes() {
  // Omit p_user_id: the server checks the signed-in identity, never an ID
  // supplied by this page. The writer independently repeats the same guard.
  const { data, error } = await supabase.rpc('is_active_coaching_administrator');
  if (error) throw error;
  return data === true;
}

export async function createCoachAthlete(payload, currentRoster = []) {
  const athlete = normalizeNewAthlete(payload);
  const duplicate = existingAthleteMatch(currentRoster, athlete);
  if (duplicate) {
    throw new Error(`An athlete named ${duplicate.display_name || duplicate.slug} is already in your roster. Open their record instead.`);
  }
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error('Sign in with your coach account before adding an athlete.');

  const { data: id, error } = await supabase.rpc('author_athlete', {
    p_slug: athlete.slug,
    p_display_name: athlete.displayName,
    p_first_name: athlete.firstName,
    p_program_name: athlete.programName,
    p_account_label: athlete.accountLabel,
    p_target_event: athlete.targetEvent,
    p_goal_label: athlete.goalLabel,
    p_delivery: 'app'
  });
  if (error) throw error;
  // The author RPC creates a coach membership in the same transaction.
  // Confirm both records under this actual session before claiming success.
  const [profile, membership] = await Promise.all([
    supabase.from('athletes').select('id,slug,display_name,first_name')
      .eq('id', id).maybeSingle(),
    supabase.from('athlete_memberships').select('athlete_id,user_id,role,status')
      .eq('athlete_id', id).eq('user_id', user.id).eq('role', 'coach').maybeSingle()
  ]);
  if (profile.error || membership.error || profile.data?.slug !== athlete.slug ||
      profile.data?.display_name !== athlete.displayName ||
      membership.data?.status !== 'active') {
    throw new Error('The athlete may have been created, but the coach record could not be verified. Reload the roster before trying again.');
  }
  return { id, slug: athlete.slug, email: athlete.email,
    sourceReadbackVerified: true, invitationReserved: false,
    planPublished: false, nativeDeviceVerified: false };
}

export async function createAthleteInvite(athleteId, email) {
  if (!athleteId) {
    throw new Error('Enter the athlete’s verified email address.');
  }
  const normalized = normalizeInviteEmail(email);
  const { data, error } = await supabase.rpc('coach_invite_create', {
    p_athlete_id: athleteId,
    p_email: normalized
  });
  if (error) throw error;
  return data;
}

// Coach-only activation: confirm the exact six published Glute Priority days
// before changing group metadata. Never infer native iOS delivery from this.
export async function activatePublishedGlutePriority() {
  const key = 'strength-sculpt02-glute-only';
  const { data: group, error: ge } = await supabase.from('coach_strength_groups')
    .select('status,forge_program_id,program_digest,weekly_days').eq('group_key', key).single();
  if (ge) throw ge;
  if (!['draft','active'].includes(group.status) || !group.program_digest || group.weekly_days?.length !== 2)
    throw new Error('Glute Priority source is not ready.');
  const { data: members, error: me } = await supabase.from('coach_strength_group_members')
    .select('athlete_id,status,planned_start_on').eq('group_key', key);
  if (me) throw me;
  if (members?.length !== 5 || members.some(m => !['planned','active'].includes(m.status) || !m.planned_start_on))
    throw new Error('Glute Priority roster differs from the approved five.');
  const plusDays = (start, offset) => {
    const d = new Date(start + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + offset);
    return d.toISOString().slice(0,10);
  };
  for (const member of members) {
    const { data: receipt, error: re } = await supabase.rpc('coach_preview_strength_days', {
      p_athlete_id: member.athlete_id, p_from: member.planned_start_on,
      p_to: plusDays(member.planned_start_on, 20)
    });
    if (re) throw re;
    if (receipt?.athlete_id !== member.athlete_id || receipt.days?.length !== 6)
      throw new Error('Coach feed identity/count mismatch.');
    for (let w = 0; w < 3; w++) for (const day of group.weekly_days) {
      const on = plusDays(member.planned_start_on, 7*w + Number(day.weekday));
      const matches = receipt.days.filter(d => d.scheduled_on === on
        && d.forge_program_id === group.forge_program_id
        && d.forge_program_digest === group.program_digest
        && d.title === day.session && Array.isArray(d.exercises) && d.exercises.length > 0);
      if (matches.length !== 1) throw new Error('Unverified strength day ' + on);
    }
  }
  const now = new Date().toISOString(), ids = members.map(m => m.athlete_id);
  const pending = members.filter(m => m.status === 'planned').map(m => m.athlete_id);
  if (pending.length) {
    const { data: updatedMembers, error: ue } = await supabase.from('coach_strength_group_members')
      .update({ status: 'active', updated_at: now }).eq('group_key', key)
      .eq('status', 'planned').in('athlete_id', pending).select('athlete_id');
    if (ue) throw ue;
    if (updatedMembers?.length !== pending.length) throw new Error('Incomplete activation. Review the queue.');
  }
  if (group.status === 'draft') {
    const { data: updatedGroup, error: ug } = await supabase.from('coach_strength_groups')
      .update({ status: 'active', updated_at: now }).eq('group_key', key)
      .eq('status', 'draft').select('group_key').single();
    if (ug) throw ug;
    if (updatedGroup?.group_key !== key) throw new Error('Group receipt mismatch.');
  }
  const { data: check, error: ce } = await supabase.from('coach_strength_group_members')
    .select('athlete_id,status').eq('group_key', key);
  if (ce) throw ce;
  if (check?.length !== ids.length || check.some(m => m.status !== 'active'))
    throw new Error('Activation readback failed.');
  return { activated: ids.length, alreadyActive: pending.length === 0 && group.status === 'active', coachFeedVerified: true, nativeDeviceVerified: false };
}

export async function authorSession(payload) {
  await preflightSessionPublication(payload);
  const { data, error } = await supabase.rpc('author_session', {
    p_athlete_id: payload.athleteId,
    p_week_id: payload.weekId,
    p_day_label: payload.dayLabel,
    p_title: payload.title,
    p_intent: payload.intent,
    p_scheduled_on: payload.scheduledOn || null,
    p_position: payload.position || null,
    p_prescribed_distance: payload.prescribedDistance || null,
    p_distance_unit: payload.prescribedDistance ? (payload.distanceUnit || 'mi') : null,
    p_prescribed_duration_minutes: payload.prescribedDurationMinutes || null,
    p_rpe_low: payload.rpeLow || null,
    p_rpe_high: payload.rpeHigh || null,
    p_components: payload.components ?? null,
    p_details: payload.details || null
  });
  if (error) throw error;
  return { id: data, publication: await readbackSessionPublication(data, payload) };
}

// What a session ASKS is authored, and a revision must not leave it stale. If
// the eight-mile session becomes six and the ask still points at rung eight, the
// ladder is waiting on a question nobody is going to put.
export async function setSessionAsk(plannedSessionId, checkpointId) {
  const { error } = await supabase
    .from('planned_sessions')
    .update({ asks_checkpoint_id: checkpointId })
    .eq('id', plannedSessionId);
  if (error) throw error;
}

export async function reviseSession(plannedSessionId, payload) {
  await preflightSessionPublication(payload, plannedSessionId);
  const previous = await currentVersion(plannedSessionId);
  // A blank intent keeps the sentence the session already had.
  if (!payload.intent) payload = { ...payload, intent: previous.intent };
  const { data, error } = await supabase.rpc('revise_session', revisionArguments(plannedSessionId, payload, previous));
  if (error) throw error;
  return { id: data, publication: await readbackSessionPublication(plannedSessionId, payload, data) };
}

// A date move keeps the authored session/version and creates a separate audit
// entry. The optional redundant run is withdrawn transactionally, never deleted.
export async function rescheduleSession(sessionId, expectedDate, targetDate, reason, withdrawSessionId = null) {
  const { data, error } = await supabase.rpc('coach_reschedule_planned_session', {
    p_session_id: sessionId,
    p_expected_date: expectedDate,
    p_target_date: targetDate,
    p_reason: reason,
    p_withdraw_session_id: withdrawSessionId
  });
  if (error) throw error;
  const { data: rows, error: readError } = await supabase.from('planned_sessions')
    .select('id,scheduled_on,day_label,state').in('id', [sessionId, withdrawSessionId].filter(Boolean));
  if (readError || !rows?.some(row => row.id === sessionId && row.scheduled_on === targetDate && row.state === 'published') ||
      (withdrawSessionId && !rows.some(row => row.id === withdrawSessionId && row.state === 'cancelled'))) {
    throw new Error('Rescheduling may have saved, but source readback failed. Refresh before retrying.');
  }
  return { ...data, sourceReadbackVerified: true, athleteFeedVerified: false, nativeDeviceVerified: false };
}

// The editorial queue is intentionally an authenticated coach-scoped RPC.
// Never directly select internal draft tables from the athlete browser token.
export async function loadCoachCopyReview() {
  const from = new Date().toISOString().slice(0, 10);
  const end = new Date(Date.now() + 120 * 86400000).toISOString().slice(0, 10);
  const { data, error } = await supabase.rpc('coach_copy_review', { p_from: from, p_to: end });
  if (error) throw error;
  if (data?.schema_version !== 1 || !Array.isArray(data.strength) || !Array.isArray(data.running)) {
    throw new Error('Editorial preview was not returned by the coach feed.');
  }
  return data;
}

export async function publishCoachEditorialCopy(strength, running) {
  const { data, error } = await supabase.rpc('coach_publish_editorial_copy', {
    p_strength: strength, p_running: running
  });
  if (error) throw error;
  return data;
}

// Coach-attested, duration-only strength filing. Separate from running
// completions and from native Forge receipts, which remain source-of-truth for
// actual sets and weights when they are eventually synced.
export async function loadCoachStrengthDays(athleteId) {
  // Strength-day table is intentionally not exposed for direct client reads.
  // This RPC confirms the signed-in user's active coach membership.
  const { data, error } = await supabase.rpc('coach_strength_duration_day_options', {
    p_athlete_id: athleteId
  });
  if (error) throw error;
  return (data || []).map((day) => ({
    id: day.strength_day_id,
    scheduled_on: day.scheduled_on,
    title: day.session_title,
    coachFiling: day.filed_at ? {
      duration_seconds: day.duration_seconds,
      duration_source: day.duration_source,
      filed_at: day.filed_at,
      superseded_by_strength_receipt_id: day.superseded_by_strength_receipt_id
    } : null
  }));
}

export async function fileCoachStrengthDuration({ athleteId, strengthDayId, durationSeconds, durationSource, privateNote }) {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error('Sign in before filing strength.');
  const { data: completionId, error } = await supabase.rpc('coach_file_strength_duration', {
    p_athlete_id: athleteId,
    p_strength_day_id: strengthDayId,
    p_duration_seconds: durationSeconds,
    p_duration_source: durationSource,
    p_private_note: privateNote || null
  });
  if (error) throw error;
  return completionId;
}

// Filing for an athlete. Same record as their own filing, marked coach_import so
// the source of a number is never in doubt. Pieces carry the splits the verdict
// reads; without them a session has a distance and no evidence.
export async function fileForAthlete(payload, pieces = [], evidenceFile = null) {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error('Sign in before filing.');

  // Through the RPC, not a direct insert. The coach insert policy is gone, so a
  // session and its pieces arrive together or not at all, and an agent filing
  // from a screenshot goes through exactly the same door.
  const { data: completionId, error } = await supabase.rpc('file_session', {
    p_athlete_id: payload.athleteId,
    p_status: payload.status,
    p_planned_session_id: payload.plannedSessionId || null,
    p_actual_distance: payload.actualDistance || null,
    p_distance_unit: payload.distanceUnit || 'mi',
    p_duration_seconds: payload.durationSeconds || null,
    p_rpe: payload.rpe || null,
    p_surface: payload.surface || null,
    p_temperature_f: payload.temperatureF || null,
    p_conditions: payload.conditions || null,
    p_athlete_note: payload.athleteNote || null,
    p_filed_at: payload.filedAt || null,
    p_pieces: pieces
  });
  if (error) throw error;

  if (evidenceFile) await uploadEvidence(payload.athleteId, completionId, evidenceFile, user.id);
  return { id: completionId };
}

// Editing a filed session. The audit trigger snapshots the previous values into
// completion_revisions, so a correction never destroys what was there before.
// Splits are replaced wholesale rather than diffed: a re-read of a screenshot is
// a new reading of the whole session, not an edit to one number.
export async function editFiledSession(completionId, payload, pieces = null) {
  // A correction always carries why. The audit trigger fires on the write and
  // cannot see a sentence the caller never sent, so the reason travels with the
  // change and is stamped onto every revision the change produced.
  if (!String(payload.reason || '').trim()) {
    throw new Error('A correction needs a reason. It is what makes the earlier reading legible later.');
  }
  const { error } = await supabase.rpc('correct_session', {
    p_completion_id: completionId,
    p_reason: payload.reason.trim(),
    p_status: payload.status || null,
    p_actual_distance: payload.actualDistance || null,
    p_duration_seconds: payload.durationSeconds || null,
    p_rpe: payload.rpe || null,
    p_surface: payload.surface || null,
    p_temperature_f: payload.temperatureF || null,
    p_conditions: payload.conditions || null,
    p_athlete_note: payload.athleteNote || null,
    p_filed_at: payload.filedAt || null,
    // null leaves the splits alone; an empty array says there are none.
    p_pieces: pieces
  });
  if (error) throw error;
}

// Brice's judgment of what a session did to the claim. The mechanical verdicts
// inform it; they never make it. Amending writes a new judgment naming the one it
// replaces, so the earlier reading stays legible.
export async function judgeClaim(payload) {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error('Sign in before judging.');
  if (!String(payload.reason || '').trim()) throw new Error('A judgment needs your reason.');

  const { data: judgment, error } = await supabase
    .from('mark_judgments')
    .insert({
      athlete_id: payload.athleteId,
      mark_id: payload.markId,
      direction: payload.direction,
      reason: payload.reason.trim(),
      supersedes: payload.supersedes || null,
      authored_by: user.id
    })
    .select('*')
    .single();
  if (error) throw error;

  if (payload.completionIds?.length) {
    const { error: linkError } = await supabase.from('mark_judgment_completions').insert(
      payload.completionIds.map((completionId) => ({ judgment_id: judgment.id, completion_id: completionId }))
    );
    if (linkError) throw linkError;
  }
  return judgment;
}

// Moving a rung. Advancing is Brice's call, never derived from a session landing
// in a band: an advance has to be earned, and a repeat is a decision he made.
// A rung moves two lawful ways: an authored progression rule fires on structured
// evidence, or Brice decides. Both are recorded, permanently, in an append only
// ledger beside the checkpoint. The current state is on the row; how it got there
// is in the ledger.
//
// Automatic movements are idempotent by construction. The unique index on
// (checkpoint, evidence, rule, rule version) makes a replayed filing a no-op, so
// FORM's offline queue retrying an upload cannot advance a rung twice.
const CHECKPOINT_SOURCES = ['automatic', 'coach', 'override'];
const CHECKPOINT_DECISIONS = ['advance', 'repeatDose', 'reduce', 'replace', 'hold'];

const CHECKPOINT_INTERPRETATIONS = ['pace', 'durability', 'load', 'environment', 'insufficient_evidence'];

export async function moveCheckpoint(checkpointId, state, provenance = {}) {
  const { source, decision = 'advance', reason, evidenceCompletionId, ruleId, ruleVersion,
          interpretation } = provenance;
  if (interpretation && !CHECKPOINT_INTERPRETATIONS.includes(interpretation)) {
    throw new Error('An interpretation is pace, durability, load, environment or insufficient evidence.');
  }
  if (!CHECKPOINT_SOURCES.includes(source)) {
    throw new Error('A rung cannot move without saying what moved it.');
  }
  if (!CHECKPOINT_DECISIONS.includes(decision)) {
    throw new Error('A rung moves by advance, repeatDose, reduce, replace or hold.');
  }
  if (!String(reason || '').trim()) {
    throw new Error('A rung that moves records why.');
  }
  if (source === 'automatic' && !(evidenceCompletionId && ruleId && ruleVersion)) {
    throw new Error('An automatic advance names its evidence and the rule version that fired.');
  }

  const { data: { user } } = await supabase.auth.getUser();
  const { data: before, error: readError } = await supabase
    .from('mark_checkpoints').select('id, athlete_id, mark_id, state')
    .eq('id', checkpointId).single();
  if (readError) throw readError;

  // The ledger first. If the movement is a replay the unique index rejects it and
  // the checkpoint is never touched, which is what makes reprocessing safe.
  const { error: ledgerError } = await supabase.from('mark_checkpoint_movements').insert({
    athlete_id: before.athlete_id,
    mark_id: before.mark_id,
    checkpoint_id: checkpointId,
    source,
    decision,
    previous_state: before.state,
    resulting_state: state,
    evidence_completion_id: evidenceCompletionId || null,
    rule_id: ruleId || null,
    rule_version: ruleVersion || null,
    interpretation: interpretation || null,
    reason: String(reason).trim(),
    moved_by: source === 'automatic' ? null : (user?.id || null)
  });
  if (ledgerError) {
    // 23505 is the idempotency index doing its job: this filing already moved
    // this rung through this rule. Not an error, and not a second movement.
    if (ledgerError.code === '23505') return { moved: false, reason: 'already applied' };
    throw ledgerError;
  }

  // A HOLD is a ruling that the rung did NOT move. Writing the filing onto the
  // checkpoint anyway would record the attempt that failed to establish it as
  // the evidence that established it — the ladder would cite its own refusal.
  // The movement ledger keeps the evidence for a hold; the checkpoint does not.
  const established = decision !== 'hold' && state !== before.state;
  const { error } = await supabase
    .from('mark_checkpoints')
    .update({
      state,
      source,
      moved_at: new Date().toISOString(),
      moved_by: source === 'automatic' ? null : (user?.id || null),
      ...(established ? { evidence_completion_id: evidenceCompletionId || null } : {})
    })
    .eq('id', checkpointId);
  if (error) throw error;
  return { moved: true };
}

// The bucket is private, so a stored path is not something a browser can render.
// Signed for an hour: long enough to read a session, short enough that a copied
// URL is not a standing key to an athlete's record.
async function signEvidence(rows) {
  if (!rows.length) return [];
  const paths = rows.filter((row) => row.storage_path).map((row) => row.storage_path);
  if (!paths.length) return rows;
  const { data, error } = await supabase.storage.from('session-evidence').createSignedUrls(paths, 3600);
  if (error) return rows;
  const byPath = new Map((data || []).map((item) => [item.path, item.signedUrl]));
  return rows.map((row) => ({ ...row, url: row.external_url || byPath.get(row.storage_path) || null }));
}

// Brice's confidence that the athlete gets the goal on the day, if this path
// continues. Authored, never calculated. It carries the reason and what would
// change it next, because a percentage travelling alone is the black box this was
// meant to avoid wearing a coach's name.
export async function setConfidence(payload) {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error('Sign in before setting confidence.');
  const score = Number(payload.score);
  if (!Number.isInteger(score) || score < 0 || score > 100) throw new Error('Confidence is a whole number from 0 to 100.');
  if (!String(payload.reason || '').trim()) throw new Error('A confidence needs your reason.');
  if (!String(payload.nextEvidence || '').trim()) throw new Error('Name the next thing that could change it.');

  const { data: read, error } = await supabase
    .from('mark_confidence_reads')
    .insert({
      athlete_id: payload.athleteId,
      mark_id: payload.markId,
      score,
      reason: payload.reason.trim(),
      next_evidence: payload.nextEvidence.trim(),
      intervene_if: String(payload.interveneIf || '').trim() || null,
      supersedes: payload.supersedes || null,
      authored_by: user.id
    })
    .select('*')
    .single();
  if (error) throw error;

  if (payload.completionIds?.length) {
    const { error: linkError } = await supabase.from('mark_confidence_completions').insert(
      payload.completionIds.map((completionId) => ({ read_id: read.id, completion_id: completionId }))
    );
    if (linkError) throw linkError;
  }
  return read;
}

// Whether the ladder is trusted to answer how far has become believable. Setting
// it to unknown changes no rung: the doubted rung stays exactly where it is, and
// so does everything under it, which is the point. Recorded append-only, because
// who stopped trusting a number is the thing the erasure destroyed.
export async function setEstablishedProofState(markId, state, reason) {
  if (!['derived', 'unknown'].includes(state)) throw new Error('Established proof is derived or unknown.');
  if (!String(reason || '').trim()) throw new Error('Say why the ladder is no longer answering.');
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Sign in before correcting established proof.');

  const { data: mark, error: readError } = await supabase
    .from('athlete_marks').select('id, athlete_id, established_proof_state').eq('id', markId).single();
  if (readError) throw readError;

  const { error: ledgerError } = await supabase.from('mark_proof_state_changes').insert({
    athlete_id: mark.athlete_id, mark_id: mark.id,
    previous_state: mark.established_proof_state, resulting_state: state,
    reason: String(reason).trim(), changed_by: user.id
  });
  if (ledgerError) throw ledgerError;

  const { error } = await supabase.from('athlete_marks')
    .update({ established_proof_state: state }).eq('id', markId);
  if (error) throw error;
  return { state };
}

// Accept, hold or override what the rule proposed.
//
// One call, because accepting is one transaction: the decision and the standing
// confidence it writes must not be able to exist without each other. The database
// refuses a superseded or stale proposal, so a coach cannot answer an argument that
// the evidence has already moved past.
export async function decideConfidence(proposalId, decision, score, reason) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Sign in before deciding confidence.');
  if (decision === 'override') {
    if (score === null || score === undefined || score === '') throw new Error('An override needs your number.');
    if (!String(reason || '').trim()) throw new Error('An override needs your reason.');
  }
  const { data, error } = await supabase.rpc('decide_confidence', {
    p_proposal_id: proposalId,
    p_decision: decision,
    p_score: decision === 'override' ? Number(score) : null,
    p_reason: decision === 'override' ? String(reason).trim() : null
  });
  if (error) throw new Error(error.message);
  return data;
}

// Proof coverage is not confidence. It is the furthest distance Brice has
// established, over the mark's target. Derived from authored checkpoint state
// only: a completion at eight miles proves nothing until he says it does.
export function proofCoverage(mark) {
  const target = Number(mark?.target_value);
  if (!target) return null;
  const established = (mark.checkpoints || [])
    .filter((point) => point.state === 'reached' || point.state === 'repeated')
    .reduce((furthest, point) => Math.max(furthest, Number(point.value) || 0), 0);
  return { established, target, percent: Math.round((established / target) * 100) };
}
