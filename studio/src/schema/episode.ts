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

export const CharacterViewSchema = z.enum(["frontal", "3q", "perfil"]);
export type CharacterView = z.infer<typeof CharacterViewSchema>;

export interface CharacterRigProps {
  view: CharacterView;
  expression: Expression;
  viseme: Viseme;
  pose: "idle" | "walk" | "sit" | "stand";
  gesture?:
    | "none"
    | "aponta"
    | "abre"
    | "segura"
    | "maos-rosto"
    | "ombros-caidos"
    | "comemora"
    | "corre";
  lookAt?: { x: number; y: number };
  propState?: "normal" | "acesa" | "apagada" | "tremendo" | "gigante";
  blink: boolean;
  frame: number;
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

export const CameraKeyframeSchema = z.object({
  x: z.number(),
  y: z.number(),
  zoom: z.number().positive(),
});

export const ShotSchema = z.object({
  id: z.string(),
  startSec: z.number().nonnegative(),
  durationSec: z.number().positive(),
  sceneId: z.string(),
  cameraStart: CameraKeyframeSchema,
  cameraEnd: CameraKeyframeSchema,
  expression: ExpressionSchema.default("neutro"),
});
export type Shot = z.infer<typeof ShotSchema>;

export const EpisodeSchema = z.object({
  id: z.string(),
  title: z.string(),
  fps: z.number().int().positive().default(30),
  width: z.number().int().positive().default(1080),
  height: z.number().int().positive().default(1920),
  shots: z.array(ShotSchema),
});
export type Episode = z.infer<typeof EpisodeSchema>;
