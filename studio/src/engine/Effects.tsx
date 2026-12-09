import React from "react";
import { useCurrentFrame } from "remotion";
import { INK } from "../rigs/shared";

/**
 * Effects — efeitos visuais do formato de referência (@aprendendocomvitinho1).
 *
 * O perfil de referência usa efeitos pontuais sobre a cena: auréolas sobre a
 * cabeça ("O app"), HUD de videogame com corações e placar ("Fácil, normal,
 * difícil e pesadelo"), textos flutuantes de pontos ("+50") e brilhos
 * (radial com glow em "A cidade das trocas"). Estes componentes são a
 * biblioteca reutilizável desses efeitos para as próximas histórias.
 *
 * Todos são overlays em coordenadas de tela (1080×1920) — renderizar DEPOIS
 * do Camera25D (como a vinheta e as legendas), para não serem afetados pelo
 * zoom da câmera. Não mexem em rigs nem em cenários.
 */

// ---------------------------------------------------------------------------
// Glow — brilho radial suave (destaque atrás de um personagem/objeto)
// ---------------------------------------------------------------------------

export interface GlowProps {
  /** Centro do brilho em coordenadas de tela. */
  x: number;
  y: number;
  /** Raio do brilho (px). */
  radius: number;
  /** Cor do brilho (centro). */
  color?: string;
  /** Opacidade máxima no centro (0–1). */
  opacity?: number;
}

export const Glow: React.FC<GlowProps> = ({
  x,
  y,
  radius,
  color = "#FFD84D",
  opacity = 0.55,
}) => {
  const id = React.useId();
  return (
    <svg
      style={{
        position: "absolute",
        left: x - radius,
        top: y - radius,
        width: radius * 2,
        height: radius * 2,
        pointerEvents: "none",
      }}
    >
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor={color} stopOpacity={opacity} />
          <stop offset="55%" stopColor={color} stopOpacity={opacity * 0.45} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={radius} cy={radius} r={radius} fill={`url(#${id})`} />
    </svg>
  );
};

// ---------------------------------------------------------------------------
// Halo — auréola (anel) flutuando sobre a cabeça de um personagem
// ---------------------------------------------------------------------------

export interface HaloProps {
  /** Centro do anel em coordenadas de tela. */
  x: number;
  y: number;
  /** Raio horizontal do anel (px). */
  rx?: number;
  /** Raio vertical do anel (px). */
  ry?: number;
  /** Cor do anel. */
  color?: string;
  /** Espessura do traço (px). */
  strokeWidth?: number;
  /** Opacidade (0–1). */
  opacity?: number;
  /** Balanço suave (sobe/desce com o frame). */
  bob?: boolean;
}

export const Halo: React.FC<HaloProps> = ({
  x,
  y,
  rx = 62,
  ry = 18,
  color = "#FFD84D",
  strokeWidth = 7,
  opacity = 0.95,
  bob = true,
}) => {
  const frame = useCurrentFrame();
  const bobY = bob ? Math.sin(frame / 14) * 5 : 0;
  const cy = y + bobY;
  return (
    <svg
      style={{
        position: "absolute",
        left: x - rx - 16,
        top: cy - ry - 16,
        width: (rx + 16) * 2,
        height: (ry + 16) * 2,
        pointerEvents: "none",
      }}
    >
      {/* Brilho suave por baixo do anel */}
      <ellipse
        cx={rx + 16}
        cy={ry + 16}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth + 8}
        opacity={0.25}
      />
      {/* Anel nítido */}
      <ellipse
        cx={rx + 16}
        cy={ry + 16}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        opacity={opacity}
      />
      {/* Contorno fino escuro para legibilidade sobre fundo claro */}
      <ellipse
        cx={rx + 16}
        cy={ry + 16}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={INK}
        strokeWidth={1.5}
        opacity={0.35}
      />
    </svg>
  );
};

// ---------------------------------------------------------------------------
// GameHud — HUD de videogame: corações + placar
// ---------------------------------------------------------------------------

const HEART_PATH =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

export interface GameHudProps {
  /** Corações cheios (vidas restantes). */
  hearts: number;
  /** Total de corações exibidos. */
  maxHearts?: number;
  /** Pontuação exibida no placar. */
  score: number;
  /** Posição do HUD em coordenadas de tela (canto superior esquerdo). */
  x?: number;
  y?: number;
}

export const GameHud: React.FC<GameHudProps> = ({
  hearts,
  maxHearts = 3,
  score,
  x = 48,
  y = 48,
}) => {
  const filled = Math.max(0, Math.min(maxHearts, Math.round(hearts)));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        display: "flex",
        flexDirection: "column",
        gap: 10,
        pointerEvents: "none",
      }}
    >
      {/* Corações */}
      <div style={{ display: "flex", gap: 8 }}>
        {Array.from({ length: maxHearts }, (_, i) => {
          const on = i < filled;
          return (
            <svg key={i} width={44} height={44} viewBox="0 0 24 24">
              <path
                d={HEART_PATH}
                fill={on ? "#E5484D" : "#3A3230"}
                stroke={INK}
                strokeWidth={1.6}
                strokeLinejoin="round"
              />
              {!on && (
                <path
                  d="M4 4 L20 20"
                  stroke="#FFFDF8"
                  strokeWidth={2}
                  strokeLinecap="round"
                  opacity={0.7}
                />
              )}
            </svg>
          );
        })}
      </div>
      {/* Placar */}
      <div
        style={{
          display: "inline-block",
          backgroundColor: "#2A7B88",
          color: "#FFFDF8",
          border: `4px solid ${INK}`,
          borderRadius: 999,
          padding: "6px 20px",
          fontSize: 30,
          fontWeight: 800,
          fontFamily: "inherit",
          alignSelf: "flex-start",
        }}
      >
        {score.toLocaleString("pt-BR")}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// FloatText — texto flutuante de pontos ("+50") que sobe e some
// ---------------------------------------------------------------------------

export interface FloatTextProps {
  /** Texto exibido (ex.: "+50"). */
  text: string;
  /** Posição inicial em coordenadas de tela. */
  x: number;
  y: number;
  /** Progresso da animação (0 = nasce, 1 = sumiu). */
  progress: number;
  /** Cor do texto. */
  color?: string;
  /** Tamanho da fonte (px). */
  fontSize?: number;
}

export const FloatText: React.FC<FloatTextProps> = ({
  text,
  x,
  y,
  progress,
  color = "#FFD84D",
  fontSize = 56,
}) => {
  const p = Math.max(0, Math.min(1, progress));
  // Sobe ~120 px e some no fim; aparece rápido no início.
  const riseY = -120 * p;
  const opacity = p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85;
  const scale = 0.8 + 0.2 * Math.min(1, p / 0.2);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + riseY,
        transform: `translate(-50%, -50%) scale(${scale.toFixed(3)})`,
        color,
        fontSize,
        fontWeight: 800,
        fontFamily: "inherit",
        textShadow: `0 3px 0 ${INK}, 0 0 18px ${color}`,
        opacity: Math.max(0, Math.min(1, opacity)),
        pointerEvents: "none",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};
