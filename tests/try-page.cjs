'use strict';
// Uses the public-entry fixture. All resources come from the checkout. Every write is blocked.
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
module.exports = async function checkTry({ context, origin, out, engineName }) {
  const page = await context.newPage();
  const dir = path.join(out, 'try', engineName);
  fs.mkdirSync(dir, { recursive: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(new URL(r.url()).pathname); });
  page.setDefaultTimeout(5500);
  // Full pages hide the tab bar, so tabs are pressed directly.
  const click = s => s.includes('data-tab') ? page.locator(s).dispatchEvent('click') : page.locator(s).click();
  const shot = async (file, opts = {}) => page.screenshot({path:path.join(dir,file+'.jpg'),type:'jpeg',quality:84,...opts});
  try {
    await page.goto(origin+'/form/try/');
    await page.waitForSelector('#screen .trip');
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1440,1024,390,320]) {
      await page.setViewportSize({width,height:width>500?920:844});
      await shot('home-'+width,{fullPage:true});
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth),'Try width '+width);
    }
    await page.setViewportSize({width:393,height:852});
    for (const who of ['emily','brice','adrian']) {
      await click('button[data-person='+who+']');
      const tabs=await page.locator('#tabs button').count();
      assert.equal(tabs,6);
      for (const mode of ['paper','night']) {
        await click('button[data-look='+mode+']');
        for(let i=0;i<tabs;i++){
          const tab=page.locator('#tabs button').nth(i);
          await tab.dispatchEvent('click');
          const id=await tab.getAttribute('data-tab');
          assert.equal(await page.locator('#screen').getAttribute('data-scene'),id);
          await page.locator('#screen img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
          await page.locator('.mock').screenshot({path:path.join(dir,[who,mode,id].join('-')+'.jpg'),type:'jpeg',quality:88});
          assert.ok(await page.locator('#screen').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Overflow '+who+' / '+mode+' / '+id);
        }
      }
    }
    await click('[data-tab=strength]');
    for(const [i,total] of [21,17,21,14].entries()){
      await click('[data-workout="'+i+'"]');
      assert.equal(await page.locator('.pair small').innerText(),total+' sets');
    }
    await click('[data-start="0"]');
    assert.match(await page.locator('#screen h4').innerText(),/Step-Up/);
    await click('[data-tab=sets]');
    await click('[data-mark="1"]');
    assert.equal(await page.locator('progress').getAttribute('value'),'1');
    await click('[data-mark="1"]');
    assert.equal(await page.locator('progress').getAttribute('value'),'0');
    await click('button[data-person=brice]');
    await click('[data-tab=sunday]');
    await click('[data-sun]');await click('[data-sun]');
    await click('[data-feel=Fresh]');await click('[data-sun]');
    await click('[data-day=Fri]');await click('[data-sun]');await click('[data-goal="A race"]');
    assert.equal(await page.locator('[data-goal="A race"]').getAttribute('aria-pressed'),'true');
    await click('button[data-person=emily]');
    assert.equal(await page.locator('#screen .course li').count(),8);
    await click('[data-tab=road]');
    assert.ok(await page.evaluate(()=>document.querySelector('.ahead').getBoundingClientRect().bottom<document.querySelector('#tabs').getBoundingClientRect().top),'Road ahead visible');
    await click('[data-expand=road]');
    assert.ok(await page.locator('#markers').isVisible());
    await click('[data-tab=week]');
    await click('[data-change]');
    assert.match(await page.locator('#screen').innerText(),/Sun 27/);
    await click('[data-change]');
    assert.match(await page.locator('#screen').innerText(),/Sat 26/);
    for(const area of ['decision','food','lesson','strength']){
      await click('[data-sample='+area+']');
      const frame=page.frameLocator('#sandbox iframe');
      await frame.locator('.fd-demo').waitFor({state:'attached'});
      await page.waitForFunction(()=>document.getElementById('loading').textContent==='Practice week');
      await shot('practice-'+area);
      await click('#close');
    }
    await click('button[data-person=brice]');
    assert.ok(await page.locator('#tabs').isHidden());
    await click('[data-food=Rice]');await click('[data-layer=why]');
    assert.match(await page.locator('.tell').innerText(),/11 miles/);
    await click('[data-food=Avocado]');await click('[data-layer=know]');
    assert.equal(await page.locator('.pill[aria-pressed=true]').count(),2);
    await click('.onward');assert.equal(await page.locator('#screen').getAttribute('data-scene'),'week');assert.ok(await page.locator('#tabs').isVisible());
    assert.equal(await page.locator('#keyword').innerText(),'Make a week yours');
    await click('.key');
    await click('#next40');
    assert.match(await page.locator('#msg40').innerText(),/Choose/);
    const pick=async (key,value)=>click('input[name="'+key+'"][value="'+value+'"] + span');
    await pick('goal','Run and lift');await pick('focus','Speed');await click('#next40');
    await pick('runs','0');await pick('lifts','1');await pick('gym','Bodyweight');await click('#next40');
    await pick('days','Mon');await pick('minutes','30 min');await pick('longday','Mon');await pick('keep','Nothing fixed');await click('#next40');
    assert.equal(await page.locator('#step40').innerText(),'4 of 4');
    await click('summary');
    assert.match(await page.locator('#review40').innerText(),/Bodyweight/);
    // The fixture has no network access. Simulate an unconfirmed response and retry.
    await page.evaluate(()=>{
      window.tryRequests=[];
      window.fetch=async(url,opts)=>{
        window.tryRequests.push({path:new URL(url).pathname,body:JSON.parse(opts.body)});
        return new Response(JSON.stringify({success:window.tryRequests.length===2}),{status:200});
      };
    });
    await page.fill('input[name="name"]','Example');
    await page.fill('input[name="email"]','example@example.invalid');
    await click('#next40');
    await page.locator('#msg40').filter({hasText:'confirmed'}).waitFor();
    assert.match(await page.locator('#msg40').innerText(),/confirmed/);
    assert.equal(await page.inputValue('input[name="email"]'),'example@example.invalid');
    await click('#next40');
    await page.locator('#start40 > h3').waitFor();
    const [first,retry]=await page.evaluate(()=>window.tryRequests);
    assert.equal(first.path,'/functions/v1/form-starting-point');
    assert.equal(first.body.kind,'plan');
    assert.ok(first.body.id);
    assert.deepEqual(first,retry);
    assert.equal(first.body.answers.goal,'Run and lift');
    await page.goto(origin+'/form/try/');
    await page.waitForSelector('#screen .trip');
    for(const mode of ['paper','night']){
      await click('button[data-look='+mode+']');
      await shot('page-'+mode,{fullPage:true});
    }
    await click('.key');
    await pick('goal','Get stronger');
    await click('#only40');
    assert.equal(await page.locator('#step40').innerText(),'Feedback');
    await click('#next40');
    assert.match(await page.locator('#msg40').innerText(),/Leave a note/);
    await click('#back40');
    assert.ok(await page.isChecked('input[name="goal"][value="Get stronger"]'));
    await click('#only40');
    // No previously selected training answer can leave via the feedback-only path.
    await page.evaluate(()=>{
      window.fetch=async(url,opts)=>{
        window.feedbackBody=JSON.parse(opts.body);
        return new Response('{"success":true}',{status:200});
      };
    });
    await page.fill('textarea[name="note"]','Example feedback');
    await click('#next40');
    await page.locator('#start40 > h3').waitFor();
    const feedback=await page.evaluate(()=>window.feedbackBody);
    assert.equal(feedback.kind,'feedback');
    assert.deepEqual(feedback.answers,{note:'Example feedback'});
    assert.deepEqual(errors,[]);
    console.log('PASS: Try, 34 phone views, four widths, local changes and undo, practice demo, simulated retry and feedback privacy. No live submission.');
  } catch (error) {
    const status=await page.evaluate(()=>({
      step:document.querySelector('#step40')?.textContent,
      message:document.querySelector('#msg40')?.textContent,
      button:document.querySelector('#next40')?.textContent,
      simulated:window.tryRequests?.length
    })).catch(()=>null);
    console.log('Try state',status,errors);
    throw error;
  } finally {
    fs.writeFileSync(path.join(dir,'errors.json'),JSON.stringify(errors,null,2));
    await page.close();
  }
};
