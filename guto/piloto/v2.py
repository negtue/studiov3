# -*- coding: utf-8 -*-
"""V2 do animatic: mais planos, enquadramentos variados e câmera em movimento.

Não muda roteiro nem áudio: cada fala longa é dividida em 2 planos (wide/close),
com corte no meio da frase, como o canal faz. Cada plano é renderizado em 3 camadas
(fundo, personagens, legenda) para permitir parallax e zoom.
"""
import json
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import arte
from dados import SHOTS

BASE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(BASE, "build")
V2 = os.path.join(BUILD, "v2")
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
FPS = 30
W, H = 1080, 1920

# id -> lista de enquadramentos. "wide" = plano geral; "close" = aproximação no falante.
SPLIT = {
    1: ["wide", "close"], 2: ["wide"], 3: ["close"],
    4: ["wide", "close"], 5: ["close", "wide"], 6: ["wide", "close"],
    7: ["wide"], 8: ["wide", "close"], 9: ["close"], 10: ["close"],
    11: ["close"], 12: ["wide"], 13: ["wide", "close"], 14: ["corredor", "rua"],
    15: ["wide", "close"], 16: ["wide", "close"], 17: ["close"],
    18: ["wide", "close"], 19: ["wide"], 20: ["close"], 21: ["wide"],
    22: ["close"], 23: ["close"], 24: ["wide", "close"],
    25: ["rua", "wide"], 26: ["wide", "close"], 27: ["close"], 28: ["close"],
    29: ["close"], 30: ["close"], 31: ["wide", "close"], 32: ["wide"],
    33: ["wide", "close"], 34: ["close"],
}

FRAC = {1: [0.45, 0.55], 4: [0.5, 0.5], 5: [0.55, 0.45], 6: [0.45, 0.55],
        13: [0.45, 0.55], 14: [0.5, 0.5], 15: [0.4, 0.6], 16: [0.45, 0.55],
        18: [0.5, 0.5], 24: [0.42, 0.58], 25: [0.4, 0.6], 26: [0.45, 0.55],
        31: [0.45, 0.55], 33: [0.45, 0.55]}


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def falante(s):
    mapa = {"guto": "guto", "irma": "irma", "vo": "vo"}
    alvo = mapa.get(s["voz"])
    for c in s["chars"]:
        if c[0] == alvo:
            return c
    return s["chars"][0] if s["chars"] else None


def enquadrar(s, modo):
    """Devolve (zoom, fx, fy) em fração do quadro."""
    if modo == "wide":
        return 1.0, 0.5, 0.5
    c = falante(s)
    if not c:
        return 1.6, 0.5, 0.42
    _, x, base, tam, _, _ = c
    fx = min(0.78, max(0.22, x / W))
    fy = min(0.62, max(0.18, (base - 0.55 * tam) / H))
    return (1.52, fx, fy) if modo == "close" else (1.0, 0.5, 0.5)


def pagina_bg(s, z, fx, fy):
    tipo, kw = s["cena"]
    svg = arte.cena(tipo, **kw)
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
html,body{{margin:0;width:{W}px;height:{H}px;overflow:hidden;background:#000}}
.c{{position:absolute;inset:0;transform:scale({z});transform-origin:{fx*100:.1f}% {fy*100:.1f}%}}
.c svg{{width:{W}px;height:{H}px;display:block}}
</style></head><body><div class="c">{svg}</div></body></html>"""


def pagina_fg(s, z, fx, fy):
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
html,body{{margin:0;width:{W}px;height:{H}px;overflow:hidden;background:transparent}}
.c{{position:absolute;inset:0;transform:scale({z});transform-origin:{fx*100:.1f}% {fy*100:.1f}%}}
</style></head><body><div class="c">{arte.chars_html(s['chars'])}</div></body></html>"""


def pagina_cap(txt):
    palavras = txt.split()
    linhas = [txt] if len(palavras) <= 2 else [" ".join(palavras[:2]), " ".join(palavras[2:])]
    spans = "".join(f"<span>{l}</span>" for l in linhas)
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
html,body{{margin:0;width:{W}px;height:{H}px;overflow:hidden;background:transparent}}
.leg{{position:absolute;left:80px;right:80px;top:1460px;text-align:center;
 font-family:"Arial Rounded MT Bold","Nunito",system-ui,sans-serif;font-weight:900;
 font-size:88px;line-height:1.03;letter-spacing:-1px;color:#F4C95D;
 -webkit-text-stroke:15px #140F0C;paint-order:stroke fill;text-shadow:0 8px 0 #140F0C}}
.leg span{{display:block}}
</style></head><body><div class="leg">{spans}</div></body></html>"""


def shot(pagina, png, transparente=False):
    args = [EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars",
            f"--window-size={W},{H}", "--virtual-time-budget=500",
            f"--screenshot={png}"]
    if transparente:
        args.insert(-1, "--default-background-color=00000000")
    args.append("file:///" + pagina.replace("\\", "/"))
    run(args)


def main():
    os.makedirs(V2, exist_ok=True)
    durs = {d["id"]: d["dur"] for d in json.load(open(os.path.join(BUILD, "shots.json"), encoding="utf-8"))}
    sub = []
    for s in SHOTS:
        modos = SPLIT[s["id"]]
        fracs = FRAC.get(s["id"], [1 / len(modos)] * len(modos))
        for i, modo in enumerate(modos):
            t = dict(s)
            t["dur"] = durs[s["id"]] * fracs[i]
            t["modo"] = modo
            if modo == "rua":
                t["cena"] = ("rua", dict(hora="noite", chuva=True))
                t["chars"] = []
            t["z"], t["fx"], t["fy"] = enquadrar(t, modo)
            if modo == "corredor":
                t["z"], t["fx"], t["fy"] = 1.0, 0.5, 0.5
            t["n"] = len(sub) + 1
            sub.append(t)

    # render das camadas
    for t in sub:
        n = t["n"]
        b, f, c = (os.path.join(V2, f"{n:02d}{suf}.png") for suf in ("b", "f", "c"))
        if not os.path.exists(b):
            pb = os.path.join(V2, f"{n:02d}b.html")
            open(pb, "w", encoding="utf-8").write(pagina_bg(t, t["z"], t["fx"], t["fy"]))
            shot(pb, b)
        if not os.path.exists(f):
            pf = os.path.join(V2, f"{n:02d}f.html")
            open(pf, "w", encoding="utf-8").write(pagina_fg(t, t["z"], t["fx"], t["fy"]))
            shot(pf, f, transparente=True)
        if not os.path.exists(c):
            pc = os.path.join(V2, f"{n:02d}c.html")
            open(pc, "w", encoding="utf-8").write(pagina_cap(t["cap"]))
            shot(pc, c, transparente=True)

    json.dump(sub, open(os.path.join(V2, "planos.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(sub)} planos renderizados")


if __name__ == "__main__":
    main()
