"""The web first week: what's done stays done, and FORM never holds an older week than the page.
Run: python3 tests/first-week-faults-browser.py [folder holding form/start]. No real requests leave the browser."""
import json, sys, threading, http.server, functools, os, datetime
from playwright.sync_api import sync_playwright
ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOT = os.environ.get('SHOTS')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/form/start/?walk'
ANS = dict(unit='mi', goal='lift', runsPerWeek=3, weeklyDistance=12, longest30=5, weeksConsistent=4, experience='over1y', canJog20=None, away=None, awayReason=None,
  days=['Tue','Thu','Sun'], longDay='Sun', liftDays=['Mon','Fri'], legDays=['Fri'], fixed=[], race=None, today='2026-12-28', ranThisWeek=False,
  safety=dict(adult=True, pain=False, medical=False, lastYear=False, condition=False))
fails = []
def ok(name, cond, got=''):
    print(('ok   ' if cond else 'FAIL ') + name + ('' if cond else f'  got {got}')); cond or fails.append(name)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    class Case:
        def __init__(s):
            s.up = True; s.hold = False; s.held = []; s.sent = []; s.ctx = b.new_context(viewport=dict(width=390, height=844), device_scale_factor=2, service_workers='block', timezone_id='America/New_York', locale='en-US')
            s.p = s.ctx.new_page(); s.errs = []; s.p.on('pageerror', lambda e: s.errs.append(str(e)))
            s.ctx.route(lambda u: '127.0.0.1' not in u, s.net); s.day(28)
            s.p.goto(URL); s.p.evaluate("""async a => { const E = await import('./engine.js'); const f = E.firstWeek(a); if (!f.ok) throw new Error(f.stop);
              localStorage.setItem('form.firstweek.v1', JSON.stringify({v:1, step:6, a:{unit:'mi',days:a.days,liftDays:a.liftDays,legDays:a.legDays,fixed:[]}, plan:{answers:E.keepable(a), ops:[], weeks:[f.week], done:{}, kept:false, madeAt:a.today, source:'direct', version:E.VERSION, taught:true}})); }""", ANS); s.load()
        def net(s, r):
            if r.request.method != 'POST': return r.abort()
            try: body = json.loads(r.request.post_data)
            except Exception: body = {}
            if not s.up: return r.abort()
            s.sent.append(body)
            reply = functools.partial(r.fulfill, status=200, headers={'access-control-allow-origin': '*'}, content_type='application/json', body=json.dumps(dict(token='t%d' % len(s.sent), code='ABC234')))
            s.held.append(reply) if s.hold else reply()
        def day(s, d, m=12, y=2026): s.p.clock.set_fixed_time(datetime.datetime(y, m, d, 15, tzinfo=datetime.timezone.utc))
        def load(s): s.p.goto(URL); s.p.wait_for_selector('.tiles')
        def plan(s): return s.p.evaluate("JSON.parse(localStorage.getItem('form.firstweek.v1')).plan")
        def tile(s, d): s.p.click(f'.tile[data-day={d}]')
        def tap(s, q): s.p.click(q); s.p.wait_for_timeout(60)
        def close(s): s.p.evaluate("document.querySelector('.dim') && document.querySelector('.dim').click()")
        def keep(s): s.tap('[data-keep]'); s.p.wait_for_timeout(150); s.close()
        def note(s, d): return s.p.inner_text(f'.tile[data-day={d}] b')
        def runs(s): return [d['day'] for d in s.plan()['weeks'][-1]['days'] if any(i['kind'] == 'run' for i in d['items'])]
        def did(s, d): s.tap(f'[data-open={d}]'); s.tap(f'[data-done={d}]')
        def shot(s, n):
            if SHOT: s.p.wait_for_timeout(900); s.p.screenshot(path=f'{SHOT}/{n}.png')
    # A
    c = Case(); ok('fixture is Tue Thu Sun', c.runs() == ['Tue','Thu','Sun'], c.runs()); c.keep(); c.day(29); c.load(); c.did('Tue'); c.tile('Tue'); c.p.wait_for_timeout(60); c.close(); c.tile('Wed'); c.load()
    ok('A a done run stays on its day (tap)', c.plan()['done'] == {'1': {'Tue': True}} and c.runs() == ['Tue','Thu','Sun'], (c.plan()['done'], c.runs()))
    t, w = c.p.locator('.tile[data-day=Tue] .sq').bounding_box(), c.p.locator('.tile[data-day=Wed]').bounding_box()
    c.p.mouse.move(t['x']+10, t['y']+20); c.p.mouse.down(); c.p.mouse.move(w['x']+15, w['y']+60, steps=6); c.p.mouse.up(); c.load()
    ok('A a done run stays on its day (drag)', c.plan()['done'] == {'1': {'Tue': True}} and c.runs() == ['Tue','Thu','Sun'], (c.plan()['done'], c.runs()))
    # B
    c.tile('Thu'); c.p.wait_for_timeout(60); c.tile('Wed'); c.p.wait_for_timeout(60)
    if c.p.locator('[data-sure]').count(): c.tap('[data-sure]')
    c.p.wait_for_timeout(1100); c.close(); before = c.plan(); ok('B setup moved Thu to Wed', c.runs() == ['Tue','Wed','Sun'], c.runs())
    c.tap('[data-build]'); c.p.wait_for_timeout(200); c.load(); after = c.plan()
    ok('B building up keeps what is done and what was moved', after['done'] == before['done'] and after['ops'] == before['ops'] and after['weeks'] == before['weeks'], (after['done'], after['ops']))
    ok('B the weeks ahead now grow, and FORM has the new answers', after['answers']['goal'] == 'farther' and c.sent[-1].get('action') == 'keep' and c.sent[-1]['answers']['goal'] == 'farther' and c.sent[-1]['ops'] == before['ops'], c.sent[-1])
    # 1
    c = Case(); c.tile('Thu'); c.p.wait_for_timeout(60); names = {d: c.note(d) for d in ['Wed','Fri','Sat']}
    ok("1 no FORM's pick on a day never offered", not any('pick' in v for v in names.values()), names)
    c.tile('Wed'); c.p.wait_for_timeout(60); ok('1 it asks first', c.p.locator('.panel [data-sure=Wed]').count() == 1 and c.runs() == ['Tue','Thu','Sun']); c.shot('ask')
    if c.p.locator('.panel [data-cancel]').count():
        c.tap('.panel [data-cancel]'); ok('1 keep leaves it', c.runs() == ['Tue','Thu','Sun'] and not c.p.locator('.tile.held').count())
        c.tile('Thu'); c.p.wait_for_timeout(60); c.tile('Wed'); c.p.wait_for_timeout(60); c.tap('[data-sure]'); ok('1 yes moves it', c.runs() == ['Tue','Wed','Sun'], c.runs()); c.close()
        c.tile('Wed'); c.p.wait_for_timeout(60); ok("1 a free day of theirs is still FORM's pick", 'pick' in c.note('Thu'), c.note('Thu'))
    # 4
    c = Case(); c.up = False; c.keep(); c.up = True; c.load(); n = c.p.locator('[data-retry]').count(); ok('4 a week FORM never had can be sent later', n == 1); c.shot('retry')
    if n: c.tap('[data-retry]'); c.p.wait_for_timeout(200); c.close(); ok('4 and it is kept', c.plan().get('code') == 'ABC234' and len(c.plan()['weeks']) == 1); ok('4 then the ask is gone', c.p.locator('[data-retry]').count() == 0 or (c.load() or c.p.locator('[data-retry]').count() == 0))
    # 5
    c = Case(); c.keep(); c.up = False; c.tile('Thu'); c.p.wait_for_timeout(60); c.tile('Wed'); c.p.wait_for_timeout(60)
    if c.p.locator('[data-sure]').count(): c.tap('[data-sure]')
    c.close(); c.p.wait_for_timeout(1200)
    c.p.evaluate("document.querySelector('[data-code]').click()"); c.p.wait_for_timeout(250); txt = c.p.inner_text('.panel'); ok("5 no code while FORM's copy is behind", 'ABC' not in txt, txt); c.shot('behind'); c.close()
    c.up = True; c.load(); c.p.wait_for_timeout(300); ok('5 the change is sent when they come back', c.plan()['sent'] == json.dumps(c.plan()['ops'], separators=(',', ':')) and c.sent[-1].get('action') == 'update', c.plan().get('sent'))
    # 6
    c = Case(); c.keep(); c.day(30); c.load(); ok('6 what comes next is not yesterday', c.p.get_attribute('.sheet', 'data-open') == 'Thu', c.p.get_attribute('.sheet', 'data-open')); c.shot('wed')
    c.tap('[data-open=Tue]'); ok('6 yesterday can still be logged', c.p.locator('[data-done=Tue]').count() == 1); c.close()
    c.tile('Thu'); c.p.wait_for_timeout(60); c.tile('Mon'); c.p.wait_for_timeout(60); ok('6 a run cannot move into a day gone by', c.runs() == ['Tue','Thu','Sun'], c.runs())
    # 7: what the page says after FORM answers, without a reload
    foot = lambda c: c.p.inner_text('.foot')
    keeps = lambda c: [x for x in c.sent if x.get('action') == 'keep']
    c = Case(); c.keep()
    ok("7 a kept week never says FORM couldn't be reached", "couldn't" not in foot(c) and not c.p.locator('[data-retry]').count(), foot(c))
    ok('7 and it can still be opened', c.p.locator('.foot [data-code]').count() == 1, foot(c)); c.shot('kept-foot')
    c = Case(); c.hold = True; c.keep()
    ok('7 closing before FORM answers offers no second keep', not c.p.locator('[data-retry], [data-keep]').count() and "couldn't" not in foot(c), foot(c))
    for reply in c.held: reply()
    c.p.wait_for_timeout(200); c.close()
    ok('7 one keep, and the answer shows on the page', len(keeps(c)) == 1 and c.p.locator('.foot [data-code]').count() == 1, (len(keeps(c)), foot(c)))
    c = Case(); c.p.goto(URL.replace('?walk', '?app')); c.p.wait_for_selector('.tiles'); c.keep()
    ok('7 inside FORM, Open my week stays on the page', c.p.locator('.foot [data-code]').count() == 1 and 'Open my week' in foot(c), foot(c))
    c = Case(); c.up = False; c.keep()
    w = c.p.locator('.foot .note').bounding_box()['width'] if c.p.locator('.foot .note').count() else 0
    ok('7 the note under an unsent week is a line, not a column', w > 300, w); c.shot('unsent-foot')
    ok('no page errors', not c.errs, c.errs)
    b.close()
print('failed:', len(fails)); sys.exit(1 if fails else 0)
