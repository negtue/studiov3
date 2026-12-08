# -*- coding: utf-8 -*-
"""Gera a camada distante ilustrada da Sala (studio/public/scenes/sala/far.png)
para o cenário S2 em 3 camadas, fiel à paleta e traço (#140F0C) da Bíblia Visual.
"""
import math
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT_DIR = Path(__file__).resolve().parents[2]
OUT_PNG = ROOT_DIR / "public" / "scenes" / "sala" / "far.png"
INK = "#140F0C"


def build_lights() -> str:
    pts = []
    for x in range(-20, 1140, 88):
        sag = math.sin((x / 1080.0) * math.pi) * 62
        pts.append((x, 128 + sag))
    path_d = "M " + " L ".join(f"{x:.1f} {y:.1f}" for x, y in pts)
    bulbs = [f'<path d="{path_d}" fill="none" stroke="{INK}" stroke-width="5"/>']
    for x, y in pts:
        bulbs.append(
            f'<circle cx="{x:.1f}" cy="{y+24:.1f}" r="36" fill="#F4C95D" opacity="0.18"/>'
            f'<rect x="{x-7:.1f}" y="{y+2:.1f}" width="14" height="14" rx="4" fill="{INK}"/>'
            f'<circle cx="{x:.1f}" cy="{y+26:.1f}" r="13" fill="#FFE08A" stroke="{INK}" stroke-width="4.5"/>'
        )
    return "\n".join(bulbs)


def build_svg() -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <!-- Parede creme com gradiente sutil de profundidade arquitetônica -->
  <defs>
    <linearGradient id="wallGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#F4EFE6"/>
      <stop offset="65%" stop-color="#EFE3D2"/>
      <stop offset="100%" stop-color="#E2D1B9"/>
    </linearGradient>
    <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#9FC2C9"/>
      <stop offset="100%" stop-color="#D7E6E8"/>
    </linearGradient>
  </defs>

  <rect width="1080" height="1920" fill="url(#wallGrad)"/>

  <!-- Faixa decorativa sutil na parte média da parede -->
  <rect x="0" y="900" width="1080" height="390" fill="#E6D5BE" opacity="0.55"/>
  <line x1="0" y1="900" x2="1080" y2="900" stroke="#D1BA9B" stroke-width="5"/>

  <!-- Luzinhas quentes no alto -->
  {build_lights()}

  <!-- Janela grande à esquerda com céu, nuvens e cortinas duplas -->
  <g transform="translate(86 280)">
    <rect x="0" y="0" width="400" height="530" rx="14" fill="url(#skyGrad)" stroke="{INK}" stroke-width="9"/>
    <!-- Nuvens estilizadas -->
    <path d="M 54 170 Q 74 134 112 146 Q 134 122 164 142 Q 192 144 196 172 Z" fill="#FFFDF8" opacity="0.88"/>
    <path d="M 225 260 Q 248 232 280 242 Q 305 224 334 244 Q 354 248 356 268 Z" fill="#FFFDF8" opacity="0.82"/>
    <!-- Divisórias da janela -->
    <line x1="200" y1="0" x2="200" y2="530" stroke="{INK}" stroke-width="8"/>
    <line x1="0" y1="265" x2="400" y2="265" stroke="{INK}" stroke-width="8"/>
    <!-- Peitoril -->
    <rect x="-18" y="524" width="436" height="26" rx="8" fill="#C9A87C" stroke="{INK}" stroke-width="6"/>
    <!-- Varão e cortinas -->
    <line x1="-48" y1="-18" x2="448" y2="-18" stroke="{INK}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="-48" cy="-18" r="11" fill="#8E3D4B" stroke="{INK}" stroke-width="4.5"/>
    <circle cx="448" cy="-18" r="11" fill="#8E3D4B" stroke="{INK}" stroke-width="4.5"/>
    <path d="M -38 -14 L 54 -14 Q 34 260 66 566 L -42 552 Q -30 260 -38 -14 Z" fill="#C96474" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M 346 -14 L 438 -14 Q 430 260 442 552 L 334 566 Q 366 260 346 -14 Z" fill="#C96474" stroke="{INK}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M -10 10 L -6 510" fill="none" stroke="#8E3D4B" stroke-width="4.5" opacity="0.55" stroke-linecap="round"/>
    <path d="M 410 10 L 406 510" fill="none" stroke="#8E3D4B" stroke-width="4.5" opacity="0.55" stroke-linecap="round"/>
  </g>

  <!-- Quadros emoldurados + Relógio + Prateleira à direita -->
  <g transform="translate(610 270)">
    <!-- Quadro 1 (estrela) -->
    <rect x="0" y="0" width="168" height="212" rx="8" fill="#FFFDF8" stroke="{INK}" stroke-width="7"/>
    <rect x="18" y="18" width="132" height="176" rx="4" fill="#EFE3D2" stroke="{INK}" stroke-width="3.5"/>
    <polygon points="84,54 96,86 130,86 102,106 112,138 84,118 56,138 66,106 38,86 72,86" fill="#F4C95D" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>

    <!-- Quadro 2 (paisagem mínima) -->
    <rect x="198" y="18" width="150" height="184" rx="8" fill="#FFFDF8" stroke="{INK}" stroke-width="7"/>
    <rect x="214" y="34" width="118" height="152" rx="4" fill="#B8CFD1" stroke="{INK}" stroke-width="3.5"/>
    <path d="M 214 148 Q 252 104 282 132 Q 308 110 332 142 L 332 186 L 214 186 Z" fill="#4E8B63" stroke="{INK}" stroke-width="3.5"/>
    <circle cx="298" cy="72" r="18" fill="#F4C95D" stroke="{INK}" stroke-width="3.5"/>

    <!-- Relógio de parede -->
    <circle cx="176" cy="316" r="64" fill="#FFFDF8" stroke="{INK}" stroke-width="7"/>
    <circle cx="176" cy="316" r="52" fill="#F4EFE6" stroke="#C9A87C" stroke-width="3"/>
    <line x1="176" y1="316" x2="176" y2="278" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>
    <line x1="176" y1="316" x2="206" y2="332" stroke="#D97742" stroke-width="5" stroke-linecap="round"/>
    <circle cx="176" cy="316" r="6" fill="{INK}"/>

    <!-- Prateleira alta com livros e vasinho -->
    <rect x="24" y="456" width="310" height="22" rx="6" fill="#C9A87C" stroke="{INK}" stroke-width="5.5"/>
    <rect x="52" y="394" width="26" height="62" rx="3" fill="#2A7B88" stroke="{INK}" stroke-width="4.5"/>
    <rect x="82" y="402" width="24" height="54" rx="3" fill="#8E3D4B" stroke="{INK}" stroke-width="4.5"/>
    <rect x="110" y="396" width="26" height="60" rx="3" fill="#F4C95D" stroke="{INK}" stroke-width="4.5"/>
    <path d="M 244 416 L 288 416 L 282 456 L 250 456 Z" fill="#D97742" stroke="{INK}" stroke-width="4.5"/>
    <circle cx="266" cy="402" r="18" fill="#4E8B63" stroke="{INK}" stroke-width="4.5"/>
  </g>
</svg>"""


def main() -> None:
    OUT_PNG.parent.mkdir(parents=True, exist_ok=True)
    html = f"""<!doctype html>
<html><body style="margin:0;padding:0;overflow:hidden;background:#EFE3D2">
{build_svg()}
</body></html>"""
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        page.set_content(html)
        page.screenshot(path=str(OUT_PNG))
        browser.close()
    print(f"OK: {OUT_PNG} ({OUT_PNG.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
