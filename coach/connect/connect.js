// Where a coach lets an assistant (ChatGPT, or another MCP client) read and revise plans as them, and takes it back.
// The assistant never sees this session: the database issues it a token of its own.
import { supabase } from '/private/supabase-client.js';
import { authErrorMessage, getAccessContext, renderDoorway } from '/private/auth.js';
import { returnAddress } from './return-address.mjs';

const root = document.getElementById('connect');
const request = new URLSearchParams(window.location.search).get('request');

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
  const write = info.asks_write ? choice('checkbox', 'write', 'yes', 'Also save changes I approve') : null;
  const people = el('div', { className: 'people', hidden: true },
    ...info.athletes.map((a) => choice('checkbox', 'athlete', a.id, a.test ? `${a.name} (test account)` : a.name)));
  const scope = el('fieldset', {}, el('legend', { textContent: 'Which athletes' }),
    choice('radio', 'scope', 'all', 'Everyone I coach', true),
    choice('radio', 'scope', 'some', 'Only the ones I choose'), people);
  scope.addEventListener('change', (event) => {
    if (event.target.name === 'scope') people.hidden = event.target.value !== 'some';
  });

  const answer = async (approve) => {
    const some = scope.querySelector('input[value="some"]').checked;
    const chosen = [...people.querySelectorAll('input:checked')].map((input) => input.value);
    if (approve && some && !chosen.length) { status.textContent = 'Choose at least one athlete.'; return; }
    allow.disabled = refuse.disabled = true;
    try {
      // Read before deciding: a failure here must not leave an answered request behind.
      const { issuer } = await (await fetch('/.well-known/oauth-authorization-server')).json();
      const decided = await rpc('coaching_connector_decide', {
        p_request: request,
        p_approve: approve,
        p_allow_write: Boolean(write?.querySelector('input').checked),
        p_athletes: some && approve ? chosen : null,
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
    write && el('fieldset', {}, el('legend', { textContent: 'Changes' }), write),
    scope,
    el('div', { className: 'actions' }, allow, refuse));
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
      g.athletes === null ? 'everyone you coach' : `${g.athletes} chosen`,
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
  if (request) {
    try { page.append(await consent(status)); }
    catch (error) { status.textContent = error.message; }
  }
  page.append(status, await connections(status));
}

start().catch((error) => { root.replaceChildren(el('p', { className: 'connect', textContent: authErrorMessage(error) })); });
