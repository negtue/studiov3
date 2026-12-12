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
const BLAZER = "#1D5863";
const LAPEL = "#2E8594";
const PANTS = "#1E2538";
const SHOES = "#5C4033";

/**
 * Guto Adulto — Adult proportion (~3.5 heads tall).
 * Dark teal jacket (#1D5863), lighter teal lapels (#2E8594), navy pants & shirt (#1E2538), short beard.
 */
export const GutoAdultoRig: React.FC<CharacterRigProps> = ({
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
            fill={PANTS}
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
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
            fill={PANTS}
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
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

        {/* Torso + Arms + Head */}
        <g transform={`translate(0 ${m.breatheY + m.shoulderDropY})`}>
          {/* Left Arm */}
          <g transform={`translate(-84 -206) rotate(${m.leftArmDeg})`}>
            <path
              d="M -16 -6 C -28 42 -26 100 -16 142 L 16 142 C 20 96 18 42 14 -6 Z"
              fill={BLAZER}
              stroke={INK}
              strokeWidth={5.4}
              strokeLinejoin="round"
            />
            <g transform="translate(0 156)">
              <CartoonHand skin={SKIN} />
            </g>
          </g>

          {/* Right Arm */}
          <g transform={`translate(84 -206) rotate(${m.rightArmDeg})`}>
            <path
              d="M -14 -6 C -18 42 -20 96 -16 142 L 16 142 C 26 100 28 42 16 -6 Z"
              fill={BLAZER}
              stroke={INK}
              strokeWidth={5.4}
              strokeLinejoin="round"
            />
            <g transform="translate(0 156)">
              <CartoonHand skin={SKIN} flip />
            </g>
          </g>

          {/* Dark Teal Jacket */}
          <path
            d="M -82 -226 Q 0 -248 82 -226 C 100 -210 100 -124 90 -12 Q 0 8 -90 -12 C -100 -124 -100 -210 -82 -226 Z"
            fill={BLAZER}
            stroke={INK}
            strokeWidth={5.8}
            strokeLinejoin="round"
          />
          {/* Inner Navy Tee + Teal Lapels */}
          <polygon
            points="-34,-230 34,-230 24,-10 -24,-10"
            fill={PANTS}
            stroke={INK}
            strokeWidth={4.5}
          />
          <polygon
            points="-58,-226 -20,-212 -34,-120 -72,-156"
            fill={LAPEL}
            stroke={INK}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <polygon
            points="58,-226 20,-212 34,-120 72,-156"
            fill={LAPEL}
            stroke={INK}
            strokeWidth={4.5}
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
              d="M -114 -22 C -118 -88 -66 -120 0 -120 C 66 -120 118 -88 114 -22 C 122 26 110 80 66 106 C 34 122 -34 122 -66 106 C -110 80 -122 26 -114 -22 Z"
              fill={SKIN}
              stroke={INK}
              strokeWidth={5.8}
              strokeLinejoin="round"
            />

            {/* Beard around lower jaw (keeps mouth center clear) */}
            <g transform={`translate(${m.faceShiftX} 0)`}>
              <path
                d="M -108 16 C -110 84 -64 116 0 116 C 64 116 110 84 108 16 L 88 30 Q 48 44 0 44 Q -48 44 -88 30 Z"
                fill={HAIR}
                stroke={INK}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <ellipse cx="0" cy="70" rx="44" ry="26" fill={SKIN} />

              <Eyes
                blink={blink}
                expression={face.eyeExpression}
                lookAt={lookAt}
                leftX={-48}
                rightX={48}
                y={-10}
                scaleRight={1}
              />
              {/* Neat Adult Hair */}
              <path
                d="M -118 -28 C -126 -114 -60 -148 0 -148 C 60 -148 126 -114 118 -28 L 86 -52 L 38 -38 L 0 -56 L -42 -38 L -84 -52 Z"
                fill={HAIR}
                stroke={INK}
                strokeWidth={5.5}
                strokeLinejoin="round"
              />
              <Eyebrows
                expression={face.browExpression}
                leftX={-48}
                rightX={48}
                baseY={-60}
                strokeWidth={8}
              />
              <ellipse cx="0" cy="28" rx="10" ry="6.5" fill={SKIN_SHADOW} stroke={INK} strokeWidth={3} />
              <MouthViseme viseme={viseme} expression={face.mouthExpression} x={0} y={68} />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};
