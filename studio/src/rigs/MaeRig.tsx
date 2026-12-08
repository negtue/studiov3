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
 * Rig R1 da Mãe (38 anos):
 * - Contrato idêntico ao Guto (CharacterRigProps) com viewBox="0 80 600 920"
 *   para acomodar o coque no topo e os tênis na base sem nenhum corte.
 * - Contorno único #140F0C (corrigindo a mistura anterior com #261E18).
 * - Juntas de ombro sem deslocamento, cotovelos articulados, 9 visemas e sobrancelhas legíveis.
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
  const breatheY = Math.sin(frame * 0.1 + 1.2) * 1.8;
  const is3q = view === "3q";

  let armL = 10;
  let elbowL = -6;
  let armR = -10;
  let elbowR = 6;
  let headTilt = 0;
  let headNod = 0;

  if (gesture === "aponta") {
    armR = -58;
    elbowR = -14;
  } else if (gesture === "abre") {
    armL = 44;
    elbowL = -12;
    armR = -44;
    elbowR = 12;
  } else if (gesture === "segura") {
    armL = 28;
    elbowL = -46;
    armR = -28;
    elbowR = 46;
  }

  if (expression === "tensao") {
    headTilt = -2.2;
  } else if (expression === "carinho") {
    headTilt = 2.4;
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
      <ContactShadow cx={300} cy={948} width={225} />
      <g transform={`translate(300 ${730 + bodyDy + breatheY})`}>
        {/* Perna esquerda */}
        <g transform={`translate(-29 -12) rotate(${legL.toFixed(2)})`}>
          <path
            d="M -19 0 L 19 0 L 17 104 L -18 104 Z"
            fill="#2B3A4A"
            stroke={INK}
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
          <g transform={`translate(0 102) rotate(${kneeL.toFixed(2)})`}>
            <path
              d="M -18 -10 L -17 88 L 15 88 L 17 -10"
              fill="#2B3A4A"
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            <g transform="translate(-3 92)">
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
        <g transform={`translate(29 -12) rotate(${legR.toFixed(2)})`}>
          <path
            d="M -19 0 L 19 0 L 18 104 L -17 104 Z"
            fill="#2B3A4A"
            stroke={INK}
            strokeWidth={5.2}
            strokeLinejoin="round"
          />
          <g transform={`translate(0 102) rotate(${kneeR.toFixed(2)})`}>
            <path
              d="M -17 -10 L -15 88 L 17 88 L 18 -10"
              fill="#2B3A4A"
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            <g transform="translate(3 92)">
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

        {/* Tronco + Braços */}
        <g>
          {/* Braço esquerdo */}
          <g transform={`translate(-74 -192) rotate(${armL.toFixed(2)})`}>
            <circle cx={0} cy={4} r={17} fill="#8E3D4B" stroke={INK} strokeWidth={5.2} />
            <path
              d="M -15 4 L -16 74 L 14 74 L 15 4"
              fill="#8E3D4B"
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            <circle cx={0} cy={4} r={14.5} fill="#8E3D4B" />
            <g transform={`translate(-1 72) rotate(${elbowL.toFixed(2)})`}>
              <path
                d="M -14 -4 L -13 62 L 13 62 L 14 -4"
                fill="#8E3D4B"
                stroke={INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              <rect
                x={-15}
                y={54}
                width={32}
                height={13}
                rx={6}
                fill="#8E3D4B"
                stroke={INK}
                strokeWidth={4}
              />
              <g transform="translate(0 78)">
                <CartoonHand skin="#C79674" />
              </g>
            </g>
          </g>

          {/* Corpo (blusa vinho #8E3D4B / #C96474 conforme Bíblia Visual) */}
          <g id="corpo">
            <path
              d="M -68 -216 Q 0 -236 68 -216 C 88 -200 86 -128 76 -16 Q 0 4 -76 -16 C -86 -128 -88 -200 -68 -216 Z"
              fill="#C96474"
              stroke={INK}
              strokeWidth={5.8}
              strokeLinejoin="round"
            />
            {/* Sombra lateral direita única (luz à esquerda) */}
            <path
              d="M 46 -208 C 72 -196 84 -168 82 -118 C 80 -64 78 -34 76 -16 L 52 -12 C 56 -72 56 -148 46 -208 Z"
              fill="#8E3D4B"
              opacity={0.42}
            />
            <path
              d="M -32 -218 Q 0 -190 32 -218 Q 0 -204 -32 -218 Z"
              fill="#FFFDF8"
              stroke={INK}
              strokeWidth={4}
              strokeLinejoin="round"
            />
            <circle cx={0} cy={-158} r={5} fill="#FFFDF8" stroke={INK} strokeWidth={2.5} />
            <circle cx={0} cy={-114} r={5} fill="#FFFDF8" stroke={INK} strokeWidth={2.5} />
            <circle cx={0} cy={-70} r={5} fill="#FFFDF8" stroke={INK} strokeWidth={2.5} />
          </g>

          {/* Pescoço */}
          <path
            d="M -20 -278 L 20 -278 L 24 -210 Q 0 -196 -24 -210 Z"
            fill="#C79674"
            stroke={INK}
            strokeWidth={5.2}
          />
          <path
            d="M -20 -270 Q 0 -248 20 -270 L 21 -248 Q 0 -234 -21 -248 Z"
            fill="#BD8B69"
          />

          {/* Cabeça */}
          <g
            transform={`translate(${is3q ? -4 : 0} ${-388 + headNod}) rotate(${headTilt.toFixed(2)})`}
          >
            {/* Coque inteiramente visível no viewBox 80..1000 */}
            <circle
              cx={0}
              cy={-156}
              r={46}
              fill="#3A251B"
              stroke={INK}
              strokeWidth={5.5}
            />
            <path
              d="M -24 -168 Q 0 -184 24 -168"
              fill="none"
              stroke="#5A3C2E"
              strokeWidth={5}
              strokeLinecap="round"
            />
            <ellipse
              cx={-130}
              cy={14}
              rx={20}
              ry={32}
              fill="#BD8B69"
              stroke={INK}
              strokeWidth={5.2}
            />
            <circle cx={-132} cy={48} r={7} fill="#F4C95D" stroke={INK} strokeWidth={3} />
            <ellipse
              cx={is3q ? 112 : 130}
              cy={14}
              rx={is3q ? 14 : 20}
              ry={30}
              fill="#BD8B69"
              stroke={INK}
              strokeWidth={5.2}
            />
            <circle
              cx={is3q ? 114 : 132}
              cy={48}
              r={7}
              fill="#F4C95D"
              stroke={INK}
              strokeWidth={3}
            />
            <path
              d="M -122 -24 C -126 -94 -72 -124 0 -124 C 72 -124 126 -94 122 -24 C 128 26 116 82 68 108 C 34 126 -34 126 -68 108 C -116 82 -128 26 -122 -24 Z"
              fill="#C79674"
              stroke={INK}
              strokeWidth={5.8}
              strokeLinejoin="round"
            />
            <ellipse cx={-74} cy={42} rx={22} ry={12} fill="#D97A6C" opacity={0.42} />
            <ellipse cx={is3q ? 60 : 74} cy={42} rx={22} ry={12} fill="#D97A6C" opacity={0.42} />

            <Eyes
              blink={blink}
              expression={expression}
              lookAt={lookAt}
              leftX={is3q ? -44 : -52}
              rightX={is3q ? 38 : 52}
              scaleRight={is3q ? 0.86 : 1}
            />

            <ellipse
              cx={is3q ? -6 : 0}
              cy={32}
              rx={10}
              ry={6.5}
              fill="#BD8B69"
              stroke={INK}
              strokeWidth={2.8}
            />
            <MouthViseme
              viseme={viseme}
              expression={expression}
              x={is3q ? -4 : 0}
              y={70}
            />

            {/* Cabelo frontal */}
            <path
              d="M -126 -18 C -132 -92 -78 -134 0 -134 C 78 -134 132 -92 126 -18 C 110 -56 72 -72 18 -64 C 4 -62 -4 -62 -18 -64 C -72 -72 -110 -56 -126 -18 Z"
              fill="#3A251B"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />
            <Eyebrows
              expression={expression}
              leftX={is3q ? -44 : -52}
              rightX={is3q ? 38 : 52}
              baseY={-60}
              strokeWidth={6.8}
            />
          </g>

          {/* Braço direito em primeiro plano com ombro alinhado */}
          <g transform={`translate(74 -192) rotate(${armR.toFixed(2)})`}>
            <circle cx={0} cy={4} r={17} fill="#C96474" stroke={INK} strokeWidth={5.2} />
            <path
              d="M -15 4 L -14 74 L 16 74 L 15 4"
              fill="#C96474"
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            <circle cx={0} cy={4} r={14.5} fill="#C96474" />
            <g transform={`translate(1 72) rotate(${elbowR.toFixed(2)})`}>
              <path
                d="M -14 -4 L -13 62 L 13 62 L 14 -4"
                fill="#C96474"
                stroke={INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              <rect
                x={-15}
                y={54}
                width={32}
                height={13}
                rx={6}
                fill="#8E3D4B"
                stroke={INK}
                strokeWidth={4}
              />
              <g transform="translate(0 78)">
                <CartoonHand skin="#C79674" flip />
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};
