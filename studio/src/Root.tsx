import React from "react";
import { Composition } from "remotion";
import pilotoManifest from "../public/piloto/piloto-manifest.json";
import provaManifest from "../public/prova/prova-manifest.json";
import smokeManifest from "../public/smoke/audio-manifest.json";
import { KitShowcase } from "./compositions/KitShowcase";
import { EffectsShowcase } from "./compositions/EffectsShowcase";
import { GestureShowcase } from "./compositions/GestureShowcase";
import { SupportShowcase } from "./compositions/SupportShowcase";
import {
  TESTE_COMPLETO_DURATION_FRAMES,
  TesteCompleto,
} from "./compositions/TesteCompleto";
import { WalkShowcase } from "./compositions/WalkShowcase";
import { PilotoV3, type PilotoCut } from "./compositions/PilotoV3";
import { ProvaFase2, type ProvaSegment } from "./compositions/ProvaFase2";
import {
  CLIP_DURATION_FRAMES,
  RefinamentoCenaTeste,
} from "./compositions/RefinamentoCenaTeste";
import { TechSmokeTest } from "./compositions/TechSmokeTest";
import { AudioManifestSchema } from "./schema/episode";

const parsedSmoke = AudioManifestSchema.parse(smokeManifest);
const parsedProvaAudio = AudioManifestSchema.parse(provaManifest.audio);
const provaSegments = provaManifest.segments as ProvaSegment[];
const parsedPilotoAudio = AudioManifestSchema.parse(pilotoManifest.audio);
const pilotoCuts = pilotoManifest.cuts as PilotoCut[];

const FPS = 30;
const smokeDurationFrames = Math.max(
  30,
  Math.ceil(parsedSmoke.durationSec * FPS),
);
const provaDurationFrames = Math.max(
  30,
  Math.ceil(parsedProvaAudio.durationSec * FPS),
);
const pilotoDurationFrames = Math.max(
  30,
  Math.ceil(parsedPilotoAudio.durationSec * FPS),
);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TechSmokeTest"
        component={TechSmokeTest}
        durationInFrames={smokeDurationFrames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          manifest: parsedSmoke,
        }}
      />
      <Composition
        id="ProvaFase2"
        component={ProvaFase2}
        durationInFrames={provaDurationFrames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          audio: parsedProvaAudio,
          segments: provaSegments,
        }}
      />
      <Composition
        id="KitShowcase"
        component={KitShowcase}
        durationInFrames={60}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="EffectsShowcase"
        component={EffectsShowcase}
        durationInFrames={60}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="SupportShowcase"
        component={SupportShowcase}
        durationInFrames={60}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="GestureShowcase"
        component={GestureShowcase}
        durationInFrames={60}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Composition
        id="WalkShowcaseCidade"
        component={WalkShowcase}
        durationInFrames={180}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          sceneId: "cidade" as const,
        }}
      />
      <Composition
        id="WalkShowcaseBairro"
        component={WalkShowcase}
        durationInFrames={180}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          sceneId: "bairro" as const,
        }}
      />
      <Composition
        id="PilotoV3"
        component={PilotoV3}
        durationInFrames={pilotoDurationFrames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          audio: parsedPilotoAudio,
          cuts: pilotoCuts,
        }}
      />
      <Composition
        id="RefinamentoCenaTeste"
        component={RefinamentoCenaTeste}
        durationInFrames={CLIP_DURATION_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          audio: parsedPilotoAudio,
          cuts: pilotoCuts,
        }}
      />
      <Composition
        id="TesteCompleto"
        component={TesteCompleto}
        durationInFrames={TESTE_COMPLETO_DURATION_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          audio: parsedPilotoAudio,
          cuts: pilotoCuts,
        }}
      />
    </>
  );
};
