# Ferramenta de montar episódio — item 6 (roteiro → manifesto)

> **Decisões do Adeni (2026-12-10, valem para todo episódio novo):**
> (a) a entrada é um **modelo/formulário guiado** — a IA escreve a história,
> então o formulário força todos os detalhes por linha; (b) os **limites dos
> cortes ficam com o Antigravity** — a ferramenta NÃO divide os cortes
> sozinha; (c) tudo roda no **Windows do Adeni** (onde está o `rhubarb.exe`).

> **A demo "A carta esquecida" é TESTE APENAS (Adeni 2026-12-10).** Ela
> repetiu o clímax de estrela do piloto, então NÃO é uma história válida
> entregue e NÃO serve de modelo para histórias novas — está marcada com
> status `"teste"` no `registry.json` e o vídeo dela se chama
> `carta-esquecida-TESTE.mp4`. A composição continua renderizando (para o
> teste não quebrar), mas ninguém deve copiar a história, a regra ou o
> final dela. **A prova do sistema agora é "O relógio parado"**
> (`packages/episode-builder/relogio-parado.form.json` + composição
> `RelogioParado`): regra, objeto mágico (relógio da torre) e cenários
> (praça/sala) diferentes de tudo no registro, estrela sempre apagada.

## O que a ferramenta faz — e o que ela NÃO faz

> **Antes de qualquer história nova, ler `docs/REFERENCIAS-FORMATO.md`**
> (o playbook do formato — Vitinho + rede de referências). O checklist da
> seção 6 daquele documento é obrigatório: premissa, regra, objeto,
> virada, pergunta final, cenários e SFX são validados contra o registro
> de histórias (`registry.json`) — uma história que repete outra é
> RECUSADA, não só avisada. A estrela é identidade do Guto, não clímax:
> o piloto e a demo já repetiram o final "a estrela acende/apaga", e a
> próxima história com clímax de estrela é recusada.

| Passo | Quem faz | Ferramenta |
| --- | --- | --- |
| 1. História no formulário | IA (guiada pelo formulário) | `packages/episode-builder/story-form.schema.json` |
| 2. Formulário → manifesto BASE | `build_manifest.py base` | Valida tudo, estima durações, **cortes = []** |
| 3. Áudio real (voz + visemas) | Antigravity, no Windows | `packages/audio-pipeline/build_audio.py` (edge-tts + `tools/rhubarb/rhubarb.exe`) |
| 4. Plano de cortes | **Antigravity decide os limites** | `*.cut-plan.json` (regras abaixo) |
| 5. Base + áudio + plano → manifesto FINAL | `build_manifest.py finalize` | Valida cortes, áudio e SFX; é o que o Remotion lê |
| 6. Render | `npm run build:<episodio>` | Composição registrada em `src/Root.tsx` |

A ferramenta **não** decide cortes, **não** escolhe voz (parâmetro — Voice
Studio é o item 7), **não** inventa SFX e **não** toca no piloto.

## Passo 1 — preencher o formulário

O formulário é um JSON que segue `story-form.schema.json`. Campos da história:

| Campo | Regra |
| --- | --- |
| `episodeId` | slug minúsculo com hífens (`carta-esquecida`). Vira a pasta em `public/`. |
| `title` | título de trabalho (não é o título do vídeo). |
| `story.rule` | a regra mágica em **uma frase, no máximo 12 palavras**. Tem que ser diferente da regra de toda história do registro. |
| `story.premissa` | a história em **uma frase** (1–140 caracteres) — o que acontece, com quem, onde. Diferente de toda premissa registrada. |
| `story.virada` | a revelação que reenquadra tudo (1–140 caracteres). Sem virada, a história é só a regra dita. |
| `story.perguntaFinal` | a pergunta direta ao espectador no fechamento (1–120 caracteres). |
| `story.emotion` | vergonha, luto, medo, saudade, aparencia, culpa ou amor-nao-dito. |
| `story.object` | objeto físico visível que carrega a regra (carta, relógio, porta, semente…). **Diferente do objeto de toda história do registro — e NÃO pode ser a estrela** (identidade do Guto, não objeto mágico; ver `docs/REFERENCIAS-FORMATO.md`, seção 0). |
| `story.moral` | a moral em uma frase só. |
| `story.protagonist` / `story.narrator` | quase sempre `guto` (ele é protagonista e narrador; os outros são coadjuvantes). |
| `voice` | **parâmetro** — pode ficar vazio até o Voice Studio (item 7). Ex. do piloto: `mixed(pt-BR-ThalitaMultilingual + pt-BR-Francisca)`. |
| `lines[]` | as falas, na ordem, `lineId` sequencial a partir de 1. |

Cada fala tem **todos** os campos obrigatórios (o validador recusa se faltar um):

| Campo | Valores | Nota |
| --- | --- | --- |
| `speaker` | id de personagem com rig | quem fala/narra a fala. |
| `text` | 1–200 caracteres | a fala exata, como vai ser narrada. |
| `sceneId` | 1 dos 10 cenários | se a história pedir um lugar novo, ver "cenário novo" abaixo — não inventar id. |
| `mood` | `warm` (dia), `night` (noite), `tense` (tensão) | luz/atmosfera — não confundir com expressão. |
| `cast` | 1–2 personagens | quem está **em cena**. O falante pode não estar no elenco: é o narrador fora de cena (Guto narra, outro personagem aparece e ouve). |
| `expression` | neutro, feliz, triste, medo, surpresa, choro, tensao, culpa, carinho | rosto do personagem em cena. |
| `starState` | acesa, apagada, tremendo, gigante, normal | estado da estrela no peito do Guto. |
| `prop` | none, close_estrela, bolo, bolo_queimado, cobertor, cartaz, carta, carta-aberta, caixa-correio | adereço. `caixa-correio` já existe no cenário bairro. **Prop novo = desenho novo** em `DiegeticProp` (`src/compositions/PilotoV3.tsx`). |
| `acao` | 1–120 caracteres | **AÇÃO VISÍVEL na tela nesta fala** — o que o personagem faz, o que muda, o que aparece. Regra do Vitinho: tudo que é falado tem que acontecer. Sem `acao` o formulário é recusado. |
| `sfx` | `{events: [], rainLines: []}` | **começa sempre vazio** — ver "SFX" abaixo. |

Exemplo preenchido: `packages/episode-builder/relogio-parado.form.json`
("O relógio parado", 6 falas, 65 palavras). A demo anterior,
`packages/episode-builder/carta-esquecida.form.json` ("A carta esquecida",
6 falas, 61 palavras), é **teste apenas** — ver o aviso no topo deste
documento; não usá-la como modelo de história nova.

## Passo 2 — gerar o manifesto base

No PowerShell, dentro de `studio/`:

```powershell
python packages\episode-builder\build_manifest.py base `
    packages\episode-builder\carta-esquecida.form.json `
    --out public\carta-esquecida\carta-esquecida-base-manifest.json
```

Saída esperada: `OK base: carta-esquecida | 6 linhas, 61 palavras, ~26.15s estimados`.

**O passo `base` valida a história contra o registro**
(`packages/episode-builder/registry.json`, ao lado do script): premissa,
regra mágica, objeto mágico e conjunto de cenários têm que ser diferentes
dos registrados — e o clímax não pode ser de novo a estrela acendendo /
apagando. Se repetir, o script RECUSA e diz o quê (ex.: "objeto mágico
repetido: 'estrela' já é o objeto de 'piloto-v3'"). Use
`--skip-registry-check` só para revalidar uma história que já está no
registro. Depois de aprovada e renderizada, registrar a história:

```powershell
python packages\episode-builder\build_manifest.py register `
    packages\episode-builder\<nova>.form.json
```

Isso acrescenta a entrada ao `registry.json` (premissa, regra, objeto,
cenários, cenário principal, elenco, SFX) — a próxima história já é
validada contra ela.

O manifesto base traz cada linha com `estimatedDurationSec` (palavras ÷ 2,5/s,
ritmo medido no piloto) e `estimatedStartSec`/`estimatedEndSec` — **só para
escrever o plano de cortes**. O tempo real vem do áudio do passo 3. Os
cortes vêm como `[]` com `status: "base — cortes pendentes (Antigravity)"`.

Se o formulário estiver errado, o script recusa e diz o campo (ex.: regra
com mais de 12 palavras, cena inexistente, campo obrigatório faltando).

## Passo 3 — áudio no Windows (Antigravity)

```powershell
python packages\audio-pipeline\build_audio.py `
    --text "Na nossa rua, a caixa de correio estava fechada há anos. Hoje eu abri. ..." `
    --voice pt-BR-ThalitaMultilingualNeural `
    --out-dir public\carta-esquecida
```

Isso gera `public\carta-esquecida\master.wav` (48 kHz, mono, normalizado
em −15 LUFS) e `audio-manifest.json` com `words` (WordBoundary do edge-tts)
e `visemes` (Rhubarb). O `rhubarb.exe` tem que estar em
`tools\rhubarb\rhubarb.exe` — é o mesmo que o piloto usa; sem ele o script
para com erro claro. **Não regenerar o áudio do piloto**: o
`public\piloto\master.wav` não é tocado por este passo.

Na VM de testes o edge-tts não alcança os servidores da Microsoft, por
isso a demo foi testada com um áudio placeholder silencioso
(`make_placeholder_audio.py`) — **nunca usar esse placeholder como
narração**; ele só serve para o render de teste mostrar legendas e cortes.

## Passo 4 — plano de cortes (Antigravity decide)

Com os `words` reais em mãos, escrever `*.cut-plan.json`:

- Cortes **contíguos**: o fim de um é o início do próximo, sem buraco nem
  sobreposição. O primeiro começa em `0.0`; o último termina no fim do
  áudio (tolerância 0,5 s).
- **Toda linha tem pelo menos 1 corte.** Linhas longas se dividem em 2
  cortes (como o piloto: a linha 1 virou os cortes 1 e 2) — o corte pode
  cair no meio da frase.
- `sceneId`, `speaker`, `expression` e `starState` do corte têm que ser
  **iguais aos da linha**. O `prop` pode mudar no meio da linha (ex.: um
  corte com `close_estrela` e o seguinte com `none`).
- Duração-alvo por corte: ~2–3,5 s (piloto: média 2,75 s).
- Zoom: plano normal `1.0 → 1.12` (push-in lento); close (rosto/estrela)
  `1.35 → 1.65`. Não passar de ~2,9 sem motivo (os closes C43–C45 do
  piloto precisaram baixar o zoom para a legenda não bater nas pernas).
- **Reenquadramento (legenda fora das pernas):** quando a legenda cobre
  as pernas do personagem, reenquadrar o corte — `panXStart/panXEnd` e
  `panYStart/panYEnd` (px do palco) + `zoomStart/zoomEnd` — até os pés
  ficarem acima da banda da legenda (glifos y≈1505–1547; pés em tela
  ≤ ~1460). Regras: zoom **nunca abaixo de 1.0** (a camada far deixaria
  de cobrir o quadro); **nunca levantar o personagem** (levantar fez os
  pés saírem do chão no piloto — os pés flutuam). Close pode manter a
  legenda na barriga com `panY` pequeno/negativo (C8–C9 da demo).
  Verificado por quadro, não por intuição. **O `finalize` impõe isso em
  código** (`check_cut_caption_safety`, espelho de
  `checkCutCaptionSafety` em `src/schema/episode.ts`): zoom < 1.0 ou pés
  dentro da banda da legenda = recusa; sem `panY` explícito = aviso
  (legenda não verificada). A conta é
  péNaTela = 960 + (1645 − 960 − panY) × zoom, e o panY mínimo para um
  zoom é 685 − 528/zoom (ex.: zoom 1,35 → panY ≥ 294).
- **Enquadramento opcional por corte:** `pose` (`stand`/`walk`/`sit`),
  `gesture` (sobrescreve o gesto derivado: `aponta`, `segura`,
  `maos-peito`, `maos-rosto`, `abre`, `ouvinte`…), `propAnim`
  (`none`/`emerge` — o prop nasce pequeno junto ao cenário e viaja até a
  mão). Nem todo rig desenha todos os gestos: o que não tem desenho cai
  no neutro. Novo prop (`carta-aberta`, etc.) = novo desenho no
  `DiegeticProp` (`PilotoV3.tsx`) — avisar no `_nota` do cut-plan.
- `rain: true` só nas linhas de chuva da tabela de SFX.

Exemplo: `packages/episode-builder/carta-esquecida.cut-plan.json`
(9 cortes, média 2,94 s).

## Passo 5 — manifesto final + render

```powershell
python packages\episode-builder\build_manifest.py finalize `
    public\carta-esquecida\carta-esquecida-base-manifest.json `
    --audio public\carta-esquecida\audio-manifest.json `
    --cut-plan packages\episode-builder\carta-esquecida.cut-plan.json `
    --out public\carta-esquecida\carta-esquecida-manifest.json
```

O `finalize` valida tudo de novo (cortes contíguos, cobertura das linhas,
janelas das palavras dentro do áudio, enums) e recusa com o motivo se
algo estiver errado. O manifesto final tem o mesmo formato do piloto
(`{audio, cuts, sfx, stats}`) e passa também pelo schema TypeScript
(`EpisodeManifestSchema`, `src/schema/episode.ts`) — antes do item 6, o
schema só validava o áudio e os cortes não eram validados.

Para renderizar, registrar a composição em `src/Root.tsx` (ver
`CartaEsquecida`, que reutiliza `PilotoV3` com `audioDir`) e rodar:

```powershell
npm run typecheck
npm run qa
npm run build:relogio # npx remotion render src/index.ts RelogioParado out/relogio-parado.mp4
npm run build:carta   # TESTE APENAS — out/carta-esquecida-TESTE.mp4
```

## Regra: tudo que é falado tem que acontecer na tela

Princípio do Vitinho (Adeni 2026-12-10): no vídeo de referência, **tudo
que é falado acontece** — seta, balão, mentira tentada, tudo aparece na
tela. Narração sem ilustração não é o formato. Cada linha do formulário
tem o campo obrigatório **`acao`** (1–120 caracteres): a ação visível na
tela naquela fala — o que o personagem FAZ, o que muda na tela, o que
aparece. O formulário sem `acao` é recusado pelo validador.

Checklist por linha (antes de enviar o formulário):

1. O que o personagem faz com o corpo? (aponta, abre, segura, caminha,
   aperta contra o peito…)
2. O que muda no cenário ou no objeto? (caixa trancada → aberta, carta
   fechada → aberta, estrela apagada → acesa…)
3. O que APARECE que antes não estava? (a carta saindo da caixa, o
   cadeado na porta…)
4. Se a fala é uma reação (ler, tremer, se surpreender): a reação está
   no rosto E no corpo, não só na legenda?
5. Se a fala diz que alguém vai a algum lugar ("levei até a casa dela"):
   o personagem está se MOVENDO (pose `walk`), não parado?

Quem decide os cortes (Antigravity) encena a `acao` de cada linha nos
cortes dela, com os campos opcionais do Passo 4 (`pose`, `gesture`,
`propAnim`, `panX`/`panY`). A revisão é por quadro: para cada linha,
abrir o quadro do meio do corte e conferir se a ação está visível.

## SFX — por história, nunca global

A tabela `sfx` do formulário começa vazia. Para cada história, criar uma
tabela nova com **só os sons que a história pede** (ver
`packages/audio-pipeline/remix_sfx.py` e o padrão do piloto): chuva só se
a história tem chuva, trovão só quando a história fala de trovão, porta
só quando alguém entra/sai, sino só quando a estrela acende. **Nunca
copiar a tabela do piloto.** Sons disponíveis em
`packages/audio-pipeline/sfx/` (chuva, trovao, porta, estrela, whoosh).
Sem som novo na biblioteca, o passo é: baixar o som, colocar na pasta,
adicionar a linha na tabela.

## Se a história pedir um cenário novo

Não inventar `sceneId`. Criar o cenário no padrão S2 antes de preencher o
formulário:

1. `public/scenes/<novo>/far.png` — 1080×1920, cores chapadas, contorno
   INK `#140F0C`, sem gradiente, linha de chão por volta de y=1368, centro
   livre para o personagem. (Os 10 atuais foram desenhados em SVG e
   exportados; ver `scenes-work/`.)
2. Registrar em `SCENE_IDS` / `SCENE_LABELS` e no `buildSceneLayers`
   (`src/scenes/index.tsx`): mid prop e fg framing, se houver.
3. Rodar `npm run qa` — o `scenes-png` tem que mostrar o novo total
   (ex.: 11/11).
4. Se o Guto andar pelo cenário, criar extensões lado a lado no padrão de
   `docs/EXTENSOES-CENARIOS.md` (trechos 1080×1920, mesmo céu e mesma
   faixa de chão, sobreposição de 2 px na costura).

## Checklist da história (playbook do formato — obrigatório)

O checklist completo está em **`docs/REFERENCIAS-FORMATO.md`, seção 6** —
é o documento que o Antigravity usa para criar histórias, destilado do
Vitinho e da rede de referências. Resumo do que o formulário e o
validador impõem em código:

1. Uma emoção virou um objeto físico visível — **diferente do objeto de
   toda história registrada, e nunca a estrela**?
2. A regra cabe em uma frase de até 12 palavras, com custo e exceção — e
   é diferente de toda regra registrada?
3. A premissa (uma frase) é diferente de toda premissa registrada? Tem
   virada que reinterpreta tudo e pergunta final ao espectador?
4. O conjunto de cenários é diferente do de toda história registrada — e
   o cenário nasceu da história?
5. 2–3 exemplos provam a regra antes do drama; o Guto paga um preço pessoal?
6. Um incidente concreto quebra a rotina; a jornada tem ~3 obstáculos?
7. O fim reinterpreta a regra (não só explica), com clímax em close, moral
   em uma frase e botão íntimo?
8. Último quadro igual ao primeiro (loop)? Legenda de 1–4 palavras?
9. **Princípio da variedade:** formato igual, história outra — premissa,
   situação, personagens, regra mágica, objeto mágico e cenários
   diferentes do vídeo anterior. Validado contra o `registry.json`.
10. Cada fala tem uma `acao` visível (ver o vocabulário em
    `src/engine/staging.ts` / `staging-map.json`)?

## Demo "A carta esquecida" — TESTE APENAS (não usar como modelo)

A demo da carta repetiu o clímax de estrela do piloto (Adeni 2026-12-10)
e foi rebaixada a **teste**: está com status `"teste"` no `registry.json`,
o vídeo se chama `carta-esquecida-TESTE.mp4` e os arquivos abaixo continuam
existindo só para o teste não quebrar. **A prova do sistema é "O relógio
parado"** — ver os arquivos correspondentes (`relogio-parado.form.json`,
`relogio-parado.cut-plan.json`, `public/relogio-parado/`, composição
`RelogioParado`, script `build:relogio`).

| Arquivo | O quê |
| --- | --- |
| `packages/episode-builder/story-form.schema.json` | o formulário (JSON Schema) |
| `packages/episode-builder/registry.json` | o registro de histórias (anti-repetição: premissa, regra, objeto, cenários) |
| `packages/episode-builder/staging-map.json` | o vocabulário narração → encenação (espelho de `src/engine/staging.ts`) |
| `docs/REFERENCIAS-FORMATO.md` | o playbook do formato (Vitinho + rede) — checklist obrigatório da história |
| `packages/episode-builder/carta-esquecida.form.json` | formulário preenchido (TESTE — não usar como modelo) |
| `packages/episode-builder/carta-esquecida.cut-plan.json` | plano de cortes (exemplo do passo do Antigravity) |
| `packages/episode-builder/build_manifest.py` | validador + gerador (base/finalize) |
| `packages/episode-builder/make_placeholder_audio.py` | áudio silencioso SÓ para teste na VM |
| `public/carta-esquecida/carta-esquecida-base-manifest.json` | manifesto base gerado |
| `public/carta-esquecida/carta-esquecida-manifest.json` | manifesto final (de teste — com áudio placeholder) |
| `public/carta-esquecida/audio-manifest.json` | manifesto do áudio placeholder |
| `public/carta-esquecida/master.wav` | WAV silencioso (placeholder — refazer no Windows) |
| `src/compositions/PilotoV3.tsx` | `audioDir`, prop `carta`, guarda do clip C42–C46 |
| `src/Root.tsx` + `package.json` | composição `CartaEsquecida`, script `build:carta` |
