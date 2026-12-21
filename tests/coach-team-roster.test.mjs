import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = new URL('..', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

// The browser resolves /private/... from the site root; Node needs real files.
globalThis.document = { addEventListener() {} };
const dir = mkdtempSync(join(tmpdir(), 'console-'));
const load = async (path, name) => {
  const source = read(path)
    .replaceAll("from '/private/", `from '${new URL('private/', root).href}`)
    .replaceAll("from '../roster.mjs'", `from '${pathToFileURL(join(dir, 'roster.mjs')).href}'`);
  writeFileSync(join(dir, name), source);
  return import(pathToFileURL(join(dir, name)).href);
};
const roster = await load('coach/roster.mjs', 'roster.mjs');
const team = await load('coach/labs/team.mjs', 'team.mjs');

const person = (slug, extra = {}) => ({ id: slug, slug, first_name: slug, display_name: slug, roster_grouped: true, ...extra });

test('people land in the coach\'s own groups and a test account is never counted', () => {
  const people = [
    person('ana', { roster_group: 'core-group' }),
    person('ben', { roster_group: 'active-group', dormant_since: '2026-11-19' }),
    person('cal', { dormant_since: '2026-11-19' }),
    person('dee'),
    person('lena', { is_test: true, roster_group: 'core-group' })
  ];
  assert.deepEqual(roster.groupRoster(people).map((group) => [group.key, group.entries.length]),
    [['core', 1], ['active', 1], ['everyone', 1], ['dormant', 1], ['test', 1]]);
  assert.equal(roster.coachedCount(people), 4);
});

test('unreadable groups give one honest list', () => {
  const groups = roster.groupRoster([person('ana', { roster_grouped: false }), person('ben', { roster_grouped: false })]);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].label, 'Athletes');
  assert.equal(groups[0].open, true);
});

test('a face without a photo is initials, and names are escaped', () => {
  assert.doesNotMatch(roster.faceHtml(person('ana')), /<img/);
  assert.match(read('coach/people.css').match(/\.face img \{([^}]*)\}/)[1], /object-position/);
  assert.match(roster.faceHtml(person('ana', { portraitUrl: '/assets/athletes/a.jpg?v=2' })), /data-full="\/assets\/athletes\/a\.jpg\?v=2"/);
  assert.doesNotMatch(roster.rosterHtml([person('x', { first_name: '<b>x' })], {}), /<b><b>x/);
});

test('one strongest reason per person, and a read that failed is never "nothing"', () => {
  const today = '2026-12-21';
  const rows = team.needsALook({
    core: { core: [
      { athlete_id: 'ana', last_from_them: '2026-12-20T15:00:00Z', last_touch: '2026-12-18T00:00:00Z' },
      { athlete_id: 'ben', last_from_them: '2026-12-10T15:00:00Z', last_touch: '2026-12-18T00:00:00Z' }
    ] },
    quiet: { quiet: [{ athlete_id: 'ana', quiet_days: 9 }, { athlete_id: 'cal', quiet_days: 9, missed_key: 2 }] }
  }, today);
  assert.deepEqual(rows.map((row) => row.id), ['ana', 'cal']);
  assert.match(rows[0].text, /^Wrote to you/);
  assert.equal(rows[1].text, '9 days since a logged run, 2 key sessions missed');
  assert.equal(team.needsALook({ core: null, quiet: null }, today), null);
  assert.match(team.changesHtml(null, new Map(), today), /could not be read/);
});

test('one decision written across many sessions is told once', () => {
  const at = '2026-12-20T18:00:00Z';
  const rows = ['s1', 's2', 's2'].map((id, index) => ({ id: index, athlete_id: index ? 'ben' : 'ana',
    planned_session_id: id, version_number: 2, change_reason: 'Return gradually.', created_at: at }));
  const batches = team.groupChanges(rows, '2026-12-21');
  assert.equal(batches.length, 1);
  assert.equal(batches[0].sessions.size, 2);
  assert.equal(batches[0].athletes.size, 2);
});

test('the console takes its photo from the app\'s own roster read', () => {
  const data = read('private/data.js');
  assert.match(data, /supabase\.rpc\('coach_preview_roster'\)/);
  assert.match(data, /publicPortraitUrl\(path\) \|\| fresh\(path\)/);
});

test('coach colours live in one token block', () => {
  assert.doesNotMatch(read('coach/people.css').replace(/color: #fff/g, ''), /#[0-9a-f]{3,8}\b/i);
  const shell = read('coach/workspace-light.css');
  const outside = shell.slice(shell.indexOf('--coach-font:')).replace(/#fff\b/g, '');
  assert.doesNotMatch(outside, /#[0-9a-f]{6}\b/i);
  assert.match(shell, /--coach-accent: #3d698c;/);
});

test('appointments are added to a week and never replace the plan', () => {
  const workflow = read('coach/labs/console-workflow-v2.js');
  assert.doesNotMatch(workflow, /section\.innerHTML/);
  assert.match(read('coach/labs/labs.js'), /loadStrengthWeek\(athleteId, week\.starts_on/);
});

test('a pace is reported as authored, never named from a cutoff', async () => {
  const { structureOf } = await import('../private/render.js');
  const easy = { components: [{ role: 'work', shape: 'continuous', distance: 8, distance_unit: 'mi', position: 1, pace_low: '8:00', pace_low_seconds: 480, pace_high: null, pace_high_seconds: null }] };
  assert.equal(structureOf(easy, { plain: true }), '8 mi at 8:00 or slower');
  assert.equal(structureOf(easy), '8 mi @ 8:00 or slower');
});

test('a photo uploaded in the app shows on every coach page', async () => {
  const source = read('private/portraits.mjs').replace(/^import .*$/m,
    "const supabase = { storage: { from: (bucket) => ({ getPublicUrl: (path) => ({ data: { publicUrl: `https://x/${bucket}/${path}` } }) }) } };");
  writeFileSync(join(dir, 'portraits.mjs'), source);
  const { publicPortraitUrl } = await import(pathToFileURL(join(dir, 'portraits.mjs')).href);
  assert.equal(publicPortraitUrl('avatars/person-id/1.jpg'), 'https://x/collective-media/avatars/person-id/1.jpg');
  assert.equal(publicPortraitUrl('/assets/athletes/a.jpg?v=2'), '/assets/athletes/a.jpg?v=2');
  assert.equal(publicPortraitUrl('person-id/framed.jpg'), null, 'a private photo is signed, never guessed');
  assert.equal(publicPortraitUrl('//elsewhere.example/a.jpg'), null);
  assert.equal(publicPortraitUrl(null), null);
  assert.doesNotMatch(read('coach/runs/runs.js'), /src="\$\{esc\(p\.avatar_path\)\}"/);
});

test('a half-written note waits for the athlete it is about', () => {
  const labs = read('coach/labs/labs.js');
  assert.match(labs, /noteDrafts\.set\(event\.target\.dataset\.slug, event\.target\.value\)/);
  assert.match(labs, /noteDrafts\.delete\(about\.slug\)/, 'only keeping the note clears it');
});

test('a face is never zoomed: the coach\'s own crop is the crop', () => {
  assert.doesNotMatch(read('coach/people.css').match(/\.face img \{([^}]*)\}/)[1], /transform:|scale\(/);
  assert.doesNotMatch(read('coach/roster.mjs'), /portrait_zoom/);
});

test('the photo an athlete chose in the app always wins', () => {
  const data = read('private/data.js');
  const fields = data.match(/const CROP_FIELDS = .*;/)[0];
  const source = data.slice(data.indexOf('export function photoOf')).split('\n}\n')[0].replace('export ', '') + '\n}';
  const photoOf = new Function(`${fields}\n${source}\nreturn photoOf;`)();
  const framed = '11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222.jpg';
  const chosen = photoOf({ portrait_path: framed, portrait_x: 10, portrait_y: 25, portrait_zoom: 1.85 }, 'avatars/p/1.jpg');
  assert.equal(chosen.path, 'avatars/p/1.jpg');
  assert.deepEqual([chosen.crop.portrait_x, chosen.crop.portrait_y, chosen.crop.portrait_zoom], [50, 50, null]);
  assert.equal(photoOf({ portrait_path: framed }, '/assets/athletes/a.jpg').path, framed);
  assert.equal(photoOf({ portrait_path: '/assets/athletes/old.jpg' }, '/assets/athletes/new.jpg').path, '/assets/athletes/new.jpg');
  assert.equal(photoOf({ portrait_path: null }, null).path, null);
});
