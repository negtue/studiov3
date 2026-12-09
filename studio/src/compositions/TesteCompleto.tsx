import React from "react";
import { loadFont } from "@remotion/google-fonts/Fredoka";
import {
  AbsoluteFill,
  Freeze,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import { Camera25D } from "../engine/Camera25D";
import { Glow, Halo } from "../engine/Effects";
import { CHARACTER_RIGS } from "../rigs";
import { INK } from "../rigs/shared";
import { WalkStrip } from "../scenes/WalkStrip";
import { buildSceneLayers, type SceneId } from "../scenes";
import type { AudioManifest } from "../schema/episode";
import { EffectsShowcase } from "./EffectsShowcase";
import { GestureShowcase } from "./GestureShowcase";
import { KitShowcase } from "./KitShowcase";
import type { PilotoCut } from "./PilotoV3";
import {
  CLIP_DURATION_FRAMES,
  RefinamentoCenaTeste,
} from "./RefinamentoCenaTeste";
import { SupportShowcase } from "./SupportShowcase";

const { fontFamily: fredokaFont } = loadFont("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

export const TESTE_COMPLETO_DURATION_FRAMES = 1195;

export type TesteCompletoProps = {
  audio: AudioManifest;
  cuts: PilotoCut[];
};

const TOUR_SCENES: { id: SceneId; label: string }[] = [
  { id: "banheiro", label: "CENÁRIO S2 · BANHEIRO" },
  { id: "quintal", label: "CENÁRIO S2 · QUINTAL" },
  { id: "praca", label: "CENÁRIO S2 · PRAÇA (REDESENHADA)" },
  { id: "bairro", label: "CENÁRIO S2 · BAIRRO" },
  { id: "cidade", label: "CENÁRIO S2 · CIDADE" },
];

const BottomPill: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      left: 48,
      bottom: 48,
      backgroundColor: "#FFFDF8",
      color: INK,
      border: `4px solid ${INK}`,
      borderRadius: 999,
      padding: "8px 22px",
      fontSize: 24,
      fontWeight: 700,
      fontFamily: fredokaFont,
    }}
  >
    {text}
  </div>
);

const OpeningCard: React.FC = () => {
  const frame = useCurrentFrame();
  const Guto = CHARACTER_RIGS.guto;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EFE3D2",
        fontFamily: fredokaFont,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 160,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 24,
        }}
      >
        <div
          style={{
            backgroundColor: "#2A7B88",
            color: "#FFFDF8",
            border: `5px solid ${INK}`,
            borderRadius: 999,
            padding: "14px 36px",
            fontSize: 44,
            fontWeight: 700,
            letterSpacing: 0.5,
          }}
        >
          STUDIO V4 · TESTE COMPLETO
        </div>
        <div
          style={{
            backgroundColor: "#FFFDF8",
            color: INK,
            border: `4px solid ${INK}`,
            borderRadius: 28,
            padding: "16px 30px",
            fontSize: 30,
            fontWeight: 600,
            lineHeight: 1.35,
          }}
        >
          9 Rigs · 10 Cenários S2 · Extensões · Efeitos · Gestos · SFX Reais
        </div>
      </div>

      <Glow x={540} y={1180} radius={360} color="#FFD84D" opacity={0.34} />
      <Halo x={540} y={815} rx={68} ry={20} />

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
      </div>
    </AbsoluteFill>
  );
};

const SceneTourCard: React.FC<{ sceneId: SceneId; label: string }> = ({
  sceneId,
  label,
}) => {
  const frame = useCurrentFrame();
  const Guto = CHARACTER_RIGS.guto;
  const zoom = interpolate(frame, [0, 35], [1, 1.05], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blinkNow = ((frame / 30 + 0.8) % 3.5) < 0.14;

  const layers = buildSceneLayers(
    sceneId,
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
        viseme="X"
        pose="stand"
        gesture="abre"
        lookAt={{ x: 0, y: 0 }}
        blink={blinkNow}
        frame={frame}
      />
    </div>,
    { frame, mood: "warm" },
  );

  return (
    <AbsoluteFill>
      <Camera25D
        panX={0}
        panY={0}
        zoom={zoom}
        farLayer={layers.farLayer}
        midLayer={layers.midLayer}
        fgLayer={layers.fgLayer}
      />
      <BottomPill text={label} />
    </AbsoluteFill>
  );
};

/**
 * TesteCompleto — vídeo de verificação ponta a ponta (~39,83 s @ 30 fps)
 * reunindo os 9 rigs, 10 cenários S2, tour pelos novos cenários, coadjuvantes v4,
 * gestos do Guto, efeitos do formato, extensões + caminhada (Cidade e Bairro) e
 * cena refinada C42–C46 com narração e SFX reais do piloto.
 */
export const TesteCompleto: React.FC<TesteCompletoProps> = ({
  audio,
  cuts,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#140F0C" }}>
      <Sequence from={0} durationInFrames={45}>
        <OpeningCard />
      </Sequence>

      <Sequence from={45} durationInFrames={60}>
        <Freeze frame={15}>
          <KitShowcase />
        </Freeze>
      </Sequence>

      <Sequence from={105} durationInFrames={75}>
        <Freeze frame={45}>
          <KitShowcase />
        </Freeze>
      </Sequence>

      {TOUR_SCENES.map((scene, idx) => (
        <Sequence key={scene.id} from={180 + idx * 36} durationInFrames={36}>
          <SceneTourCard sceneId={scene.id} label={scene.label} />
        </Sequence>
      ))}

      <Sequence from={360} durationInFrames={75}>
        <SupportShowcase />
      </Sequence>

      <Sequence from={435} durationInFrames={75}>
        <GestureShowcase />
      </Sequence>

      <Sequence from={510} durationInFrames={60}>
        <EffectsShowcase />
      </Sequence>

      <Sequence from={570} durationInFrames={120}>
        <WalkStrip sceneId="cidade" durationInFrames={120} />
        <BottomPill text="STUDIO V4 · EXTENSÕES — CAMINHADA NA CIDADE (3 TRECHOS)" />
      </Sequence>

      <Sequence from={690} durationInFrames={120}>
        <WalkStrip sceneId="bairro" durationInFrames={120} />
        <BottomPill text="STUDIO V4 · EXTENSÕES — CAMINHADA NO BAIRRO (3 TRECHOS)" />
      </Sequence>

      <Sequence from={810} durationInFrames={CLIP_DURATION_FRAMES}>
        <RefinamentoCenaTeste audio={audio} cuts={cuts} />
        <div
          style={{
            position: "absolute",
            top: 40,
            left: 40,
            backgroundColor: "#FFFDF8",
            color: INK,
            border: `4px solid ${INK}`,
            borderRadius: 999,
            padding: "8px 20px",
            fontSize: 22,
            fontWeight: 700,
            fontFamily: fredokaFont,
          }}
        >
          CENA REFINADA C42–C46 · ÁUDIO + SFX REAIS
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};
