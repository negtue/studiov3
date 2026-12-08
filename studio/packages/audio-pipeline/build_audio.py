# -*- coding: utf-8 -*-
"""Pipeline de áudio Studio v4: edge-tts (WordBoundary) + FFmpeg loudnorm + Rhubarb Lip Sync."""
import argparse
import asyncio
import json
import os
import subprocess
import sys
from pathlib import Path

import edge_tts

DEFAULT_VOICE = "pt-BR-ThalitaMultilingualNeural"
ROOT_DIR = Path(__file__).resolve().parents[2]
RHUBARB_EXE = ROOT_DIR / "tools" / "rhubarb" / "rhubarb.exe"


def find_rhubarb() -> Path:
    if RHUBARB_EXE.exists():
        return RHUBARB_EXE
    found = list((ROOT_DIR / "tools" / "rhubarb").rglob("rhubarb.exe"))
    if found:
        return found[0]
    raise FileNotFoundError(
        f"rhubarb.exe não encontrado em {ROOT_DIR / 'tools' / 'rhubarb'}"
    )


async def synth_with_boundaries(text: str, voice: str, mp3_path: Path) -> list[dict]:
    communicate = edge_tts.Communicate(text, voice, boundary="WordBoundary")
    words: list[dict] = []
    with open(mp3_path, "wb") as audio_file:
        async for chunk in communicate.stream():
            ctype = chunk.get("type")
            if ctype == "audio":
                audio_file.write(chunk["data"])
            elif ctype == "WordBoundary":
                start_sec = chunk["offset"] / 10_000_000
                dur_sec = chunk["duration"] / 10_000_000
                words.append(
                    {
                        "text": chunk["text"],
                        "start": round(start_sec, 4),
                        "end": round(start_sec + dur_sec, 4),
                    }
                )
    return words


def normalize_to_wav(mp3_path: Path, wav_path: Path) -> float:
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        str(mp3_path),
        "-af",
        "loudnorm=I=-15:TP=-1.5:LRA=9",
        "-ar",
        "48000",
        "-ac",
        "1",
        str(wav_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg falhou: {res.stderr[-1500:]}")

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


def run_rhubarb(rhubarb_exe: Path, wav_path: Path) -> list[dict]:
    cmd = [
        str(rhubarb_exe),
        "-f",
        "json",
        "-r",
        "phonetic",
        str(wav_path),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Rhubarb falhou: {res.stderr[-1500:]}")
    data = json.loads(res.stdout)
    return [
        {
            "start": round(float(c["start"]), 4),
            "end": round(float(c["end"]), 4),
            "value": c["value"],
        }
        for c in data.get("mouthCues", [])
    ]


def main() -> None:
    parser = argparse.ArgumentParser(description="Gera áudio WAV normalizado + WordBoundary + visemas Rhubarb.")
    parser.add_argument("--text", required=True, help="Texto da fala.")
    parser.add_argument("--voice", default=DEFAULT_VOICE, help="Voz edge-tts pt-BR.")
    parser.add_argument("--out-dir", required=True, help="Diretório de saída.")
    parser.add_argument("--audio-name", default="master.wav", help="Nome do arquivo WAV.")
    args = parser.parse_args()

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    mp3_path = out_dir / "raw.mp3"
    wav_path = out_dir / args.audio_name
    manifest_path = out_dir / "audio-manifest.json"

    rhubarb_exe = find_rhubarb()
    words = asyncio.run(synth_with_boundaries(args.text, args.voice, mp3_path))
    duration_sec = normalize_to_wav(mp3_path, wav_path)
    visemes = run_rhubarb(rhubarb_exe, wav_path)
    if mp3_path.exists():
        mp3_path.unlink()

    manifest = {
        "text": args.text,
        "voice": args.voice,
        "audioFile": args.audio_name,
        "durationSec": round(duration_sec, 4),
        "sampleRate": 48000,
        "channels": 1,
        "words": words,
        "visemes": visemes,
    }
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(
        f"OK: {wav_path.name} ({duration_sec:.3f}s) | "
        f"words={len(words)} | visemes={len(visemes)}"
    )


if __name__ == "__main__":
    main()
