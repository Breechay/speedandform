'use strict';
/* The Running page (form/index.html). Shared checks: tests/app-pages-house.cjs. */
const {check}=require('./app-pages-house.cjs');
const {h,js}=check('form/index.html',{name:'Speed & Form',store:'https://apps.apple.com/us/app/form-running-plans/id6761313085',css:'css/form-landing.css',js:'js/form-landing.js',
  fragments:require('../scripts/form-landing-state.cjs').manifest.retainedFragments,minStoreLinks:2,
  stray:/\bFORM app\b|View FORM|Inside FORM|Breechay Sculpt/,
  mustSay:['App preview','Example week','App illustration · example session.','The app is free to download.'],
  retired:/Your Village|free forever|free for life|automatically improves|AI coach|is a current-release screenshot|Plenty of runners|Half marathon, marathon and HYROX programs/,
  contrast:[['f2f4ef','07110f'],['a4afa9','07110f'],['c9ff36','07110f'],['4b554e','efede7'],['4f5952','efede7']]});
const assert=require('node:assert/strict');
assert.ok(js.includes('data-sf-event'),'Store links keep their existing click attribution');
assert.ok(!h.includes('id="session-tabs"'),'No duplicated five-lesson selector on a product page');
assert.match(h,/<h1 id="hero-title">Train with<br>direction\.<\/h1>/,'Brice-approved training promise');
assert.match(h,/id="practice-title">Run together\.<br>Keep your plan\./,'Shared runs do not replace a private plan');
assert.doesNotMatch(h,/Version 44\.5 is still in review/,'Expired release status is removed');
assert.match(h,/You can train with FORM without using the app\./,'App use is optional for the team');
assert.match(h,/Personal coaching is a separate service\./,'A download does not promise personal coaching');
assert.match(h,/href="\/the-athletic-life\/"[^>]*>The Athletic Life/,'The app connects to the broader north star');
assert.ok(/<svg class="fl-bend"[^>]*preserveAspectRatio="xMidYMax slice"/.test(h)&&h.includes('<!-- sf-bend-run -->'),'Close carries the generated bend');
console.log('PASS: Running page: structure, fragments, links, metadata, structured data, contrast, honest preview labels, keyboard tabs and house identity.');
