from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
  browser=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {}),args=['--no-sandbox'])
  for w in (320,390,1024,1440):
    page=browser.new_page(viewport={'width':w,'height':844},reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda err: errors.append(str(err)))
    page.goto('http://localhost:8765/join/?race=newport')
    page.wait_for_function("document.getElementById('next').disabled === false")
    assert page.locator('#hero').inner_text()=='Road to\nNewport.'
    assert page.locator('[name=race]').input_value().startswith('Newport')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    if w in (390,1440):page.screenshot(path=f'/tmp/form-join-{w}.png',full_page=True)
    assert page.locator('.runner').evaluate('(img)=>img.complete && img.naturalWidth>0')
    page.locator('#next').click()
    assert page.locator('#about').is_visible()
    for n,v in [('name','Synthetic Test'),('email','qa@example.invalid'),('location','Miami')]:page.locator('[name='+n+']').fill(v)
    page.locator('[name=registration]').select_option('Registered')
    page.locator('#next').click()
    assert page.locator('#running').is_visible()
    for n,v in [('history','1–3 years'),('frequency','3'),('availability','3'),('half','Yes')]:page.locator('[name='+n+']').select_option(v)
    page.locator('[name=weekly]').fill('16')
    page.locator('[name=longest]').fill('8')
    assert page.locator('[name=half_time]').is_visible()
    page.locator('[name=half_time]').fill('1:55:00')
    page.locator('#next').click()
    assert page.locator('#goal').is_visible()
    assert not page.locator('[name=meals]').is_visible()
    page.locator('[name=goal]').select_option('Set a personal best')
    page.locator('[name=instagram]').fill('@example')
    page.locator('[name=strava]').fill('https://www.strava.com/athletes/12345')
    page.locator('[name=notes]').fill('I work weekend shifts')
    page.locator('.nutrition summary').click()
    page.locator('[name=wake]').fill('6 AM')
    page.locator('[name=meals]').fill('Oats at 7 AM; lunch at noon')
    page.locator('[name=consent]').check()
    calls=[]
    def handle(route):
      if route.request.method=='OPTIONS':
        route.fulfill(status=204,headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'content-type, apikey'});return
      d=route.request.post_data_json
      calls.append(d)
      if len(calls)==1:route.fulfill(status=503,headers={'access-control-allow-origin':'*'},json={'message':'Temporary failure'})
      else:route.fulfill(status=200,headers={'access-control-allow-origin':'*'},json={'accepted':True,'submission_id':d['p_submission_id'],'version':1})
    page.route('**/rest/v1/rpc/submit_website_inquiry',handle)
    page.locator('#send').click()
    page.locator('#status').wait_for(state='visible')
    assert 'couldn’t confirm' in page.locator('#status').inner_text()
    assert page.locator('[name=notes]').input_value()=='I work weekend shifts'
    page.locator('#send').click()
    page.locator('#received').wait_for(state='visible')
    assert calls[0]['p_submission_id']==calls[1]['p_submission_id']
    body=calls[1]['p_payload']['message']
    for v in ['Newport half marathon','1:55:00','@example','strava.com','6 AM','Oats at 7 AM','weekend shifts']:assert v in body,v
    assert len(body)<3000
    assert not errors,errors
    if w==390:page.screenshot(path='/tmp/form-join-received.png',full_page=True)
    page.close()
  page=browser.new_page(viewport={'width':390,'height':844})
  page.goto('http://localhost:8765/join/')
  assert page.locator('#hero').inner_text()=='Your next\nstart.'
  assert page.locator('[name=race]').input_value()==''
  page.locator('[name=race]').select_option('Another race')
  assert page.locator('[name=race_detail]').is_visible()
  page.locator('[name=race]').select_option('No race yet')
  assert not page.locator('[name=race_detail]').is_visible()
  assert not page.locator('[name=registration]').is_visible()
  browser.close()
print('PASS: four viewport sizes, required and conditional fields, optional nutrition, retry + idempotency, receipt, general and Newport entry.')
