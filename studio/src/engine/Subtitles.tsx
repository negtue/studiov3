import React, { useMemo } from "react";
import { loadFont } from "@remotion/google-fonts/Fredoka";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { WordTiming } from "../schema/episode";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "700"],
  subsets: ["latin"],
});

interface SubtitleChunk {
  words: WordTiming[];
  start: number;
  end: number;
}

function buildChunks(words: WordTiming[], maxWords = 3): SubtitleChunk[] {
  const chunks: SubtitleChunk[] = [];
  for (let i = 0; i < words.length; i += maxWords) {
    const slice = words.slice(i, i + maxWords);
    if (slice.length === 0) continue;
    chunks.push({
      words: slice,
      start: slice[0].start,
      end: slice[slice.length - 1].end,
    });
  }
  return chunks;
}

export interface SubtitlesProps {
  words: WordTiming[];
}

/**
 * Legendas em Fredoka (pesos 600-700) alinhadas à Bíblia Visual:
 * cartões de 1-3 palavras posicionados com folga acima da área segura inferior (320 px).
 */
export const Subtitles: React.FC<SubtitlesProps> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps;

  const chunks = useMemo(() => buildChunks(words, 3), [words]);
  const activeChunk =
    chunks.find((c, idx) => {
      const nextStart = chunks[idx + 1]?.start ?? Number.POSITIVE_INFINITY;
      return timeSec >= c.start && timeSec < Math.max(c.end + 0.18, nextStart);
    }) ?? null;

  if (!activeChunk) return null;

  return (
    <div
      data-testid="subtitles-safe-box"
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        bottom: 350, // y_max <= 1570 em 1920px (acima da zona UI de 320 px)
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: "12px 18px",
        pointerEvents: "none",
        fontFamily,
        fontWeight: 700,
        fontSize: 82,
        lineHeight: 1.04,
        textAlign: "center",
      }}
    >
      {activeChunk.words.map((w, idx) => {
        const isCurrent = timeSec >= w.start && timeSec <= w.end + 0.05;
        return (
          <span
            key={`${w.start}-${idx}`}
            style={{
              color: isCurrent ? "#FFE08A" : "#F4C95D",
              WebkitTextStroke: "13px #140F0C",
              paintOrder: "stroke fill",
              textShadow: "0 4px 0 #140F0C",
              transform: isCurrent ? "scale(1.06)" : "scale(1)",
              display: "inline-block",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
