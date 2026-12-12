import type { Expression, Viseme, VisemeCue, WordTiming } from "../schema/episode";

/**
 * Tokens centralizados de movimento da série (Pesquisa #5 / #6):
 * - entrada / saída: saída sempre mais curta que a entrada
 * - antecipação: 3 frames (~6% contramovimento antes da ação)
 * - escala segura: nunca animar de 0% (mínimo 0,95 → 1,00)
 * - stagger facial: sobrancelha (0f) → olhos (2f) → boca (4f)
 */
export const MOTION_TOKENS = {
  enterFrames: 10,
  exitFrames: 7,
  anticipationFrames: 3,
  anticipationBackPct: 0.06,
  minScaleFrom: 0.95,
  maxStaticSec: 1.0,
  staggerFrames: {
    brow: 0,
    eyes: 2,
    mouth: 4,
    zoneDuration: 4,
  },
  driftMin: {
    zoom: 0.05,
    panX: 24,
    panY: 10,
  },
  cutEntrance: {
    durationSec: 0.25,
    blurPx: 15,
    scaleFrom: 1.12,
  },
} as const;

export function enterProgress(
  localFrame: number,
  enterFrames: number = MOTION_TOKENS.enterFrames,
): number {
  return clamp(localFrame / Math.max(1, enterFrames), 0, 1);
}

export function exitProgress(
  localFrame: number,
  totalFrames: number,
  exitFrames: number = MOTION_TOKENS.exitFrames,
): number {
  const startExit = Math.max(0, totalFrames - exitFrames);
  return clamp((localFrame - startExit) / Math.max(1, exitFrames), 0, 1);
}

export function scaleInSafe(progress: number): number {
  return lerp(MOTION_TOKENS.minScaleFrom, 1, easeOutCubic(progress));
}

export interface FacialStaggerState {
  browExpression: Expression;
  eyeExpression: Expression;
  mouthExpression: Expression;
  browU: number;
  eyeU: number;
  mouthU: number;
}

/**
 * Stagger de expressão facial (Pesquisa #4): ao trocar a emoção entre cortes,
 * sobrancelhas chegam no frame 0, olhos no frame 2 e boca no frame 4 —
 * evita troca rígida de carimbo no mesmo frame.
 */
export function computeFacialStagger(params: {
  cutLocalFrame?: number;
  expression: Expression;
  prevExpression?: Expression;
}): FacialStaggerState {
  const { cutLocalFrame, expression, prevExpression } = params;
  if (
    cutLocalFrame === undefined ||
    !prevExpression ||
    prevExpression === expression
  ) {
    return {
      browExpression: expression,
      eyeExpression: expression,
      mouthExpression: expression,
      browU: 1,
      eyeU: 1,
      mouthU: 1,
    };
  }
  const { brow, eyes, mouth, zoneDuration } = MOTION_TOKENS.staggerFrames;
  const f = Math.max(0, cutLocalFrame);
  return {
    browExpression: f >= brow ? expression : prevExpression,
    eyeExpression: f >= eyes ? expression : prevExpression,
    mouthExpression: f >= mouth ? expression : prevExpression,
    browU: easeOutCubic(clamp((f - brow) / zoneDuration, 0, 1)),
    eyeU: easeOutCubic(clamp((f - eyes) / zoneDuration, 0, 1)),
    mouthU: easeOutCubic(clamp((f - mouth) / zoneDuration, 0, 1)),
  };
}

/**
 * Quantiza o frame para cadência de animação desenhada ("on 2s" -> 15 fps em 30 fps).
 */
export function quantizeOn2s(frame: number, step = 2): number {
  return Math.floor(frame / step) * step;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export function easeOutBack(t: number, overshoot = 1.15): number {
  const c = clamp(t, 0, 1);
  const c1 = overshoot;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

/**
 * Envelope do gesto dentro de um corte (A6b — antecipação e continuação).
 * O gesto NUNCA começa do nada nem para seco:
 * - 0–10% do corte: ANTECIPAÇÃO — o braço fica quase neutro (scale 0,25)
 *   e o corpo recua levemente (o rig inclina para trás quando scale < 0,6).
 * - 10–30%: o gesto entra com easeOutBack — ACELERA e passa um pouco do
 *   alvo (overshoot 1,06) antes de assentar (A6a: aceleração, nunca
 *   velocidade constante).
 * - 30–80%: gesto cheio (scale 1,0).
 * - 80–100%: CONTINUAÇÃO — o gesto relaxa um pouco (scale → 0,92) em
 *   vez de congelar no alvo até o corte seco; o próximo corte tem o seu
 *   próprio envelope, então não há salto.
 * `localU` é o progresso 0→1 do corte. Devolve a escala 0..~1,06 a aplicar
 * aos ângulos do gesto (do neutro até o gesto cheio).
 */
export function gestureEnvelope(localU: number): { scale: number } {
  const u = clamp(localU, 0, 1);
  if (u < 0.1) return { scale: 0.25 };
  if (u < 0.3) {
    const v = easeOutBack((u - 0.1) / 0.2, 1.4);
    return { scale: 0.25 + (1.06 - 0.25) * v };
  }
  if (u < 0.45) {
    // Assentamento do overshoot: 1,06 → 1,0.
    return { scale: 1.06 - 0.06 * smoothstep((u - 0.3) / 0.15) };
  }
  if (u < 0.8) return { scale: 1 };
  // Continuação: relaxa para 0,92 até o fim do corte.
  return { scale: 1 - 0.08 * smoothstep((u - 0.8) / 0.2) };
}

export function mixHexColor(hexA: string, hexB: string, t: number): string {
  const u = clamp(t, 0, 1);
  const parse = (h: string) => {
    const clean = h.replace("#", "");
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const r = Math.round(lerp(r1, r2, u));
  const g = Math.round(lerp(g1, g2, u));
  const b = Math.round(lerp(b1, b2, u));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase()}`;
}

export function computeCameraPanForTarget(params: {
  targetX: number;
  targetY: number;
  screenX?: number;
  screenY?: number;
  zoom: number;
}): { panX: number; panY: number } {
  const { targetX, targetY, screenX = 540, screenY = 960, zoom } = params;
  return {
    panX: (targetX - 540) * zoom - (screenX - 540),
    panY: (targetY - 960) * zoom - (screenY - 960),
  };
}

export function blinkAmountAt(
  timeSec: number,
  blinkTimes: number[],
  durationSec = 0.18,
): number {
  let maxBlink = 0;
  for (const t0 of blinkTimes) {
    const dt = timeSec - t0;
    if (dt >= 0 && dt <= durationSec) {
      const u = dt / durationSec;
      const val = u < 0.4 ? smoothstep(u / 0.4) : 1 - smoothstep((u - 0.4) / 0.6);
      if (val > maxBlink) maxBlink = val;
    }
  }
  return maxBlink;
}

const VISEME_JAW_WEIGHT: Record<Viseme, number> = {
  X: 0,
  A: 0,
  B: 0.34,
  C: 0.72,
  D: 1.0,
  E: 0.5,
  F: 0.24,
  G: 0.28,
  H: 0.65,
};

export function activeVisemeSmoothed(
  timeSec: number,
  cues: VisemeCue[],
): { viseme: Viseme; jawOpen: number } {
  let activeIdx = -1;
  for (let i = 0; i < cues.length; i++) {
    if (timeSec >= cues[i].start && timeSec < cues[i].end) {
      activeIdx = i;
      break;
    }
  }

  let viseme: Viseme = activeIdx >= 0 ? cues[activeIdx].value : "X";
  if (activeIdx >= 0) {
    const cue = cues[activeIdx];
    const dur = cue.end - cue.start;
    if (dur < 0.045 && cue.value !== "A" && cue.value !== "X") {
      const prev = cues[activeIdx - 1];
      const next = cues[activeIdx + 1];
      const prevDur = prev ? prev.end - prev.start : -1;
      const nextDur = next ? next.end - next.start : -1;
      if (prev && prevDur >= nextDur && prevDur > 0) {
        viseme = prev.value;
      } else if (next && nextDur > 0) {
        viseme = next.value;
      }
    }
  }

  const wPrev = VISEME_JAW_WEIGHT[activeVisemeAt(timeSec - 0.033, cues)];
  const wCurr = VISEME_JAW_WEIGHT[viseme];
  const wNext = VISEME_JAW_WEIGHT[activeVisemeAt(timeSec + 0.033, cues)];
  const jawOpen = 0.25 * wPrev + 0.5 * wCurr + 0.25 * wNext;

  return { viseme, jawOpen };
}

export function speechEnvelopeAt(
  timeSec: number,
  words: WordTiming[],
  padSec = 0.08,
): number {
  let best = 0;
  for (const w of words) {
    if (timeSec >= w.start - padSec && timeSec <= w.end + padSec) {
      if (timeSec < w.start) {
        best = Math.max(best, smoothstep((timeSec - (w.start - padSec)) / padSec));
      } else if (timeSec > w.end) {
        best = Math.max(best, 1 - smoothstep((timeSec - w.end) / padSec));
      } else {
        best = 1;
      }
    }
  }
  return best;
}

export function activeVisemeAt(timeSec: number, cues: VisemeCue[]): Viseme {
  for (const cue of cues) {
    if (timeSec >= cue.start && timeSec < cue.end) {
      return cue.value;
    }
  }
  return "X";
}
