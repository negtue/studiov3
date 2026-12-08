import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

const INK = "#140F0C";

/**
 * Cenário-piloto S2 (Sala) em 3 camadas reais para Camera25D:
 * - Far (0.6x): fundo ilustrado (far.png) gerado em estilo cartoon plano fiel à Bíblia.
 * - Mid (1.0x): chão de madeira, rodapé, tapete, sofá, planta e personagens no mesmo sistema.
 * - Fg  (1.15x): folhas em primeiro plano nas bordas inferiores + vinheta quente.
 */
export function buildSalaLayers(charsNode: React.ReactNode) {
  const farLayer = (
    <AbsoluteFill>
      <Img
        src={staticFile("scenes/sala/far.png")}
        style={{
          width: "114%",
          height: "114%",
          marginLeft: "-7%",
          marginTop: "-7%",
          objectFit: "cover",
        }}
      />
    </AbsoluteFill>
  );

  const midLayer = (
    <AbsoluteFill>
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
      >
        {/* Chão de madeira acoplado aos personagens (1.0x — sem deslizamento de pés) */}
        <rect
          x={-160}
          y={1280}
          width={1400}
          height={800}
          fill="#D9B98F"
          stroke={INK}
          strokeWidth={6}
        />
        {/* Rodapé */}
        <rect
          x={-160}
          y={1238}
          width={1400}
          height={44}
          fill="#C9A87C"
          stroke={INK}
          strokeWidth={5}
        />
        {/* Linhas sutis de tábua no chão */}
        <line x1={-120} y1={1450} x2={1200} y2={1450} stroke="#C9A87C" strokeWidth={4} />
        <line x1={-120} y1={1640} x2={1200} y2={1640} stroke="#C9A87C" strokeWidth={4} />

        {/* Tapete rente ao chão (sem contorno grosso para não confundir com objeto) */}
        <ellipse
          cx={540}
          cy={1560}
          rx={380}
          ry={66}
          fill="#C9A87C"
          opacity={0.55}
        />

        {/* Sofá ilustrado no plano mid (mesmo sistema dos personagens) */}
        <g transform="translate(80 990)">
          <rect
            x={20}
            y={0}
            width={560}
            height={250}
            rx={28}
            fill="#8E3D4B"
            stroke={INK}
            strokeWidth={6}
          />
          <rect
            x={50}
            y={52}
            width={236}
            height={160}
            rx={22}
            fill="#C96474"
            stroke={INK}
            strokeWidth={5}
          />
          <rect
            x={314}
            y={52}
            width={236}
            height={160}
            rx={22}
            fill="#C96474"
            stroke={INK}
            strokeWidth={5}
          />
          <rect
            x={0}
            y={116}
            width={64}
            height={146}
            rx={16}
            fill="#8E3D4B"
            stroke={INK}
            strokeWidth={6}
          />
          <rect
            x={536}
            y={116}
            width={64}
            height={146}
            rx={16}
            fill="#8E3D4B"
            stroke={INK}
            strokeWidth={6}
          />
        </g>

        {/* Planta lateral no canto direito */}
        <g transform="translate(910 1070)">
          <path
            d="M 10 35 L 98 35 L 88 175 L 20 175 Z"
            fill="#D97742"
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <path
            d="M 54 35 Q 6 -75 28 -145 Q 68 -75 54 35 Z"
            fill="#4E8B63"
            stroke={INK}
            strokeWidth={5.5}
          />
          <path
            d="M 54 35 Q 104 -65 82 -135 Q 40 -65 54 35 Z"
            fill="#5DA071"
            stroke={INK}
            strokeWidth={5.5}
          />
        </g>
      </svg>
      {charsNode}
    </AbsoluteFill>
  );

  const fgLayer = (
    <AbsoluteFill>
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, opacity: 0.92 }}
      >
        {/* Folhagem sutil em primeiro plano nos cantos inferiores */}
        <path
          d="M -40 1940 Q 45 1730 130 1830 Q 80 1920 -40 1940 Z"
          fill="#226874"
          stroke={INK}
          strokeWidth={6}
        />
        <path
          d="M 1120 1940 Q 1030 1740 945 1845 Q 1010 1925 1120 1940 Z"
          fill="#226874"
          stroke={INK}
          strokeWidth={6}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(20,15,12,0.24) 100%)",
        }}
      />
    </AbsoluteFill>
  );

  return { farLayer, midLayer, fgLayer };
}
