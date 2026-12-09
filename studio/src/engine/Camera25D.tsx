import React from "react";
import { AbsoluteFill } from "remotion";

export interface Camera25DProps {
  /** Deslocamento horizontal do foco (px) em coordenadas do palco. */
  panX: number;
  /** Deslocamento vertical do foco (px) em coordenadas do palco. */
  panY: number;
  /** Fator de zoom da câmera (1.0 = neutro). */
  zoom: number;
  /** Camada distante (parallax 0.6x — move menos que o plano principal). */
  farLayer: React.ReactNode;
  /** Plano principal (1.0x — chão, móveis e personagens no mesmo sistema). */
  midLayer: React.ReactNode;
  /** Primeiro plano (parallax 1.15x — moldura/bokeh próximo à lente). */
  fgLayer?: React.ReactNode;
  /** Rotação sutil da câmera (graus, opcional). */
  rotateDeg?: number;
}

/**
 * Câmera 2.5D com parallax óptico correto:
 * objetos mais distantes movem-se menos (0.6x) e o primeiro plano move-se mais (1.15x),
 * mantendo chão e personagens acoplados na camada mid (1.0x).
 */
export const Camera25D: React.FC<Camera25DProps> = ({
  panX,
  panY,
  zoom,
  farLayer,
  midLayer,
  fgLayer,
  rotateDeg = 0,
}) => {
  const farZoom = 1 + (zoom - 1) * 0.6;
  const fgZoom = 1 + (zoom - 1) * 1.15;
  const farRot = rotateDeg !== 0 ? ` rotate(${(rotateDeg * 0.6).toFixed(3)}deg)` : "";
  const midRot = rotateDeg !== 0 ? ` rotate(${rotateDeg.toFixed(3)}deg)` : "";
  const fgRot = rotateDeg !== 0 ? ` rotate(${(rotateDeg * 1.1).toFixed(3)}deg)` : "";

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#140F0C" }}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${(-panX * 0.6).toFixed(2)}px, ${(-panY * 0.6).toFixed(2)}px, 0) scale(${farZoom.toFixed(4)})${farRot}`,
          transformOrigin: "50% 50%",
        }}
      >
        {farLayer}
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          transform: `translate3d(${(-panX).toFixed(2)}px, ${(-panY).toFixed(2)}px, 0) scale(${zoom.toFixed(4)})${midRot}`,
          transformOrigin: "50% 50%",
        }}
      >
        {midLayer}
      </AbsoluteFill>

      {fgLayer ? (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            transform: `translate3d(${(-panX * 1.15).toFixed(2)}px, ${(-panY * 1.15).toFixed(2)}px, 0) scale(${fgZoom.toFixed(4)})${fgRot}`,
            transformOrigin: "50% 50%",
          }}
        >
          {fgLayer}
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
