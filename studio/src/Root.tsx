import React from "react";
import { Composition } from "remotion";
import cartaEsquecidaManifest from "../public/carta-esquecida/carta-esquecida-manifest.json";
import pilotoManifest from "../public/piloto/piloto-manifest.json";
import provaManifest from "../public/prova/prova-manifest.json";
import relogioParadoManifest from "../public/relogio-parado/relogio-parado-manifest.json";
import sementeManifest from "../public/semente-da-saudade/semente-da-saudade-manifest.json";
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
import { PilotoV3 } from "./compositions/PilotoV3";
import { ProvaFase2, type ProvaSegment } from "./compositions/ProvaFase2";
import {
  CLIP_DURATION_FRAMES,
  RefinamentoCenaTeste,
} from "./compositions/RefinamentoCenaTeste";
import { TechSmokeTest } from "./compositions/TechSmokeTest";
import {
  AudioManifestSchema,
  EpisodeManifestSchema,
  PilotoCutsSchema,
} from "./schema/episode";

const parsedSmoke = AudioManifestSchema.parse(smokeManifest);
const parsedProvaAudio = AudioManifestSchema.parse(provaManifest.audio);
const provaSegments = provaManifest.segments as ProvaSegment[];
const parsedPilotoAudio = AudioManifestSchema.parse(pilotoManifest.audio);
const pilotoCuts = PilotoCutsSchema.parse(pilotoManifest.cuts);
// Item 6 — demo "A carta esquecida": o manifesto FINAL passa pelo schema
// completo (áudio + cortes), não só pelo áudio como o piloto.
// TESTE APENAS (Adeni 2026-12-10): a carta repetiu o clímax de estrela do
// piloto, então NÃO é uma história válida nem modelo para histórias novas
// (registry.json, status "teste"; vídeo carta-esquecida-TESTE). A prova do
// sistema passa a ser "O relógio parado" (abaixo). A composição continua
// aqui e renderizando, para o teste não quebrar.
const parsedCarta = EpisodeManifestSchema.parse(cartaEsquecidaManifest);
// "O relógio parado": primeira história real depois do piloto — regra,
// objeto (relógio da torre) e cenários (praça/sala) diferentes de tudo que
// está no registro; estrela sempre apagada (nunca o clímax). Sem loop de
// estrela: o último quadro volta ao primeiro pelo enquadramento.
const parsedRelogio = EpisodeManifestSchema.parse(relogioParadoManifest);
// "A semente plantada à noite": teste de 20s do sistema (item 6) — história
// nova (regra/objeto/cenários diferentes de tudo no registro), voz real
// Piper local + SFX sintetizados próprios (pa/pássaros/água/pop), estrela
// sempre apagada (nunca o clímax). Sem loop de estrela: o último corte
// volta ao enquadramento da abertura (mesmo zoom/pan, quintal à noite).
const parsedSemente = EpisodeManifestSchema.parse(sementeManifest);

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
const cartaDurationFrames = Math.max(
  30,
  Math.ceil(parsedCarta.audio.durationSec * FPS),
);
const relogioDurationFrames = Math.max(
  30,
  Math.ceil(parsedRelogio.audio.durationSec * FPS),
);
const sementeDurationFrames = Math.max(
  30,
  Math.ceil(parsedSemente.audio.durationSec * FPS),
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
          usePilotoRefinedC42C46: true,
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
      <Composition
        id="CartaEsquecida"
        component={PilotoV3}
        durationInFrames={cartaDurationFrames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          audio: parsedCarta.audio,
          cuts: parsedCarta.cuts,
          audioDir: "carta-esquecida",
        }}
      />
      <Composition
        id="RelogioParado"
        component={PilotoV3}
        durationInFrames={relogioDurationFrames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          audio: parsedRelogio.audio,
          cuts: parsedRelogio.cuts,
          audioDir: "relogio-parado",
          starLoop: false,
        }}
      />
      <Composition
        id="SementeDaSaudade"
        component={PilotoV3}
        durationInFrames={sementeDurationFrames}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          audio: parsedSemente.audio,
          cuts: parsedSemente.cuts,
          audioDir: "semente-da-saudade",
          starLoop: false,
        }}
      />
    </>
  );
};
