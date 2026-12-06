# -*- coding: utf-8 -*-
"""Monta o animatic do piloto: áudio, frames, vídeo e roteiro com timecodes."""
import asyncio
import json
import os
import shutil
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import arte
from dados import SHOTS, VOZES

BASE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(BASE, "build")
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
FPS = 30
W, H = 1080, 1920


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def duracao(arquivo):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "default=nw=1:nk=1", arquivo])
    return float(r.stdout.strip())


# ---------------------------------------------------------------- áudio
async def _tts(texto, voz, pitch, rate, saida):
    import edge_tts
    c = edge_tts.Communicate(texto, voz, pitch=pitch, rate=rate)
    await c.save(saida)


def gerar_audio():
    os.makedirs(os.path.join(BUILD, "audio"), exist_ok=True)
    for s in SHOTS:
        v = VOZES[s["voz"]]
        mp3 = os.path.join(BUILD, "audio", f"{s['id']:02d}.mp3")
        wav = os.path.join(BUILD, "audio", f"{s['id']:02d}.wav")
        if not os.path.exists(mp3):
            asyncio.run(_tts(s["fala"], v["voz"], v["pitch"], v["rate"], mp3))
        run(["ffmpeg", "-y", "-i", mp3, "-af", "apad=pad_dur=0.45",
             "-ar", "48000", "-ac", "1", wav])
        s["dur"] = duracao(wav)
    json.dump(SHOTS, open(os.path.join(BUILD, "shots.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)


# ---------------------------------------------------------------- frames
def legenda_html(txt):
    palavras = txt.split()
    if len(palavras) <= 2:
        linhas = [txt]
    else:
        linhas = [" ".join(palavras[:2]), " ".join(palavras[2:])]
    return "".join(f"<span>{l}</span>" for l in linhas)


def gerar_frames():
    os.makedirs(os.path.join(BUILD, "frames"), exist_ok=True)
    for s in SHOTS:
        tipo, kw = s["cena"]
        fundo = arte.cena(tipo, **kw)
        html = f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<style>
  html,body{{margin:0;padding:0;background:#000;overflow:hidden}}
  .palco{{position:relative;width:{W}px;height:{H}px;overflow:hidden}}
  .cena{{position:absolute;inset:0}}
  .cena svg{{width:{W}px;height:{H}px;display:block}}
  .leg{{position:absolute;left:80px;right:80px;top:1460px;text-align:center;
       font-family:"Arial Rounded MT Bold","Nunito",system-ui,sans-serif;
       font-weight:900;font-size:88px;line-height:1.03;letter-spacing:-1px;
       color:#F4C95D;-webkit-text-stroke:15px #140F0C;paint-order:stroke fill;
       text-shadow:0 8px 0 #140F0C}}
  .leg span{{display:block}}
</style></head><body><div class="palco">
<div class="cena">{fundo}</div>
{arte.chars_html(s["chars"])}
{('<div style="position:absolute;inset:0">' + arte.frente(tipo) + '</div>') if s['id'] in (8, 16, 18) else ''}
<div class="leg">{legenda_html(s['cap'])}</div>
{arte.credito(s['id'])}
</div></body></html>"""
        pagina = os.path.join(BUILD, f"c{ s['id']:02d}.html")
        open(pagina, "w", encoding="utf-8").write(html)
        png = os.path.join(BUILD, "frames", f"{s['id']:02d}.png")
        run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars",
             f"--window-size={W},{H}", "--virtual-time-budget=600",
             f"--screenshot={png}", "file:///" + pagina.replace("\\", "/")])


# ---------------------------------------------------------------- vídeo
def gerar_video():
    durs = {d["id"]: d["dur"] for d in json.load(open(os.path.join(BUILD, "shots.json"), encoding="utf-8"))}
    clipes = []
    audio_lista = []
    for s in SHOTS:
        s["dur"] = durs[s["id"]]
        png = os.path.join(BUILD, "frames", f"{s['id']:02d}.png")
        wav = os.path.join(BUILD, "audio", f"{s['id']:02d}.wav")
        d = s["dur"]
        clipe = os.path.join(BUILD, "clipes", f"{s['id']:02d}.mp4")
        os.makedirs(os.path.dirname(clipe), exist_ok=True)
        run(["ffmpeg", "-y", "-loop", "1", "-framerate", str(FPS), "-i", png,
             "-t", f"{d:.3f}",
             "-vf", f"scale={int(W*1.12)}:{int(H*1.12)},"
                    f"zoompan=z='min(1+0.00045*in,1.06)':d=1:x='iw/2-(iw/zoom/2)':"
                    f"y='ih/2-(ih/zoom/2)':s={W}x{H}:fps={FPS},format=yuv420p",
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", clipe])
        clipes.append(clipe)
        audio_lista.append(wav)

    lista = os.path.join(BUILD, "clipes.txt")
    with open(lista, "w", encoding="utf-8") as f:
        for c in clipes:
            f.write(f"file '{c.replace(chr(92), '/')}'\n")
    video = os.path.join(BUILD, "video.mp4")
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lista,
         "-c", "copy", video])

    alista = os.path.join(BUILD, "audios.txt")
    with open(alista, "w", encoding="utf-8") as f:
        for a in audio_lista:
            f.write(f"file '{a.replace(chr(92), '/')}'\n")
    audio = os.path.join(BUILD, "narracao.wav")
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", alista,
         "-c", "copy", audio])

    final = os.path.join(BASE, "PILOTO.mp4")
    run(["ffmpeg", "-y", "-i", video, "-i", audio, "-c:v", "copy",
         "-c:a", "aac", "-b:a", "192k", "-shortest", final])
    print("ok:", final, round(duracao(final), 1), "s")


# ---------------------------------------------------------------- roteiro
BATIDAS = {
    "premissa": ("Premissa", "regra do mundo + objeto"),
    "exemplos": ("Exemplos", "a regra funcionando no cotidiano"),
    "custo": ("Custo pessoal", "a promessa vira obrigação afetiva"),
    "incidente": ("Incidente", "Guto quebra a promessa"),
    "tentativas": ("Tentativas", "três consertos que não funcionam"),
    "revelacao": ("Revelação", "o mecanismo real da estrela"),
    "climax": ("Clímax", "volta sem prometer; a fé retorna"),
    "moral": ("Moral", "a regra reformulada"),
    "botao": ("Botão + loop", "fecho íntimo e corte para o primeiro quadro"),
}


def mmss(t):
    total = int(round(t))
    return f"{total // 60}:{total % 60:02d}"


def gerar_roteiro(durs):
    t = 0.0
    linhas = []
    for s in SHOTS:
        s["ini"] = t
        t += durs[s["id"] - 1]
        s["fim"] = t
    total = t

    md = []
    md.append("# Piloto: “Nesta casa, toda promessa quebrada apaga a estrela”\n")
    md.append(f"**Duração:** {mmss(total)} · **Planos:** {len(SHOTS)} · "
              f"**Palavras narradas:** {sum(len(s['fala'].split()) for s in SHOTS)}\n")
    md.append("**Logline:** Guto quebra a promessa que fez à irmã, vê a estrela da camisa apagar "
              "e descobre que ela não mede promessas — mede a fé de quem espera.\n")
    md.append("## A regra e a virada\n")
    md.append("- **Regra:** nesta casa, toda promessa quebrada apaga a estrela.")
    md.append("- **Suposição do espectador:** a estrela pune quem quebra a promessa.")
    md.append("- **Virada:** a estrela não guarda promessas; guarda quem acredita em você. "
              "Ela não apaga quando Guto sai — apaga quando a irmã para de esperar.\n")
    md.append("## Batidas\n")
    md.append("| batida | tempo | planos | função |")
    md.append("|---|---|---|---|")
    for chave, (nome, funcao) in BATIDAS.items():
        grupo = [s for s in SHOTS if s["beat"] == chave]
        if not grupo:
            continue
        md.append(f"| {nome} | {mmss(grupo[0]['ini'])}–{mmss(grupo[-1]['fim'])} "
                  f"| {grupo[0]['id']}–{grupo[-1]['id']} | {funcao} |")
    md.append("\n## Roteiro plano a plano\n")
    md.append("| # | tempo | imagem | fala | legenda |")
    md.append("|---|---|---|---|---|")
    for s in SHOTS:
        imagem = s.get("img") or ""
        md.append(f"| {s['id']} | {mmss(s['ini'])} | {imagem} | {s['fala']} | {s['cap']} |")
    md.append(f"\n**Total:** {mmss(total)}.\n")
    open(os.path.join(BASE, "ROTEIRO.md"), "w", encoding="utf-8").write("\n".join(md))
    print("ok: ROTEIRO.md")


if __name__ == "__main__":
    alvo = sys.argv[1] if len(sys.argv) > 1 else "audio"
    os.makedirs(BUILD, exist_ok=True)
    if alvo == "audio":
        gerar_audio()
        for s in SHOTS:
            print(f"{s['id']:02d} {s['dur']:.2f}s {s['fala']}")
        print("total", round(sum(s['dur'] for s in SHOTS), 1))
    elif alvo == "frames":
        gerar_frames()
        print("frames ok")
    elif alvo == "video":
        durs = json.load(open(os.path.join(BUILD, "shots.json"), encoding="utf-8"))
        gerar_video()
    elif alvo == "roteiro":
        durs = json.load(open(os.path.join(BUILD, "shots.json"), encoding="utf-8"))
        gerar_roteiro([d["dur"] for d in durs])
