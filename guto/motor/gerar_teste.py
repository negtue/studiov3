# -*- coding: utf-8 -*-
"""Gera dados_teste.js: 22 planos visuais sobre o áudio contínuo das falas 1-6.

O áudio não muda: as falas do piloto (build/audio/01..06.wav) somam ~28,9 s.
O que muda é a gramática visual: cada plano tem um tipo (wide, médio, close,
insert, dois-shot), um elenco escalado para aquele tipo e um foco de câmera.
As legendas ficam presas ao áudio, não ao corte visual.
"""
import json
import os
import re

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
PILOTO = os.path.join(RAIZ, "piloto")

FALAS = [1, 2, 3, 4, 5, 6]
durs = {d["id"]: d["dur"] for d in json.load(open(os.path.join(PILOTO, "build", "shots.json"), encoding="utf-8"))}
TOTAL = round(sum(durs[i] for i in FALAS), 3)


# ---------------------------------------------------------------- elenco
# Corpo inteiro no recorte 190..940 (750 un). Os pés caem na base; a cabeça
# fica a ~73% da base e a estrela a ~47%. Cada tipo de plano usa uma escala
# de corpo coerente com esse recorte.
def face(c):
    return c["base"] - 0.727 * c["tam"]


def peito(c):
    return c["base"] - 0.472 * c["tam"]


def ator(nome, x, base, tam, star=None, flip=False, expr=None, rig=None):
    return {"nome": nome, "x": x, "base": base, "tam": tam, "flip": flip,
            "star": star, "expr": expr, "rig": rig}


def wide(nome, x, star=None, flip=False, expr=None):
    return ator(nome, x, 1790, 1008, star, flip, expr)


def wide3q(nome, x, star=None, flip=False, expr=None):
    return ator(nome, x, 1790, 1008, star, flip, expr, rig="guto3q")


def dois(nome, x, star=None, flip=False, expr=None):
    return ator(nome, x, 1810, 1107, star, flip, expr)


def dois_guto(nome, x, star=None, flip=False, expr=None):
    # criança no mesmo quadro dos adultos: ~81% da altura deles
    return ator(nome, x, 1810, 900, star, flip, expr)


def wide_guto(nome, x, star=None, flip=False, expr=None):
    return ator(nome, x, 1790, 820, star, flip, expr)


def medio(nome, x, star=None, flip=False, expr=None):
    return ator(nome, x, 1960, 1574, star, flip, expr)


def close(nome, x, star=None, flip=False, expr=None):
    return ator(nome, x, 2010, 1820, star, flip, expr)


ESTRELA = lambda estado: {"tipo": "estrela", "estado": estado}

SALA_DIA = {"tipo": "sala", "hora": "dia"}
SALA_NOITE_CHUVA = {"tipo": "sala", "hora": "noite", "chuva": True}
COZINHA = {"tipo": "cozinha", "hora": "dia"}
COZINHA_FUMACA = {"tipo": "cozinha", "hora": "dia", "fumaca": True}

GUTO_C = close("guto", 540, "acesa", expr="carinho")
GUTO_C_APAG = close("guto", 540, "apagada", expr="culpa")
GUTO_M = medio("guto", 540, "acesa", expr="carinho")
GUTO_M_APAG = medio("guto", 540, "apagada", expr="culpa")


def plano(dur, cena, chars, k, foco, emocao="serio", boca=None, trans="corte",
          flash=None, nota="", acao=None, tremor=0, tremor_dur=1.1):
    return {
        "dur": dur, "cena": cena, "chars": chars,
        "enq": {"k": [k[0], k[1]], "f": [[foco[0], foco[1]], [foco[2], foco[3]]]},
        "emocao": emocao, "boca": boca, "trans": trans,
        "flash": flash or [], "nota": nota, "acao": acao,
        "tremor": tremor, "tremorDur": tremor_dur,
    }


F = lambda c: face(c)  # atalho


def foco_estrela(c, k, alvo=1420):
    """Y de foco que deixa a estrela do peito em `alvo` na tela.

    A tela mapeia y -> 900 + (y - foco) * k; a estrela fica a 47,2% da base.
    Alvo 1420 mantém o objeto-assinatura acima da legenda (1560) e da UI.
    """
    est = c["base"] - 0.472 * c["tam"]
    return est - (alvo - 900) / k

PLANOS = [
    # 0-6 s: a regra (hook dinâmico: muda de lugar nos primeiros 4s)
    plano(1.1, ESTRELA("acesa"), [], (1.15, 1.48), (540, 900, 540, 860),
          trans="fade", nota="insert estrela — abre rápido"),
    plano(1.4, SALA_DIA, [wide3q("guto", 540, "acesa", expr="feliz")],
          (1.0, 1.045), (540, 1000, 540, 980), emocao="feliz", boca="guto",
          acao="aponta", trans="corte", nota="wide sala — Guto apresenta"),
    plano(1.1, ESTRELA("apagada"), [], (1.90, 2.20), (540, 900, 540, 890),
          trans="corte", nota="detalhe: estrela apaga"),
    plano(1.2, SALA_DIA, [GUTO_M], (1.40, 1.47),
          (540, foco_estrela(GUTO_M, 1.4), 540, foco_estrela(GUTO_M, 1.4) - 8),
          emocao="culpa", boca="guto", acao="olha-peito",
          trans="corte", nota="médio Guto — olha pro peito"),
    plano(1.218, SALA_DIA, [wide3q("guto", 540, "acesa", expr="carinho")],
          (1.02, 1.045), (540, 990, 540, 970), emocao="carinho", boca="guto",
          acao="abre", trans="corte", nota="wide sala — abre os braços"),

    # 6-9,3 s: a estrela do Guto
    plano(1.4, SALA_DIA, [GUTO_M], (1.40, 1.47),
          (540, foco_estrela(GUTO_M, 1.4), 540, foco_estrela(GUTO_M, 1.4) - 6),
          emocao="carinho", boca="guto", nota="médio Guto"),
    plano(1.1, SALA_DIA, [GUTO_M], (1.53, 1.58),
          (540, foco_estrela(GUTO_M, 1.53), 540, foco_estrela(GUTO_M, 1.53)),
          emocao="carinho", trans="corte", nota="peito + estrela acesa"),
    plano(0.8, SALA_DIA, [GUTO_C], (1.47, 1.52),
          (540, foco_estrela(GUTO_C, 1.5), 540, foco_estrela(GUTO_C, 1.5)),
          emocao="feliz", boca="guto", nota="close Guto"),

    # 9,3-13,16 s: a mãe conta
    plano(1.6, SALA_DIA, [dois("mae", 320, expr="carinho"), dois_guto("guto", 780, "acesa", True)],
          (1.0, 1.045), (540, 1040, 540, 1030), emocao="carinho", boca="guto",
          trans="fade", nota="dois-shot sala"),
    plano(1.2, SALA_DIA, [close("mae", 540, expr="carinho")],
          (1.54, 1.60), (540, 687, 540, 687),
          emocao="carinho", nota="close mãe"),
    plano(1.058, SALA_DIA, [GUTO_M], (1.40, 1.47),
          (540, foco_estrela(GUTO_M, 1.4), 540, foco_estrela(GUTO_M, 1.4)),
          emocao="feliz", boca="guto", trans="corte", nota="médio Guto"),

    # 13,16-18,12 s: o bolo do pai
    plano(1.45, COZINHA, [wide("pai", 300, expr="feliz"), wide_guto("guto", 800, "acesa", True)],
          (1.0, 1.045), (540, 1040, 540, 1030), emocao="feliz", boca="guto",
          trans="corte", nota="dois-shot cozinha"),
    plano(1.3, COZINHA, [], (2.0, 2.18), (520, 918, 520, 908),
          trans="corte", nota="insert bolo (sem elenco)"),
    plano(1.2, COZINHA, [close("pai", 540, expr="feliz")],
          (1.54, 1.60), (540, 687, 540, 687),
          emocao="feliz", nota="close pai"),
    plano(1.02, COZINHA, [GUTO_C], (1.47, 1.52),
          (540, foco_estrela(GUTO_C, 1.5), 540, foco_estrela(GUTO_C, 1.5)),
          emocao="feliz", boca="guto", trans="corte", nota="close Guto — estrela acesa"),

    # 18,12-24,11 s: a promessa que queima
    plano(1.58, COZINHA_FUMACA, [medio("mae", 540, expr="tensao")],
          (1.45, 1.51), (540, 816, 540, 816),
          emocao="tensao", trans="corte", nota="médio mãe"),
    plano(1.3, COZINHA_FUMACA, [], (2.0, 2.18), (520, 900, 520, 890),
          trans="corte", nota="insert fogão fumando (sem elenco)"),
    plano(1.4, COZINHA_FUMACA, [GUTO_M_APAG], (1.40, 1.45),
          (540, foco_estrela(GUTO_M_APAG, 1.42), 540, foco_estrela(GUTO_M_APAG, 1.42)),
          emocao="culpa", boca="guto", nota="médio Guto apagado"),
    plano(1.0, COZINHA_FUMACA, [GUTO_M_APAG], (1.53, 1.58),
          (540, foco_estrela(GUTO_M_APAG, 1.53), 540, foco_estrela(GUTO_M_APAG, 1.53)),
          trans="corte", nota="peito + estrela apagada"),
    plano(0.714, COZINHA_FUMACA, [GUTO_C_APAG], (1.47, 1.52),
          (540, foco_estrela(GUTO_C_APAG, 1.5), 540, foco_estrela(GUTO_C_APAG, 1.5)),
          emocao="culpa", boca="guto", trans="corte", nota="close Guto — cinza"),

    # 24,11-28,93 s: a chuva e a estrela
    plano(1.686, SALA_NOITE_CHUVA, [dois("mae", 310, expr="carinho"), dois_guto("guto", 810, "acesa", True)],
          (1.0, 1.045), (540, 1040, 540, 1030), emocao="carinho", boca="guto",
          trans="fade", flash=[0.35, 1.15], nota="dois-shot noite + trovão"),
    plano(1.5, SALA_NOITE_CHUVA, [close("mae", 540, expr="carinho")],
          (1.54, 1.60), (540, 687, 540, 687),
          emocao="carinho", nota="close mãe"),
    plano(1.632, SALA_NOITE_CHUVA, [GUTO_C], (1.47, 1.52),
          (540, foco_estrela(GUTO_C, 1.5), 540, foco_estrela(GUTO_C, 1.5)),
          emocao="feliz", boca="guto", trans="corte", flash=[0.9],
          nota="close Guto — estrela brilha"),
]

# encaixa o total exato do áudio
soma = sum(p["dur"] for p in PLANOS)
PLANOS[-1]["dur"] = round(PLANOS[-1]["dur"] + (TOTAL - soma), 3)

# legendas presas ao áudio: blocos curtos de fala (até 3 palavras / 20 caracteres)
FALAS_TXT = {
    1: "Nesta casa, toda promessa quebrada apaga a estrela. É assim desde que eu me lembro.",
    2: "A minha acende desde que eu tinha cinco anos.",
    3: "A minha mãe diz que ela nasceu comigo, no mesmo dia.",
    4: "Quando o meu pai prometeu o bolo, ela brilhou a tarde inteira, sem piscar.",
    5: "Quando a minha mãe prometeu que o bolo não ia queimar, a estrela apagou antes do primeiro pedaço.",
    6: "Quando a minha mãe prometeu que a chuva passava, ela brilhou até a última gota.",
}
# ---------------------------------------------------------------- legendas
# Regras: quebra primeiro em vírgulas/pontos; depois equilibra 2-4 palavras
# por bloco; nunca deixa palavra de ligação pendurada no fim ("que", "a", "de").
FRACAS = {"a", "o", "e", "de", "da", "do", "das", "dos", "que", "no", "na",
          "nos", "nas", "em", "com", "pra", "para", "por", "se", "me", "te",
          "lhe", "um", "uma", "ao", "as", "os", "é", "eu", "minha", "meu",
          "seu", "sua", "deste", "desta", "esse", "essa", "este", "esta"}


def dividir(seg, maxw=4):
    """Segmenta em blocos de 2-4 palavras minimizando quebras ruins.

    Custo: foge de 3 palavras, pune bloco de 1 palavra, pune terminar em
    palavra de ligação e premia terminar em vírgula/ponto.
    """
    ws = seg.split()
    n = len(ws)
    if n <= maxw:
        return [seg]
    INF = 1e9
    dp = [INF] * (n + 1)
    prev = [0] * (n + 1)
    dp[0] = 0
    for i in range(n):
        for sz in range(1, maxw + 1):
            j = i + sz
            if j > n:
                break
            chunk = ws[i:j]
            txt = " ".join(chunk)
            custo = (3 - sz) ** 2 * 2 + max(0, len(txt) - 22) * 6
            if sz == 1 and n > 1:
                custo += 80
            if chunk[-1].strip(",.;!?").lower() in FRACAS:
                custo += 120
            if chunk[-1][-1] in ",.;!?":
                custo -= 4
            if dp[i] + custo < dp[j]:
                dp[j] = dp[i] + custo
                prev[j] = i
    out, j = [], n
    while j > 0:
        i = prev[j]
        out.append(" ".join(ws[i:j]))
        j = i
    return out[::-1]


def quebrar(txt):
    segs = [s.strip() for s in re.findall(r"[^,.;!?]+[,.;!?]?", txt) if s.strip()]
    out = []
    for seg in segs:
        out += dividir(seg)
    # bloco de uma palavra se junta ao vizinho (não existe legenda de 1 palavra)
    j = 0
    while len(out) > 1 and j < len(out):
        if len(out[j].split()) == 1:
            if j > 0:
                out[j - 1] = out[j - 1] + " " + out[j]
                out.pop(j)
                continue
            out[j + 1] = out[j] + " " + out[j + 1]
            out.pop(j)
            continue
        j += 1
    return out


BLOCOS = []
t = 0.0
for i in FALAS:
    d = durs[i]
    pedacos = quebrar(FALAS_TXT[i])
    pesos = [len(p) for p in pedacos]
    totalp = sum(pesos)
    corte = 0
    for j, txt in enumerate(pedacos):
        ini = t + d * corte / totalp
        corte += pesos[j]
        fim = t + d * corte / totalp
        BLOCOS.append({"ini": round(ini, 3), "fim": round(fim, 3), "txt": txt})
    t += d

SHOTS = []
t = 0.0
for n, p in enumerate(PLANOS, 1):
    for c in p["chars"]:
        if c.get("expr") is None:
            c.pop("expr", None)
    SHOTS.append({
        "id": n, "ini": round(t, 3), "dur": p["dur"], "beat": "teste",
        "fala": "", "cap": "", "cena": p["cena"], "chars": p["chars"],
        "enq": p["enq"], "trans": p["trans"], "emocao": p["emocao"],
        "boca": p["boca"], "flash": p["flash"], "nota": p["nota"],
        "acao": p.get("acao"),
    })
    t += p["dur"]

with open(os.path.join(AQUI, "dados_teste.js"), "w", encoding="utf-8") as f:
    f.write("window.SHOTS = " + json.dumps(SHOTS, ensure_ascii=False) + ";\n")
    f.write("window.LEGENDAS = " + json.dumps(BLOCOS, ensure_ascii=False) + ";\n")
    f.write("window.TOTAL = " + f"{t:.3f}" + ";\n")
print("ok", len(SHOTS), "planos |", len(BLOCOS), "legendas |", round(t, 2), "s")



