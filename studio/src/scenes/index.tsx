import React from "react";
import { Img, staticFile } from "remotion";
import { INK } from "../rigs/shared";

export type SceneId =
  | "sala"
  | "cozinha"
  | "quarto"
  | "rua"
  | "escola"
  | "praca"
  | "banheiro"
  | "quintal"
  | "bairro"
  | "cidade";

export const SCENE_IDS: SceneId[] = [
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
];

export const SCENE_LABELS: Record<SceneId, string> = {
  sala: "Sala",
  cozinha: "Cozinha",
  quarto: "Quarto",
  rua: "Rua",
  escola: "Escola",
  praca: "Praça",
  banheiro: "Banheiro",
  quintal: "Quintal",
  bairro: "Bairro",
  cidade: "Cidade",
};

/**
 * Cenários que aceitam caminhada (fundo que rola enquanto o personagem anda).
 * Só os externos com rua/calçada fazem sentido: a cidade e o bairro.
 */
export type WalkableSceneId = "cidade" | "bairro";

export interface SceneExtension {
  /** Id do trecho (nome do arquivo far.png dentro de scenes/<cena>/ext/). */
  id: string;
  /** Caminho do far.png relativo a public/ (para staticFile). */
  farPng: string;
}

/**
 * Extensões de cenário — trechos de fundo que se alinham lado a lado para
 * formar uma rua mais longa. A primeira entrada de cada lista é SEMPRE o
 * far.png base do cenário; as demais são as extensões, na ordem da caminhada.
 *
 * NÃO são SceneIds novos: são pedaços da cidade/bairro, não cenários
 * independentes. Para criar uma extensão nova, desenhe o far.png seguindo
 * as regras de alinhamento em docs/EXTENSOES-CENARIOS.md e acrescente uma
 * linha aqui.
 */
export const SCENE_EXTENSIONS: Record<WalkableSceneId, SceneExtension[]> = {
  cidade: [
    { id: "cidade", farPng: "scenes/cidade/far.png" },
    { id: "cidade-b", farPng: "scenes/cidade/ext/cidade-b.png" },
    { id: "cidade-c", farPng: "scenes/cidade/ext/cidade-c.png" },
  ],
  bairro: [
    { id: "bairro", farPng: "scenes/bairro/far.png" },
    { id: "bairro-b", farPng: "scenes/bairro/ext/bairro-b.png" },
    { id: "bairro-c", farPng: "scenes/bairro/ext/bairro-c.png" },
  ],
};

export interface SceneLayerOptions {
  /** Frame counter for subtle ambient props in mid/fg layers. */
  frame?: number;
  /** Optional evening tint (e.g. "warm" or "night"). */
  mood?: "warm" | "night" | "tense";
}

export interface SceneLayers {
  /** Far background PNG layer (0.7x parallax). */
  farLayer: React.ReactNode;
  /** Midground ground + character slot + scene furniture (1.0x). */
  midLayer: React.ReactNode;
  /** Foreground framing silhouettes/vignette (1.15x, never obscures faces). */
  fgLayer: React.ReactNode;
}

/**
 * Builds the 3-layer S2 stack for any of the 10 channel scenes.
 * Keeps `far.png` decoupled in `public/scenes/<id>/far.png` so illustrations
 * can be upgraded seamlessly without altering composition timing.
 */
export function buildSceneLayers(
  sceneId: SceneId,
  charsNode: React.ReactNode,
  opts: SceneLayerOptions = {},
): SceneLayers {
  const { frame = 0, mood = "warm" } = opts;

  const farLayer = (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <Img
        src={staticFile(`scenes/${sceneId}/far.png`)}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      {mood === "night" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(25, 22, 58, 0.24)",
            pointerEvents: "none",
          }}
        />
      )}
      {mood === "tense" && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(32, 39, 54, 0.18)",
            pointerEvents: "none",
          }}
        />
      )}
    </div>
  );

  const midProp = renderMidProp(sceneId, frame);
  const midLayer = (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {midProp}
      {charsNode}
    </div>
  );

  const fgLayer = renderFgFraming(sceneId);

  return { farLayer, midLayer, fgLayer };
}

export function renderMidProp(sceneId: SceneId, frame: number): React.ReactNode {
  switch (sceneId) {
    case "sala":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <ellipse
            cx="540"
            cy="1540"
            rx="380"
            ry="66"
            fill="#C79F71"
            opacity="0.32"
          />
        </svg>
      );
    case "cozinha":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Stool / bench edge low in mid layer */}
          <rect
            x="92"
            y="1485"
            width="136"
            height="22"
            rx="8"
            fill="#B5895A"
            stroke={INK}
            strokeWidth={5}
          />
          <line x1="118" y1="1507" x2="110" y2="1592" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <line x1="202" y1="1507" x2="210" y2="1592" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </svg>
      );
    case "quarto": {
      const glow = 0.22 + Math.sin(frame * 0.08) * 0.04;
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Bedside lamp glow on desk */}
          <circle cx="886" cy="1280" r="95" fill="#F4C95D" opacity={glow} />
          <path
            d="M 852 1280 L 920 1280 L 906 1236 L 866 1236 Z"
            fill="#F4C95D"
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <rect x="881" y="1280" width="10" height="58" fill="#5C4033" stroke={INK} strokeWidth={4} />
        </svg>
      );
    }
    case "rua":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Curb shadow stripe */}
          <rect x="0" y="1494" width="1080" height="12" fill="#2A2622" opacity="0.22" />
        </svg>
      );
    case "escola":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Student desk front edge */}
          <rect
            x="64"
            y="1480"
            width="210"
            height="24"
            rx="6"
            fill="#C9A276"
            stroke={INK}
            strokeWidth={5}
          />
          <rect x="108" y="1456" width="84" height="24" rx="4" fill="#2A7B88" stroke={INK} strokeWidth={4} />
        </svg>
      );
    case "praca":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Soft ground shadow under the central fountain */}
          <ellipse cx="540" cy="1530" rx="380" ry="26" fill="#2A2622" opacity="0.16" />
        </svg>
      );
    case "banheiro":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Step stool (kids reach the sink) low in mid layer */}
          <rect
            x="64"
            y="1485"
            width="136"
            height="22"
            rx="8"
            fill="#B5895A"
            stroke={INK}
            strokeWidth={5}
          />
          <line x1="90" y1="1507" x2="82" y2="1592" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <line x1="174" y1="1507" x2="182" y2="1592" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </svg>
      );
    case "quintal":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Terracotta pot with a small plant, left edge */}
          <path
            d="M 66 1470 L 154 1470 L 144 1560 L 76 1560 Z"
            fill="#B84B39"
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <circle cx="110" cy="1442" r="34" fill="#5B8C5A" stroke={INK} strokeWidth={5} />
          <circle cx="84" cy="1458" r="22" fill="#6D9E69" stroke={INK} strokeWidth={4} />
          <circle cx="138" cy="1458" r="22" fill="#4A7A4A" stroke={INK} strokeWidth={4} />
        </svg>
      );
    case "bairro":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Mailbox on a post, at the sidewalk edge by the front yards
              (not in the middle of the walkway) */}
          <rect x="972" y="1280" width="10" height="140" fill="#5C4033" stroke={INK} strokeWidth={4} />
          <rect x="928" y="1228" width="96" height="56" rx="10" fill="#B84B39" stroke={INK} strokeWidth={5} />
          <line x1="928" y1="1256" x2="1024" y2="1256" stroke={INK} strokeWidth={4} />
        </svg>
      );
    case "cidade":
      return (
        <svg
          viewBox="0 0 1080 1920"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* Fire hydrant on the sidewalk (curb), not in the road */}
          <rect x="950" y="1232" width="56" height="120" rx="12" fill="#B84B39" stroke={INK} strokeWidth={5} />
          <circle cx="978" cy="1220" r="18" fill="#B84B39" stroke={INK} strokeWidth={5} />
          <circle cx="950" cy="1282" r="12" fill="#B84B39" stroke={INK} strokeWidth={4} />
          <circle cx="1006" cy="1282" r="12" fill="#B84B39" stroke={INK} strokeWidth={4} />
          <rect x="942" y="1352" width="72" height="16" rx="6" fill="#B84B39" stroke={INK} strokeWidth={4} />
        </svg>
      );
  }
}

export function renderFgFraming(sceneId: SceneId): React.ReactNode {
  const leafFill = sceneId === "quarto" ? "#262348" : "#2D4F38";
  const edgeTint =
    sceneId === "quarto"
      ? "rgba(20, 15, 36, 0.28)"
      : "rgba(20, 15, 12, 0.12)";

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {/* Subtle lower corner framing (never obscures character faces) */}
      {(sceneId === "rua" ||
        sceneId === "praca" ||
        sceneId === "quintal" ||
        sceneId === "bairro" ||
        sceneId === "cidade") && (
        <g opacity="0.88">
          <ellipse cx="42" cy="1860" rx="110" ry="78" fill={leafFill} stroke={INK} strokeWidth={6} />
          <ellipse cx="1042" cy="1870" rx="110" ry="74" fill={leafFill} stroke={INK} strokeWidth={6} />
        </g>
      )}
      <rect
        x="0"
        y="1760"
        width="1080"
        height="160"
        fill={edgeTint}
        opacity="0.55"
      />
    </svg>
  );
}
