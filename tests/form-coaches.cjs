const fs=require('node:fs'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const menu=require('../scripts/build-site-menu.cjs');
const share=require('../scripts/build-public-share.cjs');
for(const file of ['form/index.html','form/coaches/index.html']){
  const html=read(file);
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.equal((html.match(/<header\b/g)||[]).length,1);
  assert.equal(menu.transformHtml(html,file),html);
  assert.equal(share.transform(html,file),html);
  assert.ok(html.includes('href="/form/coaches/"'));
  assert.ok(html.includes('href="/form/"'));
  assert.ok(!html.includes('noindex'));
  for (const match of html.matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)) JSON.parse(match[1]);
}
for(const file of ['sitemap.xml','llms.txt'])assert.ok(read(file).includes('https://speedandform.com/form/coaches/'));
const pdf=fs.readFileSync('form/coaches/form-for-coaches.pdf');
assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
assert.ok(pdf.subarray(-50).toString().includes('%%EOF'));
console.log('Coach and app discovery, menus, share metadata and PDF passed');
const app=read('form/index.html');
for (const term of ['Run farther.', 'Six more minutes', 'Working Saturday?', 'Week 12','The road to 13.1','Strength','Body','Team','/form/athlete.js','/form/athlete.css']) assert.ok(app.includes(term),term);
assert.doesNotMatch(app,/form-landing\.css|44\.5|#07110f|#c9ff36|fl-week-tile/i);
assert.ok(read('form/athlete.css').includes('prefers-reduced-motion'));
for(const f of ['form/coaches/coach.css','form/athlete.css'])assert.doesNotMatch(read(f),/mix-blend-mode:multiply|bendstage|@keyframes become/);
for(let i=0;i<5;i++)assert.ok(app.includes('aria-controls="view'+i+'"')&&app.includes('id="view'+i+'"'));
assert.match(app,/Tuesday lift/);
for(const page of [app,read('form/coaches/index.html')]){
  assert.match(page,/<a [^>]*href="https:\/\/apps\.apple\.com\/us\/app\/speed-form\/id6761313085"/);
  assert.match(page,/defer src="\/form\/depth.js"/);
}
assert.match(read('form/depth.js'),/prefers-reduced-motion/);
