"""Mede tudo que dá para medir nos vídeos de referência e monta folhas de frames para olhar.

  python analisar_referencias.py <pasta_estudo> [--idioma pt]

Lê os vídeos de <pasta>/refs/ (de baixar_referencias.py; vídeo sem metadados também serve) e grava em <pasta>/analise/:
  transcricoes/<id>.txt     transcrição limpa, em parágrafos de ~20 s com tempo; em Reels e TikTok, começa pela legenda do post
  folhas/<id>_*.jpg         folhas de contato com tempo impresso, em grade própria para vídeo vertical:
      gancho  primeiros 3 s a 4 qps, em tamanho maior (o que prende e o texto que aparece)
      movimento1, movimento2  1,5 s a 12 qps nas duas maiores entradas de elemento (aceleração, exagero, como algo chega)
      transicao  1,5 s a 12 qps numa troca de cena (corte seco, wipe, morph)
      inicio  primeiro minuto, um quadro a cada 2 s (ritmo das trocas); só em vídeo com mais de 2 min
      micro   primeiros 10 s a 3 qps (como os elementos entram e saem)
      geral   o vídeo todo em 30 quadros (layout, cores, recorrências)
      virada  a 1ª e a 2ª virada de capítulo a 3 qps (como um item termina e o próximo começa)
      final   último quarto do vídeo, até 24 s (como acaba: CTA? end screen? loop?)
  folhas/<id>_ritmo.png     mudança da imagem (em cima; laranja = troca de cena) e som (embaixo) ao longo do vídeo
  thumbs.jpg                as capas lado a lado
  metricas.json / metricas.md  por vídeo e por capítulo:
      plataforma, formato, duração, views, curtidas, comentários, som, nº de itens (capítulos), s e palavras por item,
      palavras/min, números falados/min, "você/you"/min, palavras por frase, cortes de cena e duração média/mediana de plano,
      pausas na voz ≥ 0,25 s, loudness integrado (LUFS) e piso de áudio (indica música contínua por baixo)
      e, para animação: trocas visuais/min (entradas de elemento sobre fundo fixo, que a contagem de cortes não vê), tempo parado,
      qps da animação (poses por segundo: 12 = desenhado de 2 em 2 quadros), tela sem mudança, área chapada (alto = vetor ou 2D),
      paleta e se o último quadro volta ao primeiro (loop)
Vídeo sem legenda é transcrito com Whisper, e o resultado fica em refs/<id>.whisper.json. --idioma evita erro de detecção em vídeo muito curto.
"""
import argparse, json, math, os, re, shutil, statistics as st, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

VIDEO = (".mp4", ".mov", ".m4v", ".webm", ".mkv")


def ffmpeg():
    if shutil.which("ffmpeg"):
        return shutil.which("ffmpeg")
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


FF = ffmpeg()
FONTE_TC = r"C\:/Windows/Fonts/arial.ttf"
import sys
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
TC = f"drawtext=fontfile={FONTE_TC}:text='%{{pts\\:hms}}':x=4:y=4:fontsize=14:fontcolor=yellow:box=1:boxcolor=black@0.6"


def run(args):
    return subprocess.run([FF, "-hide_banner", "-nostats", *args], capture_output=True, text=True,
                          encoding="utf-8", errors="replace").stderr


def medir(video):
    """Duração e tamanho reais: o Instagram não informa a duração, e arquivo solto não tem metadados."""
    s = run(["-i", video])
    d = re.search(r"Duration: (\d+):(\d+):(\d+\.\d+)", s)
    v = re.search(r"Video:.*?(\d{2,5})x(\d{2,5})", s)
    if not (d and v):
        return None
    w, h = int(v[1]), int(v[2])
    if re.search(r"rotation of -?(90|270)", s):
        w, h = h, w
    q = re.search(r"([\d.]+) fps", s)
    return int(d[1]) * 3600 + int(d[2]) * 60 + float(d[3]), w, h, "Audio:" in s, float(q[1]) if q else 30.0


def folha(video, saida, ini, dur, fps, tile, larg=320):
    filtro = f"setpts=PTS+{ini}/TB,fps={fps},scale={larg}:-2,{TC if os.path.exists(FONTE_TC) else 'null'},tile={tile}"
    subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-y", "-ss", str(ini), "-t", str(dur), "-i", video, "-vf", filtro,
                    "-frames:v", "1", saida])


def whisper(video, cache, idioma):
    """Instagram, TikTok e arquivo solto não têm legenda: transcreve o áudio, uma vez só."""
    if not os.path.exists(cache):
        from faster_whisper import WhisperModel
        seg, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(video, vad_filter=True, language=idioma)
        json.dump([[round(s.start, 2), s.text.strip()] for s in seg], open(cache, "w", encoding="utf-8"), ensure_ascii=False)
    return [tuple(x) for x in json.load(open(cache))]


def vtt_palavras(vtt):
    """Linhas únicas da legenda automática (que repete texto ao rolar), com o tempo de início."""
    out, cur, vistos = [], 0.0, set()
    for l in open(vtt, encoding="utf-8").read().split("\n"):
        m = re.match(r"(\d+):(\d+):(\d+\.\d+) -->", l)
        if m:
            cur = int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3]); continue
        if not l.strip() or "-->" in l or l.startswith(("WEBVTT", "Kind:", "Language:")):
            continue
        t = re.sub(r"<[^>]+>", "", l).strip()
        if t and t not in vistos:
            vistos.add(t); out.append((cur, t))
    return out


def metricas_texto(linhas, dur, caps):
    texto = " ".join(t for _, t in linhas)
    n_pal = len(texto.split())
    nums = re.findall(r"\b\d[\d,.]*%?|\b(?:one|two|three|four|five|ten|hundred|thousand|million|billion|um|dois|três|cem|mil|milhões|bilhões)\b",
                       texto, re.I)
    voce = re.findall(r"\b(you|your|you're|você|vocês|seu|sua)\b", texto, re.I)
    frases = [s for s in re.split(r"(?<=[.!?])\s+", texto) if s.strip()]
    por_cap = []
    for c in caps:
        w = sum(len(t.split()) for s, t in linhas if c["start_time"] <= s < c["end_time"])
        d = c["end_time"] - c["start_time"]
        por_cap.append(dict(titulo=c["title"], s=round(d, 1), palavras=w, ppm=round(w / d * 60) if d else 0))
    # legenda automática do YouTube não tem pontuação: palavras por frase só existe com frases de verdade
    return dict(palavras=n_pal, ppm=round(n_pal / dur * 60), numeros_min=round(len(nums) / dur * 60, 1),
                voce_min=round(len(voce) / dur * 60, 1), palavras_por_frase=round(n_pal / len(frases), 1) if len(frases) > 2 else None,
                capitulos=por_cap)


def cortes(video, dur):
    t = [float(x) for x in re.findall(r"pts_time:([0-9.]+)", run(["-i", video, "-an", "-vf", "select='gt(scene,0.25)',showinfo",
                                                                     "-f", "null", "-"]))]
    pts = [0] + t + [dur]
    planos = [b - a for a, b in zip(pts, pts[1:]) if b - a > 0.05]
    return dict(cortes=len(t), plano_medio_s=round(dur / (len(t) + 1), 2), plano_mediano_s=round(st.median(planos), 2) if planos else None)


def som_bruto(video):
    raw = subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-i", video, "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def audio(video, x):
    s = run(["-i", video, "-vn", "-af", "silencedetect=noise=-40dB:d=0.25", "-f", "null", "-"])
    pausas = [float(x) for x in re.findall(r"silence_duration: ([0-9.]+)", s)]
    lufs = re.findall(r"I:\s+(-?[\d.]+) LUFS", run(["-i", video, "-vn", "-af", "ebur128", "-f", "null", "-"]))
    n = 800
    db = sorted(20 * np.log10(np.sqrt(np.mean(x[i:i + n] ** 2)) + 1e-9) for i in range(0, len(x) - n, n))
    piso = round(float(db[int(len(db) * 0.05)]), 1) if db else None
    return dict(pausas_025=len(pausas), pausa_max_s=round(max(pausas), 2) if pausas else 0,
                lufs=float(lufs[-1]) if lufs else None, piso_db_p5=piso,
                musica_continua=bool(piso is not None and piso > -42))


def visual(video, dur, fps, vertical):
    """O que a contagem de cortes não vê em animação: lá o fundo fica parado e quem muda são os elementos."""
    w, h = (90, 160) if vertical else (160, 90)
    p = subprocess.Popen([FF, "-hide_banner", "-loglevel", "error", "-i", video, "-vf", f"scale={w}:{h}:flags=area,format=gray", "-fps_mode", "passthrough",
                          "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    prim = ant = None
    muda = []                                                     # fração dos pixels que mudou de um quadro para o seguinte
    while len(b := p.stdout.read(w * h)) == w * h:
        q = np.frombuffer(b, np.uint8).astype(np.int16)
        if ant is None:
            prim = q
        else:
            muda.append(float(np.mean(np.abs(q - ant) > 10)))
        ant = q
    p.wait()
    if len(muda) < 10:
        return {}, np.zeros(1), []
    muda = np.array(muda)
    # quadros repetidos entre dois quadros com movimento: animação de 2 em 2 repete 1, de 3 em 3 repete 2
    repete = np.diff(np.flatnonzero(muda >= 0.0005)) - 1
    repete = repete[repete <= 5]
    pose = int(np.bincount(repete).argmax()) + 1 if len(repete) >= 30 else None
    n = max(1, int(dur * 10))
    m = np.zeros(n)
    np.maximum.at(m, (np.arange(len(muda)) * n / len(muda)).astype(int), muda)   # o máximo de cada 0,1 s: não depende do fps
    lim = max(0.01, 2 * float(np.median(m)))
    pulsos = []
    for k in range(1, n - 1):
        if m[k] > lim and m[k] > m[k - 1] and m[k] >= m[k + 1]:
            if pulsos and k - pulsos[-1] < 3:
                pulsos[-1] = max(pulsos[-1], k, key=lambda i: m[i])
            else:
                pulsos.append(k)
    return dict(pulsos_min=round(len(pulsos) / dur * 60, 1), parado_pct=round(float(np.mean(m < 0.001)) * 100),
                qps_animacao=round(fps / pose, 1) if pose else None, loop=bool(np.mean(np.abs(ant - prim) > 10) < 0.1)), m, pulsos


def cores(video, dur, vertical):
    w, h = (180, 320) if vertical else (320, 180)
    raw = subprocess.run([FF, "-hide_banner", "-loglevel", "error", "-i", video, "-vf", f"fps={min(1, 60 / dur)},scale={w}:{h}:flags=area,format=rgb24",
                          "-f", "rawvideo", "-"], capture_output=True).stdout
    a = np.frombuffer(raw, np.uint8)
    a = a[:len(a) // (w * h * 3) * (w * h * 3)].reshape(-1, h, w, 3)
    if not len(a):
        return {}
    q = Image.fromarray(a.reshape(-1, w, 3)).quantize(24)
    pal, paleta = q.getpalette(), []
    for _, i in sorted(q.getcolors(), reverse=True):              # tons quase iguais do fundo não podem esconder as cores de destaque
        c = pal[i * 3:i * 3 + 3]
        if all(sum(abs(x - y) for x, y in zip(c, o)) > 60 for o in paleta):
            paleta.append(c)
    return dict(paleta=" ".join("#%02X%02X%02X" % tuple(c) for c in paleta[:6]), fundo_fixo_pct=round(float(np.mean(a.mean(axis=3).std(axis=0) < 8)) * 100),
                chapado_pct=round(float(np.mean(np.abs(np.diff(a.astype(np.int16), axis=2)).max(axis=3) < 3)) * 100))


def grafico(saida, m, x, dur):
    L, A, meio = 1600, 340, 200
    g = Image.new("RGB", (L, A), "white")
    d = ImageDraw.Draw(g)
    for k, v in enumerate(m):
        px = int(k / len(m) * L)
        d.line([(px, meio), (px, meio - int(v ** 0.5 * 180))], fill="#D97757" if v >= 0.5 else "#2E7DFF")
    if len(x) > L:
        for px, b in enumerate(np.array_split(x, L)):
            d.line([(px, meio + 10), (px, meio + 10 + int(min(1, float(np.abs(b).max())) * 100))], fill="#555555")
    passo = next((s for s in (1, 2, 5, 10, 30, 60, 120, 300) if dur / s <= 16), 600)
    for s in range(0, int(dur) + 1, passo):
        d.text((int(s / dur * L) + 2, A - 14), f"{s // 60:02d}:{s % 60:02d}", fill="black")
    g.save(saida)


def main(pasta, idioma=None):
    refs, out = os.path.join(pasta, "refs"), os.path.join(pasta, "analise")
    for d in ("transcricoes", "folhas"):
        os.makedirs(os.path.join(out, d), exist_ok=True)
    todas, thumbs = {}, []
    for x in sorted(f for f in os.listdir(refs) if f.lower().endswith(VIDEO)):
        vid, video = os.path.splitext(x)[0], os.path.join(refs, x)
        ij = os.path.join(refs, vid + ".info.json")
        info = json.load(open(ij)) if os.path.exists(ij) else {}
        medido = medir(video)
        if not medido:
            print(f"{vid}: arquivo sem vídeo legível, pulado")
            continue
        dur, larg, alt, tem_audio, fps = medido
        plat, vertical = info.get("extractor_key") or "arquivo", alt > larg
        vtts = sorted(f for f in os.listdir(refs) if f.startswith(vid + ".") and f.endswith(".vtt"))
        vtt = next((os.path.join(refs, f) for f in vtts if "-orig" in f), os.path.join(refs, vtts[0]) if vtts else None)
        caps = info.get("chapters") or []
        post = info.get("description") if plat != "Youtube" else None     # no Reels o título é "Video by fulano"; quem diz algo é a legenda
        som = " - ".join(s for s in (info.get("track"), info.get("artist")) if s)
        m = dict(titulo=post.split("\n")[0][:70] if post else info.get("title") or vid, canal=info.get("channel") or info.get("uploader"),
                 plataforma=plat, formato=f"{larg}x{alt} ({'vertical' if vertical else 'horizontal'})", duracao_s=round(dur, 1),
                 views=info.get("view_count"), curtidas=info.get("like_count"), comentarios=info.get("comment_count"), som=som or None,
                 inscritos=info.get("channel_follower_count"), itens=len(caps))
        linhas = vtt_palavras(vtt) if vtt else []
        m["texto_de"] = "legenda" if vtt else "whisper" if tem_audio else "sem áudio"
        m.update(metricas_texto(linhas, dur, caps))
        par, buf, ini = ([f"[legenda do post] {post}", ""] if post else []), [], None
        for s, t in linhas:
            ini = s if ini is None else ini
            buf.append(t)
            if s - ini >= 20:
                par.append(f"[{int(ini // 60):02d}:{int(ini % 60):02d}] " + " ".join(buf)); buf, ini = [], None
        if buf:
            par.append(f"[{int(ini // 60):02d}:{int(ini % 60):02d}] " + " ".join(buf))
        if par:
            open(os.path.join(out, "transcricoes", f"{vid}.txt"), "w", encoding="utf-8").write("\n".join(par))
        som = som_bruto(video) if tem_audio else np.zeros(0)
        mv, curva, pulsos = visual(video, dur, fps, vertical)
        m.update(cortes(video, dur)); m.update(audio(video, som)); m.update(mv); m.update(cores(video, dur, vertical))
        grafico(os.path.join(out, "folhas", f"{vid}_ritmo.png"), curva, som, dur)
        def f(nome, ini, s, q, cols, l):
            s = min(s, dur - ini)                                  # a grade tem o tamanho do trecho: vídeo curto não deixa células pretas
            folha(video, os.path.join(out, "folhas", f"{vid}_{nome}.jpg"), ini, s, q, f"{cols}x{math.ceil(round(s * q, 3) / cols)}", l)
        cols, peq = (10, 200) if vertical else (6, 320)
        f("gancho", 0, 3, 4, *((6, 270) if vertical else (4, 480)))
        if dur > 120:
            f("inicio", 0, 60, 0.5, cols, peq)
        f("micro", 0, 10, 3, cols, peq)
        f("geral", 0, dur, 30 / dur, cols, peq)
        for k, c in enumerate(caps[1:3], start=1):
            f(f"virada{k}", max(0, c["start_time"] - 4), 10, 3, cols, peq)
        ult = min(24, max(3, dur / 4))
        f("final", max(0, dur - ult), ult, min(3, 24 / ult), 8 if vertical else 6, peq)
        entradas, feitos = sorted((k for k in pulsos if curva[k] < 0.5), key=lambda k: -curva[k]), []
        for k in entradas:
            if all(abs(k - j) > 30 for j in feitos):              # momentos diferentes, a pelo menos 3 s um do outro
                feitos.append(k)
                f(f"movimento{len(feitos)}", max(0, k / 10 - 0.4), 1.5, 12, 9 if vertical else 6, peq)
            if len(feitos) == 2:
                break
        trocas = [k for k in pulsos if curva[k] >= 0.5]
        if trocas:
            f("transicao", max(0, trocas[len(trocas) // 2] / 10 - 0.6), 1.5, 12, 9 if vertical else 6, peq)
        tj = os.path.join(refs, f"{vid}.jpg")
        if os.path.exists(tj):
            thumbs.append(ImageOps.pad(Image.open(tj).convert("RGB"), (960, 540), color="white"))
        todas[vid] = m
        print(f"{vid}: {m.get('ppm')} ppm, {m.get('itens')} itens, plano médio {m.get('plano_medio_s')} s, LUFS {m.get('lufs')}")
    if thumbs:
        cols = 2
        g = Image.new("RGB", (960 * cols, 540 * ((len(thumbs) + 1) // cols)), "white")
        for i, t in enumerate(thumbs):
            g.paste(t, ((i % cols) * 960, (i // cols) * 540))
        g.save(os.path.join(out, "thumbs.jpg"), quality=88)
    json.dump(todas, open(os.path.join(out, "metricas.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    campos = [("titulo", "Título"), ("plataforma", "Plataforma"), ("formato", "Formato"), ("duracao_s", "Duração (s)"), ("views", "Views"),
              ("inscritos", "Seguidores"), ("curtidas", "Curtidas"), ("comentarios", "Comentários"), ("som", "Som"), ("itens", "Itens"), ("texto_de", "Texto de"),
              ("ppm", "Palavras/min"), ("numeros_min", "Números/min"), ("voce_min", "'você'/min"), ("palavras_por_frase", "Palavras/frase"),
              ("plano_medio_s", "Plano médio (s)"), ("plano_mediano_s", "Plano mediano (s)"), ("pulsos_min", "Trocas visuais/min"),
              ("parado_pct", "Tempo parado (%)"), ("qps_animacao", "Qps da animação"), ("fundo_fixo_pct", "Tela sem mudança (%)"),
              ("chapado_pct", "Área chapada (%)"), ("paleta", "Paleta"), ("loop", "Último quadro ≈ primeiro?"),
              ("pausas_025", "Pausas ≥0,25 s"),
              ("lufs", "LUFS"), ("musica_continua", "Música contínua?")]
    md = ["| | " + " | ".join(todas) + " |", "|---|" + "---|" * len(todas)]
    md += [f"| {rot} | " + " | ".join(str(todas[v].get(k, "")) for v in todas) + " |" for k, rot in campos]
    for v, m in todas.items():
        if m.get("capitulos"):
            md += ["", f"### {m['titulo']} — por item", "| item | s | palavras | ppm |", "|---|---|---|---|"]
            md += [f"| {c['titulo']} | {c['s']} | {c['palavras']} | {c['ppm']} |" for c in m["capitulos"]]
    open(os.path.join(out, "metricas.md"), "w", encoding="utf-8").write("\n".join(md) + "\n")
    print("análise em", out)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("pasta"); ap.add_argument("--idioma")
    a = ap.parse_args()
    main(os.path.expanduser(a.pasta), a.idioma)
