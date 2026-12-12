import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Camera25D } from "../engine/Camera25D";
import {
  MOTION_TOKENS,
  activeVisemeAt,
  gestureEnvelope,
  lerp,
  quantizeOn2s,
  smoothstep,
} from "../engine/motion";
import { FloatText, GameHud, Glow, Halo } from "../engine/Effects";
import { Subtitles } from "../engine/Subtitles";
import { CHARACTER_RIGS, type CharacterId } from "../rigs";
import { INK, STAR_GIANT_SCALE, starPoints } from "../rigs/shared";
import {
  SCENE_EXTENSIONS,
  buildSceneLayers,
  type SceneId,
  type WalkableSceneId,
} from "../scenes";
import { WalkStrip } from "../scenes/WalkStrip";
import type {
  AudioManifest,
  CharacterRigProps,
  CharacterView,
  EpisodeCut,
} from "../schema/episode";
import {
  CAPTION_GLYPH_TOP_Y,
  faceAnchorFor,
  feetScreenY,
  isCloseCut,
  minPanYForCaptionSafety,
} from "../schema/episode";
import {
  CLIP_DURATION_FRAMES,
  CLIP_START_FRAME,
  RefinamentoCenaTeste,
} from "./RefinamentoCenaTeste";

/**
 * Um corte do manifesto. O formato é o EpisodeCut de src/schema/episode.ts
 * (item 6: os cortes agora são validados pelo schema, não só o áudio).
 */
export type PilotoCut = EpisodeCut;

/**
 * Caminhada sem faixa (corte "walk" num cenário SEM extensões, ex.: "rua"):
 * não há fundo para rolar, então o personagem ATRAVESSA o quadro da
 * esquerda para a direita — o approach clássico 2D — e a câmera acompanha
 * com uma varredura no panX para o fundo se mover em parallax junto.
 * A travessia usa smoothstep (travelU), e o frame passado ao rig avança
 * proporcionalmente a travelU para manter o ciclo de passada acoplado ao
 * deslocamento horizontal (sem patinação nas pontas). A margem é em px de
 * TELA: a caixa do personagem (560 px) vai de encostada na borda esquerda
 * a encostada na direita, sempre inteira em quadro até o fim do corte.
 */
const WALK_TRAVEL_PAN_SWEEP_PX = 60;
const WALK_TRAVEL_MARGIN_PX = 24;
const WALK_TRAVEL_BOX_W = 560;

/**
 * DERIVA MÍNIMA DA CÂMERA (lote vida): a câmera está SEMPRE andando, em
 * TODO corte — push-in e/ou pan. O manifesto pode trazer zoom/pan parados
 * (ex.: "O relógio parado" cortes 1–2: zoom 1,3→1,3, pan 0→0) e o corte
 * lia como foto: aqui o mínimo é imposto sem mudar a intenção do corte
 * (o sentido da deriva é preservado; só quando não há sentido, o push-in
 * é para dentro e o pan alterna por corte). Mínimos (passe de movimento,
 * 2026-12-10): |Δzoom| ≥ 0,05 (~5% de push-in/pull-out), |ΔpanX| ≥ 24 px,
 * |ΔpanY| ≥ 10 px — os mínimos antigos (0,025/12/6) eram tão pequenos que
 * a deriva sumia no ruído do quadro.
 *
 * SEGURANÇA DA LEGENDA: quando o corte tem panY explícito, a deriva não
 * pode empurrar os pés para dentro da banda da legenda (glifos y≥1488):
 * o panY é elevado o quanto baste (reenquadramento de câmera — o
 * personagem NUNCA é levantado). Cortes do piloto sem panY ficam fora
 * desta trava (o passo de câmera por corte do piloto continua pendente).
 */
function enforceCameraDrift(cut: PilotoCut): {
  zoomStart: number;
  zoomEnd: number;
  panXStart: number;
  panXEnd: number;
  panYStart: number;
  panYEnd: number;
} {
  const dirOr = (d: number, fallback: number) =>
    d < 0 ? -1 : d > 0 ? 1 : fallback;
  const zoomStart = cut.zoomStart;
  let zoomEnd = cut.zoomEnd;
  const dz = zoomEnd - zoomStart;
  if (Math.abs(dz) < 0.02) {
    zoomEnd = zoomStart + dirOr(dz, 1) * MOTION_TOKENS.driftMin.zoom;
  }
  const panXStart = cut.panXStart ?? -18;
  let panXEnd = cut.panXEnd ?? 18;
  const dx = panXEnd - panXStart;
  if (Math.abs(dx) < MOTION_TOKENS.driftMin.panX) {
    panXEnd =
      panXStart +
      dirOr(dx, cut.cutIndex % 2 === 0 ? -1 : 1) * MOTION_TOKENS.driftMin.panX;
  }
  const panYStart0 = cut.panYStart ?? 8;
  let panYStart = panYStart0;
  let panYEnd = cut.panYEnd ?? -10;
  const dy = panYEnd - panYStart;
  if (Math.abs(dy) < MOTION_TOKENS.driftMin.panY) {
    panYEnd = panYStart + dirOr(dy, 1) * MOTION_TOKENS.driftMin.panY;
  }
  if (cut.panYStart !== undefined && cut.panYEnd !== undefined) {
    // Trava de legenda nos dois extremos do corte (pés acima de 1488).
    // NÃO vale para close (pés fora do quadro nos dois extremos — aí a
    // legenda cai na barriga, fora das pernas, e o panY negativo é a
    // intenção do enquadramento: subir o panY destruiria o close).
    const isClose = isCloseCut(zoomStart, zoomEnd, panYStart, panYEnd);
    if (!isClose && feetScreenY(zoomStart, panYStart) > CAPTION_GLYPH_TOP_Y) {
      panYStart = Math.ceil(minPanYForCaptionSafety(zoomStart)) + 1;
    }
    if (!isClose && feetScreenY(zoomEnd, panYEnd) > CAPTION_GLYPH_TOP_Y) {
      panYEnd = Math.ceil(minPanYForCaptionSafety(zoomEnd)) + 1;
    }
  }
  return { zoomStart, zoomEnd, panXStart, panXEnd, panYStart, panYEnd };
}

/**
 * CLOSE DE ROSTO (shot "rosto", K1 — o plano da emoção do Vitinho).
 * Calcula zoom/panY a partir da geometria do rosto (FACE_ANCHOR):
 * o rosto (~170 px no palco) tem que ocupar 70–90% da altura do quadro
 * (zoom por personagem, ~7,5–8,3, para o rosto ocupar ~72% do quadro)
 * e o queixo tem que ficar acima da legenda (queixo na
 * tela ≈ 1380, glifos a partir de 1488) — a legenda fica ABAIXO do
 * queixo, nunca sobre o rosto. O close antigo (zoom 1,55) era um plano
 * médio de corpo inteiro, não um close. O panX é 0 e o personagem é
 * centralizado (stageLeft ignorado): com zoom 7,5, qualquer deslocamento
 * em x jogaria o rosto para fora do quadro. A deriva é um push-in lento
 * deliberado (zoom +0,3, queixo desce ~20 px na tela) — os mínimos de
 * deriva do enforceCameraDrift NÃO se aplicam aqui: 24 px de panX a
 * zoom 7,5 seriam 180 px de deslize lateral na cara.
 */
function faceShotCamera(characterId: CharacterId): {
  zoomStart: number;
  zoomEnd: number;
  panXStart: number;
  panXEnd: number;
  panYStart: number;
  panYEnd: number;
} {
  const anchor = faceAnchorFor(characterId);
  // O zoom é POR PERSONAGEM: o rosto tem que ocupar ~72% da altura do
  // quadro no meio do corte — zoom = 0,72*1920/alturaDoRosto (Guto 7,6;
  // Vizinho 8,1; Colega 9,8, de rosto menor). Zoom fixo para todo mundo
  // deixaria o rosto da Colega com 54% do quadro. O push-in é ±0,15 em
  // volta desse centro. O panY põe o queixo na tela a 1380 com a conta
  // (40 px de folga para o headNod da expressão — medido: o triste
  // empurra o queixo ~58 px para baixo; sem a folga ele encostava na
  // legenda). Com a conta verdadeira, o queixo cai exatamente no alvo.
  // VERDADEIRA do CSS (o pan NÃO é multiplicado pelo zoom — ver
  // chinScreenY em src/schema/episode.ts). Com a conta antiga (pan
  // multiplicado) o panY saía ~134 e o queixo caía ~860 px abaixo do
  // quadro, com a legenda sobre a testa — medido nos quadros.
  const zoomMid = (0.72 * 1920) / anchor.heightPx;
  const panYFor = (zoom: number) =>
    Math.round(960 + (anchor.chinY - 960) * zoom - 1380);
  const zoomStart = Math.round((zoomMid - 0.15) * 100) / 100;
  const zoomEnd = Math.round((zoomMid + 0.15) * 100) / 100;
  return {
    zoomStart,
    zoomEnd,
    panXStart: 0,
    panXEnd: 0,
    panYStart: panYFor(zoomStart),
    panYEnd: panYFor(zoomEnd),
  };
}

/** Câmera resolvida do corte: close de rosto usa a geometria do rosto;
 * os demais cortes usam o drift mínimo + trava de legenda. */
function resolveCamera(cut: PilotoCut): {
  zoomStart: number;
  zoomEnd: number;
  panXStart: number;
  panXEnd: number;
  panYStart: number;
  panYEnd: number;
} {
  return cut.shot === "rosto"
    ? faceShotCamera(cut.cast[0] as CharacterId)
    : enforceCameraDrift(cut);
}

/**
 * MULTIDÃO DE FUNDO (dispositivo do Vitinho: a rua inteira olhando para
 * o mesmo lugar). 4 figurantes pequenos de estilo chapado, parados no
 * fundo do plano médio, atrás do elenco — sem rosto, sem gesto, sem prop:
 * são silhuetas de fundo, não personagens. Pés na mesma linha do chão
 * (y 1560, a mesma linha do chão do elenco — medida nos quadros; 1645
 * deixava os pés da multidão dentro da faixa da legenda), altura ~470 px
 * fundo, não gente pequena). Balançam de leve (respiração) para não
 * congelarem no plano. Posições laterais (150/320/760/930): o
 * protagonista ocupa o centro (caixa 260–820), então a multidão aparece
 * nas bordas, sem cobrir o elenco. Não vale em close de rosto (o
 * enquadramento não tem fundo) nem em corte de caminhada (o WalkStrip
 * não os desenha).
 */
const CROWD_FIGURES = [
  { x: 150, skin: "#8A5A3B", hair: "#2B2B2B", shirt: "#3E6B4F", pants: "#2E2A26" },
  { x: 320, skin: "#C79674", hair: "#3A251B", shirt: "#C96A7A", pants: "#3A4A6B" },
  { x: 760, skin: "#E8B48C", hair: "#5B3A29", shirt: "#2A7B88", pants: "#2B3A4A" },
  { x: 930, skin: "#D4AA8A", hair: "#8A8A8A", shirt: "#D97742", pants: "#2E2A26" },
];
const CrowdFigures: React.FC<{ frame: number }> = ({ frame }) => (
  <svg
    viewBox="0 0 1080 1920"
    style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
  >
    {CROWD_FIGURES.map((f, i) => {
      const bob = Math.sin(frame * 0.05 + i * 1.3) * 4;
      return (
        <g key={i} transform={`translate(${f.x} ${1560 + bob})`}>
          {/* Pernas */}
          <rect x={-34} y={-178} width={30} height={178} fill={f.pants} stroke={INK} strokeWidth={4} />
          <rect x={4} y={-178} width={30} height={178} fill={f.pants} stroke={INK} strokeWidth={4} />
          {/* Tronco */}
          <rect x={-56} y={-368} width={112} height={196} rx={20} fill={f.shirt} stroke={INK} strokeWidth={5} />
          {/* Braços colados ao corpo */}
          <rect x={-68} y={-356} width={16} height={150} rx={8} fill={f.shirt} stroke={INK} strokeWidth={4} />
          <rect x={52} y={-356} width={16} height={150} rx={8} fill={f.shirt} stroke={INK} strokeWidth={4} />
          {/* Cabeça + cabelo (sem rosto: silhueta de fundo) */}
          <circle cx={0} cy={-410} r={42} fill={f.skin} stroke={INK} strokeWidth={5} />
          <path
            d="M -42 -410 A 42 42 0 0 1 42 -410 L 42 -424 Q 0 -452 -42 -424 Z"
            fill={f.hair}
            stroke={INK}
            strokeWidth={4}
          />
        </g>
      );
    })}
  </svg>
);

/**
 * TRANSIÇÃO DESENHADA ENTRE CORTES (K2b, sistema — não um efeito por
 * corte). A cada troca de plano:
 * - muda o CENÁRIO → dip-to-black desenhado: os últimos 10 quadros do
 *   corte escurecem até 0,5 e os 10 primeiros do próximo clareiam de 0,5.
 *   (O corte não é mais seco: há uma respiração entre os planos.)
 * - primeiro corte do vídeo → fade-in de abertura (12 quadros).
 * A legenda fica POR CIMA da transição (não é escurecida) e o StarCloseUp
 * / RefinamentoCenaTeste não passam por aqui (o loop literal do piloto
 * exige o quadro 0 e o último idênticos).
 * A entrada de cada corte (blur + zoom) vive no wrapper de entrada
 * (entranceBlur/entranceScale, abaixo) — o antigo "settle" de zoom de
 * 1.025 desta função foi removido: duas escalas empilhadas borrariam o
 * gesto. Só o preto (dip/fade-in) continua aqui.
 */
function cutTransition(
  cuts: PilotoCut[],
  cut: PilotoCut,
  frame: number,
  fps: number,
): { black: number } {
  const ci = cuts.findIndex((c) => c.cutIndex === cut.cutIndex);
  const prev = ci > 0 ? cuts[ci - 1] : undefined;
  const next = ci >= 0 && ci < cuts.length - 1 ? cuts[ci + 1] : undefined;
  const inF = frame - cut.start * fps;
  const outF = cut.end * fps - frame;
  const changedIn = prev !== undefined && prev.sceneId !== cut.sceneId;
  const changedOut = next !== undefined && next.sceneId !== cut.sceneId;
  const blackIn = changedIn
    ? 0.5 * (1 - smoothstep(inF / 10))
    : ci === 0
      ? 0.5 * (1 - smoothstep(inF / 12))
      : 0;
  const blackOut = changedOut
    ? 0.5 * smoothstep(Math.max(0, Math.min(1, 1 - outF / 10)))
    : 0;
  return { black: Math.max(blackIn, blackOut) };
}

export type PilotoV3Props = {
  audio: AudioManifest;
  cuts: PilotoCut[];
  /**
   * Pasta do áudio dentro de public/ (padrão "piloto"). Episódios novos
   * (ex.: carta-esquecida) guardam o seu master.wav na sua própria pasta.
   */
  audioDir?: string;
  /**
   * Loop do piloto (quadro 0 e último quadro = close da estrela acesa).
   * Só vale para o piloto e para a demo da carta (que termina na estrela).
   * Histórias cujo clímax NÃO é a estrela passam starLoop={false}: o
   * quadro 0 e o último são o primeiro/último corte normal — o último
   * quadro volta ao primeiro pelo enquadramento, não pela estrela.
   */
  starLoop?: boolean;
  /**
   * Ativa a delegação dos frames C42–C46 (3406–3790) para a cena refinada
   * exclusiva do piloto (RefinamentoCenaTeste).
   *
   * Padrão: false (opt-in explícito). Apenas a composição `PilotoV3` em
   * Root.tsx deve passar `usePilotoRefinedC42C46={true}`, garantindo que
   * episódios futuros > 113,5 s nunca recebam a cena do quarto do piloto
   * por engano (correção do achado crítico C1).
   */
  usePilotoRefinedC42C46?: boolean;
};

/**
 * Quadro determinístico da estrela no peito teal do Guto.
 * Usado tanto na abertura (frame 0) quanto no botão final (último frame) para loop literal perfeito.
 */
const StarCloseUp: React.FC<{
  starState: NonNullable<CharacterRigProps["propState"]>;
}> = ({ starState }) => {
  const isOff = starState === "apagada";
  const isGiant = starState === "gigante";
  const fill = isOff ? "#8F8A82" : "#F4C95D";
  const haloOpacity = isOff ? 0 : isGiant ? 0.36 : 0.22;
  const starScale = isGiant ? STAR_GIANT_SCALE : 1.0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#226874" }}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        {/* Camiseta listrada teal em macro */}
        <rect x="0" y="0" width="1080" height="1920" fill="#2A7B88" />
        <rect x="0" y="340" width="1080" height="140" fill="#F4EFE6" stroke={INK} strokeWidth={8} />
        <rect x="0" y="1280" width="1080" height="150" fill="#F4EFE6" stroke={INK} strokeWidth={8} />
        <rect x="0" y="1520" width="1080" height="140" fill="#226874" />

        {/* Halo concêntrico suave (sem SVG gradients) */}
        <circle cx="540" cy="860" r="340" fill="#F4C95D" opacity={haloOpacity * 0.45} />
        <circle cx="540" cy="860" r="245" fill="#F4C95D" opacity={haloOpacity} />

        {/* Estrela central */}
        <g transform={`translate(540 860) scale(${starScale})`}>
          <polygon
            points={starPoints(0, 0, 195, 86)}
            fill={fill}
            stroke={INK}
            strokeWidth={14}
            strokeLinejoin="round"
          />
          {!isOff && (
            <polygon
              points={starPoints(-14, -18, 86, 38)}
              fill="#FFFDF8"
              opacity="0.35"
            />
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Tamanho de cada prop em px do palco (espelho de PROP_SIZE_RULES em
 * src/schema/episode.ts). REGRA DO TAMANHO (lote fix da demo): um prop
 * SEGURADO NA MÃO tem que caber na mão/antebraço — no máximo 240×120 px.
 * O envelope "carta" é 120×78: antes era 170×110 e cobria o tronco inteiro,
 * parecendo um cartaz. "cartaz" é de parede, não de mão. Prop novo:
 * medir na mão do personagem e registrar aqui antes de desenhar.
 */
const PROP_BOX = {
  carta: { w: 120, h: 78 },
  "carta-aberta": { w: 120, h: 62 },
  bolo: { w: 152, h: 74 },
  cobertor: { w: 240, h: 86 },
  cartaz: { w: 270, h: 330 },
  semente: { w: 110, h: 80 },
  bolinha: { w: 50, h: 50 },
  regador: { w: 150, h: 110 },
  bola: { w: 100, h: 100 },
  /** erva = mudinha com raiz (plantar): o tamanho é o da mudinha acima
   * do monte de terra (o monte não conta — é cenário do gesto). */
  erva: { w: 90, h: 110 },
} as const;

/**
 * Mão que toca (gesto "tocar"): onde a mão estendida cai no palco, por
 * personagem, com stageLeft 260 (o DiegeticProp soma o deslocamento do
 * stageLeft). Medido nos rigs: Guto (712, 1271), Mãe (730, 1241),
 * Vó Dalva (889, 1326). Quem não está na tabela usa a âncora do Guto —
 * o gesto "tocar" é calibrado para Guto/Mãe/Vó; outros rigs caem no
 * neutro com aviso e o prop fica na âncora do Guto.
 */
const TOCAR_HAND: Record<string, { x: number; y: number }> = {
  guto: { x: 712, y: 1271 },
  mae: { x: 730, y: 1241 },
  vo_dalva: { x: 889, y: 1326 },
};

const DiegeticProp: React.FC<{
  prop: PilotoCut["prop"];
  /** Gesto resolvido do personagem em cena — o prop é desenhado junto às mãos. */
  gesture?: string;
  /** Frame bruto (o tremor da carta-aberta usa o frame cheio, não o quantizado). */
  frame?: number;
  /** Progresso do corte 0→1 (anima o "emerge"). */
  easeU?: number;
  propAnim?: "none" | "emerge";
  /** Posição horizontal do personagem no palco (o prop SEGUE o personagem
   * quando o corte usa stageLeft — antes o prop ficava no centro mesmo
   * com o personagem deslocado, e a mão não encostava no objeto). */
  stageLeft?: number;
  /** Cenário do corte (a tampa da caixa de correio só existe no bairro). */
  sceneId?: SceneId;
  /** Quem segura/toca o prop (a âncora da mão de "tocar" é por rig). */
  characterId?: CharacterId;
}> = ({ prop, gesture = "none", frame = 0, easeU = 1, propAnim = "none", stageLeft, sceneId, characterId }) => {
  if (prop === "none" || prop === "close_estrela") return null;
  // Deslocamento do personagem em relação ao centro padrão (stageLeft 260):
  // props de mão e o monte de terra seguem o personagem; props de cenário
  // (bolo, cobertor, cartaz) ficam onde estão.
  const dx = (stageLeft ?? 260) - 260;
  const tocarHand = TOCAR_HAND[characterId ?? "guto"] ?? TOCAR_HAND.guto;

  if (prop === "bolo" || prop === "bolo_queimado") {
    const burned = prop === "bolo_queimado";
    return (
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <g transform="translate(540 1325)">
          <ellipse cx="0" cy="44" rx="115" ry="22" fill="#EFE3D2" stroke={INK} strokeWidth={6} />
          <rect
            x="-76"
            y="-34"
            width="152"
            height="74"
            rx="16"
            fill={burned ? "#3A2C27" : "#D97742"}
            stroke={INK}
            strokeWidth={6}
          />
          <path
            d="M -76 -18 Q -38 2 0 -18 Q 38 2 76 -18 L 76 -34 Q 0 -46 -76 -34 Z"
            fill={burned ? "#1E1918" : "#FFFDF8"}
            stroke={INK}
            strokeWidth={5}
          />
          {burned ? (
            <g stroke="#6C6A72" strokeWidth={7} fill="none" strokeLinecap="round" opacity="0.78">
              <path d="M -22 -52 Q -42 -96 -14 -136" />
              <path d="M 18 -56 Q 40 -98 14 -144" />
            </g>
          ) : (
            <g>
              <rect x="-7" y="-76" width="14" height="36" rx="4" fill="#2A7B88" stroke={INK} strokeWidth={4} />
              <ellipse cx="0" cy="-90" rx="10" ry="15" fill="#F4C95D" stroke={INK} strokeWidth={3.5} />
            </g>
          )}
        </g>
      </svg>
    );
  }

  if (prop === "cobertor") {
    return (
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <g transform="translate(650 1320)">
          <rect x="-120" y="-44" width="240" height="86" rx="22" fill="#2A7B88" stroke={INK} strokeWidth={6} />
          <line x1="-114" y1="-8" x2="114" y2="-8" stroke="#F4C95D" strokeWidth={12} />
          <line x1="-114" y1="20" x2="114" y2="20" stroke="#EFE3D2" strokeWidth={10} />
        </g>
      </svg>
    );
  }

  if (prop === "carta" || prop === "carta-aberta") {
    const open = prop === "carta-aberta";
    // Onde as mãos estão, por gesto (coordenadas do palco, medidas nos rigs):
    // "segura" junta as mãos no centro da barriga (540, 1310);
    // "maos-peito" põe as mãos no peito (540, 1188);
    // "abre" deixa a mão esquerda na borda do envelope (660, 1320);
    // "tocar" põe a mão estendida no objeto (âncora por rig, ver TOCAR_HAND);
    // "olhar-baixo" segura como "segura" (mãos juntas, cabeça curvada).
    // O prop segue o stageLeft do corte (dx): sem isso, com o personagem
    // deslocado para a caixa de correio, a carta ficava no centro e a mão
    // não encostava nela (lacuna "alcançar/tocar").
    const clutch = gesture === "maos-peito";
    const at = clutch
      ? { x: 540 + dx, y: 1210 }
      : gesture === "segura" || gesture === "olhar-baixo"
        ? { x: 540 + dx, y: 1305 }
        : gesture === "tocar"
          ? { x: tocarHand.x + dx, y: tocarHand.y }
          : { x: 660 + dx, y: 1320 };
    // Tremor da leitura (Vó Dalva, linhas 4–5): a carta treme nas mãos.
    const tremble = open
      ? {
          dx: Math.sin(frame * 0.9) * 3,
          dy: Math.sin(frame * 1.3) * 2.5,
          rot: Math.sin(frame * 0.9) * 2,
        }
      : { dx: 0, dy: 0, rot: 0 };
    // "emerge": a carta nasce DENTRO da caixa de correio (976, 1238 — a
    // boca da caixa, que a tampa abre) e viaja até a mão durante o corte.
    // A tampa da caixa abre de verdade (ver abaixo): antes a carta nascia
    // solta no ar ao lado da caixa e flutuava até a mão (lacuna
    // "alcançar/tocar" + "abrir-tampa").
    const ex = propAnim === "emerge" && !open ? lerp(976, at.x, easeU) : at.x;
    const ey = propAnim === "emerge" && !open ? lerp(1238, at.y, easeU) : at.y;
    const sc = propAnim === "emerge" && !open ? lerp(0.5, 1, easeU) : 1;
    const rot = (open ? -4 : 4) + tremble.rot;
    // Tampa articulada da caixa de correio (bairro): a tampa é a metade
    // de cima da caixa (928, 1228, 96×28, dobradiça no canto superior
    // esquerdo) e gira de 0° a −70° com o easeU do corte — a abertura é
    // contada pela tampa que abre, não pelo cadeado que some. Sem
    // propAnim "emerge" não há tampa (a caixa fechada é o desenho do mid).
    const lidOpen = sceneId === "bairro" && prop === "carta" && propAnim === "emerge";
    return (
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {lidOpen && (
          <g>
            {/* Interior escuro da caixa, revelado quando a tampa abre */}
            <rect x="934" y="1232" width="84" height="20" fill="#2A2622" />
            <g transform={`translate(928 1228) rotate(${(-70 * easeU).toFixed(1)})`}>
              <rect x="0" y="0" width="96" height="28" rx="10" fill="#B84B39" stroke={INK} strokeWidth={5} />
            </g>
          </g>
        )}
        <g
          transform={`translate(${(ex + tremble.dx).toFixed(1)} ${(ey + tremble.dy).toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${sc.toFixed(3)})`}
        >
          {open ? (
            <>
              {/* Folha desdobrada: inteira à mostra lendo; só espiando agarrada ao peito */}
              <rect
                x="-52"
                y={clutch ? -55 : -88}
                width="104"
                height={clutch ? 65 : 96}
                rx="6"
                fill="#FFFDF8"
                stroke={INK}
                strokeWidth={5}
              />
              <g stroke="#8A8378" strokeWidth={4} strokeLinecap="round">
                <line x1="-40" y1={clutch ? -40 : -68} x2="40" y2={clutch ? -40 : -68} />
                <line x1="-40" y1={clutch ? -26 : -50} x2="40" y2={clutch ? -26 : -50} />
                {!clutch && <line x1="-40" y1="-32" x2="18" y2="-32" />}
                {!clutch && <line x1="-40" y1="-14" x2="36" y2="-14" />}
              </g>
              {/* Envelope aberto atrás (PROP_BOX["carta-aberta"]) */}
              <rect x={-PROP_BOX["carta-aberta"].w / 2} y="-20" width={PROP_BOX["carta-aberta"].w} height={PROP_BOX["carta-aberta"].h} rx="8" fill="#FFFDF8" stroke={INK} strokeWidth={5} />
              <path d="M -60 -20 L 0 12 L 60 -20" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <circle cx="0" cy="12" r="10" fill="#B84B39" stroke={INK} strokeWidth={3.5} />
            </>
          ) : (
            <>
              {/* Envelope fechado, PROP_BOX.carta (120×78): carta numa mão só (mão→antebraço) */}
              <rect x={-PROP_BOX.carta.w / 2} y={-PROP_BOX.carta.h / 2} width={PROP_BOX.carta.w} height={PROP_BOX.carta.h} rx="8" fill="#FFFDF8" stroke={INK} strokeWidth={5} />
              <path d="M -60 -39 L 0 4 L 60 -39" fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <circle cx="0" cy="4" r="11" fill="#B84B39" stroke={INK} strokeWidth={3.5} />
            </>
          )}
        </g>
      </svg>
    );
  }

  if (prop === "caixa-correio") {
    // Cadeado na porta da caixa (linhas 1–2: "fechada há anos"). O cadeado
    // some nos cortes seguintes (prop "carta"): ele ABRIU a caixa. O desenho
    // fica no mid layer, nas mesmas coordenadas do adereço da caixa.
    return (
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <g transform="translate(976 1256)">
          <path d="M -10 -2 A 10 10 0 0 1 10 -2" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <rect x="-14" y="-2" width="28" height="26" rx="6" fill="#F4C95D" stroke={INK} strokeWidth={4} />
          <circle cx="0" cy="9" r="3.5" fill={INK} />
          <line x1="0" y1="12" x2="0" y2="17" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  // Props da história "A semente plantada à noite" (teste, 20s):
  // desenhados junto às mãos, na mesma posição da carta
  // ("segura" → centro da barriga; "abre" → mão esquerda).
  // "plantar" (com a pose "kneel"): o prop vai para o CHÃO, num monte de
  // terra na frente do personagem ajoelhado — a mão encosta na terra
  // (o rig põe as mãos no topo do monte) e o objeto fica meio enterrado
  // nele: a bolinha some até a metade, a erva fica com a raiz na terra.
  // "tocar": o prop vai para a mão estendida (âncora por rig).
  if (prop === "semente" || prop === "bolinha" || prop === "regador" || prop === "bola" || prop === "erva") {
    const planting = gesture === "plantar";
    const at =
      gesture === "tocar"
        ? { x: tocarHand.x + dx, y: tocarHand.y }
        : gesture === "maos-peito"
          ? { x: 540 + dx, y: 1210 }
          : gesture === "segura"
            ? { x: 540 + dx, y: 1305 }
            : { x: 660 + dx, y: 1320 };
    // Monte de terra (plantar): centro (545, 1515), topo em y≈1460 — as
    // mãos do gesto "plantar" caem no topo do monte (Guto ~1488, Mãe
    // ~1497, centro das mãos). O monte é LARGO e BAIXO (um monte no chão,
    // não um vaso): fica entre o joelho de trás (x≈437) e o pé da frente
    // (x≈657), sem cobrir nenhum dos dois, com a base na linha do chão.
    const moundX = 545 + dx;
    return (
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        {planting && (
          <g>
            <ellipse cx={moundX} cy={1515} rx={105} ry={55} fill="#5A3C2E" stroke={INK} strokeWidth={5} />
            <ellipse cx={moundX} cy={1472} rx={82} ry={16} fill="#6B4636" />
            <circle cx={moundX - 88} cy={1548} r={6} fill="#4A3026" />
            <circle cx={moundX + 82} cy={1552} r={7} fill="#4A3026" />
            <circle cx={moundX + 30} cy={1558} r={5} fill="#4A3026" />
            <path d={`M ${moundX - 102} 1478 Q ${moundX - 94} 1452 ${moundX - 82} 1472`} fill="none" stroke="#4A7A4A" strokeWidth={5} strokeLinecap="round" />
            <path d={`M ${moundX + 96} 1482 Q ${moundX + 104} 1456 ${moundX + 114} 1474`} fill="none" stroke="#4A7A4A" strokeWidth={5} strokeLinecap="round" />
          </g>
        )}
        <g transform={`translate(${planting ? moundX : at.x} ${planting ? 1468 : at.y})`}>
          {prop === "semente" && (
            <>
              {/* Pacotinho de sementes (110×80) */}
              <rect x="-55" y="-40" width="110" height="80" rx="8" fill="#F4EFE6" stroke={INK} strokeWidth={5} />
              <path d="M -55 -16 L 55 -16" stroke={INK} strokeWidth={4} />
              <ellipse cx="0" cy="8" rx="16" ry="11" fill="#8A5A33" stroke={INK} strokeWidth={4} />
              <path d="M -6 -2 Q -16 -18 -26 -20 M 6 -2 Q 16 -18 26 -20" fill="none" stroke="#5B8C5A" strokeWidth={4} strokeLinecap="round" />
            </>
          )}
          {prop === "bolinha" && (
            <>
              {/* Bolinha de gude (r=22) — plantando, meio enterrada no monte:
                  o monte cobre a metade de baixo (elipse de terra por cima). */}
              <circle cx="0" cy="0" r="22" fill="#7FB3D5" stroke={INK} strokeWidth={5} />
              <path d="M -12 8 Q 0 -14 14 -6" fill="none" stroke="#FFFDF8" strokeWidth={5} strokeLinecap="round" />
              <ellipse cx="-8" cy="-9" rx="6" ry="4" fill="#FFFDF8" opacity="0.85" />
              {planting && (
                <ellipse cx="0" cy="14" rx="26" ry="12" fill="#6B4636" stroke={INK} strokeWidth={3} />
              )}
            </>
          )}
          {prop === "erva" && (
            <>
              {/* Mudinha de erva com raiz: caule + 3 folhas acima do monte,
                  raiz entrando na terra (só aparece plantando — a erva é
                  o prop do plantar da Mãe). */}
              {planting ? (
                <g>
                  <path d="M 0 10 Q -4 -18 0 -34" fill="none" stroke="#4A7A4A" strokeWidth={6} strokeLinecap="round" />
                  <path d="M 0 -34 Q -22 -44 -30 -30 Q -12 -22 0 -26" fill="#5B8C5A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  <path d="M 0 -34 Q 22 -44 30 -30 Q 12 -22 0 -26" fill="#6D9E69" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  <path d="M 0 -30 Q -4 -52 6 -58 Q 12 -44 6 -30" fill="#4A7A4A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  <path d="M -6 12 L -12 30 M 4 12 L 10 30 M 0 12 L 0 30" stroke="#8A5A33" strokeWidth={3.5} strokeLinecap="round" />
                </g>
              ) : (
                <g>
                  <path d="M 0 20 Q -4 -10 0 -26" fill="none" stroke="#4A7A4A" strokeWidth={6} strokeLinecap="round" />
                  <path d="M 0 -26 Q -22 -36 -30 -22 Q -12 -14 0 -18" fill="#5B8C5A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                  <path d="M 0 -26 Q 22 -36 30 -22 Q 12 -14 0 -18" fill="#6D9E69" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
                </g>
              )}
            </>
          )}
          {prop === "regador" && (
            <>
              {/* Regador (150×110): corpo, bico com gotas e alça */}
              <path d="M -58 -18 L 42 -18 L 52 42 L -48 42 Z" fill="#2A7B88" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <path d="M -58 -10 L -102 -34" stroke={INK} strokeWidth={9} strokeLinecap="round" />
              <circle cx="-108" cy="-38" r="7" fill="#7FB3D5" stroke={INK} strokeWidth={3} />
              <circle cx="-96" cy="-50" r="5" fill="#7FB3D5" stroke={INK} strokeWidth={3} />
              <circle cx="-116" cy="-52" r="5" fill="#7FB3D5" stroke={INK} strokeWidth={3} />
              <path d="M 42 -12 Q 72 -12 72 14" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
              <ellipse cx="0" cy="-18" rx="34" ry="8" fill="#226874" stroke={INK} strokeWidth={4} />
            </>
          )}
          {prop === "bola" && (
            <>
              {/* Bola perdida (r=48): vermelha com faixa branca */}
              <circle cx="0" cy="0" r="48" fill="#D94F3D" stroke={INK} strokeWidth={6} />
              <path d="M -48 -6 Q 0 14 48 -6 L 48 16 Q 0 34 -48 16 Z" fill="#FFFDF8" stroke={INK} strokeWidth={4} />
              <ellipse cx="-18" cy="-22" rx="14" ry="9" fill="#FFFDF8" opacity="0.7" />
            </>
          )}
        </g>
      </svg>
    );
  }

  // cartaz de desculpa na parede
  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <g transform="translate(760 560) rotate(-3)">
        <rect x="-135" y="-165" width="270" height="330" rx="14" fill="#FFFDF8" stroke={INK} strokeWidth={7} />
        <rect x="-32" y="-182" width="64" height="32" rx="6" fill="#F4C95D" stroke={INK} strokeWidth={4} />
        <text
          x="0"
          y="-60"
          textAnchor="middle"
          fontSize="36"
          fontWeight="800"
          fill={INK}
          fontFamily="sans-serif"
        >
          DESCULPA
        </text>
        <polygon
          points={starPoints(0, 35, 58, 25)}
          fill="#8F8A82"
          stroke={INK}
          strokeWidth={5}
        />
      </g>
    </svg>
  );
};

export function shouldDelegateToPilotoRefinedClip(params: {
  usePilotoRefinedC42C46: boolean;
  audioDir: string;
  durationInFrames: number;
  frame: number;
}): boolean {
  const { usePilotoRefinedC42C46, audioDir, durationInFrames, frame } = params;
  return (
    usePilotoRefinedC42C46 &&
    audioDir === "piloto" &&
    durationInFrames > CLIP_START_FRAME &&
    frame >= CLIP_START_FRAME &&
    frame < CLIP_START_FRAME + CLIP_DURATION_FRAMES
  );
}

export const PilotoV3: React.FC<PilotoV3Props> = ({
  audio,
  cuts,
  audioDir = "piloto",
  starLoop = true,
  usePilotoRefinedC42C46 = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Garante loop literal perfeito entre o frame 0 e o último frame do vídeo
  // (só no piloto e na demo da carta — o loop deles é a estrela acesa).
  if (starLoop && (frame === 0 || frame >= durationInFrames - 1)) {
    return (
      <AbsoluteFill>
        <Audio src={staticFile(`${audioDir}/${audio.audioFile}`)} />
        <StarCloseUp starState="acesa" />
      </AbsoluteFill>
    );
  }

  // C42–C46 usam a encenação refinada (sentar na beira da cama, closes,
  // estrela com relampejo progressivo). A Sequence desloca o frame para o
  // intervalo local 0–384 que a cena-teste espera; o áudio toca aqui, não lá.
  // Guarda duplo (opt-in `usePilotoRefinedC42C46` + `audioDir === "piloto"`):
  // nenhum outro episódio (> 113,5 s) entra neste ramo. A janela
  // [3406, 3791) @ 30 fps é exata para C42 (113,52 s) até C46 (126,3485 s),
  // pois frame 3405 = 113,500 s ainda pertence a C41.
  if (
    shouldDelegateToPilotoRefinedClip({
      usePilotoRefinedC42C46,
      audioDir,
      durationInFrames,
      frame,
    })
  ) {
    return (
      <AbsoluteFill>
        <Audio src={staticFile(`${audioDir}/${audio.audioFile}`)} />
        <Sequence from={CLIP_START_FRAME} durationInFrames={CLIP_DURATION_FRAMES}>
          <RefinamentoCenaTeste audio={audio} cuts={cuts} muteAudio />
        </Sequence>
      </AbsoluteFill>
    );
  }

  const qFrame = quantizeOn2s(frame, 2);
  const timeSec = frame / fps;
  const qTimeSec = qFrame / fps;

  const cut =
    cuts.find((c) => timeSec >= c.start && timeSec < c.end) ??
    cuts[cuts.length - 1];

  const localU = Math.max(
    0,
    Math.min(1, (timeSec - cut.start) / Math.max(0.01, cut.durationSec)),
  );
  // DERIVA DA CÂMERA — LINEAR (passe de movimento, 2026-12-10): o zoom/pan
  // anda em velocidade CONSTANTE o corte inteiro. Antes era
  // Easing.out(Easing.cubic) — "freio suave" — que consumia ~88% da deriva
  // nos primeiros 0,5 s e deixava o quadro quase congelado no resto do
  // corte (medido: movimento dentro do corte caía para 1–3 px). O peso
  // cinematográfico continua na ENTRADA do corte (blur + zoom, wrapper
  // abaixo, cubic-out, 0,25 s); a deriva em si não pode frear. O
  // smoothstep continua no cutTransition e no gesto.
  const easeU = localU;

  const zoomDrift = resolveCamera(cut);
  const zoom = lerp(zoomDrift.zoomStart, zoomDrift.zoomEnd, easeU);
  // Enquadramento por corte (opcional; sem ele vale o drift padrão).
  // Regra de reenquadramento (legenda fora das pernas): zoom < 1.0 é
  // proibido (a camada far deixaria de cobrir o quadro) e o panY tem que
  // trazer os pés para acima da banda da legenda (glifos y≈1505–1547).
  // Os personagens NUNCA sobem: a legenda sai das pernas pelo
  // reenquadramento da câmera, não levantando o elenco (levantar fez os
  // pés saírem do chão no piloto). A deriva mínima (zoom/pan) é imposta
  // em enforceCameraDrift — todo corte deriva, mesmo com manifesto parado.
  const panX = lerp(zoomDrift.panXStart, zoomDrift.panXEnd, easeU);
  const panY = lerp(zoomDrift.panYStart, zoomDrift.panYEnd, easeU);
  // Envelope do gesto no corte (A6b): antecipação → entrada → continuação.
  const gestureScale = gestureEnvelope(localU).scale;
  const transition = cutTransition(cuts, cut, frame, fps);
  // ENTRADA DE CORTE (blur + zoom, ideia externa): nos primeiros 0.25 s
  // de cada corte o conteúdo da cena entra com blur 15px→0 e scale
  // 1.12→1 (cubic-out). É a transição que elimina o "corte seco" — e
  // cobre o antigo settle de zoom do cutTransition, removido acima.
  // Aplica-se ao wrapper da cena (Camera25D ou WalkStrip), NUNCA à
  // legenda — que fica fora do wrapper e continua nítida. StarCloseUp e
  // RefinamentoCenaTeste não passam por aqui (loop literal).
  //
  // TREMIDA (Adeni 2026-12-10 23:36): a entrada NÃO dispara como "corte"
  // entre dois planos da MESMA cena contínua — mesma cena + mesmo elenco
  // + câmera contínua na fronteira (zoom/pan sem salto). Dois planos
  // seguidos do mesmo lugar, só com o zoom mudando, liam como glitch
  // (a semente C3/C4: blur+zoom entre dois planos do vizinho no quintal).
  // Sem salto de câmera, a tomada continua — o espectador vê UM plano
  // que respira, não dois. Quando o enquadramento muda de verdade
  // (outra cena, outro elenco, close de rosto, salto de zoom/pan), a
  // entrada dispara normalmente.
  const cutIdx = cuts.findIndex((c) => c.cutIndex === cut.cutIndex);
  const prevCut = cutIdx > 0 ? cuts[cutIdx - 1] : undefined;
  const skipEntrance = (() => {
    if (!prevCut) return false;
    if (prevCut.sceneId !== cut.sceneId) return false;
    if (prevCut.cast.length !== cut.cast.length) return false;
    if (!prevCut.cast.every((c, i) => c === cut.cast[i])) return false;
    const prevCam = resolveCamera(prevCut);
    // Continuidade da câmera: zoom e pan quase iguais na fronteira.
    // O limiar de pan é 50 px no palco — a zoom ~1,4 isso move a imagem
    // menos de 75 px na tela, abaixo do que o olho lê como plano novo;
    // um salto maior (ou de zoom) é enquadramento novo de verdade e a
    // entrada dispara. (Antes era 40; 50 porque o reenquadramento L1 da
    // semente move o panY em 42 px na fronteira C1→C2 sem trocar o plano.)
    return (
      Math.abs(zoomDrift.zoomStart - prevCam.zoomEnd) <= 0.1 &&
      Math.abs(zoomDrift.panXStart - prevCam.panXEnd) <= 50 &&
      Math.abs(zoomDrift.panYStart - prevCam.panYEnd) <= 50
    );
  })();
  const cutInU = Math.max(
    0,
    Math.min(1, (timeSec - cut.start) / MOTION_TOKENS.cutEntrance.durationSec),
  );
  const cutInEase = interpolate(cutInU, [0, 1], [0, 1], {
    easing: Easing.out(Easing.cubic),
  });
  const entranceBlur = skipEntrance
    ? 0
    : interpolate(cutInEase, [0, 1], [MOTION_TOKENS.cutEntrance.blurPx, 0]);
  const entranceScale = skipEntrance
    ? 1
    : interpolate(cutInEase, [0, 1], [MOTION_TOKENS.cutEntrance.scaleFrom, 1]);
  const visemeNow = activeVisemeAt(timeSec, audio.visemes);
  const blinkNow = ((qTimeSec + cut.cutIndex * 0.6) % 3.5) < 0.14;
  const cutStartFrame = Math.round(cut.start * fps);
  const cutLocalFrame = Math.max(0, frame - cutStartFrame);
  const cutFrames = Math.max(1, Math.round(cut.durationSec * fps));
  const effectOverlay = (() => {
    const ef = cut.effect;
    if (!ef) return null;
    switch (ef.type) {
      case "glow":
        return (
          <Glow
            x={ef.x ?? 540}
            y={ef.y ?? 960}
            radius={ef.radius ?? 260}
            color={ef.color}
            opacity={ef.opacity}
          />
        );
      case "halo":
        return (
          <Halo
            x={ef.x ?? 540}
            y={ef.y ?? 680}
            rx={ef.rx}
            ry={ef.ry}
            color={ef.color}
            strokeWidth={ef.strokeWidth}
            opacity={ef.opacity}
            bob={ef.bob}
          />
        );
      case "hud":
        return (
          <GameHud
            hearts={ef.hearts}
            maxHearts={ef.maxHearts}
            score={ef.score}
            x={ef.x}
            y={ef.y}
          />
        );
      case "floatText":
        return (
          <FloatText
            text={ef.text}
            x={ef.x ?? 540}
            y={ef.y ?? 760}
            progress={localU}
            color={ef.color}
            fontSize={ef.fontSize}
          />
        );
    }
  })();

  // Corte de caminhada (pose "walk" num cenário com extensões): o fundo
  // ROLA atrás do personagem (WalkStrip) — nunca andar no lugar com o
  // cenário parado. O WalkStrip vai dentro de uma Sequence para o frame
  // local dele ser o frame da caminhada; zoom/panY/viseme vêm do corte
  // (quadro global) e a legenda continua por cima, como nos cortes normais.
  // Só vale para o Guto sozinho em cena (o WalkStrip só desenha o Guto);
  // qualquer outro elenco cai no caminho normal — onde um personagem só
  // ATRAVESSA o quadro (ver isTravelWalkCut abaixo) em vez de pedalar
  // parado.
  const isWalkCut =
    cut.pose === "walk" &&
    cut.sceneId in SCENE_EXTENSIONS &&
    cut.cast.length === 1 &&
    cut.cast[0] === "guto";
  if (isWalkCut) {
    const cutStartFrame = Math.round(cut.start * fps);
    const walkGesture =
      cut.gestures?.guto ?? cut.gesture ?? (cut.speaker === cut.cast[0] ? "abre" : "none");
    return (
      <AbsoluteFill>
        <Audio src={staticFile(`${audioDir}/${audio.audioFile}`)} />
        <AbsoluteFill
          style={{
            filter: `blur(${entranceBlur.toFixed(2)}px)`,
            transform: `scale(${entranceScale.toFixed(4)})`,
            willChange: "transform, filter",
          }}
        >
          <Sequence from={cutStartFrame} durationInFrames={cutFrames}>
            <WalkStrip
              sceneId={cut.sceneId as WalkableSceneId}
              durationInFrames={cutFrames}
              zoom={zoom}
              panY={panY}
              expression={cut.expression}
              viseme={visemeNow}
              gesture={walkGesture}
              clockRunning={cut.clockRunning ?? false}
              starState={cut.starState}
              gestureScale={gestureScale}
            />
          </Sequence>
        </AbsoluteFill>
        {effectOverlay}
        {transition.black > 0.001 && (
          <AbsoluteFill
            style={{
              backgroundColor: "#140F0C",
              opacity: transition.black,
              pointerEvents: "none",
            }}
          />
        )}
        <Subtitles
          words={audio.words}
          smartGrouping
          cutBoundaries={cuts.map((c) => c.start)}
        />
      </AbsoluteFill>
    );
  }

  // Corte de caminhada sem extensões (pose "walk" que NÃO virou WalkStrip):
  // o personagem atravessa o quadro em vez de pedalar no lugar. Só vale
  // para um personagem só — com dois em cena a dupla já ocupa quase o
  // quadro inteiro com zoom e não há para onde atravessar; esses cortes
  // ficam parados (limitação conhecida). O deslocamento é calculado no
  // espaço da TELA (centro na tela = 540 + (centro no palco - 540)*zoom
  // - panX) e convertido de volta para o palco, então ele fica inteiro em
  // quadro em QUALQUER zoom/panX do corte. O wrapper do elenco move
  // personagens E props diegéticos juntos (a carta anda na mão; sem isso
  // ela flutuaria no lugar antigo).
  // A6a (aceleração): a travessia NÃO é linear — o personagem começa devagar,
  // ganha velocidade no meio e para devagar no fim (smoothstep). Velocidade
  // constante do começo ao fim reprova a régua; a câmera (easeU cúbico) e o
  // envelope de gesto já aceleram, a caminhada era o único movimento linear.
  const travelU = localU * localU * (3 - 2 * localU);
  const isTravelWalkCut = cut.pose === "walk" && cut.cast.length === 1;
  const panXSweep = isTravelWalkCut
    ? lerp(-WALK_TRAVEL_PAN_SWEEP_PX, WALK_TRAVEL_PAN_SWEEP_PX, travelU)
    : 0;
  const panXEff = panX + panXSweep;
  const travelX = (() => {
    if (!isTravelWalkCut) return 0;
    const halfW = (WALK_TRAVEL_BOX_W / 2) * zoom;
    const stageCenterFor = (screenX: number) =>
      540 + (screenX - 540 + panXEff) / zoom;
    const baseCenter = (cut.stageLeft ?? 260) + WALK_TRAVEL_BOX_W / 2;
    const x0 = stageCenterFor(halfW + WALK_TRAVEL_MARGIN_PX) - baseCenter;
    const x1 =
      stageCenterFor(1080 - halfW - WALK_TRAVEL_MARGIN_PX) - baseCenter;
    return lerp(x0, x1, travelU);
  })();

  const isMacroStar = cut.prop === "close_estrela";
  // Narrador fora de cena: o speaker (Guto narrando) não está no cast — os
  // personagens em cena ouvem a narração (gesto "ouvinte") em vez de ficarem
  // parados com "none". O piloto já tem 5 cortes assim (C6, C8, C10, C36, C37).
  const speakerOffScreen = !cut.cast.includes(cut.speaker as CharacterId);

  // VISTA DO CORTE: o manifesto pode pedir a vista (cut.view) — sem ela
  // vale o comportamento antigo (dois personagens em cena = "3q", um só
  // = "frontal"). Os personagens são sempre DE FRENTE, como no Vitinho:
  // a variedade vem do enquadramento, não de girar o personagem (o perfil
  // foi tentado e rejeitado pelo Adeni em 2026-12-10 — ver
  // docs/ANGULO-LATERAL-K1.md).
  const nChars = cut.cast.length;
  const isFaceShot = cut.shot === "rosto";
  const requestedView: CharacterView =
    cut.view ?? (nChars >= 2 ? "3q" : "frontal");

  const castNodes = (
    <AbsoluteFill
      style={{ transform: `translateX(${travelX.toFixed(2)}px)` }}
    >
      {/* Multidão de fundo (crowd:true): atrás do elenco, nunca em close
          de rosto e nunca em corte de caminhada (o WalkStrip não passa
          por aqui). */}
      {cut.crowd && !isFaceShot && <CrowdFigures frame={qFrame} />}
      {cut.cast.map((charId, idx) => {
        const Rig = CHARACTER_RIGS[charId];
        const rigView = requestedView;
        // Encenação com 1–3 personagens (regra #2a): 1 = centro, com
        // stageLeft valendo; 2 = 110/450 (o par antigo); 3 = 20/370/720
        // com caixas menores (340×523, sem sobrepor — os centros ficam
        // 350 px apart, como no par). stageLeft só vale com 1 personagem:
        // com 2+ ele empilharia todo mundo no mesmo x. Close de rosto
        // centraliza sempre (stageLeft ignorado — a zoom 7,5, qualquer
        // deslocamento em x joga o rosto para fora do quadro).
        const leftPx = isFaceShot
          ? 260
          : nChars === 1
            ? (cut.stageLeft ?? 260)
            : nChars === 2
              ? (idx === 0 ? 110 : 450)
              : (idx === 0 ? 20 : idx === 1 ? 370 : 720);
        const boxWidth = isFaceShot ? 560 : nChars === 1 ? 560 : nChars === 2 ? 520 : 340;
        const boxHeight = isFaceShot ? 860 : nChars === 1 ? 860 : nChars === 2 ? 800 : 523;
        const isSpeakingOnCamera = cut.speaker === charId;
        // O gesto pode vir do corte (cut.gestures[charId] > cut.gesture >
        // derivado: fala "abre", ouvinte de narração fora de cena "ouvinte").
        const gesture =
          cut.gestures?.[charId] ??
          cut.gesture ??
          (isSpeakingOnCamera ? "abre" : speakerOffScreen ? "ouvinte" : "none");
        // Olhar para baixo (ler) e plantar: as pupilas descem junto com a
        // cabeça (Eyes prende lookAt em ±9/±7) — sem isso a cabeça curva
        // mas o olhar continua para frente e a leitura/o plantio não lê.
        // Apontar para a esquerda: as pupilas viram para o objeto.
        const lookAt =
          gesture === "olhar-baixo" || gesture === "plantar"
            ? { x: 0, y: 7 }
            : gesture === "aponta-esq"
              ? { x: -9, y: 0 }
              : { x: 0, y: 0 };
        // Em travessias sem extensão (M6), o passo acompanha travelU para
        // os pés não patinarem durante a aceleração/desaceleração.
        const rigFrame = isTravelWalkCut
          ? Math.round(travelU * cutFrames)
          : qFrame + idx * 9;

        return (
          <div
            key={`${cut.cutIndex}-${charId}`}
            style={{
              position: "absolute",
              left: leftPx,
              bottom: 260,
              width: boxWidth,
              height: boxHeight,
            }}
          >
            <Rig
              view={rigView}
              expression={cut.expression}
              viseme={isSpeakingOnCamera ? visemeNow : "X"}
              pose={cut.pose ?? "stand"}
              gesture={gesture}
              lookAt={lookAt}
              propState={cut.starState}
              blink={blinkNow}
              frame={rigFrame}
              acting={{
                gestureScale,
                cutLocalFrame,
                prevExpression: prevCut?.expression,
              }}
            />
          </div>
        );
      })}
      <DiegeticProp
        prop={cut.prop}
        gesture={
          cut.gestures?.[cut.cast[0] as CharacterId] ??
          cut.gesture ??
          (cut.speaker === cut.cast[0]
            ? "abre"
            : speakerOffScreen
              ? "ouvinte"
              : "none")
        }
        frame={frame}
        easeU={easeU}
        propAnim={cut.propAnim ?? "none"}
        stageLeft={nChars === 1 ? cut.stageLeft : undefined}
        sceneId={cut.sceneId}
        characterId={cut.cast[0] as CharacterId}
      />
    </AbsoluteFill>
  );

  const sceneLayers = buildSceneLayers(cut.sceneId, castNodes, {
    frame: qFrame,
    mood: cut.mood,
    // Relógio da história (torre da praça / parede da sala): o frame local
    // é o frame dentro do corte — os ponteiros andam a partir do corte
    // que liga o relógio (clockRunning), não do início do vídeo.
    clockRunning: cut.clockRunning ?? false,
    clockFrame: frame - Math.round(cut.start * fps),
    rain: cut.rain,
    framing: cut.framing,
  });

  return (
    <AbsoluteFill>
      <Audio src={staticFile(`${audioDir}/${audio.audioFile}`)} />
      {isMacroStar ? (
        <StarCloseUp starState={cut.starState} />
      ) : (
        <>
          <AbsoluteFill
            style={{
              filter: `blur(${entranceBlur.toFixed(2)}px)`,
              transform: `scale(${entranceScale.toFixed(4)})`,
              willChange: "transform, filter",
            }}
          >
            <Camera25D
              panX={panXEff}
              panY={panY}
              zoom={zoom}
              farLayer={sceneLayers.farLayer}
              midLayer={sceneLayers.midLayer}
              fgLayer={sceneLayers.fgLayer}
            />
          </AbsoluteFill>
          {effectOverlay}
          {transition.black > 0.001 && (
            <AbsoluteFill
              style={{
                backgroundColor: "#140F0C",
                opacity: transition.black,
                pointerEvents: "none",
              }}
            />
          )}
        </>
      )}
      {/* Noite forte (mood "noite"): véu azul de quadro inteiro + estrelas +
          lua, por cima do cenário e ABAIXO da legenda (que fica amarela e
          legível). O "night" legado só tinta o far e lê como dia — por isso
          a narração "à noite" era contradita pela imagem. Não confundir com
          o "night" do piloto: este overlay só dispara com mood === "noite". */}
      {cut.mood === "noite" && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(13, 12, 42, 0.45)",
            }}
          />
          <svg
            viewBox="0 0 1080 1920"
            style={{ position: "absolute", inset: 0 }}
          >
            {/* Lua (canto superior direito, na área do céu) */}
            <circle cx={892} cy={168} r={52} fill="#F5EFD8" opacity={0.14} />
            <circle cx={892} cy={168} r={34} fill="#F5EFD8" opacity={0.95} />
            <circle cx={882} cy={158} r={7} fill="#DCD5B8" opacity={0.7} />
            <circle cx={902} cy={178} r={5} fill="#DCD5B8" opacity={0.7} />
            {/* Estrelas (posições fixas — determinístico; ficam no céu) */}
            {[
              [120, 130, 4], [260, 90, 3], [400, 160, 4], [540, 110, 3],
              [680, 190, 4], [820, 90, 3], [960, 230, 4], [180, 260, 3],
              [330, 300, 4], [620, 300, 3], [760, 330, 4], [980, 380, 3],
              [60, 420, 3], [470, 380, 3],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill="#FFFFFF" opacity={0.9} />
            ))}
          </svg>
        </AbsoluteFill>
      )}
      <Subtitles
        words={audio.words}
        smartGrouping
        cutBoundaries={cuts.map((c) => c.start)}
      />
    </AbsoluteFill>
  );
};
