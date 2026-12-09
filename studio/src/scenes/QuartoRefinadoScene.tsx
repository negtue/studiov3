import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { clamp, lerp } from "../engine/motion";
import { INK } from "../rigs/shared";

export interface QuartoRefinadoOptions {
  frame: number;
  /** 0 = clima noturno azulado; 1 = iluminação quente acolhedora da estrela e abajur. */
  warmth: number;
  /** 0..1 peso de Guto sentado na beira da cama (deforma suavemente o colchão e sombra). */
  gutoSeatWeight?: number;
  /** 0..1 peso da Irmã sentada na cama. */
  irmaSeatWeight?: number;
  /** 0..1 reforço adicional no brilho do abajur. */
  lampGlowBoost?: number;
}

const RAIN_DROPS = [
  { x: 676, y: 360, len: 46, speed: 9.5, phase: 0 },
  { x: 726, y: 410, len: 52, speed: 11.2, phase: 38 },
  { x: 774, y: 375, len: 44, speed: 8.8, phase: 74 },
  { x: 842, y: 390, len: 48, speed: 10.4, phase: 19 },
  { x: 904, y: 365, len: 50, speed: 9.8, phase: 53 },
  { x: 698, y: 520, len: 46, speed: 10.6, phase: 91 },
  { x: 758, y: 560, len: 54, speed: 9.2, phase: 27 },
  { x: 828, y: 540, len: 42, speed: 11.0, phase: 66 },
  { x: 892, y: 575, len: 48, speed: 9.6, phase: 12 },
  { x: 932, y: 495, len: 40, speed: 10.1, phase: 83 },
];

/**
 * Cenário 2.5D dedicado à cena-teste no Quarto (C42–C46):
 * - Far (0.6x): parede noturna, pôster da estrela e janela com chuva animada (overscan 124%).
 * - Mid (1.0x): piso de madeira, tapete, cama com colchão flexível e criado-mudo com abajur acoplados aos personagens.
 * - Fg  (1.15x): molduras laterais sutis, partículas de poeira quente e vinheta dramática.
 */
export function buildQuartoRefinadoLayers(
  charsNode: React.ReactNode,
  opts: QuartoRefinadoOptions,
) {
  const {
    frame,
    warmth,
    gutoSeatWeight = 1,
    irmaSeatWeight = 1,
    lampGlowBoost = 0,
  } = opts;
  const w = clamp(warmth, 0, 1);
  const gSeat = clamp(gutoSeatWeight, 0, 1);
  const iSeat = clamp(irmaSeatWeight, 0, 1);

  const farLayer = (
    <div
      style={{
        position: "absolute",
        width: "124%",
        height: "124%",
        left: "-12%",
        top: "-12%",
      }}
    >
      <Img
        src={staticFile("scenes/quarto/far.png")}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <defs>
          <linearGradient id="quartoMaskWall" x1="0" y1="845" x2="0" y2="1400" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#342B5E" stopOpacity="0" />
            <stop offset="12%" stopColor="#352D5F" stopOpacity="1" />
            <stop offset="100%" stopColor="#3C336A" stopOpacity="1" />
          </linearGradient>
          <linearGradient id="quartoWinSky" x1="0" y1="340" x2="0" y2="760" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#141936" />
            <stop offset="100%" stopColor="#283862" />
          </linearGradient>
          <clipPath id="quartoWinRainClip">
            <rect x="646" y="346" width="308" height="408" rx="8" />
          </clipPath>
        </defs>

        {/* Janela com lua e chuva animada contínua recortada no vidro */}
        <rect x="640" y="340" width="320" height="420" rx="14" fill="url(#quartoWinSky)" stroke={INK} strokeWidth={7} />
        <g clipPath="url(#quartoWinRainClip)">
          <circle cx="870" cy="430" r="46" fill="#506A9E" opacity={0.18} />
          <circle cx="870" cy="430" r="34" fill="#F4EFE6" opacity={0.92} />
          <circle cx="884" cy="422" r="28" fill="#182244" />
          <g stroke="#92B8D8" strokeWidth={3.4} strokeLinecap="round" opacity={0.72}>
            {RAIN_DROPS.map((d, idx) => {
              const travel = ((frame * d.speed + d.phase * 4.5) % 470) - 50;
              const y1 = 340 + travel;
              const x1 = d.x - travel * 0.28;
              return (
                <line
                  key={idx}
                  x1={x1.toFixed(1)}
                  y1={y1.toFixed(1)}
                  x2={(x1 - d.len * 0.36).toFixed(1)}
                  y2={(y1 + d.len).toFixed(1)}
                />
              );
            })}
          </g>
        </g>
        <line x1="800" y1="340" x2="800" y2="760" stroke={INK} strokeWidth={6} />
        <line x1="640" y1="550" x2="960" y2="550" stroke={INK} strokeWidth={6} />
        <rect x="622" y="752" width="356" height="24" rx="6" fill="#8D6849" stroke={INK} strokeWidth={5} />

        {/* Cobre a antiga cama/estante/piso do far.png para evitar duplicação com o midLayer */}
        <rect x="-320" y="845" width="1720" height="1280" fill="url(#quartoMaskWall)" />
      </svg>

      {/* Transição suave de atmosfera: noturno azulado -> aconchego quente */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: `rgba(20, 18, 52, ${lerp(0.24, 0.04, w).toFixed(3)})`,
          pointerEvents: "none",
        }}
      />
      {w > 0.01 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at 64% 58%, rgba(244, 201, 93, ${(0.22 * w).toFixed(3)}) 0%, rgba(244, 201, 93, 0) 68%)`,
            pointerEvents: "none",
          }}
        />
      ) : null}
    </div>
  );

  const irmaDent = 4.2 * iSeat;
  const gutoDent = 5.4 * gSeat;
  const lampPulse = Math.sin(frame * 0.09) * 0.03;
  const lampHalo = lerp(0.18, 0.42, clamp(w + lampGlowBoost * 0.45, 0, 1)) + lampPulse;

  const midLayer = (
    <AbsoluteFill>
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, overflow: "visible" }}
      >
        {/* Piso de madeira e rodapé no plano 1.0x (zero foot-sliding) */}
        <rect
          x={-360}
          y={1332}
          width={1800}
          height={36}
          fill="#634532"
          stroke={INK}
          strokeWidth={5}
        />
        <rect
          x={-360}
          y={1368}
          width={1800}
          height={920}
          fill="#8E6C50"
          stroke={INK}
          strokeWidth={5}
        />
        <g stroke="#7A5A40" strokeWidth={4} opacity={0.62}>
          <line x1={-320} y1={1480} x2={1400} y2={1480} />
          <line x1={-320} y1={1620} x2={1400} y2={1620} />
          <line x1={-320} y1={1780} x2={1400} y2={1780} />
        </g>

        {/* Tapete oval ancorado no piso */}
        <ellipse
          cx={540}
          cy={1565}
          rx={360}
          ry={102}
          fill="#3D5A80"
          stroke={INK}
          strokeWidth={5}
          opacity={0.92}
        />
        <ellipse
          cx={540}
          cy={1565}
          rx={278}
          ry={74}
          fill="#4D6E99"
          stroke={INK}
          strokeWidth={3}
          opacity={0.78}
        />

        {/* Criado-mudo / estante à direita apoiado no piso */}
        <g>
          <ellipse cx={935} cy={1382} rx={135} ry={16} fill={INK} opacity={0.22} />
          <rect
            x={815}
            y={940}
            width={240}
            height={428}
            rx={10}
            fill="#8C6242"
            stroke={INK}
            strokeWidth={6}
          />
          <line x1={832} y1={1082} x2={1038} y2={1082} stroke={INK} strokeWidth={5} />
          <line x1={832} y1={1224} x2={1038} y2={1224} stroke={INK} strokeWidth={5} />
          <rect x={846} y={992} width={30} height={86} fill="#2A7B88" stroke={INK} strokeWidth={4} />
          <rect x={880} y={1008} width={26} height={70} fill="#E88D67" stroke={INK} strokeWidth={4} />
          <rect x={910} y={984} width={32} height={94} fill="#F4C95D" stroke={INK} strokeWidth={4} />

          {/* Abajur apoiado sobre a estante */}
          <circle cx={935} cy={878} r={160} fill="#F4C95D" opacity={lampHalo * 0.42} />
          <circle cx={935} cy={878} r={96} fill="#F4C95D" opacity={lampHalo} />
          <rect x={911} y={928} width={48} height={12} rx={5} fill="#5C4033" stroke={INK} strokeWidth={4} />
          <rect x={930} y={888} width={10} height={42} fill="#5C4033" stroke={INK} strokeWidth={4} />
          <path
            d="M 899 890 L 971 890 L 955 840 L 915 840 Z"
            fill={mixWarmLamp(w)}
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
        </g>

        {/* Cama de solteiro no plano principal (x=48..782, plano superior do colchão y≈1115..1176) */}
        <g>
          {/* Sombra da cama no piso */}
          <ellipse cx={415} cy={1382} rx={378} ry={22} fill={INK} opacity={0.24} />
          {/* Pés da cama tocando o piso em y=1380 */}
          <rect x={58} y={1290} width={28} height={90} rx={6} fill="#5C3D28" stroke={INK} strokeWidth={5} />
          <rect x={742} y={1290} width={28} height={90} rx={6} fill="#5C3D28" stroke={INK} strokeWidth={5} />

          {/* Cabeceira à esquerda */}
          <rect
            x={48}
            y={930}
            width={38}
            height={388}
            rx={10}
            fill="#7D5438"
            stroke={INK}
            strokeWidth={6}
          />
          <rect
            x={58}
            y={946}
            width={14}
            height={210}
            rx={5}
            fill="#926444"
            opacity={0.55}
          />

          {/* Base de madeira da cama */}
          <rect
            x={86}
            y={1216}
            width={692}
            height={106}
            rx={12}
            fill="#7D5438"
            stroke={INK}
            strokeWidth={6}
          />
          <line x1={94} y1={1252} x2={770} y2={1252} stroke="#5C3D28" strokeWidth={5} opacity={0.65} />

          {/* Colchão creme em 3/4 com superfície superior clara e dobra frontal (y≈1172) */}
          <path
            d={`M 94 1126
                Q 170 1106 230 1114
                Q 283 ${(1116 + irmaDent).toFixed(1)} 348 1114
                Q 445 1112 535 1114
                Q 600 ${(1116 + gutoDent).toFixed(1)} 660 1114
                Q 725 1110 776 1126
                L 776 1218
                Q 435 1226 94 1218 Z`}
            fill="#F4EFE6"
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          {/* Borda frontal do colchão (marca a quina da beira da cama onde os joelhos dobram) */}
          <path
            d={`M 98 1168
                Q 283 ${(1172 + irmaDent * 0.7).toFixed(1)} 420 1170
                Q 600 ${(1172 + gutoDent * 0.7).toFixed(1)} 772 1168`}
            fill="none"
            stroke="#D6CCB9"
            strokeWidth={5}
            strokeLinecap="round"
          />

          {/* Travesseiro à esquerda */}
          <ellipse
            cx={164}
            cy={1108}
            rx={64}
            ry={24}
            fill="#FFFDF8"
            stroke={INK}
            strokeWidth={4.8}
          />

          {/* Cobertor dobrado suavemente sobre os pés da cama */}
          <path
            d="M 664 1114 Q 724 1106 778 1126 L 780 1196 Q 724 1204 668 1192 Q 656 1152 664 1114 Z"
            fill="#2A7B88"
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <path
            d="M 664 1114 Q 722 1122 778 1126 L 778 1142 Q 720 1140 662 1130 Z"
            fill="#226874"
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <path
            d="M 684 1166 Q 726 1172 764 1168"
            fill="none"
            stroke="#226874"
            strokeWidth={4}
            strokeLinecap="round"
          />

          {/* Sombras de contato dedicadas sobre o tampo do colchão */}
          <ellipse
            cx={283}
            cy={1146}
            rx={54}
            ry={12}
            fill={INK}
            opacity={0.18 * iSeat}
          />
          <ellipse
            cx={600}
            cy={1146}
            rx={60}
            ry={13}
            fill={INK}
            opacity={0.2 * gSeat}
          />
        </g>
      </svg>

      {/* Personagens renderizados no mesmo plano 1.0x à frente da cama */}
      {charsNode}
    </AbsoluteFill>
  );

  const fgLayer = (
    <AbsoluteFill>
      <svg
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, overflow: "visible" }}
      >
        {/* Cantos sutis em primeiro plano (1.15x) sem obstruir rostos nem legendas */}
        <path
          d="M -80 1980 L -80 1720 Q 18 1765 36 1980 Z"
          fill="#1B172F"
          stroke={INK}
          strokeWidth={5}
          opacity={0.55}
        />
        <path
          d="M 1160 1980 L 1160 1730 Q 1062 1775 1044 1980 Z"
          fill="#1B172F"
          stroke={INK}
          strokeWidth={5}
          opacity={0.55}
        />

        {/* Partículas sutis de luz quente quando a estrela/abajur aquecem o quarto */}
        {w > 0.05 ? (
          <g fill="#F4C95D">
            {[
              { x: 240, y: 1280, r: 5.5, ph: 0.4 },
              { x: 420, y: 1120, r: 4.5, ph: 1.7 },
              { x: 640, y: 1210, r: 6.0, ph: 2.5 },
              { x: 780, y: 1020, r: 4.2, ph: 3.1 },
              { x: 860, y: 1320, r: 5.0, ph: 4.3 },
            ].map((p, idx) => {
              const py = p.y - ((frame * 0.45 + idx * 14) % 70);
              const px = p.x + Math.sin(frame * 0.05 + p.ph) * 10;
              return (
                <circle
                  key={idx}
                  cx={px.toFixed(1)}
                  cy={py.toFixed(1)}
                  r={p.r}
                  opacity={(0.26 * w * (0.65 + 0.35 * Math.sin(frame * 0.1 + p.ph))).toFixed(3)}
                />
              );
            })}
          </g>
        ) : null}
      </svg>

      {/* Vinheta radial cinematográfica sutil */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            w > 0.3
              ? "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 56%, rgba(20,15,12,0.28) 100%)"
              : "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 54%, rgba(16,14,34,0.34) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );

  return { farLayer, midLayer, fgLayer };
}

function mixWarmLamp(w: number): string {
  // Interpola #E6BD53 -> #FFE38A
  const r = Math.round(lerp(230, 255, w));
  const g = Math.round(lerp(189, 227, w));
  const b = Math.round(lerp(83, 138, w));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
