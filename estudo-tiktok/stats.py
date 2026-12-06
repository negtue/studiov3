import csv, re, statistics as st
rows = list(csv.DictReader(open(r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok\metadados.csv", encoding="utf-8-sig")))
d = [float(r["dur_s"].replace(",", ".")) for r in rows]
print("n", len(rows))
print("duracoes:", sorted(round(x) for x in d))
print("mediana", st.median(d), "media", round(st.mean(d),1))
print("<=100s:", sum(1 for x in d if x<=100), ">100s:", sum(1 for x in d if x>100))
nesta = [r["titulo"] for r in rows if "Nesta cidade" in r["titulo"]]
print("titulos 'Nesta cidade':", len(nesta))
partes = [r["titulo"] for r in rows if "Parte" in r["titulo"]]
print("partes:", len(partes))
print("1080:", sum(1 for r in rows if r["w"]=="1080"), "720:", sum(1 for r in rows if r["w"]=="720"), "576:", sum(1 for r in rows if r["w"]=="576"))
print("com audio:", sum(1 for r in rows if r["audio"]!="nao"))

