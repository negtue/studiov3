import React from "react";
import { computeFacialStagger } from "../engine/motion";
import type { CharacterRigProps } from "../schema/episode";
import {
  CartoonHand,
  ContactShadow,
  Eyebrows,
  Eyes,
  INK,
  MouthViseme,
  SweatDrops,
} from "./shared";

const HANDLED_MAE_GESTURES = new Set<string>([
  "none",
  "aponta",
  "aponta-esq",
  "abre",
  "segura",
  "plantar",
  "tocar",
  "olhar-baixo",
  "ouvinte",
  "acolhe",
  "mao-estrela",
  "recolhido",
]);
const warnedMaeGestures = new Set<string>();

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
  acting,
}) => {
  const breatheY = Math.sin(frame * 0.1 + 1.2) * 2.6;
  const is3q = view === "3q";
  const face = computeFacialStagger({
    cutLocalFrame: acting?.cutLocalFrame,
    expression,
    prevExpression: acting?.prevExpression,
  });

  let armL = 9;
  let elbowL = -6;
  let armR = -9;
  let elbowR = 6;
  let headTilt = 0;
  let headNod = 0;

  if (gesture === "aponta") {
    // Apontar: a mão balança de leve (apresentando o objeto) — antes era
    // um ângulo fixo e o gesto lia como pose parada (Vizinho, 2026-12-10).
    armR = -56 + Math.sin(frame * 0.16) * 7;
    elbowR = -14;
  } else if (gesture === "aponta-esq") {
    // Apontar para a esquerda da tela (espelho do "aponta": o cotovelo
    // espelha o sinal — "aponta" usa elbowR -14, aqui elbowL +14).
    armL = 56 + Math.sin(frame * 0.16) * 7;
    elbowL = 14;
  } else if (gesture === "abre") {
    // Braços abertos pulsam (abrem/fecham ±8° juntos) — antes era um
    // ângulo fixo e o personagem congelava em pose no meio do corte.
    armL = 42 + Math.sin(frame * 0.14) * 8;
    elbowL = -12;
    armR = -42 - Math.sin(frame * 0.14) * 8;
    elbowR = 12;
  } else if (gesture === "segura") {
    // Segura algo: as mãos balançam o objeto de leve (±4°) — antes era
    // ângulo fixo e o gesto mais comum congelava no meio do corte.
    armL = 28 + Math.sin(frame * 0.12) * 4;
    elbowL = -46;
    armR = -28 - Math.sin(frame * 0.12) * 4;
    elbowR = 46;
  } else if (gesture === "plantar") {
    // Plantar/cavar (com a pose "kneel"): braços estendidos para baixo,
    // mãos juntas na terra, cabeça curvada. Sinal: no braço esquerdo,
    // ângulo NEGATIVO aproxima a mão do centro (positivo afasta); no
    // direito é o espelho. (A v1 tinha o sinal trocado e as mãos ficavam
    // ao lado do corpo, fora do monte.)
    armL = -10;
    elbowL = -20;
    armR = 10;
    elbowR = 20;
    headNod = 18;
    headTilt = 8;
  } else if (gesture === "tocar") {
    // Alcançar/tocar: braço direito estendido reto até o objeto, cabeça
    // virada para a mão (âncora do prop: palco (730, 1241), stageLeft 260).
    armL = 12;
    elbowL = -6;
    armR = -88 + Math.sin(frame * 0.14) * 4;
    elbowR = 0;
    headTilt = -3;
  } else if (gesture === "olhar-baixo") {
    // Ler/olhar para baixo: mãos juntas segurando o que se lê (como
    // "segura"), cabeça inclinada para baixo de verdade.
    armL = 28 + Math.sin(frame * 0.12) * 3;
    elbowL = -46;
    armR = -28 - Math.sin(frame * 0.12) * 3;
    elbowR = 46;
    headNod = 18;
    headTilt = -2;
  } else if (gesture === "ouvinte") {
    armL = 14 + Math.sin(frame * 0.08) * 3;
    elbowL = -8;
    armR = -14 - Math.sin(frame * 0.08) * 3;
    elbowR = 8;
    headNod = 4;
    headTilt = 3;
  } else if (gesture === "acolhe") {
    armL = 60 + Math.sin(frame * 0.12) * 5;
    elbowL = -14;
    armR = -60 - Math.sin(frame * 0.12) * 5;
    elbowR = 14;
  } else if (gesture === "mao-estrela") {
    armL = 12;
    elbowL = -6;
    armR = 82 + Math.sin(frame * 0.12) * 3;
    elbowR = -18;
  } else if (gesture === "recolhido") {
    armL = -36 + Math.sin(frame * 0.14) * 3;
    elbowL = -42;
    armR = 36 - Math.sin(frame * 0.14) * 3;
    elbowR = 42;
    headNod = 6;
  }

  if (!HANDLED_MAE_GESTURES.has(gesture) && !warnedMaeGestures.has(gesture)) {
    warnedMaeGestures.add(gesture);
    console.warn(`[MaeRig] gesto sem desenho dedicado (usa neutro): ${gesture}`);
  }

  if (expression === "tensao") {
    headTilt = -2.0;
  } else if (expression === "carinho") {
    headTilt = 0;
  } else if (expression === "triste" || expression === "culpa") {
    headNod = 5;
  }

  // VIDA PARADA + envelope do gesto (lote vida, A6a/A6b): mesmos princípios
  // do GutoRig — peso, cabeça e braços nunca congelam; as pernas ficam
  // plantadas. O grupo externo inclui as pernas, então o peso aqui é só
  // rotação de ±1° em torno do quadril (os pés não saem do lugar).
  const gs = acting?.gestureScale ?? 1;
  const idleArm = Math.sin(frame * 0.05 + 0.7) * 3.5;
  armL = 9 + (armL - 9) * gs + idleArm;
  elbowL = -6 + (elbowL + 6) * gs;
  armR = -9 + (armR + 9) * gs - idleArm;
  elbowR = 6 + (elbowR - 6) * gs;
  headTilt += Math.sin(frame * 0.03 + 0.9) * 2.2;
  headNod += Math.sin(frame * 0.06 + 0.4) * 1.8;
  const idleLean = Math.sin(frame * 0.045) * 1.8;

  const walkPhase = pose === "walk" ? Math.sin(frame * 0.35) : 0;
  const legL = pose === "walk" ? walkPhase * 18 : 0;
  const kneeL = pose === "walk" ? Math.max(0, -walkPhase) * -22 : 0;
  const legR = pose === "walk" ? -walkPhase * 18 : 0;
  const kneeR = pose === "walk" ? Math.max(0, walkPhase) * -22 : 0;
  // Sentar frontal ("sit"): coxas encurtadas a ±30° com canela vertical
  // (mesmo padrão do GutoRig/IrmaRig — os 76°/-86° antigos eram sagitais e
  // cruzariam as coxas no plano frontal).
  const sitFront = pose === "sit";
  // Ajoelhar ("kneel", com o gesto "plantar"): mesmo desenho do GutoRig —
  // quadril desce ~95 px, joelho de trás no chão, pé da frente plantado.
  const kneelFront = pose === "kneel";
  const bodyDy = sitFront ? -44 : kneelFront ? 95 : 0;
  // Plantar: o tronco desce para a terra (ombros para baixo) e as mãos
  // "amassam" a terra num vai-e-vem lento (K2: movimento contínuo).
  const plantDropPx = gesture === "plantar" ? 30 : 0;
  const plantPress = gesture === "plantar" ? Math.sin(frame * 0.25) * 4 : 0;
  // Amassar a terra (gesto "plantar"): vai-e-vem lento e simétrico (K2).
  armL += plantPress;
  armR -= plantPress;

  return (
    <svg
      viewBox="0 80 600 920"
      width="100%"
      height="100%"
      style={{ overflow: "visible" }}
    >
      <ContactShadow cx={300} cy={946} width={205} />
      <g transform={`translate(300 ${680 + bodyDy + breatheY})`}>
        {kneelFront ? (
          <>
            {/* Pernas ajoelhadas (pose "kneel", com o gesto "plantar"):
                joelho esquerdo no chão atrás, canela rente ao chão; perna
                direita na frente, coxa quase horizontal, pé plantado.
                Mesmo desenho do GutoRig; o chão continua em y local ≈ 120. */}
            <g>
              <path d="M -24 0 L -110 95" fill="none" stroke={INK} strokeWidth={47} strokeLinecap="round" />
              <path d="M -24 0 L -110 95" fill="none" stroke="#2B3A4A" strokeWidth={36} strokeLinecap="round" />
              <path d="M -110 95 L -190 100" fill="none" stroke={INK} strokeWidth={47} strokeLinecap="round" />
              <path d="M -110 95 L -190 100" fill="none" stroke="#2B3A4A" strokeWidth={36} strokeLinecap="round" />
              <g transform="translate(-190 100) scale(-1 1)">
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
            <g>
              <path d="M 24 0 L 108 30" fill="none" stroke={INK} strokeWidth={47} strokeLinecap="round" />
              <path d="M 24 0 L 108 30" fill="none" stroke="#2B3A4A" strokeWidth={36} strokeLinecap="round" />
              <path d="M 108 30 L 125 100" fill="none" stroke={INK} strokeWidth={47} strokeLinecap="round" />
              <path d="M 108 30 L 125 100" fill="none" stroke="#2B3A4A" strokeWidth={36} strokeLinecap="round" />
              <g transform="translate(125 100)">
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
          </>
        ) : sitFront ? (
          <>
            {/* Pernas sentadas frontais ("sit"): coxas encurtadas (±30°) +
                canelas verticais com dobra de joelho e sapatos da Mãe. */}
            <g transform="translate(-28 -8) rotate(30)">
              <path
                d="M -18 0 L 18 0 L 16 58 L -17 58 Z"
                fill="#2B3A4A"
                stroke={INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              <g transform="translate(0 54) rotate(-30)">
                <path
                  d="M -16 -6 L -15 104 L 14 104 L 15 -6 Z"
                  fill="#2B3A4A"
                  stroke={INK}
                  strokeWidth={5.2}
                  strokeLinejoin="round"
                />
                <path
                  d="M -15 2 Q 0 12 15 2"
                  fill="none"
                  stroke={INK}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <g transform="translate(-3 108) rotate(13)">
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
            <g transform="translate(28 -8) rotate(-30)">
              <path
                d="M -18 0 L 18 0 L 17 58 L -16 58 Z"
                fill="#2B3A4A"
                stroke={INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              <g transform="translate(0 54) rotate(30)">
                <path
                  d="M -15 -6 L -14 104 L 15 104 L 16 -6 Z"
                  fill="#2B3A4A"
                  stroke={INK}
                  strokeWidth={5.2}
                  strokeLinejoin="round"
                />
                <path
                  d="M -15 2 Q 0 12 15 2"
                  fill="none"
                  stroke={INK}
                  strokeWidth={4}
                  strokeLinecap="round"
                />
                <g transform="translate(3 108) rotate(-13)">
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
          </>
        ) : (
          <>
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
          </>
        )}

        {/* Tronco esguio + Braços (o peso balança só o tronco; as pernas ficam plantadas) */}
        <g transform={`translate(0 ${plantDropPx}) rotate(${idleLean.toFixed(2)})`}>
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
            transform={`translate(0 ${-332 + headNod}) rotate(${headTilt.toFixed(2)}) scale(0.80)`}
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
              expression={face.eyeExpression}
              lookAt={lookAt}
              leftX={is3q ? -40 : -46}
              rightX={is3q ? 38 : 46}
              scaleRight={1}
              // A expressão da linha manda no rosto: tensao aperta os
              // olhos (squint) — o acting explícito tem precedência.
              eyelidClose={
                acting?.eyelidClose ??
                (face.eyeExpression === "tensao" ? 0.55 : undefined)
              }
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
              expression={face.mouthExpression}
              x={is3q ? -4 : 0}
              y={65}
              // Surpresa abre a mandíbula junto com o "O" da boca.
              jawDropPx={acting?.jawDropPx ?? (face.mouthExpression === "surpresa" ? 8 : 0)}
            />

            <path
              d="M -116 -16 C -122 -86 -72 -124 0 -124 C 72 -124 122 -86 116 -16 C 100 -52 66 -66 16 -58 C 4 -56 -4 -56 -16 -58 C -66 -66 -100 -52 -116 -16 Z"
              fill="#3A251B"
              stroke={INK}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />
            <Eyebrows
              expression={face.browExpression}
              leftX={is3q ? -40 : -46}
              rightX={is3q ? 36 : 46}
              baseY={-56}
              strokeWidth={6.5}
            />
            {(expression === "tensao" || expression === "medo") && (
              <SweatDrops frame={frame} />
            )}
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
