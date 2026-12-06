import csv, io
rows = list(csv.DictReader(open("metadados.csv", encoding="utf-8-sig")))
vistos=set(); out=["| # | vídeo | dur | tela | áudio |","|---|---|---|---|---|"]
i=0
for r in rows:
    t=r["titulo"].replace("@aprendendocomvitinho1 ","")
    chave=t.replace(" (1)","")
    if chave in vistos: continue
    vistos.add(chave); i+=1
    dur=float(r["dur_s"].replace(",","."))
    out.append(f"| {i} | {t} | {dur:.0f} s | {r['w']}×{r['h']} | {'sim' if r['audio']!='nao' else '—'} |")
open("tabela.md","w",encoding="utf-8").write("\n".join(out)+"\n")
print(len(out)-2)
