import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';

const { isInternal, strip, PUBLISHED } = createRequire(import.meta.url)('../scripts/strip-internal-files.cjs');
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('internal files are never published', () => {
  ['AGENTS.md', 'HANDOFF_CLAUDE_2026-08-30.md', 'docs/ROADMAP.md', 'supabase/migrations/1.sql', 'tests/a.cjs',
    'coach/AGENT_OPERATIONS.md', 'forge/src/App.tsx', 'form_console_v55b.html', 'search.html.bak'].forEach((file) => assert.ok(isInternal(file), file));
});

test('pages and what they load stay', () => {
  ['index.html', 'coach/labs/labs.js', 'private/data.js', 'coach/roster.mjs', 'data/cues.json', 'llms.txt', '_headers', '_redirects',
    'assets/athletes/a.jpg', 'method-bible/method.md', 'garmin-push/receive.mjs', 'netlify/functions/garmin-activities.mjs', 'netlify.toml',
    '.well-known/apple-app-site-association', 'run/brice.vcf'].forEach((file) => assert.ok(!isInternal(file), file));
});

test('every document published on purpose exists', () => {
  PUBLISHED.forEach((file) => assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), file));
});

test('the folder that is published holds none of them', () => {
  const root = mkdtempSync(join(tmpdir(), 'site-'));
  [...PUBLISHED, 'index.html', 'AGENTS.md', 'supabase/x.sql', 'docs/private.md'].forEach((file) => {
    mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), 'x');
  });
  assert.equal(strip(root), 3);
  assert.ok(existsSync(join(root, 'index.html')));
  assert.ok(!existsSync(join(root, 'AGENTS.md')));
});

test('it is the last step of the build, and build-time files answer 404', () => {
  assert.match(read('netlify.toml'), /&& node scripts\/strip-internal-files\.cjs"\n/);
  assert.match(read('_redirects'), /\/netlify\/\*\s+\/404\.html\s+404!/);
});
