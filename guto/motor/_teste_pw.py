import time
from playwright.sync_api import sync_playwright

html = "<html><body style='margin:0;background:#2A7B88'><div id=x style='font:900 90px sans-serif;color:#F4C95D'>teste</div></body></html>"

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    pg.set_content(html)
    t0 = time.time()
    for i in range(10):
        pg.evaluate("(t)=>{document.getElementById('x').style.transform=`translateX(${t*10}px)`}", i)
        pg.screenshot(path=f"C:/Users/adeni/AppData/Local/Temp/opencode/pw{i}.png")
    print("10 frames em", round(time.time() - t0, 2), "s")
    b.close()
