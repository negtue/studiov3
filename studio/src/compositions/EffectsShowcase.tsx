import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FloatText, GameHud, Glow, Halo } from "../engine/Effects";
import { CHARACTER_RIGS } from "../rigs";
import { buildSceneLayers } from "../scenes";

/**
 * EffectsShowcase — vitrine dos efeitos do formato de referência.
 *
 * 60 frames, quarto (warm), Guto centralizado:
 * - Glow suave atrás do Guto.
 * - Halo (auréola) sobre a cabeça dele, com balanço.
 * - GameHud no canto superior esquerdo (3 corações + placar 1250).
 * - FloatText "+50" subindo e sumindo ao longo dos 60 frames.
 *
 * Serve para verificar visualmente os componentes de Effects.tsx.
 * Não é usado pelo piloto; é uma composição de demonstração/QA.
 */
export const EffectsShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const Guto = CHARACTER_RIGS.guto;

  const layers = buildSceneLayers(
    "quarto",
    <div
      style={{
        position: "absolute",
        left: 260,
        bottom: 260,
        width: 560,
        height: 860,
      }}
    >
      <Guto
        view="frontal"
        expression="feliz"
        viseme="A"
        pose="stand"
        gesture="abre"
        lookAt={{ x: 0, y: 0 }}
        blink={false}
        frame={frame}
      />
    </div>,
    { frame, mood: "warm" },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#221E1A" }}>
      <div style={{ position: "absolute", inset: 0 }}>{layers.farLayer}</div>
      <div style={{ position: "absolute", inset: 0 }}>{layers.midLayer}</div>
      <div style={{ position: "absolute", inset: 0 }}>{layers.fgLayer}</div>

      {/* Efeitos — por cima da cena, fora do Camera25D */}
      <Glow x={540} y={1200} radius={340} color="#FFD84D" opacity={0.32} />
      <Halo x={540} y={845} rx={62} ry={18} />
      <GameHud hearts={3} maxHearts={3} score={1250} x={48} y={48} />
      <FloatText
        text="+50"
        x={850}
        y={900}
        progress={frame / 59}
        color="#FFD84D"
      />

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
        STUDIO V4 · EFEITOS DO FORMATO (Halo + HUD + "+50" + Glow)
      </div>
    </AbsoluteFill>
  );
};
