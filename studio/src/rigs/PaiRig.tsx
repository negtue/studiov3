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
const SWEATER = "#3D5A80";
const SWEATER_DARK = "#2D4360";
const TROUSERS = "#23395B";
const SHOES = "#5C4033";
const COLLAR = "#F4EFE6";

/**
 * Pai — Adult proportion (~3.5 heads tall).
 * Slate-blue sweater (#3D5A80), cream shirt collar (#F4EFE6), navy trousers (#23395B), leather shoes (#5C4033).
 */
export const PaiRig: React.FC<CharacterRigProps> = ({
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
        {/* Left Leg */}
        <g transform={`translate(-34 -18) rotate(${m.leftLegDeg})`}>
          <path
            d="M -22 0 L 22 0 L 18 176 L -20 176 Z"
            fill={TROUSERS}
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <rect
            x="-22"
            y="162"
            width="42"
            height="14"
            rx="5"
            fill={SWEATER_DARK}
            stroke={INK}
            strokeWidth={4}
          />
          <g transform="translate(-4 180)">
            <path
              d="M -26 6 C -28 -8 -14 -16 4 -14 C 20 -12 30 -2 30 8 C 30 15 24 17 16 17 L -20 17 C -25 17 -26 13 -26 6 Z"
              fill={SHOES}
              stroke={INK}
              strokeWidth={4.8}
              strokeLinejoin="round"
            />
            <path
              d="M -25 10 Q 2 14 29 10 L 28 17 Q 2 20 -23 17 Z"
              fill="#FFFDF8"
              stroke={INK}
              strokeWidth={3.8}
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Right Leg */}
        <g transform={`translate(34 -18) rotate(${m.rightLegDeg})`}>
          <path
            d="M -22 0 L 22 0 L 20 176 L -18 176 Z"
            fill={TROUSERS}
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <rect
            x="-20"
            y="162"
            width="42"
            height="14"
            rx="5"
            fill={SWEATER_DARK}
            stroke={INK}
            strokeWidth={4}
          />
          <g transform="translate(4 180)">
            <path
              d="M -26 6 C -28 -8 -14 -16 4 -14 C 20 -12 30 -2 30 8 C 30 15 24 17 16 17 L -20 17 C -25 17 -26 13 -26 6 Z"
              fill={SHOES}
              stroke={INK}
              strokeWidth={4.8}
              strokeLinejoin="round"
            />
            <path
              d="M -25 10 Q 2 14 29 10 L 28 17 Q 2 20 -23 17 Z"
              fill="#FFFDF8"
              stroke={INK}
              strokeWidth={3.8}
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* Arms + Torso */}
        <g transform={`translate(0 ${m.breatheY + m.shoulderDropY})`}>
          {/* Left Arm */}
          <g transform={`translate(-84 -206) rotate(${m.leftArmDeg})`}>
            <path
              d="M -16 -6 C -28 42 -26 100 -16 142 L 16 142 C 20 96 18 42 14 -6 Z"
              fill={SWEATER}
              stroke={INK}
              strokeWidth={5.4}
              strokeLinejoin="round"
            />
            <rect
              x="-18"
              y="130"
              width="36"
              height="15"
              rx="6"
              fill={SWEATER_DARK}
              stroke={INK}
              strokeWidth={4.2}
            />
            <g transform="translate(0 158)">
              <CartoonHand skin={SKIN} />
            </g>
          </g>

          {/* Right Arm */}
          <g transform={`translate(84 -206) rotate(${m.rightArmDeg})`}>
            <path
              d="M -14 -6 C -18 42 -20 96 -16 142 L 16 142 C 26 100 28 42 16 -6 Z"
              fill={SWEATER}
              stroke={INK}
              strokeWidth={5.4}
              strokeLinejoin="round"
            />
            <rect
              x="-18"
              y="130"
              width="36"
              height="15"
              rx="6"
              fill={SWEATER_DARK}
              stroke={INK}
              strokeWidth={4.2}
            />
            <g transform="translate(0 158)">
              <CartoonHand skin={SKIN} flip />
            </g>
          </g>

          {/* Sweater Torso */}
          <path
            d="M -80 -226 Q 0 -248 80 -226 C 98 -210 98 -126 88 -12 Q 0 6 -88 -12 C -98 -126 -98 -210 -80 -226 Z"
            fill={SWEATER}
            stroke={INK}
            strokeWidth={5.8}
            strokeLinejoin="round"
          />
          {/* Cream Undershirt Placket & Collar */}
          <path
            d="M -26 -228 L 26 -228 L 18 -172 L 0 -158 L -18 -172 Z"
            fill={COLLAR}
            stroke={INK}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <path
            d="M -38 -228 L -20 -186 L -12 -228 M 38 -228 L 20 -186 L 12 -228"
            fill={SWEATER_DARK}
            stroke={INK}
            strokeWidth={3.8}
            strokeLinejoin="round"
          />

          {/* Neck */}
          <path
            d="M -22 -286 L 22 -286 L 26 -220 Q 0 -204 -26 -220 Z"
            fill={SKIN}
            stroke={INK}
            strokeWidth={5.2}
          />

          {/* Head */}
          <g transform={`translate(0 -366) rotate(${m.headNodDeg}) scale(0.80)`}>
            <ellipse cx="-122" cy="12" rx="20" ry="30" fill={SKIN_SHADOW} stroke={INK} strokeWidth={5.2} />
            <ellipse cx="122" cy="12" rx="20" ry="30" fill={SKIN_SHADOW} stroke={INK} strokeWidth={5.2} />
            <path
              d="M -114 -22 C -118 -88 -66 -120 0 -120 C 66 -120 118 -88 114 -22 C 122 26 110 80 66 104 C 34 120 -34 120 -66 104 C -110 80 -122 26 -114 -22 Z"
              fill={SKIN}
              stroke={INK}
              strokeWidth={5.8}
              strokeLinejoin="round"
            />
            {/* Beard Shadow */}
            <path
              d="M -76 58 C -66 98 -34 114 0 114 C 34 114 66 98 76 58 C 62 78 36 88 0 88 C -36 88 -62 78 -76 58 Z"
              fill={HAIR}
              opacity={0.2}
            />

            {/* Face Group */}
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
              {/* Short Adult Hair */}
              <path
                d="M -118 -18 C -126 -94 -76 -142 0 -144 C 42 -146 76 -162 88 -132 C 116 -116 128 -72 118 -18 C 108 -44 88 -60 60 -58 C 26 -56 -2 -70 -38 -60 C -76 -48 -102 -52 -118 -18 Z"
                fill={HAIR}
                stroke={INK}
                strokeWidth={5.4}
                strokeLinejoin="round"
              />
              <Eyebrows
                expression={face.browExpression}
                leftX={-48}
                rightX={48}
                baseY={-60}
                strokeWidth={8.2}
              />
              <ellipse cx="0" cy="30" rx="11" ry="7" fill={SKIN_SHADOW} stroke={INK} strokeWidth={3} />
              <MouthViseme viseme={viseme} expression={face.mouthExpression} x={0} y={68} />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};
