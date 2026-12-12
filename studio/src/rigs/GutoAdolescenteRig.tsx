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
const HOODIE = "#1B4854";
const BACKPACK = "#B84B39";
const BACKPACK_STRAP = "#8C3628";
const PANTS = "#23395B";
const SHOES = "#1B4854";

/**
 * Guto Adolescente — Teen proportion (~3.1 heads tall).
 * Dark petrol hoodie (#1B4854), rust backpack (#B84B39), spiky teen hair.
 */
export const GutoAdolescenteRig: React.FC<CharacterRigProps> = ({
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
  const groundY = 740 + m.crouchY;

  return (
    <svg viewBox="0 80 600 920" width="100%" height="100%">
      <ContactShadow width={215} cx={300} cy={890} />
      <g transform={`translate(300 ${groundY + m.bobY}) rotate(${m.leanDeg})`}>
        {/* Left Leg */}
        <g transform={`translate(-30 -16) rotate(${m.leftLegDeg})`}>
          <path
            d="M -20 0 L 20 0 L 16 146 L -18 146 Z"
            fill={PANTS}
            stroke={INK}
            strokeWidth={5.4}
            strokeLinejoin="round"
          />
          <g transform="translate(-2 152)">
            <path
              d="M -24 6 C -26 -8 -12 -15 4 -13 C 18 -11 28 -2 28 8 C 28 14 22 16 14 16 L -18 16 C -23 16 -24 12 -24 6 Z"
              fill={SHOES}
              stroke={INK}
              strokeWidth={4.8}
              strokeLinejoin="round"
            />
            <path
              d="M -23 10 Q 2 14 27 10 L 26 16 Q 2 19 -21 16 Z"
              fill="#FFFDF8"
              stroke={INK}
              strokeWidth={3.6}
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Right Leg */}
        <g transform={`translate(30 -16) rotate(${m.rightLegDeg})`}>
          <path
            d="M -20 0 L 20 0 L 18 146 L -16 146 Z"
            fill={PANTS}
            stroke={INK}
            strokeWidth={5.4}
            strokeLinejoin="round"
          />
          <g transform="translate(2 152)">
            <path
              d="M -24 6 C -26 -8 -12 -15 4 -13 C 18 -11 28 -2 28 8 C 28 14 22 16 14 16 L -18 16 C -23 16 -24 12 -24 6 Z"
              fill={SHOES}
              stroke={INK}
              strokeWidth={4.8}
              strokeLinejoin="round"
            />
            <path
              d="M -23 10 Q 2 14 27 10 L 26 16 Q 2 19 -21 16 Z"
              fill="#FFFDF8"
              stroke={INK}
              strokeWidth={3.6}
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Torso + Arms + Head */}
        <g transform={`translate(0 ${m.breatheY + m.shoulderDropY})`}>
          {/* Rust Backpack (behind torso, peeking cleanly on sides) */}
          <rect
            x="-96"
            y="-196"
            width="192"
            height="172"
            rx="28"
            fill={BACKPACK}
            stroke={INK}
            strokeWidth={5.5}
          />

          {/* Left Arm */}
          <g transform={`translate(-74 -186) rotate(${m.leftArmDeg})`}>
            <path
              d="M -14 -6 C -24 40 -22 92 -14 126 L 14 126 C 18 86 16 38 12 -6 Z"
              fill={HOODIE}
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            <g transform="translate(0 140)">
              <CartoonHand skin={SKIN} />
            </g>
          </g>

          {/* Right Arm */}
          <g transform={`translate(74 -186) rotate(${m.rightArmDeg})`}>
            <path
              d="M -12 -6 C -16 38 -18 86 -14 126 L 14 126 C 22 92 24 40 14 -6 Z"
              fill={HOODIE}
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            <g transform="translate(0 140)">
              <CartoonHand skin={SKIN} flip />
            </g>
          </g>

          {/* Petrol Hoodie Torso */}
          <path
            d="M -72 -204 Q 0 -226 72 -204 C 88 -190 88 -114 80 -10 Q 0 8 -80 -10 C -88 -114 -88 -190 -72 -204 Z"
            fill={HOODIE}
            stroke={INK}
            strokeWidth={5.6}
            strokeLinejoin="round"
          />
          {/* Backpack Straps + Hoodie Strings */}
          <path
            d="M -48 -206 L -34 -72 M 48 -206 L 34 -72"
            stroke={BACKPACK_STRAP}
            strokeWidth={12}
            strokeLinecap="round"
          />
          <line x1="-12" y1="-206" x2="-12" y2="-154" stroke="#F4EFE6" strokeWidth={4} strokeLinecap="round" />
          <line x1="12" y1="-206" x2="12" y2="-154" stroke="#F4EFE6" strokeWidth={4} strokeLinecap="round" />

          {/* Neck */}
          <path
            d="M -20 -258 L 20 -258 L 24 -198 Q 0 -184 -24 -198 Z"
            fill={SKIN}
            stroke={INK}
            strokeWidth={5.2}
          />

          {/* Head */}
          <g transform={`translate(0 -342) rotate(${m.headNodDeg}) scale(0.84)`}>
            <ellipse cx="-118" cy="14" rx="19" ry="28" fill={SKIN_SHADOW} stroke={INK} strokeWidth={5.2} />
            <ellipse cx="118" cy="14" rx="19" ry="28" fill={SKIN_SHADOW} stroke={INK} strokeWidth={5.2} />
            <path
              d="M -110 -22 C -114 -88 -64 -118 0 -118 C 64 -118 114 -88 110 -22 C 116 24 104 78 60 102 C 28 118 -28 118 -60 102 C -104 78 -116 24 -110 -22 Z"
              fill={SKIN}
              stroke={INK}
              strokeWidth={5.8}
              strokeLinejoin="round"
            />

            <g transform={`translate(${m.faceShiftX} 0)`}>
              <Eyes
                blink={blink}
                expression={face.eyeExpression}
                lookAt={lookAt}
                leftX={-48}
                rightX={48}
                y={-8}
                scaleRight={1}
              />
              {/* Spiky Teen Hair */}
              <path
                d="M -116 -24 C -126 -88 -96 -128 -66 -138 L -46 -172 L -8 -144 L 32 -176 L 58 -138 C 102 -128 126 -84 116 -24 L 94 -46 L 66 -30 L 34 -50 L 0 -28 L -38 -48 L -74 -30 L -94 -44 Z"
                fill={HAIR}
                stroke={INK}
                strokeWidth={5.4}
                strokeLinejoin="round"
              />
              {/* Eyebrows AFTER hair bangs */}
              <Eyebrows
                expression={face.browExpression}
                leftX={-48}
                rightX={48}
                baseY={-60}
                strokeWidth={7.8}
              />
              <ellipse cx="0" cy="30" rx="10" ry="6.5" fill={SKIN_SHADOW} stroke={INK} strokeWidth={2.8} />
              <MouthViseme viseme={viseme} expression={face.mouthExpression} x={0} y={68} />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};
