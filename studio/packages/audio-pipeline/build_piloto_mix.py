# -*- coding: utf-8 -*-
"""
Gera a trilha completa e o manifesto de cortes do Piloto v3 (Fase 3B):
"Nesta casa, toda promessa quebrada apaga a estrela"
- 34 batidas narrativas (Edge-TTS + WordBoundary + Rhubarb Lip Sync)
- Subdivisão dinâmica para 46-54 cortes cinematográficos (duração média ~2.7 s)
- Mix completo: voz + pad ambiente (-28 dB) + chuva + trovão + porta + whoosh + estrela
- Normalização EBU R128: -15 LUFS / True Peak <= -1.5 dBTP
"""
import asyncio
import json
import subprocess
from pathlib import Path

from build_audio import find_rhubarb, run_rhubarb, synth_with_boundaries

ROOT_DIR = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT_DIR / "public" / "piloto"

VOICE_GUTO = "pt-BR-ThalitaMultilingualNeural"
VOICE_FEM = "pt-BR-FranciscaNeural"

LINES = [
    {
        "id": 1,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Nesta casa, toda promessa quebrada apaga a estrela. É assim desde que eu me lembro.",
        "sceneId": "sala",
        "mood": "warm",
        "cast": ["guto"],
        "expr": "neutro",
        "star": "acesa",
        "prop": "close_estrela",
        "splitProp": "none",
        "splitZoom": [1.0, 1.15],
        "sfx": ["estrela"],
    },
    {
        "id": 2,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "A minha acende desde que eu tinha cinco anos.",
        "sceneId": "sala",
        "mood": "warm",
        "cast": ["guto"],
        "expr": "feliz",
        "star": "acesa",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.04, 1.24],
    },
    {
        "id": 3,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "A minha mãe diz que ela nasceu comigo, no mesmo dia.",
        "sceneId": "sala",
        "mood": "warm",
        "cast": ["guto", "mae"],
        "expr": "carinho",
        "star": "acesa",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.32, 1.48],
    },
    {
        "id": 4,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Quando o meu pai prometeu o bolo, ela brilhou a tarde inteira, sem piscar.",
        "sceneId": "cozinha",
        "mood": "warm",
        "cast": ["pai", "guto"],
        "expr": "feliz",
        "star": "acesa",
        "prop": "bolo",
        "splitProp": "bolo",
        "splitZoom": [1.0, 1.22],
        "sfx": ["whoosh"],
    },
    {
        "id": 5,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Quando a minha mãe prometeu que o bolo não ia queimar, a estrela apagou antes do primeiro pedaço.",
        "sceneId": "cozinha",
        "mood": "warm",
        "cast": ["mae", "guto"],
        "expr": "surpresa",
        "star": "apagada",
        "prop": "bolo_queimado",
        "splitProp": "bolo_queimado",
        "splitZoom": [1.02, 1.28],
    },
    {
        "id": 6,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Quando a minha mãe prometeu que a chuva passava, ela brilhou até a última gota.",
        "sceneId": "sala",
        "mood": "night",
        "cast": ["mae", "guto"],
        "expr": "carinho",
        "star": "acesa",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.04, 1.26],
        "rain": True,
    },
    {
        "id": 7,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Promessa é promessa. Era simples assim. Ninguém precisava explicar.",
        "sceneId": "sala",
        "mood": "warm",
        "cast": ["guto", "irma"],
        "expr": "feliz",
        "star": "acesa",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.0, 1.18],
    },
    {
        "id": 8,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Naquela noite, a minha irmã me pediu uma. Só uma.",
        "sceneId": "quarto",
        "mood": "night",
        "cast": ["guto", "irma"],
        "expr": "neutro",
        "star": "acesa",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.0, 1.24],
        "rain": True,
        "sfx": ["whoosh"],
    },
    {
        "id": 9,
        "speaker": "irma",
        "voice": VOICE_FEM,
        "text": "Guto, você fica comigo até eu dormir?",
        "sceneId": "quarto",
        "mood": "night",
        "cast": ["irma"],
        "expr": "medo",
        "star": "acesa",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.38, 1.54],
        "rain": True,
    },
    {
        "id": 10,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Ela me pediu baixinho, com medo do trovão, agarrada no meu braço.",
        "sceneId": "quarto",
        "mood": "night",
        "cast": ["guto", "irma"],
        "expr": "medo",
        "star": "acesa",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.28, 1.46],
        "rain": True,
        "sfx": ["trovao"],
    },
    {
        "id": 11,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Eu fiquei. E prometi. A estrela ficou acesa como nunca.",
        "sceneId": "quarto",
        "mood": "night",
        "cast": ["guto"],
        "expr": "carinho",
        "star": "gigante",
        "prop": "close_estrela",
        "splitProp": "close_estrela",
        "splitZoom": [1.25, 1.42],
        "sfx": ["estrela"],
    },
    {
        "id": 12,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "O trovão veio de novo. E com ele, o chamado dos meus amigos na rua.",
        "sceneId": "rua",
        "mood": "night",
        "cast": ["guto"],
        "expr": "tensao",
        "star": "acesa",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.0, 1.2],
        "rain": True,
        "sfx": ["trovao", "whoosh"],
    },
    {
        "id": 13,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Eu olhei para ela. Ela já estava quase dormindo, com a mão na minha.",
        "sceneId": "quarto",
        "mood": "night",
        "cast": ["guto", "irma"],
        "expr": "culpa",
        "star": "acesa",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.14, 1.34],
        "rain": True,
    },
    {
        "id": 14,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Eu tirei a minha mão. E saí.",
        "sceneId": "quarto",
        "mood": "tense",
        "cast": ["guto"],
        "expr": "culpa",
        "star": "tremendo",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.1, 1.26],
        "sfx": ["porta"],
    },
    {
        "id": 15,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "A estrela não apagou de uma vez. Ela piscou, como quem não queria acreditar.",
        "sceneId": "quarto",
        "mood": "tense",
        "cast": ["guto"],
        "expr": "medo",
        "star": "apagada",
        "prop": "close_estrela",
        "splitProp": "close_estrela",
        "splitZoom": [1.3, 1.48],
    },
    {
        "id": 16,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Quando eu voltei, ela estava acordada. E não olhou para mim.",
        "sceneId": "quarto",
        "mood": "tense",
        "cast": ["guto", "irma"],
        "expr": "triste",
        "star": "apagada",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.04, 1.22],
        "sfx": ["whoosh"],
    },
    {
        "id": 17,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Eu pedi desculpa. A estrela continuou apagada.",
        "sceneId": "quarto",
        "mood": "tense",
        "cast": ["guto"],
        "expr": "culpa",
        "star": "apagada",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.26, 1.44],
    },
    {
        "id": 18,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Eu trouxe o cobertor dela, o preferido. Nada.",
        "sceneId": "quarto",
        "mood": "tense",
        "cast": ["guto", "irma"],
        "expr": "triste",
        "star": "apagada",
        "prop": "cobertor",
        "splitProp": "cobertor",
        "splitZoom": [1.06, 1.24],
    },
    {
        "id": 19,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Eu desenhei um cartaz pedindo desculpa e colei na parede. Nada.",
        "sceneId": "quarto",
        "mood": "tense",
        "cast": ["guto"],
        "expr": "triste",
        "star": "apagada",
        "prop": "cartaz",
        "splitProp": "cartaz",
        "splitZoom": [1.05, 1.25],
    },
    {
        "id": 20,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Eu prometi que nunca mais. Ela ficou ainda mais cinza.",
        "sceneId": "quarto",
        "mood": "tense",
        "cast": ["guto"],
        "expr": "choro",
        "star": "apagada",
        "prop": "close_estrela",
        "splitProp": "close_estrela",
        "splitZoom": [1.28, 1.46],
    },
    {
        "id": 21,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Foi a vó Dalva quem explicou, sem pressa.",
        "sceneId": "sala",
        "mood": "night",
        "cast": ["vo_dalva", "guto"],
        "expr": "carinho",
        "star": "apagada",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.0, 1.18],
        "sfx": ["whoosh"],
    },
    {
        "id": 22,
        "speaker": "vo_dalva",
        "voice": VOICE_FEM,
        "text": "A estrela não guarda promessas, Guto. Ela guarda quem acredita em você.",
        "sceneId": "sala",
        "mood": "night",
        "cast": ["vo_dalva"],
        "expr": "carinho",
        "star": "apagada",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.34, 1.48],
    },
    {
        "id": 23,
        "speaker": "vo_dalva",
        "voice": VOICE_FEM,
        "text": "Quem acredita em você não vê a promessa. Vê você.",
        "sceneId": "sala",
        "mood": "night",
        "cast": ["vo_dalva", "guto"],
        "expr": "carinho",
        "star": "apagada",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.18, 1.38],
    },
    {
        "id": 24,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "A minha irmã não estava com raiva. Ela tinha parado de acreditar.",
        "sceneId": "quarto",
        "mood": "tense",
        "cast": ["irma"],
        "expr": "triste",
        "star": "apagada",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.34, 1.48],
    },
    {
        "id": 25,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Eu voltei para o quarto. Não prometi nada. Não sabia o que dizer.",
        "sceneId": "quarto",
        "mood": "night",
        "cast": ["guto", "irma"],
        "expr": "neutro",
        "star": "apagada",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.0, 1.16],
        "sfx": ["whoosh"],
    },
    {
        "id": 26,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Eu ia prometer de novo. Era o que eu sabia fazer. Mas lembrei.",
        "sceneId": "quarto",
        "mood": "night",
        "cast": ["guto"],
        "expr": "tensao",
        "star": "apagada",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.22, 1.36],
    },
    {
        "id": 27,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Eu só fiquei. Sentei na beira da cama e fiquei.",
        "sceneId": "quarto",
        "mood": "night",
        "cast": ["guto", "irma"],
        "expr": "carinho",
        "star": "apagada",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.08, 1.24],
    },
    {
        "id": 28,
        "speaker": "irma",
        "voice": VOICE_FEM,
        "text": "Guto? Você vai ficar?",
        "sceneId": "quarto",
        "mood": "night",
        "cast": ["irma"],
        "expr": "surpresa",
        "star": "apagada",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.4, 1.52],
    },
    {
        "id": 29,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Não prometo.",
        "sceneId": "quarto",
        "mood": "warm",
        "cast": ["guto"],
        "expr": "neutro",
        "star": "normal",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.34, 1.44],
    },
    {
        "id": 30,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Eu fico.",
        "sceneId": "quarto",
        "mood": "warm",
        "cast": ["guto"],
        "expr": "carinho",
        "star": "acesa",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.38, 1.5],
    },
    {
        "id": 31,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "A estrela acendeu de novo. Mais forte do que antes. Muito mais.",
        "sceneId": "quarto",
        "mood": "warm",
        "cast": ["guto"],
        "expr": "feliz",
        "star": "gigante",
        "prop": "close_estrela",
        "splitProp": "close_estrela",
        "splitZoom": [1.22, 1.44],
        "sfx": ["estrela"],
    },
    {
        "id": 32,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Porque promessa não é o que a gente diz.",
        "sceneId": "sala",
        "mood": "warm",
        "cast": ["guto"],
        "expr": "feliz",
        "star": "acesa",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.14, 1.28],
        "sfx": ["whoosh"],
    },
    {
        "id": 33,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "É o que o outro pode esperar da gente. Todos os dias.",
        "sceneId": "quarto",
        "mood": "warm",
        "cast": ["guto", "irma"],
        "expr": "feliz",
        "star": "acesa",
        "prop": "none",
        "splitProp": "none",
        "splitZoom": [1.0, 1.18],
    },
    {
        "id": 34,
        "speaker": "guto",
        "voice": VOICE_GUTO,
        "text": "Boa noite, Guto.",
        "sceneId": "sala",
        "mood": "warm",
        "cast": ["guto"],
        "expr": "carinho",
        "star": "acesa",
        "prop": "close_estrela",
        "splitProp": "close_estrela",
        "splitZoom": [1.0, 1.0],
        "sfx": ["estrela"],
    },
]


def to_wav(mp3_path: Path, wav_path: Path) -> float:
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(mp3_path), "-ar", "48000", "-ac", "1", str(wav_path)],
        capture_output=True,
        text=True,
        check=True,
    )
    probe = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=nw=1:nk=1",
            str(wav_path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(probe.stdout.strip())


def build_cuts(segments: list[dict]) -> list[dict]:
    """Subdivides longest lines so total cuts stay cleanly in 46..54 (~2.7 s avg)."""
    cut_counts = {s["id"]: 1 for s in segments}
    # Always split line 1 (opening star -> sala) and any line >= 4.35s first
    for s in segments:
        if s["id"] == 1 or s["durationSec"] >= 4.35:
            cut_counts[s["id"]] = 2

    # Ensure total falls between 46 and 54 (target 50 cuts)
    while sum(cut_counts.values()) < 50:
        candidates = [
            s for s in segments if cut_counts[s["id"]] == 1 and s["durationSec"] >= 2.6
        ]
        if not candidates:
            break
        longest = max(candidates, key=lambda x: x["durationSec"])
        cut_counts[longest["id"]] = 2
    while sum(cut_counts.values()) > 54:
        candidates = [
            s for s in segments if cut_counts[s["id"]] == 2 and s["id"] != 1
        ]
        if not candidates:
            break
        shortest = min(candidates, key=lambda x: x["durationSec"])
        cut_counts[shortest["id"]] = 1

    cuts: list[dict] = []
    cut_idx = 1
    for s in segments:
        line_meta = next(x for x in LINES if x["id"] == s["id"])
        n = cut_counts[s["id"]]
        if n == 1:
            cuts.append(
                {
                    "cutIndex": cut_idx,
                    "lineId": s["id"],
                    "speaker": s["speaker"],
                    "start": s["start"],
                    "end": s["end"],
                    "durationSec": s["durationSec"],
                    "sceneId": line_meta["sceneId"],
                    "mood": line_meta["mood"],
                    "cast": line_meta["cast"],
                    "expression": line_meta["expr"],
                    "starState": line_meta["star"],
                    "prop": line_meta["prop"],
                    "zoomStart": line_meta["splitZoom"][0],
                    "zoomEnd": line_meta["splitZoom"][1],
                    "rain": bool(line_meta.get("rain", False)),
                }
            )
            cut_idx += 1
        else:
            mid = round(s["start"] + s["durationSec"] * 0.52, 4)
            z0, z1 = line_meta["splitZoom"]
            z_mid = round((z0 + z1) * 0.5, 3)
            cuts.append(
                {
                    "cutIndex": cut_idx,
                    "lineId": s["id"],
                    "speaker": s["speaker"],
                    "start": s["start"],
                    "end": mid,
                    "durationSec": round(mid - s["start"], 4),
                    "sceneId": line_meta["sceneId"],
                    "mood": line_meta["mood"],
                    "cast": line_meta["cast"],
                    "expression": line_meta["expr"],
                    "starState": line_meta["star"],
                    "prop": line_meta["prop"],
                    "zoomStart": z0,
                    "zoomEnd": z_mid,
                    "rain": bool(line_meta.get("rain", False)),
                }
            )
            cut_idx += 1
            cuts.append(
                {
                    "cutIndex": cut_idx,
                    "lineId": s["id"],
                    "speaker": s["speaker"],
                    "start": mid,
                    "end": s["end"],
                    "durationSec": round(s["end"] - mid, 4),
                    "sceneId": line_meta["sceneId"],
                    "mood": line_meta["mood"],
                    "cast": line_meta["cast"] if len(line_meta["cast"]) == 1 else [line_meta["cast"][0]],
                    "expression": line_meta["expr"],
                    "starState": line_meta["star"],
                    "prop": line_meta["splitProp"],
                    "zoomStart": z_mid,
                    "zoomEnd": min(1.55, round(z1 + 0.08, 3)),
                    "rain": bool(line_meta.get("rain", False)),
                }
            )
            cut_idx += 1

    return cuts


def build_sfx_filter(segments: list[dict], total_sec: float) -> str:
    """Synthesizes ambient pad (-28 dB), rain bed, thunder, door, whoosh & star chimes."""
    chains = [
        # 1. Warm ambient pad (-28 dB)
        f"sine=frequency=220:sample_rate=48000:duration={total_sec:.3f},lowpass=f=420,volume=-28dB[pad]"
    ]
    labels = ["[0:a]", "[pad]"]
    idx = 0

    for seg in segments:
        line_meta = next(x for x in LINES if x["id"] == seg["id"])
        delay_ms = max(0, int(seg["start"] * 1000))
        dur = max(0.4, seg["durationSec"])

        if line_meta.get("rain"):
            lbl = f"rain{idx}"
            idx += 1
            chains.append(
                f"anoisesrc=color=pink:sample_rate=48000:duration={dur:.3f},"
                f"bandpass=f=1100:width_type=h:width=900,volume=-30dB,"
                f"afade=t=in:st=0:d=0.25,afade=t=out:st={max(0.1, dur-0.3):.3f}:d=0.25,"
                f"adelay={delay_ms}|{delay_ms}[{lbl}]"
            )
            labels.append(f"[{lbl}]")

        for sfx in line_meta.get("sfx", []):
            lbl = f"sfx{idx}"
            idx += 1
            if sfx == "estrela":
                chains.append(
                    f"sine=frequency=880:sample_rate=48000:duration=0.45,"
                    f"afade=t=out:st=0.04:d=0.40,volume=-18dB,adelay={delay_ms}|{delay_ms}[{lbl}]"
                )
            elif sfx == "trovao":
                chains.append(
                    f"anoisesrc=color=brown:sample_rate=48000:duration=1.1,"
                    f"lowpass=f=140,afade=t=in:st=0.05:d=0.15,afade=t=out:st=0.35:d=0.70,"
                    f"volume=-14dB,adelay={delay_ms}|{delay_ms}[{lbl}]"
                )
            elif sfx == "porta":
                chains.append(
                    f"sine=frequency=110:sample_rate=48000:duration=0.18,"
                    f"afade=t=out:st=0.02:d=0.15,volume=-15dB,adelay={delay_ms}|{delay_ms}[{lbl}]"
                )
            else:  # whoosh
                chains.append(
                    f"anoisesrc=color=pink:sample_rate=48000:duration=0.28,"
                    f"bandpass=f=700:width_type=h:width=500,"
                    f"afade=t=in:st=0:d=0.10,afade=t=out:st=0.12:d=0.15,"
                    f"volume=-22dB,adelay={delay_ms}|{delay_ms}[{lbl}]"
                )
            labels.append(f"[{lbl}]")

    mix_inputs = "".join(labels)
    chains.append(
        f"{mix_inputs}amix=inputs={len(labels)}:duration=first:normalize=0,"
        f"loudnorm=I=-15:TP=-1.5:LRA=9[out]"
    )
    return ";".join(chains)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    rhubarb_exe = find_rhubarb()

    words_all: list[dict] = []
    visemes_all: list[dict] = []
    segments: list[dict] = []
    wav_paths: list[Path] = []
    cursor = 0.0

    for item in LINES:
        lid = f"{item['id']:02d}"
        mp3_path = OUT_DIR / f"seg_{lid}.mp3"
        wav_path = OUT_DIR / f"seg_{lid}.wav"

        words = asyncio.run(synth_with_boundaries(item["text"], item["voice"], mp3_path))
        dur = to_wav(mp3_path, wav_path)
        visemes = run_rhubarb(rhubarb_exe, wav_path)
        if mp3_path.exists():
            mp3_path.unlink()

        for w in words:
            words_all.append(
                {
                    "text": w["text"],
                    "start": round(cursor + w["start"], 4),
                    "end": round(cursor + w["end"], 4),
                }
            )
        for v in visemes:
            visemes_all.append(
                {
                    "start": round(cursor + v["start"], 4),
                    "end": round(cursor + v["end"], 4),
                    "value": v["value"],
                }
            )

        segments.append(
            {
                "id": item["id"],
                "speaker": item["speaker"],
                "start": round(cursor, 4),
                "end": round(cursor + dur, 4),
                "durationSec": round(dur, 4),
                "text": item["text"],
            }
        )
        wav_paths.append(wav_path)
        cursor += dur
        print(f"  [TTS+Rhubarb] {lid}/34 ({item['speaker']}) dur={dur:.2f}s cumul={cursor:.2f}s")

    # Concatena em voice_raw.wav
    concat_txt = OUT_DIR / "concat.txt"
    concat_txt.write_text(
        "\n".join(f"file '{p.as_posix()}'" for p in wav_paths), encoding="utf-8"
    )
    voice_raw = OUT_DIR / "voice_raw.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c", "copy", str(voice_raw)],
        capture_output=True,
        text=True,
        check=True,
    )

    master_wav = OUT_DIR / "master.wav"
    filter_complex = build_sfx_filter(segments, cursor)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(voice_raw),
            "-filter_complex",
            filter_complex,
            "-map",
            "[out]",
            "-ar",
            "48000",
            "-ac",
            "1",
            str(master_wav),
        ],
        capture_output=True,
        text=True,
        check=True,
    )

    for p in wav_paths + [concat_txt, voice_raw]:
        if p.exists():
            p.unlink()

    cuts = build_cuts(segments)
    avg_cut = cursor / max(1, len(cuts))
    manifest = {
        "audio": {
            "text": " ".join(x["text"] for x in LINES),
            "voice": "mixed(pt-BR-ThalitaMultilingual + pt-BR-Francisca)",
            "audioFile": "master.wav",
            "durationSec": round(cursor, 4),
            "sampleRate": 48000,
            "channels": 1,
            "words": words_all,
            "visemes": visemes_all,
        },
        "cuts": cuts,
        "stats": {
            "lines": len(segments),
            "cuts": len(cuts),
            "avgCutSec": round(avg_cut, 3),
        },
    }
    (OUT_DIR / "piloto-manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(
        f"OK piloto: master.wav ({cursor:.3f}s) | lines={len(segments)} | "
        f"cuts={len(cuts)} (avg={avg_cut:.2f}s) | words={len(words_all)} | visemes={len(visemes_all)}"
    )


if __name__ == "__main__":
    main()
