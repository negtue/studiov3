import numpy as np
from PIL import Image

im = Image.open(r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok\frame_teste.png").convert("RGB")
crop = im.crop((0, 1360, 1080, 1680))
g = np.array(crop.convert("L")).astype(np.int16)
r, gg, b = [np.array(crop.getchannel(c)).astype(np.int16) for c in "RGB"]
mask = (g > 170) & (np.maximum.reduce([r, gg, b]) - np.minimum.reduce([r, gg, b]) < 90)
out = Image.fromarray(np.where(mask, 0, 255).astype(np.uint8))
out = out.resize((out.width * 2, out.height * 2), Image.LANCZOS)
out.save(r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok\ocr_mask.png")
print("ok")
