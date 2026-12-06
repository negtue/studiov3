import json, os, re, statistics as st, sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
base=os.path.join(os.getcwd(),"analise","whisper")
rows=[]
for f in sorted(os.listdir(base)):
    d=json.load(open(os.path.join(base,f),encoding="utf-8"))
    txt=" ".join(x[2] for x in d)
    dur=d[-1][1]; n=len(txt.split())
    frases=[s for s in re.split(r"(?<=[.!?])\s+",txt) if len(s.split())>1]
    voce=len(re.findall(r"\b(você|vocês|seu|sua)\b",txt,re.I))
    nums=len(re.findall(r"\b\d[\d.,]*",txt))
    rows.append((f[25:-9],dur,n,len(frases),n/len(frases),n/dur*60,voce/dur*60,nums/dur*60))
for r in rows:
    print(f"{r[1]:5.1f}s | {r[2]:3d} pal | {r[3]:2d} fr | {r[4]:4.1f} pal/fr | {r[5]:3.0f} ppm | você {r[6]:4.1f}/min | num {r[7]:4.1f}/min | {r[0][:55]}")
print("medianas:", round(st.median([r[1] for r in rows]),1), round(st.median([r[2] for r in rows])), round(st.median([r[4] for r in rows]),1), round(st.median([r[5] for r in rows])))
