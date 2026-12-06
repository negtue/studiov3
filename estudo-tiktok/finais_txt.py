import os, re
base = r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok\analise\transcricoes"
out = []
for f in sorted(os.listdir(base)):
    if not f.endswith(".txt"): continue
    linhas = [re.sub(r"^\[\d\d:\d\d\]\s*", "", l) for l in open(os.path.join(base,f), encoding="utf-8").read().splitlines() if re.match(r"^\[\d\d:\d\d\]", l)]
    out.append("### " + f.replace("@aprendendocomvitinho1 ", "")[:75])
    out.append(" ".join(linhas[-16:]))
    out.append("")
open(r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok\finais_transcricoes.txt", "w", encoding="utf-8").write("\n".join(out))
print("ok")
