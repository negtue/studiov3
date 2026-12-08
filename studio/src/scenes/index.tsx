import React from "react";
import { Img, staticFile } from "remotion";
import { INK } from "../rigs/shared";

export type SceneId =
  | "sala"
  | "cozinha"
  | "quarto"
  | "rua"
  | "escola"
  | "praca";

export const SCENE_IDS: SceneId[] = [
  "sala",
  "cozinha",
  "quarto",
  "rua",
  "escola",
  "praca",
];

export const SCENE_LABELS: Record<SceneId, string> = {
  sala: "Sala",
  cozinha: "Cozinha",
  quarto: "Quarto",
  rua: "Rua",
  escola: "Escola",
  praca: "Praça",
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
 * Builds the 3-layer S2 stack for any of the 6 channel scenes.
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

function renderMidProp(sceneId: SceneId, frame: number): React.ReactNode {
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
          <ellipse cx="220" cy="1540" rx="120" ry="20" fill="#4D794D" opacity="0.24" />
        </svg>
      );
  }
}

function renderFgFraming(sceneId: SceneId): React.ReactNode {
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
      {(sceneId === "rua" || sceneId === "praca") && (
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
