import os, re, sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
base = os.path.join(os.getcwd(),"analise","transcricoes")
n=abre=fecha=0
for f in sorted(os.listdir(base)):
    if not f.endswith(".txt"): continue
    linhas=[re.sub(r"^\[\d\d:\d\d\]\s*","",l).strip() for l in open(os.path.join(base,f),encoding="utf-8").read().splitlines() if re.match(r"^\[\d\d:\d\d\]",l)]
    if not linhas: continue
    n+=1
    ini=" ".join(linhas[:4]).lower()
    fim=" ".join(linhas[-10:]).lower()
    if "nesta cidade" in ini: abre+=1
    if "nesta cidade" in fim: fecha+=1
print(f"transcrições: {n} | abrem com 'Nesta cidade': {abre} | terminam com 'Nesta cidade': {fecha}")
