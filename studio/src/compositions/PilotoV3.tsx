import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Camera25D } from "../engine/Camera25D";
import {
  activeVisemeAt,
  lerp,
  quantizeOn2s,
  smoothstep,
} from "../engine/motion";
import { Subtitles } from "../engine/Subtitles";
import { CHARACTER_RIGS, type CharacterId } from "../rigs";
import { INK } from "../rigs/shared";
import { buildSceneLayers, type SceneId } from "../scenes";
import type { AudioManifest, CharacterRigProps } from "../schema/episode";
import {
  CLIP_DURATION_FRAMES,
  CLIP_START_FRAME,
  RefinamentoCenaTeste,
} from "./RefinamentoCenaTeste";

export interface PilotoCut {
  cutIndex: number;
  lineId: number;
  speaker: string;
  start: number;
  end: number;
  durationSec: number;
  sceneId: SceneId;
  mood: "warm" | "night" | "tense";
  cast: CharacterId[];
  expression: CharacterRigProps["expression"];
  starState: NonNullable<CharacterRigProps["propState"]>;
  prop:
    | "none"
    | "close_estrela"
    | "bolo"
    | "bolo_queimado"
    | "cobertor"
    | "cartaz";
  zoomStart: number;
  zoomEnd: number;
  rain: boolean;
}

export type PilotoV3Props = {
  audio: AudioManifest;
  cuts: PilotoCut[];
};

function starPoints(cx: number, cy: number, re: number, ri: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? re : ri;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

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
  const starScale = isGiant ? 1.18 : 1.0;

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

const DiegeticProp: React.FC<{
  prop: PilotoCut["prop"];
}> = ({ prop }) => {
  if (prop === "none" || prop === "close_estrela") return null;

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

export const PilotoV3: React.FC<PilotoV3Props> = ({ audio, cuts }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Garante loop literal perfeito entre o frame 0 e o último frame do vídeo
  if (frame === 0 || frame >= durationInFrames - 1) {
    return (
      <AbsoluteFill>
        <Audio src={staticFile(`piloto/${audio.audioFile}`)} />
        <StarCloseUp starState="acesa" />
      </AbsoluteFill>
    );
  }

  // C42–C46 usam a encenação refinada (sentar na beira da cama, closes,
  // estrela com relampejo progressivo). A Sequence desloca o frame para o
  // intervalo local 0–384 que a cena-teste espera; o áudio toca aqui, não lá.
  if (frame >= CLIP_START_FRAME && frame < CLIP_START_FRAME + CLIP_DURATION_FRAMES) {
    return (
      <AbsoluteFill>
        <Audio src={staticFile(`piloto/${audio.audioFile}`)} />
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
  const easeU = smoothstep(localU);

  const zoom = lerp(cut.zoomStart, cut.zoomEnd, easeU);
  const panX = lerp(-18, 18, easeU);
  const panY = lerp(8, -10, easeU);
  const visemeNow = activeVisemeAt(timeSec, audio.visemes);
  const blinkNow = ((qTimeSec + cut.cutIndex * 0.6) % 3.5) < 0.14;

  const isMacroStar = cut.prop === "close_estrela";
  // Narrador fora de cena: o speaker (Guto narrando) não está no cast — os
  // personagens em cena ouvem a narração (gesto "ouvinte") em vez de ficarem
  // parados com "none". O piloto já tem 5 cortes assim (C6, C8, C10, C36, C37).
  const speakerOffScreen = !cut.cast.includes(cut.speaker as CharacterId);

  const castNodes = (
    <AbsoluteFill>
      {cut.cast.map((charId, idx) => {
        const Rig = CHARACTER_RIGS[charId];
        const twoChars = cut.cast.length === 2;
        const leftPx = twoChars ? (idx === 0 ? 110 : 450) : 260;
        const boxWidth = twoChars ? 520 : 560;
        const boxHeight = twoChars ? 800 : 860;
        const isSpeakingOnCamera = cut.speaker === charId;
        const gesture = isSpeakingOnCamera
          ? "abre"
          : speakerOffScreen
            ? "ouvinte"
            : "none";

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
              view={twoChars ? "3q" : "frontal"}
              expression={cut.expression}
              viseme={isSpeakingOnCamera ? visemeNow : "X"}
              pose="stand"
              gesture={gesture}
              lookAt={{ x: 0, y: 0 }}
              propState={cut.starState}
              blink={blinkNow}
              frame={qFrame + idx * 9}
            />
          </div>
        );
      })}
      <DiegeticProp prop={cut.prop} />
    </AbsoluteFill>
  );

  const sceneLayers = buildSceneLayers(cut.sceneId, castNodes, {
    frame: qFrame,
    mood: cut.mood,
  });

  return (
    <AbsoluteFill>
      <Audio src={staticFile(`piloto/${audio.audioFile}`)} />
      {isMacroStar ? (
        <StarCloseUp starState={cut.starState} />
      ) : (
        <Camera25D
          panX={panX}
          panY={panY}
          zoom={zoom}
          farLayer={sceneLayers.farLayer}
          midLayer={sceneLayers.midLayer}
          fgLayer={sceneLayers.fgLayer}
        />
      )}
      <Subtitles words={audio.words} />
    </AbsoluteFill>
  );
};
