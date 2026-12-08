import React from "react";
import { Composition } from "remotion";
import smokeManifest from "../public/smoke/audio-manifest.json";
import { TechSmokeTest } from "./compositions/TechSmokeTest";
import { AudioManifestSchema } from "./schema/episode";

const parsedSmoke = AudioManifestSchema.parse(smokeManifest);
const FPS = 30;
const smokeDurationFrames = Math.max(
  30,
  Math.ceil(parsedSmoke.durationSec * FPS),
);

export const RemotionRoot: React.FC = () => {
  return (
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
  );
};
