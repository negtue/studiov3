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
import { Camera25D } from "../engine/Camera25D";
import {
  SCENE_EXTENSIONS,
  renderFgFraming,
  renderMidProp,
  type WalkableSceneId,
} from "./index";

export interface WalkStripProps {
  /** Cenário da caminhada (só cidade e bairro têm extensões). */
  sceneId: WalkableSceneId;
  /** Trechos a percorrer, na ordem. Padrão: base + todas as extensões. */
  segments?: string[];
  /** Duração total da caminhada em frames. Padrão: a da composição. */
  durationInFrames?: number;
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
 * +panX para ficar parado no quadro. Os props do mid (ex.: hidrante,
 * caixa de correio) rolam a 1.0x — mais rápido que o fundo, que é o
 * parallax correto (estão mais perto da câmera que os prédios).
 *
 * A moldura do fg NÃO passa pelo pan da câmera: ela é um overlay fixo,
 * senão voaria para fora do quadro numa caminhada longa (mesmo padrão da
 * vinheta, que é overlay fixo fora do Camera25D).
 */
export const WalkStrip: React.FC<WalkStripProps> = ({
  sceneId,
  segments,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: compDuration } = useVideoConfig();
  const total = durationInFrames ?? compDuration;

  const list = SCENE_EXTENSIONS[sceneId];
  const chosen = segments
    ? list.filter((s) => segments.includes(s.id))
    : list;
  const n = Math.max(1, chosen.length);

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

  const farLayer = (
    <div
      style={{
        display: "flex",
        width:
          n * WALK_SEGMENT_WIDTH -
          (n - 1) * WALK_SEGMENT_OVERLAP_PX,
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
    </div>
  );

  const midLayer = (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {renderMidProp(sceneId, frame)}
      <div
        style={{
          position: "absolute",
          left: WALK_CHAR_LEFT,
          bottom: WALK_CHAR_BOTTOM,
          width: WALK_CHAR_WIDTH,
          height: WALK_CHAR_HEIGHT,
          transform: `translateX(${panX.toFixed(2)}px)`,
        }}
      >
        <Guto
          view="frontal"
          expression="neutro"
          viseme="X"
          pose="walk"
          lookAt={{ x: 0, y: 0 }}
          blink={blinkNow}
          frame={frame}
        />
      </div>
    </div>
  );

  return (
    <AbsoluteFill>
      <Camera25D
        panX={panX}
        panY={0}
        zoom={1}
        farLayer={farLayer}
        midLayer={midLayer}
      />
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {renderFgFraming(sceneId)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
