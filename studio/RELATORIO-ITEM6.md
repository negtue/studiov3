# Item 6 — Ferramenta de montar episódio (roteiro → manifesto)

**Data:** 2026-12-10 · **Base local:** `0d455465` (QA 10 cenários) · **Nada no GitHub**

## Decisões do Adeni (2026-12-10) — as 3 perguntas respondidas

| # | Pergunta | Decisão | Consequência no desenho |
|---|----------|---------|--------------------------|
| a | Como o roteiro entra? | **Modelo/formulário guiado** | A IA escreve a história, então o formulário FORÇA todos os detalhes por linha (falante, cena, humor, elenco, expressão, estrela, prop) + campos da história (regra ≤ 12 palavras, emoção, objeto, moral). Texto anotado solto foi descartado. |
| b | Quem divide os cortes? | **Os limites ficam com o Antigravity** | A ferramenta entrega linhas anotadas + manifesto BASE (cortes = []) e NÃO divide os cortes sozinha. O Antigravity decide onde cada corte começa/termina (plano de cortes) depois de gerar o áudio real. |
| c | Onde roda? | **No Windows do Adeni** | Python só com stdlib (nada para instalar); caminhos com `pathlib`; áudio com `build_audio.py` + `rhubarb.exe` local. Nada aqui depende de ferramentas desta VM em runtime. |

## O que mudou

### Novos arquivos

| Arquivo | O quê |
|---|---|
| `packages/episode-builder/story-form.schema.json` | O formulário guiado (JSON Schema): história + linhas + SFX. |
| `packages/episode-builder/build_manifest.py` (355 linhas) | Validador + gerador, só stdlib. `base`: formulário → manifesto base. `finalize`: base + áudio + plano de cortes → manifesto final. |
| `packages/episode-builder/make_placeholder_audio.py` | Áudio silencioso SÓ para teste visual na VM (ver "Limites honestos"). |
| `packages/episode-builder/carta-esquecida.form.json` | Formulário preenchido da demo. |
| `packages/episode-builder/carta-esquecida.cut-plan.json` | Plano de cortes da demo — o passo do Antigravity, feito aqui como exemplo. |
| `packages/episode-builder/README.md` | Índice do pacote. |
| `docs/ITEM6-FERRAMENTA-EPISODIO.md` | Guia do Antigravity (Windows): passos 1–6, regras do plano de cortes, SFX por história, cenário novo, checklist da história. |
| `public/carta-esquecida/carta-esquecida-base-manifest.json` | Manifesto base gerado (6 linhas, 61 palavras, ~26,15 s estimados). |
| `public/carta-esquecida/audio-manifest.json` | Manifesto do áudio placeholder. |
| `public/carta-esquecida/master.wav` | WAV silencioso (placeholder — refazer no Windows). |
| `public/carta-esquecida/carta-esquecida-manifest.json` | Manifesto final DE TESTE (9 cortes, 26,45 s). |

### Arquivos alterados

| Arquivo | O quê |
|---|---|
| `src/schema/episode.ts` (+224) | `StoryFormSchema`, `EpisodeCutSchema`, `BaseManifestSchema`, `EpisodeManifestSchema`, `SfxTableSchema` (sempre vazia por padrão), enums espelhados no Python. **Fecha o furo antigo: o schema só validava o áudio; agora os cortes são validados.** |
| `src/compositions/PilotoV3.tsx` | `PilotoCut` agora é o `EpisodeCut` do schema; prop `audioDir` (padrão `"piloto"`); prop novo `carta` (envelope desenhado) e `caixa-correio` (nada a desenhar — já existe no cenário bairro); guarda de duração para o clip C42–C46 não disparar em episódio curto. |
| `src/Root.tsx` | Composição `CartaEsquecida` (reutiliza `PilotoV3`, `audioDir: "carta-esquecida"`); manifesto final validado com `EpisodeManifestSchema.parse` na carga. |
| `package.json` | Script `build:carta`. |

### Não mudou

Piloto (manifesto, áudio, vídeo), rigs, cenários, SFX do piloto, `guto/` (legado), GitHub.

## Demo "A carta esquecida" — o teste de ponta a ponta

Formulário → base → áudio placeholder → plano de cortes → final → render:

- 6 falas, 61 palavras, regra "carta esquecida, quando é entregue, acende uma estrela" (8 palavras), emoção saudade, objeto carta, moral em uma frase.
- Manifesto base: 6 linhas, ~26,15 s estimados (palavras ÷ 2,5/s, ritmo do piloto).
- Manifesto final: **9 cortes, 26,45 s, média 2,94 s/corte**; SFX `{events: [], rainLines: []}` (vazio, como manda a regra).
- Cenas: bairro → rua → sala. Linha 4 é o caso narrador fora de cena (Guto narra, só a Vó Dalva aparece); ela cai no neutro, como Mãe/Pai — só Guto e Irma têm o gesto "ouvinte".

## Verificação (evidência)

- **Validador Python — 10 testes de recusa, todos recusando com o motivo certo:** regra com 15 palavras; `sceneId` inexistente (`praia`); linha sem `prop`; `lineId` fora de ordem; corte com buraco; linha sem nenhum corte; corte com cena diferente da linha; último corte fora do fim do áudio.
- **Compatibilidade com o piloto:** os 50 cortes de `piloto-manifest.json` passam nas regras de corte do item 6 (contíguos, 0,0 → 137,304 s = duração do áudio). Achado no caminho: o piloto usa `starState: "normal"` 1 vez (corte 44) — o schema passou a aceitar `"normal"` nos dois validadores em vez de quebrar o piloto.
- **`npm run typecheck`: exit 0.**
- **`npm run qa`: 3/4** — typecheck, rigs-lint 8/8, scenes-png 10/10; media-prova-fase2 falha só porque `prova-fase2.mp4` não existe nesta VM (pré-existente, esperado).
- **Render (cópia de render, com o patch de fonte Arial — nunca enviado):** 7 stills conferidos + vídeo completo `carta-esquecida.mp4` — **794 frames, 26,475 s, 1080×1920 @ 30 fps, H.264 + AAC, 7,8 MB**. Quadros conferidos: Guto no bairro com a caixa de correio e a estrela cinza (apagada); Guto na rua segurando o envelope; Vó Dalva na sala segurando o envelope (linha 4, narrador fora de cena); close final com a **estrela amarela acesa**. Loop frame 0 vs último: 0,20% dos pixels acima do limiar 10 (ruído de encoder; os dois são o StarCloseUp).
- **Áudio do vídeo: silencioso por desenho** (placeholder — ver abaixo).

## O que o Antigravity tem que fazer no Windows

1. Aplicar o patch sobre `7814bd82` + correção do QA (ordem: v1 → formato → coadjuvantes → SFX → cenários → extensões → QA → **item 6**), copiar `public/carta-esquecida/` (o patch não carrega o WAV).
2. Gerar o áudio REAL da demo: `python packages\audio-pipeline\build_audio.py --text "<6 falas juntas>" --voice pt-BR-ThalitaMultilingualNeural --out-dir public\carta-esquecida` (precisa de `tools\rhubarb\rhubarb.exe`). Isso substitui o `master.wav` placeholder e o `audio-manifest.json`.
3. Reescrever o plano de cortes com os WordBoundary reais (se os tempos mudarem) e rodar o `finalize` de novo.
4. `npm run typecheck`, `npm run qa` (esperado 5/5 na máquina dele), `npm run build:carta` e conferir o vídeo com voz.
5. Depois, para a próxima história: preencher um novo `.form.json` (a IA), repetir os passos 2–4. A voz continua parâmetro até o Voice Studio (item 7).

## Limites honestos / pendente

- **O áudio da demo é silencioso.** O edge-tts não alcança os servidores da Microsoft a partir desta VM (erro SSL ao conectar em `speech.platform.bing.com`), então não deu para gerar narração real aqui. As palavras/visemas do teste são estimados (palavras ÷ 2,5/s; viseme pela primeira vogal). Lip-sync real, loudness e a duração final só existem depois do passo 2 no Windows — o vídeo de teste prova encenação, cortes, legendas e estrela, não voz.
- **Os tempos dos cortes são estimados.** Com o áudio real, as janelas das linhas mudam e o plano de cortes precisa ser refeito (é exatamente o passo do Antigravity).
- **Vó Dalva sem gesto "ouvinte"** na linha 4 (só Guto e Irma têm o gesto). Ela fica neutra — funciona, mas é um desenho que falta se o formato quiser reação de ouvinte nela.
- **Legendas batem nas pernas** em alguns quadros da demo (ex.: "Na nossa rua," sobre os pés do Guto), igual ao piloto fora de C42–C46. O passe de câmera por corte do piloto continua pendente.
- A duração real da demo (~26 s) é um pouco maior que o protótipo de ~20 s citado no levantamento — 61 palavras a 2,5/s.
- `make_placeholder_audio.py` é ferramenta de teste da VM; não faz parte do fluxo do Windows.
