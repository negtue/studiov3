import React from "react";
import { computeFacialStagger, lerp, mixHexColor } from "../engine/motion";
import type { CharacterRigProps } from "../schema/episode";
import {
  CartoonHand,
  ContactShadow,
  Eyebrows,
  Eyes,
  INK,
  MouthViseme,
  STAR_GIANT_SCALE,
  SweatDrops,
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

// Gestos que este rig desenha (os demais caem no neutro e avisam uma vez em dev).
const HANDLED_GESTURES = new Set([
  "none",
  "aponta",
  "aponta-esq",
  "abre",
  "maos-rosto",
  "maos-peito",
  "ombros-caidos",
  "recolhido",
  "comemora",
  "mao-estrela",
  "acolhe",
  "segura",
  "corre",
  "ouvinte",
  /** Plantar/cavar (pose "kneel"): mãos na terra. Tocar (alcançar/tocar):
   * braço estendido até o objeto. Olhar-baixo (ler): cabeça inclinada
   * para baixo, mãos segurando o que se lê. */
  "plantar",
  "tocar",
  "olhar-baixo",
]);
const warnedGestures = new Set<string>();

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
  acting,
}) => {
  const breatheY = Math.sin(frame * 0.11) * 2.8;
  const is3q = view === "3q";
  const face = computeFacialStagger({
    cutLocalFrame: acting?.cutLocalFrame,
    expression,
    prevExpression: acting?.prevExpression,
  });
  // VIDA PARADA (lote vida, A6a/A6b — amplitudes subidas no passe de
  // movimento, 2026-12-10): peso, cabeça e braços nunca congelam.
  // Tudo move só tronco/cabeça/braços — as pernas ficam fora do grupo do
  // tronco e os pés continuam plantados (bar A1).
  const swayX = Math.sin(frame * 0.045) * 6; // peso de um pé para o outro
  const idleHeadTilt = Math.sin(frame * 0.03 + 0.9) * 2.2;
  const idleHeadNod = Math.sin(frame * 0.06 + 0.4) * 1.8;
  const idleArm = Math.sin(frame * 0.05 + 0.7) * 4;

  let armL = 10;
  let elbowL = -8;
  let armR = -10;
  let elbowR = 8;
  let headTilt = 0;
  let headNod = 0;

  if (gesture === "aponta") {
    // Apontar: a mão BALANÇA de leve (apresentando o objeto) — antes era
    // um ângulo fixo e o gesto lia como pose parada (Vizinho, 2026-12-10).
    armR = -72 + Math.sin(frame * 0.16) * 7;
    elbowR = -16;
    armL = 14;
    headTilt = -2.5;
  } else if (gesture === "aponta-esq") {
    // Apontar para a esquerda da tela (espelho do "aponta": o cotovelo
    // espelha o sinal — "aponta" usa elbowR -16, aqui elbowL +16).
    armL = 72 + Math.sin(frame * 0.16) * 7;
    elbowL = 16;
    armR = -14;
    headTilt = 2.5;
  } else if (gesture === "abre") {
    // Braços abertos PULSAM (abrem/fecham ±8° juntos) — antes era um
    // ângulo fixo e o personagem congelava em pose no meio do corte.
    armL = 52 + Math.sin(frame * 0.14) * 8;
    elbowL = -12;
    armR = -52 - Math.sin(frame * 0.14) * 8;
    elbowR = 12;
    headTilt = 2;
  } else if (gesture === "maos-rosto") {
    armL = 82 + Math.sin(frame * 0.12) * 3;
    elbowL = 74;
    armR = -82 - Math.sin(frame * 0.12) * 3;
    elbowR = -74;
  } else if (gesture === "ombros-caidos" || gesture === "recolhido") {
    armL = 5 + Math.sin(frame * 0.12) * 3;
    elbowL = 6;
    armR = -5 - Math.sin(frame * 0.12) * 3;
    elbowR = -6;
    headNod = 6;
  } else if (gesture === "comemora") {
    armL = 124;
    elbowL = -16;
    armR = -124;
    elbowR = 16;
  } else if (gesture === "mao-estrela") {
    armL = 12 + Math.sin(frame * 0.12) * 3;
    elbowL = -22;
    armR = -24 - Math.sin(frame * 0.12) * 3;
    elbowR = 116;
  } else if (gesture === "acolhe") {
    armL = 18 + Math.sin(frame * 0.12) * 3;
    elbowL = -26;
    armR = -22 - Math.sin(frame * 0.12) * 3;
    elbowR = 48;
  } else if (gesture === "segura") {
    // Segura algo na frente do corpo: braços voltados para dentro, mãos se
    // encontram no centro da barriga (cotovelos dobram para dentro). As
    // mãos balançam o objeto de leve (±4°) — antes era ângulo fixo e o
    // gesto mais comum do vídeo congelava no meio do corte.
    armL = -20 + Math.sin(frame * 0.12) * 4;
    elbowL = -58;
    armR = 20 - Math.sin(frame * 0.12) * 4;
    elbowR = 58;
  } else if (gesture === "corre") {
    // Corrida: braços dobrados bombeando em oposição às pernas.
    const pump = Math.sin(frame * 0.55) * 12;
    armL = 22 + pump;
    elbowL = -60;
    armR = -22 - pump;
    elbowR = 60;
  } else if (gesture === "maos-peito") {
    // Mãos no peito (promessa/sinceridade): mãos se encontram no peito.
    armL = 40 + Math.sin(frame * 0.12) * 3;
    elbowL = -95;
    armR = -40 - Math.sin(frame * 0.12) * 3;
    elbowR = 95;
  } else if (gesture === "ouvinte") {
    // Ouvinte: braços relaxados, cabeça levemente inclinada para quem fala.
    armL = 8 + Math.sin(frame * 0.12) * 3;
    elbowL = -10;
    armR = -8 - Math.sin(frame * 0.12) * 3;
    elbowR = 10;
    headTilt = 4;
    headNod = 2;
  } else if (gesture === "plantar") {
    // Plantar/cavar (com a pose "kneel"): braços estendidos para baixo,
    // mãos juntas na frente, cabeça curvada para a terra. As mãos caem
    // sobre o monte de terra que o DiegeticProp desenha no chão.
    // ATENÇÃO ao sinal: no braço esquerdo, ângulo NEGATIVO aproxima a mão
    // do centro (positivo afasta); no direito é o espelho.
    armL = -18;
    elbowL = -12;
    armR = 18;
    elbowR = 12;
    headNod = 18;
    headTilt = 8;
  } else if (gesture === "tocar") {
    // Alcançar/tocar: braço direito estendido reto até o objeto, cabeça
    // virada para a mão. A mão cai no ponto que o DiegeticProp usa como
    // âncora do prop (calibrado: palco (712, 1225) com stageLeft 260).
    armL = 12;
    elbowL = -6;
    armR = -88;
    elbowR = 0;
    headTilt = -3;
  } else if (gesture === "olhar-baixo") {
    // Ler/olhar para baixo: mãos juntas segurando o que se lê (como
    // "segura"), cabeça inclinada para baixo de verdade — o olhar desce
    // junto (PilotoV3 passa lookAt para baixo neste gesto).
    armL = -20;
    elbowL = -58;
    armR = 20;
    elbowR = 58;
    headNod = 18;
    headTilt = -2;
  }

  // Envelope do gesto (A6b): do neutro ao gesto cheio conforme a escala
  // do corte (antecipação → entrada com overshoot → continuação). Sem
  // escala vale o gesto cheio, como antes. O micro-balanço parado soma
  // por cima, em oposição entre os braços.
  const gs = acting?.gestureScale ?? 1;
  armL = 10 + (armL - 10) * gs + idleArm;
  elbowL = -8 + (elbowL + 8) * gs;
  armR = -10 + (armR + 10) * gs - idleArm;
  elbowR = 8 + (elbowR - 8) * gs;
  headTilt += idleHeadTilt;
  headNod += idleHeadNod;

  if (!HANDLED_GESTURES.has(gesture) && !warnedGestures.has(gesture)) {
    warnedGestures.add(gesture);
    console.warn(`[GutoRig] gesto sem desenho dedicado (usa neutro): ${gesture}`);
  }

  if (expression === "culpa" || expression === "triste") {
    headTilt -= 4;
    headNod += 5;
  } else if (expression === "carinho") {
    headTilt += 2.5;
  } else if (expression === "tensao") {
    headTilt -= 2;
  }

  if (acting?.armLDeg !== undefined) armL = acting.armLDeg;
  if (acting?.elbowLDeg !== undefined) elbowL = acting.elbowLDeg;
  if (acting?.armRDeg !== undefined) armR = acting.armRDeg;
  if (acting?.elbowRDeg !== undefined) elbowR = acting.elbowRDeg;
  if (acting?.headTiltDeg !== undefined) headTilt = acting.headTiltDeg;
  if (acting?.headNodPx !== undefined) headNod = acting.headNodPx;

  // Amassar a terra (gesto "plantar"): vai-e-vem lento e simétrico das
  // duas mãos — o gesto trabalha o solo o corte inteiro (K2).
  if (gesture === "plantar") {
    const press = Math.sin(frame * 0.25) * 4;
    armL += press;
    armR -= press;
  }

  let leanDeg = acting?.leanDeg ?? 0;
  // Corrida inclina o corpo para frente (salvo override de acting).
  if (gesture === "corre" && acting?.leanDeg === undefined) leanDeg = 7;
  // Antecipação (A6b): com o gesto ainda recolhido o corpo recua 1,5°.
  if (acting?.gestureScale !== undefined && acting.gestureScale < 0.6) {
    leanDeg -= (0.6 - acting.gestureScale) * 2.5;
  }
  // Peso contínuo: ±1,8° lento, somado ao lean do gesto.
  leanDeg += Math.sin(frame * 0.045) * 1.8;
  const shoulderDropPx = acting?.shoulderDropPx ?? 0;
  const headTurnX = acting?.headTurnX ?? 0;
  const legSwingDeg = acting?.legSwingDeg ?? 0;
  const sitFront = pose === "sit"; // "side" não existe mais no schema: todo sentar é frontal.

  const walkFreq = gesture === "corre" ? 0.55 : 0.35;
  const isMoving = pose === "walk" || gesture === "corre";
  const walkPhase = isMoving ? Math.sin(frame * walkFreq) : 0;
  const stride = gesture === "corre" ? 30 : 22;
  const kneeBend = gesture === "corre" ? -38 : -28;
  const legL = pose === "sit" ? 76 : isMoving ? walkPhase * stride : 0;
  const kneeL = pose === "sit" ? -86 : isMoving ? Math.max(0, -walkPhase) * kneeBend : 0;
  const legR = pose === "sit" ? 70 : isMoving ? -walkPhase * stride : 0;
  const kneeR = pose === "sit" ? -82 : isMoving ? Math.max(0, walkPhase) * kneeBend : 0;
  // Ajoelhar ("kneel", com o gesto "plantar"): o quadril desce ~100 px
  // (o joelho de trás vai ao chão e o pé da frente fica plantado — a
  // linha do chão continua a mesma: pés/joelho em y local ≈ 120, que é o
  // chão do palco; a regra da legenda usa o mesmo PÉ_NO_PALCO). As pernas
  // são redesenhadas como no "sit": rotação de coxa/canela não faz
  // ajoelhar — um joelho no chão pede desenho próprio, não ângulo.
  const kneelFront = pose === "kneel";
  const defaultBodyDy =
    pose === "sit"
      ? -44
      : kneelFront
        ? 100
        : isMoving
          ? -Math.abs(Math.cos(frame * walkFreq)) * (gesture === "corre" ? 9 : 5)
          : 0;
  const bodyDy = acting?.bodyDyPx ?? defaultBodyDy;
  // Plantar: o tronco desce mais um pouco (ombros para a terra) e as mãos
  // "amassam" a terra num vai-e-vem lento — o gesto nunca fica parado
  // dentro do plano (régua K2: movimento contínuo dentro do corte).
  const plantDropPx = gesture === "plantar" ? 26 : 0;

  // Precedência da estrela: `acting.starGlow` (0..1) é a única fonte quando
  // definido; `propState` só vale quando não há acting (caso do piloto).
  // A cena-teste passa starGlow sempre, então não passa propState.
  const glow = acting?.starGlow !== undefined ? Math.max(0, Math.min(1, acting.starGlow)) : undefined;
  const starFill =
    glow !== undefined
      ? mixHexColor("#9A948C", "#F4C95D", glow)
      : propState === "apagada"
        ? "#9A948C"
        : "#F4C95D";
  const starHaloOp =
    glow !== undefined
      ? 0.28 * glow
      : propState === "apagada"
        ? 0
        : propState === "acesa"
          ? 0.24
          : propState === "gigante"
            ? 0.35
            : 0.1;
  const starScale =
    glow !== undefined
      ? lerp(1.0, STAR_GIANT_SCALE, glow)
      : propState === "gigante"
        ? STAR_GIANT_SCALE
        : propState === "acesa"
          ? 1.1
          : 1.0;
  const starRot = propState === "tremendo" ? Math.sin(frame * 1.8) * 6 : 0;

  return (
    <svg
      viewBox="0 80 600 920"
      width="100%"
      height="100%"
      style={{ overflow: "visible" }}
    >
      {!acting?.hideContactShadow ? (
        <ContactShadow cx={300} cy={908} width={185} />
      ) : null}
      <g transform={`translate(300 ${675 + bodyDy})`}>
        {kneelFront ? (
          <>
            {/* Pernas ajoelhadas (pose "kneel", com o gesto "plantar"): o
                joelho esquerdo vai ao chão atrás e a canela dobra para trás
                rente ao chão; a perna direita fica na frente, coxa quase
                horizontal e canela vertical, pé plantado. Desenho próprio
                (traço grosso com contorno INK por baixo, como o "sit") —
                a perna em pé girada não ajoelha. O chão continua em
                y local ≈ 120 (joelho e pé encostam nele, bar A1). */}
            <g>
              <path d="M -24 0 L -110 95" fill="none" stroke={INK} strokeWidth={47} strokeLinecap="round" />
              <path d="M -24 0 L -110 95" fill="none" stroke="#2B3A4A" strokeWidth={36} strokeLinecap="round" />
              <path d="M -110 95 L -190 100" fill="none" stroke={INK} strokeWidth={47} strokeLinecap="round" />
              <path d="M -110 95 L -190 100" fill="none" stroke="#2B3A4A" strokeWidth={36} strokeLinecap="round" />
              <g transform="translate(-190 100) scale(-1 1)">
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
            <g>
              <path d="M 24 0 L 108 30" fill="none" stroke={INK} strokeWidth={47} strokeLinecap="round" />
              <path d="M 24 0 L 108 30" fill="none" stroke="#2B3A4A" strokeWidth={36} strokeLinecap="round" />
              <path d="M 108 30 L 125 100" fill="none" stroke={INK} strokeWidth={47} strokeLinecap="round" />
              <path d="M 108 30 L 125 100" fill="none" stroke="#2B3A4A" strokeWidth={36} strokeLinecap="round" />
              <g transform="translate(125 100)">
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
          </>
        ) : sitFront ? (
          <>
            {/* Perna esquerda sentada na beira da cama (perspectiva frontal/3q).
                A coxa aponta para o espectador, então é desenhada encurtada
                (foreshortening) e inclinada para fora; a canela pende vertical.
                Os ângulos legL/kneeL (76°/-86°) são sagitais e NÃO podem ser
                aplicados como rotação no plano frontal — girar 76° aqui cruzaria
                as coxas no centro do corpo. */}
            <g transform={`translate(-32 4) rotate(${(30 + legSwingDeg * 0.2).toFixed(2)})`}>
              <path
                d="M -20 0 L 18 0 L 17 48 L -19 48 Z"
                fill="#2B3A4A"
                stroke={INK}
                strokeWidth={5.5}
                strokeLinejoin="round"
              />
              <g transform={`translate(-1 44) rotate(${(-30 + legSwingDeg).toFixed(2)})`}>
                <path
                  d="M -17 -6 L -15 96 L 15 96 L 16 -6 Z"
                  fill="#2B3A4A"
                  stroke={INK}
                  strokeWidth={5.5}
                  strokeLinejoin="round"
                />
                <path
                  d="M -17 2 Q 0 13 17 2"
                  fill="none"
                  stroke={INK}
                  strokeWidth={4.2}
                  strokeLinecap="round"
                />
                <g transform="translate(-4 94) rotate(14)">
                  <path
                    d="M -32 6 C -34 -8 -16 -15 4 -13 C 22 -11 31 -2 31 10 C 31 18 24 22 12 22 L -24 22 C -31 22 -33 16 -32 6 Z"
                    fill="#F4EFE6"
                    stroke={INK}
                    strokeWidth={5}
                    strokeLinejoin="round"
                  />
                  <path
                    d="M -32 13 Q -2 19 30 13 L 30 22 Q -2 26 -31 22 Z"
                    fill="#2A7B88"
                    stroke={INK}
                    strokeWidth={3.5}
                    strokeLinejoin="round"
                  />
                </g>
              </g>
            </g>

            {/* Perna direita sentada na beira da cama */}
            <g transform={`translate(32 4) rotate(${(-30 - legSwingDeg * 0.2).toFixed(2)})`}>
              <path
                d="M -18 0 L 20 0 L 19 48 L -17 48 Z"
                fill="#2B3A4A"
                stroke={INK}
                strokeWidth={5.5}
                strokeLinejoin="round"
              />
              <g transform={`translate(1 44) rotate(${(30 - legSwingDeg * 0.8).toFixed(2)})`}>
                <path
                  d="M -16 -6 L -15 96 L 15 96 L 17 -6 Z"
                  fill="#2B3A4A"
                  stroke={INK}
                  strokeWidth={5.5}
                  strokeLinejoin="round"
                />
                <path
                  d="M -17 2 Q 0 13 17 2"
                  fill="none"
                  stroke={INK}
                  strokeWidth={4.2}
                  strokeLinecap="round"
                />
                <g transform="translate(4 94) rotate(-14)">
                  <path
                    d="M -20 6 C -22 -8 -4 -15 18 -13 C 34 -11 44 -2 44 10 C 44 18 36 22 24 22 L -12 22 C -19 22 -21 16 -20 6 Z"
                    fill="#F4EFE6"
                    stroke={INK}
                    strokeWidth={5}
                    strokeLinejoin="round"
                  />
                  <path
                    d="M -19 13 Q 13 19 43 13 L 43 22 Q 13 26 -18 22 Z"
                    fill="#2A7B88"
                    stroke={INK}
                    strokeWidth={3.5}
                    strokeLinejoin="round"
                  />
                </g>
              </g>
            </g>
          </>
        ) : (
          <>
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
          </>
        )}

        {/* Tronco compacto + braços contínuos (a respiração move só o tronco; as pernas ficam plantadas) */}
        <g transform={`rotate(${leanDeg.toFixed(2)}) translate(${swayX.toFixed(2)} ${(shoulderDropPx + plantDropPx + breatheY).toFixed(2)})`}>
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
              <circle cx={0} cy={0} r={8.5} fill="#226874" />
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
              transform={`translate(${is3q ? -8 : 0} -124) scale(${starScale.toFixed(3)}) rotate(${starRot})`}
            >
              {glow !== undefined ? (
                <>
                  <circle cx={0} cy={0} r={34} fill="#F4C95D" opacity={0.14 * glow} />
                  <circle cx={0} cy={0} r={25} fill="#F4C95D" opacity={starHaloOp} />
                </>
              ) : (
                <path d={starPath(0, 0, 34, 14)} fill="#F4C95D" opacity={starHaloOp} />
              )}
              <path
                d={starPath(0, 0, 21, 9)}
                fill={starFill}
                stroke={INK}
                strokeWidth={4}
                strokeLinejoin="round"
              />
              {glow !== undefined && glow > 0.2 ? (
                <path
                  d={starPath(-1.5, -2, 10, 4.4)}
                  fill="#FFFDF8"
                  opacity={0.36 * glow}
                />
              ) : null}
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
            transform={`translate(0 ${(-288 + headNod).toFixed(2)}) rotate(${headTilt.toFixed(2)}) scale(0.86)`}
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
            <ellipse cx={-72 + headTurnX * 0.4} cy={40} rx={22} ry={12} fill="#D97A6C" opacity={0.45} />
            <ellipse cx={(is3q ? 58 : 72) + headTurnX * 0.4} cy={40} rx={20} ry={11} fill="#D97A6C" opacity={0.4} />

            <g transform={headTurnX !== 0 ? `translate(${headTurnX.toFixed(2)} 0)` : undefined}>
              <Eyes
                blink={blink}
                expression={face.eyeExpression}
                lookAt={lookAt}
                leftX={is3q ? -40 : -48}
                rightX={is3q ? 36 : 48}
                scaleRight={1}
                // A EXPRESSÃO DA LINHA manda no rosto, não só o visema:
                // tensao aperta os olhos (squint, eyelidClose 0,55) — o
                // acting explícito (cena-teste) continua tendo precedência.
                eyelidClose={
                  acting?.eyelidClose ??
                  (face.eyeExpression === "tensao" ? 0.55 : undefined)
                }
                pupilScale={acting?.pupilScale}
                skinColor="#C79674"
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
                expression={face.mouthExpression}
                x={is3q ? -5 : 0}
                y={68}
                // Surpresa abre a mandíbula junto com o "O" da boca.
                jawDropPx={acting?.jawDropPx ?? (face.mouthExpression === "surpresa" ? 8 : 0)}
                softMouth={acting?.softMouth}
              />
            </g>

            <path
              d="M -122 -26 C -134 -90 -104 -132 -72 -144 L -52 -184 L -10 -154 L 32 -190 L 62 -146 C 110 -134 134 -86 122 -26 L 98 -50 L 68 -36 L 34 -56 L 0 -34 L -40 -54 L -78 -34 L -100 -48 Z"
              fill="#3A251B"
              stroke={INK}
              strokeWidth={6}
              strokeLinejoin="round"
            />
            <g transform={headTurnX !== 0 ? `translate(${headTurnX.toFixed(2)} 0)` : undefined}>
              <Eyebrows
                expression={face.browExpression}
                leftX={is3q ? -40 : -48}
                rightX={is3q ? 34 : 48}
                baseY={-56}
                liftPx={acting?.browLiftPx}
              />
            </g>
            {(expression === "tensao" || expression === "medo") && (
              <SweatDrops frame={frame} />
            )}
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
              <circle cx={0} cy={0} r={8.5} fill="#2A7B88" />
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
