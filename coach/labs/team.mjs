// Team: the first thing the Console shows. Agents write most of what happens in
// here, so the page answers three questions for Brice in the time it takes to
// glance at it: does anyone need me, how is Core doing, and what was changed.
import { escapeHtml } from '/private/record.js';
import { coachRosterLabel } from '/private/render.js';
import { faceHtml } from '../roster.mjs';

const DAY = 86400000;
const noon = (iso) => new Date(`${String(iso).slice(0, 10)}T12:00:00`);
const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
// A timestamp becomes the reader's day; a plain date is already one.
const localDay = (value) => {
  if (!String(value).includes('T')) return String(value).slice(0, 10);
  const at = new Date(value);
  return `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
};
const daysFrom = (iso, today) => Math.round((noon(iso) - noon(today)) / DAY);

export function dayWords(value, today) {
  if (!value) return '';
  const iso = localDay(value);
  const away = daysFrom(iso, today);
  if (away === 0) return 'Today';
  if (away === -1) return 'Yesterday';
  if (away === 1) return 'Tomorrow';
  if (Math.abs(away) < 7) return noon(iso).toLocaleDateString('en-US', { weekday: 'long' });
  return noon(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function weekWords(logged, planned) {
  if (!planned && !logged) return 'Nothing planned';
  if (!planned) return `${logged} logged`;
  return logged >= planned ? `All ${planned} logged` : `${logged} of ${planned} logged`;
}

// What asks for him, most pressing first. One line per person: the strongest
// reason, never a stack of them.
export function needsALook(read, today) {
  if (!read) return null;
  const core = read.core?.core || null;
  const quiet = read.quiet?.quiet || null;
  if (!core && !quiet) return null;
  const rows = new Map();
  const add = (id, weight, text) => {
    if (!rows.has(id) || rows.get(id).weight < weight) rows.set(id, { id, weight, text });
  };
  (core || []).forEach((person) => {
    if (person.last_from_them && (!person.last_touch || person.last_from_them > person.last_touch)) {
      add(person.athlete_id, 100, `Wrote to you ${dayWords(person.last_from_them, today).replace(/^(Today|Yesterday)$/, (word) => word.toLowerCase())}`);
    }
    if (person.race && person.race.days <= 7) {
      add(person.athlete_id, 90 - person.race.days, `${person.race.name}, ${dayWords(person.race.on, today)}`);
    }
  });
  (quiet || []).forEach((person) => {
    const missed = person.missed_key ? `, ${plural(person.missed_key, 'key session')} missed` : '';
    add(person.athlete_id, 50 + Math.min(30, person.quiet_days || 30),
      person.quiet_days == null ? 'No run logged yet' : `${plural(person.quiet_days, 'day')} since a logged run${missed}`);
  });
  return [...rows.values()].sort((a, b) => b.weight - a.weight);
}

// Versions are written one session at a time; a decision is not. Rows that share a
// reason on the same day are one change, told once, with the people it reached.
export function groupChanges(rows, today) {
  if (!rows) return null;
  const batches = new Map();
  rows.forEach((row) => {
    const reason = String(row.change_reason || '').trim();
    const key = `${localDay(row.created_at)}|${reason}`;
    const batch = batches.get(key) || { reason, on: row.created_at, sessions: new Set(), athletes: new Map(), fresh: 0 };
    batch.sessions.add(row.planned_session_id);
    batch.athletes.set(row.athlete_id, (batch.athletes.get(row.athlete_id) || 0) + 1);
    if (row.version_number === 1) batch.fresh += 1;
    if (row.created_at > batch.on) batch.on = row.created_at;
    batches.set(key, batch);
  });
  return [...batches.values()].sort((a, b) => b.on.localeCompare(a.on))
    .map((batch) => ({ ...batch, day: dayWords(batch.on, today) }));
}

const unavailable = (what) => `<p class="tmQuiet">${escapeHtml(what)} could not be read just now.</p>`;

function lookHtml(rows, bySlugId, bench) {
  if (!rows) return unavailable('Who needs a look');
  const known = rows.filter((row) => bySlugId.has(row.id));
  if (!known.length) return '<p class="tmQuiet">Nothing needs you.</p>';
  return `<div class="tmLook">${known.slice(0, 6).map((row) => {
    const entry = bySlugId.get(row.id);
    return `<button type="button" class="tmPerson" data-slug="${escapeHtml(entry.slug)}">${faceHtml(entry)}
      <span><b>${escapeHtml(coachRosterLabel(entry, bench))}</b><small>${escapeHtml(row.text)}</small></span></button>`;
  }).join('')}</div>`;
}

function coreHtml(read, byId, bench, today) {
  const people = read?.core?.core;
  if (!people) return unavailable('Core');
  return `<div class="tmCore" role="table" aria-label="Core athletes">
    <div class="tmCore__head" role="row"><span role="columnheader">Athlete</span><span role="columnheader">Last seven days</span><span role="columnheader">Last run</span><span role="columnheader">Next race</span><span role="columnheader">Opened FORM</span></div>
    ${people.map((person) => {
      const entry = byId.get(person.athlete_id) || { first_name: person.first_name, slug: '' };
      return `<button class="tmCore__row" type="button" role="row" ${entry.slug ? `data-slug="${escapeHtml(entry.slug)}"` : 'disabled'}>
        <span class="tmCore__who" role="cell">${faceHtml(entry)}<b>${escapeHtml(coachRosterLabel(entry, bench))}</b></span>
        <span role="cell">${escapeHtml(weekWords(Number(person.logged_7) || 0, Number(person.planned_7) || 0))}</span>
        <span role="cell">${escapeHtml(person.last_ran ? dayWords(person.last_ran, today) : 'Not yet')}</span>
        <span role="cell">${person.race ? `${escapeHtml(person.race.name)}<small>${escapeHtml(dayWords(person.race.on, today))}</small>` : ''}</span>
        <span role="cell">${escapeHtml(person.last_open ? dayWords(person.last_open, today) : 'Not yet')}${
          person.app?.version ? `<small>${escapeHtml(person.app.version)}${person.app.build ? ` (${escapeHtml(person.app.build)})` : ''}</small>` : ''}</span>
      </button>`;
    }).join('')}
  </div>`;
}

export function changesHtml(rows, byId, today, { all = false } = {}) {
  if (rows === undefined) return '<p class="tmQuiet">Reading the plans.</p>';
  const batches = groupChanges(rows, today);
  if (!batches) return unavailable('Plan changes');
  const shown = batches.filter((batch) => [...batch.athletes.keys()].some((id) => byId.has(id) && !byId.get(id).is_test));
  if (!shown.length) return '<p class="tmQuiet">No plan changes this week.</p>';
  const visible = all ? shown : shown.slice(0, 6);
  return `<ol class="tmChanges">${visible.map((batch) => {
    const people = [...batch.athletes.keys()].map((id) => byId.get(id)).filter((entry) => entry && !entry.is_test);
    const names = people.slice(0, 3).map((entry) => entry.first_name);
    const rest = people.length - names.length;
    const who = rest ? `${names.join(', ')} and ${rest} more` : names.length > 1
      ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
    return `<li><span class="tmFaces">${people.slice(0, 3).map((entry) => faceHtml(entry)).join('')}</span>
      <div><p>${batch.reason ? escapeHtml(batch.reason) : '<i>No reason was written down</i>'}</p>
      <small>${escapeHtml(who)}, ${escapeHtml(plural(batch.sessions.size, 'session'))}</small></div>
      <time datetime="${escapeHtml(batch.on)}">${escapeHtml(batch.day)}</time></li>`;
  }).join('')}</ol>${shown.length > visible.length
    ? `<button class="textButton" type="button" data-all-changes>Show all ${shown.length} changes</button>` : ''}`;
}

export function teamHtml({ read, changes, bench, today, allChanges, nav }) {
  const byId = new Map(bench.map((entry) => [entry.id, entry]));
  return `<div class="ccWorkspace"><div class="ccContent tm">
    ${nav}
    <header class="tmHead"><h1>Team</h1><button class="textButton" type="button" data-refresh-team>Refresh</button></header>
    <section class="tmBlock"><h2>Needs a look</h2>${read === undefined ? '<p class="tmQuiet">Reading the team.</p>' : lookHtml(needsALook(read, today), byId, bench)}</section>
    <section class="tmBlock"><h2>Core</h2>${read === undefined ? '<p class="tmQuiet">Reading the team.</p>' : coreHtml(read, byId, bench, today)}</section>
    <section class="tmBlock" id="tmChanges"><h2>Changed in the plans this week</h2>${changesHtml(changes, byId, today, { all: allChanges })}</section>
  </div></div>`;
}
