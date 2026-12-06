# -*- coding: utf-8 -*-
"""Roda o MOTOR no Edge headless e salva quadros.
Uso: python render.py [--html=teste.html] [--out=_frames] t1 t2 ...
"""
import os
import sys
import time
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
html = "index.html"
saida = "_frames"
tempos = []
for a in sys.argv[1:]:
    if a.startswith("--html="):
        html = a.split("=", 1)[1]
    elif a.startswith("--out="):
        saida = a.split("=", 1)[1]
    else:
        tempos.append(float(a))
tempos = tempos or [0, 1, 5, 20, 45, 80, 120, 149]
SAIDA = os.path.join(AQUI, saida)
os.makedirs(SAIDA, exist_ok=True)

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    erros = []
    pg.on("pageerror", lambda e: erros.append(str(e)))
    pg.on("console", lambda m: erros.append("console:" + m.text) if m.type == "error" else None)
    pg.goto("file:///" + os.path.join(AQUI, html).replace("\\", "/"))
    pg.wait_for_function("window.MOTOR !== undefined")
    t0 = time.time()
    for t in tempos:
        pg.evaluate("(t)=>window.MOTOR.render(t)", t)
        pg.wait_for_timeout(40)
        pg.screenshot(path=os.path.join(SAIDA, f"t{t:06.2f}.png"))
    print("quadros:", len(tempos), "em", round(time.time() - t0, 2), "s")
    if erros:
        print("ERROS:")
        for e in erros[:10]:
            print(" ", e)
    b.close()
