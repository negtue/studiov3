from PIL import Image
import sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
im=Image.open("cap9.png").convert("RGB")
q=im.quantize(colors=12, method=Image.MEDIANCUT).convert("RGB")
for n,c in sorted(q.getcolors(1080*1920), reverse=True):
    print("#%02X%02X%02X" % c, f"{n/(1080*1920)*100:.1f}%")
