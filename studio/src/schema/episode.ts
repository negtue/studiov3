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
 * Vistas implementadas nos rigs. Os personagens são sempre DE FRENTE,
 * como no Vitinho: "frontal" (um personagem) e "3q" (dois personagens).
 * O perfil ("side") foi implementado de verdade (GutoSideRig + quintal
 * de lado) e REJEITADO pelo Adeni em 2026-12-10 — "o Guto de lado não
 * fica bom, vamos deixar igual o do Vitinho" — e removido do pipeline
 * (ver docs/ANGULO-LATERAL-K1.md). "perfil" já tinha sido removido do
 * contrato em 2026-12-09 por estar declarado mas sem implementação;
 * "side" volta a sair do contrato agora, COM a implementação removida
 * junto. A variedade de plano (K1) vem do enquadramento, não do rig.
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
  /**
   * Escala do gesto 0..~1,06 (lote vida, A6b): 0 = braços neutros, 1 =
   * gesto cheio. O PilotoV3 passa o envelope do corte (antecipação →
   * entrada com overshoot → continuação); sem ele vale 1 (gesto cheio
   * o corte inteiro, como antes). Rigs que não implementam ignoram.
   */
  gestureScale?: number;
  /** Frame local do corte e expressão anterior para stagger facial (Pesquisa #4). */
  cutLocalFrame?: number;
  prevExpression?: Expression;
}

export interface CharacterRigProps {
  view: CharacterView;
  expression: Expression;
  viseme: Viseme;
  pose: "walk" | "sit" | "stand" | "kneel";
  gesture?:
    | "none"
    | "aponta"
    | "aponta-esq"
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
    | "ouvinte"
    /** Plantar/cavar (teste "A semente plantada à noite"): ajoelhado, com
     * as mãos na terra. Só Guto e Mãe desenham por enquanto — os demais
     * rigs caem no neutro com aviso (mesmo padrão de "acolhe"). Tocar:
     * braço estendido até o objeto. Olhar-baixo: cabeça curvada para ler. */
    | "plantar"
    | "tocar"
    | "olhar-baixo";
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

// ---------------------------------------------------------------------------
// Item 6 — ferramenta de montar episódio (roteiro → manifesto)
// Decisões do Adeni (2026-12-10):
//  (a) entrada = MODELO/FORMULÁRIO guiado (não texto anotado solto): a IA
//      escreve a história, então o formulário FORÇA todos os detalhes por
//      linha (falante, cena, humor, elenco, expressão, estrela, prop) e os
//      campos da história (regra, emoção, objeto, moral).
//  (b) os LIMITES DOS CORTES ficam com o Antigravity: a ferramenta entrega
//      as linhas anotadas + um manifesto BASE (sem cortes) e NÃO divide os
//      cortes sozinha. O Antigravity decide onde cada corte começa/termina
//      (plano de cortes) depois de gerar o áudio real.
//  (c) roda no WINDOWS do Adeni (rhubarb.exe local): a validação aqui é
//      espelho do validador Python (packages/episode-builder/build_manifest.py,
//      só stdlib) — os dois precisam aceitar/recusar as mesmas coisas.
// ---------------------------------------------------------------------------

/** Cenários existentes (espelho de SCENE_IDS em src/scenes/index.tsx). */
export const EPISODE_SCENE_IDS = [
  "sala",
  "cozinha",
  "quarto",
  "rua",
  "escola",
  "praca",
  "banheiro",
  "quintal",
  "bairro",
  "cidade",
] as const;
export const EpisodeSceneSchema = z.enum(EPISODE_SCENE_IDS);

/** Personagens com rig registrado (espelho de CharacterId em src/rigs). */
export const EPISODE_CHARACTER_IDS = [
  "guto",
  "guto_adolescente",
  "guto_adulto",
  "irma",
  "mae",
  "pai",
  "vo_dalva",
  "vizinho",
  "colega",
] as const;
export const EpisodeCharacterSchema = z.enum(EPISODE_CHARACTER_IDS);

/** Humor de cena (luz/atmosfera do corte — não confundir com expressão). */
export const SceneMoodSchema = z.enum(["warm", "night", "tense", "noite"]);
// "noite" = noite FORTE (teste semente, 2026-12-10): o "night" legado só tinta
// a camada far a 0.24 e o quintal continua lendo como DIA — a narração diz
// "à noite" e a imagem contradiz (A4). "noite" renderiza um véu azul de quadro
// inteiro + estrelas + lua no PilotoV3, por cima do cenário e abaixo da legenda.
// O "night" do piloto NÃO muda (22 cortes do piloto o usam; nunca tocar o piloto).
export type SceneMood = z.infer<typeof SceneMoodSchema>;

/** Estado da estrela no peito do Guto (igual a propState do rig).
 * "normal" existe porque o piloto usa 1 vez (corte 44); os demais são os
 * 4 estados da estrela. */
export const StarStateSchema = z.enum(["acesa", "apagada", "tremendo", "gigante", "normal"]);
export type StarState = z.infer<typeof StarStateSchema>;

/**
 * Adereços diegéticos desenháveis. "caixa-correio" é a caixa que já existe
 * como mid prop do cenário bairro — o DiegeticProp não desenha nada para ela.
 * "carta" é o envelope (desenhado em PilotoV3.tsx).
 */
export const EpisodePropSchema = z.enum([
  "none",
  "close_estrela",
  "bolo",
  "bolo_queimado",
  "cobertor",
  "cartaz",
  "carta",
  /** Carta ABERTA (folha à mostra): prop de corte, para leitura — ex.:
   * a Vó Dalva lendo. O prop da linha continua "carta"; o corte pode
   * trocar o prop no meio da linha (regra documentada no item 6). */
  "carta-aberta",
  "caixa-correio",
  /** Props da história "A semente plantada à noite" (teste, 20s):
   * semente = pacotinho de sementes; bolinha = bolinha de gude;
   * regador = regador de planta; bola = a bola perdida.
   * erva = mudinha de erva com raiz (para plantar — gesto "plantar"). */
  "semente",
  "bolinha",
  "regador",
  "bola",
  "erva",
]);
export type EpisodeProp = z.infer<typeof EpisodePropSchema>;

/**
 * Tamanho máximo de cada prop, em px do palco (largura × altura do desenho
 * em DiegeticProp). REGRA DO TAMANHO (lote fix da demo): um prop SEGURADO
 * NA MÃO tem que caber na mão/antebraço do personagem — no máximo ~240 px
 * de largura e ~120 px de altura. Referência: o envelope "carta" é 120×78
 * (antes era 170×110 e cobria o tronco inteiro, parecendo um cartaz).
 * "cartaz" é a exceção: é de parede, não de mão (270×330). "close_estrela"
 * e "caixa-correio" não são desenhados pelo DiegeticProp (macro / cenário).
 */
export const PROP_SIZE_RULES = {
  carta: { w: 120, h: 78, handHeld: true },
  "carta-aberta": { w: 120, h: 96, handHeld: true },
  bolo: { w: 152, h: 74, handHeld: true },
  bolo_queimado: { w: 152, h: 74, handHeld: true },
  cobertor: { w: 240, h: 86, handHeld: true },
  cartaz: { w: 270, h: 330, handHeld: false },
  none: { w: 0, h: 0, handHeld: false },
  close_estrela: { w: 0, h: 0, handHeld: false },
  "caixa-correio": { w: 0, h: 0, handHeld: false },
  semente: { w: 110, h: 80, handHeld: true },
  bolinha: { w: 50, h: 50, handHeld: true },
  regador: { w: 150, h: 110, handHeld: true },
  bola: { w: 100, h: 100, handHeld: true },
  /** erva é plantada no chão (gesto "plantar"), não segurada: o tamanho
   * aqui é o da mudinha acima do monte de terra (o monte não conta). */
  erva: { w: 90, h: 110, handHeld: false },
} as const;
export type PropSizeRule = (typeof PROP_SIZE_RULES)[keyof typeof PROP_SIZE_RULES];

/** Largura/altura máximas de um prop de mão (px do palco). */
export const HAND_PROP_MAX_W = 240;
export const HAND_PROP_MAX_H = 120;

// ---------------------------------------------------------------------------
// Regra da legenda fora das pernas (generalização do lote fix da demo).
// Geometria real do CSS (Camera25D, camada mid 1.0x, origem no centro 540,960):
//   transform: translate(-panX, -panY) scale(zoom)
//   telaY(yPalco, zoom, panY) = 960 + (yPalco − 960) × zoom − panY
// PÉ_NO_PALCO = 1565: medido nos quadros da semente (C1 zoom 1,314 / panY 316
// → pés em y≈1446; C14 zoom 1,574 / panY 449 → pés em y≈1456–1460).
// A banda da legenda começa em y≈1488 (topo dos glifos medido nos 26 quadros
// da demo; a caixa vai até y≈1562).
// Um corte de corpo inteiro é SEGURO quando o pé fica acima de 1488 nos
// dois extremos do corte; um close é quando os pés saem do quadro
// (péNaTela > 1920) — aí a legenda cai na barriga, fora das pernas.
// Os personagens NUNCA sobem: a legenda sai das pernas pelo reenquadramento
// da câmera (panY/zoom), não levantando o elenco (levantar fez os pés
// saírem do chão no piloto).
// ---------------------------------------------------------------------------
/** Altura do palco (px) e centro vertical da câmera. */
export const STAGE_H = 1920;
export const CAMERA_CENTER_Y = 960;
/** Posição vertical real dos pés do personagem no palco (px, medido nos quadros). */
export const FEET_STAGE_Y = 1565;
/** Topo da banda da legenda (px na tela; glifos medidos na demo). */
export const CAPTION_GLYPH_TOP_Y = 1488;

/** Y na tela dos pés do personagem, para um zoom/panY dados (fórmula exata do CSS). */
export function feetScreenY(zoom: number, panY: number): number {
  return CAMERA_CENTER_Y + (FEET_STAGE_Y - CAMERA_CENTER_Y) * zoom - panY;
}

/** panY mínimo para a legenda não bater nas pernas, dado o zoom.
 *  Inversa exata de feetScreenY(zoom, panY) ≤ 1488:
 *  panY ≥ 960 + 605 × zoom − 1488. Ex.: zoom 1,35 → panY ≥ 289. */
export function minPanYForCaptionSafety(zoom: number): number {
  return (
    CAMERA_CENTER_Y +
    (FEET_STAGE_Y - CAMERA_CENTER_Y) * zoom -
    CAPTION_GLYPH_TOP_Y
  );
}

/** Um corte é close quando os pés saem do quadro nos dois extremos. */
export function isCloseCut(
  zoomStart: number,
  zoomEnd: number,
  panYStart?: number,
  panYEnd?: number,
): boolean {
  if (panYStart === undefined || panYEnd === undefined) return false;
  return (
    feetScreenY(zoomStart, panYStart) > STAGE_H &&
    feetScreenY(zoomEnd, panYEnd) > STAGE_H
  );
}

// ---------------------------------------------------------------------------
// Close de rosto (shot "rosto", K1 — o plano da emoção do Vitinho).
// Geometria do rosto no palco (px), medida nos rigs (caixa 560×860,
// bottom 260; viewBox "0 80 600 920"): centro do rosto, queixo e altura
// do rosto. Guto: cabeça em vbY 387, face -110..114 (escala 0,86) → palco
// 998..1179. Mãe: cabeça vbY 348, face ±116 (0,80) → 964..1137. Vizinho
// (SupportRig, heightScale 1,06): círculo r=100 (0,86) → 986..1156.
// Colega (heightScale 0,88): 1049..1190. Vó Dalva: cabeça vbY 350, face
// -118..120 (0,80) → 964..1141. Quem não está na tabela (irma, pai,
// gutos adultos) usa a âncora do Guto — aproximação documentada: o
// close pode ficar alguns px acima/abaixo do ideal nesses rigs.
// O close enquadra o rosto em 70–90% da altura do quadro (rosto de
// ~170 px no palco × zoom por personagem, ~7,5–8,3, para o rosto ocupar
// ~72% do quadro) e põe o queixo acima da legenda — alvo na tela ≈ 1380,
// com 40 px de folga para o headNod da expressão (o triste empurra o
// queixo ~58 px para baixo; sem a folga ele encostava na legenda, cujos
// glifos começam a 1488). A legenda fica ABAIXO do queixo, nunca sobre
// o rosto (no close antigo ela caía na barriga; num close de rosto não
// há barriga em quadro).
// ---------------------------------------------------------------------------
export interface FaceAnchor {
  /** Y do centro do rosto no palco (px). */
  centerY: number;
  /** Y do queixo no palco (px). */
  chinY: number;
  /** Altura do rosto no palco (px). */
  heightPx: number;
}
export const FACE_ANCHOR: Record<string, FaceAnchor> = {
  guto: { centerY: 1088, chinY: 1179, heightPx: 181 },
  mae: { centerY: 1050, chinY: 1137, heightPx: 173 },
  vizinho: { centerY: 1071, chinY: 1156, heightPx: 170 },
  colega: { centerY: 1120, chinY: 1190, heightPx: 141 },
  vo_dalva: { centerY: 1052, chinY: 1141, heightPx: 177 },
};
export function faceAnchorFor(characterId: string): FaceAnchor {
  return FACE_ANCHOR[characterId] ?? FACE_ANCHOR.guto;
}

/** Y na tela do queixo, para um zoom/panY dados.
 * Usa a conta verdadeira do CSS (Camera25D), a mesma de feetScreenY:
 *   transform = `translate(-pan) scale(zoom)` → tela = 960 + (y - 960) * zoom - panY. */
export function chinScreenY(zoom: number, panY: number, characterId: string): number {
  return CAMERA_CENTER_Y + (faceAnchorFor(characterId).chinY - CAMERA_CENTER_Y) * zoom - panY;
}

/** Fração da altura do quadro ocupada pelo rosto, dado o zoom. */
export function faceHeightFraction(zoom: number, characterId: string): number {
  return (faceAnchorFor(characterId).heightPx * zoom) / STAGE_H;
}

/** Checa o close de rosto: queixo acima da legenda nos dois extremos e
 * rosto ocupando 60–95% da altura do quadro. Devolve os problemas. */
export function checkFaceShotCaptionSafety(cut: {
  zoomStart: number;
  zoomEnd: number;
  panYStart?: number;
  panYEnd?: number;
  cast: readonly string[];
}): string[] {
  const issues: string[] = [];
  if (cut.cast.length !== 1) {
    issues.push("close de rosto pede 1 personagem em cena (é o rosto de um só)");
  }
  if (cut.panYStart === undefined || cut.panYEnd === undefined) {
    issues.push("close de rosto precisa de panY explícito (o queixo tem que ficar acima da legenda)");
    return issues;
  }
  const charId = cut.cast[0] ?? "guto";
  const chinStart = chinScreenY(cut.zoomStart, cut.panYStart, charId);
  const chinEnd = chinScreenY(cut.zoomEnd, cut.panYEnd, charId);
  const worst = Math.max(chinStart, chinEnd);
  if (worst >= CAPTION_GLYPH_TOP_Y) {
    issues.push(
      `close de rosto com a legenda sobre o rosto: queixo em y≈${Math.round(worst)} ` +
        `(glifos a partir de ${CAPTION_GLYPH_TOP_Y}) — subir o panY para baixar o queixo na tela; ` +
        `num close de rosto não há barriga em quadro, a legenda só cabe abaixo do queixo`,
    );
  }
  const frac = Math.min(
    faceHeightFraction(cut.zoomStart, charId),
    faceHeightFraction(cut.zoomEnd, charId),
  );
  if (frac < 0.6) {
    issues.push(
      `close de rosto com o rosto pequeno demais: ocupa ~${Math.round(frac * 100)}% da altura ` +
        `(o close pede 70–90% — o zoom é por personagem, ~7,5–8,3, para o rosto ocupar ~72% do quadro)`,
    );
  }
  if (frac > 0.95) {
    issues.push(
      `close de rosto com o rosto grande demais: ocupa ~${Math.round(frac * 100)}% da altura ` +
        `(acima de 95% o rosto sai do quadro — reduzir o zoom)`,
    );
  }
  return issues;
}

/** Checa a segurança da legenda de um corte. Devolve os problemas (vazio = ok).
 * Só vale quando o corte traz panY explícito: sem reenquadramento, a
 * legenda NÃO está verificada (o piloto, sem panY, fica fora desta regra —
 * o passo de câmera por corte do piloto continua pendente). */
export function checkCutCaptionSafety(cut: {
  zoomStart: number;
  zoomEnd: number;
  panYStart?: number;
  panYEnd?: number;
}): string[] {  const issues: string[] = [];
  if (cut.zoomStart < 1.0 || cut.zoomEnd < 1.0) {
    issues.push(
      "zoom abaixo de 1.0 é proibido — a camada far deixaria de cobrir o quadro",
    );
  }
  if (cut.panYStart === undefined || cut.panYEnd === undefined) {
    issues.push(
      "sem panY explícito: legenda não verificada neste corte (reenquadrar e medir por quadro)",
    );
    return issues;
  }
  if (isCloseCut(cut.zoomStart, cut.zoomEnd, cut.panYStart, cut.panYEnd)) {
    return issues; // close: pés fora do quadro, legenda na barriga — ok
  }
  const start = feetScreenY(cut.zoomStart, cut.panYStart);
  const end = feetScreenY(cut.zoomEnd, cut.panYEnd);
  if (start > CAPTION_GLYPH_TOP_Y || end > CAPTION_GLYPH_TOP_Y) {
    issues.push(
      `pernas dentro da banda da legenda: pés em y≈${Math.round(Math.max(start, end))} ` +
        `(limite ${CAPTION_GLYPH_TOP_Y}) — subir o panY (mínimo ${Math.round(
          minPanYForCaptionSafety(Math.max(cut.zoomStart, cut.zoomEnd)),
        )} no zoom ${Math.max(cut.zoomStart, cut.zoomEnd)}) ou reduzir o zoom; ` +
        `nunca levantar o personagem`,
    );
  }
  return issues;
}

/** Emoções que viram regra no formato Vitinho (destiladas no relatório da manhã). */
export const StoryEmotionSchema = z.enum([
  "vergonha",
  "luto",
  "medo",
  "saudade",
  "aparencia",
  "culpa",
  "amor-nao-dito",
]);
export type StoryEmotion = z.infer<typeof StoryEmotionSchema>;

/** SFX reais da biblioteca (packages/audio-pipeline/sfx/). */
export const SfxSoundSchema = z.enum(["chuva", "trovao", "porta", "estrela", "whoosh", "pa", "agua", "passaros", "pop"]);
export type SfxSound = z.infer<typeof SfxSoundSchema>;

/**
 * Tabela de SFX POR HISTÓRIA — começa sempre VAZIA. Cada história cria a
 * sua; NUNCA copiar a tabela do piloto. Uma história sem chuva não tem chuva.
 */
export const SfxTableSchema = z.object({
  events: z.array(
    z.object({
      lineId: z.number().int().positive(),
      sound: SfxSoundSchema,
      /** Segundo (na linha) em que o som entra; omitido = início da linha. */
      atSec: z.number().nonnegative().optional(),
    }),
  ),
  rainLines: z.array(z.number().int().positive()),
});
export type SfxTable = z.infer<typeof SfxTableSchema>;

/** Uma fala anotada do formulário — TODOS os campos são obrigatórios. */
export const StoryFormLineSchema = z.object({
  lineId: z.number().int().positive(),
  speaker: EpisodeCharacterSchema,
  text: z.string().min(1).max(200),
  sceneId: EpisodeSceneSchema,
  mood: SceneMoodSchema,
  /** Quem está em cena. O falante pode NÃO estar no elenco: é o caso do
   * narrador fora de cena (Guto narra, outro personagem aparece e ouve). */
  cast: z.array(EpisodeCharacterSchema).min(1),
  expression: ExpressionSchema,
  starState: StarStateSchema,
  prop: EpisodePropSchema,
  /** REGRA "tudo que é falado acontece" (Vitinho): a AÇÃO VISÍVEL na tela
   * nesta fala — o que o personagem FAZ, o que muda na tela, o que aparece.
   * Sem ação visível a fala não entra: narração sem ilustração não é o
   * formato. Ex.: "Guto aponta para a caixa de correio trancada". */
  acao: z.string().min(1).max(120),
  /** Ângulo da câmera nesta fala (opcional; padrão "frontal"). "3q" é o
   * 3/4 usado nos cortes de dois personagens. Os personagens são sempre
   * de frente (Vitinho); a variedade de plano vem do enquadramento
   * (close, porta-moldura, plano aberto, dia/noite) — não de girar o
   * personagem. O corte pode trocar o ângulo no meio da linha (como
   * troca o prop): é assim que o ritmo de corte (~1,5–2 s por plano)
   * ganha um plano novo sem trocar de cena. */
  view: CharacterViewSchema.optional(),
});
export type StoryFormLine = z.infer<typeof StoryFormLineSchema>;

const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

/**
 * O formulário guiado do item 6. A regra mágica tem no máximo 12 palavras
 * (formato Vitinho: "regra em uma frase"); a moral é uma frase só.
 * "voice" é PARÂMETRO (Voice Studio é o item 7): pode ficar vazio até lá.
 */
export const StoryFormSchema = z.object({
  episodeId: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "slug minúsculo com hífens, ex.: carta-esquecida"),
  title: z.string().min(1).max(80),
  story: z.object({
    rule: z
      .string()
      .min(1)
      .max(120)
      .refine((r) => countWords(r) <= 12, "a regra tem no máximo 12 palavras"),
    emotion: StoryEmotionSchema,
    /** Objeto físico visível que carrega a regra (ex.: carta, seta, balão).
     * REGRA ANTI-REPETIÇÃO (Adeni 2026-12-10): o objeto mágico tem que ser
     * DIFERENTE do de todas as histórias do registro (registry.json) — e a
     * estrela da camisa é IDENTIDADE do Guto, não objeto mágico: o piloto
     * e a demo já repetiram o clímax "a estrela acende/apaga", e a
     * validação (build_manifest.py) RECUSA a próxima história com clímax
     * de estrela. O objeto aqui é sempre outra coisa (carta, relógio,
     * porta, semente…). */
    object: z.string().min(1).max(60),
    moral: z.string().min(1).max(140),
    protagonist: EpisodeCharacterSchema,
    narrator: EpisodeCharacterSchema,
    /** PREMISSA (anti-template, Vitinho): a história em uma frase — o que
     * acontece, com quem, onde. A premissa + a regra têm que ser diferentes
     * de todas as histórias do registro (packages/episode-builder/registry.json).
     * Ex. da demo: "Guto encontra uma carta esquecida há anos na caixa de
     * correio do bairro e decide entregá-la à Vó Dalva." */
    premissa: z.string().min(1).max(140),
    /** VIRADA (Vitinho): a revelação que reenquadra tudo — ex.: "A carta era
     * esperada a vida inteira". Sem virada, a história é só a regra dita. */
    virada: z.string().min(1).max(140),
    /** PERGUNTA FINAL (Vitinho/rede): a pergunta direta ao espectador no
     * fechamento, que ativa os comentários — ex.: "E você, tem alguma carta
     * esquecida para entregar?" */
    perguntaFinal: z.string().min(1).max(120),
    /** SAÍDA PLANTADA (Vitinho): solução da virada mostrada/falada no 1º terço. */
    saidaPlantada: z.string().min(1).max(140).optional(),
    /** CUSTO VISÍVEL (Vitinho): consequência dupla em imagem (objeto + rosto). */
    custoVisivel: z
      .object({
        objeto: z.string().min(1).max(100),
        rosto: z.string().min(1).max(100),
      })
      .optional(),
  }),
  voice: z.string().max(120),
  lines: z.array(StoryFormLineSchema).min(1).max(60),
  sfx: SfxTableSchema,
});
export type StoryForm = z.infer<typeof StoryFormSchema>;

/** Gestos que um corte pode pedir (sobrescreve o gesto derivado de
 * falante/ouvinte em PilotoV3.tsx). Nem todo rig desenha todos os gestos:
 * o que não tem desenho cai no neutro com aviso (GutoRig) ou no padrão
 * (rigMotion). "maos-peito" foi desenhado no rigMotion para a demo. */
export const CutGestureSchema = z.enum([
  "none",
  "aponta",
  /** Apontar para a esquerda da tela (o objeto está à esquerda do
   * personagem). O "aponta" comum aponta para a direita — usar o gesto
   * errado faz o personagem apontar para o lado oposto do objeto
   * (Vizinho e o vaso, teste "A semente plantada à noite", 2026-12-10). */
  "aponta-esq",
  "abre",
  "segura",
  "maos-rosto",
  "ombros-caidos",
  "comemora",
  "corre",
  "recolhido",
  "maos-peito",
  "mao-estrela",
  "acolhe",
  "ouvinte",
  /** Plantar/cavar: mãos na terra, com a pose "kneel" (ajoelhado).
   * Tocar: braço estendido até o objeto. Olhar-baixo: cabeça curvada
   * para ler. Só Guto e Mãe desenham o ajoelhar por enquanto
   * (ver CharacterRigProps); os gestos de braço/cabeça valem para os
   * rigs que usam rigMotion (Vó, Irma, Pai, Support, Gutos adultos). */
  "plantar",
  "tocar",
  "olhar-baixo",
]);
export type CutGesture = z.infer<typeof CutGestureSchema>;

/** Dispositivo de enquadramento do corte (K1, Pesquisa #10). */
export const CutFramingSchema = z.enum(["padrao", "porta-moldura", "empilhado"]);
export type CutFraming = z.infer<typeof CutFramingSchema>;

/** Efeitos visuais de tela (Effects.tsx) acionáveis por corte (M7). */
export const CutEffectSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("glow"),
    x: z.number().optional(),
    y: z.number().optional(),
    radius: z.number().positive().optional(),
    color: z.string().optional(),
    opacity: z.number().min(0).max(1).optional(),
  }),
  z.object({
    type: z.literal("halo"),
    x: z.number().optional(),
    y: z.number().optional(),
    rx: z.number().positive().optional(),
    ry: z.number().positive().optional(),
    color: z.string().optional(),
    strokeWidth: z.number().positive().optional(),
    opacity: z.number().min(0).max(1).optional(),
    bob: z.boolean().optional(),
  }),
  z.object({
    type: z.literal("hud"),
    hearts: z.number().min(0),
    maxHearts: z.number().int().positive().optional(),
    score: z.number(),
    x: z.number().optional(),
    y: z.number().optional(),
  }),
  z.object({
    type: z.literal("floatText"),
    text: z.string().min(1),
    x: z.number().optional(),
    y: z.number().optional(),
    color: z.string().optional(),
    fontSize: z.number().positive().optional(),
  }),
]);
export type CutEffect = z.infer<typeof CutEffectSchema>;

/**
 * Um corte do manifesto final. É o MESMO formato do piloto (PilotoCut):
 * o manifesto final de qualquer episódio tem que passar por aqui — antes
 * do item 6, o schema só validava o áudio e os cortes não eram validados.
 */
export const EpisodeCutSchema = z.object({
  cutIndex: z.number().int().positive(),
  lineId: z.number().int().positive(),
  speaker: EpisodeCharacterSchema,
  start: z.number().nonnegative(),
  end: z.number().positive(),
  durationSec: z.number().positive(),
  sceneId: EpisodeSceneSchema,
  mood: SceneMoodSchema,
  cast: z.array(EpisodeCharacterSchema).min(1),
  expression: ExpressionSchema,
  starState: StarStateSchema,
  prop: EpisodePropSchema,
  zoomStart: z.number().positive(),
  zoomEnd: z.number().positive(),
  /** Enquadramento por corte (opcional; correção da demo "A carta esquecida"):
   * panX/panY deslocam o foco da câmera em px do palco (mesma unidade do
   * Camera25D). Sem eles vale o drift padrão (panX -18→18, panY 8→-10).
   * Regra: em plano de corpo inteiro, panY tem que subir o personagem até
   * os pés ficarem acima da faixa da legenda (glifos em y≈1505–1547); zoom
   * abaixo de 1.0 NÃO pode ser usado — a camada far deixaria de cobrir o
   * quadro. Em close, panY pequeno/negativo mantém a legenda na barriga,
   * fora das pernas. O piloto não usa estes campos e não muda. */
  panXStart: z.number().optional(),
  panXEnd: z.number().optional(),
  panYStart: z.number().optional(),
  panYEnd: z.number().optional(),
  /** Pose do personagem no corte (opcional; padrão "stand"). "walk" usa o
   * ciclo de caminhada do rig, sem mexer no rig. Num cenário com extensões
   * o fundo rola atrás dele (WalkStrip, centrado); sem extensões ele
   * atravessa o quadro da esquerda para a direita com a câmera
   * acompanhando (travessia linear, sempre inteiro em quadro).
   * "kneel" (teste "A semente plantada à noite"): ajoelhado — um joelho
   * no chão, o outro pé plantado, corpo abaixado; combinado com o gesto
   * "plantar" (mãos na terra). Os pés/joelho continuam no chão (a regra
   * da legenda usa o mesmo PÉ_NO_PALCO: ajoelhado, o joelho no chão está
   * na mesma linha dos pés). */
  pose: z.enum(["stand", "walk", "sit", "kneel"]).optional(),
  /**
   * Posição horizontal do personagem no palco, em px (opcional; padrão
   * 260 num corte de um personagem, 110/450 com dois). Serve para abrir
   * espaço na composição: no plano de abertura da praça ("O relógio
   * parado") o Guto fica em 150, à esquerda, com o chafariz no meio e
   * a torre à direita — em vez dos três empilhados no centro. Nunca
   * tira os pés do chão: só desloca em x.
   */
  stageLeft: z.number().min(-300).max(820).optional(),
  /** Gesto do personagem em cena (opcional; sem ele vale o derivado:
   * quem fala usa "abre", quem ouve narração usa "ouvinte"). */
  gesture: CutGestureSchema.optional(),
  /** Gesto por personagem em cena (opcional; sobrescreve `gesture` para
   * o personagem especificado — útil em planos de dois/três). */
  gestures: z.partialRecord(EpisodeCharacterSchema, CutGestureSchema).optional(),
  /** Efeito visual de tela (Effects.tsx) opcional neste corte. */
  effect: CutEffectSchema.optional(),
  /** Dispositivo de enquadramento de cenário K1 ("porta-moldura" / "empilhado"). */
  framing: CutFramingSchema.optional(),
  /** Marca este corte como continuação explícita do plano anterior (M1):
   * documenta take contínuo e silencia o aviso de tremida no finalize. */
  takeContinua: z.boolean().optional(),
  /** Ângulo da câmera neste corte (opcional; padrão "frontal"). "3q" é
   * o 3/4 usado nos cortes de dois personagens. Um plano novo do mesmo
   * lugar, com a mesma câmera (zoom/pan), é o que o ritmo de corte pede
   * sem trocar de cena — a variedade vem do enquadramento (close,
   * porta-moldura, plano aberto, dia/noite), nunca de girar o
   * personagem de lado. */
  view: CharacterViewSchema.optional(),
  /** Animação do prop durante o corte (opcional; padrão "none"). "emerge":
   * o prop nasce pequeno junto ao cenário e viaja até a mão — ex.: a
   * carta saindo da caixa de correio. */
  propAnim: z.enum(["none", "emerge"]).optional(),
  /**
   * Relógio da história (torre da praça / parede da sala, desenhados em
   * código em `renderMidProp`): false = parado às 3h; true = os ponteiros
   * voltam a andar a partir das 3h. Opcional; sem ele vale parado. Só faz
   * sentido nos cenários que têm relógio em código (praça, sala); nos
   * demais é ignorado. Ex.: "O relógio parado" liga o relógio no corte
   * em que o Guto diz "obrigado" (no áudio real, o corte começa no
   * WordBoundary dessa palavra).
   */
  clockRunning: z.boolean().optional(),
  /**
   * Plano do corte (opcional; padrão "normal"). "rosto" = CLOSE DE ROSTO
   * de verdade (K1, o plano da emoção do Vitinho): o rosto enche 70–90%
   * da altura do quadro, de frente, com a legenda abaixo do queixo. O
   * PilotoV3 calcula o zoom/panY a partir da geometria do rosto
   * (FACE_ANCHOR) — o zoom/panY do manifesto só precisam passar na
   * validação grossa (zoom ≥ 5, queixo acima da legenda, 1 personagem).
   * O close antigo (zoom 1,55) era um plano médio de corpo inteiro, não
   * um close: sem "rosto", não há close de rosto no sistema. Corte de
   * rosto usa prop "none" (um prop na mão ficaria gigante/fora do quadro).
   */
  shot: z.enum(["normal", "rosto"]).optional(),
  /**
   * Multidão de fundo (opcional; padrão false): 4 figurantes pequenos,
   * de estilo chapado, parados no fundo do plano médio, atrás do elenco
   * (o dispositivo "multidão" do Vitinho — a rua inteira olhando para o
   * mesmo lugar). Só faz sentido em cena de rua (rua/bairro/cidade/
   * praça): são silhuetas de fundo, sem rosto/gesto — não interagem com
   * o elenco nem seguram props. Não vale em close de rosto nem em corte
   * de caminhada (o WalkStrip não os desenha).
   */
  crowd: z.boolean().optional(),
  rain: z.boolean(),
}).superRefine((cut, ctx) => {
  // Regra da legenda fora das pernas (lote fix da demo, generalizada):
  // zoom < 1.0 recusa sempre; com panY explícito, os pés não podem cair
  // dentro da banda da legenda (em "rosto", vale checkFaceShotCaptionSafety).
  // Sem panY, é só aviso (o piloto, sem reenquadramento por corte, fica
  // fora desta regra — passo pendente).
  if (cut.shot !== "rosto") {
    for (const issue of checkCutCaptionSafety(cut)) {
      if (issue.startsWith("sem panY")) {
        continue; // aviso, não recusa — ver build_manifest.py (finalize avisa)
      }
      ctx.addIssue({ code: "custom", message: issue });
    }
  }
  // Close de rosto: é outro plano, com outra regra de legenda — o queixo
  // tem que ficar acima dos glifos (não há barriga em quadro), o rosto
  // tem que encher o quadro (zoom ≥ 5) e só há um rosto em cena.
  if (cut.shot === "rosto") {
    if (cut.zoomStart < 5 || cut.zoomEnd < 5) {
      ctx.addIssue({
        code: "custom",
        message:
          "close de rosto pede zoom ≥ 5 — o zoom 1,55 do close antigo é um plano médio de corpo inteiro, não um close (o rosto tem que ocupar 70–90% do quadro)",
      });
    }
    for (const issue of checkFaceShotCaptionSafety(cut)) {
      ctx.addIssue({ code: "custom", message: issue });
    }
  }
  // B6: só Guto, Irma e Mãe possuem desenho dedicado de sentar frontal.
  if (cut.pose === "sit") {
    for (const charId of cut.cast) {
      if (charId !== "guto" && charId !== "irma" && charId !== "mae") {
        ctx.addIssue({
          code: "custom",
          message: `pose "sit" não suportada em "${charId}" (só guto/irma/mae têm sentar frontal)`,
        });
      }
    }
  }
});
export type EpisodeCut = z.infer<typeof EpisodeCutSchema>;

/** Lista validada de cortes (ex.: usada por PilotoV3 no Root.tsx). */
export const PilotoCutsSchema = z.array(EpisodeCutSchema).min(1);

/** Linha anotada + duração estimada (palavras ÷ 2,5/s, ritmo do piloto). */
export const BaseManifestLineSchema = StoryFormLineSchema.extend({
  estimatedDurationSec: z.number().positive(),
  wordCount: z.number().int().positive(),
  /** Janela estimada da fala (palavras ÷ 2,5/s + pausa) — só para o
   * Antigravity escrever o plano de cortes; o tempo real vem do áudio. */
  estimatedStartSec: z.number().nonnegative(),
  estimatedEndSec: z.number().positive(),
});
export type BaseManifestLine = z.infer<typeof BaseManifestLineSchema>;

/**
 * Manifesto BASE (saída da ferramenta, ANTES do áudio e dos cortes).
 * cuts é sempre [] aqui: os cortes são o passo do Antigravity.
 */
export const BaseManifestSchema = z.object({
  episodeId: z.string(),
  title: z.string(),
  story: StoryFormSchema.shape.story,
  voice: z.string(),
  lines: z.array(BaseManifestLineSchema).min(1),
  cuts: z.array(EpisodeCutSchema).length(0),
  sfx: SfxTableSchema,
  status: z.literal("base — cortes pendentes (Antigravity)"),
  stats: z.object({
    lines: z.number().int().positive(),
    words: z.number().int().positive(),
    estimatedDurationSec: z.number().positive(),
  }),
});
export type BaseManifest = z.infer<typeof BaseManifestSchema>;

/** Manifesto FINAL de um episódio: áudio real + cortes decididos. */
export const EpisodeManifestSchema = z.object({
  episodeId: z.string(),
  title: z.string(),
  audio: AudioManifestSchema,
  cuts: z.array(EpisodeCutSchema).min(1),
  sfx: SfxTableSchema,
  stats: z.object({
    lines: z.number().int().positive(),
    cuts: z.number().int().positive(),
    avgCutSec: z.number().positive(),
    durationSec: z.number().positive(),
  }),
});
export type EpisodeManifest = z.infer<typeof EpisodeManifestSchema>;
