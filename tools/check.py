from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
from PIL import Image
# Run everything, or only the named parts, e.g. check.py 1440 motion
parts=sys.argv[1:] or ['1440','1024','768','390','320','motion','features','garden','defend','languages','speech','play','world',*[f'styles{n}' for n in range(1,11)],'panel','cards',*[f'sides{n}' for n in range(1,6)],'hall',*[f'overlaps{n}' for n in range(1,6)],*[f'words{n}' for n in range(1,6)],'scenes','pictures1','pictures2','pictures3','worlds1','worlds2','worlds3','worlds4',*[f'modes{n}' for n in range(1,11)],'moving','daynight','starmap']
# Finds text that is hard to read against the solid colour behind it. Text on gradients is left out.
FAINT=r'''()=>{
 const rgb=s=>{const m=s.match(/[\d.]+/g).map(Number);if(s.startsWith('color(')){return [m[0]*255,m[1]*255,m[2]*255,m[3]??1]}return [m[0],m[1],m[2],m[3]??1]};
 const css=getComputedStyle(document.documentElement);
 const seen={},w=document.createTreeWalker(document.body,4);
 while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(!n.data.trim()||e.closest('#deep,#game,#dawn,script,style,noscript,[aria-hidden=true],#poster'))continue;
  if(!e.checkVisibility({opacityProperty:false,visibilityProperty:true}))continue;
  const c=getComputedStyle(e);if(c.webkitTextFillColor==='rgba(0, 0, 0, 0)'||c.color==='rgba(0, 0, 0, 0)')continue
  let layers=[],grad=false;for(let p=e;p;p=p.parentElement){const q=getComputedStyle(p),b=rgb(q.backgroundColor);if(q.backgroundImage!=='none'&&p!==document.body&&p!==document.documentElement){grad=true;break}if(b[3]>0)layers.push(b);if(b[3]===1)break}
  if(grad)continue
  let base=parse(css.getPropertyValue('--bg')).slice(0,3);
  for(const l of layers.reverse())base=mixColors(base,l,l[3]);
  const f=rgb(c.color),r=contrast(mixColors(base,f,f[3]),base),big=parseFloat(c.fontSize)>=24||(parseFloat(c.fontSize)>=18.7&&c.fontWeight>=700);
  if(r<(big?3:4.5)){const k=e.tagName+(e.id?'#'+e.id:'')+'.'+e.className+' in '+(e.parentElement.id||e.parentElement.className||e.parentElement.tagName);seen[k]??=n.data.trim().slice(0,18)+' '+r.toFixed(2)}
 } return seen}'''
# Finds text and buttons drawn over each other: within the page, or by something fixed on screen.
OVERLAPS=r'''()=>{
window.boxesOf=()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
const seen=e=>{for(let a=e;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(s.visibility=="hidden"||s.display=="none"||+s.opacity<.05)return false}return true};
while(n=w.nextNode()){if(!n.data.trim())continue;const e=n.parentElement;if(e.closest("script,style,#sky,#drift,.wall,.star,canvas,noscript,template,.sr,[hidden],#toast,.confetti,.plane"))continue;if(!e.offsetWidth&&!e.getClientRects().length)continue;if(!seen(e))continue;
const r=document.createRange();r.selectNodeContents(n);for(const b of r.getClientRects()){if(b.width<2||b.height<2)continue;const h=b.height*.24;let L=b.left,R=b.right,A=b.top+h,D=b.bottom-h;for(let a=e;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(s.overflowY!='visible'||s.overflowX!='visible'){const c=a.getBoundingClientRect();L=Math.max(L,c.left);R=Math.min(R,c.right);A=Math.max(A,c.top);D=Math.min(D,c.bottom)}if(s.position=='fixed')break}if(R-L<2||D-A<2)continue;out.push({e,t:n.data.trim().slice(0,18),l:L,r:R,a:A,b:D})}}
for(const e of document.querySelectorAll("header .btn,.brand,.actions .btn,#to-3d,#audio,#open-menu,#poster,#orb,.card button,.filters button,#hall .btn")){if(!seen(e)||!e.offsetWidth)continue;const b=e.getBoundingClientRect();out.push({e,t:"["+(e.id||e.className||e.tagName).toString().slice(0,16)+"]",l:b.left+1,r:b.right-1,a:b.top+1,b:b.bottom-1,box:1})}
return out};
const fixed=e=>{for(let a=e;a&&a!==document.body;a=a.parentElement)if(getComputedStyle(a).position=="fixed")return a;return null};
window.clash=(only)=>{const B=boxesOf().map(x=>({...x,f:fixed(x.e)}));const bad=new Set();const H=innerHeight;
for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const p=B[i],q=B[j];if(p.e===q.e||p.e.contains(q.e)||q.e.contains(p.e))continue;
if(only?(!p.f===!q.f):(!p.f!==!q.f))continue;
if(only&&(p.f||q.f).matches("header"))continue;const hd=document.querySelector("header").getBoundingClientRect(),fx=p.f?p:q;if(fx.b<=hd.bottom&&document.documentElement.classList.contains("stuck"))continue; // bar with its own background
const x=Math.min(p.r,q.r)-Math.max(p.l,q.l),y=Math.min(p.b,q.b)-Math.max(p.a,q.a);if(x>2&&y>2)bad.add(p.t+" × "+q.t+" "+Math.round(x)+","+Math.round(y))}
return [...bad].slice(0,8)}}'''
with sync_playwright() as p:
    # The 3D parts use the graphics card, which is many times faster
    gpu={'channel':'chromium','args':['--enable-gpu','--ignore-gpu-blocklist']} if any('world' in x or x=='starmap' for x in parts) else {}
    browser=p.chromium.launch(**gpu)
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
            page.click('a.resume')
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
        assert page.locator('.card').count()==page.evaluate('uses.Unity.length')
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
        canvas=page.locator('#dawn > canvas')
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
    if 'defend' in parts:
        # A real fight, on a computer and on a phone
        for w,h in [(1280,900),(390,844)]:
            page.emulate_media(reduced_motion='no-preference')
            page.set_viewport_size({'width':w,'height':h})
            page.evaluate("localStorage.clear()")
            page.reload()
            # Buildings stand in the garden before the game, and clicking one starts it
            assert page.evaluate('baseHere().length')>=2
            page.evaluate("world.scrollIntoView({block:'end',behavior:'instant'})")
            page.wait_for_timeout(300)
            x,y=page.evaluate("(()=>{const b=land.getBoundingClientRect(),k=b.width/view.w;return [b.left+9*k,b.top+(near(9)-4)*k]})()")
            page.mouse.click(x,y)
            page.wait_for_function('typeof battle!=="undefined"&&battle?.pads.length')
            assert page.is_hidden('#goals') and page.is_hidden('#open-menu')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.wait_for_timeout(500)
            # Build with a click, then upgrade and sell with the keyboard
            before=page.evaluate('battle.coins')
            page.click('.pads button >> nth=1')
            assert page.evaluate('battle.pads[1].sentry.type===0&&battle.coins')==before-50
            page.evaluate('battle.coins=500')
            page.keyboard.press('3')
            page.click('.pads button >> nth=2')
            assert page.evaluate('battle.pads[2].sentry.type')==2
            page.locator('.pads button').nth(1).focus()
            page.keyboard.press('Enter')
            page.keyboard.press('Enter')
            assert page.evaluate('battle.pads[1].sentry.level')==2
            page.keyboard.press('Enter')
            page.keyboard.press('Tab')
            page.keyboard.press('Enter')
            assert page.evaluate('battle.pads[1].sentry')is None
            # The next wave button brings enemies, and the alien shoots by itself
            page.click('#f-next')
            page.wait_for_function('battle.foes.length>0')
            page.evaluate('battle.foes[0].x=walker.x+30')
            page.wait_for_function('battle.shots.length>0')
            # Clicking the sky shoots instead of planting or launching
            plants=page.evaluate('garden.length')
            page.mouse.click(w*.5,h*.75)
            assert page.evaluate('garden.length')==plants
            # Pause stops everything
            page.click('#f-pause')
            x=page.evaluate('battle.foes.map(f=>f.x).join()')
            page.wait_for_timeout(300)
            assert page.evaluate('battle.foes.map(f=>f.x).join()')==x
            page.click('#f-pause')
            # Beating a boss earns the badge
            page.evaluate("spawn('storm',view.w*.7)")
            page.wait_for_selector('.boss')
            page.click('#f-birds')
            assert page.evaluate('battle.helpers.length')==9
            page.evaluate("hurt(battle.foes.find(f=>f.type.boss),1e6)")
            assert page.evaluate("earned.has('defender')")
            # Losing shows the score, and a new game starts clean
            page.evaluate('battle.lives=0')
            page.wait_for_selector('.plate button')
            assert 'You scored' in page.inner_text('.plate')
            assert page.evaluate("Number(remember('defend-best'))")>=400
            page.click('.plate button >> nth=0')
            assert page.evaluate('battle.score===0&&battle.lives===10')
            page.click('#f-leave')
            assert page.is_visible('#goals') and page.evaluate('battle===null')
            assert page.evaluate('baseHere().length')>=1
        # In every style the building squares sit on the buildings
        page.set_viewport_size({'width':1280,'height':900})
        for style in ['pixel','hud','isometric','bento']:
            page.evaluate(f"applyLook({{style:'{style}'}})") if page.evaluate("typeof applyLook==='function'") else page.goto(Path('index.html').absolute().as_uri()+'?style='+style)
            page.wait_for_timeout(300)
            page.click('#defend')
            page.wait_for_function('typeof battle!=="undefined"&&battle?.pads.length')
            page.wait_for_timeout(300)
            off=page.evaluate("(()=>{const b=land.getBoundingClientRect();return Math.max(...battle.pads.map(p=>{const r=p.button.getBoundingClientRect();return Math.abs(r.left+r.width/2-b.left-p.at*b.width)}))})()")
            assert off<4,(style,off)
            page.click('#f-leave')
        # Friends answer, and small birds fly away
        page.evaluate("world.scrollIntoView({block:'end',behavior:'instant'})")
        page.evaluate("friends[0].at=friends[0].goal=.5")
        page.evaluate("extras[0].click({x:friends[0].at*view.w,y:friendFoot(friends[0].at*view.w)-3})")
        assert page.is_visible('.bubble')
        page.emulate_media(reduced_motion='reduce')
        print('defend passed')
    if 'languages' in parts:
        codes=page.evaluate('Object.keys(tongues)')
        page.evaluate('localStorage.clear()')
        page.click('#open-tongue')
        for code in codes[1:]+['en']:
            page.click(f'#tongue [data-tongue="{code}"]')
            page.wait_for_function(f"tongue==='{code}'")
            heading=page.inner_text('#work h2')
            assert (heading=='Selected work')==(code=='en'),(code,heading)
            assert page.evaluate('root.dir')==('rtl' if code=='ar' else 'ltr')
            for w in [1440,768,390,320]:
                page.set_viewport_size({'width':w,'height':900})
                wide=page.evaluate('document.documentElement.scrollWidth')
                assert wide<=w,(code,w,wide)
        page.keyboard.press('Escape')
        page.set_viewport_size({'width':1280,'height':900})
        # Text that scripts write later is translated, and English comes back unchanged
        page.click('#open-tongue')
        page.click('#tongue [data-tongue="es"]')
        page.wait_for_function("tongue==='es'")
        page.keyboard.press('Escape')
        page.evaluate("say('★ Email copied')")
        page.wait_for_function("toast.textContent==='★ Correo copiado'")
        page.click('#expand')
        assert page.inner_text('#filters button >> nth=1').startswith('Empresa ')
        page.keyboard.press('/')
        page.fill('#menu input','currículum')
        assert page.locator('#results [role=option]').count()==1
        page.keyboard.press('Escape')
        # The choice is remembered, and a link can ask for a language
        page.reload()
        page.wait_for_function("tongue==='es'")
        page.evaluate("speakTongue('en',true)")
        page.wait_for_function("tongue==='en'")
        assert page.inner_text('#expand').strip()=='View all projects' and 'Correo' not in page.inner_text('body')
        page.goto(Path('index.html').absolute().as_uri()+'?lang=ja')
        page.wait_for_function("tongue==='ja'")
        # Languages without a file: translated by the browser, or a link when it can't
        page.evaluate("""()=>{self.Translator={availability:async()=>'available',create:async({targetLanguage})=>({translate:async s=>targetLanguage+':'+s,destroy(){}})}}""")
        page.click('#open-tongue')
        page.click('#tongue .more [data-tongue="it"]')
        page.wait_for_function("document.querySelector('#work h2').textContent.includes('it:Selected work')")
        page.click('#tongue [data-tongue="en"]')
        page.wait_for_function("document.querySelector('#work h2').textContent.trim()==='Selected work'")
        page.goto(Path('index.html').absolute().as_uri())
        page.evaluate("()=>{delete self.Translator;localStorage.clear()}")
        page.reload()
        page.evaluate("()=>{self.Translator=undefined}")
        page.click('#open-tongue')
        page.wait_for_selector('#tongue .more a')
        assert 'translate.google.com' in page.get_attribute('#tongue .more a >> nth=0','href')
        page.keyboard.press('Escape')
        print('languages passed')
    if 'speech' in parts:
        # Test browsers have no voices, so this one only pretends to speak
        page.add_init_script("""window.spokenLines=[];window.voiceList=[{name:'Test',lang:'en-US',voiceURI:'t',localService:true},{name:'Test ES',lang:'es-ES',voiceURI:'e',localService:true}];
          window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
          Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>voiceList,speak(u){spokenLines.push([u.lang,u.rate,u.text]);this.t=setTimeout(()=>u.onend(),window.slow??40)},cancel(){clearTimeout(this.t)},addEventListener(){}}});""")
        page.set_viewport_size({'width':390,'height':844})
        page.reload()
        page.click('#open-tongue')
        page.click('.listen button')
        page.wait_for_selector('#player')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.wait_for_function('spokenLines.length>6')
        assert page.locator('.reading').count()==1
        page.click('#player .hold')
        n=page.evaluate('spokenLines.length'); page.wait_for_timeout(200)
        assert page.evaluate('spokenLines.length')==n
        page.evaluate('window.slow=9e5')
        page.select_option('#player .pace','1.5')
        page.click('#player .hold')
        assert page.evaluate('spokenLines.at(-1)[1]')==1.5
        at=page.evaluate('spot3'); page.click('#player button >> nth=2')
        assert page.evaluate('spot3')==at+1
        assert page.evaluate('spokenLines.every(l=>l[2].length<=400)')
        # An open project is read instead of the page, with the player inside its window
        page.keyboard.press('r')
        assert page.is_hidden('#player') and page.locator('.reading').count()==0
        page.evaluate('showProject(projects[0])')
        page.keyboard.press('r')
        page.wait_for_selector('dialog[open] #player')
        assert page.evaluate('projects[0].name') in page.evaluate('spokenLines.at(-1)[2]')
        page.keyboard.press('Escape')
        page.wait_for_selector('#player',state='hidden')
        # Reading follows the language, and says so when there is no voice
        page.evaluate("speakTongue('es')"); page.wait_for_function("tongue==='es'")
        page.evaluate('readAloud()'); page.wait_for_selector('#player')
        assert page.evaluate('spokenLines.at(-1)[0]')=='es-ES'
        page.evaluate("speakTongue('ml')"); page.wait_for_function("tongue==='ml'")
        assert page.is_hidden('#player')
        page.evaluate('readAloud()')
        page.wait_for_function("toast.classList.contains('show')")
        assert page.is_hidden('#player')
        page.evaluate('localStorage.clear()')
        page.goto(Path('index.html').absolute().as_uri())
        print('speech passed')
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
    if 'world' in parts:
        page.emulate_media(reduced_motion='no-preference')
        page.set_viewport_size({'width':900,'height':600})
        page.reload()
        assert page.evaluate("!window.deepWorld")
        page.click('#to-3d')
        page.wait_for_selector('#deep[open]',timeout=60000)
        assert '#3d' in page.url
        page.wait_for_selector('.caption.shown')
        for name in ['Work','Experience','Tools','Contact']:
            page.locator('.dots button',has_text=name).evaluate('b=>b.click()')
            page.wait_for_function("n=>document.querySelector('.dots [aria-current=true]').textContent===n",arg=name,timeout=60000)
        page.wait_for_selector('.caption.shown .row')
        # A tool lists its projects back on the page
        page.evaluate("showTool('React')")
        assert page.is_hidden('#deep') and page.locator('#tool').count()==1
        page.click('#to-3d')
        page.wait_for_selector('#deep[open]',timeout=60000)
        page.evaluate("showProject(projects[0])")
        page.keyboard.press('Escape')
        assert page.locator('#deep').is_visible() and page.is_hidden('dialog')
        page.click('#to-2d')
        assert page.is_hidden('#deep') and page.locator('#to-3d').get_attribute('aria-checked')=='false'
    # The 100 styles, in parts that can run side by side
    for part in [int(x[6:]) for x in parts if x.startswith('styles')]:
        page.set_viewport_size({'width':1280,'height':900})
        ids=page.evaluate('STYLES.map(s=>s.id)')
        assert len(ids)==100
        for style in ids[part-1::10]:
            page.evaluate("s=>wear({style:s,layout:null},false)",style)
            for width in [1280,900,320]:
                page.set_viewport_size({'width':width,'height':900})
                page.wait_for_timeout(350)
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(style,width)
                assert page.evaluate("(()=>{const box=s=>document.querySelector(s).getBoundingClientRect(),a=box('.brand'),b=box('.tools');return a.right<=b.left&&b.right<=innerWidth})()"),(style,width,'header')
                if style!='pixel':
                    assert page.evaluate("document.querySelector('#poster').getBoundingClientRect().bottom<=document.querySelector('#to-3d').getBoundingClientRect().top"),(style,width,'art')
                assert not (faint:=page.evaluate(FAINT)),(style,width,faint)
    if 'cards' in parts:
        page.set_viewport_size({'width':1280,'height':900})
        # No two styles share a layout and a shape, unless the shape is the style's own
        pairs=page.evaluate("STYLES.filter(s=>s.card!=='own').map(s=>s.layout+' '+s.card)")
        assert len(set(pairs))==len(pairs)>40
        page.emulate_media(reduced_motion='reduce')
        page.evaluate(OVERLAPS)
        shapes=page.evaluate('SHAPES.map(s=>s[0])')
        assert len(shapes)==20
        for style in ['dark','paper-quilling']:
            for n,shape in enumerate(shapes):
                for w in [1280,390]:
                    page.set_viewport_size({'width':w,'height':900})
                    for layout in ['grid',['bento','magazine','compact','spotlight','stagger','rows','shelf','timeline'][n%8]]:
                        page.evaluate('([style,layout,card])=>wear({style,layout,card},false)',[style,layout,shape])
                        page.wait_for_function('s=>document.documentElement.dataset.card===s',arg=shape)
                        page.evaluate("document.querySelector('#projects').scrollIntoView({behavior:'instant'})")
                        page.wait_for_timeout(60)
                        where=(style,shape,layout,w)
                        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),where
                        assert not (found:=page.evaluate('clash(false)')),(where,found)
                        # The words stay inside what is left of the card
                        assert page.evaluate("[...document.querySelectorAll('.card')].every(c=>{const a=c.getBoundingClientRect(),b=c.querySelector('small').getBoundingClientRect();return !b.width||b.bottom<=a.bottom+1&&b.right<=a.right+1})"),where
        # Picked in the panel, kept in the link, and a list turns back into cards
        page.set_viewport_size({'width':1280,'height':900})
        page.evaluate("wear({style:'swiss',layout:null,card:null},false)")
        page.click('#open-themes')
        page.click('#tab-layout')
        page.click('.cuts button[value=ticket]')
        page.wait_for_function("document.documentElement.dataset.card==='ticket'&&!document.documentElement.dataset.layout")
        assert 'card=ticket' in page.evaluate('shareLook()')
        page.keyboard.press('Escape')
        page.evaluate("wear({card:'nope'},false)")
        assert page.evaluate('look.card===null')
        # Pictures wait until they are needed, and show a loader until they arrive
        assert page.evaluate("[...document.querySelectorAll('.card img')].every(i=>i.loading==='lazy')")
        page.route('**/art/styles/**',lambda route:None)
        page.evaluate("localStorage.clear()")
        page.reload()
        page.click('#open-themes')
        page.wait_for_selector('.thumb .loader i')
        assert page.locator('.thumb img.waiting').count()==100
        page.unroute('**/art/styles/**')
        page.reload()
        page.click('#open-themes')
        page.wait_for_function("document.querySelectorAll('.thumb').length&&!document.querySelector('.thumb:nth-child(-n+4) .loader')")
        page.keyboard.press('Escape')
    # Card text stays readable beside its picture, and under the pointer
    for part in [int(x[5:]) for x in parts if x.startswith('sides')]:
        page.set_viewport_size({'width':1280,'height':900})
        for style in page.evaluate('STYLES.map(s=>s.id)')[part-1::5]:
            for mode in ['light','dark']:
                for layout in [None,'rows','spotlight']:
                    page.evaluate('([style,mode,layout])=>wear({style,mode,layout,card:null},false)',[style,mode,layout])
                    page.wait_for_timeout(60)
                    card=page.locator('.card').first
                    for pointing in [False,True]:
                        if pointing:
                            card.scroll_into_view_if_needed()
                            card.hover(force=True,position={'x':30,'y':40})
                            page.wait_for_timeout(260)
                        faint={k:v for k,v in page.evaluate(FAINT).items() if 'info' in k}
                        assert not faint,(style,mode,layout,pointing,faint)
                    page.mouse.move(2,2)
    if 'hall' in parts:
        style='look.style'
        jump="document.querySelector('%s').scrollIntoView({behavior:'instant',block:'%s'})"
        for w,h in [(1280,800),(390,800)]:
            page.set_viewport_size({'width':w,'height':h})
            page.emulate_media(reduced_motion='no-preference')
            page.evaluate('localStorage.clear()')
            page.reload()
            # The header follows the page, and its arrows change the style without losing the place
            page.evaluate("scrollTo({top:0,behavior:'instant'})")
            page.locator('.step').first.wait_for(state='hidden')
            page.evaluate(jump%('#experience','start'))
            page.wait_for_timeout(500)
            assert page.evaluate('Math.abs(document.querySelector("header").getBoundingClientRect().top)<1')
            for i in range(4):
                before=page.evaluate(style)
                page.click('.step >> nth=1')
                page.wait_for_function('s=>look.style!==s',arg=before)
                page.wait_for_timeout(500)
                assert page.evaluate("(()=>{const b=document.querySelector('#experience').getBoundingClientRect();return b.top<140&&b.bottom>120})()"),i
            page.click('#open-themes')
            page.wait_for_selector('#themes:popover-open .thumb')
            page.wait_for_function("[...document.querySelectorAll('.thumb img')].slice(0,4).every(i=>i.naturalWidth===480)")
            # From the panel into the hall
            page.click('.to-hall')
            page.wait_for_selector('#gallery[open] .strand',state='attached')
            assert page.is_hidden('#themes')
            shift="document.querySelector('#gallery .strand').style.transform"
            was=page.evaluate(shift)
            page.wait_for_timeout(300)
            assert page.evaluate(shift)!=was
            # Arrows choose, in the wall and in the spiral, where the chosen card stands in front
            name='#gallery .label b'
            first=page.inner_text(name)
            page.keyboard.press('ArrowRight')
            assert page.inner_text(name)!=first
            # The wall shows every style once around, brings the chosen one to the front, and spins and glides by hand
            assert page.evaluate("new Set([...document.querySelectorAll('.drum .look')].map(l=>l.dataset.id)).size")==100
            page.wait_for_timeout(1500)
            assert page.evaluate("(()=>{const s=document.querySelector('.show').getBoundingClientRect();return [...document.querySelectorAll('.drum .lit')].some(l=>{const b=l.getBoundingClientRect();return Math.abs(b.left+b.width/2-innerWidth/2)<4&&Math.abs(b.top+b.height/2-s.top-s.height/2)<4})})()")
            facing="+document.querySelector('.drum .strand').style.transform.match(/rotateY\\((.+?)deg/)[1]"
            height="[...document.querySelectorAll('.drum .strand')].map(s=>s.style.transform.match(/0px, (.+?)px/)[1]).join()"
            def drag(x0,y0,x1,y1):
                page.mouse.move(w*x0,h*y0); page.mouse.down(); page.mouse.move(w*x1,h*y1,steps=6); page.mouse.up()
            was=page.evaluate(facing); before=page.inner_text(name)
            drag(.75,.5,.25,.5)
            now=page.evaluate(facing); page.wait_for_timeout(250)
            assert abs((now-was+180)%360-180)>5 and abs((page.evaluate(facing)-now+180)%360-180)>1
            assert page.inner_text(name)==before and page.is_visible('#gallery')
            was=page.evaluate(height); page.mouse.wheel(0,400); page.wait_for_timeout(200)
            assert page.evaluate(height)!=was
            page.click('.views [value=ring]')
            # The spiral turns with a drag and with the wheel
            for turn in [lambda:drag(.75,.5,.25,.5),lambda:page.mouse.wheel(0,500)]:
                before=page.inner_text(name); turn(); page.wait_for_timeout(300)
                assert page.inner_text(name)!=before
            page.keyboard.press('ArrowRight')
            page.wait_for_timeout(1500)
            assert page.evaluate("(()=>{const b=document.querySelector('.ring .lit').getBoundingClientRect();return b.width>90&&Math.abs(b.left+b.width/2-innerWidth/2)<4})()")
            chosen=page.inner_text(name)
            page.click('#gallery .wear')
            page.wait_for_function('n=>styleOf(look.style).name===n',arg=chosen)
            assert page.is_hidden('#gallery')
            page.keyboard.press('h')
            page.click('.views [value=grid]')
            assert page.locator('.looks .look').count()==100
            page.click('.looks [value=bauhaus]')
            page.wait_for_function("look.style==='bauhaus'")
            # The band on the page
            page.evaluate(jump%('#hall','center'))
            page.wait_for_selector('#hall .strand')
            page.click('#hall .btn')
            page.wait_for_selector('#gallery[open]')
            page.keyboard.press('Escape')
            assert page.is_hidden('#gallery')
        # Every photograph is there
        missing=[f'{i}-{k}' for i in page.evaluate('STYLES.map(s=>s.id)') for k in ('light','dark','tall') if not Path(f'art/styles/{i}-{k}.webp').exists()]
        assert not missing,missing
        # Nothing drifts when motion is reduced
        page.emulate_media(reduced_motion='reduce')
        page.reload()
        page.keyboard.press('h')
        page.wait_for_selector('#gallery[open] .strand',state='attached')
        was=page.evaluate(shift)
        page.wait_for_timeout(300)
        assert page.evaluate(shift)==was
        page.keyboard.press('Escape')
        page.evaluate('localStorage.clear()')
        page.reload()
    for part in [int(x[8:]) for x in parts if x.startswith('overlaps')]:
        page.emulate_media(reduced_motion='reduce')
        page.evaluate(OVERLAPS)
        for id in page.evaluate('STYLES.map(s=>s.id)')[part-1::5]:
            page.evaluate('id=>wear({style:id,layout:null,effect:null},false)',id)
            page.evaluate('document.fonts.ready.then(()=>0)')
            for w in [1440,1024,768,390,320]:
                page.set_viewport_size({'width':w,'height':844 if w<761 else 800})
                found=[]
                for y in (0,.12,.3,.5,.7,.9,1):
                    page.evaluate("y=>scrollTo({top:y*(document.documentElement.scrollHeight-innerHeight),behavior:'instant'})",y)
                    page.wait_for_timeout(200 if y==0 else 30)
                    found+=page.evaluate('clash(true)')
                    if y in (0,1): found+=page.evaluate('clash(false)')
                assert not found,(id,w,found)
    # Longer words in other languages must not push things into each other
    for part in [int(x[5:]) for x in parts if x.startswith('words')]:
        page.emulate_media(reduced_motion='reduce')
        for lang in ['ar','de','es','fr','hi','kn','ja','zh','ta','ml'][part*2-2:part*2]:
            page.goto(Path('index.html').absolute().as_uri()+'?lang='+lang)
            page.wait_for_function("document.documentElement.lang!=='en'")
            page.evaluate(OVERLAPS)
            for id in ['pixel','windows-95','8-bit','brutalism','arcade']:
                page.evaluate('id=>wear({style:id,layout:null,effect:null},false)',id)
                page.evaluate('document.fonts.ready.then(()=>0)')
                for w in [1440,1280,1024,768,390,320]:
                    page.set_viewport_size({'width':w,'height':844 if w<761 else 800})
                    found=[]
                    for y in (0,.3,.7):
                        page.evaluate("y=>scrollTo({top:y*(document.documentElement.scrollHeight-innerHeight),behavior:'instant'})",y)
                        page.wait_for_timeout(180 if y==0 else 40)
                        found+=page.evaluate('clash(true)')+page.evaluate('clash(false)')
                        # Whole header items, not only their words
                        found+=page.evaluate("""()=>{const v=[...document.querySelectorAll('header .brand,nav a,.tools>*')].filter(e=>e.offsetWidth).map(e=>[e.id||e.textContent.trim(),e.getBoundingClientRect()]),o=[];v.forEach(([n,b],i)=>{if(b.right>innerWidth+1||b.left<-1)o.push(n+' is off screen');v.slice(i+1).forEach(([m,c])=>{if(b.left<c.right-1&&c.left<b.right-1&&b.top<c.bottom-1&&c.top<b.bottom-1)o.push(n+' × '+m)})});return o}""")
                    assert not found,(lang,id,w,found)
    if 'panel' in parts:
        page.set_viewport_size({'width':1280,'height':900})
        page.emulate_media(reduced_motion='reduce')
        page.reload()
        styled="document.documentElement.dataset.style"
        root="n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim()"
        for width in [320,1280]:
            page.set_viewport_size({'width':width,'height':900})
            page.click('#open-themes')
            page.wait_for_selector('#themes:popover-open .thumb')
            page.click('#themes .close')
            assert page.is_hidden('#themes')
        page.keyboard.press('t')
        page.wait_for_selector('#themes:popover-open .thumb')
        assert page.locator('.thumb').count()==100
        page.fill('#themes input[type=search]','bauhaus')
        assert page.locator('.thumb:visible').count()==1
        page.click('.thumb:visible')
        page.wait_for_function(styled+"==='bauhaus'")
        page.click('#tab-color')
        page.locator('.swatch',has_text='Ocean').click()
        assert page.evaluate(root,'--accent')=='#2f9bff'
        # Any colour someone picks has to stay readable
        for accent in ['#ffff00','#5468ff','#777777','#000000','#ffffff']:
            for bg in ['#ffffff','#101218','#808080','#d02020','#1040c0']:
                page.evaluate("([a,b])=>{accentInput.value=a;accentInput.oninput();bgInput.value=b;bgInput.oninput()}",[accent,bg])
                page.wait_for_timeout(60)
                assert page.evaluate(root,'--bg')==bg
                assert not (faint:=page.evaluate(FAINT)),(accent,bg,faint)
        page.click('#tab-layout')
        for layout in ['bento','magazine','index','compact','spotlight','stagger','rows','shelf','timeline']:
            page.click(f'.shapes button[value={layout}]')
            page.wait_for_function("l=>document.documentElement.dataset.layout===l",arg=layout)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),layout
        for i in range(page.locator('.mixes button').count()):
            page.locator('.mixes button').nth(i).click()
            page.wait_for_timeout(60)
            assert not (faint:=page.evaluate(FAINT)),(i,faint)
        saved=page.evaluate('JSON.stringify(look)')
        link=page.evaluate('shareLook()')
        page.keyboard.press('Escape')
        assert page.is_hidden('#themes')
        page.reload()
        assert page.evaluate('JSON.stringify(look)')==saved
        page.keyboard.press(']')
        page.wait_for_function(styled+"==='bauhaus'")
        page.evaluate("localStorage.removeItem('look')")
        page.goto(link)
        assert page.evaluate('JSON.stringify(look)')==saved
        # Bad values in a link fall back to the pixel look
        page.evaluate("localStorage.removeItem('look')")
        page.goto(link.split('?')[0]+'?style=nope&colors=x&bg=y')
        assert page.evaluate("look.style==='pixel'&&!look.bg&&!look.accents")
        page.wait_for_selector('.scene canvas',state='attached')
    if 'scenes' in parts:
        # Everything that is drawn has to change with the style
        page.emulate_media(reduced_motion='no-preference')
        page.set_viewport_size({'width':1280,'height':900})
        page.goto(page.url.split('?')[0]+'?style=dark')
        seen=page.evaluate("""async()=>{
          const seen={art:new Set,garden:new Set,map:new Set,sparks:new Set};
          for(const {id} of STYLES){
            await wear({style:id,layout:null},false);
            if(id!=='pixel'&&[...document.querySelectorAll('.art img')].some(i=>!i.src.startsWith('data:')))throw id+' kept a pixel picture';
            seen.art.add(artFor(projects[3]));
            setTime(.5);paintBackdrop();seen.garden.add(backdrop.toDataURL());
            drawnIn=1;drawMap();seen.map.add(chart.toDataURL());
            const {click,node}=recipeOf();seen.sparks.add([click,node,spark.colors.join()].join());
            burst(300,300,9);drawSparks(.05);
          }
          return Object.fromEntries(Object.entries(seen).map(([k,v])=>[k,v.size]))}""")
        assert set(seen.values())=={100},seen
        # Parallax: layers move by different amounts
        page.evaluate("wear({style:'flat'},false)")
        spots="[...document.querySelectorAll('#drift i')].slice(0,3).map(e=>new DOMMatrix(e.style.transform).m42)"
        page.mouse.move(640,400)
        page.mouse.wheel(0,60)
        page.wait_for_timeout(1200)
        a=page.evaluate(spots)
        page.mouse.wheel(0,300)
        page.wait_for_timeout(1500)
        moved=[round(x-y) for x,y in zip(a,page.evaluate(spots))]
        assert len(set(moved))==3,moved
        # A star can be dragged, springs back, and doesn't open its project
        page.locator('#starmap').scroll_into_view_if_needed()
        page.wait_for_timeout(1500)
        star=page.locator('.node').nth(4)
        box=star.bounding_box()
        page.mouse.move(box['x']+14,box['y']+14)
        page.mouse.down()
        page.mouse.move(box['x']+90,box['y']+60,steps=6)
        assert page.evaluate('nodes[4].ox')>50
        page.mouse.up()
        assert page.locator('dialog[open]').count()==0
        page.wait_for_function('nodes[4].ox===0')
        star.click()
        assert page.locator('dialog[open]').count()==1
        page.keyboard.press('Escape')
        # Reduced motion turns the parallax off
        page.emulate_media(reduced_motion='reduce')
        page.wait_for_timeout(200)
        assert page.is_hidden('#drift')
    # Project pictures must really load, in every finish
    for part in [int(x[8:]) for x in parts if x.startswith('pictures')]:
        page.goto(page.url.split('?')[0]+'?style=dark')
        broken=page.evaluate("""async part=>{const bad=[];for(const {id} of STYLES.filter((_,i)=>i%3===part)){await wear({style:id,layout:null},false);
          await Promise.all(projects.map(p=>{const i=new Image;i.src=artFor(p);return i.decode().catch(()=>bad.push(id+' '+p.name))}))}return bad}""",part-1)
        assert not broken,broken
    # Every 3D world, in four parts
    for part in [int(x[6:]) for x in parts if x.startswith('worlds')]:
        page.emulate_media(reduced_motion='no-preference')
        page.set_viewport_size({'width':480,'height':320})
        page.reload()
        own=list(range(100))[part-1::4]
        page.evaluate("n=>wear({style:STYLES[n].id},false)",own[-1])
        page.click('#to-3d')
        page.wait_for_selector('#deep[open]',timeout=60000)
        def visit():
            for n in own:
                page.evaluate("n=>wear({style:STYLES[n].id},false)",n)
                page.wait_for_function("n=>document.querySelector('.world-name').textContent===STYLES[n].name",arg=n,timeout=30000)
                page.wait_for_timeout(60)
            return page.evaluate('deepWorld.stats()')
        # Old worlds must give their memory back
        before,after=visit(),visit()
        assert after['geometries']<=before['geometries']+3 and after['textures']<=before['textures']+3,(before,after)
        page.locator('.world-next').evaluate('b=>b.click()')
        page.wait_for_function("n=>document.querySelector('.world-name').textContent===STYLES[(n+1)%100].name",arg=own[-1],timeout=30000)
        if part>1: continue
        # Drag to look around, and pick up a gem by pointing at it
        page.set_viewport_size({'width':900,'height':600})
        page.wait_for_timeout(400)
        page.mouse.move(520,160)
        page.mouse.down()
        page.mouse.move(610,160,steps=4)
        assert abs(page.evaluate('deepWorld.stats().gaze'))>.1
        page.mouse.up()
        page.wait_for_timeout(2500)
        assert page.inner_text('.purse')=='Gems 0/12'
        for _ in range(12):
            at=page.evaluate('deepWorld.gem()')
            page.mouse.move((at['x']+1)*450,(1-at['y'])*300)
            page.wait_for_timeout(150)
            if page.inner_text('.purse')!='Gems 0/12':break
        assert page.inner_text('.purse')!='Gems 0/12'
        page.click('.tour')
        page.wait_for_function("document.querySelector('#deep').scrollTop>5",timeout=30000)
        page.click('.tour')
        assert page.locator('.tour').get_attribute('aria-pressed')=='false'
        page.click('#to-2d')
        assert page.is_hidden('#deep')
    # Every style by day and by night
    if 'moving' in parts:
        page.emulate_media(reduced_motion='no-preference')
        page.set_viewport_size({'width':1280,'height':900})
        page.evaluate("wear({style:'dark'},false)")
        warned=[]
        page.on('console',lambda m:warned.append(m.text) if m.type in ('warning','error') and 'Moving' in m.text else None)
        # Every effect starts, moves, and looks different from the others
        seen=set()
        for name in page.evaluate('effects.map(e=>e[0])'):
            page.evaluate("n=>wear({effect:n},false)",name)
            page.wait_for_function("n=>document.documentElement.dataset.live===n",arg=name)
            page.wait_for_timeout(900)
            first=page.locator('#live').screenshot()
            page.wait_for_timeout(500)
            assert first!=page.locator('#live').screenshot(),(name,'stands still')
            seen.add(first)
        assert len(seen)==20,len(seen)
        assert not warned,warned
        # The sun still works on top of it
        page.click('#orb')
        page.wait_for_function("look.mode==='light'")
        # An unknown effect in a link is ignored, a known one is kept
        page.evaluate("wear({effect:'nope'},false)")
        assert page.evaluate("look.effect===null&&!document.documentElement.dataset.live&&!document.querySelector('#live')")
        page.evaluate("wear({effect:'charts'},false)")
        assert 'effect=charts' in page.evaluate('shareLook()')
        # Dragging a panel moves it and doesn't open it
        page.evaluate("wear({style:'modular-dashboard',layout:null,effect:null,mode:null},false)")
        page.locator('.card').first.scroll_into_view_if_needed()
        page.wait_for_timeout(900)
        order="[...document.querySelectorAll('.card b')].map(b=>b.textContent).join()"
        was=page.evaluate(order)
        a,b=page.locator('.card').nth(0).bounding_box(),page.locator('.card').nth(1).bounding_box()
        page.mouse.move(a['x']+60,a['y']+60)
        page.mouse.down()
        page.mouse.move(b['x']+80,b['y']+60,steps=8)
        page.mouse.up()
        assert page.evaluate(order)!=was
        page.wait_for_timeout(200)
        assert page.locator('dialog[open]').count()==0
        page.locator('.card').nth(1).click()
        assert page.locator('dialog[open]').count()==1
        page.keyboard.press('Escape')
        # Arrow keys walk through the list in the command palette
        page.evaluate("wear({style:'command-palette',layout:null},false)")
        page.locator('.card').first.focus()
        page.keyboard.press('ArrowDown')
        assert page.evaluate("[...grid.children].indexOf(document.activeElement)")==1
        # Reduced motion gets one still picture
        page.emulate_media(reduced_motion='reduce')
        page.evaluate("wear({style:'generative-art',layout:null},false)")
        page.wait_for_selector('#live',state='attached')
        page.wait_for_timeout(500)
        still="document.querySelector('#live').toDataURL()"
        a=page.evaluate(still); page.wait_for_timeout(400)
        assert a==page.evaluate(still)
        page.emulate_media(reduced_motion='no-preference')
    for part in [int(x[5:]) for x in parts if x.startswith('modes')]:
        page.set_viewport_size({'width':1280,'height':900})
        styles=page.evaluate('STYLES.map(s=>[s.id,s.mode])')
        for style,native in styles[part-1::10]:
            seen=set()
            for mode in ['light','dark']:
                page.evaluate("([style,mode])=>wear({style,mode,layout:null},false)",[style,mode])
                for width in [1280,320]:
                    page.set_viewport_size({'width':width,'height':900})
                    page.wait_for_timeout(250)
                    at=(style,mode,width)
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),at
                    assert not (faint:=page.evaluate(FAINT)),(at,faint)
                    assert page.evaluate("getComputedStyle(document.querySelector('h1')).color!=='rgba(0, 0, 0, 0)'||getComputedStyle(document.querySelector('h1')).backgroundClip==='text'"),(at,'heading is a solid box')
                    if style!='pixel':
                        # The sun can really be pressed, and only one of the two shows
                        assert page.evaluate("(()=>{const o=document.querySelector('#orb');o.scrollIntoView({block:'center',behavior:'instant'});const b=o.getBoundingClientRect();return b.width>=30&&o.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2))})()"),(at,'sun')
                        assert page.locator('#orb').get_attribute('aria-pressed')==str(mode=='dark').lower(),at
                        page.wait_for_function("[...document.querySelectorAll('#orb .face')].filter(f=>getComputedStyle(f).opacity==='1').length===1")
                        page.evaluate("scrollTo({top:0,behavior:'instant'})")
                assert page.evaluate("luminance(parse(getComputedStyle(document.documentElement).getPropertyValue('--bg')))>.3")==(mode=='light'),at
                seen.add(page.evaluate("document.querySelector('link[rel=icon]').href"))
            assert len(seen)==2,(style,'tab icon')
    if 'daynight' in parts:
        page.set_viewport_size({'width':1280,'height':900})
        page.emulate_media(reduced_motion='no-preference')
        mode="document.documentElement.dataset.mode"
        # Every style has its own tab icon, and each one is a picture that loads
        icons=page.evaluate("""async()=>{const icons=[];for(const {id} of STYLES)for(const mode of ['light','dark']){
          await wear({style:id,layout:null,mode},false);const i=new Image;i.src=document.querySelector('link[rel=icon]').href;await i.decode();icons.push(i.src)}return icons}""")
        assert len(set(icons))==200,len(set(icons))
        page.evaluate("wear({style:'flat',mode:null},false)")
        page.click('#orb')
        page.wait_for_function(mode+"==='dark'")
        assert page.locator('#orb').get_attribute('aria-pressed')=='true'
        page.wait_for_function("!('turn' in document.documentElement.dataset)")
        # It is kept, and applied before the page is drawn
        page.reload()
        assert page.evaluate(mode)=='dark' and page.evaluate("look.mode")=='dark'
        link=page.evaluate('shareLook()')
        page.keyboard.press('d')
        page.wait_for_function(mode+"==='light'")
        # Another style keeps the mode, and a background of your own ends it
        page.evaluate("wear({style:'hud'})")
        page.wait_for_function(mode+"==='light'&&document.documentElement.dataset.style==='hud'")
        page.evaluate("wear({bg:'#101218'})")
        page.wait_for_function("!document.documentElement.dataset.mode&&isNight()")
        page.evaluate("localStorage.clear()")
        page.goto(link)
        assert page.evaluate("look.style+look.mode")=='flatdark'
        # The garden goes to night and back with the page
        page.locator('#dawn').scroll_into_view_if_needed()
        page.wait_for_function("time<.2&&!sinking")
        page.keyboard.press('d')
        page.wait_for_function("time>.4&&!sinking")
        # The pixel hero keeps its own sun
        page.evaluate("localStorage.clear()")
        page.goto(link.split('?')[0])
        page.wait_for_selector('#sun:not([hidden])')
        page.click('#sun')
        page.wait_for_function(mode+"==='dark'")
        page.wait_for_timeout(1200)
        page.click('#sun')
        page.wait_for_function("!document.documentElement.dataset.mode")
        page.wait_for_timeout(1200)
        page.keyboard.press('d')
        page.wait_for_function(mode+"==='light'")
        page.reload()
        assert page.evaluate(mode)=='light' and page.evaluate("getComputedStyle(document.body).backgroundColor")!='rgb(9, 10, 22)'
    if 'starmap' in parts:
        page.emulate_media(reduced_motion='no-preference')
        page.set_viewport_size({'width':1280,'height':800})
        page.reload()
        page.evaluate("wear({style:'flat',mode:'light'},false)")
        page.click('#to-3d')
        page.wait_for_selector('#deep[open]',timeout=60000)
        # The sun in the sky is the light switch
        page.wait_for_timeout(700)
        sky=page.evaluate('deepWorld.sky()')
        assert sky['sun']>0 and sky['moon']<0,sky
        page.click('.world-bar .orb')
        page.wait_for_function("deepWorld.sky().turning")
        page.wait_for_function("!deepWorld.sky().turning&&deepWorld.sky().night===1",timeout=20000)
        sky=page.evaluate('deepWorld.sky()')
        assert sky['sun']<0 and sky['moon']>.25,sky
        go="()=>{const r=document.querySelector('#deep');r.scrollTop=(r.scrollHeight-r.clientHeight)*.83}"
        tight="""()=>{const a=[...document.querySelectorAll('.tag:not([hidden])')].map(e=>[e.innerText,e.getBoundingClientRect()]),c=document.querySelector('.caption.wide').getBoundingClientRect(),bad=[];
          a.forEach(([n,p],i)=>{if(p.left<0||p.right>innerWidth||p.top<0)bad.push('outside '+n);if(p.left<c.right&&c.left<p.right&&p.bottom>c.top&&p.top<c.bottom)bad.push('on the card '+n);
          for(const [m,q] of a.slice(i+1))if(p.left<q.right-1&&q.left<p.right-1&&p.top<q.bottom-1&&q.top<p.bottom-1)bad.push(n+' on '+m)});return bad}"""
        for width,height in [(1280,800),(390,844)]:
            page.set_viewport_size({'width':width,'height':height})
            for style in ['hand-drawn','brutalism','organic','terminal','dark','pixel']:
                page.evaluate("s=>wear({style:s},false)",style)
                page.evaluate(go)
                page.wait_for_function("document.querySelectorAll('.tag.tool:not([hidden])').length===hubs.length&&!document.querySelector('.tags').hidden",timeout=20000)
                page.wait_for_timeout(2300)
                assert not (bad:=page.evaluate(tight)),(style,width,bad)
                page.locator('.tag.tool',has_text='React').evaluate('b=>b.click()')
                page.wait_for_timeout(1300)
                assert page.locator('.tag.name:visible').count()==page.evaluate("uses.React.length")
                assert not (bad:=page.evaluate(tight)),(style,width,'open',bad)
                page.keyboard.press('Escape')
                page.wait_for_function("document.querySelectorAll('.tag.name:not([hidden])').length===0")
                assert page.is_visible('#deep')
        page.set_viewport_size({'width':1280,'height':800})
        page.wait_for_timeout(1500)
        # Projects can be opened by clicking their picture or their name
        page.locator('.tag.tool',has_text='Angular').evaluate('b=>b.click()')
        page.wait_for_timeout(1500)
        name=page.locator('.tag.name:visible').first.inner_text()
        at=page.evaluate('n=>deepWorld.star(n)',name)
        page.mouse.move((at['x']+1)*640,(1-at['y'])*400)
        page.wait_for_timeout(300)
        page.mouse.click((at['x']+1)*640,(1-at['y'])*400)
        page.wait_for_selector('dialog[open]:not(#deep)')
        assert name in page.locator('dialog[open]:not(#deep)').inner_text()
        page.keyboard.press('Escape')
        page.click('.caption.wide .btn >> text=Show on the page')
        assert page.is_hidden('#deep') and 'Angular' in page.inner_text('#tool')
    assert not errors,errors
    print('Checks passed')
