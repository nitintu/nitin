from playwright.sync_api import sync_playwright
import hashlib
from pathlib import Path
with sync_playwright() as p:
    b=p.chromium.launch()
    page=b.new_page(reduced_motion='reduce')
    errors=[]
    page.on('pageerror',lambda err: errors.append(str(err)))
    result=page.goto('https://nitintu.github.io/',wait_until='networkidle')
    print(result.status,page.title())
    assert result.ok and 'Nitin T.U.' in page.title()
    page.click('#sun',timeout=7000)
    assert page.locator('#sun').get_attribute('aria-pressed')=='true'
    page.click('.primary')
    page.click('.card')
    print(page.inner_text('dialog h3'))
    page.keyboard.press('Escape')
    pdf=page.request.get('https://nitintu.github.io/NitinResume.pdf')
    assert pdf.ok and pdf.body()==Path('public/NitinResume.pdf').read_bytes()
    assert not errors,errors
    print('Verified public PDF, project details and moonlight switch')

