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
}: Pick<
  CharacterRigProps,
  "frame" | "pose" | "gesture" | "view" | "expression"
>): RigMotion {
  const isWalking = pose === "walk" || gesture === "corre";
  const walkFreq = gesture === "corre" ? 0.34 : 0.22;
  const walkSin = isWalking ? Math.sin(frame * walkFreq) : 0;

  const breatheY = Math.sin(frame * 0.08) * 2.2;
  const bobY = isWalking ? Math.abs(Math.sin(frame * walkFreq)) * -7 : 0;
  const crouchY = pose === "sit" ? 36 : 0;

  const shoulderDropY =
    gesture === "ombros-caidos" || expression === "triste" || expression === "culpa"
      ? 6
      : 0;

  let leftArmDeg = 12 + walkSin * -22;
  let rightArmDeg = -12 + walkSin * 22;

  switch (gesture) {
    case "aponta":
      rightArmDeg = -84;
      leftArmDeg = 14;
      break;
    case "abre":
      leftArmDeg = 58;
      rightArmDeg = -58;
      break;
    case "segura":
      leftArmDeg = -34;
      rightArmDeg = 34;
      break;
    case "maos-rosto":
      leftArmDeg = 128;
      rightArmDeg = -128;
      break;
    case "comemora":
      leftArmDeg = 138 + Math.sin(frame * 0.25) * 8;
      rightArmDeg = -138 - Math.sin(frame * 0.25) * 8;
      break;
    case "ombros-caidos":
      leftArmDeg = 6;
      rightArmDeg = -6;
      break;
    case "corre":
      leftArmDeg = 18 + walkSin * -42;
      rightArmDeg = -18 + walkSin * 42;
      break;
    default:
      break;
  }

  const faceShiftX = view === "3q" ? 6 : 0;
  const headNodDeg =
    expression === "triste" || expression === "culpa"
      ? 5
      : expression === "surpresa" || expression === "medo"
        ? -4
        : Math.sin(frame * 0.05) * 1.4;
  // A Irma translada a cabeça em px; os demais rigs giram em graus.
  const headNodPx = headNodDeg * 0.8;

  const leanDeg =
    gesture === "corre"
      ? 7
      : gesture === "ombros-caidos"
        ? 3
        : 0;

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
