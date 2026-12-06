# -*- coding: utf-8 -*-
import json
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
MOTOR = os.path.dirname(AQUI)
d = open(os.path.join(MOTOR, "dados_teste.js"), encoding="utf-8").read()
L = json.loads(d.split("window.LEGENDAS = ")[1].split(";\n")[0])
for x in L:
    print(f"{x['ini']:6.2f}-{x['fim']:6.2f}  {x['fim']-x['ini']:4.2f}s  {len(x['txt']):2d}  {x['txt']}")
print("total", len(L), "| media", round(sum(x["fim"] - x["ini"] for x in L) / len(L), 2))
