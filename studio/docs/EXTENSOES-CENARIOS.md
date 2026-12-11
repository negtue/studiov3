# Extensões de cenário — caminhada (WalkStrip)

Quando a história mostra o Guto **andando** pela cidade, pelo bairro ou
pela praça, o fundo não pode ficar parado: os prédios/casas/árvores
precisam passar. Este sistema monta uma rua longa com vários trechos
(`far.png`) lado a lado e faz a câmera acompanhar o Guto enquanto ele anda.

## O que existe hoje

| Cenário | Trechos (em ordem) | O que muda |
| --- | --- | --- |
| `praca` | `praca` (base) → `praca-b` | O mesmo banco no mesmo lugar, árvores/flores diferentes, sem chafariz: a caminhada passa duas vezes pelo mesmo banco (o dia recomeça) |
| `cidade` | `cidade` (base) → `cidade-b` → `cidade-c` | Prédios diferentes: alturas, cores, janelas, toldo/loja |
| `bairro` | `bairro` (base) → `bairro-b` → `bairro-c` | Casas diferentes: telhado, formato, porta/janela, árvore/cerca |

Os trechos são **extensões**, não cenários novos: não entram em `SceneId`,
`SCENE_IDS` nem `SCENE_LABELS`. O registro fica em `SCENE_EXTENSIONS`
(`src/scenes/index.tsx`): a primeira entrada é sempre o `far.png` base, e as
seguintes são as extensões na ordem da caminhada.

```
SCENE_EXTENSIONS = {
  cidade: [
    { id: "cidade",   farPng: "scenes/cidade/far.png" },
    { id: "cidade-b", farPng: "scenes/cidade/ext/cidade-b.png" },
    { id: "cidade-c", farPng: "scenes/cidade/ext/cidade-c.png" },
  ],
  bairro: [
    { id: "bairro",   farPng: "scenes/bairro/far.png" },
    { id: "bairro-b", farPng: "scenes/bairro/ext/bairro-b.png" },
    { id: "bairro-c", farPng: "scenes/bairro/ext/bairro-c.png" },
  ],
}
```

## Como funciona (`src/scenes/WalkStrip.tsx`)

- O fundo é uma faixa (`flex`, lado a lado) com um `Img` por trecho.
  Cada trecho tem 1080px de largura; trechos vizinhos se sobrepõem 2px
  (`WALK_SEGMENT_OVERLAP_PX`) para não aparecer fresta subpixel na costura.
- A faixa inteira vai para a camada **far** do `Camera25D` (parallax 0.6×).
  O `panX` vai de 0 até o fim da faixa, linear, sem saltos.
- O `mid` (`renderMidProp`) fica na camada **mid** (parallax 1.0×): os
  adereços (hidrante, caixa de correio) passam mais rápido que o fundo,
  como na vida real.
- O Guto fica na camada **mid**, centralizado (left 260, bottom 260,
  560×860 — igual ao piloto), com `pose="walk"`. Ele é contra-transladado
  por `+panX`, então fica parado no centro enquanto o mundo passa atrás.
- O `fg` (`renderFgFraming`: folhas dos cantos) é um overlay **fixo** fora
  do `Camera25D` — se fosse com a câmera, as folhas voariam para fora do
  quadro num pan longo.
- Piscada periódica no mesmo padrão do piloto (fecha 0.14s a cada 3.5s).

## Showcase

`src/compositions/WalkShowcase.tsx` + `WalkShowcaseCidade` /
`WalkShowcaseBairro` em `src/Root.tsx`: cada um é uma caminhada de 6s
(180 frames) atravessando base + b + c. Para ver:

```
npx remotion still WalkShowcaseCidade --frame=0
npx remotion still WalkShowcaseCidade --frame=90
npx remotion still WalkShowcaseBairro --frame=0
```

## Como criar um NOVO trecho de extensão

1. **Desenhe um `far.png` novo** no mesmo estilo S2 dos cenários
   (cores chapadas, traço INK `#140F0C`, sem gradiente, 1080×1920).
   Reaproveite o SVG do trecho base como ponto de partida e troque os
   prédios/casas (fontes em `~/workspace/scenes-work/` no fluxo do lote
   de cenários; exportar para PNG 1080×1920 RGB).
2. **Regras de alinhamento** (sem elas a costura aparece):
   - Mesmo céu (`#A8D1E3`) em todos os trechos.
   - Mesma faixa de chão na mesma altura: cidade tem calçada y=1230–1368
     e rua y=1368–1920; bairro tem grama y=1230–1368 e calçada y=1368–1920.
     Não mude esses `y` — é o que faz a rua continuar reta.
   - Bordas neutras: não corte prédio/casa/janela no meio da borda
     esquerda ou direita do trecho. Deixe céu/chão na borda, ou um
     prédio que começa/termina limpo. Um prédio cortado na borda vira
     um "prédio partido" quando o trecho seguinte entra.
   - Cidade: os traços da faixa da rua seguem um ritmo de 385px entre
     centros (base: x=80/465/850; b: 155/540/925; c: 230/615/1000).
     Continue o ritmo no trecho novo para a faixa não "pular".
3. **Salve** em `public/scenes/<cenario>/ext/<id>.png`
   (ex.: `public/scenes/cidade/ext/cidade-d.png`).
4. **Registre** em `SCENE_EXTENSIONS` (`src/scenes/index.tsx`): acrescente
   `{ id: "cidade-d", farPng: "scenes/cidade/ext/cidade-d.png" }` no fim
   da lista do cenário (a ordem da lista é a ordem da caminhada).
5. **Use na caminhada**: o `WalkStrip` já pega todos os trechos da lista
   por padrão. Se quiser só alguns, passe `segments={["cidade", "cidade-d"]}`.

## Como escolher a duração da caminhada

- O `WalkStrip` recebe `durationInFrames` (padrão: 180 = 6s a 30fps).
- Regra prática: **~2s por trecho** (60 frames por trecho) é um ritmo
  confortável de caminhada. 3 trechos → 6s (180 frames).
  Mais trechos → some 60 frames por trecho extra.
- Se a caminhada ficar rápida demais (o Guto "corre"), aumente os frames;
  se ficar arrastada, diminua. A velocidade do pan é linear, então dobrar
  os frames reduz a velocidade do fundo pela metade.
- O `WalkShowcase` usa 180 frames. Para um uso numa história, monte a
  composição com a duração que o roteiro pedir e passe
  `durationInFrames` no `WalkStrip`.

## Caminhada dentro de um episódio (corte com pose "walk")

Desde "O relógio parado", um corte com `pose: "walk"` num cenário com
extensões NÃO anda no lugar: o `PilotoV3` renderiza esse corte com o
`WalkStrip` dentro de uma `<Sequence>` (o frame local da Sequence é o
frame da caminhada), com o `zoom`/`panY` do corte (mesma regra de legenda
fora das pernas dos cortes normais) e a legenda por cima. Regras:

- Só vale para o Guto sozinho em cena (o `WalkStrip` só desenha o Guto);
  qualquer outro elenco cai no caminho normal (pose walk, cenário parado).
- O `panX` do corte fica em `0 → 0`: o pan é do próprio `WalkStrip`.
- O gesto do corte deve ser `"none"` (braços balançando com a passada);
  sem ele, o gesto derivado de quem fala (`"abre"`) trava os braços
  abertos enquanto as pernas andam.
- A duração do corte é a duração da caminhada: ~2s por trecho
  (a caminhada da praça tem 2 trechos e 4,8s no plano de cortes do
  relógio). O relógio da história (`clockRunning`) passa pelo corte
  como nos cortes normais.
- Isso resolve a lacuna 4 do vocabulário de encenação
  ("andar-com-cenário-rolando", agora ação `andar-com-cenario-rolando`
  em `src/engine/staging.ts` / `staging-map.json`).

## O que NÃO fazer

- Não registre extensão como `SceneId` — extensão não é cenário
  standalone e não aparece no `KitShowcase` nem no seletor de cenários.
- Não mude o `far.png` base de um cenário para criar uma extensão —
  o base continua sendo o primeiro trecho.
- Não coloque o Guto andando fora do `WalkStrip` copiando o pan à mão:
  o contra-translate e o parallax já estão resolvidos lá.
