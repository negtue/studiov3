"""Resumo das métricas visuais para o ESTUDO.md."""
import json
import os
import re
import statistics as st
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

base = r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok"
bruto = json.load(open(os.path.join(base, "analise", "metricas_visual.json"), encoding="utf-8"))

# tira a duplicata da Parte 1, se ela entrou na análise
d = {}
for k, v in bruto.items():
    chave = re.sub(r"\s*\(1\)\s*", " ", k).strip()
    d.setdefault(chave, v)


def nums(k):
    return [m[k] for m in d.values() if isinstance(m.get(k), (int, float)) and not isinstance(m.get(k), bool)]


def med(k):
    v = nums(k)
    return (round(st.median(v), 2), round(min(v), 2), round(max(v), 2)) if v else ("—", "—", "—")


linhas = [
    "### 1.5 O que a imagem diz (64 vídeos)",
    "",
    "| métrica | mediana | faixa |",
    "|---|---:|---:|",
]
rotulos = [
    ("duracao_s", "duração (s)"),
    ("cortes", "trocas de cena por vídeo"),
    ("plano_medio_s", "plano médio (s)"),
    ("plano_mediano_s", "plano mediano (s)"),
    ("pulsos_min", "trocas visuais/min"),
    ("parado_pct", "tempo parado (%)"),
    ("chapado_pct", "área chapada (%)"),
    ("fundo_fixo_pct", "fundo fixo (%)"),
]
for k, rot in rotulos:
    m, lo, hi = med(k)
    linhas.append(f"| {rot} | {m} | {lo}–{hi} |")

qps = {}
for m in d.values():
    q = m.get("qps_animacao")
    if q:
        qps[q] = qps.get(q, 0) + 1
qps_txt = ", ".join(f"{q:g} qps em {n}" for q, n in sorted(qps.items(), key=lambda x: -x[1]))
linhas.append(f"| qps do arquivo | {qps_txt or '—'} | — |")

loops = sum(1 for m in d.values() if m.get("loop"))
linhas.append(f"| loop (último ≈ primeiro) | {loops}/{len(d)} | — |")

lufs = [m["lufs"] for m in d.values() if isinstance(m.get("lufs"), (int, float))]
if lufs:
    linhas.append(f"| loudness (10 com áudio) | {round(st.median(lufs), 1)} LUFS | {round(min(lufs), 1)} a {round(max(lufs), 1)} |")

pm = med("plano_medio_s")[0]
pulsos = med("pulsos_min")[0]
parado = med("parado_pct")[0]
chapado = med("chapado_pct")[0]
linhas += [
    "",
    f"**O que os números mostram:** o plano médio de {pm} s e as {pulsos} trocas visuais/min dizem que a imagem muda a cada ~3 s. "
    f"Mas o vídeo quase nunca fica parado ({parado}% de tempo parado): entre uma troca e outra, o personagem respira, pisca, a câmera empurra. "
    f"A área chapada de {chapado}% é assinatura de vetor: cor sólida, contorno, sem textura fotográfica. "
    f"O arquivo roda a 30 qps; a animação é feita de poses seguradas dentro desse 30, não de 30 desenhos por segundo. "
    f"E o loop: em {loops} dos {len(d)} vídeos o último quadro é praticamente igual ao primeiro — o canal fecha o ciclo de propósito.",
    "",
]
texto = "\n".join(linhas) + "\n"
open(os.path.join(base, "analise", "resumo_visual.md"), "w", encoding="utf-8").write(texto)
print("vídeos únicos:", len(d))
print(texto)
