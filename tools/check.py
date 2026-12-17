from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda e:errors.append(e))
    page.goto(Path('index.html').absolute().as_uri())
    page.evaluate('document.fonts.ready')
    for w in [1440,1024,768,390,320]:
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
        assert page.locator('.card').count()==9
        for card in page.locator('.card').all():
            card.click()
            assert page.is_visible('dialog')
            page.keyboard.press('Escape')
        page.click('#expand')
        page.click('footer a[href="#home"]')
    with page.expect_download() as download:
        page.click('.resume')
    assert not download.value.failure()
    page.emulate_media(reduced_motion='no-preference')
    page.set_viewport_size({'width':1280,'height':900})
    page.mouse.move(880,260)
    page.wait_for_timeout(500)
    assert page.evaluate("document.querySelector('canvas').getContext('webgl2').getError()")==0
    page.add_init_script("HTMLCanvasElement.prototype.getContext = () => null")
    page.reload()
    assert page.is_hidden('#sun')
    page.click('nav a[href="#work"]')
    assert not errors,errors
    print('Checks passed')
