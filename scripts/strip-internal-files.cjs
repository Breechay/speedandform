'use strict';
// The site publishes this folder, so everything left in it is a public web page.
// Runs last in the Netlify build and removes what was never meant to be one:
// handbooks, database files, tests, sources and handoffs. The repository keeps them.
// Locally it only lists, unless it is given --in <folder>.
const fs = require('node:fs'), path = require('node:path');

const FOLDERS = ['docs', 'supabase', 'tests', 'scripts', 'design', 'design-review', '.github', '.cursor', '.harness'];
const ROOT_FILES = [/^form_console_.*\.html$/i, /^_(squad|hj)\.html$/, /^Makefile$/];
const TYPES = /(\.(md|sql|ts|tsx|py|cjs|sh|bak|env|example|toml)|\.test\.mjs|\.gitignore|\.gitkeep)$/i;
// Netlify still reads these after the build command. _redirects answers 404 for them.
const NETLIFY_READS = new Set(['netlify.toml', 'netlify', 'garmin-push']);
// Published on purpose: a public page links to each one.
const PUBLISHED = new Set([
  'docs/studies/ADRIAN-INTAKE-UPDATE-20260925.json',
  'docs/studies/ADRIAN-NUTRITION-CALIBRATION-20260927.json',
  'docs/studies/ADRIAN-NUTRITION-DAYLOG-20260923.json',
  'docs/studies/ADRIAN-NUTRITION-DAYLOG-20260926.json',
  'docs/studies/ADRIAN-NUTRITION-FUEL-BY-DAY-20261013.json',
  'docs/studies/ADRIAN-NUTRITION-LABELS-20260923.json',
  'docs/studies/ADRIAN-RACE-CALENDAR-20261027.json',
  'docs/studies/ADRIAN-STUDY-UPDATE-20261013.json',
  'labs/rebuilt-athlete/FORM-METHOD-STUDY-20261126.md',
  'labs/rebuilt-athlete/LONG-RUN-COMPARISON.md',
  'labs/rebuilt-athlete/RUN-EVIDENCE-REVIEW-STANDARD.md',
  'labs/rebuilt-athlete/SPEED-EXPOSURE-LEDGER-20261018.md',
  'labs/rebuilt-athlete/SPEED-FIRST-12-WEEK-20261022.md',
  'method-bible/method.md',
  'the-athletic-life/brief.md',
  'the-athletic-life/discoveries/article.md',
  'the-athletic-life/research/agent-guide.md',
  'the-athletic-life/research/editorial-assessment.md',
  'the-athletic-life/research/sources/athletic-continuity.md',
  'the-athletic-life/research/sources/athletic-institution.md',
  'the-athletic-life/research/sources/intelligence-layer.md',
  'the-athletic-life/research/sources/personal-athletic-practice.md',
  'the-athletic-life/research/sources/personal-athletic-service.md',
  'the-athletic-life/research/sources/steward.md',
  'the-athletic-life/research/sources/the-season.md'
]);

function isInternal(file) {
  if (PUBLISHED.has(file)) return false;
  const [top] = file.split('/');
  if (NETLIFY_READS.has(top)) return false;
  return FOLDERS.includes(top) || (!file.includes('/') && ROOT_FILES.some((rule) => rule.test(file))) || TYPES.test(file);
}

function walk(root, folder = '') {
  return fs.readdirSync(path.join(root, folder), { withFileTypes: true }).flatMap((entry) => {
    const file = folder ? `${folder}/${entry.name}` : entry.name;
    if (entry.name === '.git' || entry.name === 'node_modules' || file === '.netlify') return [];
    return entry.isDirectory() ? walk(root, file) : [file];
  });
}

function strip(root) {
  const gone = walk(root).filter(isInternal);
  gone.forEach((file) => fs.rmSync(path.join(root, file)));
  const missing = [...PUBLISHED].filter((file) => !fs.existsSync(path.join(root, file)));
  if (missing.length) throw new Error(`A published document is missing: ${missing.join(', ')}`);
  const left = walk(root).filter(isInternal);
  if (left.length) throw new Error(`Internal files would be published: ${left.join(', ')}`);
  return gone.length;
}

module.exports = { isInternal, strip, walk, PUBLISHED };

if (require.main === module) {
  const at = process.argv.indexOf('--in');
  const root = at > 0 ? path.resolve(process.argv[at + 1]) : path.resolve(__dirname, '..');
  if (process.env.NETLIFY === 'true' || at > 0) console.log(`Removed ${strip(root)} internal files from the published site.`);
  else console.log(`${walk(root).filter(isInternal).length} internal files would be left out of the published site.`);
}
