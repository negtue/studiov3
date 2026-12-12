# -*- coding: utf-8 -*-
"""
Remixa o master.wav do piloto com SFX reais (Pixabay, gratuitos, sem Content ID),
por cima da voz já aprovada — sem regenerar a narração.

IMPORTANTE — SFX é por história, não é global:
- Cada SFX só entra onde a tabela abaixo manda (SFX_EVENTS / RAIN_LINES).
  Uma história sem chuva NÃO tem chuva; o trovão só toca quando a história
  fala de trovão; a porta só toca quando alguém sai/entrar; o sino só toca
  quando a estrela acende. Nada é aplicado no episódio inteiro.
- Para uma história nova, use o mixer genérico `mix_sfx.py` (lê `manifest["sfx"]`
  direto, com `atSec` e todos os sons da biblioteca). Este script é específico
  do piloto.

Uso:
    python remix_sfx.py [master_in] [master_out]

- master_in: master.wav atual (voz + SFX sintetizados quietos).
- master_out: novo master.wav com SFX reais.
- SFX em ./sfx/ (chuva.mp3, trovao.mp3, porta.mp3, estrela.mp3, whoosh.mp3).
- Tempos das linhas lidos de public/piloto/piloto-manifest.json.
- Saída normalizada EBU R128: -15 LUFS / TP -1.5 dBTP.

Níveis (SFX audível, voz dominante):
- chuva (cama): -24 dB | trovao: -16 dB | porta: -15 dB
- estrela (sino): -18 dB | whoosh: -20 dB

Os SFX sintetizados antigos (a -28/-30 dB) continuam no master de entrada,
mas ficam inaudíveis sob os SFX reais.
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "public" / "piloto" / "piloto-manifest.json"
SFX_DIR = Path(__file__).resolve().parent / "sfx"

# (linha, [sfx...]) — mesmos momentos do build_piloto_mix.py
SFX_EVENTS = [
    (1, ["estrela"]),
    (4, ["whoosh"]),
    (8, ["whoosh"]),
    (10, ["trovao"]),
    (11, ["estrela"]),
    (12, ["trovao", "whoosh"]),
    (14, ["porta"]),
    (16, ["whoosh"]),
    (21, ["whoosh"]),
    (25, ["whoosh"]),
    (31, ["estrela"]),
    (32, ["whoosh"]),
    (34, ["estrela"]),
]

# Linhas com chuva (segmentos contíguos viram uma cama só, com fade).
RAIN_LINES = [6, 8, 9, 10, 12, 13]

LEVELS = {
    "chuva": "-24dB",
    "trovao": "-16dB",
    "porta": "-15dB",
    "estrela": "-18dB",
    "whoosh": "-20dB",
}

# Duração usada de cada SFX (o resto é cortado).
CLIP = {
    "trovao": 4.5,
    "porta": 2.7,
    "estrela": 2.8,
    "whoosh": 2.1,
}


def line_times():
    m = json.loads(MANIFEST.read_text(encoding="utf-8"))
    lines = {}
    for c in m["cuts"]:
        lid = c["lineId"]
        if lid not in lines:
            lines[lid] = {"start": c["start"], "end": c["end"]}
        else:
            lines[lid]["end"] = max(lines[lid]["end"], c["end"])
    return lines, m["audio"]["durationSec"]


def rain_segments(lines):
    segs = []
    cur = [RAIN_LINES[0]]
    for lid in RAIN_LINES[1:]:
        if lid == cur[-1] + 1:
            cur.append(lid)
        else:
            segs.append(cur)
            cur = [lid]
    segs.append(cur)
    return [
        (lines[s[0]]["start"], lines[s[-1]]["end"]) for s in segs
    ]


def build_filter(total_sec, lines):
    chains = []
    labels = ["[0:a]"]
    inputs = ["-i", None]  # placeholder, preenchido pelo chamador
    # O input 0 é o master; os demais são SFX. Construímos a lista de
    # arquivos na ordem e o filter_complex correspondente.
    sfx_files = []  # (arquivo, trim, volume, delay_ms, fade_in, fade_out)

    for start, end in rain_segments(lines):
        dur = end - start
        sfx_files.append(
            (SFX_DIR / "chuva.mp3", dur, LEVELS["chuva"], int(start * 1000), 0.5, 0.5)
        )

    for lid, names in SFX_EVENTS:
        delay_ms = int(lines[lid]["start"] * 1000)
        for name in names:
            sfx_files.append(
                (SFX_DIR / f"{name}.mp3", CLIP[name], LEVELS[name], delay_ms, 0, 0)
            )

    # Monta inputs e chains. Input 0 = master (já passado pelo chamador).
    for i, (path, trim, vol, delay_ms, fade_in, fade_out) in enumerate(sfx_files, start=1):
        lbl = f"s{i}"
        chain = (
            f"[{i}:a]aresample=48000,pan=mono|c0=0.5*c0+0.5*c1,"
            f"atrim=0:{trim:.3f}"
        )
        if fade_in:
            chain += f",afade=t=in:st=0:d={fade_in}"
        if fade_out:
            chain += f",afade=t=out:st={max(0.1, trim - fade_out):.3f}:d={fade_out}"
        chain += f",volume={vol},adelay={delay_ms}|{delay_ms}[{lbl}]"
        chains.append(chain)
        labels.append(f"[{lbl}]")

    mix = "".join(labels)
    chains.append(
        f"{mix}amix=inputs={len(labels)}:duration=first:normalize=0,"
        f"loudnorm=I=-15:TP=-1.5:LRA=9[out]"
    )
    return sfx_files, ";".join(chains)


def main():
    master_in = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "public" / "piloto" / "master.wav"
    master_out = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "public" / "piloto" / "master-sfx.wav"
    lines, total_sec = line_times()
    sfx_files, filt = build_filter(total_sec, lines)

    cmd = ["ffmpeg", "-y", "-i", str(master_in)]
    for path, *_ in sfx_files:
        cmd += ["-i", str(path)]
    cmd += [
        "-filter_complex", filt,
        "-map", "[out]",
        "-ar", "48000", "-ac", "1",
        str(master_out),
    ]
    print(f"mixando {len(sfx_files)} SFX sobre {master_in.name} ({total_sec:.1f}s)...")
    subprocess.run(cmd, check=True, capture_output=True, text=True)
    print(f"OK: {master_out} ({master_out.stat().st_size/1e6:.1f} MB)")


if __name__ == "__main__":
    main()
