import React from "react";
import type { CharacterRigProps } from "../schema/episode";
import {
  CartoonHand,
  ContactShadow,
  Eyebrows,
  Eyes,
  INK,
  MouthViseme,
} from "./shared";

/**
 * Rig R1 da Mãe (38 anos) — Grade proporcional adulta (~3,5 cabeças):
 * - Cabeça ~29%, tronco esguio ~31%, pernas alongadas ~37%, coque e pés sem clipping.
 * - Contorno único #140F0C e ombros contínuos sem costura ou bolinha marcada.
 */
export const MaeRig: React.FC<CharacterRigProps> = ({
  view,
  expression,
  viseme,
  pose,
  gesture = "none",
  lookAt,
  blink,
  frame,
}) => {
  const breatheY = Math.sin(frame * 0.1 + 1.2) * 1.6;
  const is3q = view === "3q";

  let armL = 9;
  let elbowL = -6;
  let armR = -9;
  let elbowR = 6;
  let headTilt = 0;
  let headNod = 0;

  if (gesture === "aponta") {
    armR = -56;
    elbowR = -14;
  } else if (gesture === "abre") {
    armL = 42;
    elbowL = -12;
    armR = -42;
    elbowR = 12;
  } else if (gesture === "segura") {
    armL = 28;
    elbowL = -46;
    armR = -28;
    elbowR = 46;
  }

  if (expression === "tensao") {
    headTilt = -2.0;
  } else if (expression === "carinho") {
    headTilt = 2.2;
  } else if (expression === "triste" || expression === "culpa") {
    headNod = 5;
  }

  const walkPhase = pose === "walk" ? Math.sin(frame * 0.35) : 0;
  const legL = pose === "sit" ? 76 : pose === "walk" ? walkPhase * 18 : 0;
  const kneeL = pose === "sit" ? -86 : pose === "walk" ? Math.max(0, -walkPhase) * -22 : 0;
  const legR = pose === "sit" ? 70 : pose === "walk" ? -walkPhase * 18 : 0;
  const kneeR = pose === "sit" ? -82 : pose === "walk" ? Math.max(0, walkPhase) * -22 : 0;
  const bodyDy = pose === "sit" ? -44 : 0;

  return (
    <svg
      viewBox="0 80 600 920"
      width="100%"
      height="100%"
      style={{ overflow: "visible" }}
    >
      <ContactShadow cx={300} cy={946} width={205} />
      <g transform={`translate(300 ${680 + bodyDy + breatheY})`}>
        {/* Perna esquerda */}
        <g transform={`translate(-26 -8) rotate(${legL.toFixed(2)})`}>
          <path
            d="M -18 0 L 18 0 L 16 118 L -17 118 Z"
            fill="#2B3A4A"
            stroke={INK}
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
          <g transform={`translate(0 116) rotate(${kneeL.toFixed(2)})`}>
            <path
              d="M -17 -10 L -16 114 L 14 114 L 16 -10"
              fill="#2B3A4A"
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            <g transform="translate(-3 118)">
              <path
                d="M -26 8 C -28 -8 -14 -16 4 -14 C 20 -12 30 -2 30 10 C 30 16 24 18 16 18 L -20 18 C -25 18 -26 14 -26 8 Z"
                fill="#E07A5F"
                stroke={INK}
                strokeWidth={4.8}
                strokeLinejoin="round"
              />
              <path
                d="M -25 11 Q 2 15 29 11 L 28 18 Q 2 21 -23 18 Z"
                fill="#FFFDF8"
                stroke={INK}
                strokeWidth={3.8}
                strokeLinejoin="round"
              />
            </g>
          </g>
        </g>

        {/* Perna direita */}
        <g transform={`translate(26 -8) rotate(${legR.toFixed(2)})`}>
          <path
            d="M -18 0 L 18 0 L 17 118 L -16 118 Z"
            fill="#2B3A4A"
            stroke={INK}
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
          <g transform={`translate(0 116) rotate(${kneeR.toFixed(2)})`}>
            <path
              d="M -16 -10 L -14 114 L 16 114 L 17 -10"
              fill="#2B3A4A"
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            <g transform="translate(3 118)">
              <path
                d="M -26 8 C -28 -8 -14 -16 4 -14 C 20 -12 30 -2 30 10 C 30 16 24 18 16 18 L -20 18 C -25 18 -26 14 -26 8 Z"
                fill="#E07A5F"
                stroke={INK}
                strokeWidth={4.8}
                strokeLinejoin="round"
              />
              <path
                d="M -25 11 Q 2 15 29 11 L 28 18 Q 2 21 -23 18 Z"
                fill="#FFFDF8"
                stroke={INK}
                strokeWidth={3.8}
                strokeLinejoin="round"
              />
            </g>
          </g>
        </g>

        {/* Tronco esguio + Braços */}
        <g>
          {/* Braço esquerdo */}
          <g transform={`translate(-64 -188) rotate(${armL.toFixed(2)})`}>
            <path
              d="M -13 2 A 13 13 0 0 1 13 2 L 13 76 L -13 76 Z"
              fill="#8E3D4B"
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            <g transform={`translate(0 74) rotate(${elbowL.toFixed(2)})`}>
              <path
                d="M -12 -4 L -11 64 L 11 64 L 12 -4"
                fill="#8E3D4B"
                stroke={INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              <rect
                x={-13}
                y={56}
                width={28}
                height={12}
                rx={6}
                fill="#8E3D4B"
                stroke={INK}
                strokeWidth={4}
              />
              <g transform="translate(0 78) scale(0.92)">
                <CartoonHand skin="#C79674" />
              </g>
            </g>
          </g>

          {/* Corpo (blusa vinho) */}
          <g id="corpo">
            <path
              d="M -58 -208 Q 0 -226 58 -208 C 76 -192 74 -120 66 -12 Q 0 6 -66 -12 C -74 -120 -76 -192 -58 -208 Z"
              fill="#C96474"
              stroke={INK}
              strokeWidth={5.8}
              strokeLinejoin="round"
            />
            <path
              d="M 40 -202 C 62 -190 72 -164 70 -114 C 68 -60 66 -28 65 -12 L 44 -8 C 48 -68 48 -144 40 -202 Z"
              fill="#8E3D4B"
              opacity={0.42}
            />
            <path
              d="M -28 -210 Q 0 -184 28 -210 Q 0 -198 -28 -210 Z"
              fill="#FFFDF8"
              stroke={INK}
              strokeWidth={4}
              strokeLinejoin="round"
            />
            <circle cx={0} cy={-152} r={4.8} fill="#FFFDF8" stroke={INK} strokeWidth={2.5} />
            <circle cx={0} cy={-110} r={4.8} fill="#FFFDF8" stroke={INK} strokeWidth={2.5} />
            <circle cx={0} cy={-68} r={4.8} fill="#FFFDF8" stroke={INK} strokeWidth={2.5} />
          </g>

          {/* Pescoço natural */}
          <path
            d="M -18 -252 L 18 -252 L 22 -202 Q 0 -188 -22 -202 Z"
            fill="#C79674"
            stroke={INK}
            strokeWidth={5.2}
          />
          <path
            d="M -17 -246 Q 0 -228 17 -246 L 19 -228 Q 0 -216 -19 -228 Z"
            fill="#BD8B69"
          />

          {/* Cabeça (~29% da altura) */}
          <g
            transform={`translate(${is3q ? -4 : 0} ${-356 + headNod}) rotate(${headTilt.toFixed(2)})`}
          >
            <circle cx={0} cy={-146} r={42} fill="#3A251B" stroke={INK} strokeWidth={5.5} />
            <path
              d="M -22 -156 Q 0 -172 22 -156"
              fill="none"
              stroke="#5A3C2E"
              strokeWidth={4.8}
              strokeLinecap="round"
            />
            <ellipse cx={-118} cy={12} rx={18} ry={29} fill="#BD8B69" stroke={INK} strokeWidth={5.2} />
            <circle cx={-120} cy={43} r={6.5} fill="#F4C95D" stroke={INK} strokeWidth={3} />
            <ellipse
              cx={is3q ? 104 : 118}
              cy={12}
              rx={is3q ? 13 : 18}
              ry={28}
              fill="#BD8B69"
              stroke={INK}
              strokeWidth={5.2}
            />
            <circle
              cx={is3q ? 106 : 120}
              cy={43}
              r={6.5}
              fill="#F4C95D"
              stroke={INK}
              strokeWidth={3}
            />
            <path
              d="M -112 -22 C -116 -88 -66 -116 0 -116 C 66 -116 116 -88 112 -22 C 118 24 106 76 62 100 C 30 116 -30 116 -62 100 C -106 76 -118 24 -112 -22 Z"
              fill="#C79674"
              stroke={INK}
              strokeWidth={5.8}
              strokeLinejoin="round"
            />
            <ellipse cx={-68} cy={38} rx={20} ry={11} fill="#D97A6C" opacity={0.42} />
            <ellipse cx={is3q ? 56 : 68} cy={38} rx={20} ry={11} fill="#D97A6C" opacity={0.42} />

            <Eyes
              blink={blink}
              expression={expression}
              lookAt={lookAt}
              leftX={is3q ? -40 : -46}
              rightX={is3q ? 36 : 46}
              scaleRight={is3q ? 0.86 : 1}
            />

            <ellipse
              cx={is3q ? -5 : 0}
              cy={29}
              rx={9.5}
              ry={6}
              fill="#BD8B69"
              stroke={INK}
              strokeWidth={2.8}
            />
            <MouthViseme
              viseme={viseme}
              expression={expression}
              x={is3q ? -4 : 0}
              y={65}
            />

            <path
              d="M -116 -16 C -122 -86 -72 -124 0 -124 C 72 -124 122 -86 116 -16 C 100 -52 66 -66 16 -58 C 4 -56 -4 -56 -16 -58 C -66 -66 -100 -52 -116 -16 Z"
              fill="#3A251B"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />
            <Eyebrows
              expression={expression}
              leftX={is3q ? -40 : -46}
              rightX={is3q ? 36 : 46}
              baseY={-56}
              strokeWidth={6.5}
            />
          </g>

          {/* Braço direito em primeiro plano sem costura/bolinha */}
          <g transform={`translate(64 -188) rotate(${armR.toFixed(2)})`}>
            <path
              d="M -13 2 A 13 13 0 0 1 13 2 L 13 76 L -13 76 Z"
              fill="#C96474"
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            <circle cx={0} cy={4} r={10.5} fill="#C96474" />
            <g transform={`translate(0 74) rotate(${elbowR.toFixed(2)})`}>
              <path
                d="M -12 -4 L -11 64 L 11 64 L 12 -4"
                fill="#C96474"
                stroke={INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              <rect
                x={-13}
                y={56}
                width={28}
                height={12}
                rx={6}
                fill="#8E3D4B"
                stroke={INK}
                strokeWidth={4}
              />
              <g transform="translate(0 78) scale(0.92)">
                <CartoonHand skin="#C79674" flip />
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};
