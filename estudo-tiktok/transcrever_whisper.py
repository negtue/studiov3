"""Transcreve com Whisper os vídeos que têm áudio."""
import json
import os
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

refs = sys.argv[1]
out = sys.argv[2]
os.makedirs(out, exist_ok=True)
model = WhisperModel("small", device="cpu", compute_type="int8")


def audio_16k(path):
    raw = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", path, "-vn", "-ac", "1", "-ar", "16000",
                          "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


for f in sorted(os.listdir(refs)):
    if not f.lower().endswith(".mp4"):
        continue
    p = os.path.join(refs, f)
    tem = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=codec_name",
                          "-of", "csv=p=0", p], capture_output=True, text=True).stdout.strip()
    if not tem:
        continue
    dest = os.path.join(out, os.path.splitext(f)[0] + ".json")
    if os.path.exists(dest):
        continue
    seg, _ = model.transcribe(audio_16k(p), vad_filter=True, language="pt")
    dados = [[round(s.start, 2), round(s.end, 2), s.text.strip()] for s in seg]
    json.dump(dados, open(dest, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{f}: {len(dados)} trechos", flush=True)
