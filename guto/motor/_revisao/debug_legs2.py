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
              const palco = document.querySelector('.palco');
              out.palco = getComputedStyle(palco).transform;
              const char = palco.querySelector('.char');
              const cr = char.getBoundingClientRect();
              out.char = [Math.round(cr.x), Math.round(cr.y), Math.round(cr.width), Math.round(cr.height)];
              out.charCss = [char.style.width, char.style.height, char.style.top, char.style.left, getComputedStyle(char).transform];
              const g = document.querySelector('[id$="perna-esq"]');
              const gr = g.getBoundingClientRect();
              out.perna = [Math.round(gr.x), Math.round(gr.y), Math.round(gr.width), Math.round(gr.height)];
              out.ctm = g.getCTM().toString();
              const svg = char.querySelector('svg');
              const sr = svg.getBoundingClientRect();
              out.svg = [Math.round(sr.x), Math.round(sr.y), Math.round(sr.width), Math.round(sr.height)];
              return out;
            }"""
        )
        print(t, info)
    b.close()
