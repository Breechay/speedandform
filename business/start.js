import { getAccessContext, sendMagicLink, signInWithPassword, signInWithApple, enabledProviders, authErrorMessage, signOut } from '/private/auth.js';
import { api, app } from './api.js';
import { open } from './business.js';
const root = document.getElementById('business');
const h = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

async function door() {
  const say = h('p', { className: 'note', role: 'status' });
  const email = h('input', { type: 'email', autocomplete: 'email', required: true, placeholder: 'Email', ariaLabel: 'Email' });
  const password = h('input', { type: 'password', autocomplete: 'current-password', placeholder: 'Password, if you have one', ariaLabel: 'Password, if you have one' });
  const go = h('button', { type: 'submit', className: 'primary', textContent: 'Continue' });
  const form = h('form', {}, email, password, go);
  form.addEventListener('submit', async (event) => {
    event.preventDefault(); go.disabled = true; say.textContent = '';
    try {
      if (password.value) { await signInWithPassword(email.value, password.value); window.location.reload(); return; }
      await sendMagicLink(email.value, '/business/'); say.textContent = 'Check your email. The link signs you in.';
    } catch (error) { say.textContent = authErrorMessage(error); go.disabled = false; }
  });
  const page = h('section', { className: 'door' }, h('span', { className: 'logo', role: 'img', ariaLabel: 'FORM' }), h('h1', { textContent: 'Business' }), h('p', { textContent: 'Use the same sign-in as your FORM app.' }), form, say);
  root.replaceChildren(page);
  if ((await enabledProviders()).apple === true) form.after(h('button', { type: 'button', className: 'quiet', textContent: 'Sign in with Apple', onclick: () => signInWithApple('/business/').catch((error) => { say.textContent = authErrorMessage(error); }) }));
}

(async () => {
  if (app) { document.documentElement.classList.add('in-app'); await open(root, api, { inApp: true }); return; }
  const access = await getAccessContext();
  if (access.session) await open(root, api, { signOut }); else await door();
})().catch((error) => { root.textContent = authErrorMessage(error); });
