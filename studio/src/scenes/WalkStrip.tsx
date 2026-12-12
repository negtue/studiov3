import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CHARACTER_RIGS } from "../rigs";
import type { Expression, Viseme, CharacterRigProps } from "../schema/episode";
import { Camera25D } from "../engine/Camera25D";
import {
  DriftingClouds,
  PracaClouds,
  PracaCodeMid,
  SCENE_EXTENSIONS,
  renderFgFraming,
  renderMidProp,
  type WalkableSceneId,
} from "./index";

export interface WalkStripProps {
  /** Cenário da caminhada (só cidade, bairro e praça têm extensões). */
  sceneId: WalkableSceneId;
  /** Trechos a percorrer, na ordem. Padrão: base + todas as extensões. */
  segments?: string[];
  /** Duração total da caminhada em frames. Padrão: a da composição. */
  durationInFrames?: number;
  /**
   * Enquadramento do corte (quando o WalkStrip é um CORTE de episódio, não
   * uma composição própria): zoom e panY valem a mesma regra de legenda
   * fora das pernas dos cortes normais (pés acima de y≈1488 — ex.: zoom
   * 1,32–1,36 com panY 295–319). O panX é do próprio WalkStrip (a faixa
   * rola); o personagem é contra-transladado e fica no centro.
   */
  zoom?: number;
  panY?: number;
  /** Quem caminha (padrão: Guto neutro, sem fala — o uso de showcase). */
  expression?: Expression;
  viseme?: Viseme;
  gesture?: CharacterRigProps["gesture"];
  /** Relógio da história (torre da praça): false = parado às 3h. */
  clockRunning?: boolean;
  /** Escala do gesto (envelope A6b do corte); sem ela vale 1. */
  gestureScale?: number;
  // A estrela da camisa: "apagada" (cinza) ou "acesa" (amarela). A
  // estrela é a IDENTIDADE do Guto — ela acende/apaga com a história.
  // Sem passar "apagada", a estrela acende no meio da caminhada e a
  // história perde o sentido (foi o bug do primeiro render do relógio).
  starState?: "normal" | "acesa" | "apagada" | "tremendo" | "gigante";
}

/** Largura de um trecho de fundo (um far.png). */
export const WALK_SEGMENT_WIDTH = 1080;
/**
 * Sobreposição entre trechos vizinhos (px). Sem ela, o pan fracionado deixa
 * uma fresta subpixel de 1px na costura entre dois far.png (o fundo escuro
 * aparece). Com 2px de sobreposição a costura some: o conteúdo na borda é
 * céu/chão uniforme nos dois lados, então cobrir 2px não muda nada.
 */
export const WALK_SEGMENT_OVERLAP_PX = 2;
/** Tamanho do personagem (igual ao piloto, 1 personagem = centralizado). */
export const WALK_CHAR_WIDTH = 560;
export const WALK_CHAR_HEIGHT = 860;
export const WALK_CHAR_LEFT = 260;
export const WALK_CHAR_BOTTOM = 260;

/**
 * WalkStrip — o Guto andando e o fundo rolando.
 *
 * A faixa de fundo é a base + as extensões do cenário, lado a lado, e a
 * câmera (Camera25D, o mesmo parallax S2: far 0.6x / mid 1.0x) desliza por
 * ela em velocidade constante. O personagem fica centralizado no quadro,
 * andando no lugar (pose="walk"), enquanto prédios/casas diferentes passam
 * atrás dele — como uma caminhada de verdade pela rua.
 *
 * Como o far move a 0.6x, o panX vai até (n-1)*1080/0.6 para a faixa andar
 * (n-1)*1080 px. O personagem está no mid (1.0x) e é contra-transladado em
 * +panX/zoom para ficar parado no quadro: a Camera25D aplica
 * translate(-panX) scale(zoom) sobre o centro do palco, então o centro do
 * personagem na tela é 540 + c*zoom - panX para uma contra-translação c —
 * só c = panX/zoom deixa o centro em 540. Com +panX puro (o bug antigo)
 * sobrava panX*(zoom-1) de deriva: com zoom 1,32–1,36 e panXMax ≈ 1797
 * (praça, n=2) ele andava ~600 px para a direita e saía do quadro antes
 * do fim do corte. Com zoom=1 (showcase) as duas fórmulas coincidem —
 * por isso o showcase parecia certo e os cortes de episódio, não.
 * Os props do mid (ex.: hidrante, caixa de correio) rolam a 1.0x — mais
 * rápido que o fundo, que é o parallax correto (estão mais perto da
 * câmera que os prédios).
 *
 * A moldura do fg NÃO passa pelo pan da câmera: ela é um overlay fixo,
 * senão voaria para fora do quadro numa caminhada longa (mesmo padrão da
 * vinheta, que é overlay fixo fora do Camera25D).
 *
 * Uso como CORTE de episódio (PilotoV3, pose "walk"): renderizar dentro de
 * um <Sequence from={cutStart} durationInFrames={cutFrames}> e passar
 * durationInFrames={cutFrames} + zoom/panY do corte + expression/viseme/
 * gesture/starState do personagem. O frame local da Sequence é o frame da caminhada.
 */
export const WalkStrip: React.FC<WalkStripProps> = ({
  sceneId,
  segments,
  durationInFrames,
  zoom = 1,
  panY = 0,
  expression = "neutro",
  viseme = "X",
  gesture,
  clockRunning = false,
  starState = "normal",
  gestureScale,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration } = useVideoConfig();
  const total = durationInFrames ?? compDuration;

  const list = SCENE_EXTENSIONS[sceneId];
  if (segments) {
    const validIds = new Set(list.map((s) => s.id));
    const unknown = segments.filter((id) => !validIds.has(id));
    if (unknown.length > 0) {
      console.warn(
        `[WalkStrip] segmentos desconhecidos para "${sceneId}": ${unknown.join(", ")}`,
      );
    }
  }
  const chosen = segments
    ? list.filter((s) => segments.includes(s.id))
    : list;
  if (chosen.length === 0) {
    throw new Error(
      `[WalkStrip] nenhum segmento válido para "${sceneId}" (recebido: ${(segments ?? []).join(", ")})`,
    );
  }
  const n = chosen.length;

  const panXMax =
    ((n - 1) * (WALK_SEGMENT_WIDTH - WALK_SEGMENT_OVERLAP_PX)) / 0.6;
  const panX = interpolate(
    frame,
    [0, Math.max(1, total - 1)],
    [0, panXMax],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const Guto = CHARACTER_RIGS.guto;
  // Piscada periódica (mesmo padrão do piloto: fecha 0.14s a cada 3.5s).
  // O prop `blink` é momentâneo (olhos fechados), não "piscar ligado".
  // Deslocamento de 1.0s para o quadro 0 abrir com os olhos abertos.
  const blinkNow = ((frame / 30 + 1.0) % 3.5) < 0.14;

  const stripWidth =
    n * WALK_SEGMENT_WIDTH - (n - 1) * WALK_SEGMENT_OVERLAP_PX;

  const farLayer = (
    <div
      style={{
        position: "relative",
        display: "flex",
        width: stripWidth,
        height: 1920,
      }}
    >
      {chosen.map((seg, i) => (
        <Img
          key={seg.id}
          src={staticFile(seg.farPng)}
          style={{
            width: WALK_SEGMENT_WIDTH,
            height: 1920,
            objectFit: "cover",
            flexShrink: 0,
            marginLeft: i === 0 ? 0 : -WALK_SEGMENT_OVERLAP_PX,
          }}
        />
      ))}
      {/* Nuvens em código na praça: andam com o far (0,6×) — nuvem não corre. */}
      {sceneId === "praca" && <PracaClouds frame={frame} width={stripWidth} />}
      {/* Céu vivo nos outros cenários com faixa (lote vida, A5): as nuvens
          derivam com o far — a faixa rolando não é o único movimento. */}
      {sceneId === "bairro" && (
        <DriftingClouds frame={frame} y1={180} y2={400} seed={2} width={stripWidth} />
      )}
      {sceneId === "cidade" && (
        <DriftingClouds frame={frame} y1={180} y2={420} seed={3} width={stripWidth} />
      )}
    </div>
  );

  const midLayer = (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {sceneId === "praca" ? (
        <PracaCodeMid
          frame={frame}
          running={clockRunning}
          localFrame={frame}
        />
      ) : (
        renderMidProp(sceneId, frame, {
          running: clockRunning,
          localFrame: frame,
        })
      )}
      <div
        style={{
          position: "absolute",
          left: WALK_CHAR_LEFT,
          bottom: WALK_CHAR_BOTTOM,
          width: WALK_CHAR_WIDTH,
          height: WALK_CHAR_HEIGHT,
          transform: `translateX(${(panX / zoom).toFixed(2)}px)`,
        }}
      >
        <Guto
          view="frontal"
          expression={expression}
          viseme={viseme}
          pose="walk"
          gesture={gesture}
          propState={starState}
          lookAt={{ x: 0, y: 0 }}
          blink={blinkNow}
          frame={frame}
          acting={gestureScale !== undefined ? { gestureScale } : undefined}
        />
      </div>
    </div>
  );

  return (
    <AbsoluteFill>
      <Camera25D
        panX={panX}
        panY={panY}
        zoom={zoom}
        farLayer={farLayer}
        midLayer={midLayer}
      />
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {renderFgFraming(sceneId, frame)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
