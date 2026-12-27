from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
from PIL import Image
# Run everything, or only the named parts, e.g. check.py 1440 motion
parts=sys.argv[1:] or ['1440','1024','768','390','320','motion','features','garden','play']
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(e))
    page.goto(Path('index.html').absolute().as_uri())
    page.evaluate('document.fonts.ready')
    total=page.evaluate('projects.length')
    for w in [int(x) for x in parts if x.isdigit()]:
        page.set_viewport_size({'width':w,'height':960})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        if w in [1440,390,768]:
            page.screenshot(path=f'tools/{w}.png')
            im=Image.open(f'tools/{w}.png')
            im.thumbnail((1050,800))
            im.save(f'tools/{w}.png')
        page.click('nav a[href="#home"]')
        page.click('#sun')
        assert page.locator('#sun').get_attribute('aria-pressed')=='true'
        if w==1440:
            page.mouse.move(20,20)
            page.screenshot(path='tools/night.png')
            im=Image.open('tools/night.png')
            im.thumbnail((920,700))
            im.save('tools/night.png')
        page.click('#sun')
        page.click('#audio')
        assert page.inner_text('#audio')=='Sound on'
        page.click('#audio')
        page.click('.primary')
        page.click('#expand')
        assert page.locator('.card').count()==total
        shown=0
        for tab in page.locator('#filters button').all()[1:]:
            tab.click()
            assert tab.get_attribute('aria-pressed')=='true'
            shown+=page.locator('.card').count()
        assert shown==total
        page.locator('#filters button').first.click()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        for card in page.locator('.card').all():
            card.click()
            assert page.is_visible('dialog')
            assert page.locator('dialog li').count()>=4
            page.wait_for_function("(i=>i.complete&&i.naturalWidth===192)(document.querySelector('dialog img'))")
            assert page.evaluate("(d=>d.scrollWidth<=d.clientWidth)(document.querySelector('dialog'))"),w
            page.keyboard.press('Escape')
        page.click('#expand')
        assert page.locator('.card').count()==3 and page.is_hidden('#filters')
        page.click('footer a[href="#home"]')
    if 'motion' in parts:
        with page.expect_download() as download:
            page.click('.resume')
        assert not download.value.failure()
        page.emulate_media(reduced_motion='no-preference')
        page.set_viewport_size({'width':1280,'height':900})
        page.mouse.move(880,260)
        page.wait_for_timeout(500)
        page.wait_for_selector('#sun')
        assert page.locator('.scene canvas').is_visible()
        # Scroll effects with motion enabled
        page.evaluate("document.querySelector('#experience').scrollIntoView({behavior:'instant'})")
        page.wait_for_function("document.querySelector('nav [aria-current]').hash==='#experience'")
        page.locator('#toolkit button').first.click()
        count=int(page.locator('#toolkit button i').first.inner_text())
        assert page.locator('.card').count()==count
        page.click('#tool')
        assert page.locator('.card').count()==total and page.locator('#tool').count()==0
        page.click('#expand')
        assert page.locator('.star').count()==3
        for left in range(2,-1,-1):
            page.locator('.star').first.click(force=True)
            assert page.locator('.star').count()==left
        assert 'All 3' in page.inner_text('#toast')
        page.evaluate("document.querySelector('#contact').scrollIntoView({behavior:'instant'})")
        page.wait_for_function("[...document.querySelectorAll('footer .reveal')].every(e=>e.classList.contains('in'))")
        # Without WebGL, on its own page so later parts keep a working canvas
        plain=browser.new_page(reduced_motion='reduce')
        plain.on('pageerror',lambda e:errors.append(e))
        plain.add_init_script("delete window.OffscreenCanvas; HTMLCanvasElement.prototype.getContext = () => null")
        plain.goto(Path('index.html').absolute().as_uri())
        assert plain.is_hidden('#sun')
        plain.click('nav a[href="#work"]')
        plain.close()
    if 'features' in parts:
        page.set_viewport_size({'width':1280,'height':900})
        # Command menu
        page.keyboard.press('/')
        page.keyboard.type('fishing')
        page.keyboard.press('Enter')
        assert page.inner_text('dialog h3')=='Fishing Life' and '#project/fishing-life' in page.url
        page.keyboard.press('ArrowRight')
        assert page.inner_text('dialog h3')!='Fishing Life'
        page.keyboard.press('ArrowLeft')
        assert page.inner_text('dialog h3')=='Fishing Life'
        page.locator('dialog strong button',has_text='Unity').click()
        assert page.is_hidden('dialog')
        page.wait_for_function("!location.hash.startsWith('#project')")
        assert page.locator('.card').count()==2
        # Search
        page.click('#tool')
        page.fill('#finder input','keycloak')
        assert 0<page.locator('.card').count()<total
        page.fill('#finder input','zzzz')
        page.click('.empty button')
        assert page.locator('.card').count()==total
        # Game
        page.click('#play')
        page.click('.start')
        page.keyboard.down('ArrowLeft')
        page.wait_for_function("+document.querySelector('#game output').textContent>0",timeout=15000)
        page.keyboard.up('ArrowLeft')
        page.keyboard.press('Escape')
        assert page.is_hidden('#game')
        # Moonlight is remembered, and project links open directly
        page.click('nav a[href="#home"]')
        page.click('#sun')
        page.goto(Path('index.html').absolute().as_uri()+'#project/vimp')
        page.reload()
        assert page.inner_text('dialog h3')=='VIMP'
        page.keyboard.press('Escape')
        page.wait_for_selector('#sun[aria-pressed="true"]')
    if 'garden' in parts:
        page.emulate_media(reduced_motion='no-preference')
        page.set_viewport_size({'width':1280,'height':900})
        page.reload()
        page.evaluate("scrollTo({top:1e6,behavior:'instant'})")
        page.wait_for_function("time>.45")
        canvas=page.locator('#dawn canvas')
        def spot(expr):
            x,y=page.evaluate(f"(()=>{{const s={expr},b=land.getBoundingClientRect();return [b.left+s.x*b.width/land.width,b.top+s.y*b.height/land.height]}})()")
            return x,y
        # Drag the sun to midday
        x,y=spot('sunSpot()')
        page.mouse.move(x,y); page.mouse.down(); page.mouse.move(x,y-300,steps=6); page.mouse.up()
        page.wait_for_function("time>.95")
        for left in [.1,.2,.45]:
            page.mouse.click(*spot(f'({{x:land.width*{left},y:land.height-3}})'))
        assert page.evaluate('garden.length')==3
        page.mouse.click(*spot('({x:land.width*.5,y:land.height*.15})'))
        page.click('#chat')
        assert page.is_visible('.bubble')
        page.evaluate("ufo={way:1,x:land.width*.4,y:30}")
        page.mouse.click(*spot('({x:ufo.x+5,y:ufo.y+2})'))
        page.wait_for_function("finished()")
        page.reload()
        assert page.evaluate('garden.length')==3 and page.locator('#goals .done').count()==5
        page.click('#clear')
        assert page.evaluate('garden.length')==0
        page.locator('#postcard label').nth(1).click()
        assert 'project in mind' in page.input_value('#postcard textarea')
        page.fill('#postcard textarea','My own words')
        page.locator('#postcard label').nth(2).click()
        assert page.input_value('#postcard textarea')=='My own words'
    if 'play' in parts:
        page.emulate_media(reduced_motion='no-preference')
        page.reload()
        for w in [1440,390,320]:
            page.set_viewport_size({'width':w,'height':900})
            page.locator('#starmap').scroll_into_view_if_needed()
            page.wait_for_function("mapWidth===chart.clientWidth")
            # Every star and tool stays inside the map, and no two stars overlap
            assert page.evaluate("nodes.every(n=>n.x>=14&&n.x<=mapWidth-14&&n.y>=14&&n.y<=chart.clientHeight-14)"),w
            assert page.evaluate("hubs.every(h=>h.x-h.button.offsetWidth/2>=0&&h.x+h.button.offsetWidth/2<=mapWidth)"),w
            assert page.evaluate("nodes.every((a,i)=>nodes.every((b,j)=>i===j||Math.hypot(a.x-b.x,a.y-b.y)>14))"),w
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        page.set_viewport_size({'width':1280,'height':900})
        page.evaluate("nodes[0].button.click()")
        assert page.inner_text('dialog h3')==page.evaluate('projects[0].name')
        page.keyboard.press('Escape')
        page.click('#open-match')
        for name in page.evaluate("[...new Set([...board.children].map(t=>t.project.name))]"):
            for i in page.evaluate("n=>[...board.children].flatMap((t,i)=>t.project.name===n?[i]:[])",name):
                page.locator('.tile').nth(i).click()
        assert 'Cleared in 6' in page.inner_text('.news')
        page.keyboard.press('Escape')
        for label in ['Rain','Snow']:
            page.click('#weather')
            assert label in page.inner_text('#weather')
        page.reload()
        page.click('#open-log')
        won=page.locator('#log .won b').all_inner_texts()
        assert 'Sharp memory' in won and 'Stargazer' in won,won
        page.keyboard.press('Escape')
    assert not errors,errors
    print('Checks passed')
