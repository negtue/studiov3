# -*- coding: utf-8 -*-
"""Gera os assets JS do motor: personagens (SVG inline) e timeline (shots)."""
import json
import os
import re
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "piloto"))

import dados as D

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
PILOTO = os.path.join(RAIZ, "piloto")

ARQ = {
    "guto": os.path.join(RAIZ, "guto-rig.svg"),
    "guto3q": os.path.join(RAIZ, "guto-3q-rig.svg"),
    "irma": r"C:\studio ia\irma-guto-v5.svg",
    "mae": r"C:\studio ia\mae-guto-v5.svg",
    "pai": r"C:\studio ia\pai-guto-v5.svg",
    "vo": r"C:\studio ia\vo-dalva-v5.svg",
    "adolescente": r"C:\studio ia\guto-adolescente-v5.svg",
    "adulto": r"C:\studio ia\guto-adulto-v5.svg",
}


def ler(caminho):
    b = open(caminho, "rb").read()
    if b.startswith((b"\xff\xfe", b"\xfe\xff")):
        return b.decode("utf-16")
    return b.decode("utf-8-sig")


def limpar(txt):
    txt = re.sub(r"<\?xml[^>]*\?>", "", txt).strip()
    # recorte de corpo inteiro: topo do cabelo (190) ao chão (940)
    txt = re.sub(r'viewBox="[^"]*"', 'viewBox="0 190 600 750"', txt, count=1)
    txt = re.sub(r'width="[^"]*"', 'width="100%"', txt, count=1)
    txt = re.sub(r'height="[^"]*"', 'height="100%"', txt, count=1)
    return txt


def anotar(txt, nome):
    """Dá ids aos grupos de braço, corpo, cabeça e olhos dos adultos.

    Os SVGs de origem não têm ids; sem eles o motor não consegue animar nada
    além do corpo inteiro. Os padrões de transform são estáveis nesses rigs.
    """
    if nome not in ("mae", "pai"):
        return txt

    def braco(m):
        tr, ang = m.group(1), m.group(2)
        qual = "braco-esq" if float(ang) > 0 else "braco-dir"
        return (f'<g id="{qual}" data-ombro="{tr}" '
                f'transform="translate({tr}) rotate({ang})">')

    txt = re.sub(
        r'<g transform="translate\((-?\d+ -?\d+)\) rotate\((-?14)\)">',
        braco, txt, count=2)
    txt = txt.replace('<g transform="translate(0 0)">',
                      '<g id="corpo" transform="translate(0 0)">', 1)
    txt = re.sub(r'<g transform="translate\(0 (-[34]\d\d)\)">',
                 r'<g id="cabeca" transform="translate(0 \1)">', txt, count=1)
    txt = txt.replace('<g transform="translate(-52 0) scale(1)">',
                      '<g id="olho-esq" transform="translate(-52 0) scale(1)">', 1)
    txt = txt.replace('<g transform="translate(52 0) scale(1)">',
                      '<g id="olho-dir" transform="translate(52 0) scale(1)">', 1)
    return txt


personagens = {k: anotar(limpar(ler(v)), k) for k, v in ARQ.items()}
with open(os.path.join(AQUI, "personagens.js"), "w", encoding="utf-8") as f:
    f.write("window.PERSONAGENS = " + json.dumps(personagens, ensure_ascii=False) + ";\n")

durs = {d["id"]: d["dur"] for d in json.load(open(os.path.join(PILOTO, "build", "shots.json"), encoding="utf-8"))}

TRANS = {
    "premissa": "fade",
    "exemplos": "corte",
    "custo": "fade",
    "incidente": "zoom",
    "tentativas": "corte",
    "revelacao": "fade",
    "climax": "blur",
    "moral": "fade",
    "botao": "corte",
}


def camera(s, tipo, chars):
    close = any(c[3] >= 1400 for c in chars)
    if tipo == "estrela":
        return [1.0, 0, 0, 1.09, 0, -12]
    if close:
        return [1.0, 0, 0, 1.055, 0, -16]
    if s["beat"] in ("incidente", "climax"):
        return [1.015, 0, 0, 1.085, 0, -14]
    if s["beat"] in ("tentativas",):
        return [1.02, 0, 0, 1.05, 0, -8]
    return [1.0, 0, 0, 1.045, 0, -10]


shots = []
t = 0.0
for s in D.SHOTS:
    d = durs[s["id"]]
    tipo, kw = s["cena"]
    # tam foi calibrado no recorte antigo (610 un); o recorte de corpo inteiro
    # tem 750 un, então escala para o personagem manter o mesmo tamanho em cena.
    chars = [dict(nome=c[0], x=c[1], base=c[2], tam=round(c[3] * 750 / 610), flip=c[4], star=c[5])
             for c in s["chars"]]
    shots.append({
        "id": s["id"],
        "ini": round(t, 3),
        "dur": round(d, 3),
        "beat": s["beat"],
        "fala": s["fala"],
        "cap": s["cap"],
        "cena": {"tipo": tipo, **kw},
        "chars": chars,
        "cam": camera(s, tipo, s["chars"]),
        "trans": TRANS.get(s["beat"], "fade"),
    })
    t += d

with open(os.path.join(AQUI, "dados.js"), "w", encoding="utf-8") as f:
    f.write("window.SHOTS = " + json.dumps(shots, ensure_ascii=False) + ";\n")
    f.write("window.TOTAL = " + f"{t:.3f}" + ";\n")
print("ok", len(shots), round(t, 2), "s")
