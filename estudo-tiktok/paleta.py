import subprocess, os, sys, numpy as np
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
base = os.getcwd()
v = [f for f in os.listdir(os.path.join(base,"refs")) if "A seta do melhor amigo" in f][0]
v = os.path.join(base,"refs",v)
tmp = os.path.join(base,"tmppal.png")
acc = {}
for t in (5, 15, 25, 35, 45, 55, 65, 75):
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-ss",str(t),"-i",v,"-frames:v","1","-vf","scale=270:480",tmp], check=True)
    im = Image.open(tmp).convert("RGB").quantize(colors=12, method=Image.MEDIANCUT).convert("RGB")
    for count, cor in sorted(im.getcolors(270*480), reverse=True):
        acc[cor] = acc.get(cor, 0) + count
total = sum(acc.values())
for cor, n in sorted(acc.items(), key=lambda x: -x[1])[:14]:
    print(f"#{cor[0]:02X}{cor[1]:02X}{cor[2]:02X}  {n/total*100:4.1f}%")
