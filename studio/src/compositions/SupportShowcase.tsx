import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CHARACTER_RIGS } from "../rigs";
import { buildSceneLayers } from "../scenes";

/**
 * SupportShowcase — vitrine do modelo de coadjuvante (SupportRig).
 *
 * 60 frames, rua (warm): Vizinho (adulto, boné) parado à esquerda e Colega
 * (criança, cabelo longo) andando à direita, ambos com a boca aberta
 * (visema "A") para mostrar o lip-sync do modelo.
 *
 * Serve para verificar visualmente o template de coadjuvante e como dois
 * personagens novos ficam lado a lado com a mesma escala dos rigs principais.
 * Não é usado pelo piloto; é uma composição de demonstração/QA.
 */
export const SupportShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const Vizinho = CHARACTER_RIGS.vizinho;
  const Colega = CHARACTER_RIGS.colega;

  const layers = buildSceneLayers(
    "rua",
    <>
      <div
        style={{
          position: "absolute",
          left: 90,
          bottom: 260,
          width: 520,
          height: 800,
        }}
      >
        <Vizinho
          view="frontal"
          expression="neutro"
          viseme="A"
          pose="stand"
          gesture="none"
          lookAt={{ x: 0, y: 0 }}
          blink={false}
          frame={frame}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 560,
          bottom: 260,
          width: 460,
          height: 708,
        }}
      >
        <Colega
          view="frontal"
          expression="feliz"
          viseme="A"
          pose="walk"
          gesture="none"
          lookAt={{ x: 0, y: 0 }}
          blink={false}
          frame={frame}
        />
      </div>
    </>,
    { frame, mood: "warm" },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#221E1A" }}>
      <div style={{ position: "absolute", inset: 0 }}>{layers.farLayer}</div>
      <div style={{ position: "absolute", inset: 0 }}>{layers.midLayer}</div>
      <div style={{ position: "absolute", inset: 0 }}>{layers.fgLayer}</div>

      <div
        style={{
          position: "absolute",
          left: 48,
          bottom: 48,
          backgroundColor: "#FFFDF8",
          color: "#140F0C",
          border: "4px solid #140F0C",
          borderRadius: 999,
          padding: "8px 22px",
          fontSize: 24,
          fontWeight: 800,
        }}
      >
        STUDIO V4 · COADJUVANTES (Vizinho + Colega — modelo SupportRig)
      </div>
    </AbsoluteFill>
  );
};
