// Where a coach lets an assistant (ChatGPT, or another MCP client) read and revise plans as them, and takes the
// connection back. What the coach asks for in the chat is saved from the chat; the page that approves a single
// change stays for older previews. The assistant never sees this session: it gets a token of its own.
import { supabase } from '/private/supabase-client.js';
import { authErrorMessage, getAccessContext, renderDoorway } from '/private/auth.js';
import { returnAddress } from './return-address.mjs';
import { changeRows } from './change-rows.mjs';

const root = document.getElementById('connect');
const query = new URLSearchParams(window.location.search);
const request = query.get('request');
const approval = query.get('approve');

// Everything from the database is written as text: the assistant chose its own name.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((child) => child !== null && child !== false));
  return node;
}

async function rpc(name, args) {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

function choice(type, name, value, text, checked = false) {
  const input = el('input', { type, name, value, checked });
  return el('label', { className: 'choice' }, input, el('span', { textContent: text }));
}

async function consent(status) {
  const info = await rpc('coaching_connector_request', { p_request: request });
  const write = info.asks_write ? choice('checkbox', 'write', 'yes', 'Also save the changes I ask for in chat') : null;
  // Athletes are named one by one unless the coach ticks "all", which also takes in athletes who join later.
  const all = info.athletes.length ? choice('checkbox', 'all', 'all', 'All my athletes, including new ones') : null;
  const scope = el('fieldset', {}, el('legend', { textContent: 'Which athletes' }),
    info.test_athletes_only && el('p', { className: 'fine', textContent: 'Test accounts only for now.' }),
    all,
    el('div', { className: 'people' },
      ...info.athletes.map((a) => choice('checkbox', 'athlete', a.id, a.test ? `${a.name} (test account)` : a.name))),
    !info.athletes.length && el('p', { textContent: 'None available.' }));

  const boxes = () => [...scope.querySelectorAll('input[name="athlete"]')];
  all?.querySelector('input').addEventListener('change', (event) => {
    boxes().forEach((input) => { input.checked = event.target.checked; input.disabled = event.target.checked; });
  });
  const answer = async (approve) => {
    const chosen = boxes().filter((input) => input.checked).map((input) => input.value);
    if (approve && !chosen.length) { status.textContent = 'Choose at least one athlete.'; return; }
    allow.disabled = refuse.disabled = true;
    try {
      // Read before deciding: a failure here must not leave an answered request behind.
      const { issuer } = await (await fetch('/.well-known/oauth-authorization-server')).json();
      const decided = await rpc('coaching_connector_decide', {
        p_request: request,
        p_approve: approve,
        p_allow_write: Boolean(write?.querySelector('input').checked),
        p_athletes: approve ? chosen : null,
        p_all: Boolean(all?.querySelector('input').checked),
      });
      window.location.assign(returnAddress(decided, issuer));
    } catch (error) {
      status.textContent = error.message || 'That did not go through. Start again from the assistant.';
      allow.disabled = refuse.disabled = false;
    }
  };
  const allow = el('button', { type: 'button', className: 'button primary', textContent: 'Allow', onclick: () => answer(true) });
  const refuse = el('button', { type: 'button', className: 'button', textContent: 'Don’t allow', onclick: () => answer(false) });

  return el('section', {},
    el('h1', { textContent: `Let ${info.client_name} read your athletes’ plans?` }),
    el('p', { textContent: `You will be sent back to ${info.sends_to}.` }),
    el('p', { className: 'fine', textContent: 'Allow this only if you just started it yourself. It can read plans, week explanations and athlete notes.' }),
    write && el('fieldset', {}, el('legend', { textContent: 'Changes' }), write,
      el('p', { className: 'fine', textContent: 'It saves without asking you here. Athletes see saved changes, and a session change can be undone.' })),
    scope,
    el('div', { className: 'actions' }, allow, refuse));
}

const WHAT = { session_revision: 'Session change', week_explanation: 'Week explanation', athlete_note: 'Athlete note' };
const STATE = {
  approved: 'Approved. Go back to the assistant and tell it to save.',
  saved: 'Saved.',
  refused: 'Refused. Nothing was saved.',
  expired: 'Expired. Ask the assistant to preview it again.',
  out_of_date: 'The plan changed since this was previewed. Ask the assistant to preview it again.',
  disconnected: 'That assistant is no longer connected.',
};

async function change(status) {
  const info = await rpc('coaching_connector_approval', { p_approval: approval });
  const rows = changeRows(info);
  const section = el('section', {},
    el('h1', { textContent: `${WHAT[info.operation] ?? 'Change'} for ${info.athlete_name}` }),
    el('p', { textContent: [info.subject, `asked by ${info.client_name}`].filter(Boolean).join(' · ') }),
    el('dl', {}, ...rows.flatMap((row) => [
      el('dt', { textContent: row.label }),
      el('dd', {},
        row.before !== null && el('span', { className: 'was', textContent: row.before }),
        el('span', { textContent: row.after })),
    ])),
    el('p', { className: 'fine', textContent: `${info.athlete_name} can read this once it is saved.` }));
  if (info.state !== 'waiting') {
    section.append(el('p', { textContent: STATE[info.state] ?? info.state }));
    return section;
  }
  const answer = async (approve) => {
    yes.disabled = no.disabled = true;
    try {
      const state = await rpc('coaching_connector_approve', { p_approval: approval, p_approve: approve });
      actions.replaceWith(el('p', { textContent: STATE[state] }));
    } catch (error) {
      status.textContent = error.message;
      yes.disabled = no.disabled = false;
    }
  };
  const yes = el('button', { type: 'button', className: 'button primary', textContent: 'Approve this change', onclick: () => answer(true) });
  const no = el('button', { type: 'button', className: 'button', textContent: 'Refuse', onclick: () => answer(false) });
  const actions = el('div', { className: 'actions' }, yes, no);
  section.append(actions);
  return section;
}

async function connections(status) {
  const grants = await rpc('coaching_connector_grants');
  const section = el('section', {}, el('h2', { textContent: 'Connected assistants' }));
  if (!grants.length) {
    section.append(el('p', { textContent: 'None.' }));
    return section;
  }
  section.append(el('ul', {}, ...grants.map((g) => {
    const reach = [g.can_write ? 'reads and saves' : 'reads only',
      g.all ? `all your athletes (${g.athletes})` : g.athletes === 1 ? '1 athlete' : `${g.athletes} athletes`,
      g.last_used_at ? `last used ${new Date(g.last_used_at).toLocaleDateString()}` : 'not used yet'].join(' · ');
    const item = el('li', {}, el('span', {}, el('strong', { textContent: g.client_name }), el('br'), el('span', { className: 'fine', textContent: reach })));
    item.append(el('button', { type: 'button', className: 'button', textContent: 'Disconnect', onclick: async () => {
      try { await rpc('coaching_connector_revoke', { p_grant: g.id }); item.remove(); }
      catch (error) { status.textContent = error.message; }
    } }));
    return item;
  })));
  return section;
}

async function start() {
  const access = await getAccessContext();
  if (!access.session) {
    await renderDoorway(root, { destination: `${window.location.pathname}${window.location.search}`, label: 'Coach' });
    return;
  }
  const status = el('p', { className: 'status-message error', role: 'status' });
  const page = el('div', { className: 'connect' });
  root.replaceChildren(page);
  const view = approval ? change : request ? consent : null;
  if (view) {
    try { page.append(await view(status)); }
    catch (error) { status.textContent = error.message; }
  }
  page.append(status, await connections(status));
}

start().catch((error) => { root.replaceChildren(el('p', { className: 'connect', textContent: authErrorMessage(error) })); });
