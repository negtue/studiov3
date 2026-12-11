# -*- coding: utf-8 -*-
"""ÁUDIO REAL (Piper, local) + SFX SINTETIZADOS para 'A semente plantada à noite'.

Narração: Piper pt_BR-faber-medium (local, grátis) — uma voz só, pt-BR.
Tempos das palavras: medidos por linha (duração real do WAV do Piper) e
distribuídos entre as palavras proporcionalmente ao tamanho — estimativa,
como o placeholder, mas sobre áudio REAL (não silêncio).
Visemas: primeira vogal da palavra (mesmo mapa do make_placeholder_audio.py).
SFX: sons NOVOS desta história (pá, pássaros, água, pop) — NADA da tabela
do piloto (chuva/trovão/porta/estrela/whoosh). São SINTETIZADOS (numpy) —
placeholders audíveis no lugar certo; os arquivos reais (Pixabay) ficam
para o passo de mix no Windows, como os 5 sons reais do piloto.
Saídas: public/semente-da-saudade/master.wav (48kHz mono) + audio-manifest.json
Uso: python3 packages/episode-builder/build_semente_audio.py

CORREÇÃO DE RITMO (2026-12-10, diagnóstico #1 — voz, parte corrigível em código):
o Piper sai com pausa de metrônomo (~0,15s de GAP + ~0,25s de silêncio
interno em cada ponta de linha = ~0,65s idêntico entre TODAS as falas) e
silêncio digital entre as linhas. A voz humana de verdade (Voice Studio,
item 7) NÃO é este script — mas duas coisas são corrigíveis em código e
estão implementadas aqui, SEM tocar em duração total nem nos onsets das
linhas (restrição dura: 23,46s; spans de audio-manifest.json congelados):
  (a) pausas IRREGULARES entre as linhas (alvo 0,35–0,50s audíveis, nunca
      idênticas, RNG com seed + programação dinâmica): a primeira tentativa
      — aparar só o silêncio FINAL — foi MEDIDA e é um no-op: a cauda é
      silêncio abaixo de -50 dBFS, então zerá-la não move o fim da fala e
      a pausa fica idêntica (0,638s antes e depois). O que muda a pausa
      dentro de slots fixos é adiantar a fala seguinte dentro do seu slot
      (aparar o silêncio INICIAL, shift <= início, nunca atrasa, fala nunca
      sai do slot). LIMITE MEDIDO: shifts não-decrescentes e limitados pelo
      silêncio inicial => encurtamento TOTAL <= 0,25s; o ótimo é 3/9 pausas
      em [0,25, 0,50]. O metrônomo não se resolve aqui — ver plan_shifts.
  (b) cama de AMBIENTE CONTÍNUA (quintal: vento suave + pássaros distantes
      + tom de sala, sintetizados com numpy como os SFX) mixada baixa sob
      o vídeo inteiro — nunca há silêncio digital.
NÃO há pitch shifting nem truque de formante: fingir voz humana com efeito
está explicitamente fora do escopo.

Modo congelado (padrão quando master.wav + audio-manifest.json já existem):
o áudio das linhas vem do master existente, fatiado pelos spans congelados
— re-sintetizar com o Piper NÃO é determinístico (durações variaram até
±93 ms entre builds) e deslocaria os onsets. Sem master existente, o
script sintetiza com o Piper e aplica o mesmo pipeline (pausas + cama).
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parent.parent.parent
FORM = ROOT / "packages" / "episode-builder" / "semente-da-saudade.form.json"
OUT_DIR = ROOT / "public" / "semente-da-saudade"
MODEL = Path.home() / "workspace" / "piper-voices" / "pt_BR-faber-medium.onnx"
SR = 48000
GAP = 0.15  # silêncio entre as falas (slot nominal; a pausa AUDÍVEL é retemporizada abaixo)

# --- correção de ritmo (a) + (b) ---
SEED = 20261210          # RNG com seed: build determinístico
GAP_TARGET_LO = 0.35     # pausa audível alvo mínima entre linhas (s)
GAP_TARGET_HI = 0.50     # pausa audível alvo máxima entre linhas (s)
EDGE_THRESH_DB = -50.0   # limiar p/ detectar fim/início de fala (janelas de 10 ms)
BED_RMS_DB = -42.0       # RMS da cama de ambiente (~27 dB abaixo da voz, RMS ~-15 dBFS)
FADE_MS = 5.0            # fade no ponto de aparo, p/ evitar clique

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


def run(cmd):
    subprocess.run(cmd, check=True, capture_output=True)


def piper_line(text, out_wav):
    p = subprocess.run(
        ["piper", "--model", str(MODEL), "--output_file", str(out_wav)],
        input=text.encode("utf-8"), capture_output=True)
    if p.returncode != 0:
        raise RuntimeError(f"piper falhou: {p.stderr.decode()[-300:]}")


def wav_seconds(path):
    sr, data = wavfile.read(str(path))
    return len(data) / sr, sr, data


def synth_pa(sr):
    """Pá cavando: batida grave curta + ruído de terra."""
    t = np.arange(int(0.28 * sr)) / sr
    thud = np.sin(2 * np.pi * 85 * t) * np.exp(-t * 22)
    rng = np.random.default_rng(7)
    noise = rng.standard_normal(len(t)) * np.exp(-t * 30) * 0.5
    return 0.9 * (thud + noise)


def synth_passaros(sr):
    """3 pios de manhã: senos com glide para cima."""
    out = np.zeros(int(1.4 * sr))
    for start, f0, f1 in [(0.05, 2600, 3400), (0.5, 3000, 3900), (0.95, 2400, 3200)]:
        n = int(0.16 * sr)
        t = np.arange(n) / sr
        phase = 2 * np.pi * (f0 * t + (f1 - f0) * t ** 2 / (2 * 0.16))
        env = np.sin(np.pi * t / 0.16) ** 2
        out[int(start * sr):int(start * sr) + n] += np.sin(phase) * env * 0.5
    return out


def synth_agua(sr):
    """Água do regador: ruído filtrado com inchaço de 1,5s."""
    rng = np.random.default_rng(11)
    n = int(1.5 * sr)
    noise = rng.standard_normal(n)
    k = np.ones(40) / 40
    smooth = np.convolve(noise, k, mode="same")
    env = np.minimum(np.arange(n) / (0.3 * sr), 1.0) * np.exp(-np.arange(n) / (1.2 * sr))
    return smooth * env * 0.8


def synth_pop(sr):
    """Pop da bola aparecendo: blip subindo."""
    n = int(0.18 * sr)
    t = np.arange(n) / sr
    phase = 2 * np.pi * (500 * t + 400 * t ** 2 / (2 * 0.18))
    return np.sin(phase) * np.exp(-t * 18) * 0.9


SFX = {"pa": synth_pa, "agua": synth_agua, "passaros": synth_passaros, "pop": synth_pop}


# ---------------------------------------------------------------------------
# Correção de ritmo: bordas de fala, pausas irregulares, cama de ambiente
# ---------------------------------------------------------------------------

def line_spans_from_manifest(manifest):
    """Spans congelados das linhas, derivados das palavras do manifesto.

    Palavras de uma mesma linha são contíguas; o salto > 0,1s entre o fim
    de uma palavra e o início da seguinte marca a troca de linha.
    """
    w = manifest["words"]
    bounds = [(w[0]["start"], w[0]["end"])]
    for a, b in zip(w, w[1:]):
        if b["start"] - a["end"] > 0.1:
            bounds[-1] = (bounds[-1][0], a["end"])
            bounds.append((b["start"], b["end"]))
    bounds[-1] = (bounds[-1][0], w[-1]["end"])
    return bounds


def _win_db(seg, win):
    n = len(seg) // win
    x = seg[:n * win].reshape(n, win)
    rms = np.sqrt(np.mean(x ** 2, axis=1))
    with np.errstate(divide="ignore"):
        return np.where(rms > 0, 20 * np.log10(np.maximum(rms, 1e-12)), -np.inf)


def speech_edges(seg, sr=SR, thresh_db=EDGE_THRESH_DB):
    """(início, fim) da fala audível dentro de um segmento, em segundos
    relativos ao segmento. Janelas de 10 ms acima do limiar."""
    win = int(0.01 * sr)
    db = _win_db(seg, win)
    above = np.where(db > thresh_db)[0]
    if len(above) == 0:
        return None, None
    return above[0] * 0.01, (above[-1] + 1) * 0.01


def plan_shifts(spans, master, rng_seed=SEED):
    """Quanto cada linha pode/devia adiantar DENTRO do seu slot fixo.

    MEDIDA QUE MOTIVA ISTO (não é opinião — é o que o master mostra):
    aparar só a cauda NÃO muda a pausa audível. A pausa audível é
    (fim-da-fala -> início-da-próxima-fala) = cauda_i + GAP + início_{i+1};
    a cauda é silêncio abaixo de -50 dBFS, então zerá-la não move o fim da
    fala — a pausa medida antes/depois do aparo é idêntica (0,638s etc.).
    Dentro de slots fixos, a ÚNICA operação que muda a pausa audível é
    adiantar a fala seguinte dentro do seu slot (aparar o silêncio INICIAL
    da linha): a fala nunca sai do slot (shift <= silêncio inicial) e nunca
    atrasa (shift >= 0, só adianta — na direção dos tempos de palavra do
    manifesto, que dizem que a primeira palavra começa no início do slot).
    Spans, onsets do manifesto, palavras, visemas e duração total NÃO mudam.

    LIMITE MEDIDO (programação dinâmica exata, passos de 5 ms): os shifts
    são não-decrescentes (nenhuma pausa pode alongar) e limitados pelo
    silêncio inicial de cada linha, então o encurtamento TOTAL das 9 pausas
    é no máximo shift_10 <= 0,25s — e zerar TODAS as pausas p/ 0,25–0,50s
    exigiria ~1,9s. O ótimo (maximizar nº de pausas em [0,25, 0,50]) é 3/9.
    O metrônomo NÃO se resolve dentro desta restrição; a resolução real é
    voz humana (Voice Studio, item 7) ou reconstruir os onsets.
    Retorna (shifts_por_linha, pausas_atingidas, pausas_atuais).
    """
    rng = np.random.default_rng(rng_seed)
    targets = rng.uniform(GAP_TARGET_LO, GAP_TARGET_HI, len(spans) - 1)
    edges = [speech_edges(master[int(s * SR):int(e * SR)]) for s, e in spans]
    leads = np.array([ed[0] for ed in edges])   # silêncio inicial por linha
    trails = np.array([(e - s) - ed[1] for (s, e), ed in zip(spans, edges)])
    gaps = np.array([trails[i] + GAP + leads[i + 1]
                     for i in range(len(spans) - 1)])
    step = 0.005
    opts = [np.arange(0.0, l + 1e-9, step) for l in leads]
    # DP: shift_1 = 0; shifts não-decrescentes; custo = 100 se a pausa fica
    # fora de [0,25, 0,50] + (pausa - alvo sorteado)^2 como desempate.
    prev = {0.0: (0, 0.0)}
    backs = []
    for i in range(len(spans) - 1):
        cur, bk = {}, {}
        for sn in opts[i + 1]:
            sn = round(float(sn), 4)
            best, arg = None, None
            for sc, (nout, cost) in prev.items():
                if sn < sc - 1e-9:
                    continue
                g = gaps[i] + sc - sn
                key = (nout + (0 if 0.25 <= g <= 0.50 else 1),
                       cost + (g - targets[i]) ** 2)
                if best is None or key < best:
                    best, arg = key, sc
            if best is not None:
                cur[sn] = best
                bk[sn] = arg
        prev, backs = cur, backs + [bk]
    s_next = min(prev, key=lambda k: prev[k])
    shifts = [0.0] * len(spans)
    shifts[-1] = s_next
    for i in range(len(spans) - 2, -1, -1):
        shifts[i] = backs[i][round(float(shifts[i + 1]), 4)]
    shifts = np.array(shifts)
    achieved = gaps + shifts[:-1] - shifts[1:]
    for i in range(len(spans) - 1):
        print(f"  gap {i+1}->{i+2}: atual {gaps[i]:.3f}s -> {achieved[i]:.3f}s "
              f"(alvo {targets[i]:.3f}s; linha {i+2} adianta {shifts[i+1]:.3f}s)")
    print(f"  pausas em [0,25, 0,50]: {int(((achieved >= 0.25) & (achieved <= 0.50)).sum())}/"
          f"{len(achieved)}; encurtamento total {float(np.sum(gaps - achieved)):.3f}s "
          f"(teto 0,25s — ver docstring)")
    return shifts, achieved, gaps


def shift_lines(master, spans, shifts):
    """Adianta cada linha dentro do seu slot fixo (soma os segmentos deslocados).

    Seguro: o trecho que invade o slot anterior é só silêncio inicial
    (shift <= silêncio inicial), e a cauda da linha anterior na região de
    sobreposição também é silêncio abaixo de -50 dBFS — a soma continua
    abaixo do limiar. Os SFX viajam junto com a sua linha (estão no master).
    """
    out = np.zeros_like(master)
    for (s, e), sh in zip(spans, shifts):
        seg = master[int(s * SR):int(e * SR)]
        a = int(s * SR) - int(round(sh * SR))
        b = a + len(seg)
        a0, b0 = max(a, 0), min(b, len(out))
        out[a0:b0] += seg[a0 - a:b0 - a]
    return out


def trim_trailing(master, spans):
    """Apara o silêncio final de cada linha (exceto a última) dentro do slot.

    Zera as amostras depois do fim da fala, com fade de 5 ms no ponto de
    corte. A fala em si não é tocada: o corte cai numa região abaixo de
    -50 dBFS. Sozinho, NÃO muda a pausa audível (ver plan_shifts) — é
    limpeza do slot, não retemporização."""
    out = master.copy()
    fade_n = int(FADE_MS / 1000 * SR)
    for i, (s, e) in enumerate(spans[:-1]):
        _ss, se = speech_edges(out[int(s * SR):int(e * SR)])
        if se is None:
            continue
        cut = int(s * SR) + int(se * SR)
        seg_end = int(e * SR)
        if cut >= seg_end:
            continue
        f0 = max(cut - fade_n, int(s * SR))
        if f0 < cut:
            out[f0:cut] *= np.linspace(1.0, 0.0, cut - f0)
        out[cut:seg_end] = 0.0
    return out


def synth_ambience(sr, duration, seed=SEED):
    """Cama contínua de quintal: vento suave + tom de sala + pássaros distantes.

    Tudo sintetizado com numpy (mesmo espírito dos SFX). Nível final
    normalizado para BED_RMS_DB; pico aparado (clip) p/ não empurrar o master
    para o clip (a voz já tem pico em -0,4 dBFS)."""
    rng = np.random.default_rng(seed)
    n = int(duration * sr)
    t = np.arange(n) / sr

    def lowpass(x, alpha):
        y = np.empty_like(x)
        acc = 0.0
        for i, v in enumerate(x):
            acc += alpha * (v - acc)
            y[i] = acc
        return y

    # vento: ruído branco -> passa-baixa duplo + LFO lento de amplitude
    wind = lowpass(lowpass(rng.standard_normal(n), 0.02), 0.02)
    wind /= np.sqrt(np.mean(wind ** 2))
    lfo = 0.85 + 0.12 * np.sin(2 * np.pi * 0.07 * t + 1.3) \
        + 0.03 * np.sin(2 * np.pi * 0.13 * t + 0.5)
    wind *= lfo

    # tom de sala: ruído bem grave e baixo — é o PISO da cama: alto o bastante
    # p/ o vento nunca deixar uma janela de 10 ms abaixo de -50 dBFS.
    room = lowpass(rng.standard_normal(n), 0.004)
    room /= np.sqrt(np.mean(room ** 2))

    bed = wind * 10 ** (-46 / 20) + room * 10 ** (-47 / 20)
    # piso de ruído branco bem baixo: garante que NENHUMA janela de 10 ms
    # caia abaixo de -50 dBFS (o vento + tom de sala sozinhos ainda deixavam
    # ~2% das janelas abaixo do limiar nos vales do LFO). -48 dBFS é 33 dB
    # abaixo da voz: inaudível como chiado, só tira o silêncio digital.
    bed = bed + rng.standard_normal(n) * 10 ** (-48 / 20)

    # pássaros distantes: 8 pios com glide, em instantes com seed, pico -44 dBFS
    for _ in range(8):
        start = rng.uniform(0.5, duration - 0.5)
        dur = rng.uniform(0.12, 0.20)
        f0 = rng.uniform(2600, 3200)
        f1 = f0 + rng.uniform(500, 900)
        m = int(dur * sr)
        tt = np.arange(m) / sr
        phase = 2 * np.pi * (f0 * tt + (f1 - f0) * tt ** 2 / (2 * dur))
        env = np.sin(np.pi * tt / dur) ** 2
        i0 = int(start * sr)
        i1 = min(n, i0 + m)
        bed[i0:i1] += np.sin(phase[:i1 - i0]) * env[:i1 - i0] * 10 ** (-44 / 20)

    # normaliza o conjunto p/ BED_RMS_DB; o pico é aparado (clip) em vez de
    # reescalar tudo — reescalar afundaria o RMS (foi o que aconteceu com
    # -49 dBFS na primeira versão). O clip só atinge picos do vento/pássaro,
    # inaudível a -40 dBFS, e nunca toca a voz (a cama é somada depois).
    bed /= np.sqrt(np.mean(bed ** 2))
    bed *= 10 ** (BED_RMS_DB / 20)
    bed = np.clip(bed, -0.03, 0.03)
    return bed


def apply_rhythm_fix(master, spans, total):
    """Pausas irregulares + cama de ambiente sobre um master já montado.

    Não muda duração total, spans nem onsets do manifesto: só adianta cada
    fala dentro do seu próprio slot (plan_shifts), apara caudas de silêncio
    e soma a cama. Retorna (master_corrigido, gaps_atingidos, bed)."""
    print("retemporizando pausas (adianto dentro dos slots fixos — ver plan_shifts):")
    shifts, targets, _gaps = plan_shifts(spans, master)
    fixed = shift_lines(master, spans, shifts)
    fixed = trim_trailing(fixed, spans)
    bed = synth_ambience(SR, total)
    print(f"cama de ambiente: RMS {20*np.log10(np.sqrt(np.mean(bed**2))):.1f} dBFS, "
          f"pico {20*np.log10(np.max(np.abs(bed))):.1f} dBFS")
    fixed = fixed + bed
    peak = np.max(np.abs(fixed))
    print(f"pico do master final: {20*np.log10(peak):.1f} dBFS")
    return fixed, targets, bed


def main():
    form = json.loads(FORM.read_text(encoding="utf-8"))
    lines = form["lines"]
    tmp = Path("/tmp/semente-audio")
    tmp.mkdir(exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    master_wav = OUT_DIR / "master.wav"
    manifest_path = OUT_DIR / "audio-manifest.json"
    words_out, visemes_out = [], []

    if master_wav.exists() and manifest_path.exists():
        # --- MODO CONGELADO: fatiar o master existente (onsets/duração exatos).
        # Re-sintetizar com o Piper NÃO é determinístico (durações variaram
        # até ±93 ms entre builds) e deslocaria os onsets — proibido.
        print("modo congelado: usando master.wav existente + spans de audio-manifest.json")
        sr, data = wavfile.read(str(master_wav))
        assert sr == SR, f"sample rate inesperado: {sr}"
        master = data.astype(np.float64) / 32768.0
        total = len(master) / SR
        old_manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        spans = line_spans_from_manifest(old_manifest)
        assert len(spans) == len(lines), f"{len(spans)} spans != {len(lines)} linhas"
        words_out = old_manifest["words"]
        visemes_out = old_manifest["visemes"]
        print(f"  {len(spans)} linhas, total {total:.2f}s (congelado)")
    else:
        # --- MODO FRESCO: sintetizar com o Piper (primeira build).
        print("modo fresco: sintetizando linhas com o Piper")
        line_durs, line_wavs = [], []
        for line in lines:
            wav = tmp / f"line{line['lineId']}.wav"
            piper_line(line["text"], wav)
            dur, sr, data = wav_seconds(wav)
            line_durs.append(dur)
            line_wavs.append((wav, sr, data))
            print(f"linha {line['lineId']}: {dur:.2f}s — {line['text'][:40]}")

        total = sum(line_durs) + GAP * (len(lines) - 1)
        master = np.zeros(int(total * SR))
        cursor = 0.0
        spans = []
        for line, dur in zip(lines, line_durs):
            spans.append((cursor, cursor + dur))
            words = line["text"].split()
            weights = [len(w.strip(".,—!?")) + 1 for w in words]
            wsum = sum(weights)
            t = cursor
            for w, wt in zip(words, weights):
                wdur = dur * wt / wsum
                words_out.append({"text": w, "start": round(t, 3), "end": round(t + wdur, 3)})
                visemes_out.append({"start": round(t, 3), "end": round(t + wdur, 3),
                                    "value": word_viseme(w)})
                t += wdur
            cursor += dur + GAP

        # SFX sintetizados nos momentos da tabela do formulário.
        sfx_events = [
            ("pa", spans[2][0] + 0.25),
            ("pa", spans[5][0] + 0.25),
            ("passaros", spans[6][0] + 0.10),
            ("agua", spans[7][0] + 0.30),
            ("pop", spans[8][1] - 0.25),
        ]
        sfx_mix = np.zeros(int(total * SR))
        for name, at in sfx_events:
            s = SFX[name](SR) * 0.5
            i0 = int(at * SR)
            i1 = min(len(sfx_mix), i0 + len(s))
            sfx_mix[i0:i1] += s[:i1 - i0]
            print(f"sfx {name} em {at:.2f}s")

        parts = []
        for i, (wav, _sr, _d) in enumerate(line_wavs):
            out48 = tmp / f"line{i+1}-48k.wav"
            run(["ffmpeg", "-y", "-v", "error", "-i", str(wav),
                 "-ar", "48000", "-ac", "1", str(out48)])
            _s, data = wavfile.read(str(out48))
            parts.append(data.astype(np.float64) / 32768.0)
        pos = 0
        for i, p in enumerate(parts):
            n = min(len(p), len(master) - pos)
            master[pos:pos + n] += p[:n]
            pos += len(p) + int(GAP * SR)
        master += sfx_mix
        master = np.clip(master, -0.95, 0.95)

    # --- correção de ritmo (vale p/ os dois modos) ---
    master, gap_targets, _bed = apply_rhythm_fix(master, spans, total)
    master = np.clip(master, -0.99, 0.99)
    wavfile.write(str(master_wav), SR, (master * 32767).astype(np.int16))

    manifest = {
        "text": " ".join(l["text"] for l in lines),
        "voice": "piper pt_BR-faber-medium (local, VM)",
        "audioFile": "master.wav",
        "durationSec": round(total, 2),
        "sampleRate": SR,
        "channels": 1,
        "words": words_out,
        "visemes": visemes_out,
        # correção de ritmo 2026-12-10 (diagnóstico #1, parte em código):
        "gapsSec": [round(float(g), 3) for g in gap_targets],  # pausas audíveis entre as linhas (seed 20261210)
        "ambience": "quintal sintetizado (vento + tom de sala + passaros distantes), "
                    f"RMS {BED_RMS_DB:.0f} dBFS, continuo sob o video inteiro",
    }
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"OK audio: {total:.2f}s, {len(words_out)} palavras -> {master_wav}")
    for i, (s, e) in enumerate(spans, 1):
        print(f"  linha {i}: {s:.2f}–{e:.2f}s")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
