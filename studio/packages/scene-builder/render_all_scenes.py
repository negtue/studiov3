"""
Gera as camadas `far.png` (1080x1920) para os 5 cenários restantes do Studio v4:
cozinha, quarto, rua, escola, praca.
Preserva `studio/public/scenes/sala/far.png` intacto.
Usa Playwright (Edge) com HTML/SVG vetorial estilizado alinhado à BIBLIA-VISUAL.md.
"""

from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SCENES_DIR = ROOT / "public" / "scenes"

INK = "#140F0C"

SCENES_SVG: dict[str, str] = {
    "cozinha": f"""
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
      <defs>
        <linearGradient id="wallCoz" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F6EDE0"/>
          <stop offset="100%" stop-color="#E7D6BE"/>
        </linearGradient>
        <linearGradient id="skyCoz" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#B9DFEA"/>
          <stop offset="100%" stop-color="#E9F5EC"/>
        </linearGradient>
      </defs>
      <!-- Parede -->
      <rect width="1080" height="1360" fill="url(#wallCoz)"/>
      <!-- Azulejos decorativos -->
      <rect x="0" y="760" width="1080" height="240" fill="#DDE9E4"/>
      <g stroke="#B8CEC6" stroke-width="3">
        <line x1="0" y1="840" x2="1080" y2="840"/>
        <line x1="0" y1="920" x2="1080" y2="920"/>
        <line x1="180" y1="760" x2="180" y2="1000"/>
        <line x1="360" y1="760" x2="360" y2="1000"/>
        <line x1="540" y1="760" x2="540" y2="1000"/>
        <line x1="720" y1="760" x2="720" y2="1000"/>
        <line x1="900" y1="760" x2="900" y2="1000"/>
      </g>
      <line x1="0" y1="760" x2="1080" y2="760" stroke="{INK}" stroke-width="5"/>

      <!-- Janela da cozinha -->
      <rect x="370" y="340" width="340" height="360" rx="14" fill="url(#skyCoz)" stroke="{INK}" stroke-width="7"/>
      <ellipse cx="470" cy="440" rx="58" ry="26" fill="#FFFDF8" opacity="0.88"/>
      <ellipse cx="600" cy="490" rx="46" ry="22" fill="#FFFDF8" opacity="0.82"/>
      <path d="M 374 630 Q 460 570 545 615 Q 630 565 706 620 L 706 696 L 374 696 Z" fill="#8FB38E"/>
      <line x1="540" y1="340" x2="540" y2="700" stroke="{INK}" stroke-width="6"/>
      <line x1="370" y1="520" x2="710" y2="520" stroke="{INK}" stroke-width="6"/>
      <rect x="352" y="692" width="376" height="24" rx="6" fill="#D9B98F" stroke="{INK}" stroke-width="5"/>

      <!-- Armários superiores -->
      <g stroke="{INK}" stroke-width="6" stroke-linejoin="round">
        <rect x="64" y="310" width="250" height="310" rx="10" fill="#6F9A9D"/>
        <rect x="86" y="336" width="96" height="258" rx="6" fill="#7CA7AA"/>
        <rect x="196" y="336" width="96" height="258" rx="6" fill="#7CA7AA"/>
        <rect x="766" y="310" width="250" height="310" rx="10" fill="#6F9A9D"/>
        <rect x="788" y="336" width="96" height="258" rx="6" fill="#7CA7AA"/>
        <rect x="898" y="336" width="96" height="258" rx="6" fill="#7CA7AA"/>
      </g>
      <circle cx="170" cy="480" r="7" fill="#F4C95D" stroke="{INK}" stroke-width="3"/>
      <circle cx="208" cy="480" r="7" fill="#F4C95D" stroke="{INK}" stroke-width="3"/>
      <circle cx="872" cy="480" r="7" fill="#F4C95D" stroke="{INK}" stroke-width="3"/>
      <circle cx="910" cy="480" r="7" fill="#F4C95D" stroke="{INK}" stroke-width="3"/>

      <!-- Balcão e fogão ao fundo -->
      <rect x="48" y="990" width="984" height="370" fill="#C9A276" stroke="{INK}" stroke-width="6"/>
      <rect x="36" y="974" width="1008" height="38" rx="8" fill="#EFE3D2" stroke="{INK}" stroke-width="6"/>
      <!-- Fogão central -->
      <rect x="390" y="998" width="300" height="362" fill="#EAE6DF" stroke="{INK}" stroke-width="6"/>
      <rect x="424" y="1096" width="232" height="176" rx="10" fill="#3B3A42" stroke="{INK}" stroke-width="5"/>
      <rect x="454" y="1062" width="172" height="10" rx="5" fill="#C7C2BA" stroke="{INK}" stroke-width="4"/>
      <circle cx="445" cy="1032" r="10" fill="#D97742" stroke="{INK}" stroke-width="3"/>
      <circle cx="495" cy="1032" r="10" fill="#140F0C"/>
      <circle cx="585" cy="1032" r="10" fill="#140F0C"/>
      <circle cx="635" cy="1032" r="10" fill="#140F0C"/>
      <!-- Chaleira sobre fogão -->
      <path d="M 465 974 C 462 932 518 932 515 974 Z" fill="#D97742" stroke="{INK}" stroke-width="5"/>
      <path d="M 476 938 Q 490 914 504 938" fill="none" stroke="{INK}" stroke-width="5"/>

      <!-- Rodapé -->
      <rect x="0" y="1336" width="1080" height="34" fill="#B58E63" stroke="{INK}" stroke-width="5"/>
      <!-- Chão quadriculado suave -->
      <rect x="0" y="1370" width="1080" height="550" fill="#DFC39B"/>
      <g stroke="#C6A477" stroke-width="3" opacity="0.65">
        <line x1="0" y1="1490" x2="1080" y2="1490"/>
        <line x1="0" y1="1630" x2="1080" y2="1630"/>
        <line x1="0" y1="1780" x2="1080" y2="1780"/>
        <line x1="270" y1="1370" x2="170" y2="1920"/>
        <line x1="540" y1="1370" x2="540" y2="1920"/>
        <line x1="810" y1="1370" x2="910" y2="1920"/>
      </g>
    </svg>
    """,
    "quarto": f"""
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
      <defs>
        <linearGradient id="wallQuarto" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#272048"/>
          <stop offset="100%" stop-color="#3C336A"/>
        </linearGradient>
        <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#141936"/>
          <stop offset="100%" stop-color="#283862"/>
        </linearGradient>
        <!-- Chuva estritamente recortada dentro da janela -->
        <clipPath id="quartoWinClip">
          <rect x="646" y="346" width="308" height="408" rx="8"/>
        </clipPath>
      </defs>
      <!-- Parede noturna do quarto -->
      <rect width="1080" height="1360" fill="url(#wallQuarto)"/>

      <!-- Pôster Estrela do Guto na parede -->
      <rect x="130" y="420" width="230" height="300" rx="12" fill="#EFE3D2" stroke="{INK}" stroke-width="6"/>
      <rect x="150" y="442" width="190" height="256" rx="6" fill="#2A7B88" stroke="{INK}" stroke-width="4"/>
      <polygon points="245,495 262,535 305,540 272,568 282,610 245,588 208,610 218,568 185,540 228,535" fill="#F4C95D" stroke="{INK}" stroke-width="4"/>

      <!-- Janela com chuva recortada -->
      <rect x="640" y="340" width="320" height="420" rx="14" fill="url(#nightSky)" stroke="{INK}" stroke-width="7"/>
      <g clip-path="url(#quartoWinClip)">
        <circle cx="870" cy="430" r="34" fill="#F4EFE6" opacity="0.9"/>
        <circle cx="884" cy="422" r="28" fill="#182244"/>
        <!-- Gotas/riscos de chuva estritamente dentro da janela -->
        <g stroke="#92B8D8" stroke-width="3.5" stroke-linecap="round" opacity="0.72">
          <line x1="680" y1="365" x2="660" y2="415"/>
          <line x1="740" y1="385" x2="720" y2="435"/>
          <line x1="805" y1="360" x2="785" y2="410"/>
          <line x1="910" y1="375" x2="890" y2="425"/>
          <line x1="705" y1="470" x2="685" y2="520"/>
          <line x1="775" y1="495" x2="755" y2="545"/>
          <line x1="845" y1="485" x2="825" y2="535"/>
          <line x1="925" y1="510" x2="905" y2="560"/>
          <line x1="685" y1="590" x2="665" y2="640"/>
          <line x1="755" y1="620" x2="735" y2="670"/>
          <line x1="835" y1="600" x2="815" y2="650"/>
          <line x1="915" y1="640" x2="895" y2="690"/>
          <line x1="720" y1="695" x2="700" y2="740"/>
          <line x1="875" y1="690" x2="855" y2="735"/>
        </g>
      </g>
      <line x1="800" y1="340" x2="800" y2="760" stroke="{INK}" stroke-width="6"/>
      <line x1="640" y1="550" x2="960" y2="550" stroke="{INK}" stroke-width="6"/>
      <rect x="622" y="752" width="356" height="24" rx="6" fill="#8D6849" stroke="{INK}" stroke-width="5"/>

      <!-- Estante à direita -->
      <rect x="740" y="900" width="260" height="440" rx="8" fill="#8C6242" stroke="{INK}" stroke-width="6"/>
      <line x1="756" y1="1040" x2="984" y2="1040" stroke="{INK}" stroke-width="5"/>
      <line x1="756" y1="1180" x2="984" y2="1180" stroke="{INK}" stroke-width="5"/>
      <rect x="774" y="950" width="32" height="86" fill="#2A7B88" stroke="{INK}" stroke-width="4"/>
      <rect x="810" y="965" width="28" height="71" fill="#E88D67" stroke="{INK}" stroke-width="4"/>
      <rect x="842" y="942" width="34" height="94" fill="#F4C95D" stroke="{INK}" stroke-width="4"/>

      <!-- Cama de solteiro à esquerda -->
      <rect x="66" y="980" width="32" height="360" rx="8" fill="#7D5438" stroke="{INK}" stroke-width="6"/>
      <rect x="98" y="1090" width="440" height="250" rx="12" fill="#7D5438" stroke="{INK}" stroke-width="6"/>
      <rect x="108" y="1070" width="420" height="96" rx="16" fill="#F4EFE6" stroke="{INK}" stroke-width="5"/>
      <rect x="270" y="1084" width="262" height="164" rx="14" fill="#2A7B88" stroke="{INK}" stroke-width="5"/>
      <ellipse cx="182" cy="1082" rx="64" ry="28" fill="#FFFDF8" stroke="{INK}" stroke-width="4"/>

      <!-- Rodapé e piso madeira -->
      <rect x="0" y="1336" width="1080" height="34" fill="#634532" stroke="{INK}" stroke-width="5"/>
      <rect x="0" y="1370" width="1080" height="550" fill="#8E6C50"/>
      <ellipse cx="540" cy="1610" rx="340" ry="110" fill="#3D5A80" stroke="{INK}" stroke-width="5" opacity="0.88"/>
      <ellipse cx="540" cy="1610" rx="260" ry="78" fill="#4D6E99" stroke="{INK}" stroke-width="3" opacity="0.7"/>
    </svg>
    """,
    "rua": f"""
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
      <defs>
        <linearGradient id="skyRua" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#8DC2D9"/>
          <stop offset="65%" stop-color="#E4EEF0"/>
          <stop offset="100%" stop-color="#F7DFB9"/>
        </linearGradient>
      </defs>
      <rect width="1080" height="1360" fill="url(#skyRua)"/>
      <!-- Nuvens macias -->
      <g fill="#FFFDF8" opacity="0.92">
        <ellipse cx="220" cy="360" rx="115" ry="42"/>
        <ellipse cx="285" cy="340" rx="75" ry="38"/>
        <ellipse cx="830" cy="430" rx="125" ry="44"/>
        <ellipse cx="775" cy="410" rx="78" ry="36"/>
      </g>

      <!-- Casas de bairro ao fundo -->
      <g stroke="{INK}" stroke-width="6" stroke-linejoin="round">
        <!-- Casa esquerda -->
        <rect x="60" y="880" width="320" height="380" fill="#EFE3D2"/>
        <polygon points="34,884 220,730 406,884" fill="#D97742"/>
        <rect x="115" y="960" width="84" height="96" rx="6" fill="#9AC5D4"/>
        <rect x="242" y="1060" width="84" height="200" rx="6" fill="#8C5E3C"/>
        <!-- Casa centro-direita -->
        <rect x="440" y="910" width="310" height="350" fill="#E3D4BF"/>
        <polygon points="414,914 595,770 776,914" fill="#B84B39"/>
        <rect x="490" y="990" width="84" height="90" rx="6" fill="#9AC5D4"/>
        <rect x="615" y="990" width="84" height="90" rx="6" fill="#9AC5D4"/>
        <!-- Casa direita -->
        <rect x="810" y="850" width="250" height="410" fill="#EFE3D2"/>
        <polygon points="790,854 940,720 1090,854" fill="#3D5A80"/>
        <rect x="875" y="955" width="90" height="96" rx="6" fill="#9AC5D4"/>
      </g>

      <!-- Muros e arbustos -->
      <g stroke="{INK}" stroke-width="5">
        <rect x="0" y="1190" width="1080" height="80" fill="#D9C5A9"/>
        <ellipse cx="140" cy="1210" rx="95" ry="54" fill="#689265"/>
        <ellipse cx="420" cy="1220" rx="85" ry="48" fill="#5A8357"/>
        <ellipse cx="780" cy="1212" rx="105" ry="52" fill="#689265"/>
        <ellipse cx="990" cy="1222" rx="80" ry="46" fill="#5A8357"/>
      </g>

      <!-- Poste de luz fora do eixo central -->
      <rect x="402" y="680" width="16" height="590" fill="#2A3242" stroke="{INK}" stroke-width="5"/>
      <ellipse cx="410" cy="672" rx="34" ry="22" fill="#F4C95D" stroke="{INK}" stroke-width="5"/>

      <!-- Calçada e asfalto -->
      <rect x="0" y="1270" width="1080" height="230" fill="#DECBB0" stroke="{INK}" stroke-width="5"/>
      <g stroke="#B8A386" stroke-width="3">
        <line x1="220" y1="1270" x2="120" y2="1500"/>
        <line x1="540" y1="1270" x2="540" y2="1500"/>
        <line x1="860" y1="1270" x2="960" y2="1500"/>
      </g>
      <rect x="0" y="1500" width="1080" height="420" fill="#464B58"/>
      <line x1="0" y1="1500" x2="1080" y2="1500" stroke="{INK}" stroke-width="6"/>
      <g fill="#F4EFE6" opacity="0.72">
        <rect x="80" y="1700" width="170" height="18" rx="6"/>
        <rect x="455" y="1700" width="170" height="18" rx="6"/>
        <rect x="830" y="1700" width="170" height="18" rx="6"/>
      </g>
    </svg>
    """,
    "escola": f"""
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
      <!-- Parede de sala de aula -->
      <rect width="1080" height="1360" fill="#EFE3D2"/>
      <!-- Lambril madeira inferior -->
      <rect x="0" y="1020" width="1080" height="340" fill="#D5B287" stroke="{INK}" stroke-width="5"/>
      <g stroke="#BC976C" stroke-width="3">
        <line x1="180" y1="1020" x2="180" y2="1360"/>
        <line x1="360" y1="1020" x2="360" y2="1360"/>
        <line x1="540" y1="1020" x2="540" y2="1360"/>
        <line x1="720" y1="1020" x2="720" y2="1360"/>
        <line x1="900" y1="1020" x2="900" y2="1360"/>
      </g>

      <!-- Janelas altas à esquerda -->
      <rect x="64" y="340" width="210" height="380" rx="10" fill="#BDE0EC" stroke="{INK}" stroke-width="6"/>
      <line x1="169" y1="340" x2="169" y2="720" stroke="{INK}" stroke-width="5"/>
      <line x1="64" y1="530" x2="274" y2="530" stroke="{INK}" stroke-width="5"/>

      <!-- Quadro negro central -->
      <rect x="320" y="420" width="660" height="440" rx="12" fill="#8C5E3C" stroke="{INK}" stroke-width="7"/>
      <rect x="348" y="448" width="604" height="384" rx="6" fill="#254C3B" stroke="{INK}" stroke-width="5"/>
      <!-- Rabiscos de giz leves -->
      <g stroke="#EFE3D2" stroke-width="4" stroke-linecap="round" opacity="0.55" fill="none">
        <line x1="395" y1="520" x2="535" y2="520"/>
        <line x1="395" y1="555" x2="495" y2="555"/>
        <circle cx="810" cy="600" r="56"/>
        <line x1="810" y1="544" x2="866" y2="600"/>
      </g>
      <rect x="310" y="852" width="680" height="26" rx="6" fill="#744B2F" stroke="{INK}" stroke-width="5"/>
      <rect x="440" y="838" width="44" height="14" rx="4" fill="#FFFDF8" stroke="{INK}" stroke-width="3"/>
      <rect x="520" y="836" width="68" height="16" rx="4" fill="#D97742" stroke="{INK}" stroke-width="3"/>

      <!-- Relógio de parede acima -->
      <circle cx="540" cy="270" r="58" fill="#FFFDF8" stroke="{INK}" stroke-width="6"/>
      <line x1="540" y1="270" x2="540" y2="238" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>
      <line x1="540" y1="270" x2="572" y2="282" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>

      <!-- Mural à direita -->
      <rect x="760" y="1060" width="250" height="170" rx="10" fill="#B5895A" stroke="{INK}" stroke-width="5"/>
      <rect x="786" y="1084" width="84" height="110" fill="#F4C95D" stroke="{INK}" stroke-width="3"/>
      <rect x="894" y="1096" width="86" height="92" fill="#FFFDF8" stroke="{INK}" stroke-width="3"/>

      <!-- Rodapé e piso da sala -->
      <rect x="0" y="1336" width="1080" height="34" fill="#8C5E3C" stroke="{INK}" stroke-width="5"/>
      <rect x="0" y="1370" width="1080" height="550" fill="#C9A276"/>
      <g stroke="#AE865A" stroke-width="3" opacity="0.55">
        <line x1="0" y1="1500" x2="1080" y2="1500"/>
        <line x1="0" y1="1650" x2="1080" y2="1650"/>
        <line x1="0" y1="1810" x2="1080" y2="1810"/>
      </g>
    </svg>
    """,
    "praca": f"""
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
      <defs>
        <linearGradient id="skyPraca" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#87C3DC"/>
          <stop offset="70%" stop-color="#DCEFF4"/>
          <stop offset="100%" stop-color="#F6E9D2"/>
        </linearGradient>
      </defs>
      <rect width="1080" height="1360" fill="url(#skyPraca)"/>
      <!-- Nuvens -->
      <g fill="#FFFDF8" opacity="0.9">
        <ellipse cx="260" cy="360" rx="120" ry="44"/>
        <ellipse cx="810" cy="320" rx="135" ry="48"/>
      </g>

      <!-- Colina gramada ao fundo -->
      <path d="M 0 1080 Q 320 960 640 1035 Q 880 985 1080 1055 L 1080 1370 L 0 1370 Z" fill="#89B37D" stroke="{INK}" stroke-width="5"/>

      <!-- Árvores estilizadas à esquerda e direita -->
      <g stroke="{INK}" stroke-width="6">
        <rect x="134" y="840" width="44" height="390" rx="8" fill="#7D5438"/>
        <circle cx="156" cy="760" r="145" fill="#5B8C5A"/>
        <circle cx="90" cy="830" r="95" fill="#6D9E69"/>
        <circle cx="228" cy="825" r="95" fill="#4D794D"/>

        <rect x="890" y="860" width="44" height="370" rx="8" fill="#7D5438"/>
        <circle cx="912" cy="775" r="142" fill="#5B8C5A"/>
        <circle cx="842" cy="842" r="92" fill="#6D9E69"/>
        <circle cx="980" cy="840" r="92" fill="#4D794D"/>
      </g>

      <!-- Chafariz à esquerda-centro (mantém x=540 limpo para personagens) -->
      <ellipse cx="370" cy="1235" rx="145" ry="38" fill="#D5CCB8" stroke="{INK}" stroke-width="5"/>
      <rect x="348" y="1110" width="44" height="120" rx="8" fill="#C4B9A2" stroke="{INK}" stroke-width="5"/>
      <ellipse cx="370" cy="1112" rx="76" ry="22" fill="#8CC5DC" stroke="{INK}" stroke-width="5"/>

      <!-- Banco da praça à direita -->
      <g stroke="{INK}" stroke-width="5">
        <rect x="650" y="1145" width="230" height="58" rx="8" fill="#A66D46"/>
        <rect x="640" y="1205" width="250" height="24" rx="6" fill="#8E5835"/>
        <line x1="664" y1="1229" x2="664" y2="1295" stroke-width="8"/>
        <line x1="866" y1="1229" x2="866" y2="1295" stroke-width="8"/>
      </g>

      <!-- Piso de pedra portuguesa / calçadão -->
      <rect x="0" y="1295" width="1080" height="625" fill="#DFCEB3" stroke="{INK}" stroke-width="6"/>
      <g stroke="#C2AE8E" stroke-width="3" opacity="0.65">
        <line x1="0" y1="1430" x2="1080" y2="1430"/>
        <line x1="0" y1="1580" x2="1080" y2="1580"/>
        <line x1="0" y1="1750" x2="1080" y2="1750"/>
        <line x1="260" y1="1295" x2="120" y2="1920"/>
        <line x1="540" y1="1295" x2="540" y2="1920"/>
        <line x1="820" y1="1295" x2="960" y2="1920"/>
      </g>
    </svg>
    """,
}


def main() -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        for scene_id, svg_markup in SCENES_SVG.items():
            out_dir = SCENES_DIR / scene_id
            out_dir.mkdir(parents=True, exist_ok=True)
            out_path = out_dir / "far.png"
            html = f"""<!DOCTYPE html>
            <html>
              <body style="margin:0;padding:0;overflow:hidden;background:#000;">
                {svg_markup}
              </body>
            </html>"""
            page.set_content(html, wait_until="load")
            page.screenshot(path=str(out_path))
            print(f"[scene-builder] Generated {out_path}")
        browser.close()


if __name__ == "__main__":
    main()
