// Words for the first-week engine. One place, so the web page, the app and the coach view say the same thing.
// The run instructions reuse the lines FORM already gives Brice's athletes.

const DAY = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
const RACE = { '5k': '5K', '10k': '10K', half: 'half marathon', marathon: 'marathon' };
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const dayName = d => DAY[d] || d;
export const raceName = r => RACE[r] || r;
export const num = v => String(Math.round(v * 10) / 10);
export const amount = a => `${num(a.v)} ${a.u}`;
export function dateWords(iso) { // "Monday, Jan 11"
  const [y, m, d] = iso.split('-').map(Number);
  const wd = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${wd}, ${MONTH[m - 1]} ${d}`;
}

// ---- one row of the week
export function title(i) {
  if (i.kind === 'lift') return i.legs ? 'Leg day' : 'Lifting';
  if (i.kind === 'class') return i.label;
  if (i.kind === 'race') return `Race day, ${raceName(i.distance)}`;
  if (i.kind === 'own') return `Your workout, ${amount(i.amount)}`;
  if (i.kind === 'runwalk') return `${i.role === 'long' ? 'Long run/walk' : 'Easy run/walk'}, ${amount(i.amount)}`;
  return `${i.role === 'long' ? 'Long run' : 'Easy'}, ${amount(i.amount)}${i.strides ? ` + ${i.strides} strides` : ''}`;
}
// The quiet line under a run. others: what else is on that day.
export function tag(i, others = []) {
  const lift = others.find(o => o.kind === 'lift'), cls = others.find(o => o.kind === 'class');
  if (i.runFirst) return lift && lift.legs ? 'Run first, then leg day' : 'Run first, then lift';
  if (i.afterLegs) return 'Day after legs: keep it very easy';
  if (cls) return `${cls.label} the same day`;
  return '';
}

// What FORM understood, said back while the week is drawn. Their own answers only; never a health answer.
const listDays = l => (l.length === 7 ? 'every day' : l.length > 1 ? `${l.slice(0, -1).map(dayName).join(', ')} and ${dayName(l[l.length - 1])}` : dayName(l[0]));
export function heard(k) {
  const out = [];
  if (k.runsPerWeek > 0) out.push({ say: `You run ${num(k.weeklyDistance)} ${k.unit === 'km' ? 'kilometers' : k.weeklyDistance === 1 ? 'mile' : 'miles'} a week.` });
  else out.push({ say: 'You are starting now.' });
  const legs = k.legDays || [], lifts = (k.liftDays || []).filter(d => !legs.includes(d));
  if (lifts.length || legs.length) out.push({ say: `${[lifts.length ? `You lift ${listDays(lifts)}` : '', legs.length ? `${lifts.length ? 'legs' : 'You train legs'} ${listDays(legs)}` : ''].filter(Boolean).join(', ')}.`, lights: 'others' });
  else if ((k.fixed || []).length) out.push({ say: `Your class stays on ${listDays(k.fixed.map(f => f.day))}.`, lights: 'others' });
  if (k.race) out.push({ say: `You race ${dateWords(k.race.date).split(', ')[1]}.` });
  return out;
}
// The week in one sentence.
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];
const SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export function headline(w) {
  if (w.raceWeek) return 'Race week.';
  const runs = w.days.flatMap(d => d.items).filter(i => i.amount), sum = Math.round(runs.reduce((a, i) => a + i.amount.v, 0) * 10) / 10;
  if (!runs.length) return 'A week off.';
  const n = Number.isInteger(sum) && sum <= 12 ? SMALL[sum] : num(sum);
  const unit = w.unit === 'min' ? 'minutes' : w.unit === 'km' ? (sum === 1 ? 'kilometer' : 'kilometers') : sum === 1 ? 'mile' : 'miles';
  return `${COUNT[runs.length]} ${runs[0].kind === 'runwalk' ? (runs.length > 1 ? 'outings' : 'outing') : runs.length > 1 ? 'runs' : 'run'}, ${n} ${unit}.`;
}
export const reach = (v, u, race) => `Your long run grows to ${num(v)} ${u === 'min' ? 'minutes' : u === 'km' ? 'kilometers' : 'miles'}${race ? ' before you race' : ''}.`;
// One line for the next run's sheet.
export const feel = i => (i.kind === 'runwalk' ? 'Jog a little, walk a little.' : i.kind === 'own' ? 'Your own session.' : i.role === 'long' ? 'Easy all the way. Walk when you need to.' : 'Easy enough to talk the whole way.');

// ---- how to do it. Shown when a row is opened, and always in the first two weeks.
// A run/walk as three short lines. The count is the one the bars draw: a jog every three minutes between the two walks.
const times = n => (n === 1 ? 'Once' : `${SMALL[n] ? SMALL[n][0].toUpperCase() + SMALL[n].slice(1) : n} times`);
export const steps = i => (i.kind === 'runwalk' && i.pattern === '1:2'
  ? ['Walk 5 minutes', `${times(Math.ceil((i.amount.v - 10) / 3))}: jog 1 minute, walk 2`, 'Walk 5 minutes'] : null);
export const walkIt = 'Keep the jog as slow as you like. Slow is the point';
export function detail(i) {
  if (i.kind === 'runwalk') {
    return i.pattern === '1:2'
      ? `Walk 5 min. ${steps(i)[1].replace(/minute/, 'min')}. Walk 5 min. ${walkIt}.`
      : `Walk to warm up. Use the run/walk pattern that feels comfortable, with a walk break whenever you want one. The ${num(i.amount.v)} minutes include the walking. Jog longer only when it feels easy.`;
  }
  if (i.kind === 'own') return 'Your own session. FORM counts it and keeps the days around it easy.';
  if (i.kind === 'run') {
    const easy = i.role === 'long'
      ? `${amount(i.amount)} easy. Walk a minute whenever you need it, then run again.`
      : `${amount(i.amount)} easy. You should be able to talk in full sentences. Walk a minute if you need to, then run again.`;
    const strides = i.strides ? ` Then ${i.strides} × 20 sec strides: quick, light and tall, not a sprint. Walk back between.` : '';
    const first = i.runFirst ? ' Run first: it is your warm-up for the lift.' : '';
    return easy + strides + first;
  }
  if (i.kind === 'race') return 'Your race. Start slower than you want to.';
  return '';
}

// ---- why the week looks like this. Up to three, already ordered by the engine.
export function why(w) {
  switch (w.code) {
    case 'cap_longest': return `No run is longer than your longest lately, ${num(w.v)} ${w.u}.`;
    case 'added_day': return 'The same distance as your usual week, over two days instead of one.';
    case 'third_run_later': return 'Two runs for a month. A short third joins in week five.';
    case 'patchy_month': return `You ran ${w.weeks === 1 ? 'one' : 'two'} of the last four weeks, so this starts a little under your usual.`;
    case 'gently': return 'A gentler start: week two repeats this one before anything grows.';
    case 'run_first': return `On ${dayName(w.day)}, run first. It warms you up to lift.`;
    case 'own_workout': return "FORM hasn't seen you run, so it won't write your hard days. Tap an easy run to make it your own workout.";
    case 'holds': return 'Your week holds at this size. Tell FORM when you want to build.';
    case 'space_between': return 'Your three days are in a row. Two runs give you a day between them.';
    case 'strides_week2': return 'Strides come in week two, once this one has gone well.';
    case 'strides_now': return 'Strides are four short pickups after an easy run: quick and relaxed, never a sprint.';
    case 'runwalk_start': return 'Jog a minute, walk two. Time on your feet is the whole job this week.';
    case 'steady_start': return 'Short on purpose. Running loads your legs in its own way, however fit you are.';
    default: return '';
  }
}

// ---- when the week starts
export function starts(first) {
  if (!first.weekStart) return '';
  if (first.startsThisWeek) return 'Starts this week.';
  return first.track === 'minutes'
    ? `Starts ${dateWords(first.weekStart)}.`
    : `Starts ${dateWords(first.weekStart)}. This week stays yours.`;
}

// ---- when FORM writes nothing: why, and what to do next
export function stop(code, ctx = {}) {
  const saved = 'Your answers stay on this device, so your week is one tap away when you come back.';
  switch (code) {
    case 'minor': return {
      title: 'FORM is written for adults',
      body: 'The weeks FORM writes are sized for adults. The right start for you is a coach who can watch you run.',
      next: ['Ask about your school team or a local running club.'],
      brice: 'A parent can write',
    };
    case 'medical': return {
      title: 'This one is for your doctor first',
      body: "You said a doctor has limited your exercise, or that you get chest pain, dizziness or fainting when you push. FORM can't judge that, and it won't guess.",
      next: ['If your chest hurts now, or you feel faint, call your local emergency number.', 'Ask your doctor whether easy running is right for you now.', `When they say yes, come back. ${saved}`],
      brice: 'Write to Brice',
    };
    case 'condition': return {
      title: 'Ask your doctor first',
      body: "It's one question: is easy running right for me now? FORM can't answer it. Someone who knows your health can.",
      next: ['Ask at your next visit, or call.', `Come back with their yes. FORM will start you gently. ${saved}`],
      brice: 'Write to Brice',
    };
    case 'pain': return {
      title: 'Not while it hurts',
      body: "FORM doesn't write running through pain. That needs someone who can look at it.",
      next: ['Have a physio or doctor look at it.', 'Walk and lift as they allow.', `Come back when it has settled. ${saved}`],
      brice: 'Write to Brice',
    };
    case 'not_cleared': return {
      title: 'Wait for the all-clear',
      body: "You stopped for an injury and nobody has cleared you to run yet. That call belongs to whoever is treating it.",
      next: ['Ask them when easy running can start.', 'Come back with their yes. FORM will start you gently, with walking built in.'],
      brice: 'Write to Brice',
    };
    case 'their_plan': return {
      title: 'Stay with the plan you have',
      body: "Your return plan was written by someone who examined you. FORM shouldn't write over it.",
      next: ['Follow it to the end.', 'Then come back. FORM picks up from wherever it leaves you.'],
      brice: 'Write to Brice',
    };
    case 'race_close': return {
      title: 'Keep the plan that got you here',
      body: `Your ${ctx.race ? raceName(ctx.race.distance) : 'race'} is under three weeks away. This close, the right week is a taper, and FORM doesn't know the training you would be tapering from.`,
      next: ['Run your race on your own plan.', 'Come back after. FORM will ask how it went and write your first week back.'],
      brice: 'Ask Brice about race week',
    };
    case 'hurt': return {
      title: 'FORM has stopped building',
      body: "You said something hurts. Nothing new is written until it has settled.",
      next: ['Rest it, and have it looked at if it is still there in a few days.', 'Chest pain, faintness or trouble breathing is different: get help right away.', 'Tell FORM when it feels normal again.'],
      brice: 'Write to Brice',
    };
    case 'after_race': return {
      title: 'How did it go?',
      body: 'FORM writes the week after a race once you tell it how you feel.',
      next: ['Take a few easy days first.'],
      brice: 'Tell Brice about it',
    };
    default: return {
      title: 'One more answer needed',
      body: 'FORM is missing something it needs before it can write your week.',
      next: ['Go back and finish the questions.'],
      brice: null,
    };
  }
}

// ---- moving a run
export function moveNote(code, ctx = {}) {
  const near = (ctx.near || []).map(dayName).join(' and ');
  switch (code) {
    case 'clear': return 'Clear';
    case 'back_to_back': return `Back to back with ${near}`;
    case 'back_to_back_new': return `Back to back with ${near}: a lot this early`;
    case 'after_legs': return 'Day after legs';
    case 'long_after_legs': return 'Day after legs: hardest day for a long run';
    case 'run_first': return 'Lifting day: run first';
    case 'day_before_long': return 'Day before your long run';
    case 'class_day': return 'Class that day';
    case 'not_your_day': return 'Not one of your days';
    case 'strides_off': return 'Strides come off';
    case 'taken': return 'Already has a run';
    case 'past': return 'Gone';
    default: return '';
  }
}
export function moved(toDay, notes) {
  const bits = [];
  if (notes.includes('run_first')) bits.push('Run first, then lift.');
  if (notes.includes('strides_off')) bits.push('The strides come off: fast running stays away from leg day.');
  if (notes.includes('long_after_legs')) bits.push('Your legs will be heavy from the day before. Start slower than usual.');
  else if (notes.includes('after_legs')) bits.push('Keep it very easy: it follows leg day.');
  if (notes.includes('back_to_back_new')) bits.push('Two days in a row is a lot this early. Walk more on the second.');
  return [`Moved to ${dayName(toDay)}.`, ...bits].join(' ');
}
export const alsoOffer = also => `FORM would also move ${dayName(also.from)}'s run to ${dayName(also.to)}, so the week still has room in it.`;
export const pick = "FORM's pick";
export const askDay = (from, to) => `<h3>Is ${dayName(to)} free this week?</h3><p>You'd run two days in a row.</p><div class="acts"><button class="pill" data-sure="${to}">Yes, move it</button><button class="text" data-cancel>Keep it on ${dayName(from)}</button><button class="text" data-leave="${from}">Leave it out this week</button></div>`;

// ---- the race
export function raceLine(o) {
  if (!o) return '';
  const when = dateWords(o.date).split(', ')[1];
  if (!o.known) return `FORM will tell you where you will be by ${when} after your first four weeks.`;
  if (o.enough) return `That is the usual build for a ${raceName(o.distance)}, and it lands before ${when}.`;
  const head = `The usual is ${num(o.usual)}. FORM won't rush you there by ${when}.`;
  // under six tenths of the distance, walk breaks are not an honest answer
  return o.peakLong / raceDistance[o.distance][o.unit] >= 0.6
    ? `${head} Plan on walk breaks: a minute at every ${o.unit === 'km' ? 'second kilometer' : 'mile'}, from the first one, while it still feels easy.`
    : `${head} That is a big gap. A shorter race that day, or a later one, would suit you better.`;
}
export const raceDistance = { '5k': { mi: 3.1, km: 5 }, '10k': { mi: 6.2, km: 10 }, half: { mi: 13.1, km: 21.1 }, marathon: { mi: 26.2, km: 42.2 } };
export const teachMove = 'Drag a run to move it to another day';

// ---- a held or changed week, in the week's header
export function weekNote(w) {
  if (w.raceWeek) return 'Race week. Two short runs, then your race.';
  if (w.taper) return 'A lighter week before your race.';
  if (w.cutback) return 'A step back, on purpose.';
  if (w.added && w.n > 1) return 'Four good weeks. A short third run joins this one.';
  if (w.held === 'gentle') return 'The same week again, on purpose.';
  if (w.held === 'hard') return 'Last week felt hard, so this one repeats it.';
  if (w.held === 'missed') return 'Last week got away from you. Same week again: nothing lost.';
  return '';
}

export const disclaimer = "FORM is not medical advice. If you are pregnant, recently had a baby or surgery, or manage a health condition, check with your doctor first.";
