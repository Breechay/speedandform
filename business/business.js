import { project, membersFor, score, calls, together } from './model.mjs';

// Names, guesses and questions are people's words: they are always written as text, never as markup.
const h = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...kids.flat(3).filter((k) => k !== null && k !== undefined && k !== false)); return node;
};
const s = (tag, attrs = {}, ...kids) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v)); node.append(...kids); return node;
};
const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const cash = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const day = (d, o = { month: 'long', day: 'numeric' }) => new Date(`${d}T12:00:00`).toLocaleDateString('en-US', o);
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const monday = (d = new Date()) => { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return iso(x); };
const plus = (d, n) => { const x = new Date(`${d}T12:00:00`); x.setDate(x.getDate() + n); return iso(x); };

const FIELDS = [
  ['starts', 'People who start, first month', 'n', 0, 300, 5], ['growth', 'Growth each month', '%', 0, .3, .01], ['convert', 'Starts who become members', '%', 0, .25, .01],
  ['keep_first', 'Members who pay a second month', '%', .2, .95, .01], ['keep_later', 'Kept each month after that', '%', .6, .99, .01], ['price_month', 'Price a month', '$', 0, 50, 1],
  ['price_year', 'Price a year', '$'], ['yearly_share', 'New members who choose the year', '%'], ['renew_year', 'Yearly members who renew', '%'], ['store_fee', 'App store keeps', '%'],
  ['look_price', 'Price of a coach’s look', '$'], ['look_share', 'Members who buy a look each month', '%'], ['look_hours', 'Hours for each look', 'n'],
  ['block_price', 'Price of an 8-week block', '$'], ['clients', 'Coaching clients at one time', 'n'], ['client_hours', 'Hours for each client, each week', 'n'],
  ['tools', 'Tools each month', '$'], ['developer_year', 'Apple developer fee, a year', '$'], ['serve_cost', 'Cost to serve a member, each month', '$'],
  ['marketing', 'Spent on finding people, each month', '$'], ['people', 'Paid to people who help, each month', '$']];
const show = (v, unit) => (unit === '%' ? `${Math.round(v * 100)}%` : unit === '$' ? (v % 1 ? cents : cash).format(v) : String(v));

export async function open(root, api, { signOut, now = new Date() } = {}) {
  let board, openLine = null, view = 'soon', addingStep = false, allSteps = false, draft = null, openWeek = null, moreFields = false, adding = null;
  const who = (id) => board.members?.find((m) => m.id === id)?.name ?? 'Someone';
  const busy = async (work, note) => {
    try { await work(); board = await api.board(); draw(); }
    catch (error) { if (note) note.textContent = error.message || 'That didn’t save. Try again.'; }
  };

  board = await api.board();
  if (!board) { root.replaceChildren(h('section', { className: 'closed' }, h('h1', { textContent: 'This page isn’t open to your account.' }), h('p', {}, h('a', { href: '/', textContent: 'Go to Speed & Form' })))); return; }
  // From Friday on, an empty week is over: the page opens on the next one.
  const real = monday(now), late = [5, 6, 0].includes(now.getDay()) && !board.weeks?.some((w) => w.week_of === real);
  const thisWeek = late ? plus(real, 7) : real;

  // One road, two distances. Soon: dated steps, the nearest at the foot, what's behind us below today. Far: the lines to cross.
  function road() {
    const lines = [...(board.lines ?? [])].sort((a, b) => b.position - a.position), nextLine = [...lines].reverse().find((l) => !l.crossed_on);
    const steps = [...(board.steps ?? [])].sort((a, b) => b.on_date.localeCompare(a.on_date)), ahead = steps.filter((t) => !t.done_on), nextStep = ahead.at(-1);
    const behind = steps.filter((t) => t.done_on).sort((a, b) => b.done_on.localeCompare(a.done_on));
    const near = allSteps ? ahead : ahead.slice(root.clientWidth < 640 ? -4 : -7), hidden = ahead.length - near.length;
    const far = view === 'far' || !steps.length;
    const place = (key, when, name, cls, open) => {
      const isOpen = openLine === key, button = h('button', { type: 'button', className: 'stop', onclick: () => { openLine = isOpen ? null : key; redrawRoad(); } },
        when && h('span', { className: 'when', textContent: when }), h('span', { className: 'name', textContent: name }));
      button.setAttribute('aria-expanded', isOpen);
      const li = h('li', { className: [cls, isOpen && 'open'].filter(Boolean).join(' ') }, button);
      if (isOpen) li.append(open());
      return { li, cls };
    };
    const today = { li: h('li', { className: 'here' }, h('span', { className: 'name', textContent: (board.members?.length ?? 1) > 1 ? 'You two, today' : 'Today' })), cls: 'here' };
    const items = far
      ? [...lines.map((l) => place(l.key, l === nextLine ? 'Next' : l.crossed_on && day(l.crossed_on), l.title, [l === nextLine && 'next', l.crossed_on && 'crossed'].filter(Boolean).join(' '), () => detail(l))), today]
      : [nextLine && place(nextLine.key, 'Where this goes', nextLine.title, 'goal', () => detail(nextLine)),
        ...near.map((t) => place(t.id, `${t === nextStep ? 'Next, ' : ''}${day(t.on_date, { weekday: 'short', month: 'short', day: 'numeric' })}`, t.title, t === nextStep ? 'next' : '', () => stepDetail(t))),
        today, ...behind.map((t) => place(t.id, day(t.done_on), t.title, 'crossed', () => stepDetail(t)))].filter(Boolean);
    const list = h('ol', { className: 'stops' }, items.map((i) => i.li));
    const svg = s('svg', { class: 'curve', 'aria-hidden': 'true' });
    const wrap = h('div', { className: 'road' }, svg, list);
    const draw = () => {
      const box = wrap.getBoundingClientRect(); if (!box.height) return;
      const w = 120, H = box.height, x = (y) => 60 - 24 * Math.sin((y / H) * Math.PI * 1.35 + .35);
      const at = items.map(({ li }) => { const r = li.querySelector('.name').getBoundingClientRect(); return r.top - box.top + Math.min(r.height, 30) / 2; });
      const run = (from) => { let d = ''; for (let y = from; y <= H + (root.clientWidth < 1040 ? 150 : 60); y += 6) d += `${d ? 'L' : 'M'}${x(y).toFixed(1)} ${y.toFixed(1)}`; return d; };
      const foot = at[items.indexOf(today)];
      svg.setAttribute('viewBox', `0 0 ${w} ${H}`); svg.setAttribute('width', w); svg.setAttribute('height', H);
      svg.replaceChildren(s('path', { d: run(at[0]), class: 'bed' }), s('path', { d: run(foot), class: 'done' }),
        ...items.flatMap((it, i) => (it === today ? [] : [s('circle', { cx: x(at[i]), cy: at[i], r: i === 0 ? 9 : it.cls === 'next' ? 7 : 4.5, class: it.cls === 'crossed' ? 'dot crossed' : it.cls === 'next' ? 'dot next' : 'dot' })])),
        ...(board.members ?? []).slice(0, 3).flatMap((m, i, all) => { const cx = x(foot) + (i - (all.length - 1) / 2) * 24; const t = s('text', { x: cx, y: foot + 4.5, class: 'letter' }); t.textContent = m.name[0]; return [s('circle', { cx, cy: foot, r: 14, class: 'face' }), t]; }));
    };
    new ResizeObserver(draw).observe(wrap); document.fonts?.ready.then(draw);
    if (!steps.length) return wrap;
    const pick = h('div', { className: 'distance', role: 'group' }, [['soon', 'The next weeks'], ['far', 'The long road']].map(([k, t]) => { const b = h('button', { type: 'button', textContent: t, onclick: () => { view = k; openLine = null; addingStep = false; redrawRoad(); } }); b.setAttribute('aria-pressed', view === k); return b; }));
    pick.setAttribute('aria-label', 'How far to look');
    return h('div', {}, pick, !far && hidden > 0 && h('button', { type: 'button', className: 'quiet further', textContent: `${hidden} more after these`, onclick: () => { allSteps = true; redrawRoad(); } }), wrap, !far && (addingStep ? newStep() : h('button', { type: 'button', className: 'quiet add', textContent: 'Add a step', onclick: () => { addingStep = true; redrawRoad(); } })));
  }
  const says = (title, text) => text && [h('h4', { textContent: title }), h('p', { textContent: text })];
  const whoIs = () => ['Open', ...(board.members ?? []).map((m) => m.name), ...((board.members?.length ?? 0) > 1 ? ['Both'] : []), 'FORM'];
  function stepDetail(t) {
    const note = h('p', { className: 'note', role: 'status' });
    const on = h('input', { type: 'date', value: t.on_date }); on.setAttribute('aria-label', 'The day');
    on.onchange = () => on.value && on.value !== t.on_date && busy(() => api.step(t.id, { on_date: on.value }), note);
    const whose = h('select', {}, [...new Set([...whoIs(), t.whose])].map((w) => h('option', { value: w, textContent: w === 'Open' ? 'Nobody yet' : w, selected: w === t.whose }))); whose.setAttribute('aria-label', 'Whose it is');
    whose.onchange = () => busy(() => api.step(t.id, { whose: whose.value }), note);
    const what = h('textarea', { rows: 1, maxLength: 2000, value: t.happened ?? '', placeholder: 'What happened?', hidden: true }); what.setAttribute('aria-label', 'What happened');
    const say = h('textarea', { rows: 1, maxLength: 1000, placeholder: 'Add a note' }); say.setAttribute('aria-label', 'Your note');
    const keep = h('button', { type: 'button', className: 'quiet', textContent: 'Keep the note', hidden: true, onclick: () => busy(() => api.note(t.id, say.value.trim()), note) }); say.oninput = () => { keep.hidden = !say.value.trim(); };
    const how = (t.how ?? '').split('\n').filter(Boolean);
    return h('div', { className: 'detail' },
      t.why && h('p', { className: 'why', textContent: t.why }), says('What has to be true first', t.needs),
      how.length > 0 && [h('h4', { textContent: 'How we’d do it' }), h('ol', { className: 'how' }, how.map((x) => h('li', { textContent: x })))], says('How we’ll know', t.proof),
      h('div', { className: 'pair' }, h('label', {}, h('h4', { textContent: 'Whose' }), whose), h('label', {}, h('h4', { textContent: 'When' }), on)),
      t.first_date !== t.on_date && h('p', { className: 'was', textContent: `First planned for ${day(t.first_date)}.` }),
      t.done_on && says('What happened', t.happened),
      t.notes?.length > 0 && [h('h4', { textContent: 'Notes' }), t.notes.map((n) => h('p', { className: 'said' }, h('b', { textContent: `${who(n.made_by)}  ` }), n.body))],
      h('div', { className: 'writes' }, say, keep),
      t.done_on ? h('div', { className: 'crossing' }, h('button', { type: 'button', className: 'quiet', textContent: 'Not done after all', onclick: () => busy(() => api.step(t.id, { done_on: null }), note) }))
        : h('div', { className: 'writes' }, what, h('div', { className: 'crossing' }, h('button', { type: 'button', className: 'white', textContent: 'It’s done', onclick: (e) => { if (what.hidden) { what.hidden = false; e.target.textContent = 'Save it'; what.focus(); return; } if (!what.value.trim()) { note.textContent = 'One line is enough.'; what.focus(); return; } busy(() => api.step(t.id, { done_on: iso(now), happened: what.value.trim() }), note); } }), h('button', { type: 'button', className: 'quiet', textContent: 'Not doing this', onclick: () => busy(() => api.step(t.id, { dropped: true }), note) }))), note);
  }
  function newStep() {
    const note = h('p', { className: 'note', role: 'status' }), title = h('input', { type: 'text', maxLength: 160, placeholder: 'What needs to happen' }), on = h('input', { type: 'date', min: iso(now), value: plus(iso(now), 7) }), proof = h('input', { type: 'text', maxLength: 600, placeholder: 'How we’ll know it worked' });
    [[title, 'What needs to happen'], [on, 'The day'], [proof, 'How we’ll know']].forEach(([i, l]) => i.setAttribute('aria-label', l));
    return h('div', { className: 'writes fresh' }, title, proof, on, h('div', { className: 'crossing' }, h('button', { type: 'button', className: 'white', textContent: 'Put it on the road', onclick: () => { if (!title.value.trim() || !on.value) { note.textContent = 'It needs a few words and a day.'; return; } busy(async () => { await api.addStep({ title: title.value.trim(), on_date: on.value, proof: proof.value.trim() || null }); addingStep = false; }, note); } }), h('button', { type: 'button', className: 'quiet', textContent: 'Never mind', onclick: () => { addingStep = false; redrawRoad(); } })), note);
  }
  function detail(line) {
    const note = h('p', { className: 'note', role: 'status' });
    const input = h('input', { type: 'date', max: iso(now), value: line.crossed_on ?? '' }); input.setAttribute('aria-label', 'The day we crossed it');
    return h('div', { className: 'detail' },
      line.why && [h('h4', { textContent: 'Why it matters' }), h('p', { textContent: line.why })],
      h('h4', { textContent: 'How we’ll know' }), h('p', { textContent: line.proof }),
      h('h4', { textContent: 'How close' }), h('p', { textContent: line.how_close || 'Not counted yet.' }),
      line.next_step && [h('h4', { textContent: 'What could move it' }), h('p', { textContent: line.next_step })],
      h('div', { className: 'crossing' }, input, h('button', { type: 'button', className: 'quiet', textContent: line.crossed_on ? 'Change the day' : 'We crossed it', onclick: () => busy(() => api.line(line.key, { crossed_on: input.value || null }), note) })), note);
  }
  const roadHolder = h('div'); const redrawRoad = () => roadHolder.replaceChildren(road());

  function thisWeekSection() {
    const start = openWeek ?? thisWeek;
    const week = board.weeks?.find((w) => w.week_of === start) ?? { week_of: start };
    const guesses = (board.guesses ?? []).filter((g) => g.week_of === start);
    const mine = guesses.find((g) => g.user_id === board.me);
    const note = h('p', { className: 'note', role: 'status' });
    const move = h('textarea', { rows: 2, value: week.move ?? '', placeholder: 'One thing that could bring someone in', maxLength: 300 }); move.setAttribute('aria-label', 'The one move');
    const guess = h('textarea', { rows: 2, value: mine?.guess ?? '', placeholder: 'What do you think will happen?', maxLength: 500 }); guess.setAttribute('aria-label', 'What you expect');
    const closed = Boolean(week.happened);
    const others = (board.members ?? []).filter((m) => m.id !== board.me);
    const parts = [
      h('label', { className: 'field' }, h('span', { textContent: 'The one move' }), move),
      h('div', { className: 'guesses' },
        h('label', { className: 'field' }, h('span', { textContent: 'What you expect' }), closed ? h('p', { textContent: mine?.guess ?? 'You didn’t write one.' }) : guess),
        others.map((m) => { const g = guesses.find((x) => x.user_id === m.id);
          return h('div', { className: 'field' }, h('span', { textContent: `What ${m.name} expects` }), h('p', { className: g ? '' : 'soft', textContent: g?.guess ?? (closed ? 'Nothing written.' : mine ? 'Nothing written yet.' : 'You’ll see it once you’ve written yours.') })); })),
    ];
    const save = h('button', { type: 'button', className: 'primary', textContent: 'Save', onclick: () => busy(async () => {
      await api.week(start, { move: move.value.trim() || null });
      if (!closed && guess.value.trim() && guess.value.trim() !== mine?.guess) await api.guess(start, guess.value.trim(), mine ? board.me : null);
    }, note) });
    parts.push(h('div', { className: 'actions' }, save, week.move && start <= iso(now) && !closed && adding !== 'result' && h('button', { type: 'button', className: 'quiet', textContent: 'Write what happened', onclick: () => { adding = 'result'; draw(); } })));
    if (closed || adding === 'result') parts.push(result(week, note));
    parts.push(note);
    const past = (board.weeks ?? []).filter((w) => w.week_of !== start && (w.move || w.happened));
    const c = calls(board.weeks), tally = (x) => (x.of ? `${x.yes} of ${x.of}` : 'Not yet');
    return section('week', start === real ? 'This week' : start === plus(real, 7) ? 'Next week' : `Week of ${day(start)}`, parts,
      openWeek && openWeek !== thisWeek ? h('button', { type: 'button', className: 'quiet', textContent: 'Back', onclick: () => { openWeek = null; adding = null; draw(); } })
        : closed && h('button', { type: 'button', className: 'quiet', textContent: `Plan the week of ${day(plus(start, 7))}`, onclick: () => { openWeek = plus(start, 7); adding = null; draw(); } }),
      (c.expected.of > 0 || c.good.of > 0 || c.learned > 0) && h('dl', { className: 'tally' }, row('Went as we expected', tally(c.expected)), row('Good decisions', tally(c.good)), row('Weeks we learned something', c.learned ? String(c.learned) : 'Not yet')),
      past.length > 0 && h('ul', { className: 'past' }, past.map((w) => h('li', {}, h('button', { type: 'button', onclick: () => { openWeek = w.week_of; draw(); } }, h('span', { textContent: day(w.week_of, { month: 'short', day: 'numeric' }) }), h('span', { textContent: w.move ?? '' }))))));
  }
  const row = (k, v) => [h('dt', { textContent: k }), h('dd', { textContent: v })];
  function yesNo(label, value, set) {
    const group = h('fieldset', { className: 'choice' }, h('legend', { textContent: label }));
    [['Yes', true], ['No', false]].forEach(([t, v]) => { const b = h('button', { type: 'button', textContent: t, onclick: () => { set(v); group.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); } }); b.setAttribute('aria-pressed', value === v); group.append(b); });
    return group;
  }
  function result(week, note) {
    const f = { as_expected: week.as_expected, good_decision: week.good_decision };
    const happened = h('textarea', { rows: 2, value: week.happened ?? '', maxLength: 2000 }), learned = h('textarea', { rows: 2, value: week.learned ?? '', maxLength: 2000 });
    const hours = h('input', { type: 'number', min: 0, max: 168, step: .5, value: week.founder_hours ?? '' });
    return h('div', { className: 'result' },
      h('label', { className: 'field' }, h('span', { textContent: 'What happened' }), happened),
      yesNo('Did it go the way we expected?', week.as_expected, (v) => { f.as_expected = v; }),
      yesNo('Would we make the same decision again?', week.good_decision, (v) => { f.good_decision = v; }),
      h('label', { className: 'field' }, h('span', { textContent: 'What we learned' }), learned),
      h('label', { className: 'field short' }, h('span', { textContent: 'Hours it took' }), hours),
      h('button', { type: 'button', className: 'primary', textContent: 'Save the result', onclick: () => {
        if (!happened.value.trim()) { note.textContent = 'Write what happened first.'; return; }
        busy(async () => { await api.week(week.week_of, { ...f, happened: happened.value.trim(), learned: learned.value.trim() || null, founder_hours: hours.value === '' ? null : Number(hours.value) }); adding = null; }, note); } }));
  }

  function whatIf() {
    const cases = board.cases ?? []; if (!cases.length) return section('what_if', 'What if', h('p', { textContent: 'No assumptions saved yet.' }));
    draft ??= { from: (cases.find((c) => c.name === 'Middle') ?? cases[0]).name };
    draft.a ??= { ...cases.find((c) => c.name === draft.from).assumptions };
    const saved = cases.find((c) => c.name === draft.from).assumptions;
    const changed = () => FIELDS.some(([k]) => draft.a[k] !== saved[k]);
    const say = h('div', { className: 'say' }), chart = h('div', { className: 'chart' }), note = h('p', { className: 'note', role: 'status' });
    const name = h('input', { type: 'text', maxLength: 40, placeholder: 'Name it' }); name.setAttribute('aria-label', 'Name for these assumptions');
    const keep = h('div', { className: 'actions' }, name, h('button', { type: 'button', className: 'quiet', textContent: 'Save as a new case', onclick: () => {
      const n = name.value.trim(); if (!n) { note.textContent = 'Give it a name first.'; return; }
      busy(async () => { await api.saveCase(n, draft.a); draft = { from: n }; }, note); } }));
    const tell = () => {
      const p = project(draft.a), end = p.at(-1), app = p.findIndex((r) => r.app >= 0), need = membersFor(draft.a);
      say.replaceChildren(h('p', { className: 'big', textContent: `${whole.format(end.members)} members after two years.` }),
        h('p', { textContent: `The app alone would ${end.app >= 0 ? 'leave' : 'lose'} ${cash.format(Math.abs(end.app))} that month. ${app < 0 ? 'It doesn’t cover its own costs in that time.' : `It covers its own costs from month ${app + 1}.`}` }),
        h('p', { className: 'soft', textContent: `${need ? `${whole.format(need)} members cover the tools. ` : ''}Before tax and salaries. A guess, not a forecast.` }));
      chart.replaceChildren(lines(cases, draft, p)); keep.hidden = !changed();
    };
    const control = ([k, label, unit, min, max, step]) => {
      const out = h('output', { textContent: show(draft.a[k], unit) });
      const range = min !== undefined;
      const input = h('input', range ? { type: 'range', min, max: Math.max(max, draft.a[k]), step } : { type: 'number', step: 'any', min: 0 });
      input.value = !range && unit === '%' ? +(draft.a[k] * 100).toFixed(2) : draft.a[k];
      input.oninput = () => { if (input.value === '') return; const v = Number(input.value); draft.a[k] = !range && unit === '%' ? v / 100 : v; out.textContent = show(draft.a[k], unit); tell(); };
      return h('label', { className: range ? 'slide' : 'number' }, h('span', { textContent: label }), out, input);
    };
    const pick = h('div', { className: 'pick', role: 'group' }, cases.map((c) => { const b = h('button', { type: 'button', textContent: c.name, onclick: () => { draft = { from: c.name }; draw(); } }); b.setAttribute('aria-pressed', c.name === draft.from); return b; }));
    pick.setAttribute('aria-label', 'Start from');
    const more = h('details', { open: moreFields }, h('summary', { textContent: 'Every assumption' }), h('div', { className: 'numbers' }, FIELDS.slice(6).map(control))); more.ontoggle = () => { moreFields = more.open; };
    tell();
    return section('what_if', 'What if', pick, say, chart, h('div', { className: 'slides' }, FIELDS.slice(0, 6).map(control)), more, keep, door('m_in', 'Where these guesses come from'), note);
  }
  function lines(cases, now_, mine) {
    const narrow = root.clientWidth < 640, W = narrow ? 346 : 620, H = 210, L = 4, B = 26, R = 92;
    const all = cases.map((c) => ({ name: c.name, p: c.name === now_.from ? mine : project(c.assumptions), on: c.name === now_.from }));
    const shown = all.filter((l) => l.on || l.p.at(-1).members < mine.at(-1).members * 6 || all.length < 2);
    const top = Math.max(...shown.map((l) => l.p.at(-1).members), 1) * 1.08;
    const x = (m) => L + ((m - 1) / 23) * (W - L - R), y = (v) => H - B - (v / top) * (H - B - 12);
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Paying members over 24 months. ${shown.map((l) => `${l.name}: ${whole.format(l.p.at(-1).members)}`).join(', ')}` }, s('path', { d: `M${L} ${H - B}H${W - R}`, class: 'base' }));
    [[1, 'Month 1', 'start'], [12, '12', 'middle'], [24, '24', 'middle']].forEach(([m, t, anchor]) => { const n = s('text', { x: x(m), y: H - 7, 'text-anchor': anchor, class: 'tick' }); n.textContent = t; svg.append(n); });
    let used = [];
    shown.sort((a, b) => a.on - b.on).forEach((l) => svg.append(s('path', { d: l.p.map((r, i) => `${i ? 'L' : 'M'}${x(r.month).toFixed(1)} ${y(r.members).toFixed(1)}`).join(''), class: l.on ? 'line on' : 'line' })));
    [...shown].sort((a, b) => b.on - a.on).forEach((l) => { let ty = y(l.p.at(-1).members) + 4; while (used.some((u) => Math.abs(u - ty) < 15)) ty -= 15; used.push(ty); const n = s('text', { x: x(24) + 9, y: ty, class: l.on ? 'end on' : 'end' }); n.textContent = `${l.name} ${whole.format(l.p.at(-1).members)}`; svg.append(n); });
    const off = all.filter((l) => !shown.includes(l));
    return h('div', {}, svg, off.length > 0 && h('p', { className: 'soft', textContent: off.map((l) => `${l.name} runs off the top, at ${whole.format(l.p.at(-1).members)}.`).join(' ') }));
  }

  function truth() {
    const n = board.numbers, weeks = n?.weeks ?? [], last = [...weeks].reverse().find((w) => w.over), m = score(board.money);
    const max = Math.max(...weeks.map((w) => w.opened), 1), note = h('p', { className: 'note', role: 'status' });
    const coaching = n?.coaching_paid ?? [], paid = coaching.reduce((t, r) => t + r.cents, 0);
    const bars = h('div', { className: 'bars' }, weeks.map((w) => { const bar = h('i'); bar.style.height = `${Math.round((w.opened / max) * 92)}px`; const ran = h('i', { className: 'ran' }); ran.style.height = `${Math.round((w.ran / max) * 92)}px`;
      return h('div', { className: w.over ? 'bar' : 'bar now' }, h('b', { textContent: w.opened }), h('div', {}, bar, ran), h('span', { textContent: w.over ? day(w.week_of, { month: 'short', day: 'numeric' }) : 'So far' })); }));
    const add = (kind, label) => { const d = h('input', { type: 'date', max: iso(now), value: iso(now) }), what = h('input', { type: 'text', maxLength: 200, placeholder: 'What for. No names.' }), amount = h('input', { type: 'number', min: .01, step: .01, placeholder: 'Amount' });
      [[d, 'Day'], [what, 'What for'], [amount, 'Amount in dollars']].forEach(([i, l]) => i.setAttribute('aria-label', l));
      return h('div', { className: 'adding' }, d, what, amount, h('button', { type: 'button', className: 'primary', textContent: label, onclick: () => { const c = Math.round(Number(amount.value) * 100); if (!what.value.trim() || !(c > 0)) { note.textContent = 'It needs a few words and an amount.'; return; } busy(async () => { await api.money({ kind, happened_on: d.value, what: what.value.trim(), amount_cents: c }); adding = null; }, note); } })); };
    return section('true', 'What’s true today',
      h('p', { className: 'big', textContent: last ? `${last.opened} people opened FORM last week, and ${last.ran} logged a run.` : 'Nothing counted yet.' }), bars,
      h('p', { className: 'key' }, h('i'), 'Opened FORM', h('i', { className: 'ran' }), 'Logged a run'),
      h('dl', { className: 'tally' }, row('Started a month or more ago, and here this week', `${n?.of_them_here_this_week} of ${n?.started_a_month_ago}`),
        row('Paid by app members', m.sales ? cents.format(m.paid / 100) : 'Not on sale yet'), row('Of those, still training a month later', m.sales ? `${m.kept} of ${m.sales}` : 'Not yet'),
        row('Paid for coaching', coaching.length ? cents.format(paid / 100) : 'Not recorded here yet'), row('Costs', m.spent ? cents.format(m.spent / 100) : 'Not recorded here yet')),
      (board.money ?? []).length > 0 && h('ul', { className: 'ledger' }, board.money.slice(0, 12).map((r) => h('li', {}, h('span', { textContent: day(r.happened_on, { month: 'short', day: 'numeric' }) }), h('span', { textContent: r.what }), h('span', { textContent: `${r.kind === 'cost' ? '−' : ''}${cents.format(r.amount_cents / 100)}` }),
        r.kind !== 'cost' && !r.kept_on && plus(r.happened_on, 28) <= iso(now) && h('button', { type: 'button', className: 'quiet', textContent: 'Still training', onclick: () => busy(() => api.moneyChange(r.id, { kept_on: iso(now) }), note) }),
        h('button', { type: 'button', className: 'quiet', textContent: 'Remove', onclick: () => busy(() => api.moneyChange(r.id, { void: true }), note) })))),
      adding === 'cost' ? add('cost', 'Add the cost') : adding === 'app' ? add('app', 'Add the payment') : h('div', { className: 'actions' }, h('button', { type: 'button', className: 'quiet', textContent: 'Add a cost', onclick: () => { adding = 'cost'; draw(); } }), h('button', { type: 'button', className: 'quiet', textContent: 'Add a payment', onclick: () => { adding = 'app'; draw(); } })), note,
      h('p', { className: 'soft', textContent: `Brice coaches everyone counted here, so this doesn’t show the app holding people by itself. We don’t count yet: visitors, downloads, or what one person costs to bring in. Counted ${new Date(n?.counted_at).toLocaleString('en-US', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}.` }), door('today', 'What these can’t tell us'));
  }

  function questions() {
    const note = h('p', { className: 'note', role: 'status' }), ask = h('textarea', { rows: 2, maxLength: 1000, placeholder: 'What are we not asking?' }); ask.setAttribute('aria-label', 'Your question');
    return section('questions', 'Questions', h('ul', { className: 'asked' }, (board.questions ?? []).map((q) => {
      const on = adding === q.id;
      const b = h('button', { type: 'button', className: 'question', onclick: () => { adding = on ? null : q.id; draw(); } }, h('span', { textContent: q.body }), h('span', { className: 'soft', textContent: q.answer ? `${who(q.answered_by)} answered` : on ? '' : 'Open' })); b.setAttribute('aria-expanded', on);
      const li = h('li', {}, b, q.answer && !on && h('p', { className: 'answer', textContent: q.answer }));
      if (on) { const a = h('textarea', { rows: 3, maxLength: 4000, value: q.answer ?? '', placeholder: 'What do you think?' }); a.setAttribute('aria-label', 'Your answer'); li.append(a, h('button', { type: 'button', className: 'primary', textContent: 'Save', onclick: () => a.value.trim() && busy(async () => { await api.answer(q.id, a.value.trim()); adding = null; }, note) })); }
      return li; })), h('label', { className: 'field' }, h('span', { textContent: 'Ask one' }), ask), h('div', { className: 'actions' }, h('button', { type: 'button', className: 'primary', textContent: 'Ask', onclick: () => ask.value.trim() && busy(() => api.ask(ask.value.trim()), note) })), note);
  }

  // What we're trying now: how far, and the number that decides. Counted by hand until FORM counts it.
  function trying() {
    const note = h('p', { className: 'note', role: 'status' });
    return section('tries', 'What we’re trying', h('ul', { className: 'tries' }, board.tries.map((t) => {
      const top = Number(t.out_of ?? Math.max(t.need * 2, 1)), have = t.have === null ? null : Number(t.have), need = Number(t.need), on = adding === t.key;
      const bar = h('i', { className: 'fill' }), mark = h('i', { className: 'mark' }); bar.style.width = `${Math.min((have ?? 0) / top, 1) * 100}%`; mark.style.left = `${(need / top) * 100}%`;
      const n = h('input', { type: 'number', min: 0, max: t.out_of ?? '', step: t.out_of ? 1 : .5, value: have ?? '' }); n.setAttribute('aria-label', t.title);
      return h('li', {}, h('div', { className: 'said' }, h('span', { textContent: t.title }), h('b', { textContent: have === null ? 'Not counted yet' : `${have}${t.out_of ? ` of ${t.out_of}` : ` ${t.unit}`}` })),
        h('div', { className: 'track' }, bar, mark), h('p', { className: 'soft', textContent: t.means }),
        on ? h('div', { className: 'actions' }, n, h('button', { type: 'button', className: 'primary', textContent: 'Save', onclick: () => n.value !== '' && busy(async () => { await api.count(t.key, Number(n.value)); adding = null; }, note) }))
          : h('button', { type: 'button', className: 'quiet', textContent: 'Update', onclick: () => { adding = t.key; draw(); } }));
    })), note);
  }

  // How people find FORM: how far the ones from each door got. Counted by hand until the page asks.
  const FROM = { friend: 'a friend', instagram: 'Instagram', reddit: 'Reddit', track: 'the track', search: 'search', site: 'our site', direct: 'the link alone', instagram_ad: 'the Instagram ad', search_ad: 'the Google ad', creator: 'a creator' };
  const STAGES = [['came', 'Came'], ['trained', 'Trained'], ['alone', 'Without Brice'], ['paying', 'Paying']];
  function doors() {
    const note = h('p', { className: 'note', role: 'status' });
    return section('doors', 'How people find FORM',
      h('ul', { className: 'doors' }, h('li', { className: 'heads', ariaHidden: 'true' }, h('span'), STAGES.map(([, t]) => h('span', { textContent: t }))),
        board.doors.map((d) => {
          const on = adding === `door-${d.key}`, li = h('li', { className: d.came ? '' : 'none' });
          const b = h('button', { type: 'button', onclick: () => { adding = on ? null : `door-${d.key}`; draw(); } }, h('span', { textContent: d.name }), STAGES.map(([k, t]) => h('span', { className: d[k] ? 'n' : 'n zero', textContent: d[k], ariaLabel: `${t}: ${d[k]}` })));
          b.setAttribute('aria-expanded', on); li.append(b);
          if (on) {
            const f = STAGES.map(([k, t]) => { const i = h('input', { type: 'number', min: 0, step: 1, value: d[k] }); i.setAttribute('aria-label', t); return [k, t, i]; });
            li.append(h('div', { className: 'four' }, f.map(([, t, i]) => h('label', {}, h('span', { textContent: t }), i))), h('div', { className: 'actions' }, h('button', { type: 'button', className: 'primary', textContent: 'Save', onclick: () => {
              const v = Object.fromEntries(f.map(([k, , i]) => [k, Number(i.value || 0)]));
              if (v.trained > v.came || v.alone > v.trained || v.paying > v.came) { note.textContent = 'Nobody can train or pay before they came. Check the numbers.'; return; }
              busy(async () => { await api.door(d.key, v); adding = null; }, note); } })));
          }
          return li; })), note, h('p', { className: 'soft', textContent: '“Came” means they opened the app. No names here.' }));
  }

  // How far strangers get by themselves. FORM counts it; nobody types it in.
  function journey() {
    const j = board.journey; if (!j) return null;
    const steps = [['Opened the page', j.came], ['Got a first week', j.made], ['Kept it', j.kept], ['Joined in the app', j.joined], ['Trained once', j.trained], ['Trained in week two', j.week_two]];
    const quiet = Math.max(0, j.joined - j.heard_from_brice);
    return section('journey', 'Strangers, on their own',
      h('ul', { className: 'doors steps' }, steps.map(([t, n]) => h('li', { className: n ? '' : 'none' }, h('div', { className: 'line' }, h('span', { textContent: t }), h('span', { className: n ? 'n' : 'n zero', textContent: n }))))),
      h('p', { className: 'soft', textContent: j.joined ? `${quiet} of ${j.joined} got here without a word from Brice. He sent ${j.his_messages} ${j.his_messages === 1 ? 'message' : 'messages'}.` : `Counted by FORM from ${day(j.since)}. Places for ten, and we start with five.` }),
      j.doors.length > 0 && h('p', { className: 'soft', textContent: `Came from: ${j.doors.filter((d) => d.came).map((d) => `${FROM[d.source] ?? d.source} ${d.came}`).join(', ')}.` }));
  }

  // The growth lab: each way we try to reach strangers, kept. FORM counts what they did; we write the money and what we learned.
  const FAR = [['came', 'Opened the page'], ['made', 'Got a week'], ['kept', 'Kept it'], ['joined', 'Joined'], ['trained', 'Trained'], ['week_two', 'Week two']];
  function lab() {
    const note = h('p', { className: 'note', role: 'status' }), money = (c) => (c % 100 ? cents : cash).format(c / 100);
    return section('lab', 'Growth lab', h('ul', { className: 'lab' }, board.lab.map((x) => {
      const key = `lab-${x.id}`, on = adding === key, over = x.ends_on && x.ends_on < iso(now);
      const state = !x.starts_on ? (x.cap_cents ? `Not started. Up to ${money(x.cap_cents)}` : 'Not started. Free') : `${over ? 'Finished' : 'Running'}. ${x.cap_cents ? `${money(x.spent_cents)} of ${money(x.cap_cents)}` : 'Free'}`;
      const b = h('button', { type: 'button', className: 'question', onclick: () => { adding = on ? null : key; draw(); } }, h('span', { textContent: x.title }), h('span', { className: 'soft', textContent: state })); b.setAttribute('aria-expanded', on);
      const li = h('li', {}, b, h('p', { className: 'soft', textContent: x.learn }));
      if (x.starts_on) {
        const top = Math.max(x.came ?? 0, 1), each = x.spent_cents && x.joined ? `${money(Math.round(x.spent_cents / x.joined))} for each person who joined.` : '';
        li.append(h('ul', { className: 'falls' }, FAR.map(([k, t]) => { const i = h('i'); i.style.width = `${Math.min((x[k] ?? 0) / top, 1) * 100}%`; return h('li', {}, h('span', { textContent: t }), h('span', { className: 'gone' }, i), h('b', { textContent: x[k] ?? 0 })); })));
        if (each) li.append(h('p', { textContent: each }));
      }
      if (!on && x.surprised) li.append(h('p', { className: 'answer', textContent: x.surprised })); if (!on && x.changed) li.append(h('p', { className: 'answer', textContent: `Changed: ${x.changed}` }));
      if (on) {
        const field = (t, props, tag = 'input') => { const f = h(tag, props); return [f, h('label', { className: 'field' }, h('span', { textContent: t }), f)]; };
        const [a, al] = field('Started', { type: 'date', value: x.starts_on ?? '' }), [z, zl] = field('Ended', { type: 'date', value: x.ends_on ?? '' }), [m, ml] = field('Spent so far, $', { type: 'number', min: 0, step: .01, value: x.spent_cents / 100 });
        const [q, ql] = field('What surprised us', { rows: 2, maxLength: 2000, value: x.surprised }, 'textarea'), [c, cl] = field('What we changed after', { rows: 2, maxLength: 2000, value: x.changed }, 'textarea');
        li.append(h('p', { className: 'soft', textContent: `What they see: ${x.shows}.` }), h('p', { className: 'soft', textContent: `Who: ${x.who}.` }), h('div', { className: 'four' }, al, zl, x.cap_cents > 0 && ml), ql, cl,
          h('div', { className: 'actions' }, h('button', { type: 'button', className: 'primary', textContent: 'Save', onclick: () => busy(async () => { await api.experiment(x.id, { starts_on: a.value || null, ends_on: z.value || null, spent_cents: Math.round(Number(m.value || 0) * 100), surprised: q.value.trim(), changed: c.value.trim() }); adding = null; }, note) })));
      }
      return li; })), note);
  }

  // How it's coming together: the next four weeks of the road by day, then each way of reaching strangers and where it stands.
  // It reads what the page already holds. Whose step it is shows in blue when it is the reader's own.
  function coming() {
    const t = together(board.steps, iso(now)), me = who(board.me);
    if (!t.days.length && !board.lab?.length) return null;
    const mine = (w) => w === 'Both' || (me !== 'Someone' && w === me);
    const days = t.days.map((d) => h('li', { className: d.on === t.land ? 'land' : d.late ? 'late' : '' },
      h('div', { className: 'when' }, h('b', { textContent: day(d.on, { month: 'short', day: 'numeric' }) }), h('span', { textContent: d.late ? 'Was due' : day(d.on, { weekday: 'short' }) })),
      h('ul', {}, d.items.map((x) => h('li', {}, h('span', { className: mine(x.whose) ? 'whose mine' : 'whose', textContent: mine(x.whose) && x.whose !== 'Both' ? 'Yours' : x.whose }), h('p', { textContent: x.title }), d.on === t.land && x.proof && h('p', { className: 'soft', textContent: x.proof }))))));
    const ads = (board.lab ?? []).map((x) => { const over = x.ends_on && x.ends_on < iso(now);
      return h('li', {}, h('span', { textContent: x.title }), h('span', { className: 'soft', textContent: !x.starts_on ? 'Not started' : over ? `Finished ${day(x.ends_on, { month: 'short', day: 'numeric' })}` : `Running since ${day(x.starts_on, { month: 'short', day: 'numeric' })}` })); });
    return section('coming', 'How it’s coming together', days.length > 0 && h('ul', { className: 'coming' }, days),
      ads.length > 0 && h('h4', { className: 'sub', textContent: 'Reaching strangers' }), ads.length > 0 && h('ul', { className: 'ads' }, ads));
  }

  // Worth a conversation: nothing here is a plan until it goes on the road.
  function maybes() {
    const note = h('p', { className: 'note', role: 'status' }), title = h('input', { type: 'text', maxLength: 160, placeholder: 'Who, or what kind of place' }), ask = h('input', { type: 'text', maxLength: 600, placeholder: 'What we’d ask them first' });
    title.setAttribute('aria-label', 'Who, or what kind of place'); ask.setAttribute('aria-label', 'What we’d ask them first');
    return section('maybes', 'Worth a conversation', h('ul', { className: 'asked' }, (board.maybes ?? []).map((m) => {
      const on = adding === m.id, b = h('button', { type: 'button', className: 'question', onclick: () => { adding = on ? null : m.id; draw(); } }, h('span', { textContent: m.title }), h('span', { className: 'soft', textContent: m.look_again ? day(m.look_again, { month: 'short', day: 'numeric' }) : '' })); b.setAttribute('aria-expanded', on);
      const li = h('li', {}, b);
      if (on) {
        const again = h('input', { type: 'date', value: m.look_again ?? '' }); again.setAttribute('aria-label', 'Look again'); again.onchange = () => busy(() => api.maybe(m.id, { look_again: again.value || null }), note);
        li.append(h('div', { className: 'about' }, m.why && h('p', { textContent: m.why }), m.ask && [h('h4', { textContent: 'What we’d ask first' }), h('p', { textContent: m.ask })], h('label', { className: 'field short' }, h('span', { textContent: 'Look again' }), again),
          h('div', { className: 'actions' }, h('button', { type: 'button', className: 'primary', textContent: 'Put it on the road', onclick: () => busy(async () => { await api.addStep({ title: m.title, why: m.why, how: m.ask, on_date: again.value && again.value >= iso(now) ? again.value : plus(iso(now), 7) }); await api.maybe(m.id, { closed: 'road' }); adding = null; view = 'soon'; allSteps = true; }, note) }), h('button', { type: 'button', className: 'quiet', textContent: 'Not for us', onclick: () => busy(async () => { await api.maybe(m.id, { closed: 'no' }); adding = null; }, note) }))));
      }
      return li; })), adding === 'maybe' ? h('div', { className: 'adding one' }, title, ask, h('div', { className: 'actions' }, h('button', { type: 'button', className: 'primary', textContent: 'Keep it', onclick: () => { if (!title.value.trim()) { note.textContent = 'It needs a name.'; return; } busy(async () => { await api.addMaybe({ title: title.value.trim(), ask: ask.value.trim() || null, look_again: plus(iso(now), 28) }); adding = null; }, note); } })))
      : h('div', { className: 'actions' }, h('button', { type: 'button', className: 'quiet', textContent: 'Add one', onclick: () => { adding = 'maybe'; draw(); } })), note);
  }

  // The reading: what Brice sent, a page at a time. Where you stopped is kept on this device only.
  const stops = { get: () => { try { return JSON.parse(localStorage.getItem('form-business-read') ?? '{}'); } catch { return {}; } }, set: (v) => { try { localStorage.setItem('form-business-read', JSON.stringify(v)); } catch { /* reading still works */ } } };
  const books = () => [...new Set((board.reading ?? []).map((r) => r.book))].map((b) => ({ name: b, pages: board.reading.filter((r) => r.book === b) }));
  const other = () => board.members?.find((m) => m.id !== board.me)?.name;
  let reading = null, back = 0;
  const read = (key) => { if (!reading) back = window.scrollY; reading = key; const p = board.reading.find((r) => r.key === key); stops.set({ ...stops.get(), [p.book]: key }); draw(); window.scrollTo(0, 0); };
  const door = (key, text) => board.reading?.some((r) => r.key === key) && h('button', { type: 'button', className: 'quiet door-to', textContent: text, onclick: () => read(key) });

  function block(b) {
    if (b.p) return h('p', { textContent: b.p });
    if (b.h) return h('h3', { textContent: b.h });
    if (b.s) return h('p', { className: 'soft', textContent: b.s });
    if (b.rows) return h('dl', { className: 'pairs' }, b.rows.map(([k, v]) => h('div', {}, h('dt', { textContent: k }), h('dd', { textContent: v }))));
    const [head, ...rows] = b.table;
    return h('div', { className: 'sheet' }, h('table', {}, h('thead', {}, h('tr', {}, head.map((c) => h('th', { scope: 'col', textContent: c })))), h('tbody', {}, rows.map((r) => h('tr', {}, r.map((c, i) => h(i ? 'td' : 'th', i ? { textContent: c } : { scope: 'row', textContent: c })))))));
  }

  function thinking(about, note) {
    const say = h('textarea', { rows: 3, maxLength: 4000, placeholder: about ? 'Something here you’d change, doubt or want to try' : 'Something you noticed, doubt or want to try' }); say.setAttribute('aria-label', 'What you think');
    const keep = (shared) => () => { if (!say.value.trim()) { say.focus(); return; } busy(() => api.think({ about, body: say.value.trim(), shared }), note); };
    return h('div', { className: 'think' }, say, h('div', { className: 'actions' }, h('button', { type: 'button', className: 'primary', textContent: 'Keep it to myself', onclick: keep(false) }), h('button', { type: 'button', className: 'quiet', textContent: other() ? `Share it with ${other()}` : 'Share it here', onclick: keep(true) })));
  }

  function thoughtList(list, note, withPage) {
    return h('ul', { className: 'thoughts' }, list.map((t) => {
      const mine = t.made_by === board.me, on = adding === t.id, page = withPage && board.reading?.find((r) => r.key === t.about);
      const b = h('button', { type: 'button', onclick: () => { adding = on ? null : t.id; draw(); } }, h('span', { textContent: t.body }), h('span', { className: 'soft', textContent: [mine ? (t.shared ? 'You shared this' : 'Only you') : who(t.made_by), page && `on “${page.title.replace(/,$/, '')}”`].filter(Boolean).join(', ') }));
      b.setAttribute('aria-expanded', on);
      return h('li', {}, b, on && h('div', { className: 'actions' },
        page && h('button', { type: 'button', className: 'quiet', textContent: 'Open the page', onclick: () => read(page.key) }),
        mine && h('button', { type: 'button', className: 'quiet', textContent: t.shared ? 'Make it private' : other() ? `Share it with ${other()}` : 'Share it here', onclick: () => busy(() => api.share(t.id, !t.shared), note) }),
        h('button', { type: 'button', className: 'quiet', textContent: other() && mine ? `Ask ${other()}` : 'Ask it as a question', onclick: () => busy(async () => { await api.ask(t.body.slice(0, 1000)); adding = null; }, note) }),
        t.body.length <= 160 && h('button', { type: 'button', className: 'quiet', textContent: 'Put it on the road', onclick: () => busy(async () => { await api.addStep({ title: t.body, on_date: plus(iso(now), 7) }); adding = null; view = 'soon'; allSteps = true; }, note) }),
        mine && h('button', { type: 'button', className: 'quiet', textContent: 'Delete', onclick: () => busy(async () => { await api.forget(t.id); adding = null; }, note) })));
    }));
  }

  function reader() {
    const p = board.reading.find((r) => r.key === reading), pages = board.reading.filter((r) => r.book === p.book), i = pages.indexOf(p), note = h('p', { className: 'note', role: 'status' });
    const list = (board.thoughts ?? []).filter((t) => t.about === p.key);
    return h('article', { className: 'reader' },
      h('header', {}, h('button', { type: 'button', className: 'quiet', textContent: 'Back to Business', onclick: () => { reading = null; adding = null; draw(); window.scrollTo(0, back); } }), h('span', { className: 'soft', textContent: `${i + 1} of ${pages.length}` })),
      h('h1', { textContent: p.title }), p.body.map(block),
      p.place === 'what_if' && h('button', { type: 'button', className: 'quiet door-to', textContent: 'Change the numbers yourself', onclick: () => { reading = null; draw(); document.getElementById('what_if')?.scrollIntoView(); } }),
      h('div', { className: 'turn' }, i > 0 && h('button', { type: 'button', className: 'quiet', textContent: 'Back a page', onclick: () => read(pages[i - 1].key) }), pages[i + 1] && h('button', { type: 'button', className: 'primary', textContent: `Next: ${pages[i + 1].title}`, onclick: () => read(pages[i + 1].key) })),
      h('h2', { textContent: 'What do you think?' }), thinking(p.key, note), list.length > 0 && thoughtList(list, note), note);
  }

  function thoughts() {
    const note = h('p', { className: 'note', role: 'status' }), list = board.thoughts ?? [];
    return section('thoughts', 'Thinking out loud', thinking(null, note), list.length > 0 && thoughtList(list, note, true), note);
  }

  function shelf() {
    const at = stops.get();
    return section('reading', 'To read', h('ul', { className: 'shelf' }, books().map((b) => {
      const on = adding === `book-${b.name}`, here = b.pages.find((x) => x.key === at[b.name]);
      const open_ = h('button', { type: 'button', className: 'book', onclick: () => { adding = on ? null : `book-${b.name}`; draw(); } }, h('span', { textContent: b.name }), h('span', { className: 'soft', textContent: `${b.pages.length} short pages` })); open_.setAttribute('aria-expanded', on);
      return h('li', {}, open_, !on && h('button', { type: 'button', className: here ? 'quiet' : 'primary', textContent: here ? `Keep reading: ${here.title.replace(/,$/, '')}` : 'Start reading', onclick: () => read((here ?? b.pages[0]).key) }),
        on && h('ol', { className: 'pages' }, b.pages.map((x) => h('li', {}, h('button', { type: 'button', textContent: x.title.replace(/,$/, ''), onclick: () => read(x.key) })))));
    })));
  }

  const ORDER = ['week', 'what_if', 'true', 'questions'];
  function section(key, title, ...kids) {
    const first = board.members?.find((m) => m.id === board.me)?.first_section ?? 'week';
    const head = h('header', {}, h('h2', { textContent: title }), first !== key && ORDER.includes(key) && h('button', { type: 'button', className: 'quiet', textContent: 'Put first', onclick: () => busy(() => api.first(board.me, key)) }));
    return h('section', { id: key }, head, ...kids);
  }
  function draw() {
    const at = window.scrollY, first = board.members?.find((m) => m.id === board.me)?.first_section ?? 'week';
    const letter = board.reading?.find((r) => r.key === 'letter' && r.made_by !== board.me);
    const make = { week: thisWeekSection, what_if: whatIf, true: truth, questions };
    root.classList.toggle('reading', Boolean(reading)); if (reading) { root.replaceChildren(reader()); window.scrollTo(0, at); return; }
    redrawRoad();
    const paper = h('div', { className: 'paper' }, coming(), board.tries?.length > 0 && trying(), [first, ...ORDER.filter((k) => k !== first)].flatMap((k) => [make[k](), k === 'true' && [journey(), board.lab?.length > 0 && lab(), board.doors?.length > 0 && doors()], k === 'questions' && board.maybes && maybes()]), board.thoughts !== undefined && thoughts(), board.reading?.length > 0 && shelf(), signOut && h('footer', {}, h('button', { type: 'button', className: 'quiet', textContent: 'Sign out', onclick: () => signOut() })));
    root.replaceChildren(h('div', { className: 'night' }, h('header', { className: 'top' }, h('span', { className: 'logo', role: 'img', ariaLabel: 'FORM' }), h('span', { textContent: 'Business' })), letter && !stops.get()[letter.book] && h('section', { className: 'hello' }, h('h2', { textContent: `${who(letter.made_by)} wrote you something` }), h('p', { textContent: 'It’s the place to start. Everything else here can wait.' }), h('button', { type: 'button', className: 'primary', textContent: 'Read his letter', onclick: () => read('letter') })), h('h1', { textContent: 'FORM’s road' }), roadHolder), paper);
    window.scrollTo(0, at);
  }
  draw();
}
