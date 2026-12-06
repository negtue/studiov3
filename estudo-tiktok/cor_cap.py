from PIL import Image
import numpy as np, sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
im=np.asarray(Image.open("cap3.png").convert("RGB")).astype(int)
cap=im[1500:1660,:,:]
r,g,b=cap[:,:,0],cap[:,:,1],cap[:,:,2]
mask=(r>200)&(g>150)&(b<130)
print("pixels amarelos:", mask.sum())
vals=cap[mask]
print("média:", "#%02X%02X%02X" % tuple(vals.mean(axis=0).astype(int)))
# cor mais frequente
from collections import Counter
c=Counter(map(tuple, vals.tolist()))
for cor,n in c.most_common(5): print("#%02X%02X%02X" % cor, n)
# contorno
mask2=(r<80)&(g<80)&(b<110)
print("contorno média:", "#%02X%02X%02X" % tuple(cap[mask2].mean(axis=0).astype(int)))
