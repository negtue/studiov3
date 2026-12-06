# -*- coding: utf-8 -*-
import re
import sys
import xml.etree.ElementTree as ET

sys.stdout.reconfigure(encoding="utf-8")
NS = "http://www.w3.org/2000/svg"


def ler(p):
    b = open(p, "rb").read()
    if b.startswith((b"\xff\xfe", b"\xfe\xff")):
        return b.decode("utf-16")
    return b.decode("utf-8-sig")


def kids(el):
    return [k for k in list(el) if isinstance(k.tag, str)]


def arvore(el, prof=0):
    for i, k in enumerate(kids(el)):
        tag = k.tag.split("}")[-1]
        extra = ""
        if tag in ("path", "ellipse", "circle", "rect"):
            d = (k.get("d") or "")[:60]
            extra = f" d={d}" if d else ""
            extra += f" fill={k.get('fill')}" if k.get("fill") else ""
        print("  " * prof + f"{i} {tag}{extra}")
        if prof < 2:
            arvore(k, prof + 1)


for nome in ["irma", "mae", "pai", "vo"]:
    p = rf"C:\studio ia\{nome}-guto-v5.svg" if nome != "vo" else r"C:\studio ia\vo-dalva-v5.svg"
    s = ler(p)
    root = ET.fromstring(s)
    print("=" * 60)
    print(nome)
    arvore(root)
