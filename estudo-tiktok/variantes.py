import numpy as np
from PIL import Image, ImageOps, ImageFilter

src = r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok\crop2.png"
im = Image.open(src).convert("RGB")
g = im.convert("L")

variants = {
    "orig": im,
    "inv": ImageOps.invert(im),
    "gray_contrast": ImageOps.autocontrast(g),
    "thr180": g.point(lambda p: 255 if p > 180 else 0),
    "thr180_inv": ImageOps.invert(g.point(lambda p: 255 if p > 180 else 0).convert("RGB")),
    "thr150_inv": ImageOps.invert(g.point(lambda p: 255 if p > 150 else 0).convert("RGB")),
    "sharpen2x": ImageOps.autocontrast(g).resize((g.width * 2, g.height * 2), Image.LANCZOS).filter(ImageFilter.SHARPEN),
}
for k, v in variants.items():
    v.save(rf"C:\Users\adeni\Desktop\studiov3\estudo-tiktok\var_{k}.png")
print("ok")
