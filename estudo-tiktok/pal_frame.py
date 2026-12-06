from PIL import Image
import sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
for arq in ("cap1.png","cap2.png"):
    im=Image.open(arq).convert("RGB")
    q=im.quantize(colors=10, method=Image.MEDIANCUT).convert("RGB")
    print("###", arq)
    for n,c in sorted(q.getcolors(1080*1920), reverse=True):
        print("#%02X%02X%02X" % c, f"{n/(1080*1920)*100:.1f}%")
