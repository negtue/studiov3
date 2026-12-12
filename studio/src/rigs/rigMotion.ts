import type { CharacterRigProps } from "../schema/episode";

export interface RigMotion {
  breatheY: number;
  bobY: number;
  leanDeg: number;
  leftLegDeg: number;
  rightLegDeg: number;
  leftKneeDeg: number;
  rightKneeDeg: number;
  leftArmDeg: number;
  rightArmDeg: number;
  headNodDeg: number;
  /** Mesmo aceno em pixels (para a Irma, que translada a cabeça em vez de girar). */
  headNodPx: number;
  faceShiftX: number;
  bodyFlip: 1 | -1;
  crouchY: number;
  shoulderDropY: number;
}

/** Computes shared deterministic motion, view offset, and arm/leg angles from CharacterRigProps. */
export function computeRigMotion({
  frame,
  pose,
  gesture = "none",
  view,
  expression,
  gestureScale,
}: Pick<
  CharacterRigProps,
  "frame" | "pose" | "gesture" | "view" | "expression"
> & {
  /** Escala do gesto (envelope A6b, 0..~1,06); sem ela vale 1. */
  gestureScale?: number;
}): RigMotion {
  const isWalking = pose === "walk" || gesture === "corre";
  const walkFreq = gesture === "corre" ? 0.34 : 0.22;
  const walkSin = isWalking ? Math.sin(frame * walkFreq) : 0;

  const breatheY = Math.sin(frame * 0.08) * 3.2;
  const bobY = isWalking ? Math.abs(Math.sin(frame * walkFreq)) * -7 : 0;
  const crouchY = pose === "sit" ? 36 : 0;

  // VIDA PARADA (lote vida, A6a/A6b — amplitudes subidas no passe de
  // movimento, 2026-12-10): o personagem NUNCA congela entre falas. Tudo
  // aqui move só tronco/cabeça/braços — as pernas ficam plantadas e a
  // sombra de contato não se mexe (bar A1). As amplitudes antigas
  // (respiração ±2,2 px, balanço ±1°, braço ±2°) somiam no ruído do
  // quadro: dentro do corte o movimento caía para 1–3 px.
  // - Peso: o corpo balança devagar de um pé para o outro (~11 s por ciclo).
  // - Cabeça: deriva lenta, independente da respiração.
  // - Braços: micro-balanço em oposição, ±3,5°, só parado (andando, o ciclo
  //   de caminhada já move os braços).
  const idleSway = isWalking ? 0 : Math.sin(frame * 0.045);
  const idleHead = isWalking ? 0 : Math.sin(frame * 0.06 + 1.3);
  const idleArm = isWalking ? 0 : Math.sin(frame * 0.05 + 0.7) * 3.5;

  const shoulderDropY =
    gesture === "ombros-caidos" ||
    gesture === "recolhido" ||
    expression === "triste" ||
    expression === "culpa"
      ? 6
      : 0;

  let leftArmDeg = 12 + walkSin * -22;
  let rightArmDeg = -12 + walkSin * 22;

  switch (gesture) {
    case "aponta":
      // Apontar: o braço estende e a mão BALANÇA de leve (apresentando o
      // objeto) — antes era um ângulo fixo (-84°) e o gesto lia como pose
      // parada o corte inteiro (veredito do Adeni 2026-12-10 22:14: o
      // Vizinho "só fica lá parado"). O balanço é contínuo: ±7° com
      // período ~1,3 s, um ciclo por corte de ~1,4 s.
      rightArmDeg = -84 + Math.sin(frame * 0.16) * 7;
      leftArmDeg = 14;
      break;
    case "aponta-esq":
      // Apontar para a ESQUERDA da tela (o objeto está à esquerda do
      // personagem — ex.: o Vizinho apontando o vaso, que fica à esquerda
      // dele no quintal). O "aponta" comum aponta para a direita; usar o
      // gesto errado faz o personagem apontar para o lado oposto do objeto.
      // Mesmo balanço contínuo do "aponta".
      leftArmDeg = 84 + Math.sin(frame * 0.16) * 7;
      rightArmDeg = -12;
      break;
    case "abre":
      // Braços abertos (apresentar/agradecer): antes era um ângulo fixo
      // (58°/-58°) e, com o envelope segurando scale=1,0 de 30–80% do
      // corte, o personagem congelava em pose — o mesmo defeito do
      // Vizinho parado. Agora os braços PULSAM: abrem e fecham ±8° juntos
      // (período ~1,5 s, um ciclo por corte), como quem apresenta algo.
      // Vale para todos os rigs — "abre" é o gesto padrão de fala do Guto
      // (PilotoV3), então falar agora também move os braços.
      leftArmDeg = 58 + Math.sin(frame * 0.14) * 8;
      rightArmDeg = -58 - Math.sin(frame * 0.14) * 8;
      break;
    case "segura":
      // Segurar algo na frente do corpo: as mãos balançam o objeto de leve
      // (vai-e-vem lento, ±4°) — antes era ângulo fixo e o gesto mais
      // comum do vídeo (quase todos os cortes de fala) congelava.
      leftArmDeg = -34 + Math.sin(frame * 0.12) * 4;
      rightArmDeg = 34 - Math.sin(frame * 0.12) * 4;
      break;
    case "maos-peito":
      // Mãos no peito (promessa/sinceridade, susto): braços quase na
      // horizontal para dentro — as mãos se encontram na altura do peito,
      // uma de cada lado do centro. Desenhado para a demo "A carta
      // esquecida" (Vó Dalva apertando a carta contra o peito).
      leftArmDeg = -95 + Math.sin(frame * 0.12) * 3;
      rightArmDeg = 95 - Math.sin(frame * 0.12) * 3;
      break;
    case "maos-rosto":
      leftArmDeg = 128 + Math.sin(frame * 0.12) * 3;
      rightArmDeg = -128 - Math.sin(frame * 0.12) * 3;
      break;
    case "plantar":
      // Plantar/cavar (com a pose "kneel" — que só Guto e Mãe desenham
      // nas pernas): braços estendidos para baixo, mãos juntas na terra.
      // Sinal: no braço esquerdo, ângulo NEGATIVO aproxima a mão do
      // centro (positivo afasta); no direito é o espelho. As mãos
      // "amassam" a terra num vai-e-vem lento (±3°) o corte inteiro.
      leftArmDeg = -18 + Math.sin(frame * 0.25) * 3;
      rightArmDeg = 18 - Math.sin(frame * 0.25) * 3;
      break;
    case "tocar":
      // Alcançar/tocar: braço direito estendido reto até o objeto, com
      // balanço leve (±4°) — a mão nunca fica parada no ar.
      leftArmDeg = 12;
      rightArmDeg = -88 + Math.sin(frame * 0.14) * 4;
      break;
    case "olhar-baixo":
      // Ler/olhar para baixo: mãos juntas segurando o que se lê (como
      // "segura"), cabeça inclinada para baixo (ver headNodDeg abaixo).
      leftArmDeg = -34 + Math.sin(frame * 0.12) * 3;
      rightArmDeg = 34 - Math.sin(frame * 0.12) * 3;
      break;
    case "comemora":
      leftArmDeg = 138 + Math.sin(frame * 0.25) * 8;
      rightArmDeg = -138 - Math.sin(frame * 0.25) * 8;
      break;
    case "ombros-caidos":
      leftArmDeg = 6 + Math.sin(frame * 0.12) * 3;
      rightArmDeg = -6 - Math.sin(frame * 0.12) * 3;
      break;
    case "corre":
      leftArmDeg = 18 + walkSin * -42;
      rightArmDeg = -18 + walkSin * 42;
      break;
    case "ouvinte":
      leftArmDeg = 16 + Math.sin(frame * 0.08) * 3;
      rightArmDeg = -16 - Math.sin(frame * 0.08) * 3;
      break;
    case "acolhe":
      leftArmDeg = 68 + Math.sin(frame * 0.12) * 5;
      rightArmDeg = -68 - Math.sin(frame * 0.12) * 5;
      break;
    case "mao-estrela":
      leftArmDeg = 14;
      rightArmDeg = 88 + Math.sin(frame * 0.12) * 3;
      break;
    case "recolhido":
      leftArmDeg = -46 + Math.sin(frame * 0.14) * 3;
      rightArmDeg = 46 - Math.sin(frame * 0.14) * 3;
      break;
    default:
      break;
  }

  const faceShiftX = view === "3q" ? 6 : 0;
  const headNodDeg =
    (expression === "triste" || expression === "culpa"
      ? 5
      : expression === "surpresa" || expression === "medo"
        ? -4
        : Math.sin(frame * 0.05) * 2.0) + idleHead * 1.6 +
    // Olhar para baixo (ler): a cabeça inclina de verdade — era a lacuna
    // "olhar-para-baixo" (a Vó lia de cabeça erguida). "Plantar" também
    // curva a cabeça para a terra. CALIBRAÇÃO (still GapProof, 2026-12-10):
    // o giro medido no quadro vale ~0,47× o termo (termo 12 → 5,6°;
    // termo 30 → 13,7°) — por isso o termo é 25, para o giro visível
    // ficar em ~12°.
    (gesture === "olhar-baixo"
      ? 25
      : gesture === "plantar"
        ? 10
        : gesture === "ouvinte"
          ? 4
          : 0);
  // A Irma translada a cabeça em px; os demais rigs giram em graus.
  const headNodPx = headNodDeg * 0.8;

  // Antecipação do gesto (A6b): com scale baixo o corpo recua 1,5° antes
  // de agir; o peso (idleSway) soma ±1° contínuo — nunca parado.
  const leanDeg =
    (gesture === "corre"
      ? 7
      : gesture === "recolhido"
        ? 4
        : gesture === "ombros-caidos"
          ? 3
          : 0) +
    idleSway * 1.8 +
    (gestureScale !== undefined && gestureScale < 0.6
      ? -(0.6 - gestureScale) * 2.5
      : 0);

  // Envelope do gesto (A6b): os ângulos dos braços vão do neutro (12/-12)
  // ao gesto cheio conforme a escala do corte. Sem escala vale o gesto
  // cheio, como antes. O micro-balanço parado soma por cima.
  const gs = gestureScale ?? 1;
  leftArmDeg = 12 + (leftArmDeg - 12) * gs + idleArm;
  rightArmDeg = -12 + (rightArmDeg + 12) * gs - idleArm;

  return {
    breatheY,
    bobY,
    leanDeg,
    leftLegDeg: walkSin * 18,
    rightLegDeg: -walkSin * 18,
    // Joelho dobra quando a perna balança para trás (mesma regra do GutoRig).
    leftKneeDeg: Math.max(0, -walkSin) * -28,
    rightKneeDeg: Math.max(0, walkSin) * -28,
    leftArmDeg,
    rightArmDeg,
    headNodDeg,
    headNodPx,
    faceShiftX,
    bodyFlip: 1,
    crouchY,
    shoulderDropY,
  };
}
