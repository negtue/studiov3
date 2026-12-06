# -*- coding: utf-8 -*-
import os
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    pg.goto("file:///" + os.path.join(AQUI, "teste.html").replace("\\", "/"))
    pg.wait_for_function("window.MOTOR !== undefined")
    for t in [5.2, 9.8]:
        pg.evaluate("(t)=>window.MOTOR.render(t)", t)
        pg.wait_for_timeout(30)
        info = pg.evaluate(
            """() => {
              const out = {};
              for (const key of ['perna-esq','perna-dir','pe-esq','pe-dir','corpo']) {
                const el = document.querySelector('[id$="' + key + '"]');
                if (!el) continue;
                const r = el.getBoundingClientRect();
                out[key] = { tr: el.getAttribute('transform'), rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] };
              }
              const anim = document.querySelector('.palco .char .anim');
              out.anim = anim ? anim.style.transform : null;
              return out;
            }"""
        )
        print(t, info)
    b.close()
