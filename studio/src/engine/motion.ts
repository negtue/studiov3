import type { Viseme, VisemeCue, WordTiming } from "../schema/episode";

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

export function activeVisemeAt(timeSec: number, cues: VisemeCue[]): Viseme {
  for (const cue of cues) {
    if (timeSec >= cue.start && timeSec < cue.end) {
      return cue.value;
    }
  }
  return "X";
}

export function activeWordIndexAt(
  timeSec: number,
  words: WordTiming[],
): number {
  for (let i = 0; i < words.length; i++) {
    if (timeSec >= words[i].start && timeSec <= words[i].end) {
      return i;
    }
  }
  return -1;
}
