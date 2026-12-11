# Relatório — Correções Studio v4 (base 81de900)

## ADENDO v2 — 3/4 removido, tudo frontal (2026-12-09, decisão do Adeni)

Depois de receber o pacote v1, o Adeni lembrou que o 3/4 já tinha sido removido
do projeto (motor legado, commit `3e21092`) e decidiu: **tira o 3/4 do Studio v4
também, deixa tudo frontal**. O assistente confirmou na conversa que faria isso.
Esta v2 faz exatamente isso, em cima da v1 — nada mais mudou no comportamento.

- **O que mudou:** `CharacterViewSchema` agora só tem `"frontal"` (o `"3q"` saiu do
  contrato, no mesmo padrão da remoção do `perfil` na v1). Os 5 usos nas
  composições viraram frontal: `PilotoV3` (planos de dois), `RefinamentoCenaTeste`
  (C42, Guto + Irma), `ProvaFase2` (plano 0), `KitShowcase`. Os ramos `is3q` de
  `GutoRig`, `IrmaRig` e `MaeRig` foram removidos e ficaram só os valores
  frontais (orelhas do mesmo tamanho, olhos/boca/nariz centrados); `faceShiftX`
  no `rigMotion` virou 0. O comentário do colchão "em 3/4" em
  `QuartoRefinadoScene` foi mantido: é o desenho do cenário, não a vista do
  personagem.
- **O que fica sem efeito da v1:** o trabalho "Irma 3q" do item 8 (dar a ela o
  mesmo 3/4 do Guto) foi desfeito — os dois agora são frontais. Todo o resto da
  v1 continua valendo (sentar, legenda, estrela, vinheta, boca "A", joelho).
- **Verificação v2:** `tsc --noEmit` exit 0; QA 3/4 (a mesma falha esperada do
  `prova-fase2.mp4` local, pré-existente). Quadros no mesmo frame, antes (v1,
  3q) vs depois (v2, frontal): frame 15 (C42, os dois sentados) difere em
  **0,66%** dos pixels e frame 255 (close do Guto) em **1,47%** — só o rosto
  muda (feições centralizadas, orelhas iguais); pose, câmera, legenda e cenário
  são idênticos. Vídeo da cena-teste re-renderizado nesta v2 (frontal).
  Quadros `frames/`: `C42-frontal-f15.png` / `C42-3q-antes-f15.png`,
  `C44-close-frontal-f255.png` / `C44-close-3q-antes-f255.png`.
  (Quadros locais usam sans-serif no lugar da Fredoka — fetch bloqueado nesta
  VM; no Windows a Fredoka carrega normal.)
- **Arquivos desta v2 (9, +46/−46 sobre a v1):** `src/schema/episode.ts`,
  `src/rigs/GutoRig.tsx`, `src/rigs/IrmaRig.tsx`, `src/rigs/MaeRig.tsx` (novo
  no pacote), `src/rigs/rigMotion.ts`, `src/compositions/PilotoV3.tsx`,
  `src/compositions/RefinamentoCenaTeste.tsx`, `src/compositions/ProvaFase2.tsx`,
  `src/compositions/KitShowcase.tsx` (novo no pacote). Total sobre a base
  81de900: **12 arquivos, +279/−179**. O patch `studiov3-fix.patch` desta v2 é
  completo (aplica sobre o 81de900 limpo e já inclui tudo da v1).
- **Perda consciente:** nos planos de dois personagens, os dois de frente lado
  a lado ficam mais chapados — perde-se a profundidade que o 3/4 sutil dava.
  Foi uma escolha do Adeni, não um acidente. Se um dia quiser o 3/4 de volta,
  ele volta ao schema junto com a implementação (o desenho era pequeno e está
  no histórico do git).

Data: 2026-12-09. Base: commit `81de900` ("feat(refinamento): add isolated C42-C46 RefinamentoCenaTeste...").
Autor das correções: Muse (papel de orquestrador, autorizado por Adeni em 2026-12-09).
Nada foi commitado nem enviado ao GitHub do Adeni. Este pacote é um patch para revisar e aplicar no Windows.

## Como aplicar (Windows, pasta C:\Users\adeni\Desktop\studiov3)

1. Faça backup da pasta `studio/` (copie para `studio-backup-81de900/`).
2. Dentro de `studio/`, aplique o patch:
   `git apply studiov3-fix.patch`
   (o patch só toca `src/`; não mexe em `guto/`, áudio, `far.png`, `package.json`.)
3. Rode `npm run typecheck` — deve sair 0 erro.
4. Rode `node packages/qa/run_qa.mjs` — esperado 3/4 (o 4º, `media-prova-fase2`,
   só passa se `studio/out/prova-fase2.mp4` existir localmente; ele é gitignored).
5. Renderize a cena-teste e confira os quadros antes/depois incluídos neste pacote.
6. Só depois, se gostar do resultado, `git add` + `commit` + `push` você mesmo.

## O que foi corrigido (tudo verificado em quadro renderizado)

### 1. Sentar no C42 — o defeito central (CRÍTICO → resolvido)
- **Causa:** `GutoRig` calculava `legL=76/kneeL=-86` mas o ramo `sitFront` desenhava
  coxa e canela como retângulos verticais retos. Os ângulos só eram usados em pé.
  O mesmo valia para a `IrmaRig`.
- **Correção:** perna sentada redesenhada — coxa encurtada e inclinada ±30° para fora,
  joelho que cancela o ângulo da coxa (canela vertical), pé pendendo na frente da cama.
  Os 76°/-86° são ângulos sagitais e NÃO podem ser aplicados como rotação frontal
  (a coxa apontaria para o lado e cruzaria o corpo); o desenho usa encurtamento.
- **Segundo defeito junto:** a Irma estava afundada 33 px dentro do colchão
  (`bodyDyPx=-42` → `-88`; quadril agora na superfície do colchão).
- **Respiração:** `breatheY` movia o corpo inteiro incluindo os pés (±2u por respiro);
  agora só o tronco respira e os pés ficam plantados.
- **Verificação:** quadros t=0.5/1.0/2.0/2.5/3.0 — transição sentar suave, ambos sentados
  na beira da cama, joelho dobrado, pé pendendo. Vídeo completo da cena-teste
  renderizado: 12.843s, 1080×1920 @30fps, áudio intacto (-15.9 LUFS / TP -4.5 / LRA 2.7).

### 2. Legenda cobrindo as pernas nos closes C43–C45 (menor → resolvido)
- **Causa:** enquadramento dos closes deixava os pés dentro da faixa da legenda (y≈1485–1570).
- **Correção:** `screenY` dos closes 850/840 → 710/700 (personagem sobe no quadro) +
  zoom reduzido (C43 2.65–2.84 → 2.15–2.25; C44 2.55–2.68 → 2.25–2.36; C45 2.68–2.88 → 2.45–2.6).
  Continua close, só um pouco mais aberto.
- **Verificação:** nos closes a legenda agora cai sobre a madeira da cama (fundo limpo),
  pés acima da legenda, rosto bem enquadrado. (Observação: no C43 aparece uma lasca
  do rosto do Guto na borda direita — ele está ao lado, fora de foco; aceitável.)

### 3. Quebra de frase da legenda (menor → resolvido)
- "Sentei na beira da cama e fiquei" quebrava em `[da cama]` / `[e fiquei]`.
- O rebalanceador não move mais palavra de função (e/de/da/do/na/no/que/a/o/em/com/por/se...).
  Agora fica `[da cama e]` / `[fiquei]`.

### 4. Vinheta (menor → resolvido)
- Vivia na camada `fg` e era escalada pelo zoom — sumia nos closes — e trocava de cor
  com corte seco (`w > 0.3`).
- Agora é um overlay fixo fora do `Camera25D`, com cor interpolada continuamente pelo `warmth`.
  Verificado: vinheta presente nos closes.

### 5. Margem da área segura da legenda (menor → resolvido)
- `bottom: 350` → `358`; fundo visual ~1569 (limite 1580). Comentário corrigido
  (o antigo dizia y_max ≤ 1570 e subestimava traço/sombra/escala).

### 6. Estrela no C46 (menor → resolvido)
- Raios giravam a 8 rad/s (~458°/s, 3,6 voltas no corte — cata-vento). Agora 0,5 rad/s.
- Brilho máximo durava <1 quadro. Surge agora termina em 125,9s e segura ~0,45s.
- Verificado: brilho da região da estrela 163 → 182 (t=11,8 → 12,5), estrela amarela plena no clímax.

### 7. Abajur no C42 (menor → melhorou, não 100%)
- Push-in expulsava o abajur. Zoom final limitado 1,24 → 1,20 e alvo final x 442 → 452.
  O brilho do abajur continua visível na borda; a cúpula ainda sai no fim do push-in.
  Mostrar a cúpula inteira exigiria descentrar os personagens — não vale a pena.

### 8. Rigs — 3q da Irma, visema "A", joelho da Irma (médio → resolvido)
- **Irma 3q [v2: DESFEITO — ver adendo no topo; os dois agora são frontais]:** antes só um deslocamento de 6 px (parecia frontal ao lado do Guto 3/4).
  Agora tem o mesmo tratamento do Guto: orelha distante menor, olhos/nariz/boca
  deslocados, bochecha distante recuada. Verificado no close do rosto.
- **Visema "A":** era desenhado FECHADO (linha) em todas as expressões — matava o
  lip-sync na vogal mais frequente ("ah"). Agora é boca aberta (com língua),
  com variação por expressão (triste menor, feliz mais aberta).
- **Joelho da Irma em pé:** cada perna era uma peça única que balançava como tábua.
  Agora coxa + joelho articulado + canela, com o mesmo ângulo de joelho do Guto.
  (`rigMotion` ganhou `leftKneeDeg/rightKneeDeg`.)
- **Respiração** (ver item 1) e **braço esquerdo da Irma:** o z-order dependia de
  `acting` existir (mesmo gesto desenhava diferente na cena-teste e no piloto).
  Agora depende só de pose/gesto.

### 9. Contrato/schema — honestidade (médio → resolvido)
- **`perfil` removido** de `CharacterViewSchema`: estava declarado mas nenhum rig o
  implementava (caía em frontal). É uma promessa falsa do contrato. Se perfil for
  desenhado um dia, volta ao schema junto com a implementação. (Trabalho grande:
  7 rigs; não foi feito aqui.)
- **`sitFacing="side"` removido:** não tinha desenho dedicado; `pose="sit"` sem
  "front" caía no ramo de pé com perna horizontal e pé ~140u acima do chão.
  Agora todo sentar é frontal (`sitFront = pose === "sit"`).
- **`pose="idle"` removido:** era idêntico a `"stand"`. `ProvaFase2` atualizado para `"stand"`.
- **`ShotSchema`/`EpisodeSchema`/`CameraKeyframeSchema` removidos:** mortos, sem consumidor.
- **`headNodPx`:** `rigMotion` tinha `headNodDeg` usado como graus em 4 rigs e como
  pixels (×0,8) na Irma. Agora expõe os dois campos com unidade explícita.
- **Precedência da estrela:** documentado — `acting.starGlow` (0–1, com clamp) é a única
  fonte quando definido; `propState` só vale sem acting (piloto). A cena-teste não
  passa mais `propState` (era redundante).
- **Gestos sem desenho:** antes ignorados em silêncio; agora avisam uma vez no console
  (`[GutoRig]` / `[IrmaRig]`). Guto não desenha segura/corre/maos-peito/ouvinte;
  Irma não desenha mao-estrela/acolhe.
- **Clamps:** `pupilScale` (0,5–1,6) no `Eyes`; `starGlow` (0–1) no `GutoRig`;
  `eyelidClose` já era clampado.
- **Mão cartoon:** o 3º vinco foi adicionado (agora 3 vincos = 4 dedos, como o contrato promete).
- **Não feito (deixado como está, de propósito):** `blink` continua obrigatório — todos
  os chamadores já passam; torná-lo opcional tocaria 7 rigs sem benefício prático.

### 10. Piloto — C42–C46 agora usam a cena refinada (extensão validada)
- `PilotoV3` delega os frames 3406–3790 (cortes C42–C46) para o `RefinamentoCenaTeste`
  via `<Sequence>` (o frame é deslocado para o intervalo local 0–384 que a cena espera).
  `muteAudio` evita o áudio duplicado (o áudio toca só no `PilotoV3`).
- Verificado nas bordas: frame 3405 (C41 normal, Guto em pé) → 3406 (C42 refinado,
  ambos sentados); frame 3790 (C46 refinado, estrela no máximo) → 3791 (C47,
  `StarCloseUp` do piloto, estrela amarela). Cortes limpos, sem salto de áudio.
- Os consertos de rig e de legenda valem para o piloto inteiro automaticamente
  (rigs compartilhados; `Subtitles` com `bottom: 358`). Verificado: Irma em frontal
  [v2: era "Irma em 3q" na v1] e boca "A" aberta aparecem nos quadros do piloto.
- **Não aplicado ao piloto:** subir os personagens para livrar a legenda das pernas
  nos demais cortes. Testei `bottom: 260 → 435` e REVERTI — os pés saíam do tapete/
  chão e os personagens pareciam flutuar. Nos cortes em pé a legenda cruza a canela
  (legível, dentro da área segura) e a correção certa é reenquadrar a câmera corte
  a corte (zoom mais fechado no rosto), não levantar o personagem. Fica como
  trabalho futuro, fora deste pacote.

## O que o projeto faz bem agora (crítica honesta)
- O sentar é o maior salto: a cena C42–C46 finalmente encena o que a narração diz.
- Lip-sync real (visema "A" aberto faz diferença visível nas vogais).
- Irma e Guto agora são os dois frontais nos planos de dois [v2: na v1 era "o mesmo tratamento de 3/4"].
- A estrela tem clímax (acende progressivo, segura no máximo) em vez de piscar.
- Legendas dentro da área segura, sem quebrar frase, e limpas nos closes da cena-teste.
- O código está mais honesto: o contrato não promete mais `perfil`/`side`/`idle` que
  não existem, e gestos sem desenho avisam em vez de sumir em silêncio.
- Piloto intacto fora de C42–C46; áudio original preservado (-15,9 LUFS / TP -4,5 / LRA 2,7).

## O que continua fraco / pendente (não escondo)
1. **Legenda sobre as pernas nos demais cortes do piloto** (fora de C42–C46).
   Legível, mas não é padrão profissional. Precisa de reenquadramento câmera por corte.
2. **Amigos na rua (t51–53):** a narração diz "meus amigos me chamam da rua" e só o
   Guto aparece. Não foi aprovado nem feito.
3. **Música:** não há trilha/pad — só narração. Não foi aprovado nem feito.
4. **Voz:** continua o edge-tts misto (Thalita + Francisca). Voice Studio pendente.
5. **Perfil:** nenhum rig tem vista de perfil de verdade. Removido do contrato para não
   mentir; implementar é um trabalho grande e separado.
6. **Abajur no fim do C42:** cúpula ainda sai do quadro (ver item 7).
7. **Notion:** o registro da Antigravity ainda afirma que o sentar estava confirmado
   ("pés pendendo da cama") — era falso na época. Este pacote corrige o fato; o texto
   do Notion precisa ser atualizado (não fiz isso aqui).
8. **QA 3/4, não 5/5:** o 4º check exige `studio/out/prova-fase2.mp4` local (gitignored).
   Não é um defeito do código; é uma limitação do script de QA.

## Arquivos alterados (12, +279/−179 sobre a base 81de900; v2 inclui a v1)
- `src/compositions/PilotoV3.tsx` — delega C42–C46 à cena refinada; planos de dois agora frontais (v2).
- `src/compositions/RefinamentoCenaTeste.tsx` — câmera/legenda/estrela/vinheta + `muteAudio`; C42 frontal (v2).
- `src/compositions/ProvaFase2.tsx` — `idle` → `stand`; plano 0 frontal (v2).
- `src/compositions/KitShowcase.tsx` — Guto frontal (v2, novo no pacote).
- `src/engine/Subtitles.tsx` — rebalance sem mover palavra de função; `bottom: 358`.
- `src/rigs/GutoRig.tsx` — sentar, respiração só no tronco, aviso de gesto, clamp starGlow; sem 3q (v2).
- `src/rigs/IrmaRig.tsx` — sentar, altura do quadril, 3q, joelho em pé, braço, aviso de gesto; 3q removido (v2).
- `src/rigs/MaeRig.tsx` — sem 3q (v2, novo no pacote).
- `src/rigs/rigMotion.ts` — joelhos, `headNodPx` explícito, sem `perfil`; `faceShiftX` = 0 (v2).
- `src/rigs/shared.tsx` — visema "A" aberto, clamp `pupilScale`, 3º vinco na mão.
- `src/scenes/QuartoRefinadoScene.tsx` — vinheta removida da camada fg.
- `src/schema/episode.ts` — sem `perfil`/`side`/`idle`/schemas mortos; sem `3q` (v2).

## Verificação (resumo)
- `tsc --noEmit`: exit 0.
- QA: 3/4 PASS (typecheck, rigs-lint 7/7, scenes-png 6/6); media falha só por falta do
  `prova-fase2.mp4` local (pré-existente, esperado).
- Cena-teste completa renderizada (385 frames): 12.843s, áudio -15.9 LUFS / TP -4.5 / LRA 2.7.
- Quadros verificados: sentar (t=0.5–3.0), closes C43/C45 com legenda limpa, C46 estrela
  no máximo, bordas do piloto 3405/3406 e 3790/3791, Irma frontal [v2], boca "A".
- Quadros neste pacote: `frames/` (antes/depois e verificações). Os quadros locais usam
  Arial no lugar da Fredoka (o fetch da fonte é bloqueado nesta VM); no Windows a
  Fredoka carrega normal — a largura da legenda pode variar levemente.
