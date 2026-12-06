# -*- coding: utf-8 -*-
"""Cena-prova de 8 s: Guto entra, senta na beira da cama e fala com a irmã.

Valida o rig articulado (passada, plantio, sentar), o olhar com alvo, o
lip sync pelo áudio real do piloto (30.wav — "Eu fico.") e uma cena que
respira (chuva, lampião, cobertor da irmã).
"""
import json
import math
import os
import wave
import array

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
PILOTO = os.path.join(RAIZ, "piloto")
AUDIO = os.path.join(PILOTO, "build", "audio")

TOTAL = 8.0
FPS = 30
FALA_WAV = os.path.join(AUDIO, "30.wav")   # "Eu fico."
FALA_INI = 4.55                            # quando a fala entra na cena


def envelope(wav_path, ini, fps, total):
    """RMS por quadro (normalizado), alinhado ao tempo absoluto da cena."""
    with wave.open(wav_path, "rb") as w:
        n = w.getnframes()
        raw = w.readframes(n)
        sr = w.getframerate()
        canais = w.getnchannels()
        larg = w.getsampwidth()
    if larg == 2:
        amostras = array.array("h", raw)
    else:
        amostras = array.array("b", raw)
    if canais > 1:
        amostras = amostras[::canais]
    nq = int(round(total * fps))
    out = [0.0] * nq
    janela = max(1, int(sr / fps))
    i0 = int(ini * fps)
    for k in range(nq):
        ini_a = int((k - i0) * sr / fps)
        if ini_a < 0 or ini_a >= len(amostras):
            continue
        fim_a = min(len(amostras), ini_a + janela)
        seg = amostras[ini_a:fim_a]
        if not seg:
            continue
        soma = sum(v * v for v in seg)
        out[k] = math.sqrt(soma / len(seg))
    pico = max(out) or 1.0
    out = [min(1.0, (v / pico) ** 0.8) for v in out]
    # suaviza para a boca não tremer em um quadro
    suave = out[:]
    for k in range(1, nq - 1):
        suave[k] = round((out[k - 1] + 2 * out[k] + out[k + 1]) / 4, 4)
    return suave


FALA = envelope(FALA_WAV, FALA_INI, FPS, TOTAL)

# janela real da fala (primeiro/último quadro com som)
com_som = [k for k, v in enumerate(FALA) if v > 0.12]
if com_som:
    f0 = round(com_som[0] / FPS, 3)
    f1 = round((com_som[-1] + 1) / FPS, 3)
else:
    f0, f1 = FALA_INI, FALA_INI + 2.3
print("fala em", f0, "-", f1, "s")

CENA = {"tipo": "quarto2", "chuva": True, "irma": True}

GUTO = {
    "nome": "guto", "rig": "guto3q", "x": 1250, "base": 1800, "tam": 1008,
    "flip": False, "star": "acesa", "expr": "carinho", "olhar": "esq",
    "sombra": True,
    "traj": [
        {"t": 0.0, "x": 1250}, {"t": 2.4, "x": 740},
        {"t": 3.4, "x": 740}, {"t": 4.4, "x": 520}, {"t": 8.0, "x": 520},
    ],
    "atuacao": {
        "anda": [0.25, 2.4], "fase": 0.0,
        "poses": [
            {"t": 2.4, "p": "idle"}, {"t": 3.4, "p": "idle"},
            {"t": 4.4, "p": "senta"}, {"t": 8.0, "p": "senta"},
        ],
    },
}

SHOT = {
    "id": 1, "ini": 0.0, "dur": TOTAL, "beat": "prova",
    "fala": "Eu fico.", "cap": "", "cena": CENA, "chars": [GUTO],
    "enq": {"k": [1.10, 1.26], "f": [[540, 1480], [560, 1400]]},
    "trans": "fade", "emocao": "culpa", "boca": "guto",
    "flash": [], "nota": "cena-prova 8s",
    "acao": None, "falaKey": True, "falaJanela": [f0, f1],
}

SHOTS = [SHOT]
LEGENDAS = [
    {"ini": 0.0, "fim": f0, "txt": ""},
    {"ini": f0, "fim": f1, "txt": "Eu fico."},
    {"ini": f1, "fim": TOTAL, "txt": ""},
]

with open(os.path.join(AQUI, "dados_prova.js"), "w", encoding="utf-8") as f:
    f.write("window.SHOTS = " + json.dumps(SHOTS, ensure_ascii=False) + ";\n")
    f.write("window.LEGENDAS = " + json.dumps(LEGENDAS, ensure_ascii=False) + ";\n")
    f.write("window.FALA = " + json.dumps(FALA) + ";\n")
    f.write("window.TOTAL = " + f"{TOTAL:.3f}" + ";\n")
print("ok prova |", TOTAL, "s |", len(FALA), "quadros de fala")
