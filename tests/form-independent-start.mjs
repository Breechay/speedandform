import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const file=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const E=await import('data:text/javascript;base64,'+Buffer.from(file('form/start/engine.js')).toString('base64'));
const app=file('form/start/app.js');
const src=app.match(/^const SOURCES = .*$/m)[0]+'\n'+app.match(/function source\(\) \{[\s\S]*?\n?\}/)[0];
const source=search=>vm.runInNewContext(src+'\nsource()',{location:{search},URLSearchParams},{timeout:200});
const profile='?utm_source=google&utm_medium=profile&utm_content=track';
assert.equal(source(profile),'search');
for(const [q,v] of [['','direct'],['?from=friend','friend'],['?from=google','direct'],['?from=track','track'],['?from=test','test'],['?utm_source=google&utm_medium=cpc','direct'],[profile+'&from=friend','friend'],[profile+'&from=unlisted','direct'],['?from=unknown','direct']])assert.equal(source(q),v);
console.log('10 source checks passed • profile →',source(profile));
let n=0;
for(const unit of ['mi','km'])for(const days of [['Mon','Wed','Sat'],['Tue','Thu'],['Wed','Fri','Sun']])for(const runsPerWeek of [0,3]){
 const a={safety:{adult:true},goal:'first',today:'2027-01-04',days,unit,runsPerWeek,weeklyDistance:12,longest30:5,experience:runsPerWeek?'over1y':'none'};
 const b=E.firstWeek(a);assert.ok(b.ok);assert.equal(b.week.days.length,7);
 const kept=JSON.parse(JSON.stringify(E.keepable(a)));
 assert.deepEqual(E.rebuild(kept).week,b.week);
 const from=E.runsOf(b.week)[0].day;
 const to=E.moveOptions(b,b.week,from).find(o=>o.ok).day;
 const moved=E.applyMove(b,b.week,from,to);assert.ok(moved.ok);
 assert.deepEqual(E.rebuild(kept,[{op:'move',from,to}]).week,moved.week);
 assert.equal(E.rebuild(kept,[{op:'invalid'}]).ok,false);n++;
}
console.log(n,'synthetic weeks passed • create, rebuild, move, replay, reject invalid edit');
{
 assert.match(file('form/index.html'),/Explore a sample week/);
 assert.match(file('form/try/index.html'),/See the public app/);
 assert.doesNotMatch(file('form/try/try.js'),/Make a week yours/);
 console.log('Sample and public app wording passed • source only');
}

assert.match(app, /if \(d.done\) return finishRun\(d.done\)/);
assert.match(app, /role="alert" data-save-error/);
const alert = {};
const events = [];
let persistent, blocked = true, week = 1, closed = 0;
const S = { plan: {done: {}} };
const ctx = vm.createContext({
  S, KEY: 'test', ui: {}, weekNow: () => ({n: week}),
  document: { querySelector(selector) {
    assert.equal(selector, '.panel [data-save-error]');
    return alert;
  }},
  localStorage: {
    setItem(key, value) {
      assert.equal(key, 'test');
      if (blocked) throw Error('storage unavailable');
      persistent = value;
    },
    getItem() { return persistent; }
  },
  track: event => events.push(event), sendChanges() {},
  closePanel() { closed++; }, again() {}
});
// Exercise the web planner's own storage, save and completion functions.
vm.runInContext([
  app.match(/^const store = \{[\s\S]*?^\};/m)[0],
  app.match(/^function save\(\).*$/m)[0],
  app.match(/^function finishRun\(day\) \{[\s\S]*?^\}/m)[0],
  'globalThis.reload = () => store.get().plan;'
].join('\n'), ctx);
ctx.finishRun('Mon');
assert.match(alert.textContent, /couldn’t save/);
assert.deepEqual(S.plan.done, {});
assert.equal(closed, 0);
assert.deepEqual(events, []);
blocked = false;
ctx.finishRun('Mon');
assert.equal(closed, 1);
assert.equal(ctx.reload().done[1].Mon, true);
S.plan = ctx.reload();
ctx.finishRun('Mon');
blocked = true;
ctx.finishRun('Wed');
assert.deepEqual(Object.keys(S.plan.done[1]), ['Mon']);
assert.deepEqual(Object.keys(ctx.reload().done[1]), ['Mon']);
assert.equal(closed, 1);
blocked = false;
ctx.finishRun('Wed');
week = 2;
ctx.finishRun('Tue');
assert.equal(closed, 3);
assert.deepEqual(JSON.parse(persistent).plan.done, {1:{Mon:true,Wed:true},2:{Tue:true}});
assert.deepEqual(events, ['first_run']);
console.log('Save failure, retry, reload, duplicate tap, prior progress and second week passed');

// 'lift' is the existing mixed goal. Zero recent runs is valid for a returning runner.
assert.match(app, /Your first week of running/);
assert.match(app, /\['lift', 'plan runs around my lifts'\]/);
assert.match(file('form/start/index.html'), /Plan your runs around your lifting days/);
for (const unit of ['mi', 'km']) {
  const liftDays = ['Mon', 'Wed', 'Fri'];
  const days = ['Tue', 'Thu', 'Sat'];
  const a = {safety:{adult:true}, goal:'lift', unit, today:'2027-01-04',
    runsPerWeek:0, experience:'none', liftDays, legDays:['Mon'], days};
  assert.equal(E.firstWeek({...a, days:[]}).stop, 'no_days');
  const result = E.firstWeek(a);
  assert.ok(result.ok);
  const runs = E.runsOf(result.week);
  assert.ok(runs.length && runs.every(run => days.includes(run.day)));
  const markers = result.week.days.flatMap(day =>
    day.items.filter(i => i.kind === 'lift').map(i => [day.day, i.legs]));
  assert.deepEqual(markers, [['Mon', true], ['Wed', false], ['Fri', false]]);
  assert.deepEqual(E.rebuild(JSON.parse(JSON.stringify(E.keepable(a)))).week, result.week);
}
console.log('Running scope, empty availability, existing lifts and replay passed in mi and km');
