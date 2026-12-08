import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Camera25D } from "../engine/Camera25D";
import { activeVisemeAt, quantizeOn2s } from "../engine/motion";
import { Subtitles } from "../engine/Subtitles";
import type { AudioManifest, Viseme } from "../schema/episode";

export type TechSmokeTestProps = {
  manifest: AudioManifest;
};

const VISEME_SHAPES: Record<Viseme, { rx: number; ry: number; label: string }> = {
  X: { rx: 28, ry: 3, label: "Repouso (X)" },
  A: { rx: 24, ry: 4, label: "P/B/M (A)" },
  B: { rx: 28, ry: 12, label: "Consoante (B)" },
  C: { rx: 32, ry: 18, label: "E/I (C)" },
  D: { rx: 30, ry: 28, label: "Aberto (D)" },
  E: { rx: 22, ry: 22, label: "O (E)" },
  F: { rx: 14, ry: 16, label: "U (F)" },
  G: { rx: 26, ry: 9, label: "F/V (G)" },
  H: { rx: 28, ry: 16, label: "L (H)" },
};

export const TechSmokeTest: React.FC<TechSmokeTestProps> = ({ manifest }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Cadência desenhada "on 2s" (15 poses/s efetivas em 30 fps)
  const qFrame = quantizeOn2s(frame, 2);
  const timeSec = frame / fps;
  const activeViseme = activeVisemeAt(timeSec, manifest.visemes);
  const shape = VISEME_SHAPES[activeViseme];

  const panX = interpolate(frame, [0, durationInFrames], [-40, 40]);
  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.12]);
  const starScale = spring({
    frame: qFrame,
    fps,
    config: { damping: 12, stiffness: 120 },
  });

  const farLayer = (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #2B2450 0%, #3A3560 70%, #241F3A 100%)",
      }}
    >
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <circle cx="820" cy="340" r="88" fill="#F4EFE6" />
        <circle cx="855" cy="315" r="78" fill="#2B2450" />
        <rect
          x="160"
          y="380"
          width="320"
          height="420"
          rx="12"
          fill="#241F3A"
          stroke="#140F0C"
          strokeWidth="12"
        />
      </svg>
    </AbsoluteFill>
  );

  const midLayer = (
    <AbsoluteFill>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        {/* Chão acoplado ao plano principal (1.0x) */}
        <rect
          x="-120"
          y="1280"
          width="1320"
          height="720"
          fill="#D9B98F"
          stroke="#140F0C"
          strokeWidth="12"
        />
        {/* Estrela teste com spring + contorno padrão Bíblia (#140F0C) */}
        <g transform={`translate(540 760) scale(${(0.85 + 0.15 * starScale).toFixed(3)})`}>
          <polygon
            points="0,-160 44,-52 160,-52 68,18 102,130 0,62 -102,130 -68,18 -160,-52 -44,-52"
            fill="#F4C95D"
            stroke="#140F0C"
            strokeWidth="16"
            strokeLinejoin="round"
          />
        </g>
        {/* Indicador de boca / visema Preston Blair em tempo real */}
        <g transform="translate(540 1080)">
          <rect
            x="-170"
            y="-95"
            width="340"
            height="190"
            rx="32"
            fill="#EFE3D2"
            stroke="#140F0C"
            strokeWidth="10"
          />
          <ellipse
            cx="0"
            cy="-16"
            rx={shape.rx}
            ry={shape.ry}
            fill="#59221F"
            stroke="#140F0C"
            strokeWidth="7"
          />
          <text
            x="0"
            y="58"
            textAnchor="middle"
            fill="#140F0C"
            fontSize="28"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            {shape.label}
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );

  const fgLayer = (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(20,15,12,0.34) 100%)",
        }}
      />
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#140F0C" }}>
      <Camera25D
        panX={panX}
        panY={0}
        zoom={zoom}
        farLayer={farLayer}
        midLayer={midLayer}
        fgLayer={fgLayer}
      />
      <Audio src={staticFile(`smoke/${manifest.audioFile}`)} />
      <Subtitles words={manifest.words} />
    </AbsoluteFill>
  );
};
