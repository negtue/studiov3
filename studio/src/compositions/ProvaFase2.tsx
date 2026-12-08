import React from "react";
import { Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera25D } from "../engine/Camera25D";
import { activeVisemeAt, lerp, quantizeOn2s, smoothstep } from "../engine/motion";
import { Subtitles } from "../engine/Subtitles";
import { GutoRig } from "../rigs/GutoRig";
import { MaeRig } from "../rigs/MaeRig";
import { buildSalaLayers } from "../scenes/SalaScene";
import type { AudioManifest, CharacterRigProps } from "../schema/episode";

export interface ProvaSegment {
  id: string;
  speaker: "guto" | "mae";
  start: number;
  end: number;
  durationSec: number;
  text: string;
}

export type ProvaFase2Props = {
  audio: AudioManifest;
  segments: ProvaSegment[];
};

/**
 * Cena-Prova (Fase 2 — ~12,4 s):
 * 1) Wide Dois-Shot (Guto + Mãe): parallax 3 camadas, pés plantados no chão da camada mid.
 * 2) Close Mãe (tensão): sobrancelhas franzidas visíveis + visemas Rhubarb reais.
 * 3) Close Guto (culpa -> carinho/estrela acesa com spring).
 */
export const ProvaFase2: React.FC<ProvaFase2Props> = ({ audio, segments }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Cadência desenhada "on 2s" (15 poses/s efetivas)
  const qFrame = quantizeOn2s(frame, 2);
  const timeSec = frame / fps;
  const qTimeSec = qFrame / fps;

  const s0 = segments[0];
  const s1 = segments[1];
  const s2 = segments[2];

  const blinkGuto = ((qTimeSec + 0.7) % 3.4) < 0.14;
  const blinkMae = ((qTimeSec + 1.9) % 3.9) < 0.14;
  const visemeNow = activeVisemeAt(timeSec, audio.visemes);

  // Determina o plano ativo pelos tempos exatos do áudio
  const shotIndex = timeSec < s1.start ? 0 : timeSec < s2.start ? 1 : 2;
  const seg = segments[shotIndex];
  const localU = Math.max(
    0,
    Math.min(1, (timeSec - seg.start) / Math.max(0.01, seg.durationSec)),
  );
  const easeU = smoothstep(localU);

  // Câmera por plano
  let zoom = 1.0;
  let panX = 0;
  let panY = 0;

  if (shotIndex === 0) {
    zoom = lerp(1.0, 1.08, easeU);
    panX = lerp(-24, 22, easeU);
    panY = lerp(12, -8, easeU);
  } else if (shotIndex === 1) {
    // Close na Mãe (posicionada em left ~110px + half 280 -> x~390, cabeça y~830)
    zoom = lerp(1.52, 1.62, easeU);
    panX = lerp(-155, -145, easeU);
    panY = lerp(-45, -60, easeU);
  } else {
    // Close no Guto (x~750, peito/rosto y~980)
    zoom = lerp(1.54, 1.66, easeU);
    panX = lerp(165, 155, easeU);
    panY = lerp(55, 35, easeU);
  }

  // Estados de atuação do Guto
  const gutoSpeaking = shotIndex === 0 || shotIndex === 2;
  const gutoReignited = shotIndex === 2 && localU >= 0.48;
  const gutoExpr: CharacterRigProps["expression"] =
    shotIndex === 0
      ? "feliz"
      : shotIndex === 1
        ? "tensao"
        : gutoReignited
          ? "carinho"
          : "culpa";
  const gutoGesture: CharacterRigProps["gesture"] =
    shotIndex === 0
      ? localU < 0.52
        ? "aponta"
        : "abre"
      : shotIndex === 2
        ? gutoReignited
          ? "abre"
          : "ombros-caidos"
        : "none";
  const gutoStar: CharacterRigProps["propState"] =
    shotIndex === 2 && !gutoReignited ? "apagada" : "acesa";
  const gutoLook: CharacterRigProps["lookAt"] =
    shotIndex === 2 && !gutoReignited
      ? { x: 0, y: 6 }
      : shotIndex === 0
        ? { x: -4, y: 0 }
        : { x: 0, y: 0 };

  // Estados de atuação da Mãe
  const maeSpeaking = shotIndex === 1;
  const maeExpr: CharacterRigProps["expression"] =
    shotIndex === 1 ? "tensao" : "carinho";
  const maeGesture: CharacterRigProps["gesture"] =
    shotIndex === 1 && localU > 0.15 && localU < 0.85 ? "aponta" : "none";

  // Pop suave com spring quando a estrela reacende no Shot 3
  const starPop =
    shotIndex === 2 && gutoReignited
      ? 1 +
        0.04 *
          spring({
            frame: Math.max(0, Math.round((timeSec - (s2.start + s2.durationSec * 0.48)) * fps)),
            fps,
            config: { damping: 10, stiffness: 160 },
          })
      : 1;

  // Coordenadas no plano principal (midLayer): Mãe 1020 px de altura, Guto ~81% (830 px)
  // Pés de ambos alinhados à mesma linha do chão (top + height*0.90 ≈ 1580 px).
  const charsNode = (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 110,
          top: 560,
          width: 560,
          height: 1020,
        }}
      >
        <MaeRig
          view="frontal"
          expression={maeExpr}
          viseme={maeSpeaking ? visemeNow : "X"}
          pose="idle"
          gesture={maeGesture}
          lookAt={shotIndex === 0 ? { x: 5, y: 2 } : { x: 0, y: 0 }}
          blink={blinkMae}
          frame={qFrame}
        />
      </div>

      <div
        style={{
          position: "absolute",
          left: 485,
          top: 750,
          width: 490,
          height: 830,
          transform: `scale(${starPop.toFixed(3)})`,
          transformOrigin: "50% 65%",
        }}
      >
        <GutoRig
          view={shotIndex === 0 ? "3q" : "frontal"}
          expression={gutoExpr}
          viseme={gutoSpeaking ? visemeNow : "X"}
          pose="idle"
          gesture={gutoGesture}
          lookAt={gutoLook}
          propState={gutoStar}
          blink={blinkGuto}
          frame={qFrame}
        />
      </div>
    </div>
  );

  const { farLayer, midLayer, fgLayer } = buildSalaLayers(charsNode);

  // Micro-fade de 4 frames apenas na entrada do Shot 1 para Shot 2
  const fadeOp =
    shotIndex === 1
      ? interpolate(timeSec - s1.start, [0, 0.12], [0.85, 1], {
          extrapolateRight: "clamp",
        })
      : 1;

  return (
    <div style={{ width: 1080, height: 1920, opacity: fadeOp, backgroundColor: "#140F0C" }}>
      <Camera25D
        panX={panX}
        panY={panY}
        zoom={zoom}
        farLayer={farLayer}
        midLayer={midLayer}
        fgLayer={fgLayer}
      />
      <Audio src={staticFile(`prova/${audio.audioFile}`)} />
      <Subtitles words={audio.words} />
    </div>
  );
};
