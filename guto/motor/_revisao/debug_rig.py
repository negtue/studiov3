import os
from playwright.sync_api import sync_playwright

AQUI = r"C:\Users\adeni\Desktop\studiov3\guto\motor"
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    pg.goto("file:///" + os.path.join(AQUI, "cena_prova.html").replace("\\", "/"))
    pg.wait_for_function("window.MOTOR !== undefined")
    for t in [2.0, 4.0, 5.0, 6.0]:
        pg.evaluate("(t)=>window.MOTOR.render(t)", t)
        pg.wait_for_timeout(30)
        info = pg.evaluate(
            """() => {
              const out = {};
              for (const suf of ['perna-esq','perna-dir','canela-esq','canela-dir','pe-esq','pe-dir','tronco']) {
                const el = document.querySelector('[id$="' + suf + '"]');
                out[suf] = el ? el.getAttribute('transform') : null;
              }
              const g = document.querySelector('[id$="guto"]');
              out.guto = g ? g.getAttribute('transform') : null;
              return out;
            }"""
        )
        print(t, info)
    b.close()
