import * as m from './model.mjs?v=2';
const h = (tag, props = {}, ...kids) => { const { cls, on, ...rest } = props; const n = Object.assign(document.createElement(tag), rest); if (cls) n.className = cls; for (const [k, f] of Object.entries(on ?? {})) n.addEventListener(k, f); n.append(...kids.filter((k) => k != null && k !== false)); return n; };
const icon = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); for (const x of d) { const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', x); s.append(p); } return s; };
const again = ['M19 12a7 7 0 1 1-2.2-5.100', 'M19.300 4v4h-4'], pen = ['M5 19l1-4L16 5l3 3L9 18l-4 1z', 'M14 7l3 3'];
const photo = '/assets/home/20261001/brice-owner-1021.webp';
const land = { today: 'desert', part: 'norway', why: 'coast', think: 'miami', learn: 'newport', road: 'nysummer', end: 'greece' }, night = { today: 'miamin', learn: 'norwayn', tomorrow: 'miamin', end: 'norwayn' };
export function plain(root, title, more) { root.replaceChildren(h('section', { cls: 'plain' }, h('h1', { textContent: title }), h('p', { textContent: more }))); }

export async function open(root, api) {
  let rows = await api.rows(), drawn = '', at = {};
  const clock = () => window.__now ? new Date(window.__now) : new Date();
  const see = new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) e.target.classList.add('in'); }, { threshold: 0.45 });
  const body = (r) => r?.body ?? {};
  let n = 0; const w = (node) => { node.classList.add('w'); node.style.setProperty('--n', n++); return node; };

  function sheet(...kids) {
    const d = h('dialog', {}, h('div', { cls: 'in-sheet' }, ...kids));
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); d.addEventListener('close', () => d.remove());
    document.body.append(d); d.tabIndex = -1; d.autofocus = true; d.showModal(); d.scrollTop = 0; return d;
  }
  const failed = (b, text) => { b.disabled = false; b.textContent = text; };

  function edit(row) {
    const box = (key, name, lines) => { const t = h('textarea', { value: body(row)[key] ?? '', rows: lines }); return [key, t, h('label', {}, name, t)]; };
    const all = [box('text', 'The line', 2), box('more', 'Under it', 3)]; if (body(row).try) all.push(box('try', 'What to do with it', 2));
    const keep = h('button', { cls: 'keep', textContent: 'Keep', on: { click: async () => {
      const next = { ...body(row) }; for (const [k, t] of all) next[k] = t.value.trim();
      if (!next.text) return; keep.disabled = true;
      try { await api.change(row.id, next); row.body = next; d.close(); draw(true); } catch { failed(keep, 'Try again'); }
    } } });
    const out = h('button', { cls: 'quiet', textContent: 'Take it out', on: { click: async () => {
      out.disabled = true; try { const next = { ...body(row), off: 'yes' }; await api.change(row.id, next); row.body = next; d.close(); draw(true); } catch { failed(out, 'Try again'); }
    } } });
    const d = sheet(h('h2', { textContent: 'Change the words' }), ...all.map((x) => x[2]), h('div', { cls: 'foot' }, keep, out));
  }

  function stop(row, day) {
    const b = body(row), part = (t, ...k) => k.some(Boolean) ? [h('h3', { textContent: t }), ...k.filter(Boolean)] : [];
    const p = (t) => t && h('p', { textContent: t });
    const did = h('button', { cls: 'keep', textContent: 'I did this', on: { click: async () => {
      did.disabled = true;
      try {
        await api.add({ kind: 'deposit', part: row.part, on_date: day, body: { move: 'yes', text: b.past || b.text, from: row.id, said_by: 'Brice', door: 'closed' } });
        const next = { ...b, did: 'yes' }; await api.change(row.id, next); row.body = next; d.close(); draw(true);
      } catch { failed(did, 'Try again'); }
    } } });
    const d = sheet(p(b.undated ? row.part ?? '' : m.said(row.on_date, day)), h('h2', { textContent: b.text }), p(b.why),
      ...part('How I’d do it', b.how && h('ol', {}, ...m.steps(b.how).map((t) => h('li', { textContent: t })))), ...part('It starts with', p(b.first)), ...part('Done looks like', p(b.done)), ...part('What it opens', p(b.opens)), ...part('FORM then', p(b.form), p(b.form_more)),
      h('div', { cls: 'foot' }, !b.far && !b.undated && !b.keep && did, h('button', { cls: 'quiet', textContent: 'Close', on: { click: () => d.close() } })));
  }

  async function training(b, day) {
    b.disabled = true; let arc = null; try { arc = await api.arc(); } catch { /* said below */ } b.disabled = false;
    const all = m.seasons(arc, day);
    const d = sheet(h('h2', { textContent: arc?.title ?? 'Training arc' }), h('p', { textContent: all.length ? arc.line ?? '' : 'This needs a connection.' }), h('ul', { cls: 'out' }, ...all.map((s) => h('li', { cls: 'season' }, h('small', { textContent: s.when }), h('b', { textContent: s.name }), s.line && h('p', { textContent: s.line })))),
      h('div', { cls: 'foot' }, h('button', { cls: 'quiet', textContent: 'Close', on: { click: () => d.close() } })));
  }

  function page(slot, when, row, kids, opt = {}) {
    const src = opt.photo ? photo : `/my-arc/lands/${(when === 'night' ? night : land)[slot] ?? 'desert'}.webp`;
    const s = h('section', { cls: `page ${opt.photo ? 'photo slow' : when === 'night' ? 'dark' : ''} ${(body(row).text ?? '').length > 44 ? 'long' : ''}` }, h('img', { cls: 'land', src, alt: '' }), ...kids);
    s.dataset.slot = slot; see.observe(s); return s;
  }

  function said(slot, when, day) {
    const all = m.choices(rows, slot, when, day); if (!all.length) return null;
    const i = (at[slot] ?? 0) % all.length, row = all[i], b = body(row); n = 0;
    const tools = h('div', { cls: 'tools' }, all.length > 1 && h('button', { ariaLabel: 'Another one', on: { click: () => { at[slot] = i + 1; swap(slot, when, day); } } }, icon(again)), h('button', { ariaLabel: 'Change the words', on: { click: () => edit(row) } }, icon(pen)));
    const src = b.source && h('p', { cls: 'src' }, b.link?.startsWith('https://') ? h('a', { href: b.link, textContent: b.source }) : b.source);
    const words = h('div', { cls: 'words' }, w(h('p', { cls: 'date', textContent: b.label ?? '' })), w(h('h1', { textContent: b.text })), b.more && w(h('p', { cls: 'more', textContent: b.more })), src && w(src));
    return page(slot, when, row, [words, tools, b.try && w(h('div', { cls: 'glass' }, h('small', { textContent: b.ask ?? 'Try it' }), h('p', { textContent: b.try })))], { photo: slot === 'picture' });
  }
  function swap(slot, when, day) { const old = root.querySelector(`[data-slot="${slot}"]`), next = said(slot, when, day); old.replaceWith(next); next.classList.add('in'); if (!matchMedia('(prefers-reduced-motion:reduce)').matches) { next.classList.remove('in'); requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add('in'))); } }

  const make = {
    today(when, day) {
      if (when === 'night') return said('today', when, day);
      const row = m.today(rows, day); if (!row) return null;
      const b = body(row), own = row.kind === 'words', next = m.road(rows).find((r) => r.id !== row.id); n = 0;
      const lead = own || row.on_date <= day ? new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(clock()) : `Next, ${m.said(row.on_date, day)}`;
      return page('today', when, row, [
        h('div', { cls: 'words' }, w(h('p', { cls: 'date', textContent: lead })), w(h('h1', { textContent: b.text })), (b.more || b.why) && w(h('p', { cls: 'more', textContent: b.more || b.why }))),
        own && h('div', { cls: 'tools' }, h('button', { ariaLabel: 'Change the words', on: { click: () => edit(row) } }, icon(pen))),
        h('img', { cls: 'me', src: photo, alt: '' }),
        (own ? next : row) && w(h('button', { cls: 'glass', on: { click: () => stop(own ? next : row, day) } }, h('small', { textContent: own ? `Then, ${m.said(next.on_date, day).replace('Tomorrow', 'tomorrow').replace('When you can', 'when you can')}` : 'How to start' }), h('p', { textContent: own ? body(next).text : m.steps(b.how)[0] ?? b.first ?? b.why ?? '' }))),
      ]);
    },
    road(when, day) {
      const near = m.road(rows), shown = near.slice(0, 4); if (!shown.length) return null; n = 0;
      const item = (r) => h('li', {}, h('button', { on: { click: () => stop(r, day) } }, h('small', { textContent: body(r).undated || body(r).far ? r.part ?? '' : m.said(r.on_date, day) }), h('b', { textContent: body(r).text })));
      const further = h('button', { cls: 'quiet', textContent: 'Further out', on: { click: () => { const d = sheet(h('h2', { textContent: 'Further out' }), h('ul', { cls: 'out' }, ...[...near.slice(4), ...m.far(rows)].map((r) => { const li = item(r); li.firstChild.addEventListener('click', () => d.close(), { capture: true }); return li; }))); } } });
      const arc = h('button', { cls: 'quiet', textContent: 'Training arc', on: { click: () => training(arc, day) } });
      return page('road', when, null, [h('div', { cls: 'words' }, w(h('p', { cls: 'date', textContent: '' })), w(h('h1', { textContent: 'What’s next' })), w(h('div', { cls: 'pair' }, further, arc))), w(h('ul', { cls: 'list' }, ...shown.map(item)))]);
    },
    tomorrow(when, day) {
      const kept = rows.find((r) => r.kind === 'line' && r.on_date === day); n = 0;
      const t = h('textarea', { cls: 'write', rows: 3, placeholder: 'The first thing, as small as it is', value: body(kept).text ?? '', ariaLabel: 'Tomorrow’s first thing' });
      const note = h('span', { textContent: kept ? 'Kept' : '' });
      const keep = h('button', { cls: 'keep', textContent: 'Keep', on: { click: async () => {
        const text = t.value.trim(); if (text.length < 4) return; keep.disabled = true; note.textContent = '';
        try { const held = rows.find((r) => r.kind === 'line' && r.on_date === day); if (held) { await api.change(held.id, { ...held.body, text }); held.body.text = text; } else rows.push(await api.add({ kind: 'line', on_date: day, body: { text } })); note.textContent = 'Kept. Let it go now.'; t.blur(); } catch { note.textContent = 'Couldn’t save. Your words are still here.'; } keep.disabled = false;
      } } });
      return page('tomorrow', when, null, [h('div', { cls: 'words' }, w(h('p', { cls: 'date', textContent: 'Tomorrow' })), w(h('h1', { textContent: 'What’s the first thing?' })), w(h('p', { cls: 'more', textContent: 'Write it down and it stops asking you.' }))), w(h('div', { cls: 'glass' }, t, h('div', { cls: 'row' }, note, keep)))]);
    },
    end(when, day) {
      const row = m.choices(rows, 'end', when, day)[0]; if (!row) return null; const b = body(row), life = rows.filter((r) => r.kind === 'words' && r.part === 'life' && !r.body.off).sort((x, y) => Number(x.body.order) - Number(y.body.order)); n = 0;
      return page('end', when, row, [h('div', { cls: 'words' }, w(h('p', { cls: 'date', textContent: '' })), w(h('h1', { textContent: b.text })), b.more && w(h('p', { cls: 'more', textContent: b.more })),
        life.length && w(h('button', { cls: 'quiet', textContent: 'Read it as a life', on: { click: () => { const d = sheet(h('h2', { textContent: b.life ?? 'What I hope is said' }), h('div', { cls: 'life' }, ...life.map((r) => h('p', { textContent: r.body.text }))), h('div', { cls: 'foot' }, h('button', { cls: 'quiet', textContent: 'Close', on: { click: () => d.close() } }))); } } })))]);
    },
  };

  function draw(stay) {
    const now = clock(), when = m.moment(now), day = m.dayOf(now), y = scrollY;
    const all = m.pages(when).map((slot) => make[slot] ? make[slot](when, day) : said(slot, when, day)).filter(Boolean);
    if (!all.length) { plain(root, 'Nothing here yet.', ''); return; }
    root.replaceChildren(...all); drawn = day + when;
    if (stay) { all.forEach((p) => p.classList.add('in')); scrollTo(0, y); } else { at = {}; scrollTo(0, 0); }
  }
  draw(false);
  // Back in front: new words if they changed, and the day's own page when the day has moved on.
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden || document.querySelector('dialog[open]') || document.activeElement?.tagName === 'TEXTAREA') return;
    const now = clock(), moved = drawn !== m.dayOf(now) + m.moment(now);
    try { const fresh = await api.rows(); if (moved || JSON.stringify(fresh) !== JSON.stringify(rows)) { rows = fresh; draw(!moved); } } catch { if (moved) draw(false); }
  });
}
