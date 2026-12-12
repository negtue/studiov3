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
  SweatDrops,
} from "./shared";

const SKIN = "#D4AA8A";
const SKIN_SHADOW = "#BD8B69";
const HAIR_WHITE = "#D8E0EB";
const SHAWL = "#6B4C66";
const SKIRT_DARK = "#533A4F";
const COLLAR = "#F4EFE6";
const GLASSES = "#5C4033";

/**
 * Vó Dalva — Adult proportion (~3.5 heads tall).
 * Silver-white bun & hair (#D8E0EB), round glasses (#5C4033), lilac/plum cardigan (#6B4C66).
 */
export const VoDalvaRig: React.FC<CharacterRigProps> = ({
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
  const groundY = 710 + m.crouchY;

  return (
    <svg viewBox="0 80 600 920" width="100%" height="100%">
      <ContactShadow width={240} cx={300} cy={890} />
      <g transform={`translate(300 ${groundY + m.bobY}) rotate(${m.leanDeg})`}>
        {/* Feet + Lower Legs peeking under long skirt */}
        <g transform={`translate(-34 80) rotate(${m.leftLegDeg * 0.4})`}>
          <rect x="-12" y="0" width="24" height="88" fill={SKIN_SHADOW} stroke={INK} strokeWidth={4.8} />
          <g transform="translate(-4 98)">
            <path
              d="M -24 6 C -26 -8 -12 -15 4 -13 C 18 -11 26 -2 26 8 C 26 14 20 16 12 16 L -18 16 C -23 16 -24 12 -24 6 Z"
              fill={SKIRT_DARK}
              stroke={INK}
              strokeWidth={4.6}
              strokeLinejoin="round"
            />
          </g>
        </g>
        <g transform={`translate(34 80) rotate(${m.rightLegDeg * 0.4})`}>
          <rect x="-12" y="0" width="24" height="88" fill={SKIN_SHADOW} stroke={INK} strokeWidth={4.8} />
          <g transform="translate(4 98)">
            <path
              d="M -24 6 C -26 -8 -12 -15 4 -13 C 18 -11 26 -2 26 8 C 26 14 20 16 12 16 L -18 16 C -23 16 -24 12 -24 6 Z"
              fill={SKIRT_DARK}
              stroke={INK}
              strokeWidth={4.6}
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Arms + Torso + Long Skirt */}
        <g transform={`translate(0 ${m.breatheY + m.shoulderDropY})`}>
          {/* Left Arm */}
          <g transform={`translate(-84 -202) rotate(${m.leftArmDeg})`}>
            <path
              d="M -16 -6 C -26 42 -24 98 -15 138 L 15 138 C 19 94 17 40 13 -6 Z"
              fill={SHAWL}
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            <g transform="translate(0 152)">
              <CartoonHand skin={SKIN} />
            </g>
          </g>

          {/* Right Arm */}
          <g transform={`translate(84 -202) rotate(${m.rightArmDeg})`}>
            <path
              d="M -13 -6 C -17 40 -19 94 -15 138 L 15 138 C 24 98 26 42 16 -6 Z"
              fill={SHAWL}
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            <g transform="translate(0 152)">
              <CartoonHand skin={SKIN} flip />
            </g>
          </g>

          {/* Long Skirt */}
          <path
            d="M -86 -20 L 86 -20 L 106 112 Q 0 130 -106 112 Z"
            fill={SKIRT_DARK}
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />

          {/* Plum Cardigan / Shawl */}
          <path
            d="M -82 -224 Q 0 -248 82 -224 C 102 -208 104 -116 98 6 Q 0 22 -98 6 C -104 -116 -102 -208 -82 -224 Z"
            fill={SHAWL}
            stroke={INK}
            strokeWidth={5.8}
            strokeLinejoin="round"
          />
          <polygon
            points="-36,-228 36,-228 0,-122"
            fill={COLLAR}
            stroke={INK}
            strokeWidth={4.6}
            strokeLinejoin="round"
          />

          {/* Neck */}
          <path
            d="M -21 -282 L 21 -282 L 25 -218 Q 0 -202 -25 -218 Z"
            fill={SKIN}
            stroke={INK}
            strokeWidth={5.2}
          />

          {/* Head */}
          {/* Cabeça — o "aceno" em px (headNodPx) desce a cabeça junto com
              o giro (olhar-baixo: a cabeça curva PARA a carta, não só gira
              de lado; sem a descida, ler lia como "cabeça inclinada
              falando"). */}
          <g transform={`translate(0 ${-360 + m.headNodPx}) rotate(${m.headNodDeg}) scale(0.80)`}>
            {/* Top Silver Bun (fits neatly below viewBox top y=80) */}
            <circle cx="0" cy="-142" r="46" fill={HAIR_WHITE} stroke={INK} strokeWidth={5.6} />

            {/* Ears */}
            <ellipse cx="-120" cy="14" rx="19" ry="28" fill={SKIN_SHADOW} stroke={INK} strokeWidth={5.2} />
            <ellipse cx="120" cy="14" rx="19" ry="28" fill={SKIN_SHADOW} stroke={INK} strokeWidth={5.2} />

            {/* Face Shape */}
            <path
              d="M -112 -22 C -116 -88 -66 -118 0 -118 C 66 -118 116 -88 112 -22 C 118 26 106 80 62 104 C 30 120 -30 120 -62 104 C -106 80 -118 26 -112 -22 Z"
              fill={SKIN}
              stroke={INK}
              strokeWidth={5.8}
              strokeLinejoin="round"
            />

            {/* Face Elements */}
            <g transform={`translate(${m.faceShiftX} 0)`}>
              <Eyes
                blink={blink}
                expression={face.eyeExpression}
                lookAt={lookAt}
                leftX={-48}
                rightX={48}
                y={-10}
                scaleRight={1}
              />

              {/* Front Silver Hair Wave */}
              <path
                d="M -116 -18 C -122 -96 -62 -128 0 -128 C 62 -128 122 -96 116 -18 Q 66 -54 0 -60 Q -66 -54 -116 -18 Z"
                fill={HAIR_WHITE}
                stroke={INK}
                strokeWidth={5.4}
                strokeLinejoin="round"
              />

              {/* Eyebrows rendered AFTER hair */}
              <Eyebrows
                expression={face.browExpression}
                leftX={-48}
                rightX={48}
                baseY={-60}
                strokeWidth={7.5}
              />

              {/* Round Glasses */}
              <circle
                cx="-48"
                cy="-10"
                r="42"
                fill="rgba(255,253,248,0.14)"
                stroke={GLASSES}
                strokeWidth={6}
              />
              <circle
                cx="48"
                cy="-10"
                r="42"
                fill="rgba(255,253,248,0.14)"
                stroke={GLASSES}
                strokeWidth={6}
              />
              <line x1="-6" y1="-14" x2="6" y2="-14" stroke={GLASSES} strokeWidth={5.5} />

              <ellipse cx="0" cy="30" rx="10" ry="6.5" fill={SKIN_SHADOW} stroke={INK} strokeWidth={2.8} />
              <MouthViseme viseme={viseme} expression={face.mouthExpression} x={0} y={68} />
              {/* Suor (tensao/medo): o "O" da surpresa e os dentes da
                  tensao já chegam pela MouthViseme compartilhada; o squint
                  e a mandíbula não chegam aqui porque o rigMotion não tem
                  eyelidClose/jawDrop — limite documentado. */}
              {(expression === "tensao" || expression === "medo") && (
                <SweatDrops frame={frame} />
              )}
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};
