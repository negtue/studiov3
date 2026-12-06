# -*- coding: utf-8 -*-
import json
import os

AQUI = os.path.dirname(os.path.abspath(__file__))
MOTOR = os.path.dirname(AQUI)

for arq in (os.path.join(MOTOR, "dados_teste.js"), os.path.join(MOTOR, "dados.js")):
    d = open(arq, encoding="utf-8").read()
    s = json.loads(d.split("window.SHOTS = ")[1].split(";\n")[0])
    tot = float(d.split("window.TOTAL = ")[1].split(";")[0])
    print("==", arq, "| total", tot, "| planos", len(s))
    for x in s:
        k = x.get("enq", {}).get("k", x.get("cam", [0, 0]))
        print(f"{x['id']:02d} {x['ini']:6.2f} +{x['dur']:5.2f} k{k[0]:.2f}->{k[-1]:.2f} {x.get('trans',''):5} {x.get('nota','')}")
