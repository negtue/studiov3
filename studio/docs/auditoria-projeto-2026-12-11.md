# Auditoria do projeto studiov3 — somente leitura

**Data:** 2026-12-11 04:30 -03 · **Escopo:** `~/workspace/studiov3-fix` (o `studio/`)
**Método:** leitura de código + `tsc --noEmit` + `build_manifest.py finalize` (saída em `/tmp`) + auditoria dos 4 manifestos com script + medição de pés/legenda em quadros do vídeo da semente. **Nenhum arquivo do projeto foi alterado.**

**Base:** `tsc` exit 0 · QA 3/4 (só `media-prova-fase2` ausente na VM, esperado) · `staging --check` OK (23 chaves iguais TS/JSON) · diff fix × render: só os 3 patches conhecidos (ProvaRosto, `Root.tsx`, Arial em `Subtitles.tsx`) — sem deriva oculta.

---

## (a) Resumo — os 10 achados mais importantes

| # | Sev. | Achado |
|---|---|---|
| 1 | **CRÍTICO** | **Qualquer episódio com mais de 113,5 s injeta a cena C42–C46 do piloto** (Guto e Irma sentados no quarto) no meio do vídeo — o `PilotoV3` delega os frames 3406–3790 ao `RefinamentoCenaTeste` sem checar qual episódio está renderizando. A próxima história de ~2:30 vai quebrar. |
| 2 | **ALTO** | **`MaeRig` sentando aplica a rotação sagital 76°/−86° no plano frontal** — as coxas cruzam no centro do corpo. É exatamente o bug que o comentário do `GutoRig` proíbe. Latente: nenhum manifesto senta a Mãe ainda. |
| 3 | **ALTO** | **O manifesto do relógio diverge do seu cut-plan**: os cortes 1–2 perderam a câmera desenhada (zoom 1,32–1,38, pan 190–210/310–341 no cut-plan; 1,3/0/280 no manifesto). A fonte da verdade e o artefato entregue não batem. |
| 4 | **ALTO** | **O piloto passa fora da validação**: `Root.tsx` faz `as PilotoCut[]` em vez de `parse`, e o QA não roda `finalize`. Resultado: o piloto viola as próprias regras do projeto sem ninguém avisar — média 2,75 s/corte (K2 pede 1,5–2 s), 29/50 cortes parados com mais de 2,5 s, 11 pares de tremida. |
| 5 | **ALTO** | **`feetScreenY` erra de verdade — medido nos quadros**: os pés reais estão em palco y≈1562–1570, não 1645. O erro é ~125 px em zoom 1,57 e ~261 px em zoom 7,45 (não 860 px como o diagnóstico anterior afirmou). Acima de zoom ~1,35 o validador **aprova** cortes com os pés dentro da banda da legenda. |
| 6 | **MÉDIO** | **`finalize` avisa tremida em C1/C2 e C15/C16 da semente, mas o `PilotoV3` trata esses pares como take contínuo** (`skipEntrance=True`, medido). Builder e renderer discordam — o aviso vira ruído e vai ser ignorado quando for real. |
| 7 | **MÉDIO** | **"ouvinte" só é desenhado por 2 dos 9 rigs** (Guto e Irma). `rigMotion` não tem case para `ouvinte`/`acolhe`/`mao-estrela`/`recolhido` — Pai, Vó, Support e Gutos adultos caem no neutro. O `STAGING_MAP` marca "ouvir" como `supported`, o que é falso para 7 rigs. |
| 8 | **MÉDIO** | **`rain` é metadado morto**: obrigatório no schema, lido por ninguém. A chuva visual no quarto é incondicional (todo corte de quarto chove na janela, mesmo com `rain:false`); a chuva do áudio vem de uma lista hardcoded no `remix_sfx.py`. |
| 9 | **MÉDIO** | **Não existe mixer genérico de SFX**: `remix_sfx.py` é todo hardcoded para o piloto (caminho do manifesto, `SFX_EVENTS`, `RAIN_LINES`, níveis só dos 5 sons). A tabela SFX validada pelo `finalize` nunca é consumida — cada história nova precisa de um script de áudio próprio. |
| 10 | **MÉDIO** | **`story-form.schema.json` está desatualizado**: falta o humor `noite`, os 5 props da semente, `starState: normal` e os 4 SFX novos. O contrato do formulário rejeitaria um formulário válido de história nova. |

Total: **23 achados — 1 crítico, 4 altos, 10 médios, 8 baixos.**

---

## (b) Tabela de achados

### Crítico

| # | Local | Evidência | Correção sugerida |
|---|---|---|---|
| C1 | `src/compositions/PilotoV3.tsx:766-779` + `src/compositions/RefinamentoCenaTeste.tsx:39-40` | O guarda da delegação é só `durationInFrames > CLIP_START_FRAME (3406) && frame in [3406, 3791)` — **não há checagem de episódio**. Qualquer episódio com `durationInFrames > 3406` (≈113,5 s) renderiza a cena do quarto do piloto em 113,5–126,4 s, com tempos hardcoded (`CUT_BOUNDARIES`, `segU(..., 125.65, 125.9)`). O formato Vitinho é ~2:30 (4500 frames) — a próxima história longa vai quebrar. Bônus: o frame 3405 (1º frame de C42, início 113,5 s) escapa da delegação e renderiza pelo caminho normal — 1 frame de pop na fronteira C41→C42. | Passar um `episodeId` (ou `clip?: {start, duration}`) ao `PilotoV3` e só delegar quando for o piloto; ou derivar o intervalo dos cortes C42–C46 do manifesto em vez de constantes. Corrigir o off-by-one (3405 vs 3406). |

### Alto

| # | Local | Evidência | Correção sugerida |
|---|---|---|---|
| A1 | `src/rigs/MaeRig.tsx:126-128` (pernas no `else` do `kneelFront`) | `legL = pose === "sit" ? 76 : ...`, `kneeL = -86`, aplicados como `rotate(${legL})` no plano frontal — não há branch `sitFront` como em `GutoRig`/`IrmaRig`. O comentário do `GutoRig` diz literalmente que esses ângulos "são sagitais e NÃO podem ser aplicados como rotação no plano frontal — girar 76° aqui cruzaria as coxas". Latente: nenhum manifesto usa `mae` + `sit` ainda. | Copiar o desenho de sentar frontal do `GutoRig`/`IrmaRig` (pernas encurtadas, rotações ±30°) para a `MaeRig`; idealmente, extrair um componente `SeatedLegs` compartilhado. |
| A2 | `packages/episode-builder/relogio-parado.cut-plan.json` × `public/relogio-parado/relogio-parado-manifest.json` | `finalize` regenerado em `/tmp` diverge do manifesto entregue nos cortes 1–2: cut-plan tem zoom 1,32–1,36→1,36–1,38, panX 190–210, panY 310–341; o manifesto tem zoom 1,3, panX 0, panY 280. Semente e carta regeneram byte-idênticas — só o relógio diverge. O manifesto perdeu a câmera desenhada da abertura. | Re-rodar `finalize` do cut-plan atual e re-renderizar; depois, incluir a checagem "manifesto == finalize(cut-plan)" no QA. |
| A3 | `src/Root.tsx:31-32` + `packages/qa/run_qa.mjs` | O piloto é carregado com `pilotoManifest.cuts as PilotoCut[]` — **sem** `EpisodeManifestSchema.parse` (carta, relógio e semente passam pelo `parse`). O QA não roda `finalize` nem valida manifestos. Medido no piloto: média 2,75 s/corte; 29/50 cortes parados >2,5 s (máx 4,2 s, corte 31); 11 pares de tremida (2→3, 17→18, 19→20, 24→25, 29→30, 33→34, 36→37, 39→40, 40→41, 44→45, 46→47); 50/50 cortes sem `panY` (legenda não verificada); 0 cortes de caminhada. As regras existem mas não são aplicadas ao episódio principal. | Parsear o piloto com o schema no `Root.tsx`; rodar `finalize` (ou um `audit-manifest`) sobre todos os manifestos no QA; tratar os avisos K2/tremida do piloto como trabalho pendente documentado, não como silêncio. |
| A4 | `src/schema/episode.ts:FEET_STAGE_Y=1645`, `feetScreenY()` + `packages/episode-builder/build_manifest.py:_feet_screen_y()` (espelho) | **Medido em 2 quadros do vídeo da semente**: C1 (zoom 1,314, panY 316) pés em y≈1446; C14 (zoom 1,574, panY 449) pés em y≈1456–1460, legenda com topo em 1490. Retro-cálculo pela fórmula verdadeira do CSS (`tela = 960 + (y−960)·zoom − panY`, confirmada em `Camera25D.tsx`): pés no palco y≈1562–1570 — **~80 px acima de 1645**. O erro de `feetScreenY` vs a posição real é `81·zoom + panY·(1−zoom)`: ≈0 no ponto de calibração (zoom 1,35/panY 315), **~125 px em zoom 1,57** (diz 1331, real 1456) e **~261 px em zoom 7,45/panY 134** — não 860 px (esse número comparava duas fórmulas erradas entre si). Consequência: em zoom >~1,35 o validador é **permissivo demais** (aprova pés dentro da legenda numa faixa de ~80 px de panY em zoom 1,6); em zoom <1,35 é conservador demais. O `chinScreenY` (close de rosto) usa a fórmula verdadeira e está certo. | Corrigir `FEET_STAGE_Y` para ~1565 **e** corrigir a fórmula para a verdadeira do CSS (`960 + (FEET−960)·zoom − panY`) nos dois espelhos (TS + Python); revalidar os manifestos existentes (C14 passa por 30 px — o validador achava que passava por 157 px). |

### Médio

| # | Local | Evidência | Correção sugerida |
|---|---|---|---|
| M1 | `packages/episode-builder/build_manifest.py:finalize` (tremida) × `src/compositions/PilotoV3.tsx:skipEntrance` | `finalize` avisa tremida em semente C1/C2 e C15/C16. Mas o `skipEntrance` dispara nos dois pares (verificado com a mesma lógica do renderer: Δzoom 0,08 ≤0,1; ΔpanX 28–36 ≤50; ΔpanY 13–35 ≤50) — o renderer já trata como take contínuo e suprime a entrada. O aviso pede para "fundir ou mudar o enquadramento" de algo que o sistema deliberadamente permite. | Unificar o critério: o `finalize` deve aplicar o mesmo teste de continuidade do `skipEntrance` (Δzoom ≤0,1 e Δpan ≤50 px) e não avisar; ou criar o campo `takeContinua: true` no corte, que silencia o aviso e documenta a intenção. |
| M2 | `src/rigs/rigMotion.ts` (switch de gestos) + `src/rigs/MaeRig.tsx` + `src/engine/staging.ts:ouvir` | `rigMotion` não tem case para `ouvinte`, `acolhe`, `mao-estrela`, `recolhido` — caem no `default` (braços neutros 12/−12). Quem usa `rigMotion`: Irma (parcial), Pai, Vó, Support, Gutos adultos. Só `GutoRig` desenha os 17 gestos; `IrmaRig` desenha `ouvinte`/`recolhido` e avisa para `mao-estrela`/`acolhe`; `MaeRig` desenha 7 gestos e **não avisa** os outros 10 (fallback silencioso). `STAGING_MAP.ouvir.status = "supported"` é falso para 7 rigs — e `ouvinte` é o gesto derivado padrão de todo corte com narrador fora de cena (piloto: C6, C8, C10, C36, C37). | Adicionar os 4 gestos ao `rigMotion` (nem que seja com a mesma leitura do `GutoRig`: braços relaxados + cabeça inclinada para `ouvinte`); avisar no `MaeRig` como os outros rigs; corrigir o `status` no mapa para `partial` com o limite real. |
| M3 | `src/scenes/index.tsx:buildSceneLayers` (quarto) + `src/schema/episode.ts:EpisodeCutSchema.rain` | `RainStreaks` é renderizado em **todo** corte de quarto, sem olhar `cut.rain`. O piloto tem `rain:true` em 10 cortes (linhas 6, 8, 9, 10, 12, 13) e `rain:false` nos demais cortes de quarto — mas a janela chove em todos. E o campo `rain` não é lido por **nenhum** renderer ou mixer (grep: só é escrito por `build_piloto_mix.py` e validado). A chuva do áudio vem de `RAIN_LINES` hardcoded. | Condicionar `RainStreaks` (e a chuva pintada, se possível) a `cut.rain` — passar o flag para `buildSceneLayers`; ou remover o campo `rain` do schema se ele for só metadado do áudio, e documentar. |
| M4 | `packages/audio-pipeline/remix_sfx.py` | `MANIFEST` hardcoded para `public/piloto/piloto-manifest.json`; `SFX_EVENTS`/`RAIN_LINES` hardcoded; `LEVELS`/`CLIP` só têm os 5 sons do piloto (um som novo daria `KeyError`); `atSec` da tabela validada não é usado (todo SFX entra no início da linha). A semente precisou de um script próprio (`build_semente_audio.py`). O `finalize` valida a tabela SFX, mas nenhuma ferramenta a consome. | Criar um mixer genérico `mix_sfx.py` que lê `manifesto.sfx` (events + rainLines + atSec) e os níveis de um arquivo por história; `remix_sfx.py` vira um caso dele (piloto). |
| M5 | `packages/episode-builder/story-form.schema.json` | Enums desatualizados vs TS/Python: `mood` sem `noite`; `prop` sem `semente`/`bolinha`/`regador`/`bola`/`erva`; `starState` sem `normal`; `sfx.sound` sem `pa`/`agua`/`passaros`/`pop`. É o contrato que a IA segue para escrever o formulário (docs/ITEM6). Um formulário válido de história nova (ex.: a semente) falha neste schema. | Regenerar o JSON a partir do TS/Python (ou gerar a partir de uma fonte única); incluir a checagem de paridade dos enums no QA. |
| M6 | `src/compositions/PilotoV3.tsx:travelU` + `src/rigs/GutoRig.tsx:walkPhase` | Corte de caminhada sem extensões: a travessia usa `smoothstep` (começa devagar, acelera, para devagar — A6a), mas as pernas ciclam em frequência constante (`sin(frame·0,35)`, amplitude cheia o corte inteiro). No início/fim do corte o personagem quase não se desloca na tela e as pernas dão passadas completas — os pés deslizam (patinam). No `WalkStrip` a rolagem é linear, então lá não acontece. | Acoplar a amplitude/frequência da passada à velocidade instantânea da travessia (derivada do `travelU`), ou usar travessia linear com aceleração só na câmera. |
| M7 | `src/engine/Effects.tsx` (Glow/Halo/GameHud/FloatText) | Nenhuma composição de episódio importa `Effects.tsx` — só o `EffectsShowcase`. O halo do `StarCloseUp` é desenhado inline à mão. O manifesto não tem campo de efeito: uma história não consegue pedir "halo quando a regra age" ou "HUD +50". E1 (efeito com função) não tem caminho no sistema. | Adicionar campo opcional `effect` ao corte (ex.: `halo`/`glow`/`hud` + alvo) e ligar aos componentes existentes; ou documentar que os efeitos são manuais por corte. |
| M8 | `src/compositions/PilotoV3.tsx:castNodes` | `cut.gesture` é um só valor, passado igual para **todos** os rigs do elenco. Num plano de dois não dá para o Guto apontar enquanto a Vó reage — os dois fazem o mesmo gesto. (Na semente C3 os dois apontam juntos por acaso, não por escolha.) | Aceitar `gesture` por personagem (`gestures?: Record<CharacterId, CutGesture>`) com fallback para o gesto único do corte. |
| M9 | `packages/episode-builder/build_manifest.py:_check_cut` + `src/schema/episode.ts:EpisodeCutSchema` | O `finalize` confere falante/cena/expressão/estrela do corte contra a linha, mas **não** confere: `mood` (um corte pode trocar dia→noite no meio da frase sem ninguém notar); `cast` (um personagem pode sumir no meio da linha); `stageLeft` (sem limite — 700 px jogaria o personagem para fora do quadro); `crowd:true` + `shot:"rosto"` ou caminhada (aceito e silenciosamente ignorado); `clockRunning:true` fora de praça/sala (aceito e ignorado); par (personagem, gesto) sem desenho dedicado (ex.: Pai + `plantar` passa e renderiza neutro). | Adicionar essas checagens como aviso/erro no `finalize` (e o equivalente no TS onde fizer sentido); a matriz de cobertura (personagem × gesto) já existe de fato no código — formalizar como tabela. |
| M10 | `src/scenes/WalkStrip.tsx` + `src/scenes/index.tsx:renderMidProp("praca")` + `renderFgFraming` | O mid da caminhada na praça tem **só** a torre + folhas — sem chafariz, bancos ou árvores (o `PracaCodeMid` dos cortes estáticos tem todos). A caminhada atravessa um campo vazio. E a camada fg é **estática** (sem `frame`) e, nos interiores (sala/cozinha/quarto/escola/banheiro), é só o retângulo de gradiente inferior — não há elemento de primeiro plano dentro de casa (C1 fraco). | Reutilizar o `PracaCodeMid` (ou seus grupos) no `WalkStrip`, com rolagem; dar aos interiores um elemento fg (planta, canto de móvel, cortina) com leve movimento. |

### Baixo

| # | Local | Evidência | Correção sugerida |
|---|---|---|---|
| B1 | `src/engine/motion.ts:activeWordIndexAt` | Exportado e sem nenhum uso no projeto (grep). | Remover. |
| B2 | `src/rigs/GutoRig.tsx:starScale` × `src/compositions/PilotoV3.tsx:StarCloseUp` | `propState "gigante"` escala 1,5 no rig e 1,18 no macro — a mesma estrela tem dois tamanhos. `StarCloseUp` ainda é duplicado (`StarCloseUpRefinado` no `RefinamentoCenaTeste`). | Unificar a constante e o componente. |
| B3 | `src/scenes/index.tsx:RainStreaks` | `clipPath id="quarto-rain-clip"` fixo — `WindowClouds` recebe `id` por parâmetro justamente para evitar colisão; se o quarto renderizar 2× no mesmo documento (ex.: `KitShowcase`), o segundo clip referencia o primeiro. | Passar `id` por parâmetro como `WindowClouds`. |
| B4 | `src/scenes/WalkStrip.tsx:segments` | `list.filter(s => segments.includes(s.id))` descarta ids desconhecidos em silêncio; se todos caírem, `n=1`, `panXMax=0` e a caminhada vira esteira (personagem anda no lugar, fundo parado) sem aviso. | Avisar/erro se algum segmento pedido não existir. |
| B5 | `src/compositions/PilotoV3.tsx:DiegeticProp` | `stageLeft` é ignorado para o elenco com 2+ personagens, mas o `DiegeticProp` recebe `stageLeft={cut.stageLeft}` sempre — o prop desloca mesmo quando as mãos não deslocam. | Ignorar `stageLeft` no prop quando `nChars >= 2`, igual ao elenco. |
| B6 | `src/rigs/PaiRig.tsx`, `VoDalvaRig.tsx`, `GutoAdolescenteRig.tsx`, `GutoAdultoRig.tsx` | Nenhum tem desenho de `sit`: `computeRigMotion` devolve só `crouchY=36` — o corpo afunda 36 px com as pernas retas (agachamento, não sentar). Latente (nenhum manifesto senta esses personagens). | Desenho de sentar frontal para esses rigs, ou recusar `sit` para eles no `finalize` até existir. |
| B7 | `src/engine/Subtitles.tsx` | Nada impede um cartão de 3 palavras longas de quebrar em 2 linhas: a caixa é `bottom: 358` e o texto cresce para cima — o topo dos glifos subiria de ~1488 para ~1400, dentro do corpo, sem nenhuma validação. (Na prática os cartões medidos são de 1 linha; o risco é de histórias novas.) | Limitar a largura do cartão ou validar o número de linhas no `finalize` (estimativa por comprimento de palavra). |
| B8 | Repo / higiene | `git ls-files node_modules` = **20.870 de 20.962 arquivos rastreados (99,6%)**; renders apagam `.cache` rastreado (`git status` mostra `D node_modules/.cache/...`); `packages/episode-builder/__pycache__/` sem ignorar; `RELATORIO-*.md` e `docs/ANGULO-LATERAL-K1.md` soltos sem commitar. | `.gitignore` para `__pycache__`/`.cache` (já existe rascunho não aprovado); considerar `git rm --cached node_modules` com decisão do Adeni (muda o clone, não o código). |

---

## (c) Já sabido, confirmado — e o que mudou no entendimento

| Item sabido | Veredito desta auditoria |
|---|---|
| Legendas do piloto fora de C42–C46 | **Confirmado:** 50/50 cortes sem `panY` (legenda não verificada). |
| Amigos na rua não colocados | **Confirmado:** corte 20 (51,4–53,8 s, rua) tem `cast: ["guto"]` — a fala dos amigos não tem amigos em cena. |
| Voz Piper robótica | Fora do escopo de código; não auditado aqui. |
| Multidão | **Confirmado:** a primitiva existe (`CrowdFigures`), mas `crowd` nunca é `true` em nenhum manifesto. |
| `praca-b` PNG vs praça em código | **Confirmado e agravado** (ver M10): além da faixa ser outro desenho, o mid da caminhada nem tem o chafariz. |
| `stageLeft` não sincronizado no form do item 6 | **Confirmado:** `StoryFormLineSchema` não tem o campo — só o cut-plan o carrega. |
| Vó olhar-baixo mais fraco | **Mecanismo encontrado:** três famílias de rig com mecânica de cabeça diferente — `GutoRig`/`MaeRig` transladam a cabeça em px; `rigMotion` (Vó/Pai/adultos) aplica translate **e** rotação (25° nominais, ~12° visíveis). O olhar-baixo da Vó depende da rotação, que é mais sutil que o translate. |
| Kneel só Guto/Mãe | **Confirmado:** 2 de 9 rigs têm o branch `kneel`. |
| Tampa só na caixa de correio | **Confirmado:** `lidOpen` exige `bairro + carta + emerge`. |
| Âncoras de tocar só Guto/Mãe/Vó | **Confirmado:** `TOCAR_HAND` tem 3 entradas; demais rigs usam a do Guto. |
| `feetScreenY` aproximada | **Confirmado COM CORREÇÃO (ver A4):** o erro real é ~125 px em zoom 1,57 e ~261 px em zoom 7,45 — **não 860 px**. A causa são dois erros que se cancelam no ponto de calibração: `FEET_STAGE_Y` ~80 px baixo demais **e** o pan multiplicado pelo zoom em vez de subtraído. |
| Lâmpada C42 saindo do quadro | Não verificado nesta auditoria (exigiria render do trecho do piloto). |
| Black bar no rodapé do vídeo | **Não reproduzido:** as linhas inferiores do vídeo atual da semente são grama (média RGB ~70–165 conforme o humor), sem faixa preta. O retângulo inferior do fg é só um escurecimento de ~6%. |
| WalkStrip com `panX/zoom` | **Confirmado correto** no código (a correção do bug antigo está lá). |
| Palavras grudadas na legenda | **Confirmado corrigido** (`gap 32 px`, pop 1,03 em `Subtitles.tsx`). |
| Passe de movimento (amplitudes) | **Confirmado** no código (`rigMotion.ts`, `GutoRig.tsx`). |
| Perfil/costas rejeitados | **Confirmado** — nenhum resíduo de `side` no pipeline (só comentários históricos documentando a rejeição). |

---

## (d) O que NÃO é problema (falsos positivos checados e descartados)

- **Chuva do áudio vs chuva do manifesto: conferem.** `RAIN_LINES = [6, 8, 9, 10, 12, 13]` no `remix_sfx.py` correspondem exatamente aos cortes com `rain:true` (9, 10, 13–16, 19–22). A divergência é outra (M3: a chuva *visual* é incondicional e o campo `rain` não é lido por ninguém).
- **`startFrom`/`endAt` no `RefinamentoCenaTeste`: uso correto.** São props do `<Audio>` do Remotion, não da legenda.
- **`buildChunks` (legenda sem `smartGrouping`): não é código morto.** É usado por `TechSmokeTest` e `ProvaFase2` (legado).
- **Visema a cada frame vs corpo "on 2s": intencional.** A boca atualiza por frame (`activeVisemeAt` com `timeSec`), o corpo a cada 2 frames (`quantizeOn2s`) — é o estilo desenhado.
- **Diff fix × render: limpo.** Só os 3 patches conhecidos da cópia de render.
- **Vocabulário TS × JSON: íntegro.** `staging --check` OK, 23 chaves iguais.
- **Manifestos semente e carta: reproduzíveis.** `finalize` regenera ambos byte-idênticos. Só o relógio diverge (A2).
- **Áudio do piloto: saudável.** 932 visemas e 349 palavras ordenados, sem gaps >50 ms nem sobreposição.
- **`TowerClock`: posicionamento correto.** Base em y=1080, corpo x 705–785 — confere com os comentários do código; a torre não flutua no quadro v6.
- **`tsc` e QA:** `tsc` exit 0; QA 3/4 (só o `prova-fase2.mp4` ausente na VM, esperado).
