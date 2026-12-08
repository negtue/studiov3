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
 * Rig R1 do Guto (9 anos):
 * - viewBox="0 80 600 920" com folga >15% no topo/base (zero clipping).
 * - Contorno único #140F0C e zero gradiente no rosto.
 * - Cotovelos articulados, juntas de ombro sem costura preta e mãos com 4 dedos.
 * - Sobrancelhas desenhadas sobre o topo da franja para leitura expressiva.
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
  const breatheY = Math.sin(frame * 0.11) * 2.2;
  const is3q = view === "3q";

  // Ângulos de braço e cotovelo por gesto
  let armL = 8;
  let elbowL = -8;
  let armR = -8;
  let elbowR = 8;
  let headTilt = 0;
  let headNod = 0;

  if (gesture === "aponta") {
    armR = -68;
    elbowR = -18;
    armL = 14;
    headTilt = -2.5;
  } else if (gesture === "abre") {
    armL = 56;
    elbowL = -14;
    armR = -56;
    elbowR = 14;
    headTilt = 2;
  } else if (gesture === "maos-rosto") {
    armL = 84;
    elbowL = 78;
    armR = -84;
    elbowR = -78;
  } else if (gesture === "ombros-caidos") {
    armL = 4;
    elbowL = 6;
    armR = -4;
    elbowR = -6;
    headNod = 8;
  } else if (gesture === "comemora") {
    armL = 128;
    elbowL = -16;
    armR = -128;
    elbowR = 16;
  }

  // Emoção complementa a inclinação da cabeça
  if (expression === "culpa" || expression === "triste") {
    headTilt -= 4.5;
    headNod += 6;
  } else if (expression === "carinho") {
    headTilt += 3;
  } else if (expression === "tensao") {
    headTilt -= 2;
  }

  const walkPhase = pose === "walk" ? Math.sin(frame * 0.35) : 0;
  const legL = pose === "sit" ? 76 : pose === "walk" ? walkPhase * 22 : 0;
  const kneeL = pose === "sit" ? -86 : pose === "walk" ? Math.max(0, -walkPhase) * -28 : 0;
  const legR = pose === "sit" ? 70 : pose === "walk" ? -walkPhase * 22 : 0;
  const kneeR = pose === "sit" ? -82 : pose === "walk" ? Math.max(0, walkPhase) * -28 : 0;
  const bodyDy = pose === "sit" ? -42 : pose === "walk" ? -Math.abs(Math.cos(frame * 0.35)) * 5 : 0;

  // Estrela do peito (5 estados)
  const starFill = propState === "apagada" ? "#9A948C" : "#F4C95D";
  const starHaloOp =
    propState === "apagada" ? 0 : propState === "acesa" ? 0.24 : propState === "gigante" ? 0.35 : 0.1;
  const starScale =
    propState === "gigante"
      ? 1.55
      : propState === "acesa"
        ? 1.12
        : 1.0;
  const starRot =
    propState === "tremendo" ? Math.sin(frame * 1.8) * 6 : 0;

  return (
    <svg
      viewBox="0 80 600 920"
      width="100%"
      height="100%"
      style={{ overflow: "visible" }}
    >
      <ContactShadow cx={300} cy={900} width={210} />
      <g transform={`translate(300 ${730 + bodyDy + breatheY})`}>
        {/* Perna esquerda (quadril -> canela -> pé) */}
        <g transform={`translate(-28 18) rotate(${legL.toFixed(2)})`}>
          <path
            d="M -16 0 L 14 0 L 14 70 L -15 70 Z"
            fill="#2B3A4A"
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <g transform={`translate(0 68) rotate(${kneeL.toFixed(2)})`}>
            <path
              d="M -14 -8 L -15 68 L 12 68 L 14 -8"
              fill="#2B3A4A"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />
            <g transform="translate(0 66)">
              <path
                d="M -36 6 C -38 -8 -20 -16 2 -14 C 22 -12 32 -2 32 10 C 32 18 24 22 12 22 L -28 22 C -35 22 -37 16 -36 6 Z"
                fill="#F4EFE6"
                stroke={INK}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <path
                d="M -36 13 Q -4 19 31 13 L 31 22 Q -4 26 -35 22 Z"
                fill="#2A7B88"
                stroke={INK}
                strokeWidth={3.5}
                strokeLinejoin="round"
              />
            </g>
          </g>
        </g>

        {/* Perna direita */}
        <g transform={`translate(28 18) rotate(${legR.toFixed(2)})`}>
          <path
            d="M -14 0 L 16 0 L 17 70 L -13 70 Z"
            fill="#2B3A4A"
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <g transform={`translate(0 68) rotate(${kneeR.toFixed(2)})`}>
            <path
              d="M -12 -8 L -11 68 L 17 68 L 16 -8"
              fill="#2B3A4A"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />
            <g transform="translate(0 66)">
              <path
                d="M -18 6 C -20 -8 -2 -16 20 -14 C 38 -12 48 -2 48 10 C 48 18 40 22 28 22 L -10 22 C -17 22 -19 16 -18 6 Z"
                fill="#F4EFE6"
                stroke={INK}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <path
                d="M -17 13 Q 16 19 47 13 L 47 22 Q 16 26 -16 22 Z"
                fill="#2A7B88"
                stroke={INK}
                strokeWidth={3.5}
                strokeLinejoin="round"
              />
            </g>
          </g>
        </g>

        {/* Tronco e braços com cotovelos (junta redonda sem costura horizontal) */}
        <g>
          {/* Braço esquerdo (atrás do tronco em 3/4 ou ao lado em frontal) */}
          <g transform={`translate(-88 -174) rotate(${armL.toFixed(2)})`}>
            <circle cx={0} cy={4} r={18} fill="#226874" stroke={INK} strokeWidth={5.5} />
            <path
              d="M -16 4 L -18 78 L 14 78 L 16 4"
              fill="#226874"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />
            <g transform={`translate(-2 76) rotate(${elbowL.toFixed(2)})`}>
              <path
                d="M -15 -4 L -13 68 L 13 68 L 15 -4"
                fill="#226874"
                stroke={INK}
                strokeWidth={5.5}
                strokeLinejoin="round"
              />
              <g transform="translate(0 80)">
                <CartoonHand skin="#C79674" />
              </g>
            </g>
          </g>

          {/* Camisa / Corpo */}
          <g id="corpo">
            <path
              d="M -88 -196 Q 0 -222 88 -196 C 110 -184 114 -120 116 32 Q 0 54 -116 32 C -114 -120 -110 -184 -88 -196 Z"
              fill="#2A7B88"
              stroke={INK}
              strokeWidth={6}
              strokeLinejoin="round"
            />
            {/* Sombra lateral única (luz à esquerda) */}
            <path
              d="M 52 -204 C 82 -198 106 -170 112 -118 C 114 -40 114 0 115 32 L 72 38 C 76 -40 72 -136 52 -204 Z"
              fill="#226874"
              opacity={0.45}
            />
            <path
              d="M -104 -105 Q 0 -92 104 -105 L 107 -75 Q 0 -62 -107 -75 Z"
              fill="#F4EFE6"
              stroke={INK}
              strokeWidth={4}
            />
            <path
              d="M -109 -46 Q 0 -33 109 -46 L 112 -16 Q 0 -3 -112 -16 Z"
              fill="#F4EFE6"
              stroke={INK}
              strokeWidth={4}
            />
            <path
              d="M -38 -198 Q 0 -174 38 -198"
              fill="none"
              stroke={INK}
              strokeWidth={5}
              strokeLinecap="round"
            />
            {/* Estrela-assinatura */}
            <g
              transform={`translate(${is3q ? -10 : 0} -150) scale(${starScale}) rotate(${starRot})`}
            >
              <path
                d={starPath(0, 0, 38, 16)}
                fill="#F4C95D"
                opacity={starHaloOp}
              />
              <path
                d={starPath(0, 0, 24, 10)}
                fill={starFill}
                stroke={INK}
                strokeWidth={4.2}
                strokeLinejoin="round"
              />
            </g>
          </g>

          {/* Pescoço conectado diretamente à cabeça */}
          <path
            d="M -24 -256 L 24 -256 L 28 -186 Q 0 -170 -28 -186 Z"
            fill="#C79674"
            stroke={INK}
            strokeWidth={5.5}
          />
          <path
            d="M -22 -248 Q 0 -228 22 -248 L 24 -226 Q 0 -212 -24 -226 Z"
            fill="#BD8B69"
          />

          {/* Cabeça */}
          <g
            transform={`translate(${is3q ? -6 : 0} ${-360 + headNod}) rotate(${headTilt.toFixed(2)})`}
          >
            <ellipse
              cx={-136}
              cy={16}
              rx={22}
              ry={34}
              fill="#BD8B69"
              stroke={INK}
              strokeWidth={5.5}
            />
            <ellipse
              cx={is3q ? 114 : 136}
              cy={16}
              rx={is3q ? 14 : 22}
              ry={is3q ? 28 : 34}
              fill="#BD8B69"
              stroke={INK}
              strokeWidth={5.5}
            />
            <rect
              x={-128}
              y={-118}
              width={256}
              height={240}
              rx={94}
              fill="#C79674"
              stroke={INK}
              strokeWidth={6}
            />
            <ellipse cx={-78} cy={44} rx={24} ry={13} fill="#D97A6C" opacity={0.45} />
            <ellipse cx={is3q ? 62 : 78} cy={44} rx={22} ry={12} fill="#D97A6C" opacity={0.4} />

            <Eyes
              blink={blink}
              expression={expression}
              lookAt={lookAt}
              leftX={is3q ? -44 : -52}
              rightX={is3q ? 36 : 52}
              scaleRight={is3q ? 0.84 : 1}
            />

            <ellipse
              cx={is3q ? -8 : 0}
              cy={34}
              rx={11}
              ry={7}
              fill="#BD8B69"
              stroke={INK}
              strokeWidth={3.2}
            />
            <MouthViseme
              viseme={viseme}
              expression={expression}
              x={is3q ? -6 : 0}
              y={72}
            />

            {/* Cabelo com franja ligeiramente mais alta para não ocultar sobrancelhas */}
            <path
              d="M -132 -28 C -144 -96 -112 -142 -78 -154 L -56 -196 L -12 -164 L 34 -202 L 66 -156 C 118 -144 144 -92 132 -28 L 106 -54 L 74 -40 L 38 -60 L 0 -38 L -44 -58 L -84 -38 L -108 -52 Z"
              fill="#3A251B"
              stroke={INK}
              strokeWidth={6}
              strokeLinejoin="round"
            />
            {/* Sobrancelhas renderizadas após o cabelo: 100% legíveis em qualquer emoção */}
            <Eyebrows
              expression={expression}
              leftX={is3q ? -44 : -52}
              rightX={is3q ? 36 : 52}
              baseY={-60}
            />
          </g>

          {/* Braço direito (em primeiro plano, sobreposto ao ombro sem linha horizontal) */}
          <g transform={`translate(88 -176) rotate(${armR.toFixed(2)})`}>
            {/* Tampa arredondada do ombro na cor exata da camisa */}
            <circle cx={0} cy={4} r={19} fill="#2A7B88" stroke={INK} strokeWidth={5.5} />
            <path
              d="M -16 4 L -15 76 L 17 76 L 18 4"
              fill="#2A7B88"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />
            {/* Cobertura interna para ocultar emenda superior mantendo contorno externo limpo */}
            <circle cx={0} cy={4} r={16.5} fill="#2A7B88" />
            <g transform={`translate(1 74) rotate(${elbowR.toFixed(2)})`}>
              <path
                d="M -15 -4 L -13 66 L 14 66 L 16 -4"
                fill="#2A7B88"
                stroke={INK}
                strokeWidth={5.5}
                strokeLinejoin="round"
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
