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
