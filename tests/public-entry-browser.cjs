'use strict';
/* Public perimeter smoke/visual audit. Starts from home, menu and gallery anchors.
   All requests stay local to the checked-out repo. Never call a live app or submit data. */
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const origin = 'https://speedandform.com';
const engineName = process.env.SF_MENU_BROWSER || 'chromium';
const out = process.env.SF_MENU_ARTIFACTS || '/tmp/site-menu-review';
fs.mkdirSync(path.join(out, 'entry-pages'), { recursive: true });
const source = [
  fs.readFileSync(path.join(root, 'index.html'), 'utf8'),
  fs.readFileSync(path.join(root, 'scripts/site-menu-panel.html'), 'utf8'),
  fs.readFileSync(path.join(root, 'photos/index.html'), 'utf8')
].join('\n');
const internalHrefs = [...source.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)]
  .map(m => m[1]).filter(h => h.startsWith('/') && !h.startsWith('//'));
const routes = [...new Set(internalHrefs.map(h => new URL(h, origin).pathname))]
  .filter(p => !p.startsWith('/assets/') && !p.startsWith('/media/'))
  .sort();
const expected = [
  '/', '/athletes/', '/runs/', '/photos/', '/track/', '/coaching/miami/',
  '/coaching/apply/', '/plans/', '/form/', '/coaching/strength/', '/thursday',
  '/library', '/contact', '/form-house', '/brand/', '/privacy.html',
  '/athlete/', '/labs/speed-that-endures/'
];
assert.ok(!routes.some(p=>/^\/forge-sculpt\/?$/.test(p)), 'No public entry link to the Strength app');
assert.ok(resolveRoute('/forge-sculpt/'), 'Existing subscribers retain their direct route');
for (const p of expected) assert.ok(routes.includes(p), 'Homepage/menu/footer route: '+p);
function resolveRoute(pathname) {
  const plain = decodeURIComponent(pathname);
  if (plain === '/athletes/' || plain === '/athletes') return 'people/index.html';
  const p = plain.replace(/^\//, '').replace(/\/$/, '');
  const options = p ? [p, p + '/index.html', p + '.html'] : ['index.html'];
  return options.find(f => {
    const target=path.resolve(root,f);
    return target.startsWith(root+path.sep) && fs.existsSync(target) && fs.statSync(target).isFile();
  });
}
for (const p of routes) assert.ok(resolveRoute(p), 'No missing first-hop route: '+p);
const report={engine:engineName,routes,checked:[],issues:[],missing:[],screenshots:[],blockedWrites:[]};
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2','.mp4':'video/mp4'};
(async()=>{
  const browser=await ({chromium,webkit}[engineName]).launch();
  try{
    const context=await browser.newContext({reducedMotion:'reduce'});
    await context.route('**/*',async route=>{
      const req=route.request(),u=new URL(req.url());
      if(req.method()!=='GET'){report.blockedWrites.push({path:u.pathname,method:req.method()});return route.abort();}
      if(u.origin!==origin)return route.abort();
      const found=resolveRoute(u.pathname);
      if(!found){report.missing.push(u.pathname);return route.fulfill({status:404,body:'Not found'});}
      return route.fulfill({path:path.join(root,found),contentType:mime[path.extname(found)]||'application/octet-stream'});
    });
    await require('./try-page.cjs')({context, origin, out, engineName});
    const page=await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', e=> report.issues.push({url:page.url(),type:'script',message:e.message}));
    for(const width of [320,390,1024,1440]){
      await page.setViewportSize({width,height:width<=390?844:900});
      for(const route of routes){
        const response=await page.goto(origin+route,{waitUntil:'domcontentloaded'});
        assert.equal(response.status(),200,route+' responds at '+width);
        await page.evaluate(()=>document.fonts.ready);
        const state=await page.evaluate(()=>({
          viewport:innerWidth,root:document.documentElement.scrollWidth,
          body:document.body.scrollWidth,visible:document.body.getBoundingClientRect().height,
          links:[...document.querySelectorAll('a[href]')].length
        }));
        assert.ok(state.visible>100,route+' contains a page at '+width);
        if(state.root>state.viewport+1){
          const offenders=await page.evaluate(()=>[...document.body.querySelectorAll('*')]
            .map(el=>({el,r:el.getBoundingClientRect()}))
            .filter(x=>x.r.width>0 && (x.r.right>innerWidth+2 || x.r.left < -2)
              && !x.el.closest('.sf-menu'))
            .sort((a,b)=>b.r.right-a.r.right)
            .slice(0,12).map(x=>({tag:x.el.tagName,className:String(x.el.className).slice(0,110),
              left:Math.round(x.r.left),right:Math.round(x.r.right),width:Math.round(x.r.width),
              text:(x.el.textContent||'').trim().slice(0,45)})));
          report.issues.push({type:'horizontal-overflow',route,width,state,offenders});
        }
        if(route==='/'){
          const seams=await page.evaluate(()=>{
            const paths=[...document.querySelectorAll('.bend-seam-lanes path')];
            const first=paths.filter(p=>!p.classList.contains('bend-seam-b')&&!p.classList.contains('bend-seam-start'));
            const second=paths.filter(p=>p.classList.contains('bend-seam-b'));
            return first.map((p,i)=>{
              const a=p.getPointAtLength(p.getTotalLength()),b=second[i].getPointAtLength(0);
              return Math.hypot(a.x-b.x,a.y-b.y);
            });
          });
          assert.equal(seams.length,9,'Nine continuous lanes');
          assert.ok(seams.every(gap=>gap<0.2),'Bends join without gaps at '+width);
        }
        report.checked.push({route,width,links:state.links});
        if(width===390||width===1440){
          const slug=route.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'')||'home';
          const file='entry-pages/'+slug+'-'+width+'.png';
          if(route==='/'){
            // Visit each fold before full-page capture so native lazy photographs load.
            const height=await page.evaluate(()=>document.documentElement.scrollHeight);
            for(let y=0;y<height;y+=600){
              await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y);
              await page.waitForTimeout(80);
            }
            await page.evaluate(()=>Promise.all([...document.querySelectorAll('main img, footer img')].map(img=>{img.loading='eager';return img.decode().catch(()=>{});})));
            await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
            await page.waitForTimeout(150);
          }
          await page.screenshot({path:path.join(out,file),animations:'disabled',fullPage:route==='/'});
          report.screenshots.push(file);
        }
      }
    }
    // The entrance uses a first-viewport bend. A short phone must still be
    // able to see and activate the complete coaching action above that turn.
    for(const [width,height] of [[320,568],[375,667],[390,844]]){
      await page.setViewportSize({width,height});
      await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForFunction(()=>document.querySelector('.sf-home-hero-immersive')?.classList.contains('has-bend-seam'));
      const placement=await page.evaluate(()=>{
        const button=document.querySelector('.sf-home-hero-immersive .home-hero-primary').getBoundingClientRect();
        const bend=document.querySelector('.home-entry.home-bend-only').getBoundingClientRect();
        return {buttonTop:button.top,buttonBottom:button.bottom,bendTop:bend.top,height:innerHeight,width:innerWidth};
      });
      assert.ok(placement.buttonTop>=0 && placement.buttonBottom<height-4,'Mobile action visible at '+width+'x'+height+': '+JSON.stringify(placement));
      assert.ok(placement.buttonBottom<=placement.bendTop-4,'Mobile action clears bend at '+width+'x'+height+': '+JSON.stringify(placement));
      const file='entry-pages/home-hero-short-'+width+'.png';
      await page.screenshot({path:path.join(out,file),animations:'disabled'});
      report.screenshots.push(file);
    }
    // Both coaching paths are visible and select the original inquiry offer.
    await page.setViewportSize({width:390,height:844});
    await page.goto(origin+'/coaching/apply/',{waitUntil:'domcontentloaded'});
    const cards=page.locator('.coaching-route-card');
    assert.equal(await cards.count(),2,'Application exposes both coaching routes');
    assert.ok(await page.locator('#coachingChoice').isHidden(),'Original program select is visually replaced');
    await cards.nth(1).click();
    assert.equal(await page.locator('#coachingChoice').inputValue(),'remote','Remote card selects remote inquiry');
    await cards.nth(0).click();
    assert.equal(await page.locator('#coachingChoice').inputValue(),'run','Miami card restores Run Development inquiry');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Coaching route cards fit a phone');
    const choiceFile='entry-pages/application-coaching-390.png';
    await page.screenshot({path:path.join(out,choiceFile),animations:'disabled'});
    report.screenshots.push(choiceFile);
    // Manual navigation must establish the origin for subsequent page-driven movement.
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
    await page.evaluate(()=>document.fonts.ready);
    const sheet=page.locator('[data-world-sheet]');
    await sheet.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await sheet.evaluate(el=>{el.scrollLeft=300;});
    await page.waitForTimeout(80);
    const manual=await sheet.evaluate(el=>el.scrollLeft);
    await page.evaluate(()=>window.scrollBy({top:100,behavior:'instant'}));
    await page.waitForTimeout(180);
    const forward=await sheet.evaluate(el=>el.scrollLeft);
    assert.ok(forward>manual,'Page scroll resumes from the manual carousel position');
    await page.evaluate(()=>window.scrollBy({top:-100,behavior:'instant'}));
    await page.waitForTimeout(180);
    const backward=await sheet.evaluate(el=>el.scrollLeft);
    assert.ok(backward<forward,'Upward page scroll reverses carousel drift');
    assert.ok(Math.abs(backward-manual)<4,'Carousel returns without snapping to its old origin: '+JSON.stringify({manual,forward,backward}));
    // A held touch owns the strip even when the page moves diagonally.
    await sheet.evaluate(el=>el.dispatchEvent(new Event('touchstart')));
    const held=await sheet.evaluate(el=>el.scrollLeft);
    await page.evaluate(()=>window.scrollBy({top:80,behavior:'instant'}));
    await page.waitForTimeout(180);
    assert.ok(Math.abs(await sheet.evaluate(el=>el.scrollLeft)-held)<2,'Touch gesture is not overridden by page drift');
    await sheet.evaluate(el=>el.dispatchEvent(new Event('touchcancel')));
    await page.evaluate(()=>window.scrollBy({top:80,behavior:'instant'}));
    await page.waitForTimeout(180);
    assert.ok(await sheet.evaluate(el=>el.scrollLeft)>held,'Page drift resumes after touch cancellation');
    const beforeResize=await sheet.evaluate(el=>el.scrollLeft);
    await page.setViewportSize({width:1024,height:900});
    await page.waitForTimeout(300);
    assert.ok(Math.abs(await sheet.evaluate(el=>el.scrollLeft)-beforeResize)<2,'Resize preserves the selected carousel position');
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForTimeout(80);
    const still=await sheet.evaluate(el=>el.scrollLeft);
    await page.evaluate(()=>window.scrollBy({top:100,behavior:'instant'}));
    await page.waitForTimeout(180);
    assert.ok(Math.abs(await sheet.evaluate(el=>el.scrollLeft)-still)<2,'Reduced motion disables automatic drift');
    assert.equal(new Set(report.checked.map(c=>c.route)).size,routes.length,'All first-hop routes inspected');
    assert.equal(report.issues.filter(e=>e.type==='horizontal-overflow').length,0,'No horizontal overflow at any public entrance: '+JSON.stringify(report.issues.filter(e=>e.type==='horizontal-overflow')));
    console.log('PASS: '+routes.length+' direct public homepage/menu/footer routes at 320, 390, 1024 and 1440 pixels in '+engineName+'.');
  }catch(e){report.failure=e.stack;throw e;}
  finally{
    fs.writeFileSync(path.join(out,'entry-pages','report-'+engineName+'.json'),JSON.stringify(report,null,2)+'\n');
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
