import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CHARACTER_RIGS } from "../rigs";
import { INK } from "../rigs/shared";

type GutoGesture = "segura" | "corre" | "maos-peito" | "ouvinte";

/**
 * GestureShowcase — vitrine dos gestos do Guto.
 *
 * Grade 2x2 com o Guto em cada um dos gestos novos: segura, corre,
 * maos-peito e ouvinte. Serve para verificar visualmente se os braços e a
 * postura de cada gesto leem corretamente.
 * Não é usado pelo piloto; é uma composição de demonstração/QA.
 */
const GESTURES: { gesture: GutoGesture; label: string }[] = [
  { gesture: "segura", label: "SEGURA" },
  { gesture: "corre", label: "CORRE" },
  { gesture: "maos-peito", label: "MÃOS NO PEITO" },
  { gesture: "ouvinte", label: "OUVINTE" },
];

export const GestureShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const Guto = CHARACTER_RIGS.guto;

  return (
    <AbsoluteFill style={{ backgroundColor: "#EFE3D2" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          width: "100%",
          height: "100%",
          gap: 12,
          padding: 12,
        }}
      >
        {GESTURES.map(({ gesture, label }) => (
          <div
            key={gesture}
            style={{
              position: "relative",
              backgroundColor: "#2A7B88",
              border: `5px solid ${INK}`,
              borderRadius: 22,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: 0,
                transform: "translateX(-50%)",
                width: 300,
                height: 460,
              }}
            >
              <Guto
                view="frontal"
                expression="neutro"
                viseme="X"
                pose="stand"
                gesture={gesture}
                lookAt={{ x: 0, y: 0 }}
                blink={false}
                frame={frame}
              />
            </div>
            <div
              style={{
                position: "absolute",
                top: 12,
                left: 12,
                backgroundColor: "#FFFDF8",
                color: INK,
                border: `3px solid ${INK}`,
                borderRadius: 999,
                padding: "4px 16px",
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              {label}
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
