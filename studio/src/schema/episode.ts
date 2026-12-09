import { z } from "zod";

/**
 * Visemas padrão Preston Blair gerados pelo Rhubarb Lip Sync:
 * X = repouso/silêncio, A-F = formas primárias, G/H = F/V e L.
 */
export const VisemeSchema = z.enum([
  "X",
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
]);
export type Viseme = z.infer<typeof VisemeSchema>;

export const ExpressionSchema = z.enum([
  "neutro",
  "feliz",
  "triste",
  "medo",
  "surpresa",
  "choro",
  "tensao",
  "culpa",
  "carinho",
]);
export type Expression = z.infer<typeof ExpressionSchema>;

/**
 * Vistas implementadas nos rigs. "perfil" foi removido do contrato: estava
 * declarado mas nenhum rig o implementava (caía em frontal). Se um dia for
 * desenhado, volta aqui junto com a implementação.
 */
export const CharacterViewSchema = z.enum(["frontal", "3q"]);
export type CharacterView = z.infer<typeof CharacterViewSchema>;

export interface CharacterActingOverrides {
  armLDeg?: number;
  elbowLDeg?: number;
  armRDeg?: number;
  elbowRDeg?: number;
  headTiltDeg?: number;
  headNodPx?: number;
  headTurnX?: number;
  leanDeg?: number;
  shoulderDropPx?: number;
  bodyDyPx?: number;
  eyelidClose?: number;
  browLiftPx?: number;
  jawDropPx?: number;
  pupilScale?: number;
  softMouth?: boolean;
  /** Só "front" é suportado: sentar de lado não tem desenho dedicado. */
  sitFacing?: "front";
  legSwingDeg?: number;
  starGlow?: number;
  hideContactShadow?: boolean;
}

export interface CharacterRigProps {
  view: CharacterView;
  expression: Expression;
  viseme: Viseme;
  pose: "walk" | "sit" | "stand";
  gesture?:
    | "none"
    | "aponta"
    | "abre"
    | "segura"
    | "maos-rosto"
    | "ombros-caidos"
    | "comemora"
    | "corre"
    | "recolhido"
    | "maos-peito"
    | "mao-estrela"
    | "acolhe"
    | "ouvinte";
  lookAt?: { x: number; y: number };
  propState?: "normal" | "acesa" | "apagada" | "tremendo" | "gigante";
  blink: boolean;
  frame: number;
  acting?: CharacterActingOverrides;
}

export const WordTimingSchema = z.object({
  text: z.string(),
  start: z.number().nonnegative(),
  end: z.number().nonnegative(),
});
export type WordTiming = z.infer<typeof WordTimingSchema>;

export const VisemeCueSchema = z.object({
  start: z.number().nonnegative(),
  end: z.number().nonnegative(),
  value: VisemeSchema,
});
export type VisemeCue = z.infer<typeof VisemeCueSchema>;

export const AudioManifestSchema = z.object({
  text: z.string(),
  voice: z.string(),
  audioFile: z.string(),
  durationSec: z.number().positive(),
  sampleRate: z.number().int().positive(),
  channels: z.number().int().positive(),
  words: z.array(WordTimingSchema),
  visemes: z.array(VisemeCueSchema),
});
export type AudioManifest = z.infer<typeof AudioManifestSchema>;
