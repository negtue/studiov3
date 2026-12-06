# -*- coding: utf-8 -*-
"""Cenários chapados em SVG + personagens inline para o animatic do piloto."""
import math
import os
import re

BASE = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(BASE)
TINTA = "#140F0C"

_cache = {}


def _svg_nome(nome):
    return {
        "guto": "guto-rig.svg",
        "irma": "irma-guto-v5.svg",
        "mae": "mae-guto-v5.svg",
        "pai": "pai-guto-v5.svg",
        "vo": "vo-dalva-v5.svg",
        "adulto": "guto-adulto-v5.svg",
        "adolescente": "guto-adolescente-v5.svg",
    }[nome]


def personagem(nome, star=None):
    """Devolve o SVG inline, recortado no busto, com a estrela recolorida."""
    chave = (nome, star)
    if chave in _cache:
        return _cache[chave]
    if nome == "guto":
        caminho = os.path.join(RAIZ, "guto-rig.svg")
    else:
        caminho = os.path.join(r"C:\studio ia", _svg_nome(nome))
    bruto = open(caminho, "rb").read()
    if bruto.startswith((b"\xff\xfe", b"\xfe\xff")):
        txt = bruto.decode("utf-16")
    else:
        txt = bruto.decode("utf-8-sig")
    txt = re.sub(r"<\?xml[^>]*\?>", "", txt).strip()
    # recorta o viewBox no conteúdo (cabeça + tronco)
    txt = re.sub(r'viewBox="[^"]*"', 'viewBox="0 210 600 610"', txt, count=1)
    txt = re.sub(r'width="[^"]*"', 'width="100%"', txt, count=1)
    txt = re.sub(r'height="[^"]*"', 'height="100%"', txt, count=1)
    txt = txt.replace("<svg ", '<svg style="width:100%;height:100%;display:block" ', 1)
    cores = {"acesa": "#F4C95D", "forte": "#FFE08A", "apagada": "#9A948C", "piscando": "#C9BE78"}
    if star and star != "acesa":
        txt = txt.replace("#F4C95D", cores.get(star, "#F4C95D"))
    _cache[chave] = txt
    return txt


def chars_html(chars):
    saida = []
    for (nome, x, base, tam, flip, star) in chars:
        esc = " scaleX(-1)" if flip else ""
        sombra = (
            f'<div style="position:absolute;left:{x-0.30*tam}px;top:{base-18}px;'
            f'width:{0.60*tam}px;height:{0.10*tam}px;border-radius:50%;'
            f'background:rgba(0,0,0,.18);filter:blur(8px)"></div>'
        )
        img = (
            f'<div style="position:absolute;left:{x-0.5*tam}px;top:{base-tam}px;'
            f'width:{tam}px;height:{tam}px;line-height:0;transform:{esc};'
            f'transform-origin:50% 100%">{personagem(nome, star)}</div>'
        )
        saida.append(sombra + img)
    return "".join(saida)


def estrela_path(cx, cy, r_ext, r_int, pontas=5, giro=-math.pi / 2):
    pts = []
    for i in range(pontas * 2):
        a = giro + i * math.pi / pontas
        r = r_ext if i % 2 == 0 else r_int
        pts.append(f"{cx + r * math.cos(a):.1f},{cy + r * math.sin(a):.1f}")
    return "M " + " L ".join(pts) + " Z"


def _ret(x, y, w, h, fill, stroke=TINTA, sw=5, rx=0):
    s = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}"{s}/>'


def _linha(x1, y1, x2, y2, cor=TINTA, sw=5):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{cor}" stroke-width="{sw}" stroke-linecap="round"/>'


def _chuva(x, y, w, h, cor="#BBD3DE", n=18, op=1.0):
    out = []
    for i in range(n * 3):
        xx = x + (i * 137) % max(1, int(w))
        yy = y + (i * 61) % max(1, int(h))
        out.append(_linha(xx, yy, xx - 7, yy + 54, cor, 3))
    return f'<g opacity="{op}">' + "".join(out) + "</g>"


def _janela(x, y, w, h, noite, chuva):
    ceu = "#2B2450" if noite else "#B8CFD1"
    out = [_ret(x, y, w, h, ceu, TINTA, 8, 6)]
    if noite:
        out.append(f'<circle cx="{x+w*0.72}" cy="{y+h*0.24}" r="{min(w,h)*0.11}" fill="#F4EFE6"/>')
        out.append(_linha(x + 10, y + h * 0.62, x + w - 10, y + h * 0.62, "#3A3560", 5))
    if chuva:
        out.append(_chuva(x + 12, y + 12, w - 24, h - 24, "#8FA9B8" if noite else "#7E9AA8"))
    out.append(_linha(x + w / 2, y, x + w / 2, y + h, TINTA, 7))
    out.append(_linha(x, y + h / 2, x + w, y + h / 2, TINTA, 7))
    return "".join(out)


def sala(hora="dia", chuva=False):
    noite = hora == "noite"
    parede = "#3A3560" if noite else ("#E8D3B4" if hora == "tarde" else "#EFE3D2")
    chao = "#4A3F5E" if noite else "#D9B98F"
    out = [
        f'<rect width="1080" height="1920" fill="{parede}"/>',
        _ret(-10, 1230, 1100, 700, chao, None, 0),
        _ret(-10, 1190, 1100, 46, "#C9A87C" if not noite else "#2E2745", TINTA, 4),
        _janela(80, 280, 400, 540, noite, chuva),
    ]
    # quadros na parede
    out.append(_ret(700, 300, 150, 190, "#F4EFE6", TINTA, 6, 4))
    out.append(_ret(716, 316, 118, 92, "#D9B98F", None, 0, 2))
    out.append(f'<circle cx="775" cy="404" r="24" fill="#D97742"/>')
    out.append(_ret(880, 300, 120, 150, "#F4EFE6", TINTA, 6, 4))
    out.append(_ret(894, 314, 92, 82, "#B8CFD1", None, 0, 2))
    # sofá
    out.append(_ret(120, 1010, 560, 230, "#8E3D4B", TINTA, 6, 26))
    out.append(_ret(150, 1060, 240, 150, "#C96474", TINTA, 5, 18))
    out.append(_ret(410, 1060, 240, 150, "#C96474", TINTA, 5, 18))
    if noite:
        out.append(f'<circle cx="930" cy="930" r="120" fill="#F4C95D" opacity=".10"/>')
        out.append(_ret(900, 830, 60, 110, "#F4C95D", TINTA, 5, 10))
        out.append(_linha(930, 940, 930, 1080, TINTA, 8))
        out.append(_ret(870, 1080, 120, 18, "#C9A87C", TINTA, 4, 8))
    return "".join(out)


def quarto(hora="noite", chuva=False, cartaz=False):
    noite = True
    out = [
        f'<rect width="1080" height="1920" fill="#3A3560"/>',
        _ret(-10, 1230, 1100, 700, "#2E2745", None, 0),
        _ret(-10, 1190, 1100, 46, "#241F3A", TINTA, 4),
        _janela(620, 240, 360, 470, noite, chuva),
        # cama
        _ret(60, 1120, 520, 120, "#8A6A4F", TINTA, 6, 14),
        _ret(40, 1000, 90, 320, "#8A6A4F", TINTA, 6, 14),
        _ret(80, 1180, 520, 330, "#B8CFD1", TINTA, 6, 22),
        _ret(100, 1200, 220, 120, "#FFFDF8", TINTA, 5, 26),
        _ret(300, 1210, 280, 110, "#D97742", TINTA, 5, 18),
        # criado-mudo + abajur
        _ret(600, 1080, 150, 250, "#8A6A4F", TINTA, 6, 10),
        _ret(630, 1010, 90, 80, "#F4C95D", TINTA, 5, 10),
        f'<circle cx="675" cy="1010" r="110" fill="#F4C95D" opacity=".07"/>',
    ]
    # pôster
    out.append(_ret(120, 300, 150, 190, "#F4EFE6", TINTA, 6, 4))
    out.append(f'<path d="{estrela_path(195, 395, 46, 20)}" fill="#F4C95D" stroke="{TINTA}" stroke-width="5"/>')
    if cartaz:
        out.append(_ret(760, 300, 220, 260, "#FFFDF8", TINTA, 6, 4))
        out.append(_linha(790, 360, 950, 360, "#3A251B", 7))
        out.append(_linha(790, 395, 930, 395, "#3A251B", 7))
        out.append(f'<path d="M 800 470 Q 820 440 845 470 Q 870 440 900 470" fill="none" stroke="#8E3D4B" stroke-width="8" stroke-linecap="round"/>')
        out.append(f'<text x="870" y="530" font-family="system-ui" font-size="30" fill="#8E3D4B" text-anchor="middle">desculpa</text>')
    return "".join(out)


def cozinha(hora="dia", fumaca=False):
    out = [
        '<rect width="1080" height="1920" fill="#EFE3D2"/>',
        _ret(-10, 1230, 1100, 700, "#D9B98F", None, 0),
        _ret(-10, 1190, 1100, 46, "#C9A87C", TINTA, 4),
        _janela(700, 280, 320, 380, False, False),
        # armários
        _ret(60, 300, 420, 150, "#2A7B88", TINTA, 6, 8),
        _ret(70, 320, 190, 110, "#226874", TINTA, 4, 6),
        _ret(280, 320, 190, 110, "#226874", TINTA, 4, 6),
        # bancada
        _ret(40, 980, 640, 60, "#C9A87C", TINTA, 6, 8),
        _ret(60, 1040, 600, 190, "#8A6A4F", TINTA, 6, 6),
    ]
    if fumaca:
        out += [
            _ret(430, 880, 190, 100, "#3A2A26", TINTA, 6, 14),
            _ret(430, 880, 190, 24, "#241A17", TINTA, 5, 10),
            '<g opacity=".55" fill="#6B6259">'
            '<circle cx="450" cy="800" r="26"/><circle cx="500" cy="740" r="34"/>'
            '<circle cx="560" cy="780" r="28"/><circle cx="600" cy="700" r="20"/></g>',
        ]
    else:
        out += [
            _ret(430, 870, 190, 110, "#F4EFE6", TINTA, 6, 14),
            _ret(430, 870, 190, 30, "#D97A6C", TINTA, 5, 10),
            _linha(470, 870, 470, 820, "#F4C95D", 8),
            _linha(520, 870, 520, 820, "#F4C95D", 8),
            _linha(570, 870, 570, 820, "#F4C95D", 8),
            '<circle cx="470" cy="812" r="12" fill="#D97742"/>',
            '<circle cx="520" cy="812" r="12" fill="#D97742"/>',
            '<circle cx="570" cy="812" r="12" fill="#D97742"/>',
        ]
    return "".join(out)


def rua(hora="noite", chuva=True):
    out = [
        '<rect width="1080" height="1920" fill="#2B2450"/>',
        f'<circle cx="860" cy="300" r="90" fill="#F4EFE6"/>',
    ]
    # casas
    for i, (x, w, h) in enumerate([(0, 300, 620), (300, 320, 520), (620, 300, 700), (920, 200, 560)]):
        out.append(_ret(x, 1300 - h, w, h, "#1F1B33", TINTA, 6))
        out.append(f'<path d="M {x} {1300-h} L {x+w/2} {1300-h-90} L {x+w} {1300-h} Z" fill="#1F1B33" stroke="{TINTA}" stroke-width="6" stroke-linejoin="round"/>')
        for j in range(2):
            for k in range(2):
                lig = (i + j + k) % 3 != 0
                cor = "#F4C95D" if lig else "#3A3560"
                out.append(_ret(x + 45 + j * 110, 1300 - h + 70 + k * 130, 60, 70, cor, TINTA, 4))
    out.append(_ret(-10, 1300, 1100, 620, "#241F3A", None, 0))
    out.append(_ret(-10, 1290, 1100, 30, "#3A3560", TINTA, 4))
    # amigos na rua
    out.append('<g fill="#3A3560" stroke="#0B0814" stroke-width="5" stroke-linejoin="round">'
               '<circle cx="380" cy="1110" r="42"/><rect x="340" y="1152" width="80" height="128" rx="18"/>'
               '<circle cx="520" cy="1080" r="38"/><rect x="484" y="1118" width="72" height="120" rx="16"/>'
               '<circle cx="650" cy="1120" r="40"/><rect x="612" y="1160" width="76" height="120" rx="17"/></g>')
    out.append('<circle cx="720" cy="1250" r="24" fill="#F4EFE6" stroke="#0B0814" stroke-width="5"/>')
    # poste
    out.append(_linha(160, 780, 160, 1300, TINTA, 10))
    out.append(f'<circle cx="160" cy="760" r="40" fill="#F4C95D" stroke="{TINTA}" stroke-width="6"/>')
    out.append(f'<circle cx="160" cy="760" r="120" fill="#F4C95D" opacity=".10"/>')
    if chuva:
        out.append(_chuva(0, 60, 1080, 1200, "#5C6E8A", 14, 0.55))
    return "".join(out)


def corredor():
    out = [
        '<rect width="1080" height="1920" fill="#241F33"/>',
        _ret(-10, 1400, 1100, 520, "#1A1628", None, 0),
        # porta
        _ret(330, 420, 420, 1000, "#3A2A2A", TINTA, 8, 6),
        _ret(360, 450, 360, 940, "#2A1E1E", TINTA, 4, 4),
        # fresta de luz
        _ret(330, 1390, 420, 30, "#F4C95D", None, 0),
        f'<circle cx="720" cy="620" r="16" fill="#F4C95D"/>',
        f'<circle cx="720" cy="620" r="90" fill="#F4C95D" opacity=".14"/>',
        # luz no chão
        f'<path d="M 330 1420 L 750 1420 L 900 1920 L 180 1920 Z" fill="#F4C95D" opacity=".07"/>',
    ]
    return "".join(out)


def estrela(estado="acesa"):
    cor = {"acesa": "#F4C95D", "forte": "#FFE08A", "apagada": "#9A948C", "piscando": "#C9BE78"}.get(estado, "#F4C95D")
    glow = {"acesa": .55, "forte": .8, "apagada": .12, "piscando": .25}.get(estado, .55)
    raio = {"acesa": 300, "forte": 320, "apagada": 280, "piscando": 290}.get(estado, 300)
    gid = "glow-" + estado
    out = [
        '<defs><radialGradient id="' + gid + '" cx="50%" cy="50%" r="50%">'
        f'<stop offset="0%" stop-color="{cor}" stop-opacity="{glow}"/>'
        f'<stop offset="55%" stop-color="{cor}" stop-opacity="{glow*0.45:.2f}"/>'
        f'<stop offset="100%" stop-color="{cor}" stop-opacity="0"/></radialGradient></defs>',
        '<rect width="1080" height="1920" fill="#2A7B88"/>',
        # listras retas da camisa
        '<rect x="-10" y="470" width="1100" height="150" fill="#F4EFE6"/>',
        '<rect x="-10" y="1290" width="1100" height="150" fill="#F4EFE6"/>',
        '<rect x="-10" y="900" width="1100" height="46" fill="#226874" opacity=".45"/>',
        f'<ellipse cx="540" cy="900" rx="640" ry="640" fill="url(#{gid})"/>',
        f'<path d="{estrela_path(540, 900, raio, raio*0.42)}" fill="{cor}" stroke="{TINTA}" stroke-width="16" stroke-linejoin="round"/>',
        f'<path d="{estrela_path(540, 880, raio*0.46, raio*0.19)}" fill="#FFFDF8" opacity=".20"/>',
    ]
    if estado in ("acesa", "forte"):
        for (x, y, r) in [(250, 520, 16), (830, 470, 12), (880, 1240, 18), (210, 1290, 11)]:
            out.append(f'<path d="{estrela_path(x, y, r*2.2, r*0.9)}" fill="{cor}" opacity=".85"/>')
    return "".join(out)


def cena(tipo, **kw):
    corpo = _cena_corpo(tipo, **kw)
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" '
            'width="1080" height="1920" preserveAspectRatio="xMidYMid slice">'
            + corpo + "</svg>")


def _cena_corpo(tipo, **kw):
    if tipo == "sala":
        return sala(**kw)
    if tipo == "quarto":
        return quarto(**kw)
    if tipo == "cozinha":
        return cozinha(**kw)
    if tipo == "rua":
        return rua(**kw)
    if tipo == "corredor":
        return corredor(**kw)
    if tipo == "estrela":
        return estrela(**kw)
    raise ValueError(tipo)


def frente(tipo):
    """Camada na frente do personagem (cobertor da cama)."""
    if tipo != "quarto":
        return ""
    corpo = (f'<path d="M 20 1560 Q 330 1528 660 1560 L 680 1920 L 0 1920 Z" '
             f'fill="#B8CFD1" stroke="{TINTA}" stroke-width="7" stroke-linejoin="round"/>'
             f'<path d="M 60 1660 Q 330 1636 640 1660" fill="none" stroke="#8FAFB8" stroke-width="7" stroke-linecap="round"/>'
             f'<path d="M 40 1780 Q 330 1756 660 1780" fill="none" stroke="#8FAFB8" stroke-width="7" stroke-linecap="round"/>')
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" '
            'width="1080" height="1920" style="width:100%;height:100%;display:block">'
            + corpo + "</svg>")


def credito(n):
    return (f'<div style="position:absolute;right:26px;top:26px;font:600 20px/1.2 system-ui;'
            f'color:rgba(20,15,12,.35);letter-spacing:.08em">PILOTO · {n:02d}</div>')
