import numpy as np
from PIL import Image
im = Image.open(r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok\frame_teste.png").convert("RGB")
a = np.array(im)
# faixa da legenda
c = a[1400:1620]
r,g,b = c[:,:,0].astype(int), c[:,:,1].astype(int), c[:,:,2].astype(int)
amarelo = (r>200)&(g>150)&(b<120)
print("amarelo:", amarelo.sum(), "cor media:", c[amarelo].mean(axis=0).round().astype(int) if amarelo.sum() else None)
branco = (r>235)&(g>235)&(b>235)
print("branco:", branco.sum(), "cor media:", c[branco].mean(axis=0).round().astype(int) if branco.sum() else None)
# posicao vertical do texto (pixels claros)
linhas = np.where(((r>235)&(g>235)&(b>235)) | amarelo)[0]
print("y min/max relativo ao crop 1400:", linhas.min(), linhas.max(), "=> absoluto", 1400+linhas.min(), 1400+linhas.max())
