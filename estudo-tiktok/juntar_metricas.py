"""Junta as métricas dos 4 processos paralelos num só JSON/MD."""
import json
import os
import statistics as st
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

base = r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok"
todas = {}
for i in range(4):
    p = os.path.join(base, f"vis{i}", "analise", "metricas.json")
    if os.path.exists(p):
        todas.update(json.load(open(p, encoding="utf-8")))

json.dump(todas, open(os.path.join(base, "analise", "metricas_visual.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("vídeos com métricas:", len(todas))

campos = [("titulo", "Título"), ("plataforma", "Plataforma"), ("formato", "Formato"), ("duracao_s", "Duração (s)"),
          ("itens", "Itens"), ("texto_de", "Texto de"), ("plano_medio_s", "Plano médio (s)"), ("plano_mediano_s", "Plano mediano (s)"),
          ("pulsos_min", "Trocas visuais/min"), ("parado_pct", "Tempo parado (%)"), ("qps_animacao", "Qps da animação"),
          ("fundo_fixo_pct", "Tela sem mudança (%)"), ("chapado_pct", "Área chapada (%)"), ("paleta", "Paleta"),
          ("loop", "Último quadro ≈ primeiro?"), ("pausas_025", "Pausas ≥0,25 s"), ("lufs", "LUFS"), ("musica_continua", "Música contínua?")]
md = ["| | " + " | ".join(todas) + " |", "|---|" + "---|" * len(todas)]
md += [f"| {rot} | " + " | ".join(str(todas[v].get(k, "")) for v in todas) + " |" for k, rot in campos]
open(os.path.join(base, "analise", "metricas_visual.md"), "w", encoding="utf-8").write("\n".join(md) + "\n")

def med(k, f=lambda x: x):
    vals = [f(m[k]) for m in todas.values() if m.get(k) not in (None, "", False) and not (isinstance(m.get(k), bool))]
    return (round(st.median(vals), 2), round(min(vals), 2), round(max(vals), 2)) if vals else None

for k in ("duracao_s", "plano_medio_s", "plano_mediano_s", "pulsos_min", "parado_pct", "chapado_pct", "fundo_fixo_pct"):
    print(k, "mediana/min/max:", med(k))
loops = [m.get("loop") for m in todas.values()]
print("loop True:", sum(1 for x in loops if x), "de", len(loops))
