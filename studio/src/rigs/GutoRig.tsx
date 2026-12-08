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

function starPath(cx: number, cy: number, re: number, ri: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? re : ri;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M ${pts.join(" L ")} Z`;
}

/**
 * Rig R1 do Guto (9 anos) — Grade proporcional infantil (~2,6 cabeças):
 * - Cabeça ~38%, tronco compacto ~26% (mais estreito que a cabeça), pernas firmes ~32%.
 * - Ombros arredondados contínuos (sem bolinha/costura), cotovelos e mãos cartoon proporcionais.
 */
export const GutoRig: React.FC<CharacterRigProps> = ({
  view,
  expression,
  viseme,
  pose,
  gesture = "none",
  lookAt,
  propState = "acesa",
  blink,
  frame,
}) => {
  const breatheY = Math.sin(frame * 0.11) * 1.8;
  const is3q = view === "3q";

  let armL = 10;
  let elbowL = -8;
  let armR = -10;
  let elbowR = 8;
  let headTilt = 0;
  let headNod = 0;

  if (gesture === "aponta") {
    armR = -72;
    elbowR = -16;
    armL = 14;
    headTilt = -2.5;
  } else if (gesture === "abre") {
    armL = 52;
    elbowL = -12;
    armR = -52;
    elbowR = 12;
    headTilt = 2;
  } else if (gesture === "maos-rosto") {
    armL = 82;
    elbowL = 74;
    armR = -82;
    elbowR = -74;
  } else if (gesture === "ombros-caidos") {
    armL = 5;
    elbowL = 6;
    armR = -5;
    elbowR = -6;
    headNod = 6;
  } else if (gesture === "comemora") {
    armL = 124;
    elbowL = -16;
    armR = -124;
    elbowR = 16;
  }

  if (expression === "culpa" || expression === "triste") {
    headTilt -= 4;
    headNod += 5;
  } else if (expression === "carinho") {
    headTilt += 2.5;
  } else if (expression === "tensao") {
    headTilt -= 2;
  }

  const walkPhase = pose === "walk" ? Math.sin(frame * 0.35) : 0;
  const legL = pose === "sit" ? 76 : pose === "walk" ? walkPhase * 22 : 0;
  const kneeL = pose === "sit" ? -86 : pose === "walk" ? Math.max(0, -walkPhase) * -28 : 0;
  const legR = pose === "sit" ? 70 : pose === "walk" ? -walkPhase * 22 : 0;
  const kneeR = pose === "sit" ? -82 : pose === "walk" ? Math.max(0, walkPhase) * -28 : 0;
  const bodyDy = pose === "sit" ? -44 : pose === "walk" ? -Math.abs(Math.cos(frame * 0.35)) * 5 : 0;

  const starFill = propState === "apagada" ? "#9A948C" : "#F4C95D";
  const starHaloOp =
    propState === "apagada" ? 0 : propState === "acesa" ? 0.24 : propState === "gigante" ? 0.35 : 0.1;
  const starScale =
    propState === "gigante" ? 1.5 : propState === "acesa" ? 1.1 : 1.0;
  const starRot = propState === "tremendo" ? Math.sin(frame * 1.8) * 6 : 0;

  return (
    <svg
      viewBox="0 80 600 920"
      width="100%"
      height="100%"
      style={{ overflow: "visible" }}
    >
      <ContactShadow cx={300} cy={908} width={185} />
      <g transform={`translate(300 ${675 + bodyDy + breatheY})`}>
        {/* Perna esquerda (alongada e mais encorpada) */}
        <g transform={`translate(-27 6) rotate(${legL.toFixed(2)})`}>
          <path
            d="M -19 0 L 18 0 L 17 100 L -18 100 Z"
            fill="#2B3A4A"
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <g transform={`translate(0 98) rotate(${kneeL.toFixed(2)})`}>
            <path
              d="M -17 -10 L -16 98 L 15 98 L 16 -10"
              fill="#2B3A4A"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />
            <g transform="translate(-4 96)">
              <path
                d="M -34 6 C -36 -8 -18 -16 4 -14 C 22 -12 32 -2 32 10 C 32 18 24 22 12 22 L -26 22 C -33 22 -35 16 -34 6 Z"
                fill="#F4EFE6"
                stroke={INK}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <path
                d="M -34 13 Q -2 19 31 13 L 31 22 Q -2 26 -33 22 Z"
                fill="#2A7B88"
                stroke={INK}
                strokeWidth={3.5}
                strokeLinejoin="round"
              />
            </g>
          </g>
        </g>

        {/* Perna direita */}
        <g transform={`translate(27 6) rotate(${legR.toFixed(2)})`}>
          <path
            d="M -18 0 L 19 0 L 18 100 L -17 100 Z"
            fill="#2B3A4A"
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <g transform={`translate(0 98) rotate(${kneeR.toFixed(2)})`}>
            <path
              d="M -16 -10 L -15 98 L 16 98 L 17 -10"
              fill="#2B3A4A"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />
            <g transform="translate(4 96)">
              <path
                d="M -20 6 C -22 -8 -4 -16 18 -14 C 36 -12 46 -2 46 10 C 46 18 38 22 26 22 L -12 22 C -19 22 -21 16 -20 6 Z"
                fill="#F4EFE6"
                stroke={INK}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <path
                d="M -19 13 Q 14 19 45 13 L 45 22 Q 14 26 -18 22 Z"
                fill="#2A7B88"
                stroke={INK}
                strokeWidth={3.5}
                strokeLinejoin="round"
              />
            </g>
          </g>
        </g>

        {/* Tronco compacto + braços contínuos */}
        <g>
          {/* Braço esquerdo */}
          <g transform={`translate(-68 -148) rotate(${armL.toFixed(2)})`}>
            <path
              d="M -13 2 A 13 13 0 0 1 13 2 L 13 64 L -13 64 Z"
              fill="#226874"
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            <g transform={`translate(0 62) rotate(${elbowL.toFixed(2)})`}>
              <path
                d="M -12 -4 L -11 54 L 11 54 L 12 -4"
                fill="#226874"
                stroke={INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              <g transform="translate(0 64) scale(0.84)">
                <CartoonHand skin="#C79674" />
              </g>
            </g>
          </g>

          {/* Camisa compacta (~65% da largura da cabeça) */}
          <g id="corpo">
            <path
              d="M -60 -168 Q 0 -186 60 -168 C 76 -156 80 -104 82 14 Q 0 32 -82 14 C -80 -104 -76 -156 -60 -168 Z"
              fill="#2A7B88"
              stroke={INK}
              strokeWidth={5.8}
              strokeLinejoin="round"
            />
            <path
              d="M 38 -172 C 62 -164 76 -140 78 -98 C 80 -36 80 -8 81 14 L 50 20 C 54 -38 50 -116 38 -172 Z"
              fill="#226874"
              opacity={0.44}
            />
            <path
              d="M -76 -84 Q 0 -74 76 -84 L 78 -60 Q 0 -50 -78 -60 Z"
              fill="#F4EFE6"
              stroke={INK}
              strokeWidth={3.8}
            />
            <path
              d="M -79 -38 Q 0 -28 79 -38 L 81 -14 Q 0 -4 -81 -14 Z"
              fill="#F4EFE6"
              stroke={INK}
              strokeWidth={3.8}
            />
            <path
              d="M -28 -170 Q 0 -150 28 -170"
              fill="none"
              stroke={INK}
              strokeWidth={4.8}
              strokeLinecap="round"
            />
            <g
              transform={`translate(${is3q ? -8 : 0} -124) scale(${starScale}) rotate(${starRot})`}
            >
              <path d={starPath(0, 0, 34, 14)} fill="#F4C95D" opacity={starHaloOp} />
              <path
                d={starPath(0, 0, 21, 9)}
                fill={starFill}
                stroke={INK}
                strokeWidth={4}
                strokeLinejoin="round"
              />
            </g>
          </g>

          {/* Pescoço curto e delicado */}
          <path
            d="M -18 -204 L 18 -204 L 22 -162 Q 0 -148 -22 -162 Z"
            fill="#C79674"
            stroke={INK}
            strokeWidth={5.2}
          />
          <path
            d="M -17 -198 Q 0 -184 17 -198 L 19 -182 Q 0 -172 -19 -182 Z"
            fill="#BD8B69"
          />

          {/* Cabeça (~38% da altura total) */}
          <g
            transform={`translate(${is3q ? -5 : 0} ${-304 + headNod}) rotate(${headTilt.toFixed(2)})`}
          >
            <ellipse
              cx={-126}
              cy={14}
              rx={20}
              ry={31}
              fill="#BD8B69"
              stroke={INK}
              strokeWidth={5.5}
            />
            <ellipse
              cx={is3q ? 106 : 126}
              cy={14}
              rx={is3q ? 13 : 20}
              ry={is3q ? 26 : 31}
              fill="#BD8B69"
              stroke={INK}
              strokeWidth={5.5}
            />
            <rect
              x={-118}
              y={-110}
              width={236}
              height={224}
              rx={88}
              fill="#C79674"
              stroke={INK}
              strokeWidth={6}
            />
            <ellipse cx={-72} cy={40} rx={22} ry={12} fill="#D97A6C" opacity={0.45} />
            <ellipse cx={is3q ? 58 : 72} cy={40} rx={20} ry={11} fill="#D97A6C" opacity={0.4} />

            <Eyes
              blink={blink}
              expression={expression}
              lookAt={lookAt}
              leftX={is3q ? -40 : -48}
              rightX={is3q ? 34 : 48}
              scaleRight={is3q ? 0.85 : 1}
            />

            <ellipse
              cx={is3q ? -6 : 0}
              cy={32}
              rx={10}
              ry={6.5}
              fill="#BD8B69"
              stroke={INK}
              strokeWidth={3.2}
            />
            <MouthViseme
              viseme={viseme}
              expression={expression}
              x={is3q ? -5 : 0}
              y={68}
            />

            <path
              d="M -122 -26 C -134 -90 -104 -132 -72 -144 L -52 -184 L -10 -154 L 32 -190 L 62 -146 C 110 -134 134 -86 122 -26 L 98 -50 L 68 -36 L 34 -56 L 0 -34 L -40 -54 L -78 -34 L -100 -48 Z"
              fill="#3A251B"
              stroke={INK}
              strokeWidth={6}
              strokeLinejoin="round"
            />
            <Eyebrows
              expression={expression}
              leftX={is3q ? -40 : -48}
              rightX={is3q ? 34 : 48}
              baseY={-56}
            />
          </g>

          {/* Braço direito em primeiro plano (encaixe contínuo sem linha no ombro) */}
          <g transform={`translate(68 -150) rotate(${armR.toFixed(2)})`}>
            <path
              d="M -13 2 A 13 13 0 0 1 13 2 L 13 62 L -13 62 Z"
              fill="#2A7B88"
              stroke={INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
            {/* Cobertura sutil na base do ombro para fundir sem costura */}
            <circle cx={0} cy={4} r={10.5} fill="#2A7B88" />
            <g transform={`translate(0 60) rotate(${elbowR.toFixed(2)})`}>
              <path
                d="M -12 -4 L -11 52 L 11 52 L 12 -4"
                fill="#2A7B88"
                stroke={INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              <g transform="translate(0 62) scale(0.84)">
                <CartoonHand skin="#C79674" flip />
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
};
