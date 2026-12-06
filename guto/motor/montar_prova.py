# -*- coding: utf-8 -*-
"""Renderiza a cena-prova de 8 s: quadros via Edge headless + áudio real + vídeo."""
import os
import subprocess
import sys
import time
from playwright.sync_api import sync_playwright

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
AUDIO = os.path.join(RAIZ, "piloto", "build", "audio", "30.wav")
SAIDA = os.path.join(AQUI, "_teste", "prova")
FRAMES = os.path.join(SAIDA, "frames")
FPS = 30
W, H = 1080, 1920
FALA_INI = 4.55

DADOS = open(os.path.join(AQUI, "dados_prova.js"), encoding="utf-8").read()
TOTAL = float(DADOS.split("window.TOTAL = ")[1].split(";")[0])
N = int(TOTAL * FPS) + 1


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        print(r.stdout[-2000:], r.stderr[-2000:])
        raise SystemExit(f"falhou: {cmd[0]}")


def quadros():
    os.makedirs(FRAMES, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge", headless=True)
        pg = b.new_page(viewport={"width": W, "height": H})
        erros = []
        pg.on("pageerror", lambda e: erros.append(str(e)))
        pg.on("console", lambda m: erros.append("console:" + m.text) if m.type == "error" else None)
        pg.goto("file:///" + os.path.join(AQUI, "cena_prova.html").replace("\\", "/"))
        pg.wait_for_function("window.MOTOR !== undefined")
        t0 = time.time()
        for i in range(N):
            pg.evaluate("(t)=>window.MOTOR.render(t)", i / FPS)
            pg.screenshot(path=os.path.join(FRAMES, f"{i:05d}.png"))
            if i % 60 == 0:
                print(f"  {i}/{N} ({time.time() - t0:.1f}s)", flush=True)
        if erros:
            print("ERROS:", erros[:5])
        b.close()
    print("quadros ok:", N, "em", round(time.time() - t0, 1), "s")


def audio():
    wav = os.path.join(SAIDA, "fala.wav")
    ms = int(FALA_INI * 1000)
    run(["ffmpeg", "-y", "-i", AUDIO,
         "-af", f"adelay={ms},apad,atrim=0:{TOTAL},loudnorm=I=-15.5:TP=-1.5:LRA=9",
         "-ar", "48000", "-ac", "1", wav])
    return wav


def video(wav):
    final = os.path.join(SAIDA, "CENA-PROVA-8s.mp4")
    run(["ffmpeg", "-y", "-framerate", str(FPS), "-i", os.path.join(FRAMES, "%05d.png"),
         "-i", wav, "-c:v", "libx264", "-preset", "medium", "-crf", "19",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
         "-shortest", "-movflags", "+faststart", final])
    print("ok:", final)


if __name__ == "__main__":
    os.makedirs(SAIDA, exist_ok=True)
    if "--frames" not in sys.argv:
        quadros()
    video(audio())
