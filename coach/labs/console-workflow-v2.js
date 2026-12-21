import { supabase } from '/private/supabase-client.js';
import { saveConsolePreferences } from '/private/data.js';

const OPERATING = ['rod', 'devin', 'natalie', 'valerie'];
const state = {
  athletes: new Map(),
  weekRows: new Map(),
  todos: new Map(),
  calendarWeekOffset: 0,
  tablesReady: true,
  scheduled: false
};

const relationMissing = (error) => ['42P01', 'PGRST205'].includes(error?.code);
const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
}[char]));

function isoLocal(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
function weekMonday(offset = 0) {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + offset * 7);
  return date;
}
function addDays(start, amount) {
  const date = new Date(`${start}T12:00:00`);
  date.setDate(date.getDate() + amount);
  return isoLocal(date);
}
function rangeLabel(start) {
  const a = new Date(`${start}T12:00:00`);
  const b = new Date(a); b.setDate(b.getDate() + 6);
  const first = a.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  const last = b.toLocaleDateString(undefined, { month: a.getMonth() === b.getMonth() ? undefined : 'short', day: 'numeric' });
  return `${first}–${last}`;
}
function dayWord(date) { return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase(); }
function timeWord(value) {
  if (!value) return '';
  const [hours, minutes] = String(value).slice(0, 5).split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes || 0).padStart(2, '0')} ${hours >= 12 ? 'PM' : 'AM'}`;
}
function activeSlug() { return document.querySelector('.ccAthlete.active')?.dataset.slug || null; }
function athleteById(id) { return [...state.athletes.values()].find((row) => row.id === id) || null; }
function sourceName(source) { return source === 'google' ? 'Google Calendar' : source === 'form' ? 'FORM' : 'Coach'; }

async function hydrateAthletes() {
  const slugs = [...new Set([...document.querySelectorAll('.ccAthlete[data-slug]')].map((node) => node.dataset.slug))];
  const missing = slugs.filter((slug) => slug && !state.athletes.has(slug));
  if (!missing.length) return;
  const { data, error } = await supabase.from('athletes').select('id,slug,first_name').in('slug', missing);
  if (error) throw error;
  (data || []).forEach((row) => state.athletes.set(row.slug, row));
}

async function loadWeek(start) {
  if (state.weekRows.has(start)) return state.weekRows.get(start);
  await hydrateAthletes();
  const ids = OPERATING.map((slug) => state.athletes.get(slug)?.id).filter(Boolean);
  if (!ids.length) return [];
  const { data, error } = await supabase.from('coach_week_items').select('*')
    .in('athlete_id', ids).eq('week_starts_on', start).neq('status', 'cancelled')
    .order('scheduled_on').order('time_local');
  if (error) {
    if (relationMissing(error)) { state.tablesReady = false; return []; }
    throw error;
  }
  const rows = data || [];
  state.weekRows.set(start, rows);
  return rows;
}

async function loadTodos(athleteId) {
  if (state.todos.has(athleteId)) return state.todos.get(athleteId);
  const { data, error } = await supabase.from('coach_todos').select('*')
    .eq('athlete_id', athleteId).is('completed_at', null)
    .order('due_on', { ascending: true, nullsFirst: false }).order('position');
  if (error) {
    if (relationMissing(error)) { state.tablesReady = false; return []; }
    throw error;
  }
  const rows = data || [];
  state.todos.set(athleteId, rows);
  return rows;
}

function itemMarkup(item) {
  const content = `<time>${escapeHtml(timeWord(item.time_local) || 'All week')}</time><strong>${escapeHtml(item.title)}</strong>
    ${item.location ? `<small>${escapeHtml(item.location)}</small>` : ''}<small>${escapeHtml(sourceName(item.source))}</small>`;
  return item.source === 'google' && item.source_url
    ? `<a class="ccOpsEvent" data-source="google" data-kind="${escapeHtml(item.kind)}" href="${escapeHtml(item.source_url)}" target="_blank" rel="noopener">${content}</a>`
    : `<div class="ccOpsEvent" data-source="${escapeHtml(item.source)}" data-kind="${escapeHtml(item.kind)}">${content}</div>`;
}

// Appointments sit inside the plan's own week. They never replace it: this used to
// redraw four athletes' weeks from the calendar alone, and when the calendar went
// quiet in September their published training disappeared with it.
async function paintAppointments(slug) {
  if (!OPERATING.includes(slug)) return;
  const section = document.querySelector('.ccWeek');
  const athlete = state.athletes.get(slug);
  const first = section?.querySelector('.ccDay[data-date]')?.dataset.date;
  if (!section || !athlete || !first || section.dataset.appointments === first) return;
  section.dataset.appointments = first;
  const rows = (await loadWeek(first)).filter((row) => row.athlete_id === athlete.id);
  if (!state.tablesReady || activeSlug() !== slug || !section.isConnected) return;
  rows.filter((row) => row.scheduled_on).forEach((row) => {
    section.querySelector(`.ccDay[data-date="${row.scheduled_on}"]`)?.insertAdjacentHTML('beforeend', itemMarkup(row));
  });
}

async function paintTodos(slug) {
  const notes = document.querySelector('.ccNotes');
  const athlete = state.athletes.get(slug);
  if (!notes || !athlete) return;
  let panel = document.querySelector('.ccTodoPanel');
  if (!panel) {
    panel = document.createElement('section');
    panel.className = 'ccCard ccTodoPanel';
    (document.querySelector('.ccSide') || notes.parentNode).append(panel);
  }
  if (panel.dataset.athlete === athlete.id) return;
  const rows = await loadTodos(athlete.id);
  if (!state.tablesReady || activeSlug() !== slug) return;
  panel.dataset.athlete = athlete.id;
  panel.innerHTML = `<div class="ccTodoHead"><h2>Tasks</h2><button type="button" data-todo-add>Add</button></div>
    <div class="ccTodoRows">${rows.length ? rows.map((row) => `<label class="ccTodoRow"><input type="checkbox" data-todo-done="${escapeHtml(row.id)}"><p>${escapeHtml(row.body)}</p>${row.due_on ? `<time>${escapeHtml(new Date(`${row.due_on}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }))}</time>` : '<span></span>'}</label>`).join('') : '<div class="ccTodoEmpty">Nothing waiting.</div>'}</div>
    <form class="ccTodoAdd" hidden><input name="body" maxlength="240" placeholder="What do you need to remember?" required><input name="due" type="date" aria-label="Due date"><button type="submit">Keep</button></form>`;

  const add = panel.querySelector('.ccTodoAdd');
  panel.querySelector('[data-todo-add]').addEventListener('click', () => { add.hidden = !add.hidden; if (!add.hidden) add.elements.body.focus(); });
  panel.querySelectorAll('[data-todo-done]').forEach((box) => box.addEventListener('change', async () => {
    box.disabled = true;
    const { error } = await supabase.from('coach_todos').update({ completed_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('id', box.dataset.todoDone);
    if (error) { box.checked = false; box.disabled = false; return; }
    state.todos.delete(athlete.id);
    panel.removeAttribute('data-athlete');
    paintTodos(slug).catch(console.error);
  }));
  add.addEventListener('submit', async (event) => {
    event.preventDefault();
    const body = add.elements.body.value.trim();
    if (!body) return;
    const button = add.querySelector('button[type="submit"]'); button.disabled = true;
    const position = Math.max(0, ...rows.map((row) => Number(row.position || 0))) + 1;
    const { error } = await supabase.from('coach_todos').insert({ athlete_id: athlete.id, body, due_on: add.elements.due.value || null, position });
    if (error) { button.disabled = false; return; }
    state.todos.delete(athlete.id);
    panel.removeAttribute('data-athlete');
    paintTodos(slug).catch(console.error);
  });
}

function ensureCalendarDialog() {
  let dialog = document.getElementById('ccCoachingCalendar');
  if (dialog) return dialog;
  dialog = document.createElement('dialog');
  dialog.id = 'ccCoachingCalendar'; dialog.className = 'ccOpsDialog';
  dialog.innerHTML = `<div class="ccOpsDialogInner"><header class="ccOpsDialogHead"><div><h2>Coaching calendar</h2><p id="ccCalendarRange"></p></div><div class="ccOpsDialogTools"><button data-calendar-step="-1" aria-label="Previous week">←</button><button data-calendar-step="1" aria-label="Next week">→</button><button data-calendar-close aria-label="Close">×</button></div></header><div id="ccCalendarBody"></div></div>`;
  document.body.appendChild(dialog);
  dialog.querySelector('[data-calendar-close]').addEventListener('click', () => dialog.close());
  dialog.querySelectorAll('[data-calendar-step]').forEach((button) => button.addEventListener('click', () => { state.calendarWeekOffset += Number(button.dataset.calendarStep); paintCalendar().catch(console.error); }));
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  return dialog;
}

async function paintCalendar() {
  const dialog = ensureCalendarDialog();
  const start = isoLocal(weekMonday(state.calendarWeekOffset));
  const rows = await loadWeek(start);
  if (!state.tablesReady) return;
  dialog.querySelector('#ccCalendarRange').textContent = rangeLabel(start);
  const standing = rows.filter((row) => !row.scheduled_on);
  const allWeek = standing.length ? `<div class="ccOpsCalendarAllWeek">${standing.map((row) => `<span>${escapeHtml(athleteById(row.athlete_id)?.first_name || '')} · ${escapeHtml(row.title)}</span>`).join('')}</div>` : '';
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i);
    const events = rows.filter((row) => row.scheduled_on === date).sort((a, b) => String(a.time_local || '').localeCompare(String(b.time_local || '')));
    return `<section class="ccOpsCalendarDay"><div class="ccOpsCalendarDate"><span>${dayWord(date)}</span><b>${Number(date.slice(8))}</b></div>${events.length ? events.map((row) => {
      const athlete = athleteById(row.athlete_id);
      const inside = `<time>${escapeHtml(timeWord(row.time_local))}</time><b>${escapeHtml(athlete?.first_name || '')}</b><span>${escapeHtml(row.title)}</span>${row.location ? `<small>${escapeHtml(row.location)}</small>` : ''}<small>${escapeHtml(sourceName(row.source))}</small>`;
      return `<div class="ccOpsCalendarEvent" data-source="${escapeHtml(row.source)}">${row.source === 'google' && row.source_url ? `<a href="${escapeHtml(row.source_url)}" target="_blank" rel="noopener">${inside}</a>` : inside}</div>`;
    }).join('') : '<div class="ccOpsCalendarEmpty">No coaching</div>'}</section>`;
  }).join('');
  dialog.querySelector('#ccCalendarBody').innerHTML = `${allWeek}<div class="ccOpsCalendar">${days}</div><div class="ccOpsCalendarLegend"><span><i></i>FORM / coach</span><span><i></i>Google Calendar</span></div>`;
}
async function openCalendar() {
  state.calendarWeekOffset = 0;
  const dialog = ensureCalendarDialog();
  await paintCalendar();
  if (state.tablesReady && !dialog.open) dialog.showModal();
}

function calendarDoor() {
  const roster = document.querySelector('.ccRoster');
  const rail = document.querySelector('.ccRail');
  if (!roster || !rail || rail.querySelector('.ccRailAction')) return;
  const button = document.createElement('button');
  button.className = 'ccRailAction'; button.type = 'button';
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"></rect><path d="M7 3v4M17 3v4M3.5 9.5h17"></path></svg><span>Coaching calendar</span>`;
  roster.insertAdjacentElement('afterend', button);
  button.addEventListener('click', openCalendar);
}

function collapseIcon() {
  const button = document.querySelector('[data-collapse-rail]');
  if (!button) return;
  const collapsed = document.querySelector('.ccApp')?.classList.contains('railCollapsed') || false;
  const key = collapsed ? 'closed' : 'open';
  if (button.dataset.opsCollapse === key) return;
  button.dataset.opsCollapse = key;
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${collapsed ? 'M9 6l6 6-6 6' : 'M15 6l-6 6 6 6'}"></path></svg>`;
  button.setAttribute('aria-label', collapsed ? 'Expand athlete rail' : 'Collapse athlete rail');
  if (!button.dataset.opsCollapseBound) {
    button.dataset.opsCollapseBound = '1';
    button.addEventListener('click', () => requestAnimationFrame(collapseIcon));
  }
}

async function persistRoster(roster) {
  const slugs = [...roster.querySelectorAll('.ccAthlete[data-slug]')].map((node) => node.dataset.slug);
  window.dispatchEvent(new CustomEvent('form:roster-order', { detail: slugs }));
  await hydrateAthletes();
  const ids = slugs.map((slug) => state.athletes.get(slug)?.id).filter(Boolean);
  if (ids.length) await saveConsolePreferences({ roster_order: ids });
}
// One set of listeners on the list, not five on every person. A drag reorders
// within a group; which group someone is in is a coaching decision, not a drop.
function bindDrag() {
  const roster = document.querySelector('.ccRoster');
  if (!roster || roster.dataset.dragBound) return;
  roster.dataset.dragBound = '1';
  let moving = null;
  const rowOf = (event) => event.target.closest?.('.ccAthlete[data-slug]');
  const before = (event, row) => event.clientY < row.getBoundingClientRect().top + row.offsetHeight / 2;
  const clear = () => roster.querySelectorAll('.ccDropBefore, .ccDropAfter').forEach((node) => node.classList.remove('ccDropBefore', 'ccDropAfter'));
  roster.addEventListener('dragstart', (event) => {
    moving = rowOf(event);
    if (!moving) return;
    moving.classList.add('ccDragging');
    event.dataTransfer.effectAllowed = 'move';
  });
  roster.addEventListener('dragover', (event) => {
    const row = rowOf(event);
    if (!moving || !row || row === moving || row.parentElement !== moving.parentElement) return;
    event.preventDefault();
    clear();
    row.classList.add(before(event, row) ? 'ccDropBefore' : 'ccDropAfter');
  });
  roster.addEventListener('drop', (event) => {
    const row = rowOf(event);
    if (!moving || !row || row === moving || row.parentElement !== moving.parentElement) return;
    event.preventDefault();
    row.parentElement.insertBefore(moving, before(event, row) ? row : row.nextSibling);
    persistRoster(roster).catch(console.error);
  });
  roster.addEventListener('dragend', () => { clear(); moving?.classList.remove('ccDragging'); moving = null; });
}

async function paint() {
  await hydrateAthletes();
  calendarDoor(); collapseIcon(); bindDrag();
  const slug = activeSlug();
  if (!slug) return;
  await Promise.all([paintAppointments(slug), paintTodos(slug)]);
}
function schedulePaint() {
  if (state.scheduled) return;
  state.scheduled = true;
  requestAnimationFrame(async () => {
    state.scheduled = false;
    try { await paint(); } catch (error) { if (!relationMissing(error)) console.error('[Console workflow]', error); }
  });
}
new MutationObserver(schedulePaint).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
schedulePaint();
