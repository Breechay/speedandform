// Help build FORM: one optional page. Nothing is chosen for anyone, nobody is listed, nothing is unlocked.
// Rules: FORM-iOS docs/next/support/SPEC.md. The amounts, the name on the card statement and the word to open it are Brice's.
const CONFIG = {
  checkoutUrl: null,                    // set when Server's checkout exists and Brice has said to open it
  amounts: [5, 10, 25, 50, 100],        // the Dec 19 suggestion; his to change
};
const app = document.getElementById('app');
let amount = null, other = false, busy = false, note = '';
const back = new URLSearchParams(location.search).get('thanks') === '1';
const brice = `<div class="brice"><img src="/assets/home/20261001/brice-owner-640.webp" alt="Brice" width="60" height="60"><p>Your access, your training and my attention stay the same either way.</p></div>`;

function draw() {
  if (back) {
    app.innerHTML = `<section class="screen thanks"><div class="mid"><img class="me" src="/assets/home/20261001/brice-owner-640.webp" alt="Brice" width="84" height="84"><h1 tabindex="-1">Thank you.</h1><p class="sub">It helps me keep building FORM.</p><a class="pill soft" href="/form/">Back to FORM</a></div></section>`;
    return;
  }
  const open = !!CONFIG.checkoutUrl;
  app.innerHTML = `<section class="screen"><h1 tabindex="-1">Help me build FORM.</h1><p class="sub">If FORM has been useful to you, you can help me keep building it.</p>
    <div class="mid">
      <div class="amounts">${CONFIG.amounts.map(a => `<button class="opt" data-amount="${a}" aria-pressed="${!other && amount === a}">$${a}</button>`).join('')}<button class="opt" data-other aria-pressed="${other}">Other</button></div>
      ${other ? `<label class="other">$<input id="otheramount" inputmode="decimal" aria-label="Amount in dollars" value="${amount || ''}" placeholder="0"></label>` : ''}
      <p class="fine">One time, any amount. It isn't a charitable donation, so it isn't tax deductible. No list of names.</p>
      ${note ? `<p class="fine" role="alert">${note}</p>` : ''}
    </div>
    ${brice}
    <div class="foot"><span class="hint">${open ? '' : 'Not open yet.'}</span><button class="pill" data-give ${open && amount > 0 && !busy ? '' : 'disabled'}>${busy ? 'One moment' : amount > 0 ? `Support with $${amount}` : 'Support FORM'}</button></div>
    </section>`;
  if (other) { const el = document.getElementById('otheramount'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
}
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.amount) { other = false; amount = Number(t.dataset.amount); note = ''; return draw(); }
  if ('other' in t.dataset) { other = true; amount = null; note = ''; return draw(); }
  if ('give' in t.dataset && CONFIG.checkoutUrl && amount > 0) {
    busy = true; note = ''; draw();
    try {
      const r = await fetch(CONFIG.checkoutUrl, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ amount: Math.round(amount * 100), currency: 'usd' }) });
      if (!r.ok) throw new Error(String(r.status));
      const { url } = await r.json();
      if (!/^https:\/\/checkout\.stripe\.com\//.test(url)) throw new Error('unexpected address');
      location.href = url;
    } catch { busy = false; note = "That didn't go through, and nothing was charged. Try again in a moment."; draw(); }
  }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'otheramount') return;
  const v = parseFloat(String(e.target.value).replace(',', '.'));
  amount = v > 0 && v <= 5000 ? Math.round(v * 100) / 100 : null;
  const b = app.querySelector('[data-give]'); b.disabled = !(CONFIG.checkoutUrl && amount > 0); b.textContent = amount > 0 ? `Support with $${amount}` : 'Support FORM';
});
draw();
