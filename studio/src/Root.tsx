import React from "react";
import { Composition } from "remotion";
import provaManifest from "../public/prova/prova-manifest.json";
import smokeManifest from "../public/smoke/audio-manifest.json";
import { KitShowcase } from "./compositions/KitShowcase";
import { ProvaFase2, type ProvaSegment } from "./compositions/ProvaFase2";
import { TechSmokeTest } from "./compositions/TechSmokeTest";
import { AudioManifestSchema } from "./schema/episode";

const parsedSmoke = AudioManifestSchema.parse(smokeManifest);
const parsedProvaAudio = AudioManifestSchema.parse(provaManifest.audio);
const provaSegments = provaManifest.segments as ProvaSegment[];

const FPS = 30;
const smokeDurationFrames = Math.max(
  30,
  Math.ceil(parsedSmoke.durationSec * FPS),
);
const provaDurationFrames = Math.max(
  30,
  Math.ceil(parsedProvaAudio.durationSec * FPS),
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
    </>
  );
};
