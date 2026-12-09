import React from "react";
import {
  AbsoluteFill,
  Audio,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Camera25D } from "../engine/Camera25D";
import {
  activeVisemeSmoothed,
  blinkAmountAt,
  clamp,
  computeCameraPanForTarget,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  mixHexColor,
  smoothstep,
  speechEnvelopeAt,
} from "../engine/motion";
import { Subtitles } from "../engine/Subtitles";
import { GutoRig } from "../rigs/GutoRig";
import { IrmaRig } from "../rigs/IrmaRig";
import { INK } from "../rigs/shared";
import { buildQuartoRefinadoLayers } from "../scenes/QuartoRefinadoScene";
import type {
  AudioManifest,
  CharacterActingOverrides,
  CharacterRigProps,
} from "../schema/episode";
import type { PilotoCut } from "./PilotoV3";

/**
 * Trecho exato do piloto (C42–C46): 01:53.52–02:06.35 (12,83 s = 385 frames @ 30 fps).
 */
export const CLIP_START_FRAME = 3406;
export const CLIP_DURATION_FRAMES = 385;

const CUT_BOUNDARIES = [113.52, 117.192, 119.784, 121.656, 123.528, 126.367];
const GUTO_BLINKS = [114.65, 117.9, 120.95, 122.75];
const IRMA_BLINKS = [115.25, 118.0, 119.22];

export type RefinamentoCenaTesteProps = {
  audio: AudioManifest;
  cuts: PilotoCut[];
  /** Quando embutido no piloto, o áudio já toca na composição pai. */
  muteAudio?: boolean;
};

function segU(t: number, start: number, end: number): number {
  return clamp((t - start) / Math.max(0.01, end - start), 0, 1);
}

function starPoints(cx: number, cy: number, re: number, ri: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? re : ri;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

const SPARKS = [
  { angle: -2.4, dist: 245, r: 10, phase: 0.2 },
  { angle: -0.75, dist: 270, r: 12, phase: 1.1 },
  { angle: 0.45, dist: 255, r: 9, phase: 2.0 },
  { angle: 1.85, dist: 265, r: 11, phase: 2.9 },
  { angle: 2.75, dist: 240, r: 8.5, phase: 3.7 },
  { angle: -1.55, dist: 285, r: 10.5, phase: 4.5 },
];

/**
 * C46 — Close animado na estrela do peito do Guto com iluminação progressiva,
 * dolly-in suave, halos planos concêntricos e fagulhas no padrão flat da Bíblia.
 */
const StarCloseUpRefinado: React.FC<{
  absTimeSec: number;
  fps: number;
}> = ({ absTimeSec, fps }) => {
  const tLocal = Math.max(0, absTimeSec - 123.528);
  const uAll = clamp(tLocal / 2.839, 0, 1);

  // Acendimento progressivo em duas ondas: "acendeu de novo" (~124.05) e "Mais forte..." (~125.85)
  const igniteU = easeOutCubic(segU(absTimeSec, 123.62, 124.75));
  const surgeU = easeInOutCubic(segU(absTimeSec, 125.65, 125.9));

  const springPop = spring({
    frame: Math.max(0, Math.round((absTimeSec - 124.05) * fps)),
    fps,
    config: { damping: 11, stiffness: 130, mass: 0.9 },
  });
  const surgePop = spring({
    frame: Math.max(0, Math.round((absTimeSec - 125.82) * fps)),
    fps,
    config: { damping: 12, stiffness: 115 },
  });

  const glow = clamp(0.32 + 0.52 * igniteU + 0.16 * surgeU, 0, 1);
  const starFill = mixHexColor("#B5A77B", "#F4C95D", clamp(igniteU * 1.15, 0, 1));
  const brightFill = mixHexColor(starFill, "#FFE48A", surgeU * 0.55);

  const camScale = lerp(1.03, 1.24, easeInOutCubic(uAll));
  const camY = Math.sin(tLocal * 2.1) * 6 - easeInOutCubic(uAll) * 18;
  const camRot = lerp(-0.7, 0.55, easeInOutCubic(uAll));

  const starScale = 0.96 + 0.16 * springPop + 0.09 * surgePop;
  const starPulse = 1 + Math.sin(tLocal * 5.2) * 0.02 * igniteU;
  const haloExpand = 1 + 0.14 * springPop + 0.12 * surgePop + Math.sin(tLocal * 4.2) * 0.03;

  return (
    <AbsoluteFill style={{ backgroundColor: "#226874", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate3d(0, ${camY.toFixed(2)}px, 0) scale(${camScale.toFixed(4)}) rotate(${camRot.toFixed(3)}deg)`,
          transformOrigin: "50% 42%",
        }}
      >
        <svg viewBox="0 0 1080 1920" width="100%" height="100%">
          {/* Camiseta listrada teal em macro (overscan para câmera animada) */}
          <rect x="-120" y="-120" width="1320" height="2160" fill="#2A7B88" />
          <rect
            x="-120"
            y="290"
            width="1320"
            height="135"
            fill="#F4EFE6"
            stroke={INK}
            strokeWidth={8}
          />
          <rect
            x="-120"
            y="1230"
            width="1320"
            height="145"
            fill="#F4EFE6"
            stroke={INK}
            strokeWidth={8}
          />
          <rect x="-120" y="1465" width="1320" height="580" fill="#226874" />

          {/* Halos concêntricos planos progressivos (sem SVG gradients) */}
          <g transform={`translate(540 785) scale(${haloExpand.toFixed(4)})`}>
            <circle cx="0" cy="0" r="420" fill="#F4C95D" opacity={0.1 * glow} />
            <circle cx="0" cy="0" r="325" fill="#F4C95D" opacity={0.18 * glow} />
            <circle cx="0" cy="0" r="238" fill="#FFE082" opacity={0.28 * glow} />
            <circle cx="0" cy="0" r="165" fill="#FFFDF8" opacity={0.14 * glow} />
          </g>

          {/* Raios curtos vetoriais surgindo ao acender */}
          {igniteU > 0.05 ? (
            <g
              transform={`translate(540 785) rotate(${(tLocal * 0.5).toFixed(2)})`}
              opacity={0.75 * igniteU}
            >
              {Array.from({ length: 8 }).map((_, i) => {
                const a = (i * Math.PI) / 4;
                const r0 = 212 + surgeU * 14;
                const r1 = 248 + surgeU * 30;
                return (
                  <line
                    key={i}
                    x1={(Math.cos(a) * r0).toFixed(1)}
                    y1={(Math.sin(a) * r0).toFixed(1)}
                    x2={(Math.cos(a) * r1).toFixed(1)}
                    y2={(Math.sin(a) * r1).toFixed(1)}
                    stroke="#FFE694"
                    strokeWidth={9}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          ) : null}

          {/* Fagulhas estreladas planas */}
          {igniteU > 0.15 ? (
            <g transform="translate(540 785)">
              {SPARKS.map((sp, i) => {
                const drift = sp.dist + 26 * surgeU + Math.sin(tLocal * 3 + sp.phase) * 8;
                const sx = Math.cos(sp.angle) * drift;
                const sy = Math.sin(sp.angle) * drift;
                const op = clamp((igniteU - 0.15) / 0.85, 0, 1) * (0.48 + 0.35 * Math.sin(tLocal * 5 + sp.phase));
                return (
                  <polygon
                    key={i}
                    points={starPoints(sx, sy, sp.r * (1 + 0.3 * surgeU), sp.r * 0.45)}
                    fill="#FFF6CC"
                    opacity={op.toFixed(3)}
                  />
                );
              })}
            </g>
          ) : null}

          {/* Estrela central com escala elástica */}
          <g
            transform={`translate(540 785) scale(${(starScale * starPulse).toFixed(4)})`}
          >
            <polygon
              points={starPoints(0, 0, 186, 82)}
              fill={brightFill}
              stroke={INK}
              strokeWidth={14}
              strokeLinejoin="round"
            />
            <polygon
              points={starPoints(-12, -16, 88, 39)}
              fill="#FFFDF8"
              opacity={0.14 + 0.34 * glow}
            />
          </g>
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const RefinamentoCenaTeste: React.FC<RefinamentoCenaTesteProps> = ({
  audio,
  muteAudio = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const absTimeSec = (CLIP_START_FRAME + frame) / fps;
  const clipWords = audio.words.filter(
    (w) => w.end >= 113.45 && w.start <= 126.4,
  );
  const { viseme: visemeNow, jawOpen } = activeVisemeSmoothed(
    absTimeSec,
    audio.visemes,
  );
  const speechEnv = speechEnvelopeAt(absTimeSec, clipWords, 0.07);
  const jawDropPx = jawOpen * 2.6;

  // Piscadas independentes e suaves (3 estados) para cada personagem
  const gutoBlink = blinkAmountAt(absTimeSec, GUTO_BLINKS, 0.19);
  const irmaBlink = blinkAmountAt(absTimeSec, IRMA_BLINKS, 0.19);

  // Micro-acentos acoplados à janela real de fala
  const talkPulse = Math.sin(absTimeSec * 14.5) * speechEnv;

  // Identifica corte atual (C42..C46)
  const isC42 = absTimeSec < 117.192;
  const isC43 = absTimeSec >= 117.192 && absTimeSec < 119.784;
  const isC44 = absTimeSec >= 119.784 && absTimeSec < 121.656;
  const isC45 = absTimeSec >= 121.656 && absTimeSec < 123.528;
  const isC46 = absTimeSec >= 123.528;

  if (isC46) {
    return (
      <AbsoluteFill>
        {!muteAudio && (
          <Audio
            src={staticFile(`piloto/${audio.audioFile}`)}
            startFrom={CLIP_START_FRAME}
            endAt={CLIP_START_FRAME + CLIP_DURATION_FRAMES}
          />
        )}
        <StarCloseUpRefinado absTimeSec={absTimeSec} fps={fps} />
        <Subtitles
          words={audio.words}
          timeOffsetSec={CLIP_START_FRAME / fps}
          smartGrouping
          cutBoundaries={CUT_BOUNDARIES}
          clipEndSec={126.367}
        />
      </AbsoluteFill>
    );
  }

  // Estados default (redefinidos com precisão por corte)
  let cameraZoom = 1.15;
  let cameraPan = { panX: 0, panY: 0 };
  let cameraRot = 0;

  let warmth = 0;
  let gutoSeatWeight = 1;
  let lampGlowBoost = 0;

  let gutoSpeaking = false;
  let irmaSpeaking = false;

  let gutoExpr: CharacterRigProps["expression"] = "neutro";
  let irmaExpr: CharacterRigProps["expression"] = "triste";
  let gutoLook: { x: number; y: number } = { x: -6, y: 0 };
  let irmaLook: { x: number; y: number } = { x: 6, y: 0 };

  let gutoActing: CharacterActingOverrides = {
    sitFacing: "front",
    hideContactShadow: true,
    armLDeg: 12,
    elbowLDeg: -24,
    armRDeg: -14,
    elbowRDeg: 24,
    leanDeg: -2,
    headTiltDeg: 0,
    headNodPx: 0,
    headTurnX: 0,
    shoulderDropPx: 2,
    bodyDyPx: -44,
    eyelidClose: gutoBlink,
    browLiftPx: 0,
    jawDropPx: 0,
    pupilScale: 1,
    softMouth: true,
    legSwingDeg: Math.sin(absTimeSec * 1.4) * 1.6,
    starGlow: 0,
  };

  let irmaActing: CharacterActingOverrides = {
    sitFacing: "front",
    hideContactShadow: true,
    armLDeg: 12,
    elbowLDeg: -58,
    armRDeg: -12,
    elbowRDeg: 58,
    leanDeg: 1,
    headTiltDeg: 2,
    headNodPx: 3,
    headTurnX: 0,
    shoulderDropPx: 4,
    bodyDyPx: -88,
    eyelidClose: irmaBlink,
    browLiftPx: 0,
    jawDropPx: 0,
    pupilScale: 1,
    softMouth: true,
    legSwingDeg: Math.sin(absTimeSec * 1.3 + 1.1) * 1.4,
  };

  if (isC42) {
    // BEAT 1 — C42 (113.53–117.19): Plano médio dois-shot na beira da cama
    const u = segU(absTimeSec, 113.53, 117.192);
    const camU = easeInOutCubic(u);
    cameraZoom = lerp(1.12, 1.2, camU);
    cameraPan = computeCameraPanForTarget({
      targetX: lerp(462, 452, camU),
      targetY: lerp(1038, 1020, camU),
      screenX: 540,
      screenY: 980,
      zoom: cameraZoom,
    });
    cameraRot = lerp(-0.35, 0.25, camU);

    gutoSpeaking = true;

    // Acomodação física do Guto sentando na beira da cama ("Sentei na beira da cama e fiquei")
    const sitDownU = easeOutCubic(segU(absTimeSec, 113.53, 115.22));
    const settleSpring = easeOutBack(segU(absTimeSec, 114.68, 115.55), 0.9);
    const careU = smoothstep(segU(absTimeSec, 115.65, 116.65));

    gutoSeatWeight = lerp(0.35, 1.0, sitDownU);
    const bodyDy =
      absTimeSec < 114.7
        ? lerp(-64, -52, sitDownU)
        : lerp(-52, -44, settleSpring) + Math.sin(segU(absTimeSec, 114.95, 115.55) * Math.PI) * 3.5;

    // Gesto sutil de mão direita ao narrar ("Eu só fiquei"), depois repousa na beira da cama
    const armGestureU = Math.sin(segU(absTimeSec, 113.6, 114.65) * Math.PI);
    const leanInU = easeInOutCubic(segU(absTimeSec, 115.3, 116.6));

    gutoExpr = careU > 0.45 ? "carinho" : "neutro";
    gutoLook = {
      x: lerp(-5, -8, leanInU),
      y: lerp(3, 1, careU),
    };
    gutoActing = {
      ...gutoActing,
      bodyDyPx: bodyDy,
      leanDeg: lerp(1.5, -3.8, leanInU),
      shoulderDropPx: lerp(0, 4, sitDownU),
      headTiltDeg: lerp(-1.5, -4.0, careU) + talkPulse * 0.8,
      headNodPx: lerp(2, 0, sitDownU) + speechEnv * 1.4,
      headTurnX: lerp(-2, -5, leanInU),
      armLDeg: lerp(16, 12, sitDownU),
      elbowLDeg: lerp(-32, -22, sitDownU),
      armRDeg: lerp(-14, -26, armGestureU),
      elbowRDeg: lerp(26, 66, armGestureU),
      eyelidClose: Math.max(gutoBlink, lerp(0.18, 0.1, careU)),
      browLiftPx: speechEnv * 1.6,
      jawDropPx,
      softMouth: careU <= 0.45,
      starGlow: 0,
    };

    // Reação da Irmã (ouvinte): começa recolhida/triste olhando para baixo, depois ergue o rosto e olha para Guto
    const reactU = easeInOutCubic(segU(absTimeSec, 115.15, 116.55));
    irmaExpr = "triste";
    irmaLook = {
      x: lerp(1, 7.5, reactU),
      y: lerp(6, -1, reactU),
    };
    irmaActing = {
      ...irmaActing,
      leanDeg: lerp(-1.5, 2.8, reactU),
      shoulderDropPx: lerp(6, 2.5, reactU),
      headNodPx: lerp(7.5, 0.5, reactU),
      headTiltDeg: lerp(4.5, -2.5, reactU),
      headTurnX: lerp(0, 4, reactU),
      armLDeg: lerp(14, 10, reactU),
      elbowLDeg: lerp(-88, -68, reactU),
      armRDeg: lerp(-14, -12, reactU),
      elbowRDeg: lerp(88, 66, reactU),
      eyelidClose: Math.max(irmaBlink, lerp(0.32, 0.12, reactU)),
      browLiftPx: lerp(0, 2.2, reactU),
      pupilScale: lerp(0.98, 1.05, reactU),
    };
  } else if (isC43) {
    // BEAT 2 — C43 (117.19–119.78): Close na Irmã ("Guto? Você vai ficar?")
    const u = segU(absTimeSec, 117.192, 119.784);
    const camU = easeInOutCubic(u);
    cameraZoom = lerp(2.15, 2.25, camU);
    cameraPan = computeCameraPanForTarget({
      targetX: 283,
      targetY: lerp(907, 897, camU),
      screenX: 495,
      screenY: 710,
      zoom: cameraZoom,
    });
    cameraRot = lerp(0.35, -0.25, camU);

    irmaSpeaking = true;

    const askStartU = easeOutCubic(segU(absTimeSec, 117.22, 117.85));
    const askWaveU = Math.sin(segU(absTimeSec, 118.0, 119.0) * Math.PI);
    const hopeU = smoothstep(segU(absTimeSec, 117.55, 118.35));

    irmaExpr = hopeU > 0.35 ? "surpresa" : "triste";
    irmaLook = { x: 8, y: -1 };
    irmaActing = {
      ...irmaActing,
      leanDeg: lerp(2.5, 4.2, askStartU),
      shoulderDropPx: lerp(2.5, 1.0, askStartU),
      headTiltDeg: lerp(-3.5, -5.2, askStartU) + talkPulse * 1.1,
      headNodPx: lerp(1, -1.5, askWaveU) + speechEnv * 1.2,
      headTurnX: 5,
      armLDeg: lerp(12, 16, askStartU),
      elbowLDeg: lerp(-72, -96, askStartU) + askWaveU * 14,
      armRDeg: lerp(-14, -22, askStartU),
      elbowRDeg: lerp(76, 102, askStartU) - askWaveU * 18,
      eyelidClose: Math.max(irmaBlink, lerp(0.14, 0.03, hopeU)),
      browLiftPx: lerp(1.5, 5.5, askStartU) + speechEnv * 2.2,
      jawDropPx,
      pupilScale: lerp(1.03, 1.08, hopeU),
      softMouth: true,
    };

    // Guto escutando fora de campo (mantido consistente caso apareça na borda direita em início de pan)
    gutoLook = { x: -8, y: 0 };
    gutoExpr = "neutro";
    gutoActing = { ...gutoActing, starGlow: 0 };
  } else if (isC44) {
    // BEAT 3 — C44 (119.78–121.66): Close no Guto ("Não prometo.")
    const u = segU(absTimeSec, 119.784, 121.656);
    const camU = easeInOutCubic(u);
    cameraZoom = lerp(2.25, 2.36, camU);
    cameraPan = computeCameraPanForTarget({
      targetX: 600,
      targetY: lerp(925, 935, camU),
      screenX: 540,
      screenY: 700,
      zoom: cameraZoom,
    });

    gutoSpeaking = true;
    warmth = 0;

    // Antecipação sutil antes de falar + head shake negativo durante "Não prometo"
    const shakeWindow = segU(absTimeSec, 119.86, 120.78);
    const shakeEnv = Math.sin(shakeWindow * Math.PI);
    const shakeOsc = Math.sin(shakeWindow * Math.PI * 2.6);
    const pauseU = smoothstep(segU(absTimeSec, 120.82, 121.58));

    gutoExpr = "neutro";
    gutoLook = {
      x: lerp(-7.5, -5.5, Math.sin(pauseU * Math.PI)),
      y: Math.sin(pauseU * Math.PI) * 3.2,
    };
    gutoActing = {
      ...gutoActing,
      leanDeg: lerp(-2.5, -1.5, u),
      shoulderDropPx: lerp(3, 4.5, pauseU),
      headTurnX: -5 + shakeOsc * 4.5 * shakeEnv,
      headTiltDeg: shakeOsc * 2.8 * shakeEnv - pauseU * 1.5,
      headNodPx: lerp(1, 3.5, Math.sin(pauseU * Math.PI)),
      armLDeg: 13,
      elbowLDeg: -24,
      armRDeg: -15,
      elbowRDeg: 28,
      eyelidClose: Math.max(gutoBlink, lerp(0.14, 0.22, Math.sin(pauseU * Math.PI))),
      browLiftPx: speechEnv * 1.4,
      jawDropPx,
      pupilScale: 1.0,
      softMouth: true,
      starGlow: 0,
    };
  } else if (isC45) {
    // BEAT 4 — C45 (121.66–123.53): Push-in contínuo no Guto ("Eu fico.") + início do brilho quente
    const u = segU(absTimeSec, 121.656, 123.528);
    const camU = easeInOutCubic(u);
    cameraZoom = lerp(2.45, 2.6, camU);
    cameraPan = computeCameraPanForTarget({
      targetX: lerp(600, 594, camU),
      targetY: lerp(935, 960, camU),
      screenX: 540,
      screenY: 700,
      zoom: cameraZoom,
    });

    gutoSpeaking = true;

    const vowU = easeOutCubic(segU(absTimeSec, 121.74, 122.45));
    const glowU = easeInOutCubic(segU(absTimeSec, 121.88, 123.48));
    const handToChestU = easeOutCubic(segU(absTimeSec, 121.78, 122.65));
    const nodPulse = Math.sin(segU(absTimeSec, 121.82, 122.42) * Math.PI);

    warmth = lerp(0, 0.82, glowU);
    lampGlowBoost = glowU;

    gutoExpr = vowU > 0.35 ? "carinho" : "neutro";
    gutoLook = { x: -7.5, y: -0.5 };
    gutoActing = {
      ...gutoActing,
      leanDeg: lerp(-1.5, -4.0, vowU),
      shoulderDropPx: lerp(4, 1.5, vowU),
      headTurnX: -5,
      headTiltDeg: lerp(-1.5, -3.5, vowU),
      headNodPx: nodPulse * 7.5,
      armLDeg: 12,
      elbowLDeg: -24,
      armRDeg: lerp(-15, -26, handToChestU),
      elbowRDeg: lerp(28, 114, handToChestU),
      eyelidClose: Math.max(gutoBlink, lerp(0.14, 0.1, vowU)),
      browLiftPx: lerp(0, 2.5, vowU) + speechEnv * 1.4,
      jawDropPx,
      pupilScale: lerp(1.0, 1.08, vowU),
      softMouth: vowU <= 0.35,
      starGlow: lerp(0, 0.88, glowU),
    };
  }

  const charsNode = (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {/* Irmã sentada na cama (lado esquerdo) */}
      <div
        style={{
          position: "absolute",
          left: 68,
          top: 696,
          width: 430,
          height: 659,
        }}
      >
        <IrmaRig
          view="3q"
          expression={irmaExpr}
          viseme={irmaSpeaking ? visemeNow : "X"}
          pose="sit"
          gesture="ouvinte"
          lookAt={irmaLook}
          blink={false}
          frame={frame + 12}
          acting={irmaActing}
        />
      </div>

      {/* Guto sentado na beira da cama (lado direito, próximo à Irmã) */}
      <div
        style={{
          position: "absolute",
          left: 375,
          top: 708,
          width: 450,
          height: 690,
        }}
      >
        <GutoRig
          view="3q"
          expression={gutoExpr}
          viseme={gutoSpeaking ? visemeNow : "X"}
          pose="sit"
          gesture="none"
          lookAt={gutoLook}
          blink={false}
          frame={frame}
          acting={gutoActing}
        />
      </div>
    </div>
  );

  const sceneLayers = buildQuartoRefinadoLayers(charsNode, {
    frame,
    warmth,
    gutoSeatWeight,
    irmaSeatWeight: 1,
    lampGlowBoost,
  });

  // Vinheta fixa fora do Camera25D (não é afetada pelo zoom dos closes) e com
  // cor interpolada continuamente pelo warmth (sem corte seco em w > 0.3).
  const vigInner = lerp(54, 56, warmth).toFixed(1);
  const vigR = Math.round(lerp(16, 20, warmth));
  const vigG = Math.round(lerp(14, 15, warmth));
  const vigB = Math.round(lerp(34, 12, warmth));
  const vigA = lerp(0.34, 0.28, warmth).toFixed(3);
  const vignetteBg = `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) ${vigInner}%, rgba(${vigR},${vigG},${vigB},${vigA}) 100%)`;

  return (
    <AbsoluteFill>
      {!muteAudio && (
        <Audio
          src={staticFile(`piloto/${audio.audioFile}`)}
          startFrom={CLIP_START_FRAME}
          endAt={CLIP_START_FRAME + CLIP_DURATION_FRAMES}
        />
      )}
      <Camera25D
        panX={cameraPan.panX}
        panY={cameraPan.panY}
        zoom={cameraZoom}
        rotateDeg={cameraRot}
        farLayer={sceneLayers.farLayer}
        midLayer={sceneLayers.midLayer}
        fgLayer={sceneLayers.fgLayer}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: vignetteBg,
          pointerEvents: "none",
        }}
      />
      <Subtitles
        words={audio.words}
        timeOffsetSec={CLIP_START_FRAME / fps}
        smartGrouping
        cutBoundaries={CUT_BOUNDARIES}
        clipEndSec={126.367}
      />
    </AbsoluteFill>
  );
};
