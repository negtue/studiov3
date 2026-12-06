"""Métricas de texto por vídeo, a partir das transcrições (OCR ou Whisper)."""
import csv
import json
import os
import re
import statistics as st
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

base = sys.argv[1]
meta = {}
with open(os.path.join(base, "metadados.csv"), encoding="utf-8-sig") as f:
    for r in csv.DictReader(f):
        meta[r["titulo"]] = r

transc = os.path.join(base, "analise", "transcricoes")
whisper = os.path.join(base, "analise", "whisper")
linhas = []
for f in sorted(os.listdir(transc)):
    if not f.endswith(".txt"):
        continue
    titulo = f[:-4]
    txt = open(os.path.join(transc, f), encoding="utf-8").read().splitlines()
    corpo = [re.sub(r"^\[\d\d:\d\d\]\s*", "", l) for l in txt if re.match(r"^\[\d\d:\d\d\]", l)]
    texto = " ".join(corpo)
    # tira repetições imediatas de palavras (ruído de OCR)
    palavras = texto.split()
    limpo = []
    for p in palavras:
        if not limpo or p.lower() != limpo[-1].lower():
            limpo.append(p)
    texto = " ".join(limpo)
    n = len(texto.split())
    frases = [s for s in re.split(r"(?<=[.!?])\s+", texto) if len(s.split()) > 2]
    dur = float(str(meta.get(titulo, {}).get("dur_s", 0) or 0).replace(",", "."))
    m = {
        "titulo": titulo,
        "dur_s": dur,
        "palavras": n,
        "ppm": round(n / dur * 60) if dur else 0,
        "frases": len(frases),
        "palavras_frase": round(n / len(frases), 1) if frases else 0,
        "voce_min": round(len(re.findall(r"\b(você|vocês|seu|sua)\b", texto, re.I)) / dur * 60, 1) if dur else 0,
        "nums_min": round(len(re.findall(r"\b\d[\d.,]*", texto)) / dur * 60, 1) if dur else 0,
        "fonte": "whisper" if os.path.exists(os.path.join(whisper, titulo + ".json")) else "ocr",
    }
    linhas.append(m)

with open(os.path.join(base, "analise", "metricas_texto.csv"), "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(linhas[0].keys()))
    w.writeheader()
    w.writerows(linhas)

durs = [x["dur_s"] for x in linhas]
ppms = [x["ppm"] for x in linhas if x["ppm"]]
print(f"vídeos: {len(linhas)}")
print(f"duração: mediana {st.median(durs):.0f}s, min {min(durs):.0f}, max {max(durs):.0f}")
print(f"palavras: mediana {st.median([x['palavras'] for x in linhas]):.0f}")
print(f"ppm: mediana {st.median(ppms):.0f}, min {min(ppms)}, max {max(ppms)}")
print(f"palavras/frase: mediana {st.median([x['palavras_frase'] for x in linhas if x['palavras_frase']]):.1f}")
print(f"você/min: mediana {st.median([x['voce_min'] for x in linhas]):.1f}")
print(f"números/min: mediana {st.median([x['nums_min'] for x in linhas]):.1f}")
print(f"frases: mediana {st.median([x['frases'] for x in linhas]):.0f}")
