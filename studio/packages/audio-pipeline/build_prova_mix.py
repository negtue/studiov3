# -*- coding: utf-8 -*-
"""Gera a trilha completa da Cena-Prova (Fase 2):
3 falas (Guto -> Mãe -> Guto) + WordBoundary + visemas Rhubarb + pad ambiente (-28 LUFS) + sino sutil.
"""
import asyncio
import json
import subprocess
from pathlib import Path

from build_audio import find_rhubarb, run_rhubarb, synth_with_boundaries

ROOT_DIR = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT_DIR / "public" / "prova"

LINES = [
    {
        "id": "01",
        "speaker": "guto",
        "voice": "pt-BR-ThalitaMultilingualNeural",
        "text": "Nesta casa, toda promessa cumprida faz a estrela brilhar.",
    },
    {
        "id": "02",
        "speaker": "mae",
        "voice": "pt-BR-FranciscaNeural",
        "text": "Mas cuidado, Guto: promessa quebrada apaga a luz na hora.",
    },
    {
        "id": "03",
        "speaker": "guto",
        "voice": "pt-BR-ThalitaMultilingualNeural",
        "text": "Eu aprendi do jeito difícil, mas hoje ela brilha de novo.",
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


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    rhubarb_exe = find_rhubarb()

    words_all: list[dict] = []
    visemes_all: list[dict] = []
    segments: list[dict] = []
    wav_paths: list[Path] = []
    cursor = 0.0

    for item in LINES:
        mp3_path = OUT_DIR / f"seg_{item['id']}.mp3"
        wav_path = OUT_DIR / f"seg_{item['id']}.wav"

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

    # Concatena as 3 falas em voice_raw.wav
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

    # Sintetiza pad ambiente suave (-28 LUFS) + sino mínimo quando a estrela reacende no segmento 3
    bell_ms = int((segments[2]["start"] + 1.0) * 1000)
    master_wav = OUT_DIR / "master.wav"
    filter_complex = (
        f"sine=frequency=220:sample_rate=48000:duration={cursor:.3f},"
        f"lowpass=f=480,volume=-28dB[pad];"
        f"sine=frequency=880:sample_rate=48000:duration=0.45,"
        f"afade=t=out:st=0.05:d=0.40,volume=-16dB,adelay={bell_ms}|{bell_ms}[bell];"
        f"[0:a][pad][bell]amix=inputs=3:duration=first:normalize=0,"
        f"loudnorm=I=-15:TP=-1.5:LRA=9[out]"
    )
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

    # Limpeza dos intermediários temporários
    for p in wav_paths + [concat_txt, voice_raw]:
        if p.exists():
            p.unlink()

    manifest = {
        "audio": {
            "text": " ".join(x["text"] for x in LINES),
            "voice": "mixed(pt-BR-Thalita + pt-BR-Francisca)",
            "audioFile": "master.wav",
            "durationSec": round(cursor, 4),
            "sampleRate": 48000,
            "channels": 1,
            "words": words_all,
            "visemes": visemes_all,
        },
        "segments": segments,
    }
    (OUT_DIR / "prova-manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(
        f"OK prova: master.wav ({cursor:.3f}s) | segments={len(segments)} | "
        f"words={len(words_all)} | visemes={len(visemes_all)}"
    )


if __name__ == "__main__":
    main()
