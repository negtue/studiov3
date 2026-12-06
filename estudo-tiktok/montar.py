"""Monta a tabela e a seção 1.5 no ESTUDO.md."""
import os
import re
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

base = r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok"
doc = open(os.path.join(base, "ESTUDO.md"), encoding="utf-8").read()
tabela = open(os.path.join(base, "tabela_final.md"), encoding="utf-8").read().strip()
resumo = open(os.path.join(base, "analise", "resumo_visual.md"), encoding="utf-8").read().strip()

# substitui a tabela antiga (do cabeçalho até antes de ### 1.5)
ini = doc.index("| # | vídeo | dur | tela | áudio |")
fim = doc.index("### 1.5", ini)
doc = doc[:ini] + tabela + "\n\n" + doc[fim:]

# substitui a seção 1.5 inteira
ini = doc.index("### 1.5")
fim = doc.index("## 2. O que os 64 têm em comum", ini)
doc = doc[:ini] + resumo + "\n\n" + doc[fim:]

open(os.path.join(base, "ESTUDO.md"), "w", encoding="utf-8").write(doc)
print("ok", len(doc))
print("placeholders restantes:", doc.count("<!--"))
