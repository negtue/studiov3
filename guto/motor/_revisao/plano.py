# -*- coding: utf-8 -*-
import json
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
MOTOR = os.path.dirname(AQUI)
d = open(os.path.join(MOTOR, "dados_teste.js"), encoding="utf-8").read()
S = json.loads(d.split("window.SHOTS = ")[1].split(";\n")[0])
for s in S:
    print(s["id"], s["ini"], s["dur"], s["cena"], [c["nome"] for c in s["chars"]])
