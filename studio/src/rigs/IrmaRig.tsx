import React from "react";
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
}) => {
  const m = computeRigMotion({ frame, pose, gesture, view, expression });
  const groundY = 760 + m.crouchY;

  return (
    <svg viewBox="0 80 600 920" width="100%" height="100%">
      <ContactShadow width={190} cx={300} cy={890} />
      <g transform={`translate(300 ${groundY + m.bobY}) rotate(${m.leanDeg})`}>
        {/* Left Leg */}
        <g transform={`translate(-26 -14) rotate(${m.leftLegDeg})`}>
          <path
            d="M -16 0 L 16 0 L 14 114 L -14 114 Z"
            fill={SHORTS}
            stroke={INK}
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
          <g transform="translate(-2 124)">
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

        {/* Right Leg */}
        <g transform={`translate(26 -14) rotate(${m.rightLegDeg})`}>
          <path
            d="M -16 0 L 16 0 L 14 114 L -14 114 Z"
            fill={SHORTS}
            stroke={INK}
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
          <g transform="translate(2 124)">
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

        {/* Arms + Torso */}
        <g transform={`translate(0 ${m.breatheY + m.shoulderDropY})`}>
          {/* Left Arm (seamless shoulder) */}
          <g transform={`translate(-60 -150) rotate(${m.leftArmDeg})`}>
            <path
              d="M -12 -6 C -20 34 -18 76 -12 104 L 12 104 C 16 72 14 32 10 -6 Z"
              fill={TEE}
              stroke={INK}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <g transform="translate(0 118)">
              <CartoonHand skin={SKIN} />
            </g>
          </g>

          {/* Right Arm (seamless shoulder) */}
          <g transform={`translate(60 -150) rotate(${m.rightArmDeg})`}>
            <path
              d="M -10 -6 C -14 32 -16 72 -12 104 L 12 104 C 18 76 20 34 12 -6 Z"
              fill={TEE}
              stroke={INK}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <g transform="translate(0 118)">
              <CartoonHand skin={SKIN} flip />
            </g>
          </g>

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
          <g transform={`translate(0 -304) rotate(${m.headNodDeg}) scale(0.86)`}>
            {/* Side Pigtail Buns + Yellow Bows */}
            <circle cx="-126" cy="-58" r="32" fill={HAIR} stroke={INK} strokeWidth={5.2} />
            <circle cx="126" cy="-58" r="32" fill={HAIR} stroke={INK} strokeWidth={5.2} />
            <circle cx="-102" cy="-50" r="11" fill={TEE} stroke={INK} strokeWidth={3.8} />
            <circle cx="102" cy="-50" r="11" fill={TEE} stroke={INK} strokeWidth={3.8} />

            {/* Ears */}
            <ellipse cx="-116" cy="14" rx="18" ry="26" fill={SKIN_SHADOW} stroke={INK} strokeWidth={5} />
            <ellipse cx="116" cy="14" rx="18" ry="26" fill={SKIN_SHADOW} stroke={INK} strokeWidth={5} />

            {/* Head Contour */}
            <path
              d="M -112 -20 C -116 -86 -66 -116 0 -116 C 66 -116 116 -86 112 -20 C 118 24 106 76 62 100 C 30 116 -30 116 -62 100 C -106 76 -118 24 -112 -20 Z"
              fill={SKIN}
              stroke={INK}
              strokeWidth={5.6}
              strokeLinejoin="round"
            />

            {/* Cheeks & Freckles */}
            <ellipse cx={-66 + m.faceShiftX * 0.4} cy="38" rx="20" ry="11" fill={CHEEK} opacity={0.45} />
            <ellipse cx={66 + m.faceShiftX * 0.4} cy="38" rx="20" ry="11" fill={CHEEK} opacity={0.45} />
            <circle cx={-74 + m.faceShiftX * 0.4} cy="28" r="2.6" fill={SKIN_SHADOW} />
            <circle cx={-62 + m.faceShiftX * 0.4} cy="31" r="2.6" fill={SKIN_SHADOW} />
            <circle cx={62 + m.faceShiftX * 0.4} cy="31" r="2.6" fill={SKIN_SHADOW} />
            <circle cx={74 + m.faceShiftX * 0.4} cy="28" r="2.6" fill={SKIN_SHADOW} />

            {/* Eyes (strictly scaleRight=1) */}
            <g transform={`translate(${m.faceShiftX} 0)`}>
              <Eyes
                blink={blink}
                expression={expression}
                lookAt={lookAt}
                leftX={-48}
                rightX={48}
                y={-8}
                scaleRight={1}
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
                expression={expression}
                leftX={-48}
                rightX={48}
                baseY={-60}
                strokeWidth={6.8}
              />
              <ellipse cx="0" cy="30" rx="9" ry="6" fill={SKIN_SHADOW} stroke={INK} strokeWidth={2.8} />
              <MouthViseme viseme={viseme} expression={expression} x={0} y={68} />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};
