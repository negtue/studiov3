import subprocess, numpy as np, os, sys
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
v = [f for f in os.listdir(os.path.join(os.getcwd(),"refs")) if "A seta do melhor amigo" in f][0]
v = os.path.join(os.getcwd(),"refs",v)
tmp = os.path.join(os.getcwd(),"tmpcap.png")
for t in range(2, 80, 4):
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-ss",str(t),"-i",v,"-frames:v","1",tmp], check=True)
    im = np.asarray(Image.open(tmp).convert("RGB")).astype(int)
    cap = im[1380:1660, :, :]
    r,g,b = cap[:,:,0],cap[:,:,1],cap[:,:,2]
    amarelo = ((r>170)&(g>130)&(b<120)&((r-b)>80)).sum()
    branco = ((r>200)&(g>200)&(b>200)&(abs(r-b)<30)).sum()
    print(f"{t:3d}s amarelo={amarelo:6d} branco={branco:6d} -> {'AMARELO' if amarelo>branco*1.5 else 'BRANCO' if branco>amarelo*1.5 else 'misto'}")
