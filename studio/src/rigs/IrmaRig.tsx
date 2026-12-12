import React from "react";
import { computeFacialStagger } from "../engine/motion";
import type { CharacterRigProps } from "../schema/episode";
import { computeRigMotion } from "./rigMotion";
import {
  CartoonHand,
  ContactShadow,
  Eyebrows,
  Eyes,
  INK,
  MouthViseme,
} from "./shared";

const SKIN = "#C79674";
const SKIN_SHADOW = "#BD8B69";
const HAIR = "#3A251B";
const DRESS = "#E88D67";
const TEE = "#F4C95D";
const SHORTS = "#2A4D69";
const CHEEK = "#D97A6C";

const warnedIrmaGestures = new Set<string>();

/**
 * Irmã do Guto — Child proportion (~2.6 heads tall).
 * Terracotta dress/pinafore (#E88D67), yellow tee & hair bows (#F4C95D), navy shorts (#2A4D69).
 */
export const IrmaRig: React.FC<CharacterRigProps> = ({
  view,
  expression,
  viseme,
  pose,
  gesture = "none",
  lookAt = { x: 0, y: 0 },
  blink,
  frame,
  acting,
}) => {
  const m = computeRigMotion({ frame, pose, gesture, view, expression, gestureScale: acting?.gestureScale });
  const face = computeFacialStagger({
    cutLocalFrame: acting?.cutLocalFrame,
    expression,
    prevExpression: acting?.prevExpression,
  });
  const is3q = view === "3q";
  const sitFront = pose === "sit"; // "side" não existe mais no schema: todo sentar é frontal.
  const bodyDy = acting?.bodyDyPx ?? (sitFront ? -88 : m.crouchY);
  const groundY = 760 + bodyDy + (sitFront ? 0 : m.bobY);

  let armL = m.leftArmDeg;
  let elbowL = gesture === "abre" ? -10 : -8;
  let armR = m.rightArmDeg;
  let elbowR = gesture === "abre" ? 10 : 8;

  if (gesture === "maos-peito") {
    armL = 16;
    elbowL = -104;
    armR = -16;
    elbowR = 104;
  } else if (gesture === "recolhido" || gesture === "ouvinte") {
    armL = 10;
    elbowL = -56;
    armR = -10;
    elbowR = 56;
  }

  // Gestos sem desenho dedicado neste rig (antes ignorados em silêncio).
  if ((gesture === "mao-estrela" || gesture === "acolhe") && !warnedIrmaGestures.has(gesture)) {
    warnedIrmaGestures.add(gesture);
    console.warn(`[IrmaRig] gesto sem desenho dedicado (usa neutro): ${gesture}`);
  }

  if (acting?.armLDeg !== undefined) armL = acting.armLDeg;
  if (acting?.elbowLDeg !== undefined) elbowL = acting.elbowLDeg;
  if (acting?.armRDeg !== undefined) armR = acting.armRDeg;
  if (acting?.elbowRDeg !== undefined) elbowR = acting.elbowRDeg;

  const leanDeg = acting?.leanDeg ?? m.leanDeg;
  const shoulderDropPx = acting?.shoulderDropPx ?? m.shoulderDropY;
  const headTiltDeg = acting?.headTiltDeg ?? 0;
  const headNodPx = acting?.headNodPx ?? m.headNodPx;
  const headTurnX = acting?.headTurnX ?? 0;
  const legSwingDeg = acting?.legSwingDeg ?? 0;
  // Braço esquerdo na frente depende do gesto/pose, não de `acting` existir:
  // antes o mesmo gesto desenhava diferente na cena-teste (com acting) e no piloto (sem acting).
  const leftArmFront =
    pose === "sit" ||
    gesture === "maos-peito" ||
    gesture === "recolhido" ||
    gesture === "ouvinte" ||
    gesture === "acolhe";

  const leftArmNode = (
    <g transform={`translate(-58 -148) rotate(${armL.toFixed(2)})`}>
      <path
        d="M -12 2 A 12 12 0 0 1 12 2 L 12 56 L -12 56 Z"
        fill={TEE}
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      {leftArmFront ? <circle cx={0} cy={4} r={9.5} fill={TEE} /> : null}
      <g transform={`translate(0 54) rotate(${elbowL.toFixed(2)})`}>
        <path
          d="M -11 -4 L -10 48 L 10 48 L 11 -4"
          fill={TEE}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <circle cx={0} cy={0} r={8} fill={TEE} />
        <g transform="translate(0 58) scale(0.80)">
          <CartoonHand skin={SKIN} />
        </g>
      </g>
    </g>
  );

  return (
    <svg
      viewBox="0 80 600 920"
      width="100%"
      height="100%"
      style={{ overflow: "visible" }}
    >
      {!acting?.hideContactShadow ? (
        <ContactShadow width={190} cx={300} cy={890} />
      ) : null}
      <g transform={`translate(300 ${groundY.toFixed(2)})`}>
        {sitFront ? (
          <>
            {/* Left Leg seated on bed edge — foreshortened thigh (see GutoRig note:
                the 76° sit angle is sagittal and must not be applied as a
                frontal-plane rotation), vertical shin hanging from the knee. */}
            <g transform={`translate(-28 -10) rotate(${(30 + legSwingDeg * 0.2).toFixed(2)})`}>
              <path
                d="M -17 0 L 16 0 L 15 46 L -16 46 Z"
                fill={SHORTS}
                stroke={INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              <g transform={`translate(0 42) rotate(${(-30 + legSwingDeg).toFixed(2)})`}>
                <path
                  d="M -15 -6 L -14 88 L 13 88 L 14 -6 Z"
                  fill={SHORTS}
                  stroke={INK}
                  strokeWidth={5.2}
                  strokeLinejoin="round"
                />
                <path
                  d="M -14 2 Q 0 12 14 2"
                  fill="none"
                  stroke={INK}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <g transform="translate(-2 92) rotate(13)">
                  <path
                    d="M -22 6 C -24 -8 -10 -15 6 -13 C 20 -11 28 -2 28 8 C 28 15 22 17 14 17 L -18 17 C -22 17 -22 12 -22 6 Z"
                    fill={DRESS}
                    stroke={INK}
                    strokeWidth={4.8}
                    strokeLinejoin="round"
                  />
                  <path
                    d="M -21 10 Q 3 14 27 10 L 26 17 Q 3 20 -19 17 Z"
                    fill="#FFFDF8"
                    stroke={INK}
                    strokeWidth={3.6}
                    strokeLinejoin="round"
                  />
                </g>
              </g>
            </g>

            {/* Right Leg seated on bed edge */}
            <g transform={`translate(28 -10) rotate(${(-30 - legSwingDeg * 0.2).toFixed(2)})`}>
              <path
                d="M -16 0 L 17 0 L 16 46 L -15 46 Z"
                fill={SHORTS}
                stroke={INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              <g transform={`translate(0 42) rotate(${(30 - legSwingDeg * 0.8).toFixed(2)})`}>
                <path
                  d="M -14 -6 L -13 88 L 14 88 L 15 -6 Z"
                  fill={SHORTS}
                  stroke={INK}
                  strokeWidth={5.2}
                  strokeLinejoin="round"
                />
                <path
                  d="M -14 2 Q 0 12 14 2"
                  fill="none"
                  stroke={INK}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <g transform="translate(2 92) rotate(-13)">
                  <path
                    d="M -22 6 C -24 -8 -10 -15 6 -13 C 20 -11 28 -2 28 8 C 28 15 22 17 14 17 L -18 17 C -22 17 -22 12 -22 6 Z"
                    fill={DRESS}
                    stroke={INK}
                    strokeWidth={4.8}
                    strokeLinejoin="round"
                  />
                  <path
                    d="M -21 10 Q 3 14 27 10 L 26 17 Q 3 20 -19 17 Z"
                    fill="#FFFDF8"
                    stroke={INK}
                    strokeWidth={3.6}
                    strokeLinejoin="round"
                  />
                </g>
              </g>
            </g>
          </>
        ) : (
          <>
            {/* Left Leg (coxa + joelho articulado + canela, como no GutoRig) */}
            <g transform={`translate(-26 -14) rotate(${m.leftLegDeg})`}>
              <path
                d="M -16 0 L 16 0 L 15 60 L -15 60 Z"
                fill={SHORTS}
                stroke={INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              <g transform={`translate(0 58) rotate(${m.leftKneeDeg})`}>
                <path
                  d="M -15 -8 L -14 56 L 13 56 L 14 -8"
                  fill={SHORTS}
                  stroke={INK}
                  strokeWidth={5.2}
                  strokeLinejoin="round"
                />
                <g transform="translate(-2 64)">
                  <path
                    d="M -22 6 C -24 -8 -10 -15 6 -13 C 20 -11 28 -2 28 8 C 28 15 22 17 14 17 L -18 17 C -22 17 -22 12 -22 6 Z"
                    fill={DRESS}
                    stroke={INK}
                    strokeWidth={4.8}
                    strokeLinejoin="round"
                  />
                  <path
                    d="M -21 10 Q 3 14 27 10 L 26 17 Q 3 20 -19 17 Z"
                    fill="#FFFDF8"
                    stroke={INK}
                    strokeWidth={3.6}
                    strokeLinejoin="round"
                  />
                </g>
              </g>
            </g>

            {/* Right Leg */}
            <g transform={`translate(26 -14) rotate(${m.rightLegDeg})`}>
              <path
                d="M -16 0 L 16 0 L 15 60 L -15 60 Z"
                fill={SHORTS}
                stroke={INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              <g transform={`translate(0 58) rotate(${m.rightKneeDeg})`}>
                <path
                  d="M -15 -8 L -14 56 L 13 56 L 14 -8"
                  fill={SHORTS}
                  stroke={INK}
                  strokeWidth={5.2}
                  strokeLinejoin="round"
                />
                <g transform="translate(2 64)">
                  <path
                    d="M -22 6 C -24 -8 -10 -15 6 -13 C 20 -11 28 -2 28 8 C 28 15 22 17 14 17 L -18 17 C -22 17 -22 12 -22 6 Z"
                    fill={DRESS}
                    stroke={INK}
                    strokeWidth={4.8}
                    strokeLinejoin="round"
                  />
                  <path
                    d="M -21 10 Q 3 14 27 10 L 26 17 Q 3 20 -19 17 Z"
                    fill="#FFFDF8"
                    stroke={INK}
                    strokeWidth={3.6}
                    strokeLinejoin="round"
                  />
                </g>
              </g>
            </g>
          </>
        )}

        {/* Arms + Torso (a respiração move só o tronco; as pernas ficam plantadas) */}
        <g
          transform={`rotate(${leanDeg.toFixed(2)}) translate(0 ${(m.breatheY + shoulderDropPx).toFixed(2)})`}
        >
          {!leftArmFront ? leftArmNode : null}

          {/* Yellow Under-Tee */}
          <path
            d="M -60 -168 Q 0 -186 60 -168 C 76 -152 74 -98 68 -14 Q 0 2 -68 -14 C -74 -98 -76 -152 -60 -168 Z"
            fill={TEE}
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          {/* Terracotta Dress / Pinafore */}
          <path
            d="M -46 -112 L 46 -112 L 70 -8 Q 0 12 -70 -8 Z"
            fill={DRESS}
            stroke={INK}
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
          <path
            d="M -36 -172 L -36 -112 M 36 -172 L 36 -112"
            stroke={DRESS}
            strokeWidth={13}
            strokeLinecap="round"
          />
          <path
            d="M -42 -170 L -42 -112 M -30 -170 L -30 -112 M 30 -170 L 30 -112 M 42 -170 L 42 -112"
            stroke={INK}
            strokeWidth={3.2}
            strokeLinecap="round"
          />
          <circle cx="-36" cy="-106" r="5" fill="#FFFDF8" stroke={INK} strokeWidth={2.8} />
          <circle cx="36" cy="-106" r="5" fill="#FFFDF8" stroke={INK} strokeWidth={2.8} />

          {/* Neck */}
          <path
            d="M -18 -218 L 18 -218 L 22 -164 Q 0 -150 -22 -164 Z"
            fill={SKIN}
            stroke={INK}
            strokeWidth={5}
          />

          {/* Head */}
          <g
            transform={`translate(0 ${(-304 + headNodPx).toFixed(2)}) rotate(${headTiltDeg.toFixed(2)}) scale(0.86)`}
          >
            {/* Side Pigtail Buns + Yellow Bows */}
            <circle cx="-126" cy="-58" r="32" fill={HAIR} stroke={INK} strokeWidth={5.2} />
            <circle cx="126" cy="-58" r="32" fill={HAIR} stroke={INK} strokeWidth={5.2} />
            <circle cx="-102" cy="-50" r="11" fill={TEE} stroke={INK} strokeWidth={3.8} />
            <circle cx="102" cy="-50" r="11" fill={TEE} stroke={INK} strokeWidth={3.8} />

            {/* Ears (a orelha distante é menor no 3/4, como no GutoRig) */}
            <ellipse cx="-116" cy="14" rx="18" ry="26" fill={SKIN_SHADOW} stroke={INK} strokeWidth={5} />
            <ellipse cx={is3q ? 106 : 116} cy="14" rx={is3q ? 12 : 18} ry={is3q ? 21 : 26} fill={SKIN_SHADOW} stroke={INK} strokeWidth={5} />

            {/* Head Contour */}
            <path
              d="M -112 -20 C -116 -86 -66 -116 0 -116 C 66 -116 116 -86 112 -20 C 118 24 106 76 62 100 C 30 116 -30 116 -62 100 C -106 76 -118 24 -112 -20 Z"
              fill={SKIN}
              stroke={INK}
              strokeWidth={5.6}
              strokeLinejoin="round"
            />

            {/* Cheeks & Freckles */}
            <ellipse cx={-66 + (m.faceShiftX + headTurnX) * 0.4} cy="38" rx="20" ry="11" fill={CHEEK} opacity={0.45} />
            <ellipse cx={(is3q ? 58 : 66) + (m.faceShiftX + headTurnX) * 0.4} cy="38" rx="20" ry="11" fill={CHEEK} opacity={0.45} />
            <circle cx={-74 + (m.faceShiftX + headTurnX) * 0.4} cy="28" r="2.6" fill={SKIN_SHADOW} />
            <circle cx={-62 + (m.faceShiftX + headTurnX) * 0.4} cy="31" r="2.6" fill={SKIN_SHADOW} />
            <circle cx={62 + (m.faceShiftX + headTurnX) * 0.4} cy="31" r="2.6" fill={SKIN_SHADOW} />
            <circle cx={74 + (m.faceShiftX + headTurnX) * 0.4} cy="28" r="2.6" fill={SKIN_SHADOW} />

            {/* Eyes (strictly scaleRight=1) */}
            <g transform={`translate(${(m.faceShiftX + headTurnX).toFixed(2)} 0)`}>
              <Eyes
                blink={blink}
                expression={face.eyeExpression}
                lookAt={lookAt}
                leftX={is3q ? -40 : -48}
                rightX={is3q ? 36 : 48}
                y={-8}
                scaleRight={1}
                eyelidClose={acting?.eyelidClose}
                pupilScale={acting?.pupilScale}
                skinColor={SKIN}
              />
              {/* Hair Bangs */}
              <path
                d="M -116 -18 C -120 -90 -68 -126 0 -126 C 68 -126 120 -90 116 -18 C 94 -48 60 -50 26 -42 C 6 -38 -6 -38 -26 -42 C -60 -50 -94 -48 -116 -18 Z"
                fill={HAIR}
                stroke={INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              {/* Eyebrows rendered AFTER bangs so always visible */}
              <Eyebrows
                expression={face.browExpression}
                leftX={is3q ? -40 : -48}
                rightX={is3q ? 34 : 48}
                baseY={-60}
                strokeWidth={6.8}
                liftPx={acting?.browLiftPx}
              />
              <ellipse cx={is3q ? -6 : 0} cy="30" rx="9" ry="6" fill={SKIN_SHADOW} stroke={INK} strokeWidth={2.8} />
              <MouthViseme
                viseme={viseme}
                expression={face.mouthExpression}
                x={is3q ? -5 : 0}
                y={68}
                jawDropPx={acting?.jawDropPx}
                softMouth={acting?.softMouth}
              />
            </g>
          </g>

          {leftArmFront ? leftArmNode : null}

          {/* Right Arm (seamless shoulder + elbow articulation) */}
          <g transform={`translate(58 -148) rotate(${armR.toFixed(2)})`}>
            <path
              d="M -12 2 A 12 12 0 0 1 12 2 L 12 56 L -12 56 Z"
              fill={TEE}
              stroke={INK}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <circle cx={0} cy={4} r={9.5} fill={TEE} />
            <g transform={`translate(0 54) rotate(${elbowR.toFixed(2)})`}>
              <path
                d="M -11 -4 L -10 48 L 10 48 L 11 -4"
                fill={TEE}
                stroke={INK}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <circle cx={0} cy={0} r={8} fill={TEE} />
              <g transform="translate(0 58) scale(0.80)">
                <CartoonHand skin={SKIN} flip />
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};
