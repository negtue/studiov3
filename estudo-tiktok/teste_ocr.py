import asyncio, sys
import cv2
import numpy as np
from PIL import Image
from winsdk.windows.media.ocr import OcrEngine
from winsdk.windows.globalization import Language
from winsdk.windows.graphics.imaging import BitmapDecoder, SoftwareBitmap
from winsdk.windows.storage import StorageFile, FileAccessMode

LANG = Language("pt-BR")
ENGINE = OcrEngine.try_create_from_language(LANG)


async def ocr_bytes(data: bytes) -> str:
    # grava em memória via stream não é trivial no winsdk; usa arquivo temporário
    return ""


async def ocr_file(path: str) -> str:
    f = await StorageFile.get_file_from_path_async(path)
    stream = await f.open_async(FileAccessMode.READ)
    dec = await BitmapDecoder.create_async(stream)
    bmp = await dec.get_software_bitmap_async()
    res = await ENGINE.recognize_async(bmp)
    return res.text


def variantes(img_bgr):
    g = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
    out = {}
    out["fix230"] = cv2.bitwise_not(cv2.threshold(g, 230, 255, cv2.THRESH_BINARY)[1])
    out["fix200"] = cv2.bitwise_not(cv2.threshold(g, 200, 255, cv2.THRESH_BINARY)[1])
    out["adapt31"] = cv2.bitwise_not(cv2.adaptiveThreshold(g, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 31, -5))
    out["adapt51"] = cv2.bitwise_not(cv2.adaptiveThreshold(g, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 51, -8))
    out["adapt71"] = cv2.bitwise_not(cv2.adaptiveThreshold(g, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 71, -10))
    return out


async def main():
    d = r"C:\Users\adeni\Desktop\studiov3\estudo-tiktok"
    for name in sys.argv[1:]:
        p = rf"{d}\{name}.png"
        img = cv2.imread(p)
        print(f"== {name}")
        for k, v in variantes(img).items():
            q = rf"{d}\tmp_{name}_{k}.png"
            cv2.imwrite(q, v)
            t = (await ocr_file(q)).strip().replace("\n", " ")
            print(f"  {k:9s}: {t}")


asyncio.run(main())
