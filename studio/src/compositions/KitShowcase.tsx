import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  CHARACTER_LABELS,
  CHARACTER_RIGS,
  type CharacterId,
} from "../rigs";
import { INK } from "../rigs/shared";
import {
  SCENE_IDS,
  SCENE_LABELS,
  buildSceneLayers,
} from "../scenes";

const CAST_TOP: CharacterId[] = [
  "guto",
  "irma",
  "guto_adolescente",
  "guto_adulto",
];
const CAST_BOTTOM: CharacterId[] = ["mae", "pai", "vo_dalva"];

/**
 * KitShowcase:
 * - Frame 0..29: Full 7-character R1 lineup with clear height hierarchy & labels.
 * - Frame 30..59: Scenes contact sheet showing all scenes + Guto standing in midLayer.
 *   Cell height adapts to the scene count so the grid never overflows the frame.
 */
export const KitShowcase: React.FC = () => {
  const frame = useCurrentFrame();

  if (frame < 30) {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: "#EFE3D2",
          fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
          padding: "56px 36px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              display: "inline-block",
              backgroundColor: "#2A7B88",
              color: "#FFFDF8",
              padding: "10px 26px",
              borderRadius: 999,
              fontSize: 28,
              fontWeight: 800,
              border: `4px solid ${INK}`,
              marginBottom: 14,
            }}
          >
            STUDIO V4 · KIT ELENCO R1 (7/7)
          </div>
          <div style={{ fontSize: 24, color: INK, fontWeight: 600 }}>
            Proporção relativa: Crianças (~2.6 cab.) · Adolesc. (~3.1 cab.) · Adultos (~3.5 cab.)
          </div>
        </div>

        {/* Top Row: 4 characters */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-around",
            alignItems: "flex-end",
            gap: 12,
          }}
        >
          {CAST_TOP.map((id) => {
            const Rig = CHARACTER_RIGS[id];
            return (
              <div
                key={id}
                style={{
                  width: 242,
                  backgroundColor: "#FFFDF8",
                  border: `4px solid ${INK}`,
                  borderRadius: 24,
                  padding: "12px 8px 16px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <div style={{ width: 220, height: 338 }}>
                  <Rig
                    view="frontal"
                    expression="feliz"
                    viseme="X"
                    pose="stand"
                    gesture="none"
                    lookAt={{ x: 0, y: 0 }}
                    blink={false}
                    frame={frame}
                  />
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 22,
                    fontWeight: 800,
                    color: INK,
                    textAlign: "center",
                  }}
                >
                  {CHARACTER_LABELS[id]}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Row: 3 characters */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-evenly",
            alignItems: "flex-end",
            gap: 20,
            marginBottom: 24,
          }}
        >
          {CAST_BOTTOM.map((id) => {
            const Rig = CHARACTER_RIGS[id];
            return (
              <div
                key={id}
                style={{
                  width: 295,
                  backgroundColor: "#FFFDF8",
                  border: `4px solid ${INK}`,
                  borderRadius: 24,
                  padding: "12px 10px 18px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <div style={{ width: 260, height: 400 }}>
                  <Rig
                    view="frontal"
                    expression="feliz"
                    viseme="X"
                    pose="stand"
                    gesture="none"
                    lookAt={{ x: 0, y: 0 }}
                    blink={false}
                    frame={frame}
                  />
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 24,
                    fontWeight: 800,
                    color: INK,
                    textAlign: "center",
                  }}
                >
                  {CHARACTER_LABELS[id]}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  // Frame 30..59: Scenes grid (2 columns; cell height adapts to scene count)
  const Guto = CHARACTER_RIGS.guto;
  const cellH = SCENE_IDS.length <= 6 ? 550 : 328;
  const cellW = Math.round((cellH * 9) / 16);
  const cellScale = cellW / 1080;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EFE3D2",
        fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
        padding: "48px 40px",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            display: "inline-block",
            backgroundColor: "#2A7B88",
            color: "#FFFDF8",
            padding: "10px 26px",
            borderRadius: 999,
            fontSize: 28,
            fontWeight: 800,
            border: `4px solid ${INK}`,
          }}
        >
          STUDIO V4 · KIT CENÁRIOS S2 ({SCENE_IDS.length}/{SCENE_IDS.length})
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 24,
          flex: 1,
        }}
      >
        {SCENE_IDS.map((sceneId) => {
          const layers = buildSceneLayers(
            sceneId,
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: 240,
                transform: "translateX(-50%)",
                width: 440,
                height: 675,
              }}
            >
              <Guto
                view="3q"
                expression="feliz"
                viseme="X"
                pose="stand"
                gesture="none"
                lookAt={{ x: 0, y: 0 }}
                blink={false}
                frame={frame}
              />
            </div>,
            {
              frame,
              mood: sceneId === "quarto" ? "night" : "warm",
            },
          );

          return (
            <div
              key={sceneId}
              style={{
                position: "relative",
                borderRadius: 22,
                overflow: "hidden",
                border: `5px solid ${INK}`,
                backgroundColor: "#221E1A",
                height: cellH,
                display: "flex",
                justifyContent: "center",
                alignItems: "flex-start",
              }}
            >
              {/* Full 9:16 1080x1920 S2 viewport scaled cleanly without cropping */}
              <div style={{ width: cellW, height: cellH, position: "relative" }}>
                <div
                  style={{
                    width: 1080,
                    height: 1920,
                    transform: `scale(${cellScale})`,
                    transformOrigin: "top left",
                    position: "relative",
                  }}
                >
                  <div style={{ position: "absolute", inset: 0 }}>
                    {layers.farLayer}
                  </div>
                  <div style={{ position: "absolute", inset: 0 }}>
                    {layers.midLayer}
                  </div>
                  <div style={{ position: "absolute", inset: 0 }}>
                    {layers.fgLayer}
                  </div>
                </div>
              </div>
              <div
                style={{
                  position: "absolute",
                  top: 14,
                  left: 14,
                  backgroundColor: "#FFFDF8",
                  color: INK,
                  padding: "6px 16px",
                  borderRadius: 999,
                  fontSize: 22,
                  fontWeight: 800,
                  border: `3px solid ${INK}`,
                }}
              >
                {SCENE_LABELS[sceneId]}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
