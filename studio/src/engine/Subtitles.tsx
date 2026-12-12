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
  cutEnd: number;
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
      cutEnd: Number.POSITIVE_INFINITY,
    });
  }
  return chunks;
}

function cutIndexForTime(t: number, boundaries: number[]): number {
  let idx = 0;
  for (let i = 0; i < boundaries.length; i++) {
    if (t >= boundaries[i] - 0.02) idx = i;
  }
  return idx;
}

function nextBoundaryAfter(t: number, boundaries: number[]): number {
  for (const b of boundaries) {
    if (b > t + 0.02) return b;
  }
  return Number.POSITIVE_INFINITY;
}

function buildSmartChunks(
  words: WordTiming[],
  cutBoundaries: number[],
  clipStartSec: number,
  clipEndSec?: number,
): SubtitleChunk[] {
  const filtered = words.filter(
    (w) =>
      w.end >= clipStartSec - 0.05 &&
      w.start <= (clipEndSec ?? Number.POSITIVE_INFINITY),
  );
  const groups: WordTiming[][] = [];
  let current: WordTiming[] = [];

  for (let i = 0; i < filtered.length; i++) {
    const w = filtered[i];
    if (current.length === 0) {
      current.push(w);
      continue;
    }
    const prev = current[current.length - 1];
    const gap = w.start - prev.end;
    const prevCut = cutIndexForTime(prev.start, cutBoundaries);
    const currCut = cutIndexForTime(w.start, cutBoundaries);
    const startsUpper = /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(w.text);
    const prevEndsPunct = /[.!?…]$/.test(prev.text);
    // B7: orçamento de caracteres para manter o cartão em 1 linha dentro dos 936 px úteis.
    const MAX_CHUNK_CHARS = 22;
    const projectedChars =
      current.reduce((acc, item) => acc + item.text.length, 0) +
      current.length +
      w.text.length;

    const shouldBreak =
      prevCut !== currCut ||
      gap >= 0.2 ||
      (startsUpper && (gap >= 0.12 || prevEndsPunct)) ||
      current.length >= 3 ||
      projectedChars > MAX_CHUNK_CHARS;

    if (shouldBreak) {
      groups.push(current);
      current = [w];
    } else {
      current.push(w);
    }
  }
  if (current.length > 0) groups.push(current);

  // Equilibra frases de 4 palavras seguidas (ex.: 3+1 -> 2+2) dentro do mesmo corte e sem pausa interna grande.
  // Não move palavra de função (conjunção/preposição/artigo): mover o "e" deixaria
  // um chunk começando com conjunção ("e fiquei") e quebraria a frase ("da cama" / "e fiquei").
  const FUNCTION_WORD = /^(e|ou|mas|que|se|de|da|do|das|dos|na|no|nas|nos|em|com|por|para|a|o|os|as|um|uma|uns|umas)$/i;
  for (let g = 0; g < groups.length - 1; g++) {
    const a = groups[g];
    const b = groups[g + 1];
    if (a.length === 3 && b.length === 1) {
      const gapBetween = b[0].start - a[2].end;
      const cutA = cutIndexForTime(a[2].start, cutBoundaries);
      const cutB = cutIndexForTime(b[0].start, cutBoundaries);
      const bStartsUpper = /^[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(b[0].text);
      if (cutA === cutB && gapBetween < 0.16 && !bStartsUpper && !FUNCTION_WORD.test(a[2].text)) {
        const moved = a.pop()!;
        b.unshift(moved);
      }
    }
  }

  return groups.map((slice) => ({
    words: slice,
    start: slice[0].start,
    end: slice[slice.length - 1].end,
    cutEnd: nextBoundaryAfter(slice[0].start, cutBoundaries),
  }));
}

export interface SubtitlesProps {
  words: WordTiming[];
  timeOffsetSec?: number;
  smartGrouping?: boolean;
  cutBoundaries?: number[];
  clipEndSec?: number;
}

/**
 * Legendas em Fredoka (pesos 600-700) alinhadas à Bíblia Visual:
 * cartões de 1-3 palavras posicionados com folga acima da área segura inferior (320 px).
 */
export const Subtitles: React.FC<SubtitlesProps> = ({
  words,
  timeOffsetSec = 0,
  smartGrouping = false,
  cutBoundaries = [],
  clipEndSec,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeSec = frame / fps + timeOffsetSec;

  const chunks = useMemo(
    () =>
      smartGrouping
        ? buildSmartChunks(words, cutBoundaries, timeOffsetSec, clipEndSec)
        : buildChunks(words, 3),
    [words, smartGrouping, cutBoundaries, timeOffsetSec, clipEndSec],
  );
  const activeChunk =
    chunks.find((c, idx) => {
      const nextStart = chunks[idx + 1]?.start ?? Number.POSITIVE_INFINITY;
      const limit = smartGrouping
        ? Math.min(c.end + 0.24, nextStart, c.cutEnd)
        : Math.max(c.end + 0.18, nextStart);
      return timeSec >= c.start && timeSec < limit;
    }) ?? null;

  if (!activeChunk) return null;

  // B7: ajusta a fonte para cartões longos não quebrarem em 2 linhas acima de y≈1488.
  const totalChars =
    activeChunk.words.reduce((acc, w) => acc + w.text.length, 0) +
    Math.max(0, activeChunk.words.length - 1) * 1.6;
  const fittedFontSize = Math.max(
    58,
    Math.min(82, Math.floor(936 / Math.max(1, totalChars * 0.62))),
  );

  return (
    <div
      data-testid="subtitles-safe-box"
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        bottom: 358, // caixa termina em y=1562; com traço/sombra/escala o fundo visual chega a ~1569 (limite seguro y<=1580)
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        // Folga entre palavras 32 px (era 18 px): o traço de 13 px do
        // contorno come 6,5 px de cada lado da palavra, e a palavra atual
        // cresce com o scale — com 18 px a folga livre chegava a ~0 px e
        // as palavras saíam grudadas ("plantouflor", "eacordoucom" no
        // corte do Vizinho, 2026-12-10). Com 32 px a folga livre fica
        // ≥ ~12 px mesmo com traço + scale.
        gap: "12px 32px",
        pointerEvents: "none",
        fontFamily,
        fontWeight: 700,
        fontSize: fittedFontSize,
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
              // Pop da palavra atual 1.03 (era 1.06): 1.06 crescia a palavra
              // ~11 px de cada lado e fechava a folga entre palavras junto
              // com o traço — parte da causa das palavras grudadas.
              transform: isCurrent ? "scale(1.03)" : "scale(1)",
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
