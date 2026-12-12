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
  eyelidClose?: number;
  pupilScale?: number;
  skinColor?: string;
}> = ({
  blink,
  expression,
  lookAt,
  leftX = -52,
  rightX = 52,
  y = -8,
  scaleRight = 1,
  eyelidClose,
  pupilScale = 1,
  skinColor = "#C79674",
}) => {
  const lx = Math.max(-9, Math.min(9, lookAt?.x ?? 0));
  const ly = Math.max(-7, Math.min(7, lookAt?.y ?? 0));
  const ec =
    eyelidClose !== undefined ? Math.max(0, Math.min(1, eyelidClose)) : undefined;
  const ps = Math.max(0.5, Math.min(1.6, pupilScale));
  const isClosed = blink || (ec !== undefined && ec >= 0.85);
  // Olhos fechados de alegria (feliz/carinho): o Vitinho fecha os olhos
  // em arco (∩) quando o personagem está feliz — é a leitura imediata de
  // alegria, e diferencia o feliz do neutro sem precisar da boca. Só vale
  // quando nenhum eyelidClose explícito manda (o acting tem precedência) e
  // não durante o piscar (o piscar usa o desenho de olho fechado abaixo).
  const happyClosed =
    !blink &&
    ec === undefined &&
    (expression === "feliz" || expression === "carinho");
  const eyeScaleY =
    ec !== undefined
      ? isClosed
        ? 1.0
        : expression === "surpresa" || expression === "medo"
          ? 1.06
          : 1 - ec * 0.14
      : blink
        ? 0.08
        : expression === "culpa" || expression === "triste"
          ? 0.78
          : expression === "surpresa" || expression === "medo"
            ? 1.08
            : 1.0;

  // Coordenadas exatas da pálpebra superior expressiva (quando ec entre 0.06 e 0.85)
  const lidY = ec !== undefined ? -38 + ec * 68 : -38;
  const lidNorm = Math.max(-0.98, Math.min(0.98, lidY / 38));
  const lidEdgeX = 34 * Math.sqrt(1 - lidNorm * lidNorm);
  const largeArc = lidY > 0 ? 1 : 0;
  const lidPath = `M ${(-lidEdgeX).toFixed(2)} ${lidY.toFixed(2)} A 34 38 0 ${largeArc} 1 ${lidEdgeX.toFixed(2)} ${lidY.toFixed(2)} Q 0 ${(lidY + 5).toFixed(2)} ${(-lidEdgeX).toFixed(2)} ${lidY.toFixed(2)} Z`;
  const lidLine = `M ${(-lidEdgeX).toFixed(2)} ${lidY.toFixed(2)} Q 0 ${(lidY + 5).toFixed(2)} ${lidEdgeX.toFixed(2)} ${lidY.toFixed(2)}`;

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
          {happyClosed ? (
            <path
              d="M -27 8 Q 0 -14 27 8"
              fill="none"
              stroke={INK}
              strokeWidth={5.6}
              strokeLinecap="round"
            />
          ) : ec !== undefined && isClosed ? (
            <g>
              <ellipse
                cx={0}
                cy={0}
                rx={34}
                ry={38}
                fill={skinColor}
                stroke={INK}
                strokeWidth={5.2}
              />
              <path
                d="M -29 4 Q 0 15 29 4"
                fill="none"
                stroke={INK}
                strokeWidth={5.6}
                strokeLinecap="round"
              />
            </g>
          ) : (
            <>
              <ellipse
                cx={0}
                cy={0}
                rx={34}
                ry={38}
                fill="#FFFDF8"
                stroke={INK}
                strokeWidth={5.5}
              />
              {!isClosed ? (
                <g
                  transform={`translate(${lx} ${ly}) scale(${ps.toFixed(3)})`}
                >
                  <circle cx={0} cy={2} r={19} fill="#3A251B" />
                  <circle cx={0} cy={2} r={10.5} fill={INK} />
                  <circle cx={-6.5} cy={-6.5} r={6} fill="#FFFFFF" />
                  <circle cx={6.5} cy={7.5} r={3.2} fill="#FFFFFF" opacity={0.9} />
                </g>
              ) : null}
              {ec !== undefined && ec > 0.06 && !isClosed ? (
                <g>
                  <path d={lidPath} fill={skinColor} />
                  <path
                    d={lidLine}
                    fill="none"
                    stroke={INK}
                    strokeWidth={4.6}
                    strokeLinecap="round"
                  />
                  <ellipse
                    cx={0}
                    cy={0}
                    rx={34}
                    ry={38}
                    fill="none"
                    stroke={INK}
                    strokeWidth={5.5}
                  />
                </g>
              ) : null}
            </>
          )}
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
  liftPx?: number;
}> = ({
  expression,
  leftX = -52,
  rightX = 52,
  baseY = -62,
  strokeWidth = 7.5,
  liftPx = 0,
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
    leftD = `M ${leftX - 28} ${baseY + 10} Q ${leftX} ${baseY - 2} ${leftX + 26} ${baseY - 9}`;
    rightD = `M ${rightX - 26} ${baseY - 6} Q ${rightX} ${baseY - 1} ${rightX + 28} ${baseY + 11}`;
  } else if (expression === "feliz" || expression === "surpresa" || expression === "medo") {
    const liftL = expression === "surpresa" ? 13 : expression === "medo" ? 12 : 6;
    const liftR = expression === "surpresa" ? 10 : expression === "medo" ? 12 : 6;
    leftD = `M ${leftX - 28} ${baseY - liftL} Q ${leftX} ${baseY - 16 - liftL} ${leftX + 28} ${baseY - liftL}`;
    rightD = `M ${rightX - 28} ${baseY - liftR} Q ${rightX} ${baseY - 16 - liftR} ${rightX + 28} ${baseY - liftR}`;
  } else if (expression === "carinho") {
    leftD = `M ${leftX - 26} ${baseY - 2} Q ${leftX} ${baseY - 10} ${leftX + 26} ${baseY - 4}`;
    rightD = `M ${rightX - 26} ${baseY - 4} Q ${rightX} ${baseY - 10} ${rightX + 26} ${baseY - 2}`;
  }

  return (
    <g transform={liftPx !== 0 ? `translate(0 ${(-liftPx).toFixed(2)})` : undefined}>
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
  jawDropPx?: number;
  softMouth?: boolean;
}> = ({ viseme, expression, x = 0, y = 72, jawDropPx = 0, softMouth = false }) => {
  const neg = isNegativeMood(expression);
  const calmNeutral = softMouth && expression === "neutro";

  const renderMouth = () => {
    switch (viseme) {
      case "X":
        // Boca aberta de espanto (surpresa/medo): no repouso entre palavras
        // a boca fica em "O" — antes era uma linha reta, e a cara de
        // surpresa só existia nas sobrancelhas. O "O" grande é surpresa; o
        // pequeno é medo. Dentes cerrados (tensao): a boca vira uma faixa
        // de dentes — tensão não é boca fechada neutra.
        if (expression === "surpresa") {
          return (
            <g>
              <ellipse
                cx={0}
                cy={8}
                rx={17}
                ry={21}
                fill="#59221F"
                stroke={INK}
                strokeWidth={4.5}
              />
              <ellipse cx={0} cy={16} rx={8} ry={5} fill="#E07A7A" />
            </g>
          );
        }
        if (expression === "medo") {
          return (
            <ellipse
              cx={0}
              cy={8}
              rx={13}
              ry={16}
              fill="#59221F"
              stroke={INK}
              strokeWidth={4.5}
            />
          );
        }
        if (expression === "tensao") {
          return (
            <g>
              <rect
                x={-26}
                y={-2}
                width={52}
                height={16}
                rx={6}
                fill="#FFFDF8"
                stroke={INK}
                strokeWidth={4.5}
              />
              <g stroke={INK} strokeWidth={3} strokeLinecap="round">
                <line x1={-13} y1={0} x2={-13} y2={12} />
                <line x1={0} y1={-1} x2={0} y2={13} />
                <line x1={13} y1={0} x2={13} y2={12} />
              </g>
            </g>
          );
        }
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
            d={calmNeutral ? "M -22 3 Q 0 4 22 3" : "M -24 2 Q 0 6 24 2"}
            fill="none"
            stroke={INK}
            strokeWidth={5.5}
            strokeLinecap="round"
          />
        );

      case "A":
        // Vogal aberta ("ah") — a boca mais aberta do conjunto Preston Blair.
        // Antes era desenhada fechada (linha/curva) em todas as expressões,
        // o que matava a abertura do lip-sync justamente no visema mais frequente.
        if (neg) {
          return (
            <g>
              <path
                d="M -26 10 Q 0 -8 26 10 Q 0 22 -26 10 Z"
                fill="#59221F"
                stroke={INK}
                strokeWidth={4.5}
                strokeLinejoin="round"
              />
              <path d="M -13 13 Q 0 8 13 13 Q 0 18 -13 13 Z" fill="#E07A7A" />
            </g>
          );
        }
        if (expression === "feliz" || expression === "carinho") {
          return (
            <g>
              <path
                d="M -30 -2 Q 0 14 30 -2 Q 0 32 -30 -2 Z"
                fill="#59221F"
                stroke={INK}
                strokeWidth={4.5}
                strokeLinejoin="round"
              />
              <path d="M -16 12 Q 0 5 16 12 Q 0 20 -16 12 Z" fill="#E07A7A" />
            </g>
          );
        }
        return (
          <g>
            <path
              d="M -30 -4 Q 0 34 30 -4 Z"
              fill="#59221F"
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            <path d="M -15 13 Q 0 6 15 13 Q 0 21 -15 13 Z" fill="#E07A7A" />
          </g>
        );

      case "B":
        return (
          <g>
            <path
              d={
                neg
                  ? "M -28 8 Q 0 -6 28 8 Q 0 18 -28 8 Z"
                  : calmNeutral
                    ? "M -26 2 Q 0 4 26 2 Q 0 15 -26 2 Z"
                    : "M -28 -2 Q 0 16 28 -2 Q 0 -8 -28 -2 Z"
              }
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
                  : calmNeutral
                    ? "M -28 2 Q 0 5 28 2 Q 0 24 -28 2 Z"
                    : "M -32 -4 Q 0 28 32 -4 Q 0 4 -32 -4 Z"
              }
              fill="#59221F"
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
            {!neg && !calmNeutral ? (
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
                neg || calmNeutral
                  ? "M -28 8 Q 0 -6 28 8 C 24 30 -24 30 -28 8 Z"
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
        if (neg) {
          return (
            <path
              d="M -16 12 Q 0 -4 16 12 Q 0 20 -16 12 Z"
              fill="#59221F"
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
          );
        }
        return (
          <ellipse
            cx={0}
            cy={calmNeutral ? 8 : 6}
            rx={calmNeutral ? 15 : 17}
            ry={calmNeutral ? 16 : 18}
            fill="#59221F"
            stroke={INK}
            strokeWidth={4.5}
          />
        );

      case "F":
        if (neg) {
          return (
            <path
              d="M -12 10 Q 0 0 12 10 Q 0 16 -12 10 Z"
              fill="#59221F"
              stroke={INK}
              strokeWidth={4.5}
              strokeLinejoin="round"
            />
          );
        }
        return (
          <ellipse
            cx={0}
            cy={calmNeutral ? 8 : 6}
            rx={calmNeutral ? 10 : 11}
            ry={calmNeutral ? 12 : 13}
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
        if (neg) {
          return (
            <g>
              <path
                d="M -26 8 Q 0 -6 26 8 Q 0 22 -26 8 Z"
                fill="#59221F"
                stroke={INK}
                strokeWidth={4.5}
                strokeLinejoin="round"
              />
              <path
                d="M -11 11 Q 0 5 11 11 Z"
                fill="#E07A7A"
              />
            </g>
          );
        }
        return (
          <g>
            <path
              d={calmNeutral ? "M -26 2 Q 0 22 26 2 Z" : "M -28 -2 Q 0 24 28 -2 Z"}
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

  return (
    <g transform={`translate(${x} ${(y + jawDropPx).toFixed(2)})`}>
      {renderMouth()}
    </g>
  );
};

/** Mão cartoon com 4 dedos + polegar no padrão visual unificado da Bíblia. */export const CartoonHand: React.FC<{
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
      d="M -7 16 Q -6 8 -6 3 M 0 17 Q 2 8 2 4 M 8 15 Q 10 7 9 2"
      fill="none"
      stroke={INK}
      strokeWidth={2.8}
      strokeLinecap="round"
      opacity={0.62}
    />
  </g>
);

/**
 * Gotas de suor (tensao/medo): duas gotas nas têmporas, em coordenadas
 * LOCAIS da cabeça (o rig as desenha dentro do grupo da cabeça, depois do
 * cabelo, para ficarem por cima). A gota desce e volta devagar com o frame
 * — suor parado é mancha; suor que escorre é tensão. Os rigs que a usam
 * (Guto, Mãe, Vó Dalva) só a desenham quando a expressão é tensao/medo:
 * a expressão da LINHA manda, não o visema. Coordenadas padrão para as
 * cabeças de face ±112–118 (Guto/Mãe/Vó); rigs de rosto menor passam
 * leftX/rightX próprios.
 */
export const SweatDrops: React.FC<{
  frame?: number;
  leftX?: number;
  leftY?: number;
  rightX?: number;
  rightY?: number;
}> = ({ frame = 0, leftX = -112, leftY = -18, rightX = 112, rightY = -30 }) => {
  const d1 = Math.sin(frame * 0.18) * 3;
  const d2 = Math.sin(frame * 0.18 + 1.4) * 3;
  return (
    <g>
      <g transform={`translate(${leftX} ${leftY}) translate(0 ${d1.toFixed(1)})`}>
        <path
          d="M 0 -12 C 7 -2 9 4 9 8 A 9 9 0 1 1 -9 8 C -9 4 -7 -2 0 -12 Z"
          fill="#7FB3D5"
          stroke={INK}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        <circle cx={-3} cy={6} r={2.5} fill="#FFFDF8" opacity={0.9} />
      </g>
      <g transform={`translate(${rightX} ${rightY}) translate(0 ${d2.toFixed(1)})`}>
        <path
          d="M 0 -10 C 6 -2 8 3 8 7 A 8 8 0 1 1 -8 7 C -8 3 -6 -2 0 -10 Z"
          fill="#7FB3D5"
          stroke={INK}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        <circle cx={-2.5} cy={5} r={2} fill="#FFFDF8" opacity={0.9} />
      </g>
    </g>
  );
};

/** Escala unificada da estrela no estado "gigante" (rig e macro, B2). */
export const STAR_GIANT_SCALE = 1.18;

/** Polígono de estrela de 5 pontas compartilhado pelos macros da estrela (B2). */
export function starPoints(cx: number, cy: number, re: number, ri: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? re : ri;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}
