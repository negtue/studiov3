import json
import os
import sys

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
base = r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok\analise\whisper"
for f in sorted(os.listdir(base)):
    d = json.load(open(os.path.join(base, f), encoding="utf-8"))
    txt = " ".join(x[2] for x in d)
    n = len(txt.split())
    dur = d[-1][1] if d else 0
    print(f"{n:4d} palavras | {dur:5.1f}s | {n / dur * 60:5.0f} ppm | {f[25:70]}")
