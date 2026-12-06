# -*- coding: utf-8 -*-
"""Diagnóstico do teste de 30 s: ritmo, legendas, elenco e continuidade."""
import json
import os
import re

AQUI = os.path.dirname(os.path.abspath(__file__))
MOTOR = os.path.dirname(AQUI)
d = open(os.path.join(MOTOR, "dados_teste.js"), encoding="utf-8").read()
shots = json.loads(d.split("window.SHOTS = ")[1].split(";\n")[0])
legs = json.loads(d.split("window.LEGENDAS = ")[1].split(";\n")[0])
total = float(d.split("window.TOTAL = ")[1].split(";")[0])

print(f"TOTAL {total:.2f}s | {len(shots)} planos | {total/len(shots):.2f}s por plano")
print(f"legendas: {len(legs)} blocos | {total/len(legs):.2f}s por bloco")

durs = [s["dur"] for s in shots]
print(f"duração: min {min(durs):.2f} max {max(durs):.2f} | <1s: {sum(1 for x in durs if x < 1)}")
print("transições:", {t: [s["trans"] for s in shots].count(t) for t in set(s["trans"] for s in shots)})

print("\n-- legendas por tamanho")
tam = [len(l["txt"]) for l in legs]
print(f"min {min(tam)} max {max(tam)} média {sum(tam)/len(tam):.1f}")
for l in legs:
    if len(l["txt"]) > 20:
        print("  longa:", l["ini"], repr(l["txt"]))
print("palavras por bloco:", {n: sum(1 for l in legs if len(l["txt"].split()) == n) for n in range(1, 5)})

print("\n-- continuidade de atuação")
for s in shots:
    nomes = [c["nome"] for c in s["chars"]]
    if s.get("boca") and s["boca"] not in nomes:
        print(f"  plano {s['id']}: boca='{s['boca']}' não está em {nomes}")
    for c in s["chars"]:
        if c.get("star") is None and c["nome"] == "guto" and s["cena"]["tipo"] != "estrela":
            pass
print("\n-- sequência da estrela")
print(" ".join(f"{s['id']}:{(s['chars'][0].get('star') if s['chars'] and s['chars'][0]['nome']=='guto' else (s['cena'].get('estado') or '-'))}" for s in shots))

print("\n-- planos repetidos em sequência (mesma cena + elenco + k)")
for a, b in zip(shots, shots[1:]):
    ca = (a["cena"]["tipo"], tuple(c["nome"] for c in a["chars"]), tuple(round(x, 2) for x in a["enq"]["k"]))
    cb = (b["cena"]["tipo"], tuple(c["nome"] for c in b["chars"]), tuple(round(x, 2) for x in b["enq"]["k"]))
    if ca == cb:
        print(f"  {a['id']}→{b['id']} iguais:", ca)

print("\n-- troca de legenda dentro de plano")
for s in shots:
    dentro = [l["txt"] for l in legs if l["ini"] > s["ini"] + 0.05 and l["ini"] < s["ini"] + s["dur"] - 0.05]
    if dentro:
        print(f"  plano {s['id']} ({s['dur']:.2f}s): {len(dentro)} trocas -> {dentro}")

print("\n-- arquivos")
for p in ("teste.html", "index.html", "engine.js", "dados_teste.js"):
    print(" ", p, os.path.getsize(os.path.join(MOTOR, p)))
