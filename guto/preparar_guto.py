"""Prepara o Guto para animação: injeta ids nos grupos e gera um preview HTML."""
import os
import re
import sys
import xml.etree.ElementTree as ET

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

SRC = r"C:\studio ia\guto-v5.svg"
OUT = r"C:\Users\adeni\Desktop\studiov3\guto"
NS = "http://www.w3.org/2000/svg"
ET.register_namespace("", NS)

os.makedirs(OUT, exist_ok=True)

raw_b = open(SRC, "rb").read()
if raw_b.startswith((b"\xff\xfe", b"\xfe\xff")):
    raw = raw_b.decode("utf-16")
elif raw_b.startswith(b"\xef\xbb\xbf"):
    raw = raw_b.decode("utf-8-sig")
else:
    raw = raw_b.decode("utf-8")
tree = ET.ElementTree(ET.fromstring(raw))
root = tree.getroot()
q = lambda tag: f"{{{NS}}}{tag}"


def kids(el):
    return [k for k in list(el) if isinstance(k.tag, str)]


# svg > g (root)
g_root = kids(root)[0]
g_root.set("id", "guto")

filhos = kids(g_root)
assert len(filhos) == 5, f"esperava 5 filhos no root, achei {len(filhos)}"
braco_e, corpo, pescoco, cabeca, braco_d = filhos
braco_e.set("id", "braco-esq")
corpo.set("id", "corpo")
pescoco.set("id", "pescoco")
cabeca.set("id", "cabeca")
braco_d.set("id", "braco-dir")

hc = kids(cabeca)
assert len(hc) == 10, f"esperava 10 filhos na cabeça, achei {len(hc)}"
orelha_e, orelha_d, rosto, brilho, blush_e, blush_d, olhos, nariz, boca, cabelo = hc
orelha_e.set("id", "orelha-esq")
orelha_d.set("id", "orelha-dir")
rosto.set("id", "rosto")
brilho.set("id", "brilho")
blush_e.set("id", "blush-esq")
blush_d.set("id", "blush-dir")
olhos.set("id", "olhos")
nariz.set("id", "nariz")
boca.set("id", "boca")
cabelo.set("id", "cabelo")

oc = kids(olhos)
assert len(oc) == 3, f"esperava 3 filhos nos olhos, achei {len(oc)}"
olhos_int, sob_e, sob_d = oc
olhos_int.set("id", "olhos-internos")
sob_e.set("id", "sobrancelha-esq")
sob_d.set("id", "sobrancelha-dir")

ec = kids(olhos_int)
assert len(ec) == 2, f"esperava 2 olhos, achei {len(ec)}"
ec[0].set("id", "olho-esq")
ec[1].set("id", "olho-dir")

# --- estrela-assinatura no peito (não existe no SVG original) ---
import math


def estrela(cx, cy, r_ext, r_int, pontas=5):
    pts = []
    for i in range(pontas * 2):
        ang = -math.pi / 2 + i * math.pi / pontas
        r = r_ext if i % 2 == 0 else r_int
        pts.append(f"{cx + r * math.cos(ang):.2f},{cy + r * math.sin(ang):.2f}")
    return "M " + " L ".join(pts) + " Z"


g_estrela = ET.SubElement(corpo, q("g"))
g_estrela.set("id", "estrela")
halo = ET.SubElement(g_estrela, q("path"))
halo.set("d", estrela(0, -150, 36, 15))
halo.set("fill", "#F4C95D")
halo.set("opacity", "0.18")
halo.set("stroke", "none")
estrela_pt = ET.SubElement(g_estrela, q("path"))
estrela_pt.set("d", estrela(0, -150, 24, 10))
estrela_pt.set("fill", "#F4C95D")
estrela_pt.set("stroke", "#140F0C")
estrela_pt.set("stroke-width", "4")
estrela_pt.set("stroke-linejoin", "round")

mc = kids(boca)
assert len(mc) == 1, f"esperava 1 grupo na boca, achei {len(mc)}"
mc[0].set("id", "boca-forma")
for i, p in enumerate(kids(mc[0])):
    p.set("id", "boca-interior" if i == 0 else "lingua")

# limpa ids antigos de gradiente com ":" (válidos em XML, mas chatos em CSS)
for el in root.iter():
    gid = el.get("id")
    if gid and ":" in gid:
        novo = re.sub(r"[^A-Za-z0-9_-]", "-", gid)
        el.set("id", novo)
        for outro in root.iter():
            for k, v in list(outro.attrib.items()):
                if gid in v:
                    outro.set(k, v.replace(gid, novo))

tree.write(os.path.join(OUT, "guto-rig.svg"), encoding="utf-8", xml_declaration=False)

rig = open(os.path.join(OUT, "guto-rig.svg"), encoding="utf-8").read()
# tira a declaração, se houver
rig = re.sub(r"^<\?xml[^>]*\?>\s*", "", rig)

html = f"""<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Guto — teste de rig</title>
<style>
  html,body {{ margin:0; height:100%; background:#F4EFE6; overflow:hidden; }}
  .palco {{ position:relative; width:600px; height:900px; margin:0 auto; }}
  .palco svg {{ width:600px; height:900px; display:block; }}
  #guto {{ animation: idle 3.2s ease-in-out infinite; }}
  @keyframes idle {{
    0%,100% {{ translate: 0 0; }}
    50% {{ translate: 0 -7px; }}
  }}
  #olho-esq, #olho-dir {{
    transform-box: fill-box; transform-origin: center;
    animation: piscar 4.4s infinite;
  }}
  @keyframes piscar {{
    0%,92%,100% {{ scale: 1 1; }}
    94%,97% {{ scale: 1 0.08; }}
  }}
  #boca {{
    transform-box: fill-box; transform-origin: center;
    animation: falar .30s ease-in-out infinite;
  }}
  @keyframes falar {{
    0%,100% {{ scale: 1 .62; }}
    50% {{ scale: 1 1.08; }}
  }}
  #braco-dir {{
    transform-box: fill-box; transform-origin: 50% 8%;
    animation: acenar 3.4s ease-in-out infinite;
  }}
  @keyframes acenar {{
    0%,58%,100% {{ rotate: 0deg; }}
    68%,88% {{ rotate: -24deg; }}
  }}
  #cabeca {{
    transform-box: fill-box; transform-origin: 50% 96%;
    animation: inclinar 5.5s ease-in-out infinite;
  }}
  @keyframes inclinar {{
    0%,100% {{ rotate: -1.6deg; }}
    50% {{ rotate: 1.6deg; }}
  }}
  #estrela {{
    transform-box: fill-box; transform-origin: center;
    animation: estrela 3.2s ease-in-out infinite;
  }}
  @keyframes estrela {{
    0%,100% {{ scale: 1; opacity: 1; }}
    45% {{ scale: 1.10; opacity: .82; }}
    55% {{ scale: 1.10; opacity: .82; }}
  }}
  .legenda {{
    position:absolute; left:0; right:0; bottom:120px; text-align:center;
    font-family:"Arial Rounded MT Bold","Nunito",system-ui,sans-serif;
    font-weight:900; font-size:58px; line-height:1.02; color:#F5CD55;
    -webkit-text-stroke:8px #140F0C; paint-order:stroke fill;
    text-shadow:0 4px 0 #140F0C; letter-spacing:-1px;
  }}
  .legenda span {{ display:block; }}
  .tag {{ position:absolute; top:24px; left:0; right:0; text-align:center;
    font:600 13px/1.2 system-ui; color:#8a7a6a; letter-spacing:.08em; text-transform:uppercase; }}
</style>
</head>
<body>
<div class="palco">
  {rig}
  <div class="tag">teste de rig · guto v5</div>
  <div class="legenda"><span>Na casa do Guto,</span><span>toda promessa</span><span>acende a estrela.</span></div>
</div>
</body>
</html>
"""
open(os.path.join(OUT, "preview.html"), "w", encoding="utf-8").write(html)

print("ok:", os.path.join(OUT, "guto-rig.svg"))
print("ok:", os.path.join(OUT, "preview.html"))
