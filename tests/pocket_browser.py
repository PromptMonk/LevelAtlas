"""Run from repository root with Playwright and Chromium installed."""
import os, shutil, threading, http.server
from playwright.sync_api import sync_playwright
class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'))
    p=browser.new_page(viewport={'width':375,'height':760},has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.add_init_script("""let frame=0;window.requestAnimationFrame=f=>window.tick=f;
    window.advance=n=>{for(let i=0;i<n;i++)window.tick(++frame*1000/60)}""")
    p.goto(f'http://127.0.0.1:{server.server_port}/')
    p.wait_for_url('**/pocket.html')
    def tap(selector):
        r=p.locator(selector).bounding_box()
        p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
    def advance(n): p.evaluate('advance('+str(n)+')')
    def layout():
        for w,h in [(320,568),(375,760),(430,932)]:
            p.set_viewport_size(dict(width=w,height=h))
            r=p.locator('#controls').bounding_box()
            print(w,r['y']+r['height'])
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert p.evaluate("Array.from(document.querySelectorAll('#controls button')).every(b=>b.getBoundingClientRect().left>=0&&b.getBoundingClientRect().right<=innerWidth)")
    assert p.is_visible('#cover') and not p.is_visible('#app')
    assert p.evaluate("localStorage.getItem('levelatlas.pocket.v02')") is None
    assert p.inner_text('#play')=='开始闯关'
    for w,h in [(320,568),(375,812),(430,932),(1200,780)]:
        p.set_viewport_size(dict(width=w,height=h))
        for selector in ['#coverLang','#play','#destination','#wordmark']:
            r=p.locator(selector).bounding_box()
            assert 0<=r['x']<=w-r['width'] and 0<=r['y']<=h-r['height']
    p.emulate_media(reduced_motion='reduce')
    advance(20)
    still=p.locator('#panorama').evaluate('c=>c.toDataURL()')
    advance(90)
    assert still==p.locator('#panorama').evaluate('c=>c.toDataURL()')
    p.emulate_media(reduced_motion='no-preference')
    advance(60)
    assert still!=p.locator('#panorama').evaluate('c=>c.toDataURL()')
    p.set_viewport_size(dict(width=320,height=568))
    tap('#coverLang')
    assert p.inner_text('#play')=='Start adventure'
    tap('#play')
    assert p.inner_text('#title')=='Sugar Express'
    tap('#lang')
    tap('#home')
    assert p.inner_text('#play')=='继续冒险'
    tap('#play')
    layout()
    tap('#lang')
    assert p.inner_text('#title')=='Sugar Express'
    tap('#game')
    advance(150)
    assert '× 1' in p.inner_text('#hud2')
    tap('#controls button')
    for j,route in enumerate(['s s g s g','g s ss g s','s g ss s gg','ss gg s g ss g','g ss gg ss g gg','gg ss gg s ss gg']):
        prev=0
        for i,o in enumerate(route.split()):
            for offset in ([.54,.21] if len(o)==2 else [.39]):
                frame=round((1.55+i*(1.53 if j>=3 else 1.83)-offset)*60)
                advance(frame-prev)
                p.keyboard.press('Space')
                prev=frame
        advance(631-prev)
        print(p.inner_text('#hud1'),p.inner_text('#hud2'))
    assert p.locator('.pixelWalker').is_visible()
    p.wait_for_function("document.querySelector('#title').textContent==='Aurora Rink'",polling=100,timeout=3500)
    layout()
    for seq in ['RDLU','ULURDL','RULRDLDL','LDRDRURUDL','DRDLRULURULR','DRULULRDLRDLUR']:
        for k in seq: tap('#controls button:nth-child('+str(1+'LUDR'.index(k))+')')
        advance(55)
    p.wait_for_function("document.querySelector('#title').textContent==='Pulse Harbor'",polling=100,timeout=3500)
    p.reload()
    assert p.inner_text('#play')=='Continue'
    assert '003' in p.inner_text('#destination')
    tap('#play')
    layout()
    assert p.inner_text('#title')=='Pulse Harbor'
    tap('#game')
    advance(2400)
    assert '♥ 0' in p.inner_text('#hud1')
    import math
    for wave in range(3):
        if wave: tap('#controls button:last-child')
        tap('#controls button')
        r=p.locator('#game').bounding_box()
        for i in range(16):
            a=(i+wave*2)*2.47
            p.touchscreen.tap(r['x']+r['width']*(180+131*math.cos(a))/360,r['y']+r['height']*(174+109*math.sin(a))/320)
            advance(115)
        print(p.inner_text('#hud1'),p.inner_text('#hud2'))
    p.wait_for_selector('#again',timeout=3500)
    tap('#again')
    assert p.inner_text('#title')=='Sugar Express'
    assert not p.is_disabled('#next')
    tap('#home')
    assert '001' in p.inner_text('#destination')
    p.evaluate('''localStorage.setItem("levelatlas.pocket.v02",
        JSON.stringify({lang:"zh",last:2,cleared:[0]}))''')
    p.reload()
    assert '002' in p.inner_text('#destination')
    tap('#play')
    assert p.inner_text('#title')=='极光冰庭' and p.is_disabled('#next')
    assert not errors,errors
    print('PASS Chromium')
    browser.close()
