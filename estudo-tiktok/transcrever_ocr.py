"""Transcreve a legenda queimada dos vídeos por OCR (Windows OCR, pt-BR).

Uso: python transcrever_ocr.py <pasta_refs> <pasta_saida> [--fps 4]
Gera <pasta_saida>/transcricoes/<nome>.txt com [mm:ss] e o texto.
"""
import asyncio
import os
import re
import shutil
import subprocess
import sys
import tempfile
from difflib import SequenceMatcher

import cv2
import numpy as np
from winsdk.windows.globalization import Language
from winsdk.windows.graphics.imaging import BitmapDecoder
from winsdk.windows.media.ocr import OcrEngine
from winsdk.windows.storage import FileAccessMode, StorageFile

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ENGINE = OcrEngine.try_create_from_language(Language("pt-BR"))
FF = shutil.which("ffmpeg") or "ffmpeg"
FFPROBE = shutil.which("ffprobe") or "ffprobe"
CROP = "crop=1080:330:0:1345"


def crop_para(video):
    """O recorte da legenda é relativo: 1080x330 em y=1345 num vídeo 1080x1920."""
    try:
        s = subprocess.run([FFPROBE, "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                            "-of", "csv=p=0", video], capture_output=True, text=True, encoding="utf-8", errors="replace").stdout
        w, h = [int(x) for x in s.strip().split(",")[:2]]
        return f"crop={w}:{round(h * 330 / 1920)}:0:{round(h * 1345 / 1920)}"
    except Exception:
        return CROP


async def ocr_file(path):
    f = await StorageFile.get_file_from_path_async(path)
    stream = await f.open_async(FileAccessMode.READ)
    dec = await BitmapDecoder.create_async(stream)
    bmp = await dec.get_software_bitmap_async()
    res = await ENGINE.recognize_async(bmp)
    linhas = [(l.text.strip(), min((w.bounding_rect.y for w in l.words), default=0)) for l in res.lines if l.text.strip()]
    linhas.sort(key=lambda x: x[1])
    return " ".join(t for t, _ in linhas)


def prep(path_in, path_out):
    img = cv2.imread(path_in)
    if img is None:
        return False
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    th = cv2.bitwise_not(cv2.adaptiveThreshold(g, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 51, -8))
    cv2.imwrite(path_out, th)
    return True


def norm(t):
    t = t.lower()
    t = re.sub(r"[^a-záàâãéêíóôõúüç0-9 ]", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def parece_lixo(t):
    letras = sum(c.isalpha() for c in t)
    if letras < 3:
        return True
    if re.search(r"[&@|#~^<>_\[\]{}]", t):
        return True
    # maiúscula no meio de palavra é erro de OCR
    if re.search(r"[a-záéíóúâêôãõç][A-ZÁÉÍÓÚÂÊÔÃÕÇ]", t):
        return True
    if len(re.findall(r"[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,}", t)) >= 2 and not t.isupper():
        return True
    return False


def juntar(segmentos):
    """Remove repetições/sobreposições do karaokê e junta a fala em blocos."""
    saida = []  # [t, [palavras], texto_normalizado]
    for t, texto in segmentos:
        palavras = texto.split()
        if not palavras or parece_lixo(texto):
            continue
        atual = saida[-1][1] if saida else []
        na, nb = norm(" ".join(atual)), norm(texto)
        if not atual:
            saida.append([t, palavras])
            continue
        if nb.startswith(na) or na in nb:
            saida[-1][1] = palavras
            continue
        if na.startswith(nb) or nb in na:
            continue
        # sobreposição de palavras no fim do anterior com o começo do novo
        melhor = 0
        for k in range(1, min(len(atual), len(palavras)) + 1):
            if [norm(w) for w in atual[-k:]] == [norm(w) for w in palavras[:k]]:
                melhor = k
        if melhor:
            saida[-1][1] = atual + palavras[melhor:]
            continue
        r = SequenceMatcher(None, na, nb).ratio()
        if r > 0.72:
            if len(palavras) > len(atual):
                saida[-1][1] = palavras
            continue
        saida.append([t, palavras])
    return saida


async def transcrever(video, saida, fps=4):
    tmp = tempfile.mkdtemp(prefix="ocr_")
    padrao = os.path.join(tmp, "f_%05d.jpg")
    subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-i", video, "-vf", f"fps={fps},{crop_para(video)}",
                    "-q:v", "2", padrao], check=True)
    frames = sorted(os.listdir(tmp))
    segs, ant = [], None
    for i, nome in enumerate(frames):
        p = os.path.join(tmp, nome)
        img = cv2.imread(p, cv2.IMREAD_GRAYSCALE)
        if img is None:
            continue
        if ant is not None and img.shape == ant.shape and np.mean(cv2.absdiff(img, ant)) < 1.2:
            continue
        ant = img
        q = os.path.join(tmp, "prep.png")
        if not prep(p, q):
            continue
        texto = await ocr_file(q)
        if texto:
            segs.append((i / fps, texto))
    blocos = juntar(segs)
    os.makedirs(os.path.dirname(saida), exist_ok=True)
    with open(saida, "w", encoding="utf-8") as f:
        f.write(f"[fonte: OCR da legenda queimada, {fps} qps]\n")
        for t, palavras in blocos:
            f.write(f"[{int(t // 60):02d}:{int(t % 60):02d}] {' '.join(palavras)}\n")
    shutil.rmtree(tmp, ignore_errors=True)
    return len(blocos)


async def main():
    refs, out = sys.argv[1], sys.argv[2]
    fps = 4
    if "--fps" in sys.argv:
        fps = int(sys.argv[sys.argv.index("--fps") + 1])
    os.makedirs(os.path.join(out, "transcricoes"), exist_ok=True)
    videos = sorted(f for f in os.listdir(refs) if f.lower().endswith(".mp4"))
    for n, v in enumerate(videos, 1):
        nome = os.path.splitext(v)[0]
        dest = os.path.join(out, "transcricoes", nome + ".txt")
        if os.path.exists(dest):
            print(f"[{n}/{len(videos)}] {nome}: já existe", flush=True)
            continue
        try:
            q = await transcrever(os.path.join(refs, v), dest, fps)
            print(f"[{n}/{len(videos)}] {nome}: {q} blocos", flush=True)
        except Exception as e:
            print(f"[{n}/{len(videos)}] {nome}: ERRO {e}", flush=True)


asyncio.run(main())
