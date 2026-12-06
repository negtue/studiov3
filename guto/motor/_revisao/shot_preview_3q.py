# -*- coding: utf-8 -*-
import os
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
html = os.path.join(AQUI, "preview_3q.html")
out = os.path.join(AQUI, "v20")
os.makedirs(out, exist_ok=True)

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    pg = b.new_page(viewport={"width": 1080, "height": 500}, device_scale_factor=2)
    pg.goto("file:///" + html.replace("\\", "/"))
    pg.wait_for_timeout(200)
    pg.screenshot(path=os.path.join(out, "rig3q.png"), full_page=True)
    b.close()
print("ok")
