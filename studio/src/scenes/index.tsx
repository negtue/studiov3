import React from "react";
import { Img, staticFile } from "remotion";
import { INK } from "../rigs/shared";

export type SceneId =
  | "sala"
  | "cozinha"
  | "quarto"
  | "rua"
  | "escola"
  | "praca"
  | "banheiro"
  | "quintal"
  | "bairro"
  | "cidade";

export const SCENE_IDS: SceneId[] = [
  "sala",
  "cozinha",
  "quarto",
  "rua",
  "escola",
  "praca",
  "banheiro",
  "quintal",
  "bairro",
  "cidade",
];

export const SCENE_LABELS: Record<SceneId, string> = {
  sala: "Sala",
  cozinha: "Cozinha",
  quarto: "Quarto",
  rua: "Rua",
  escola: "Escola",
  praca: "Praça",
  banheiro: "Banheiro",
  quintal: "Quintal",
  bairro: "Bairro",
  cidade: "Cidade",
};

/**
 * Cenários que aceitam caminhada (fundo que rola enquanto o personagem anda).
 * Só os externos com rua/calçada fazem sentido: a cidade, o bairro e a
 * praça (a praça ganhou extensões em "O relógio parado": o dia recomeça
 * e o Guto passa duas vezes pelo mesmo banco).
 */
export type WalkableSceneId = "cidade" | "bairro" | "praca";

export interface SceneExtension {
  /** Id do trecho (nome do arquivo far.png dentro de scenes/<cena>/ext/). */
  id: string;
  /** Caminho do far.png relativo a public/ (para staticFile). */
  farPng: string;
}

/**
 * Extensões de cenário — trechos de fundo que se alinham lado a lado para
 * formar uma rua mais longa. A primeira entrada de cada lista é SEMPRE o
 * far.png base do cenário; as demais são as extensões, na ordem da caminhada.
 *
 * NÃO são SceneIds novos: são pedaços da cidade/bairro, não cenários
 * independentes. Para criar uma extensão nova, desenhe o far.png seguindo
 * as regras de alinhamento em docs/EXTENSOES-CENARIOS.md e acrescente uma
 * linha aqui.
 */
export const SCENE_EXTENSIONS: Record<WalkableSceneId, SceneExtension[]> = {
  cidade: [
    { id: "cidade", farPng: "scenes/cidade/far.png" },
    { id: "cidade-b", farPng: "scenes/cidade/ext/cidade-b.png" },
    { id: "cidade-c", farPng: "scenes/cidade/ext/cidade-c.png" },
  ],
  bairro: [
    { id: "bairro", farPng: "scenes/bairro/far.png" },
    { id: "bairro-b", farPng: "scenes/bairro/ext/bairro-b.png" },
    { id: "bairro-c", farPng: "scenes/bairro/ext/bairro-c.png" },
  ],
  praca: [
    { id: "praca", farPng: "scenes/praca/far.png" },
    // praca-b: o mesmo banco no mesmo lugar, árvores e flores diferentes —
    // a caminhada passa duas vezes pelo mesmo banco (o dia recomeça).
    // Sem chafariz (só a base tem) e sem torre (ela é mid prop, não far).
    { id: "praca-b", farPng: "scenes/praca/ext/praca-b.png" },
  ],
};

export interface SceneLayerOptions {
  /** Frame counter for subtle ambient props in mid/fg layers. */
  frame?: number;
  /** Optional evening tint (e.g. "warm" or "night"). "noite" (noite forte) não
      tinta o far — o véu de quadro inteiro + estrelas + lua ficam no PilotoV3. */
  mood?: "warm" | "night" | "tense" | "noite";
  /**
   * Relógio da história (torre da praça / parede da sala): false = parado
   * às 3h, true = ponteiros andando a partir das 3h. Só os cenários com
   * relógio em código (praça, sala) usam isto.
   */
  clockRunning?: boolean;
  /** Frame local do corte (0 no início do corte que liga o relógio). */
  clockFrame?: number;
  /** Chuva na janela do quarto (M3): só renderiza RainStreaks quando true (padrão true). */
  rain?: boolean;
  /** Dispositivo K1 de enquadramento ("porta-moldura" / "empilhado"). */
  framing?: "padrao" | "porta-moldura" | "empilhado";
}

/** Opções do relógio em código (mesmo par de SceneLayerOptions). */
export interface ClockOpts {
  running?: boolean;
  localFrame?: number;
}

/**
 * Ponteiros do relógio da história. Parado: minutos no 12, horas no 3
 * (parou às três da tarde). Andando: o ponteiro dos minutos varre 0,4° por
 * frame a partir do 12 e o das horas acompanha (1/12 disso) — devagar o
 * bastante para ser relógio, rápido o bastante para se ver andando num
 * corte de 2 s. `localFrame` é o frame dentro do corte que ligou o relógio.
 */
export function clockHandAngles(
  running: boolean,
  localFrame: number,
): { minDeg: number; hourDeg: number } {
  const minDeg = running ? localFrame * 0.4 : 0;
  return { minDeg, hourDeg: 90 + minDeg / 12 };
}

/** Mostrador redondo S2 (fundo branco, traço INK, 12 marcadores, ponteiros). */
function ClockFace({
  cx,
  cy,
  r,
  running,
  localFrame,
}: {
  cx: number;
  cy: number;
  r: number;
  running: boolean;
  localFrame: number;
}): React.ReactNode {
  const { minDeg, hourDeg } = clockHandAngles(running, localFrame);
  const rad = (d: number) => (d * Math.PI) / 180;
  const minLen = r * 0.72;
  const hourLen = r * 0.48;
  const minX = cx + minLen * Math.sin(rad(minDeg));
  const minY = cy - minLen * Math.cos(rad(minDeg));
  const hourX = cx + hourLen * Math.sin(rad(hourDeg));
  const hourY = cy - hourLen * Math.cos(rad(hourDeg));
  const ticks = [];
  for (let i = 0; i < 12; i++) {
    const a = rad(i * 30);
    const major = i % 3 === 0;
    const r1 = r - (major ? 16 : 10);
    const r2 = r - 4;
    ticks.push(
      <line
        key={i}
        x1={cx + r1 * Math.sin(a)}
        y1={cy - r1 * Math.cos(a)}
        x2={cx + r2 * Math.sin(a)}
        y2={cy - r2 * Math.cos(a)}
        stroke={INK}
        strokeWidth={major ? 5 : 3}
        strokeLinecap="round"
      />,
    );
  }
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#FFFDF8" stroke={INK} strokeWidth={6} />
      {ticks}
      <line x1={cx} y1={cy} x2={hourX} y2={hourY} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={minX} y2={minY} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={6} fill={INK} />
    </g>
  );
}

/**
 * Torre do relógio da praça (mid prop, em código — o far.png da praça não
 * tem torre). Pedra bege, telhado vermelho, mostrador branco às 3h quando
 * parado. Ela é desenhada PEQUENA e LONGE (escala 0,6, base em y=1080,
 * corpo em x 705–785, na grama distante): a torre fica no FUNDO, com
 * 100 px livres até a taça do chafariz (que termina em x≈605) e longe
 * das copas da direita (x≥794). Mostrador legível mesmo menor
 * (r≈50 no palco, ~65 px de raio na tela em zoom 1,3).
 *
 * v3 — a base da torre flutuava no céu no quadro v2 (medido: céu
 * #A8D1E3 direto abaixo da porta). Causa raiz: a torre vive no mid
 * (parallax 1,0×) e o chão onde ela pisaria vive no far (0,6×) — sob
 * zoom/pan os dois se separam e o chão some debaixo dela. A primeira
 * tentativa (um morro-elipse neste <g>) aterrou a torre mas virou um
 * "ovo verde" flutuando na frente do chafariz — elipse estreita e
 * alta demais, com a base terminando no ar. A correção certa está no
 * v4 (cenário por código, 2026-12-10) — o chão onde a torre pisa saiu
 * do far.png e foi para o mid, no mesmo SVG que a torre (PracaCodeMid):
 * horizonte em y=900, grama distante 900–1240, base da torre em y=1080.
 * O morro do far.png (v3) ficou obsoleto nos cortes estáticos — o far
 * da praça agora é só céu em código. O WalkStrip continua usando o
 * renderMidProp + faixa PNG, não o PracaCodeMid.
 *
 */
function TowerClock({ running, localFrame }: { running: boolean; localFrame: number }): React.ReactNode {
  return (
    <g transform="translate(148,144) scale(0.6)" stroke={INK} strokeWidth={6} strokeLinejoin="round">
      {/* Corpo da torre */}
      <rect x="928" y="660" width="134" height="900" fill="#D9C49A" />
      <line x1="928" y1="1000" x2="1062" y2="1000" stroke="#B49B6B" strokeWidth={3} />
      <line x1="928" y1="1300" x2="1062" y2="1300" stroke="#B49B6B" strokeWidth={3} />
      {/* Telhado + pináculo */}
      <polygon points="920,660 1070,660 995,530" fill="#B84B39" />
      <circle cx="995" cy="520" r="10" fill="#F4C95D" />
      {/* Janelinha em arco */}
      <rect x="975" y="1080" width="40" height="70" rx="20" fill="#5A7A8C" />
      {/* Porta em arco na base */}
      <path d="M 968 1560 L 968 1450 A 27 27 0 0 1 1022 1450 L 1022 1560 Z" fill="#7D5438" />
      <ClockFace cx={995} cy={800} r={84} running={running} localFrame={localFrame} />
    </g>
  );
}

/** Folhas caindo (mid, em código): 10 folhas em loop, 60 px/s. `seed` desloca por cena. Densidade subida no passe de movimento (2026-12-10): 6 folhas a 45 px/s somiam no quadro — o cenário precisa de mais coisas se mexendo juntas. */
function FallingLeaves({ frame, seed = 0 }: { frame: number; seed?: number }): React.ReactNode {
  const leaves = [
    { x: 300, off: 0, c: "#6D9E69" },
    { x: 480, off: 130, c: "#F4C95D" },
    { x: 650, off: 260, c: "#B84B39" },
    { x: 180, off: 380, c: "#5B8C5A" },
    { x: 780, off: 90, c: "#F4C95D" },
    { x: 880, off: 310, c: "#6D9E69" },
    { x: 120, off: 200, c: "#B84B39" },
    { x: 560, off: 450, c: "#5B8C5A" },
    { x: 940, off: 40, c: "#F4C95D" },
    { x: 720, off: 500, c: "#6D9E69" },
  ];
  return (
    <g>
      {leaves.map((l, i) => {
        const y = 950 + ((frame * 2.0 + l.off + seed * 173) % 520);
        const x = ((l.x + seed * 97) % 1080) + Math.sin(frame * 0.05 + i * 1.7 + seed) * 24;
        const rot = Math.sin(frame * 0.04 + i) * 25;
        return (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx={13}
            ry={7}
            fill={l.c}
            stroke={INK}
            strokeWidth={3}
            transform={`rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`}
          />
        );
      })}
    </g>
  );
}

/**
 * Nuvens da praça em código (camada FAR — ficam atrás de tudo e andam a
 * 0,6× com o parallax). O far.png tem nuvens pintadas e paradas; estas
 * duas derivam devagar (7,5 px/s e 5,4 px/s) por cima do céu — o céu da
 * praça não é papel de parede. `width` é a largura da faixa (1080 num
 * corte parado, a largura da faixa no WalkStrip).
 */
export const PracaClouds: React.FC<{ frame: number; width?: number }> = ({
  frame,
  width = 1080,
}) => {
  const span = width + 360;
  const x1 = ((100 + frame * 0.45) % span) - 180;
  const x2 = ((700 + frame * 0.32) % span) - 180;
  return (
    <svg
      viewBox={`0 0 ${width} 1920`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <g fill="#FFFFFF">
        <ellipse cx={x1} cy={118} rx={130} ry={34} />
        <ellipse cx={x1 + 85} cy={100} rx={90} ry={30} />
        <ellipse cx={x2} cy={420} rx={150} ry={38} />
        <ellipse cx={x2 + 95} cy={402} rx={95} ry={32} />
      </g>
    </svg>
  );
};

/**
 * Nuvens em código (genéricas): o céu se move em TODOS os cenários
 * externos, não só na praça (lote vida, A5). Duas nuvens em velocidades
 * diferentes, em loop contínuo — nunca param. `y1`/`y2` são as alturas das
 * duas nuvens; `seed` desloca a fase por cena.
 */
export const DriftingClouds: React.FC<{
  frame: number;
  y1?: number;
  y2?: number;
  seed?: number;
  /** Largura da faixa (1080 num corte parado; a largura da faixa no WalkStrip). */
  width?: number;
}> = ({ frame, y1 = 200, y2 = 420, seed = 0, width = 1080 }) => {
  const span = width + 360;
  const x1 = ((100 + seed * 137 + frame * 1.1) % span) - 180;
  const x2 = ((700 + seed * 211 + frame * 0.85) % span) - 180;
  return (
    <svg
      viewBox={`0 0 ${width} 1920`}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <g fill="#FFFFFF">
        <ellipse cx={x1} cy={y1} rx={130} ry={34} />
        <ellipse cx={x1 + 85} cy={y1 - 18} rx={90} ry={30} />
        <ellipse cx={x2} cy={y2} rx={150} ry={38} />
        <ellipse cx={x2 + 95} cy={y2 - 18} rx={95} ry={32} />
      </g>
    </svg>
  );
};

/**
 * Nuvens DENTRO da janela (cenários internos): a janela pintada no
 * far.png tem nuvens paradas; estas derivam por trás do vidro, recortadas
 * pelo retângulo do vidro — a luz da janela vive. `id` tem que ser único
 * por uso (clipPath do SVG).
 */
function WindowClouds({
  frame,
  id,
  x,
  y,
  w,
  h,
}: {
  frame: number;
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}): React.ReactNode {
  const span = w + 220;
  const cx1 = x - 110 + ((frame * 0.35) % span);
  const cx2 = x - 60 + ((140 + frame * 0.26) % span);
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <defs>
        <clipPath id={id}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`} fill="#FFFFFF">
        <ellipse cx={cx1} cy={y + h * 0.3} rx={95} ry={26} />
        <ellipse cx={cx1 + 60} cy={y + h * 0.3 - 14} rx={64} ry={22} />
        <ellipse cx={cx2} cy={y + h * 0.62} rx={110} ry={30} />
        <ellipse cx={cx2 + 70} cy={y + h * 0.62 - 16} rx={70} ry={24} />
      </g>
    </svg>
  );
}

/**
 * Mancha de luz da janela (luz que muda): um feixe quente translúcido no
 * chão/parede que deriva devagar em x e respira em opacidade — a luz do
 * sol entrando pela janela nunca fica parada. Opacidade baixa (≤0,14)
 * para não brigar com os móveis pintados.
 */
function LightPatch({
  frame,
  x,
  y,
  w,
  h,
  seed = 0,
}: {
  frame: number;
  x: number;
  y: number;
  w: number;
  h: number;
  seed?: number;
}): React.ReactNode {
  const dx = Math.sin(frame * 0.012 + seed) * 40;
  const op = 0.12 + Math.sin(frame * 0.02 + seed * 2) * 0.06;
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <polygon
        points={`${x + dx},${y} ${x + w + dx},${y} ${x + w + 60 + dx},${y + h} ${x - 40 + dx},${y + h}`}
        fill="#F4C95D"
        opacity={op}
      />
    </svg>
  );
}

/** Poeira dourada/pálida deriva na luz (genérica; a sala já tinha a sua). */
function DustMotes({
  frame,
  x0,
  y0,
  w,
  h,
  color = "#F4C95D",
  seed = 0,
}: {
  frame: number;
  x0: number;
  y0: number;
  w: number;
  h: number;
  color?: string;
  seed?: number;
}): React.ReactNode {
  const motes = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const mx = x0 + ((i * 53 + seed * 29) % w) + Math.sin(frame * 0.03 + i * 1.9 + seed) * 20;
    const my = y0 + ((i * 67 + seed * 41) % h) + Math.cos(frame * 0.023 + i * 2.1 + seed) * 14;
    return (
      <circle key={i} cx={mx} cy={my} r={5 + (i % 2) * 3} fill={color} opacity="0.55" />
    );
  });
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {motes}
    </svg>
  );
}

/**
 * Vapor subindo da panela (cozinha): 3 filetes ondulados que sobem em
 * loop contínuo — cada um nasce embaixo, sobe ~140 px e some, e o próximo
 * já está subindo. Nunca há um instante sem vapor.
 */
function Steam({ frame, x, y }: { frame: number; x: number; y: number }): React.ReactNode {
  const wisps = [0, 1, 2].map((i) => {
    const ph = (frame * 0.02 + i / 3) % 1; // 0→1 em ~50 frames, defasado
    const wy = y - ph * 140;
    const wx = x + Math.sin(ph * 5 + i * 2) * 12 + (i - 1) * 16;
    const op = ph < 0.15 ? ph / 0.15 : 1 - (ph - 0.15) / 0.85;
    return (
      <path
        key={i}
        d={`M ${wx} ${wy} q 10 -14 0 -28 q -10 -14 0 -28`}
        fill="none"
        stroke="#FFFDF8"
        strokeWidth={7}
        strokeLinecap="round"
        opacity={(op * 0.75).toFixed(2)}
      />
    );
  });
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {wisps}
    </svg>
  );
}

/**
 * Chuva na janela do quarto (noite): filetes diagonais caindo em loop
 * dentro do vidro — por cima da chuva pintada no far.png, que é parada.
 */
function RainStreaks({
  frame,
  x,
  y,
  w,
  h,
  id,
}: {
  frame: number;
  x: number;
  y: number;
  w: number;
  h: number;
  id?: string;
}): React.ReactNode {
  const autoId = React.useId();
  const clipId = id ?? autoId;
  const drops = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const dx = x + ((i * 47 + 20) % w);
    const dy = y + ((frame * 3.2 + i * 83) % h);
    return (
      <line
        key={i}
        x1={dx}
        y1={dy}
        x2={dx - 9}
        y2={dy + 34}
        stroke="#9FC3D9"
        strokeWidth={4}
        strokeLinecap="round"
        opacity="0.8"
      />
    );
  });
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={x} y={y} width={w} height={h} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>{drops}</g>
    </svg>
  );
}

/**
 * Nuvem passando na lua (quarto, noite): uma elipse escura translúcida
 * deriva devagar sobre a lua e o brilho da lua pulsa — o céu noturno vive.
 */
function MoonDrift({ frame, cx, cy }: { frame: number; cx: number; cy: number }): React.ReactNode {
  const span = 560;
  const mx = cx - 280 + ((frame * 0.35) % span);
  const glow = 0.16 + Math.sin(frame * 0.05) * 0.05;
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <circle cx={cx} cy={cy} r={86} fill="#E8E4D8" opacity={glow} />
      <ellipse cx={mx} cy={cy - 10} rx={120} ry={42} fill="#262348" opacity="0.55" />
      <ellipse cx={mx + 90} cy={cy + 26} rx={80} ry={30} fill="#262348" opacity="0.45" />
    </svg>
  );
}

/**
 * Pássaro cruzando o céu (rua/bairro/cidade): um "v" pequeno que atravessa
 * o quadro em ~20 s e volta — o céu tem vida além das nuvens.
 */
function FlyingBird({ frame, seed = 0 }: { frame: number; seed?: number }): React.ReactNode {
  const span = 1400;
  const bx = ((frame * 1.3 + seed * 500) % span) - 160;
  const by = 300 + seed * 60 + Math.sin(frame * 0.04 + seed) * 18;
  const flap = Math.sin(frame * 0.35) * 6;
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <path
        d={`M ${bx - 16} ${by + flap} Q ${bx - 6} ${by - 10} ${bx} ${by} Q ${bx + 6} ${by - 10} ${bx + 16} ${by + flap}`}
        fill="none"
        stroke={INK}
        strokeWidth={5}
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Flores balançando (bairro, mid): cabeças coloridas na faixa de grama
 * (palco y ~1250) que balançam devagar com o vento — cada uma com a sua
 * fase, em loop contínuo. Ficam atrás do personagem (midProp vem antes
 * do elenco) e na frente da grama pintada.
 */
function SwayingFlowers({ frame }: { frame: number }): React.ReactNode {
  const flowers = [
    { x: 120, c: "#F4C95D" },
    { x: 260, c: "#B84B39" },
    { x: 430, c: "#E87A90" },
    { x: 620, c: "#FFFDF8" },
    { x: 780, c: "#F4C95D" },
    { x: 940, c: "#B84B39" },
  ];
  return (
    <g>
      {flowers.map((f, i) => {
        const sway = Math.sin(frame * 0.06 + i * 1.4) * 10;
        const bob = Math.cos(frame * 0.045 + i) * 3;
        return (
          <g key={i}>
            <line x1={f.x} y1={1302} x2={f.x + sway} y2={1268 + bob} stroke="#4A7A4A" strokeWidth={4} strokeLinecap="round" />
            <circle cx={f.x + sway} cy={1262 + bob} r={9} fill={f.c} stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
    </g>
  );
}

/**
 * Gotas do chafariz (praça): pingos que sobem e caem sobre a taça em loop
 * contínuo + brilho da água pulsando — a água do chafariz se move.
 */
function FountainDrops({ frame }: { frame: number }): React.ReactNode {
  const drops = [0, 1, 2, 3].map((i) => {
    const ph = (frame * 0.03 + i / 4) % 1;
    const dx = 560 + (i % 2 === 0 ? -1 : 1) * (26 + ph * 34);
    const dy = 800 + ph * 90;
    return (
      <circle
        key={i}
        cx={dx}
        cy={dy}
        r={5}
        fill="#BFE3F2"
        stroke={INK}
        strokeWidth={2.5}
        opacity={(0.9 * (1 - ph)).toFixed(2)}
      />
    );
  });
  const shimmer = 0.5 + Math.sin(frame * 0.09) * 0.2;
  return (
    <g>
      <ellipse cx="560" cy="1248" rx="290" ry="55" fill="#FFFFFF" opacity={(shimmer * 0.25).toFixed(2)} />
      {drops}
    </g>
  );
}

/**
 * Praça EM CÓDIGO (v4 — teste do cenário por código, pedido do Adeni
 * 2026-12-10 16:31). v1→v3 falharam do mesmo jeito: a torre vive no mid
 * (parallax 1,0×) e o chão onde ela pisaria vivia no far (0,6×) — sob
 * zoom/pan os dois se separam e a torre flutua; o remendo v3 (morro no
 * far.png) virou um domo íngreme e o horizonte continuou inexistente.
 *
 * A correção é arquitetural, não de posição: horizonte + chão + torre +
 * chafariz + árvores + bancos vivem TODOS no MESMO SVG da camada mid
 * (1,0×). A torre não pode mais se separar do chão porque ela é desenhada
 * EM CIMA do chão que ela pisa — não há duas camadas para divergir.
 * O far vira só céu + nuvens (uniforme: sem costura visível com o mid).
 *
 * Geometria (palco 1080×1920, corte 1: zoom 1,3 / panY 280):
 * - HORIZONTE: UMA linha reta em y=900, de ponta a ponta (céu acima,
 *   chão abaixo). Árvores, torre e coluna do chafariz cruzam a linha
 *   na vertical — como na vida real — mas a linha em si é única.
 * - A torre (TowerClock, base em y=1080) pisa na grama distante
 *   (900–1240), 180 px abaixo do horizonte, longe do banco direito
 *   (x≥820) e das copas da direita (v5: começam em x 900/925, 115 px
 *   livres — na v4 começavam em 842 e o Adeni lia a torre "em cima
 *   da árvore"). v6: coluna do chafariz em x 544–576, taça até x 640
 *   (65 px livres da torre); Guto com stageLeft 20 (cabeça em
 *   x 190–410) para a bacia (centro x 560) ler inteira; bancos
 *   x 190–410 e 660–880, inteiros no quadro; poste no lado direito
 *   (x 830), longe da cabeça do Guto.
 * - Chafariz no meio (bacia cy 1248), Guto na frente (pés ~1560) com
 *   ~265 px de pavimento vazio entre os pés e a borda da bacia.
 * - Pavimento 1430–1920 com ladrilhos em recuo (linhas que se abrem
 *   para baixo) + sombra de contato do rig sob os pés do Guto.
 *
 * Só o caminho estático (buildSceneLayers) usa isto. O WalkStrip
 * continua com renderMidProp + faixa PNG (o corte de caminhada já foi
 * rejeitado pelo Adeni; mexer nele é outro trabalho).
 */
export function PracaCodeMid({
  frame,
  running,
  localFrame,
}: {
  frame: number;
  running: boolean;
  localFrame: number;
}): React.ReactNode {
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {/* --- CHÃO: grama distante, grama da frente, pavimento --- */}
      <rect x="0" y="900" width="1080" height="340" fill="#6D9E69" />
      <rect x="0" y="1240" width="1080" height="190" fill="#89B37D" />
      <rect x="0" y="1430" width="1080" height="490" fill="#DCC9A3" />
      {/* Horizonte: UMA linha reta, de ponta a ponta. */}
      <line x1="0" y1="900" x2="1080" y2="900" stroke={INK} strokeWidth={5} />
      {/* Ladrilhos em recuo: horizontais mais espaçadas para baixo,
          verticais que se abrem para baixo. */}
      <g stroke="#C2AC7E" strokeWidth={4}>
        <line x1="0" y1="1540" x2="1080" y2="1540" />
        <line x1="0" y1="1670" x2="1080" y2="1670" />
        <line x1="0" y1="1810" x2="1080" y2="1810" />
        <line x1="300" y1="1430" x2="180" y2="1920" />
        <line x1="540" y1="1430" x2="540" y2="1920" />
        <line x1="780" y1="1430" x2="900" y2="1920" />
      </g>

      {/* --- CHAFARIZ (meio): círculo pavimentado, bacia, coluna, taça.
           v5 — o grupo foi para a DIREITA (translate +60): na v4 a
           coluna (palco x 444–476) caía atrás da cabeça do Guto
           (palco x 323–537) e sumia entre y 1040–1155 — a taça virava
           um "prato flutuante". v6 — o grupo voltou 40 px para a
           ESQUERDA (translate +20) e a taça encolheu (rx 95→80): a
           taça agora termina em x 640, com 65 px livres até a torre
           (x 705) — na v5 eram ~15 px. A coluna ficou em x 544–576,
           longe da cabeça do Guto (v6: cabeça em x 190–410 com
           stageLeft 20). A coluna é visível do horizonte à bacia. --- */}
      <g transform="translate(20,0)">
        <ellipse cx="540" cy="1300" rx="380" ry="26" fill="#2A2622" opacity="0.16" />
        <ellipse cx="540" cy="1296" rx="370" ry="50" fill="#E8DCC0" stroke={INK} strokeWidth={5} />
        <rect x="524" y="900" width="32" height="352" fill="#D9C49A" stroke={INK} strokeWidth={5} />
        <ellipse cx="540" cy="1252" rx="310" ry="64" fill="#E8DCC0" stroke={INK} strokeWidth={6} />
        <ellipse cx="540" cy="1248" rx="290" ry="55" fill="#BFE3F2" stroke={INK} strokeWidth={5} />
        <rect x="532" y="798" width="16" height="92" fill="#D9C49A" stroke={INK} strokeWidth={5} />
        <ellipse cx="540" cy="888" rx="80" ry="32" fill="#E8DCC0" stroke={INK} strokeWidth={6} />
        <ellipse cx="540" cy="884" rx="70" ry="26" fill="#BFE3F2" stroke={INK} strokeWidth={5} />
        <circle cx="540" cy="790" r="14" fill="#F4C95D" stroke={INK} strokeWidth={5} />
        <g stroke="#7FB8D9" strokeWidth={4} fill="none">
          <path d="M 540 888 Q 470 1010 450 1190" />
          <path d="M 540 888 Q 610 1010 630 1190" />
        </g>
        <g stroke="#7FB8D9" strokeWidth={3} opacity="0.7">
          <line x1="470" y1="920" x2="470" y2="1200" />
          <line x1="610" y1="920" x2="610" y2="1200" />
        </g>
      </g>

      {/* --- ÁRVORES DE TRÁS (base na grama distante) --- */}
      <g stroke={INK} strokeWidth={5}>
        <rect x="288" y="960" width="26" height="280" fill="#7D5438" />
        <circle cx="300" cy="900" r="108" fill="#5B8C5A" />
        <circle cx="222" cy="960" r="72" fill="#6D9E69" />
        <circle cx="382" cy="960" r="76" fill="#4A7A4A" />
        {/* Árvore de trás direita afastada da torre (v5): a copa começava
            em x 842, a 57 px da torre — o Adeni lia a torre "em cima da
            árvore". Agora a copa começa em x 900 (115 px livres). */}
        <rect x="978" y="960" width="26" height="280" fill="#7D5438" />
        <circle cx="990" cy="900" r="90" fill="#5B8C5A" />
        <circle cx="915" cy="960" r="65" fill="#6D9E69" />
        <circle cx="1065" cy="960" r="60" fill="#4A7A4A" />
      </g>

      {/* --- TORRE DO RELÓGIO: pisa na grama distante (base y=1080),
           no mesmo SVG que o chão — não há como flutuar. --- */}
      <TowerClock running={running} localFrame={localFrame} />

      {/* --- ÁRVORES DA FRENTE (cantos, base na grama da frente) --- */}
      <g stroke={INK} strokeWidth={5}>
        <rect x="104" y="1020" width="30" height="320" fill="#7D5438" />
        <circle cx="120" cy="940" r="140" fill="#5B8C5A" />
        <circle cx="32" cy="1010" r="88" fill="#6D9E69" />
        <circle cx="212" cy="1010" r="92" fill="#4A7A4A" />
        {/* Árvore da frente direita afastada da torre (v5): copa em x 925
            (140 px livres da torre, que termina em 785). */}
        <rect x="1026" y="1020" width="30" height="320" fill="#7D5438" />
        <circle cx="1040" cy="940" r="115" fill="#5B8C5A" />
        <circle cx="955" cy="1010" r="80" fill="#6D9E69" />
        <circle cx="1120" cy="1010" r="75" fill="#4A7A4A" />
      </g>

      {/* --- POSTE (base na grama da frente, fora do Guto e da torre).
           v5: só o poste esquerdo — o direito (x 880) cruzaria a bacia
           do chafariz, que agora vai até x 910. v6: o poste foi para o
           LADO DIREITO (x 830, topo em y 1020): na v5 o topo amarelo
           (tela x 166–237) caía colado na cabeça do Guto — o Adeni
           pediu para afastar. Agora ele fica entre a torre (termina
           em 785) e a copa da direita (começa em ~864 na altura do
           topo), atrás do banco direito, longe da cabeça. --- */}
      <g stroke={INK} strokeWidth={5}>
        <line x1="830" y1="1040" x2="830" y2="1340" strokeWidth={7} strokeLinecap="round" />
        <ellipse cx="830" cy="1020" rx="34" ry="18" fill="#F4C95D" />
      </g>

      {/* --- BANCOS: v5 — desceram para o chão. Na v4 o assento estava em
           y 1290, em cima da borda da bacia (fundo y 1316), e as pernas
           terminavam em y 1380 no meio da grama: liam-se flutuando sobre
           o chafariz. Agora o assento está em y 1400 e as pernas vão até
           y 1480, pisando no pavimento (começa em 1430). v6 — os dois
           bancos vieram para DENTRO do quadro: na v5 o esquerdo começava
           em palco x 130 (tela x 7 — cortado na borda) e o direito
           terminava em 940 (tela x 1060 — cortado). Agora esquerdo
           x 190–410 (tela 85–371) e direito x 660–880 (tela 696–982),
           inteiros dentro do quadro no zoom 1,3. --- */}
      <g stroke={INK} strokeWidth={5}>
        <rect x="190" y="1362" width="220" height="18" fill="#B5895A" />
        <rect x="190" y="1400" width="220" height="22" rx="8" fill="#B5895A" />
        <line x1="220" y1="1422" x2="212" y2="1480" strokeWidth={7} strokeLinecap="round" />
        <line x1="380" y1="1422" x2="388" y2="1480" strokeWidth={7} strokeLinecap="round" />
        <rect x="660" y="1362" width="220" height="18" fill="#B5895A" />
        <rect x="660" y="1400" width="220" height="22" rx="8" fill="#B5895A" />
        <line x1="690" y1="1422" x2="682" y2="1480" strokeWidth={7} strokeLinecap="round" />
        <line x1="850" y1="1422" x2="858" y2="1480" strokeWidth={7} strokeLinecap="round" />
      </g>

      {/* --- ARBUSTOS E FLORES --- */}
      <g stroke={INK} strokeWidth={5}>
        <ellipse cx="120" cy="1390" rx="70" ry="30" fill="#5B8C5A" />
        <ellipse cx="960" cy="1390" rx="70" ry="30" fill="#5B8C5A" />
        <circle cx="200" cy="1200" r="8" fill="#F4C95D" strokeWidth={3} />
        <circle cx="850" cy="1180" r="8" fill="#B84B39" strokeWidth={3} />
        <circle cx="180" cy="1445" r="8" fill="#E87A90" strokeWidth={3} />
        <circle cx="920" cy="1450" r="8" fill="#F4C95D" strokeWidth={3} />
      </g>

      {/* Folhas caindo (mesmo componente do far.png antigo). */}
      <FallingLeaves frame={frame} />
      {/* Água do chafariz viva (lote vida, A5): gotas + brilho da água. */}
      <FountainDrops frame={frame} />
    </svg>
  );
}

export interface SceneLayers {
  /** Far background PNG layer (0.7x parallax). */
  farLayer: React.ReactNode;
  /** Midground ground + character slot + scene furniture (1.0x). */
  midLayer: React.ReactNode;
  /** Foreground framing silhouettes/vignette (1.15x, never obscures faces). */
  fgLayer: React.ReactNode;
}

/**
 * Primitiva K1 "porta-moldura" (Vitinho): moldura escura de parede interior
 * + folha da porta entreaberta à esquerda — o exterior é visto através da
 * abertura, criando profundidade imediata no fg (1,15×) sem tampar o centro.
 */
export function DoorwayFrameFg({ frame = 0 }: { frame?: number }): React.ReactNode {
  const leafSway = Math.sin(frame * 0.03) * 0.8;
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {/* Paredes do interior nas bordas do quadro */}
      <rect x="0" y="0" width="135" height="1920" fill="#241C19" stroke={INK} strokeWidth={6} />
      <rect x="945" y="0" width="135" height="1920" fill="#241C19" stroke={INK} strokeWidth={6} />
      <rect x="0" y="0" width="1080" height="215" fill="#241C19" stroke={INK} strokeWidth={6} />
      {/* Batente de madeira da porta */}
      <path
        d="M 118 215 L 962 215 L 962 1920 L 928 1920 L 928 248 L 152 248 L 152 1920 L 118 1920 Z"
        fill="#5C4033"
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {/* Folha de porta entreaberta na esquerda com maçaneta amarela */}
      <g transform={`translate(152 248) skewY(${(-6 + leafSway).toFixed(2)})`}>
        <rect x="0" y="0" width="104" height="1672" fill="#7A5643" stroke={INK} strokeWidth={6} />
        <rect x="18" y="90" width="68" height="460" rx="8" fill="#684838" stroke={INK} strokeWidth={4} />
        <rect x="18" y="620" width="68" height="620" rx="8" fill="#684838" stroke={INK} strokeWidth={4} />
        <circle cx="84" cy="790" r="13" fill="#F4C95D" stroke={INK} strokeWidth={4} />
      </g>
      {/* Sombra sutil de soleira */}
      <rect x="152" y="1855" width="776" height="65" fill="rgba(20, 15, 12, 0.22)" />
    </svg>
  );
}

/**
 * Primitiva K1 "empilhado" (Vitinho): plano aberto de casas coloridas
 * empilhadas no morro em 3 patamares ligados por escadaria sinuosa de pedra,
 * com figuras nas portas/janelas.
 */
export function StackedHillMid({
  frame = 0,
  night = false,
}: {
  frame?: number;
  night?: boolean;
}): React.ReactNode {
  const winColor = night ? "#FFD84D" : "#BFE3F2";
  const sway = Math.sin(frame * 0.04) * 2;
  const houses = [
    { x: 110, y: 540, w: 170, h: 150, wall: "#D9825B", roof: "#7A3E2D" },
    { x: 340, y: 490, w: 190, h: 170, wall: "#E6B86A", roof: "#8C4A33" },
    { x: 610, y: 510, w: 180, h: 160, wall: "#7FA69B", roof: "#3F5E55" },
    { x: 820, y: 560, w: 165, h: 145, wall: "#C97B84", roof: "#6E353F" },
    { x: 70, y: 740, w: 185, h: 165, wall: "#8CA3C4", roof: "#3E4F6B" },
    { x: 520, y: 720, w: 205, h: 175, wall: "#E29578", roof: "#844332" },
    { x: 785, y: 745, w: 190, h: 160, wall: "#E6C77A", roof: "#7D5D28" },
  ];

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {/* Colinas em patamares */}
      <path d="M 0 650 Q 280 580 560 630 Q 840 680 1080 610 L 1080 1080 L 0 1080 Z" fill="#5B8C5A" stroke={INK} strokeWidth={5} />
      <path d="M 0 850 Q 320 790 640 845 Q 890 885 1080 825 L 1080 1160 L 0 1160 Z" fill="#6D9E69" stroke={INK} strokeWidth={5} />

      {/* Casas empilhadas no morro */}
      {houses.map((h, idx) => (
        <g key={idx}>
          <rect x={h.x} y={h.y} width={h.w} height={h.h} rx="8" fill={h.wall} stroke={INK} strokeWidth={5} />
          <polygon
            points={`${h.x - 16},${h.y + 4} ${h.x + h.w / 2},${h.y - 54} ${h.x + h.w + 16},${h.y + 4}`}
            fill={h.roof}
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <rect x={h.x + 26} y={h.y + 34} width="42" height="44" rx="6" fill={winColor} stroke={INK} strokeWidth={4} />
          <rect x={h.x + h.w - 68} y={h.y + 34} width="42" height="44" rx="6" fill={winColor} stroke={INK} strokeWidth={4} />
          {/* Figura na janela em casas alternadas */}
          {idx % 2 === 0 && (
            <circle
              cx={h.x + 47}
              cy={h.y + 56 + (idx === 2 ? sway * 0.4 : 0)}
              r="11"
              fill="#3A251B"
            />
          )}
          <rect x={h.x + h.w / 2 - 20} y={h.y + h.h - 62} width="40" height="62" rx="6" fill="#5C4033" stroke={INK} strokeWidth={4} />
        </g>
      ))}

      {/* Escadaria sinuosa ligando os patamares */}
      <path
        d="M 410 660 Q 470 760 400 880 Q 345 975 450 1070 L 535 1070 Q 430 975 485 880 Q 555 760 495 660 Z"
        fill="#DCC9A3"
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      {[695, 735, 775, 815, 855, 905, 955, 1005].map((sy, i) => (
        <line
          key={sy}
          x1={420 + (i % 2) * 14}
          y1={sy}
          x2={500 + (i % 2) * 14}
          y2={sy}
          stroke="#B5A078"
          strokeWidth={4}
        />
      ))}
    </svg>
  );
}

/**
 * Builds the 3-layer S2 stack for any of the 10 channel scenes.
 * Keeps `far.png` decoupled in `public/scenes/<id>/far.png` so illustrations
 * can be upgraded seamlessly without altering composition timing.
 */
export function buildSceneLayers(
  sceneId: SceneId,
  charsNode: React.ReactNode,
  opts: SceneLayerOptions = {},
): SceneLayers {
  const { frame = 0, mood = "warm" } = opts;

  const farLayer = (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {sceneId === "praca" ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#A8D1E3",
            pointerEvents: "none",
          }}
        />
      ) : (
        <Img
          src={staticFile(`scenes/${sceneId}/far.png`)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      )}
      {/* Nuvens em código na praça: o céu se move (a far.png tem nuvens pintadas e paradas). */}
      {sceneId === "praca" && <PracaClouds frame={frame} />}
      {/* VIDA AMBIENTE NA CAMADA FAR (lote vida, A5 — adendo 2026-12-10:
          cada cena tem PELO MENOS 2 elementos ambientes em movimento
          contínuo, somados aos do mid: em qualquer trecho de 3 s, cenário
          + personagem + câmera se movem JUNTOS. O far.png é uma imagem
          parada — a vida vem destes desenhos em código por cima dele.
          Sala: nuvens na janela + mancha de luz no chão (+ poeira no mid).
          Cozinha: nuvens na janela + luz no chão (+ vapor no mid).
          Quarto: chuva na janela + nuvem na lua (+ poeira e lamparina no mid).
          Rua/bairro/cidade/quintal: nuvens no céu + pássaro (+ folhas no mid).
          Escola/banheiro: mancha de luz (+ poeira no mid). */}
      {sceneId === "sala" && (
        <>
          <WindowClouds frame={frame} id="sala-win" x={115} y={280} w={290} h={480} />
          <LightPatch frame={frame} x={140} y={980} w={380} h={280} seed={1} />
        </>
      )}
      {sceneId === "cozinha" && (
        <>
          <WindowClouds frame={frame} id="cozinha-win" x={355} y={335} w={370} h={300} />
          <LightPatch frame={frame} x={120} y={750} w={420} h={260} seed={2} />
        </>
      )}
      {sceneId === "quarto" && (
        <>
          {(opts.rain ?? true) && (
            <RainStreaks frame={frame} x={665} y={335} w={320} h={365} />
          )}
          <MoonDrift frame={frame} cx={880} cy={395} />
        </>
      )}
      {sceneId === "rua" && (
        <>
          <DriftingClouds frame={frame} y1={200} y2={430} seed={1} />
          <FlyingBird frame={frame} seed={1} />
          <FlyingBird frame={frame} seed={5} />
        </>
      )}
      {sceneId === "bairro" && (
        <>
          <DriftingClouds frame={frame} y1={180} y2={400} seed={2} />
          <FlyingBird frame={frame} seed={2} />
        </>
      )}
      {sceneId === "cidade" && (
        <>
          <DriftingClouds frame={frame} y1={180} y2={420} seed={3} />
          <FlyingBird frame={frame} seed={3} />
        </>
      )}
      {sceneId === "quintal" && (
        <>
          {/* Nuvens/pássaros NA FAIXA VISÍVEL do céu (lote #2b): as nuvens
              antigas (y 200/430) ficavam fora do enquadramento normal — o
              topo visível do far começa em y≈300 a zoom 1,3, então a nuvem
              de y 200 nunca aparecia e o céu lia vazio. Agora são 4 nuvens
              em duas alturas (480–800) + 2 pássaros (y ~540 e ~840). */}
          <DriftingClouds frame={frame} y1={480} y2={720} seed={4} />
          <DriftingClouds frame={frame} y1={600} y2={800} seed={14} />
          <FlyingBird frame={frame} seed={4} />
          <FlyingBird frame={frame} seed={9} />
          {/* Copa de árvore entrando pelo topo (lote #2b): o céu do quintal
              ocupava ~58% do quadro vazio. A copa vive no terço superior
              VISÍVEL (y 310–620): galhos nos dois cantos + folhas, com um
              balanço lento de vento (±1°). À noite o véu escurece tudo
              junto; no close de rosto o far sai do enquadramento e a copa
              não atrapalha. Não cobre a cabeça do personagem (cabeças a
              partir de y≈1000 no palco). */}
          <svg
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <g stroke={INK} strokeWidth={5}>
              <g transform={`rotate(${(Math.sin(frame * 0.03) * 1).toFixed(2)} 0 300)`}>
                <path d="M -10 310 Q 120 360 250 430" fill="none" stroke="#2A2622" strokeWidth={8} strokeLinecap="round" />
                <path d="M 60 330 Q 110 400 130 470" fill="none" stroke="#2A2622" strokeWidth={6} strokeLinecap="round" />
                <ellipse cx={70} cy={360} rx={95} ry={46} fill="#2D4F38" />
                <ellipse cx={180} cy={330} rx={110} ry={50} fill="#4A7A4A" />
                <ellipse cx={260} cy={410} rx={80} ry={42} fill="#2D4F38" />
                <ellipse cx={100} cy={460} rx={72} ry={38} fill="#4A7A4A" />
              </g>
              <g transform={`rotate(${(-Math.sin(frame * 0.03) * 1).toFixed(2)} 1080 300)`}>
                <path d="M 1090 310 Q 960 360 830 430" fill="none" stroke="#2A2622" strokeWidth={8} strokeLinecap="round" />
                <path d="M 1020 330 Q 970 400 950 470" fill="none" stroke="#2A2622" strokeWidth={6} strokeLinecap="round" />
                <ellipse cx={1010} cy={350} rx={100} ry={48} fill="#4A7A4A" />
                <ellipse cx={900} cy={320} rx={110} ry={50} fill="#2D4F38" />
                <ellipse cx={820} cy={400} rx={80} ry={40} fill="#4A7A4A" />
                <ellipse cx={990} cy={440} rx={72} ry={36} fill="#2D4F38" />
              </g>
            </g>
          </svg>
        </>
      )}
      {sceneId === "escola" && (
        <LightPatch frame={frame} x={200} y={1000} w={500} h={300} seed={5} />
      )}
      {sceneId === "banheiro" && (
        <LightPatch frame={frame} x={200} y={1000} w={500} h={300} seed={6} />
      )}
      {/* Relógio de parede da sala: TEM que ficar na camada far — um
          mostrador em código no mid NUNCA cobre o relógio pintado no
          far.png, porque o parallax (0,6× vs 1,0×) separa os dois sob
          zoom/pan. Aqui ele anda junto com a parede: centro (805,580),
          r 78, cobre o pintado (r~72). */}
      {sceneId === "sala" && (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <ClockFace
            cx={805}
            cy={580}
            r={78}
            running={opts.clockRunning ?? false}
            localFrame={opts.clockFrame ?? frame}
          />
        </svg>
      )}
      {mood === "night" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(25, 22, 58, 0.24)",
            pointerEvents: "none",
          }}
        />
      )}
      {mood === "tense" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(32, 39, 54, 0.18)",
            pointerEvents: "none",
          }}
        />
      )}
    </div>
  );

  const midProp =
    sceneId === "praca" ? (
      <PracaCodeMid
        frame={frame}
        running={opts.clockRunning ?? false}
        localFrame={opts.clockFrame ?? frame}
      />
    ) : (
      renderMidProp(sceneId, frame, {
        running: opts.clockRunning ?? false,
        localFrame: opts.clockFrame ?? frame,
      })
    );
  const midLayer = (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {opts.framing === "empilhado" && (
        <StackedHillMid
          frame={frame}
          night={mood === "night" || mood === "noite"}
        />
      )}
      {midProp}
      {charsNode}
    </div>
  );

  const fgLayer =
    opts.framing === "porta-moldura" ? (
      <DoorwayFrameFg frame={frame} />
    ) : (
      renderFgFraming(sceneId, frame)
    );

  return { farLayer, midLayer, fgLayer };
}

export function renderMidProp(
  sceneId: SceneId,
  frame: number,
  clock: ClockOpts = {},
): React.ReactNode {
  const running = clock.running ?? false;
  const localFrame = clock.localFrame ?? frame;
  switch (sceneId) {
    case "sala": {
      // Poeira dourada deriva na luz da janela (x 180–420, y 700–1050:
      // o enquadramento da demo mostra o palco a partir de y≈550 — a poeira
      // antiga, em y 420–700, ficava fora do quadro).
      const motes = [0, 1, 2, 3, 4].map((i) => {
        const mx = 200 + i * 55 + Math.sin(frame * 0.03 + i * 1.9) * 14;
        const my = 720 + (i % 3) * 150 + Math.cos(frame * 0.023 + i * 2.1) * 10;
        return (
          <circle key={i} cx={mx} cy={my} r={6 + (i % 2) * 2} fill="#F4C95D" opacity="0.55" />
        );
      });
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <ellipse
            cx="540"
            cy="1540"
            rx="380"
            ry="66"
            fill="#C79F71"
            opacity="0.32"
          />
          {/* Relógio de parede: ver o mostrador em código na camada far
              (buildSceneLayers) — ele cobre o pintado no far.png e anda/
              para junto com a torre. Aqui ficam só o tapete e a poeira. */}
          {motes}
        </svg>
      );
    }
    case "cozinha":
      return (
        <>
        <Steam frame={frame} x={540} y={1005} />
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Stool / bench edge low in mid layer */}
          <rect
            x="92"
            y="1485"
            width="136"
            height="22"
            rx="8"
            fill="#B5895A"
            stroke={INK}
            strokeWidth={5}
          />
          <line x1="118" y1="1507" x2="110" y2="1592" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <line x1="202" y1="1507" x2="210" y2="1592" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </svg>
        </>
      );
    case "quarto": {
      const glow = 0.22 + Math.sin(frame * 0.08) * 0.04;
      return (
        <>
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Bedside lamp glow on desk */}
          <circle cx="886" cy="1280" r="95" fill="#F4C95D" opacity={glow} />
          <path
            d="M 852 1280 L 920 1280 L 906 1236 L 866 1236 Z"
            fill="#F4C95D"
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <rect x="881" y="1280" width="10" height="58" fill="#5C4033" stroke={INK} strokeWidth={4} />
        </svg>
        {/* Poeira pálida ao luar (mid) — o quarto tem 4 elementos vivos: chuva + lua (far), poeira + lamparina (mid). */}
        <DustMotes frame={frame} x0={150} y0={900} w={700} h={500} color="#C9D6E8" seed={3} />
      </>
      );
    }
    case "rua":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Curb shadow stripe */}
          <rect x="0" y="1494" width="1080" height="12" fill="#2A2622" opacity="0.22" />
          {/* Folhas caindo (mid) — a rua tem 4 elementos vivos: nuvens + 2 pássaros (far), 2 levas de folhas (mid). */}
          <FallingLeaves frame={frame} seed={3} />
          <FallingLeaves frame={frame} seed={13} />
        </svg>
      );
    case "escola":
      return (
        <>
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Student desk front edge */}
          <rect
            x="64"
            y="1480"
            width="210"
            height="24"
            rx="6"
            fill="#C9A276"
            stroke={INK}
            strokeWidth={5}
          />
          <rect x="108" y="1456" width="84" height="24" rx="4" fill="#2A7B88" stroke={INK} strokeWidth={4} />
        </svg>
        <DustMotes frame={frame} x0={150} y0={700} w={700} h={500} seed={5} />
      </>);
    case "praca":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Sombra do chão sob o círculo pavimentado (o chafariz subiu
              com o far.png novo: círculo até y≈1266). */}
          <ellipse cx="540" cy="1260" rx="380" ry="26" fill="#2A2622" opacity="0.16" />
          {/* Torre do relógio (em código — o far.png não tem torre) + folhas caindo. */}
          <TowerClock running={running} localFrame={localFrame} />
          <FallingLeaves frame={frame} />
        </svg>
      );
    case "banheiro":
      return (
        <>
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Step stool (kids reach the sink) low in mid layer */}
          <rect
            x="64"
            y="1485"
            width="136"
            height="22"
            rx="8"
            fill="#B5895A"
            stroke={INK}
            strokeWidth={5}
          />
          <line x1="90" y1="1507" x2="82" y2="1592" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <line x1="174" y1="1507" x2="182" y2="1592" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </svg>
        <DustMotes frame={frame} x0={150} y0={700} w={700} h={500} color="#FFFDF8" seed={6} />
        </>
      );
    case "quintal":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Terracotta pot with a small plant, left edge — e a FLOR que
            nasceu nele: a narração diz que o vizinho "plantou flor e
            acordou com flor", então o vaso tem que mostrar a flor
            (antes era só um arbusto verde — a flor da fala não existia
            na tela). */}
          <path
            d="M 66 1470 L 154 1470 L 144 1560 L 76 1560 Z"
            fill="#B84B39"
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <circle cx="110" cy="1442" r="34" fill="#5B8C5A" stroke={INK} strokeWidth={5} />
          <circle cx="84" cy="1458" r="22" fill="#6D9E69" stroke={INK} strokeWidth={4} />
          <circle cx="138" cy="1458" r="22" fill="#4A7A4A" stroke={INK} strokeWidth={4} />
          {/* Flor nascida no vaso: haste + 5 pétalas + centro amarelo.
              Balança devagar com o vento (gira ~4° em torno da base da
              haste) — o vaso do vizinho vive, não é enfeite parado. */}
          <g transform={`rotate(${(Math.sin(frame * 0.06) * 4).toFixed(2)} 110 1442)`}>
            <line x1="110" y1="1442" x2="110" y2="1396" stroke="#3E6B4F" strokeWidth={5} strokeLinecap="round" />
            <circle cx="110" cy="1366" r="11" fill="#E85D75" stroke={INK} strokeWidth={4} />
            <circle cx="126" cy="1378" r="11" fill="#E85D75" stroke={INK} strokeWidth={4} />
            <circle cx="120" cy="1396" r="11" fill="#E85D75" stroke={INK} strokeWidth={4} />
            <circle cx="100" cy="1396" r="11" fill="#E85D75" stroke={INK} strokeWidth={4} />
            <circle cx="94" cy="1378" r="11" fill="#E85D75" stroke={INK} strokeWidth={4} />
            <circle cx="110" cy="1382" r="9" fill="#FFD84D" stroke={INK} strokeWidth={4} />
          </g>
          <FallingLeaves frame={frame} seed={9} />
        </svg>
      );
    case "bairro":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Mailbox on a post, at the sidewalk edge by the front yards
              (not in the middle of the walkway) */}
          <rect x="972" y="1280" width="10" height="140" fill="#5C4033" stroke={INK} strokeWidth={4} />
          <rect x="928" y="1228" width="96" height="56" rx="10" fill="#B84B39" stroke={INK} strokeWidth={5} />
          <line x1="928" y1="1256" x2="1024" y2="1256" stroke={INK} strokeWidth={4} />
          <FallingLeaves frame={frame} seed={7} />
          <FallingLeaves frame={frame} seed={11} />
          <SwayingFlowers frame={frame} />
        </svg>
      );
    case "cidade":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Fire hydrant on the sidewalk (curb), not in the road */}
          <rect x="950" y="1232" width="56" height="120" rx="12" fill="#B84B39" stroke={INK} strokeWidth={5} />
          <circle cx="978" cy="1220" r="18" fill="#B84B39" stroke={INK} strokeWidth={5} />
          <circle cx="950" cy="1282" r="12" fill="#B84B39" stroke={INK} strokeWidth={4} />
          <circle cx="1006" cy="1282" r="12" fill="#B84B39" stroke={INK} strokeWidth={4} />
          <rect x="942" y="1352" width="72" height="16" rx="6" fill="#B84B39" stroke={INK} strokeWidth={4} />
          <FallingLeaves frame={frame} seed={5} />
        </svg>
      );
  }
}

export function renderFgFraming(sceneId: SceneId, frame = 0): React.ReactNode {
  const leafFill = sceneId === "quarto" ? "#262348" : "#2D4F38";
  const edgeTint =
    sceneId === "quarto"
      ? "rgba(20, 15, 36, 0.28)"
      : "rgba(20, 15, 12, 0.12)";
  const sway = Math.sin(frame * 0.04) * 1.5;
  const isInterior =
    sceneId === "sala" ||
    sceneId === "cozinha" ||
    sceneId === "quarto" ||
    sceneId === "escola" ||
    sceneId === "banheiro";

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {/* Subtle lower corner framing (never obscures character faces) */}
      {(sceneId === "rua" ||
        sceneId === "praca" ||
        sceneId === "quintal" ||
        sceneId === "bairro" ||
        sceneId === "cidade") && (
        <g opacity="0.88">
          <g transform={`rotate(${sway.toFixed(2)} 42 1920)`}>
            <ellipse cx="42" cy="1860" rx="110" ry="78" fill={leafFill} stroke={INK} strokeWidth={6} />
          </g>
          <g transform={`rotate(${(-sway).toFixed(2)} 1042 1920)`}>
            <ellipse cx="1042" cy="1870" rx="110" ry="74" fill={leafFill} stroke={INK} strokeWidth={6} />
          </g>
        </g>
      )}
      {/* Primeiro plano sutil para interiores (M10): moldura nos cantos
          externos inferiores/laterais com leve balanço, sem cobrir elenco
          nem faixa de legenda. */}
      {isInterior && (
        <g opacity="0.78" stroke={INK} strokeWidth={5}>
          <g transform={`rotate(${(sway * 0.6).toFixed(2)} 0 1760)`}>
            <ellipse
              cx="26"
              cy="1835"
              rx="74"
              ry="118"
              fill={sceneId === "quarto" ? "#262348" : "#3E6B4F"}
            />
            <ellipse
              cx="68"
              cy="1895"
              rx="62"
              ry="52"
              fill={sceneId === "quarto" ? "#342F5E" : "#5B8C5A"}
            />
          </g>
          <g transform={`rotate(${(-sway * 0.6).toFixed(2)} 1080 1760)`}>
            <ellipse
              cx="1054"
              cy="1845"
              rx="72"
              ry="112"
              fill={sceneId === "quarto" ? "#262348" : "#3E6B4F"}
            />
          </g>
        </g>
      )}
      {/* Primeiro plano da praça — folhagem MAIS PERTO que o Guto, na
          borda do quadro: sem ela o cenário lia como parede de teatro
          (tudo num plano só, personagem colado no fundo). A camada fg
          tem parallax 1,15×, então estas folhas passam na frente do
          céu/pavimento e provam que há algo entre a câmera e o Guto.
          Coordenadas em palco: com zoom 1,3/panY 280, o topo do quadro
          corresponde a palco y≈486–605 e os cantos inferiores a y≈1890. */}
      {sceneId === "praca" && (
        <g stroke={INK} strokeWidth={5}>
          {/* Galhos pendurados no topo (não tocam a torre nem o Guto). */}
          <path d="M 130 460 Q 190 530 240 600" fill="none" stroke="#2A2622" strokeWidth={7} strokeLinecap="round" />
          <path d="M 950 460 Q 890 530 840 600" fill="none" stroke="#2A2622" strokeWidth={7} strokeLinecap="round" />
          <ellipse cx="165" cy="495" rx="38" ry="19" fill="#2D4F38" transform="rotate(-25 165 495)" />
          <ellipse cx="225" cy="545" rx="42" ry="21" fill="#4A7A4A" transform="rotate(12 225 545)" />
          <ellipse cx="270" cy="600" rx="32" ry="16" fill="#2D4F38" transform="rotate(38 270 600)" />
          <ellipse cx="150" cy="575" rx="30" ry="15" fill="#4A7A4A" transform="rotate(-55 150 575)" />
          <ellipse cx="915" cy="495" rx="38" ry="19" fill="#2D4F38" transform="rotate(25 915 495)" />
          <ellipse cx="855" cy="545" rx="42" ry="21" fill="#4A7A4A" transform="rotate(-12 855 545)" />
          <ellipse cx="810" cy="600" rx="32" ry="16" fill="#2D4F38" transform="rotate(-38 810 600)" />
          <ellipse cx="930" cy="575" rx="30" ry="15" fill="#4A7A4A" transform="rotate(55 930 575)" />
          {/* Arbustos grandes nos cantos inferiores, por cima do pavimento. */}
          <ellipse cx="70" cy="1890" rx="130" ry="62" fill="#2D4F38" />
          <ellipse cx="180" cy="1910" rx="95" ry="52" fill="#4A7A4A" />
          <ellipse cx="10" cy="1915" rx="75" ry="48" fill="#2D4F38" />
          <circle cx="120" cy="1855" r="26" fill="#4A7A4A" />
          <circle cx="205" cy="1875" r="22" fill="#2D4F38" />
          <ellipse cx="1010" cy="1890" rx="130" ry="62" fill="#2D4F38" />
          <ellipse cx="900" cy="1910" rx="95" ry="52" fill="#4A7A4A" />
          <ellipse cx="1070" cy="1915" rx="75" ry="48" fill="#2D4F38" />
          <circle cx="960" cy="1855" r="26" fill="#4A7A4A" />
          <circle cx="875" cy="1875" r="22" fill="#2D4F38" />
        </g>
      )}
      <rect
        x="0"
        y="1760"
        width="1080"
        height="160"
        fill={edgeTint}
        opacity="0.55"
      />
    </svg>
  );
}
