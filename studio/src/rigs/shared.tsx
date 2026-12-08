import React from "react";
import type { Expression, Viseme } from "../schema/episode";

export const INK = "#140F0C";

export function isNegativeMood(expr: Expression): boolean {
  return (
    expr === "triste" ||
    expr === "culpa" ||
    expr === "medo" ||
    expr === "tensao" ||
    expr === "choro"
  );
}

export const ContactShadow: React.FC<{
  width?: number;
  cx?: number;
  cy?: number;
}> = ({ width = 220, cx = 300, cy = 890 }) => (
  <ellipse
    cx={cx}
    cy={cy}
    rx={width / 2}
    ry={18}
    fill={INK}
    opacity={0.18}
  />
);

export const Eyes: React.FC<{
  blink: boolean;
  expression: Expression;
  lookAt?: { x: number; y: number };
  leftX?: number;
  rightX?: number;
  y?: number;
  scaleRight?: number;
}> = ({
  blink,
  expression,
  lookAt,
  leftX = -52,
  rightX = 52,
  y = -8,
  scaleRight = 1,
}) => {
  const lx = Math.max(-9, Math.min(9, lookAt?.x ?? 0));
  const ly = Math.max(-7, Math.min(7, lookAt?.y ?? 0));
  const eyeScaleY = blink
    ? 0.08
    : expression === "culpa" || expression === "triste"
      ? 0.78
      : expression === "surpresa" || expression === "medo"
        ? 1.08
        : 1.0;

  return (
    <g transform={`translate(0 ${y})`}>
      {[
        { cx: leftX, s: 1 },
        { cx: rightX, s: scaleRight },
      ].map((eye, idx) => (
        <g
          key={idx}
          transform={`translate(${eye.cx} 0) scale(${eye.s} ${(eye.s * eyeScaleY).toFixed(3)})`}
        >
          <ellipse
            cx={0}
            cy={0}
            rx={34}
            ry={38}
            fill="#FFFDF8"
            stroke={INK}
            strokeWidth={5.5}
          />
          {!blink ? (
            <g transform={`translate(${lx} ${ly})`}>
              <circle cx={0} cy={2} r={19} fill="#3A251B" />
              <circle cx={0} cy={2} r={10.5} fill={INK} />
              <circle cx={-6.5} cy={-6.5} r={6} fill="#FFFFFF" />
              <circle cx={6.5} cy={7.5} r={3.2} fill="#FFFFFF" opacity={0.9} />
            </g>
          ) : null}
        </g>
      ))}
    </g>
  );
};

/**
 * Sobrancelhas sempre visíveis acima dos olhos (desenhadas sobre o cabelo/franja quando necessário)
 * para garantir leitura imediata de emoção em qualquer enquadramento.
 */
export const Eyebrows: React.FC<{
  expression: Expression;
  leftX?: number;
  rightX?: number;
  baseY?: number;
  strokeWidth?: number;
}> = ({
  expression,
  leftX = -52,
  rightX = 52,
  baseY = -62,
  strokeWidth = 7.5,
}) => {
  let leftD = `M ${leftX - 28} ${baseY} Q ${leftX} ${baseY - 12} ${leftX + 28} ${baseY + 2}`;
  let rightD = `M ${rightX - 28} ${baseY + 2} Q ${rightX} ${baseY - 12} ${rightX + 28} ${baseY}`;

  if (expression === "tensao") {
    leftD = `M ${leftX - 28} ${baseY - 4} Q ${leftX} ${baseY + 2} ${leftX + 28} ${baseY + 12}`;
    rightD = `M ${rightX - 28} ${baseY + 12} Q ${rightX} ${baseY + 2} ${rightX + 28} ${baseY - 4}`;
  } else if (
    expression === "culpa" ||
    expression === "triste" ||
    expression === "choro"
  ) {
    leftD = `M ${leftX - 28} ${baseY + 10} Q ${leftX} ${baseY - 2} ${leftX + 26} ${baseY - 8}`;
    rightD = `M ${rightX - 26} ${baseY - 8} Q ${rightX} ${baseY - 2} ${rightX + 28} ${baseY + 10}`;
  } else if (expression === "feliz" || expression === "surpresa" || expression === "medo") {
    const lift = expression === "surpresa" || expression === "medo" ? 12 : 6;
    leftD = `M ${leftX - 28} ${baseY - lift} Q ${leftX} ${baseY - 16 - lift} ${leftX + 28} ${baseY - lift}`;
    rightD = `M ${rightX - 28} ${baseY - lift} Q ${rightX} ${baseY - 16 - lift} ${rightX + 28} ${baseY - lift}`;
  } else if (expression === "carinho") {
    leftD = `M ${leftX - 26} ${baseY - 2} Q ${leftX} ${baseY - 10} ${leftX + 26} ${baseY - 4}`;
    rightD = `M ${rightX - 26} ${baseY - 4} Q ${rightX} ${baseY - 10} ${rightX + 26} ${baseY - 2}`;
  }

  return (
    <g>
      <path
        d={leftD}
        fill="none"
        stroke={INK}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      <path
        d={rightD}
        fill="none"
        stroke={INK}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </g>
  );
};

/**
 * 9 visemas Preston Blair adaptados ao humor da cena.
 * Nunca exibe sorriso quando a expressão for negativa/tensão.
 */
export const MouthViseme: React.FC<{
  viseme: Viseme;
  expression: Expression;
  x?: number;
  y?: number;
}> = ({ viseme, expression, x = 0, y = 72 }) => {
  const neg = isNegativeMood(expression);

  const renderMouth = () => {
    switch (viseme) {
      case "X":
      case "A":
        if (neg) {
          return (
            <path
              d="M -26 6 Q 0 -6 26 6"
              fill="none"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
          );
        }
        if (expression === "feliz" || expression === "carinho") {
          return (
            <path
              d="M -28 -2 Q 0 18 28 -2"
              fill="none"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
          );
        }
        return (
          <path
            d="M -24 2 Q 0 6 24 2"
            fill="none"
            stroke={INK}
            strokeWidth={5.5}
            strokeLinecap="round"
          />
        );

      case "B":
        return (
          <g>
            <path
              d={neg ? "M -28 8 Q 0 -6 28 8 Q 0 18 -28 8 Z" : "M -28 -2 Q 0 16 28 -2 Q 0 -8 -28 -2 Z"}
              fill="#59221F"
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            <path d="M -18 2 L 18 2" stroke="#FFFDF8" strokeWidth={4} strokeLinecap="round" />
          </g>
        );

      case "C":
        return (
          <g>
            <path
              d={
                neg
                  ? "M -30 12 Q 0 -10 30 12 Q 0 26 -30 12 Z"
                  : "M -32 -4 Q 0 28 32 -4 Q 0 4 -32 -4 Z"
              }
              fill="#59221F"
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            {!neg ? (
              <path
                d="M -16 10 Q 0 3 16 10 Q 0 17 -16 10 Z"
                fill="#E07A7A"
              />
            ) : null}
          </g>
        );

      case "D":
        return (
          <g>
            <path
              d={
                neg
                  ? "M -30 10 Q 0 -12 30 10 C 26 32 -26 32 -30 10 Z"
                  : "M -32 -6 Q 0 38 32 -6 Z"
              }
              fill="#59221F"
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            <path
              d="M -16 14 Q 0 6 16 14 Q 0 22 -16 14 Z"
              fill="#E07A7A"
            />
          </g>
        );

      case "E":
        return (
          <ellipse
            cx={0}
            cy={6}
            rx={17}
            ry={18}
            fill="#59221F"
            stroke={INK}
            strokeWidth={4.5}
          />
        );

      case "F":
        return (
          <ellipse
            cx={0}
            cy={6}
            rx={11}
            ry={13}
            fill="#59221F"
            stroke={INK}
            strokeWidth={4.5}
          />
        );

      case "G":
        return (
          <g>
            <path
              d="M -26 0 L 26 0 Q 22 14 0 14 Q -22 14 -26 0 Z"
              fill="#59221F"
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            <rect
              x={-18}
              y={0}
              width={36}
              height={6}
              rx={2}
              fill="#FFFDF8"
              stroke={INK}
              strokeWidth={2}
            />
          </g>
        );

      case "H":
        return (
          <g>
            <path
              d="M -28 -2 Q 0 24 28 -2 Z"
              fill="#59221F"
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            <path
              d="M -12 10 Q 0 -2 12 10 Z"
              fill="#E07A7A"
            />
          </g>
        );
    }
  };

  return <g transform={`translate(${x} ${y})`}>{renderMouth()}</g>;
};

/** Mão cartoon com 4 dedos + polegar no padrão visual unificado da Bíblia. */
export const CartoonHand: React.FC<{
  skin: string;
  flip?: boolean;
}> = ({ skin, flip = false }) => (
  <g transform={flip ? "scale(-1 1)" : undefined}>
    <path
      d="M -15 -8 C -20 2 -17 17 -6 21 C 2 23 11 21 17 13 C 22 5 20 -8 13 -13 C 5 -18 -10 -17 -15 -8 Z"
      fill={skin}
      stroke={INK}
      strokeWidth={4.8}
      strokeLinejoin="round"
    />
    <path
      d="M -13 -3 C -22 -6 -24 5 -15 9"
      fill={skin}
      stroke={INK}
      strokeWidth={4.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M 0 17 Q 2 8 2 4 M 8 15 Q 10 7 9 2"
      fill="none"
      stroke={INK}
      strokeWidth={2.8}
      strokeLinecap="round"
      opacity={0.62}
    />
  </g>
);
