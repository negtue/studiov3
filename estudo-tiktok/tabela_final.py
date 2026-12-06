"""Gera a tabela dos 64 com métricas visuais, casando pelo título do arquivo."""
import json
import os
import re
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

base = r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok"
mp = os.path.join(base, "analise", "metricas_visual.json")
if not os.path.exists(mp):
    sys.exit("metricas_visual.json ainda não existe")

metricas = json.load(open(mp, encoding="utf-8"))


def norm(s):
    s = s.replace("@aprendendocomvitinho1 ", "")
    s = re.sub(r"\s+", " ", s).strip().lower()
    return s


por_norm = {norm(k): v for k, v in metricas.items()}

linhas = []
for linha in open(os.path.join(base, "tabela.md"), encoding="utf-8"):
    if not linha.startswith("| ") or linha.startswith("| #") or linha.startswith("|---"):
        continue
    c = [x.strip() for x in linha.strip().strip("|").split("|")]
    if len(c) < 5:
        continue
    num, titulo, dur, tela, audio = c[:5]
    m = por_norm.get(norm(titulo))
    if m is None:
        # fallback: mesmo começo de título e duração parecida
        alvo = norm(titulo)[:25]
        dur_s = float(re.sub(r"[^\d.]", "", dur) or 0)
        cand = [v for k, v in metricas.items() if norm(k)[:25] == alvo]
        if len(cand) == 1:
            m = cand[0]
        else:
            cand = [v for k, v in metricas.items() if abs((v.get("duracao_s") or 0) - dur_s) < 1.2 and norm(k)[:12] == alvo[:12]]
            m = cand[0] if len(cand) == 1 else None
    if m is None:
        linhas.append((num, titulo, dur, tela, audio, "—", "—", "—"))
        continue
    cortes = m.get("cortes")
    plano = m.get("plano_medio_s")
    loop = "sim" if m.get("loop") else "não"
    linhas.append((num, titulo, dur, tela, audio,
                   str(cortes) if cortes is not None else "—",
                   f"{plano:.1f}" if isinstance(plano, (int, float)) else "—",
                   loop))

out = ["| # | vídeo | dur | tela | áudio | trocas | plano médio | loop |",
       "|---|---|---|---|---|---:|---:|---|"]
for l in linhas:
    out.append("| " + " | ".join(l) + " |")

texto = "\n".join(out) + "\n"
open(os.path.join(base, "tabela_final.md"), "w", encoding="utf-8").write(texto)
print("linhas:", len(linhas), "| com métrica:", sum(1 for l in linhas if l[5] != "—"))
print(texto[:600])
