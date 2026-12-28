"""Photograph every style for the style panel and the Hall of Styles.

Run `npm run build && npm start`, then `python tools/previews.py [style-id ...]`.
Writes art/styles/<id>-light.webp, <id>-dark.webp and <id>-tall.webp.
"""
import io
import sys
from multiprocessing import Pool
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

OUT = Path(__file__).parent.parent / "art" / "styles"
WORKERS = 5


def shoot(page, path, width, quality):
    image = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
    height = round(image.height * width / image.width)
    image.resize((width, height), Image.LANCZOS).save(path, quality=quality, method=6)


def work(job):
    part, only = job
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for wide in (True, False):
            size = {"width": 1280, "height": 800} if wide else {"width": 390, "height": 760}
            page = browser.new_page(viewport=size, reduced_motion="reduce")
            page.goto("http://127.0.0.1:4200/", wait_until="networkidle")
            styles = page.evaluate("STYLES.map(s => [s.id, s.mode])")
            for style, native in styles[part::WORKERS]:
                if only and style not in only:
                    continue
                for mode in ("light", "dark") if wide else (native,):
                    page.evaluate(
                        "([style, mode]) => wear({style, mode, layout: null, effect: null}, false)",
                        [style, mode],
                    )
                    page.wait_for_timeout(250)
                    page.evaluate("document.fonts.ready.then(() => 0)")
                    page.wait_for_timeout(450)
                    if wide:
                        shoot(page, OUT / f"{style}-{mode}.webp", 480, 70)
                    else:
                        shoot(page, OUT / f"{style}-tall.webp", 260, 68)
            page.close()
        browser.close()


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    with Pool(WORKERS) as pool:
        pool.map(work, [(part, sys.argv[1:]) for part in range(WORKERS)])
    files = list(OUT.glob("*.webp"))
    print(len(files), "pictures,", sum(f.stat().st_size for f in files) // 1024, "KB")
