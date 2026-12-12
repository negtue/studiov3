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

/**
 * SupportRig — modelo rápido de coadjuvante (personagem de apoio).
 *
 * Um personagem novo numa história do Guto é "algo a mais na cena": ele não
 * precisa de rig completo (só frontal, poucas expressões, sem atuação
 * complexa). Este modelo paramétrico cria um coadjuvante escolhendo cores e
 * cabelo — sem desenhar um rig novo do zero.
 *
 * Uso:
 *   const VizinhoRig = makeSupportRig({ skin: "#8A5A3B", hairColor: "#2B2B2B",
 *     hairStyle: "curto", shirt: "#3E6B4F", pants: "#2E2A26", shoes: "#1F1B18" });
 *
 * - Frontal apenas: `view="3q"` cai em frontal (o coadjuvante não tem 3/4).
 * - Poses: stand / walk (balanço simples) / sit (perna sentada com o mesmo
 *   desenho encurtado do Guto/Irma: coxa ±30°, joelho cancela, canela
 *   vertical, pé pendendo).
 * - Usa os componentes compartilhados (Eyes, Eyebrows, MouthViseme,
 *   CartoonHand) — lip-sync e expressões funcionam como nos rigs principais.
 * - viewBox "0 80 600 920", mesma escala e mesma origem de quadril (y=675)
 *   dos outros rigs, para compor lado a lado sem ajuste.
 */

export type SupportHairStyle = "curto" | "maria" | "careca" | "touca";

export interface SupportAppearance {
  /** Tom de pele. */
  skin: string;
  /** Cor do cabelo / boné. */
  hairColor: string;
  /** Estilo do cabelo. */
  hairStyle: SupportHairStyle;
  /** Cor da camisa. */
  shirt: string;
  /** Cor da calça. */
  pants: string;
  /** Cor do sapato. */
  shoes: string;
  /** Escala de altura (0.85 = criança, 1 = adulto, 1.08 = alto). */
  heightScale?: number;
  /** Cor da estrela/marca no peito (opcional; vazio = sem marca). */
  chestMark?: string;
}

const LEG_HIP_Y = 675;
const FOOT_Y = 908;
const SIT_DY = -44;

function Hair({
  style,
  color,
  skin,
}: {
  style: SupportHairStyle;
  color: string;
  skin: string;
}) {
  if (style === "careca") {
    // Careca: só uns fios na lateral.
    return (
      <g>
        <path
          d="M -78 -52 Q -60 -78 -30 -82"
          fill="none"
          stroke={color}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <path
          d="M 78 -52 Q 60 -78 30 -82"
          fill="none"
          stroke={color}
          strokeWidth={6}
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (style === "touca") {
    // Touca (beanie): cúpula alta e redonda (meia-esfera) + barra dobrada
    // na testa + pompom. Estilo totalmente diferente do boné de beisebol —
    // a cúpula alta e redonda não achata, e a barra deixa claro que é
    // uma touca. A barra termina acima da sobrancelha (y=-62).
    return (
      <g>
        {/* Cúpula */}
        <path
          d="M -100 -88 A 100 72 0 0 1 100 -88 L 100 -88 L -100 -88 Z"
          fill={color}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {/* Barra dobrada */}
        <path
          d="M -104 -88 L 104 -88 L 104 -68 Q 104 -64 100 -64 L -100 -64 Q -104 -64 -104 -68 Z"
          fill={color}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {/* Vinco da dobra */}
        <path
          d="M -100 -76 L 100 -76"
          fill="none"
          stroke={INK}
          strokeWidth={3}
          strokeLinecap="round"
        />
        {/* Pompom */}
        <circle cx={0} cy={-160} r={13} fill="#FFFDF8" stroke={INK} strokeWidth={4} />
      </g>
    );
  }
  if (style === "maria") {
    // Maria-chiquinha: cabelo preso em duas laterais, com risca no meio.
    // Não tem arco contínuo nem franja — o cabelo é só uma capa no topo
    // da cabeça (linha reta na testa) + dois rabos laterais. Não forma
    // U nem ferradura. A linha do cabelo fica acima da sobrancelha.
    return (
      <g>
        {/* Capa de cabelo no topo */}
        <path
          d="M -100 -10 Q -104 -115 0 -115 Q 104 -115 100 -10 L 78 -10 L 78 -70 Q 0 -78 -78 -70 L -78 -10 L -100 -10 Z"
          fill={color}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {/* Risca no meio */}
        <path
          d="M 0 -112 L 0 -80"
          fill="none"
          stroke={INK}
          strokeWidth={3}
          strokeLinecap="round"
        />
        {/* Rabo esquerdo */}
        <ellipse cx={-118} cy={-8} rx={26} ry={36} fill={color} stroke={INK} strokeWidth={5} />
        <rect x={-106} y={-18} width={12} height={18} rx={6} fill="#FFD84D" stroke={INK} strokeWidth={4} />
        {/* Rabo direito */}
        <ellipse cx={118} cy={-8} rx={26} ry={36} fill={color} stroke={INK} strokeWidth={5} />
        <rect x={94} y={-18} width={12} height={18} rx={6} fill="#FFD84D" stroke={INK} strokeWidth={4} />
      </g>
    );
  }
  // Curto: topete simples sobre a testa (linha do cabelo acima da sobrancelha).
  return (
    <path
      d="M -100 -22 Q -104 -104 0 -104 Q 104 -104 100 -22 Q 66 -60 32 -68 Q 0 -74 -32 -68 Q -66 -60 -100 -22 Z"
      fill={color}
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
  );
}

export function makeSupportRig(
  appearance: SupportAppearance,
): React.FC<CharacterRigProps> {
  const {
    skin,
    hairColor,
    hairStyle,
    shirt,
    pants,
    shoes,
    heightScale = 1,
    chestMark,
  } = appearance;

  const SupportRig: React.FC<CharacterRigProps> = ({
    view,
    expression,
    viseme,
    pose,
    gesture = "none",
    lookAt,
    blink,
    frame,
    acting,
  }) => {
    // Frontal apenas: 3q cai em frontal (coadjuvante não tem 3/4).
    void view;
    const m = computeRigMotion({ frame, pose, gesture, view: "frontal", expression, gestureScale: acting?.gestureScale });
    const face = computeFacialStagger({
      cutLocalFrame: acting?.cutLocalFrame,
      expression,
      prevExpression: acting?.prevExpression,
    });
    const isSitting = pose === "sit";
    const bodyDy = isSitting ? SIT_DY : 0;
    const sitFront = isSitting;
    const scale = heightScale;

    // Perna sentada: coxa encurtada e inclinada para fora, joelho cancela o
    // ângulo (canela vertical), pé pendendo — mesmo desenho do Guto/Irma.
    const sitThighL = 30;
    const sitThighR = -30;
    const sitKneeL = -30;
    const sitKneeR = 30;

    const legL = sitFront ? sitThighL : m.leftLegDeg;
    const legR = sitFront ? sitThighR : m.rightLegDeg;
    const kneeL = sitFront ? sitKneeL : m.leftKneeDeg;
    const kneeR = sitFront ? sitKneeR : m.rightKneeDeg;
    const thighLen = sitFront ? 48 : 98;
    const kneeY = sitFront ? 44 : 98;
    const shinLen = sitFront ? 56 : 110;

    const renderLeg = (side: "L" | "R") => {
      const isL = side === "L";
      const x = isL ? -52 : 52;
      const thighDeg = isL ? legL : legR;
      const kneeDeg = isL ? kneeL : kneeR;
      return (
        <g key={side} transform={`translate(${x} 0)`}>
          <g transform={`rotate(${thighDeg.toFixed(2)})`}>
            <path
              d={`M -26 0 L 26 0 L 22 ${thighLen} L -22 ${thighLen} Z`}
              fill={pants}
              stroke={INK}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            <g transform={`translate(0 ${kneeY}) rotate(${kneeDeg.toFixed(2)})`}>
              <path
                d={`M -22 0 L 22 0 L 18 ${shinLen} L -18 ${shinLen} Z`}
                fill={pants}
                stroke={INK}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <g transform={`translate(0 ${shinLen})`}>
                <path
                  d="M -22 0 L 22 0 L 30 22 Q 30 30 18 30 L -18 30 Q -28 30 -28 20 L -28 6 Z"
                  fill={shoes}
                  stroke={INK}
                  strokeWidth={5}
                  strokeLinejoin="round"
                />
              </g>
            </g>
          </g>
        </g>
      );
    };

    return (
      <svg
        viewBox="0 80 600 920"
        width="100%"
        height="100%"
        style={{ display: "block", overflow: "visible" }}
      >
        {!isSitting && <ContactShadow cx={300} cy={FOOT_Y} width={185} />}
        <g transform={`translate(300 ${LEG_HIP_Y + bodyDy}) scale(${scale})`}>
          {/* Pernas (não respiram — pés plantados) */}
          {renderLeg("L")}
          {renderLeg("R")}

          {/* Tronco (respira; pernas não) */}
          <g
            transform={`rotate(${m.leanDeg.toFixed(2)}) translate(0 ${(m.shoulderDropY + m.breatheY).toFixed(2)})`}
          >
            {/* Camisa */}
            <path
              d="M -102 -198 Q -102 -214 -84 -214 L 84 -214 Q 102 -214 102 -198 L 102 -6 Q 102 6 88 6 L -88 6 Q -102 6 -102 -6 Z"
              fill={shirt}
              stroke={INK}
              strokeWidth={5}
              strokeLinejoin="round"
            />
            {chestMark && (
              <circle cx={0} cy={-118} r={20} fill={chestMark} stroke={INK} strokeWidth={4} />
            )}

            {/* Braço esquerdo */}
            <g transform={`translate(-96 -178) rotate(${m.leftArmDeg.toFixed(2)})`}>
              <path
                d="M -20 0 L 20 0 L 16 62 L -16 62 Z"
                fill={shirt}
                stroke={INK}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <g transform="translate(0 62)">
                <path
                  d="M -15 0 L 15 0 L 12 58 L -12 58 Z"
                  fill={skin}
                  stroke={INK}
                  strokeWidth={5}
                  strokeLinejoin="round"
                />
                <g transform="translate(0 62) scale(0.84)">
                  <CartoonHand skin={skin} />
                </g>
              </g>
            </g>

            {/* Braço direito */}
            <g transform={`translate(96 -178) rotate(${m.rightArmDeg.toFixed(2)})`}>
              <path
                d="M -20 0 L 20 0 L 16 62 L -16 62 Z"
                fill={shirt}
                stroke={INK}
                strokeWidth={5}
                strokeLinejoin="round"
              />
              <g transform="translate(0 62)">
                <path
                  d="M -15 0 L 15 0 L 12 58 L -12 58 Z"
                  fill={skin}
                  stroke={INK}
                  strokeWidth={5}
                  strokeLinejoin="round"
                />
                <g transform="translate(0 62) scale(0.84)">
                  <CartoonHand skin={skin} flip />
                </g>
              </g>
            </g>

            {/* Pescoço */}
            <rect x={-22} y={-236} width={44} height={34} fill={skin} stroke={INK} strokeWidth={5} />

            {/* Cabeça — rosto mais largo e olhos menores: o rosto tinha
                176 de largura e os olhos (padrão, 172 de envergadura)
                ocupavam 98% dele, engolindo a face. Agora o rosto tem 200
                e os olhos, em escala 0.85 e mais juntos, ocupam ~70%,
                como no Guto. */}
            <g transform={`translate(0 ${(-288 + (acting?.headNodPx ?? m.headNodPx)).toFixed(2)}) scale(0.86)`}>
              {/* Orelhas */}
              <ellipse cx={-100} cy={6} rx={16} ry={24} fill={skin} stroke={INK} strokeWidth={5} />
              <ellipse cx={100} cy={6} rx={16} ry={24} fill={skin} stroke={INK} strokeWidth={5} />
              {/* Rosto */}
              <ellipse cx={0} cy={0} rx={100} ry={100} fill={skin} stroke={INK} strokeWidth={5} />
              {/* Bochechas */}
              <ellipse cx={-64} cy={42} rx={20} ry={11} fill="#D97A6C" opacity={0.4} />
              <ellipse cx={64} cy={42} rx={20} ry={11} fill="#D97A6C" opacity={0.4} />
              {/* Nariz */}
              <ellipse cx={0} cy={32} rx={10} ry={12} fill={skin} stroke={INK} strokeWidth={4} />
              {/* Cabelo */}
              <Hair style={hairStyle} color={hairColor} skin={skin} />
              {/* Olhos, sobrancelhas e boca */}
              <g transform="scale(0.85)">
                <Eyes
                  blink={blink}
                  expression={face.eyeExpression}
                  lookAt={lookAt}
                  leftX={-48}
                  rightX={48}
                  scaleRight={1}
                  eyelidClose={acting?.eyelidClose}
                  pupilScale={acting?.pupilScale}
                  skinColor={skin}
                />
              </g>
              <Eyebrows expression={face.browExpression} leftX={-48} rightX={48} />
              <MouthViseme
                viseme={viseme}
                expression={face.mouthExpression}
                jawDropPx={acting?.jawDropPx}
              />
            </g>
          </g>
        </g>
      </svg>
    );
  };

  return SupportRig;
}

/** Vizinho — coadjuvante adulto de exemplo (touca, camisa verde). */
export const VizinhoRig = makeSupportRig({
  skin: "#8A5A3B",
  hairColor: "#2B2B2B",
  hairStyle: "touca",
  shirt: "#3E6B4F",
  pants: "#2E2A26",
  shoes: "#1F1B18",
  heightScale: 1.06,
});

/** Colega — coadjuvante criança de exemplo (maria-chiquinha, camisa rosa). */
export const ColegaRig = makeSupportRig({
  skin: "#E8B48C",
  hairColor: "#5B3A29",
  hairStyle: "maria",
  shirt: "#C96A7A",
  pants: "#3A4A6B",
  shoes: "#FFFDF8",
  heightScale: 0.88,
  chestMark: "#FFD84D",
});
