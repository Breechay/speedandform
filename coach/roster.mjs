// The roster, once. Athletes and Programming show the same people in the same
// groups with the same faces, so there is one place that decides what a row is.
//
// Built for a hundred athletes: a column that scrolls, grouped the way Brice
// groups them, with the groups he works with open and the rest one tap away.
import { escapeHtml } from '/private/record.js';
import { coachRosterLabel, initials } from '/private/render.js';

export const GROUPS = [
  { key: 'core', label: 'Core', open: true },
  { key: 'active', label: 'Active', open: true },
  { key: 'strength', label: 'Strength', open: true },
  { key: 'foundations', label: 'Foundations', open: false },
  { key: 'everyone', label: 'Everyone else', open: false },
  { key: 'dormant', label: 'Dormant', open: false },
  { key: 'test', label: 'Test accounts', open: false }
];
const FROM_ROSTER = {
  'core-group': 'core', 'active-group': 'active', strength: 'strength', foundations: 'foundations'
};

// Brice's own list wins over the dormant flag: someone he put in Active is active.
export function groupOf(entry) {
  if (entry?.is_test) return 'test';
  if (entry?.roster_group && FROM_ROSTER[entry.roster_group]) return FROM_ROSTER[entry.roster_group];
  return entry?.dormant_since ? 'dormant' : 'everyone';
}

export function groupRoster(entries) {
  const grouped = entries.some((entry) => entry.roster_grouped !== false);
  return GROUPS.map((group) => ({ ...group, entries: entries.filter((entry) => groupOf(entry) === group.key) }))
    .filter((group) => group.entries.length)
    // If the rosters could not be read there is one honest list, not five wrong ones.
    .map((group) => (!grouped && group.key === 'everyone' ? { ...group, label: 'Athletes', open: true } : group));
}

export const coachedCount = (entries) => entries.filter((entry) => groupOf(entry) !== 'test').length;

// Which groups are open is a reading habit, kept in this browser only.
const OPEN_KEY = 'form-console-open-groups';
let openGroups = null;
function remembered() {
  if (openGroups) return openGroups;
  try { openGroups = JSON.parse(localStorage.getItem(OPEN_KEY) || 'null') || {}; } catch { openGroups = {}; }
  return openGroups;
}
function rememberGroup(key, open) {
  remembered()[key] = open;
  try { localStorage.setItem(OPEN_KEY, JSON.stringify(openGroups)); } catch {}
}

// The initials are always there and the photograph covers them once its pixels
// have arrived. It is never display:none while it loads: a lazy image that is not
// laid out is never fetched, which is how fifty faces stayed initials.
// A 38px circle does not need a 1,250px photograph. The host resizes site photos on
// request; if it cannot, the original is one error event away.
const small = (url) => (url.startsWith('/assets/')
  ? `/.netlify/images?url=${encodeURIComponent(url)}&w=160&q=80` : url);

export function faceHtml(entry, className = '') {
  return `<span class="face${className ? ` ${className}` : ''}${entry?.portraitUrl ? '' : ' face--plain'}"><span class="face__initial">${
    escapeHtml(initials(entry?.first_name || entry?.display_name))}</span>${entry?.portraitUrl
    ? `<img data-portrait="${escapeHtml(entry.slug)}" src="${escapeHtml(small(entry.portraitUrl))}" data-full="${escapeHtml(entry.portraitUrl)}" alt="" loading="lazy" decoding="async">` : ''}</span>`;
}

// Crops arrive as numbers and are written through the CSSOM: style-src is 'self'.
export function paintFaces(root, bySlug) {
  root.querySelectorAll('img[data-portrait]').forEach((img) => {
    const entry = bySlug.get(img.dataset.portrait);
    if (!img.dataset.watched) {
      img.dataset.watched = '1';
      img.addEventListener('load', () => { if (img.naturalWidth > 0) img.classList.add('has-photo'); });
      img.addEventListener('error', () => {
        img.classList.remove('has-photo');
        if (img.dataset.full && img.getAttribute('src') !== img.dataset.full) img.setAttribute('src', img.dataset.full);
      });
    }
    if (img.complete && img.naturalWidth > 0) img.classList.add('has-photo');
    // It may have failed before anyone was listening.
    else if (img.complete && img.dataset.full && img.getAttribute('src') !== img.dataset.full) img.setAttribute('src', img.dataset.full);
    if (!entry) return;
    img.style.setProperty('--px', `${entry.portrait_x ?? 50}%`);
    img.style.setProperty('--py', `${entry.portrait_y ?? 35}%`);
    img.style.setProperty('--pz', String(entry.portrait_zoom ?? 1));
  });
}

export function rosterHtml(entries, { activeSlug = null, attribute, line = () => '', className = '', nameClass = '' }) {
  return groupRoster(entries).map((group) => {
    const holdsActive = group.entries.some((entry) => entry.slug === activeSlug);
    const open = holdsActive || (remembered()[group.key] ?? group.open);
    return `<details class="ccGroup" data-group="${group.key}"${open ? ' open' : ''}>
      <summary>${escapeHtml(group.label)} <span>${group.entries.length}</span></summary>
      ${group.entries.map((entry) => {
        const under = line(entry);
        const on = entry.slug === activeSlug;
        return `<button class="ccAthlete${on ? ' active' : ''}${className ? ` ${className}` : ''}" type="button"
          data-slug="${escapeHtml(entry.slug)}" ${attribute ? attribute(entry) : ''} ${on ? 'aria-current="true"' : ''}>
          ${faceHtml(entry, 'ccAvatar')}
          <span class="ccAthlete__words"><b${nameClass ? ` class="${nameClass}"` : ''}>${escapeHtml(coachRosterLabel(entry, entries))}</b>${
            under ? `<small>${under}</small>` : ''}</span>
        </button>`;
      }).join('')}
    </details>`;
  }).join('');
}

// Find across every group, open or not, and put the groups back after.
export function filterRoster(root, query) {
  const term = String(query || '').trim().toLocaleLowerCase();
  let found = 0;
  root.querySelectorAll('.ccGroup').forEach((group) => {
    let hits = 0;
    group.querySelectorAll('.ccAthlete').forEach((row) => {
      const name = `${row.querySelector('b')?.textContent || ''} ${row.dataset.slug || ''}`.toLocaleLowerCase();
      row.hidden = Boolean(term) && !name.includes(term);
      if (!row.hidden) hits += 1;
    });
    found += hits;
    group.hidden = Boolean(term) && !hits;
    if (term) {
      if (!group.dataset.was) group.dataset.was = group.open ? 'open' : 'closed';
      group.open = hits > 0;
    } else if (group.dataset.was) {
      group.open = group.dataset.was === 'open';
      delete group.dataset.was;
    }
  });
  root.classList.toggle('noneFound', Boolean(term) && !found);
}

document.addEventListener('click', (event) => {
  const summary = event.target.closest?.('.ccGroup > summary');
  if (!summary || summary.parentElement.dataset.was) return;
  rememberGroup(summary.parentElement.dataset.group, !summary.parentElement.open);
});

// "Wed, 8 mi": the day in words when it is this week, the date when it is not,
// and the session's first shape rather than its whole transcript.
export function nextLine(entry, dose) {
  const next = entry?.next;
  if (!next) return '';
  const on = next.scheduled_on ? new Date(`${next.scheduled_on}T12:00:00`) : null;
  const now = new Date(); now.setHours(12, 0, 0, 0);
  const away = on ? Math.round((on - now) / 86400000) : null;
  const day = on == null ? '' : away === 0 ? 'Today' : away === 1 ? 'Tomorrow'
    : away > 1 && away < 7 ? on.toLocaleDateString('en-US', { weekday: 'long' })
      : on.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const what = String(dose || '').split(/\s*(?:→|\/|@)\s*/)[0]
    .replace(/\b(MI|KM|MIN|M|SEC)\b/g, (unit) => unit.toLowerCase());
  return escapeHtml([day, what].filter(Boolean).join(', '));
}
