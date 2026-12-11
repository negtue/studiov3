# -*- coding: utf-8 -*-
"""ÁUDIO PLACEHOLDER — SÓ PARA TESTE VISUAL NA VM. NÃO É O ÁUDIO DO EPISÓDIO.

O áudio real de um episódio é gerado NO WINDOWS com
packages/audio-pipeline/build_audio.py (edge-tts + rhubarb.exe): voz de
verdade, WordBoundary reais e visemas do Rhubarb. Nesta VM o edge-tts não
alcança os servidores da Microsoft, então este script cria um WAV
SILENCIOSO com os tempos das palavras ESTIMADOS (palavras ÷ 2,5/s) e
visemas APROXIMADOS (primeira vogal da palavra) — só para o render de
teste mostrar legendas, bocas se mexendo e os cortes no lugar certo.

NUNCA enviar este master.wav como se fosse a narração, e nunca usá-lo
para medir loudness ou lip-sync. O manifesto final gerado com ele é um
manifesto DE TESTE: o Antigravity refaz o passo finalize com o
audio-manifest.json real (ver docs/ITEM6-FERRAMENTA-EPISODIO.md).

Uso:
    python packages/episode-builder/make_placeholder_audio.py \
        public/carta-esquecida/carta-esquecida-base-manifest.json \
        --out-dir public/carta-esquecida
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

VOWEL_VISEME = {"a": "A", "á": "A", "à": "A", "ã": "A",
                "e": "E", "é": "E", "ê": "E",
                "i": "C", "í": "C",
                "o": "D", "ó": "D", "ô": "D", "õ": "D",
                "u": "B", "ú": "B"}


def word_viseme(word):
    for ch in word.lower():
        if ch in VOWEL_VISEME:
            return VOWEL_VISEME[ch]
    return "X"


def build(base):
    words = []
    visemes = []
    for line in base["lines"]:
        start = line["estimatedStartSec"]
        dur = line["estimatedDurationSec"]
        tokens = line["text"].split()
        step = dur / len(tokens)
        for i, tok in enumerate(tokens):
            w_start = round(start + i * step, 4)
            w_end = round(start + (i + 1) * step - 0.03, 4)
            words.append({"text": tok, "start": w_start, "end": max(w_end, w_start + 0.05)})
            visemes.append({"start": w_start, "end": w_end,
                            "value": word_viseme(tok.strip(".,!?…"))})
    duration = round(base["lines"][-1]["estimatedEndSec"] + 0.3, 4)
    return {
        "text": " ".join(line["text"] for line in base["lines"]),
        "voice": "placeholder (sem voz — teste visual na VM)",
        "audioFile": "master.wav",
        "durationSec": duration,
        "sampleRate": 48000,
        "channels": 1,
        "words": words,
        "visemes": visemes,
    }, duration


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base")
    parser.add_argument("--out-dir", required=True)
    args = parser.parse_args()
    base = json.loads(Path(args.base).read_text(encoding="utf-8"))
    manifest, duration = build(base)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    wav_path = out_dir / "master.wav"
    res = subprocess.run(
        ["ffmpeg", "-y", "-f", "lavfi", "-i",
         f"anullsrc=r=48000:cl=mono", "-t", str(duration),
         "-ac", "1", str(wav_path)],
        capture_output=True, text=True)
    if res.returncode != 0:
        print(f"ERRO: ffmpeg falhou: {res.stderr[-800:]}", file=sys.stderr)
        return 1
    (out_dir / "audio-manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"OK placeholder: {wav_path.name} ({duration}s, silencioso) | "
          f"words={len(manifest['words'])} | visemes={len(manifest['visemes'])}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
