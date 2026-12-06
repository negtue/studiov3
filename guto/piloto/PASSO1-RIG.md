# Passo 1 — um dono por junta + rigs de mãe/pai + senta

Data: 2026-12-06. HEAD: `3e21092` ("feat(v2): remove guto3q and articulate frontal guto-rig").
Nada foi commitado; os originais estão intactos. Tudo abaixo é **draft** para revisão.

## 1. Qual era o problema real

### 1.1 A afirmação do Notion sobre o bloco legado é falsa
A página do projeto dizia que `engine.js` sobrescreve as pernas/pés do `rig.js`
com o bloco legado. Não é verdade para rigs articulados:

- `guto/motor/engine.js:563` — o bloco legado só roda
  `if (!ch.rigOk && ch.pernaE && ch.pernaD)`.
- `guto/motor/rig.js:46` — `rigOk` só é marcado quando **todos** os joints das
  pernas existem (`perna/canela/pe` dos dois lados).
- O comentário em `engine.js:560-562` diz exatamente isso.

**O bloco legado NÃO foi removido**: ele é o fallback dos rigs simples
(irmã, vó, adolescente, adulto). Removê-lo quebraria esses personagens.

### 1.2 O conflito real: o lean do container somava com a rotação do tronco
Em `atualizarChar` (`engine.js`), duas rotações se somavam no torso:

- `RIG.update` gira o grupo `tronco` (pivô na cintura, `data-pivo="0 0"`);
- `atuarCorpo` devolve `V.lean` e o container `.anim` aplica
  `translate(hipX, hipY) rotate(lean)` (`engine.js:557-559`), com origem em
  50% 100% (pés).

Medido por sonda DOM em `t=64` (plano 23, Guto andando + falando): tronco
`rotate(2.00°)` + container `rotate(3.511°)` = **5,51° de inclinação total**,
sendo que a parte do container oscila na frequência da fala
(`0.55+0.35·sen` + `1.2·sen` da ação "fala"). O torso balançava — a cabeça
deslocava ~57 unidades SVG para o lado a cada sílaba. É o "bambo"/"tosco".

Detalhe que mudou o desenho da correção: o pivô do tronco está na **linha do
quadril** (y local 0), não nos pés. Ou seja, rotação do tronco = dobra na
cintura; lean do container = inclinação do corpo inteiro a partir dos pés.
São juntas diferentes; os ângulos se somam no torso.

### 1.3 Os adultos não tinham rig
`mae`/`pai` em `personagens.js` tinham só `braco-esq/dir` (com `data-ombro`),
`corpo`, `cabeca`, `olho-esq/dir` — sem `perna/canela/pe/tronco`, sem
`data-pivo`, sem `boca-forma`. Consequência: pernas rígidas (não andam nem
sentam), boca congelada sempre aberta, olhos sem piscar. O desenho-fonte é
`guto/motor/_revisao/mae.svg` e `pai.svg` — verificado byte a byte: são
idênticos às entradas de `personagens.js`, exceto pelos `id`/`data-ombro` que
o `limpar()` adiciona.

### 1.4 O senta: a pose estava certa; a encenação estava errada
`POSES.senta` (`rig.js:16`): `{tronco:-4, qE:82, jE:-96, pE:22, qD:74,
jD:-88, pD:20, dy:-50}`. Investigação por sonda DOM (mesma sonda nos dois
casos, `cena_prova.html` t=6.0 vs `v2.html` t=141):

| medida (normalizada pela largura do char) | prova original (guto3q) | v2 t141 |
|---|---|---|
| abertura dos pés | 13,0% | 12,9% |
| centro dos pés vs centro do corpo | −4,9% | −5,3% |
| raiz `translate` | `(300 710.00)` | `(300 710.00)` |
| tronco / pernas / dy | idênticos | idênticos |

A pose é **geometricamente idêntica** ao desenho original da cena-prova.
A remoção do `scale(-1 1)` da `perna-dir` (commit `3e21092`) NÃO quebrou o
senta nem o levanta: `RIG.setRot` sobrescreve o `transform` do grupo a cada
quadro, então o espelho nunca chegava a valer em tempo de execução — e a
separação das pernas vem do deslocamento dos quadris (±28/±30), não do
espelho. Nenhum ângulo de `senta`/`levanta` precisou mudar.

O defeito visível em t141 era **encenação**: o plano 53 põe o Guto em `x=700`,
mas a cama (`quarto2`) termina em `x≈640` — ele fica entre a cama e o
criado-mudo, sentado sobre nada, com o pé direito flutuando no ar. A prova
original usa `x=520` e o plano 45 usa `x=540` (mesma cama, mesmo lugar); o
foco da câmera do plano 53 também é `x=540`. O `x=700` ainda quebra a
continuidade com o plano 45.

## 2. O que mudou (arquivo por arquivo)

Todos os arquivos novos/alterados são drafts. Nenhum original foi tocado
(`git status` mostra só arquivos não rastreados; `git diff` vazio).

### 2.1 `guto/rigs/mae-rig.svg` e `guto/rigs/pai-rig.svg` (novos)
Rigs articulados construídos a partir de `_revisao/mae.svg` / `pai.svg`,
seguindo a estrutura do Guto (`quadril` + `tronco`, mesmos nomes de ids):

- **Pernas**: cada perna foi dividida no joelho em coxa (`perna`, `data-pivo`
  no quadril) + `canela` aninhada (`data-pivo` no joelho) + `pe` aninhado
  (`data-pivo` no tornozelo). A canela tem 10 unidades de sobreposição
  acima do joelho, desenhada como **path aberto** (sem a aresta do topo):
  o fill cobre o joelho ao dobrar, mas nenhum traço risca a perna em repouso.
- **Mãe**: quadris `(∓29, −24)`, joelho `y=80` (canela `0 104`), tornozelo
  `y=166` (pé `0 86`); conteúdo do pé deslocado `(∓3, 6)` para preservar a
  posição absoluta do sapato.
- **Pai**: quadris `(∓33, −24)`, joelho `y=86` (canela `0 110`), tornozelo
  `y=176` (pé `0 90`); pé deslocado `(∓5, 6)`; os dois `rect`s de `y=162`
  (faixa do tornozelo) foram movidos para dentro dos grupos `pe`.
- **Tronco**: grupo `tronco` (`data-pivo="0 0"`) envolvendo `braco-esq`,
  `corpo`, `pescoco`, `cabeca` e `braco-dir`.
- **Rosto**: `olho-esq`/`olho-dir` (piscar + emoção, mesmo mecanismo do
  Guto) e `boca` > `boca-forma` (abre/fecha com o envelope de fala).
  **Sem** `boca-interior` de propósito: a forma da boca não troca — bocas por
  emoção são do passo 2. As sobrancelhas continuam sem ids (não mexem).
- Cada rig tem 7 `data-pivo` e 2 `data-ombro`, como o Guto.

Verificação de identidade em repouso: render estático do rig vs original
(mesmo viewBox) difere em só **44 px (mãe) / 48 px (pai)** de 450.000 —
antialiasing de borda na costura do joelho, invisível na prática. Interiores
das pernas pixel a pixel idênticos.

### 2.2 `guto/motor/personagens_p1.js` (novo, draft)
Cópia de `personagens.js` com **só** as entradas `mae`/`pai` trocadas pelo
conteúdo de `guto/rigs/mae-rig.svg` / `pai-rig.svg`. O Guto ficou **idêntico**
ao original (confirmado por comparação de string).

Correção de análise registrada: o `braco-dir` do Guto **já está dentro** do
`tronco` no HEAD atual (confirmado parseando `personagens.js`: pai de
`braco-dir` é `tronco`). A assimetria citada no trabalho anterior não existe
— nenhuma mudança no SVG do Guto foi necessária.

### 2.3 `guto/motor/rig_p1.js` (novo, draft)
Cópia de `rig.js` com uma única mudança, em `aplicar()`:

```js
// [P1] o lean do corpo dobra o tronco na cintura, somado à rotação da pose.
if (ch.troncoEl) setRot(ch.troncoEl, ch.tronco0[0], ch.tronco0[1],
  P.tronco + (ch.leanExtra || 0));
```

Sem `leanExtra`, o comportamento é idêntico ao original. `POSES` não mudou
(nenhum ângulo alterado).

### 2.4 `guto/motor/engine_p1.js` (novo, draft)
Cópia de `engine.js` com duas mudanças, em `atualizarChar()`:

1. `RIG.update` movido para **depois** de `atuarCorpo` (precisa de `V.lean`
   pronto). `RIG.update` não lê `A` nem `V`; nenhum outro cálculo muda.
2. `ch.leanExtra = ch.rigOk ? V.lean : 0` antes do `RIG.update`, e o
   container fica sem `rotate` quando `rigOk`:
   `translate(...) + (ch.rigOk ? `` : `rotate(lean)`)`.

O bloco legado (`engine.js:563`) está **intacto** — continua sendo o fallback
dos rigs simples. A vida do corpo (respiração, balanço, bounce da fala)
continua no `translate` do container.

Efeito medido (sonda DOM, `v2p1.html` vs `v2.html`, t=64): antes, tronco
`2.00°` + container `3.511°`; depois, tronco **`5.51°`** + container sem
`rotate`. O ângulo total do torso é preservado exatamente; só o ponto de
dobra mudou (pés → cintura), então a cabeça balança menos (~15 px a menos
de deslocamento lateral neste quadro).

### 2.5 `guto/motor/dados_p1.js` (novo, draft)
Cópia de `dados_v2.js` com **uma única** mudança: plano 53, `x: 700 → 540`
(demonstração da correção de encenação do senta; ver §1.4). Verificado por
comparação de JSON: só o plano 53 difere.

### 2.6 `guto/motor/v2p1.html` (novo, draft)
Preview no mesmo padrão do `v2fix.html`, carregando `personagens_p1.js`,
`rig_p1.js`, `dados_p1.js`, `engine_p1.js`.

### 2.7 `guto/motor/teste_rigs_p1.html` (novo, draft)
Página de teste isolada: injeta o SVG do rig e aplica `RIG.update` direto
em 6 painéis (mãe/pai × idle / anda / senta), sem depender da encenação.
Serve para re-verificar os rigs sem renderizar o piloto inteiro.

## 3. Verificação (quadros antes/depois)

Render local: Playwright + Chromium (`~/workspace/render_fix.py`), viewport
1080×1920. **Zero erros de página/console** em todos os renders.

| tempo | plano | o que mostra | resultado |
|---|---|---|---|
| t=14 | 4 (pai + Guto) | pai em pé, ouvindo | pernas/corpo idênticos; boca do pai agora fecha (ele ouve) em vez de ficar congelada aberta |
| t=19.5 | 6 (mãe, close) | mãe falando (tensão) | boca anima com o envelope (escala 0.34–0.78 ao longo do plano); olhos piscam (olho `0.06` em t=18.5) |
| t=24.9 | 8 (mãe + Guto) | mãe ouvindo | corpo idêntico; boca fecha (silêncio) como a do Guto |
| t=64 | 23 (Guto anda) | caminhada | idêntico ao antes; tronco `5.51°` (prova da dobra na cintura) |
| t=119 | 45 (levanta→senta) | transição | idêntico; pernas interpolam (49.95°/44.24° no meio) |
| t=121 | 45 (senta completo) | close senta | idêntico (estrela cinza é intencional — apagada) |
| t=141 | 53 (senta) | senta na cama | **corrigido**: Guto sentado sobre a cama, ao lado da Irmã, pés no colchão — antes flutuava no vão entre cama e criado-mudo |

Caminhos:
- Antes: `guto/motor/_frames_p1_antes/` (`t014.00`, `t019.50`, `t024.90`,
  `t064.00`, `t119.00`, `t121.00`, `t141.00.png`)
- Depois: `guto/motor/_frames_p1_depois/` (mesmos nomes)
- Teste isolado dos rigs: captura em `/tmp/teste_rigs_p1.png` (painéis
  idle/anda/senta de mãe e pai, todos com `rigOk=true`; as pernas dobram no
  joelho e os pés apoiam no chão em idle)
- Referência original do senta: `guto/motor/_revisao/prova_v2/t006.00.png`
  e `guto/motor/cena_prova.html` t=6.0

Sonda DOM (mãe, plano 6): boca `scale 1 0.758/0.34/0.782/0.461…` (anima);
olho `1 1.06`, com piscar `1 0.06` em t=18.5. Pai (plano 4, t=14): boca
`1 0.18` (silêncio, Guto fala), perna `translate(-33 -24)`, pé
`translate(0 90)` — os pivôs dos adultos são lidos, não os fallbacks do Guto.

## 4. O que deliberadamente NÃO mudou

- **Originais intactos**: `engine.js`, `rig.js`, `personagens.js`,
  `dados_v2.js`, `ENCENACAO-V2.md`, `v2.html`, `_frames_sem3q/` — nenhum
  byte alterado; sem commit nem push.
- **Bloco legado** (`engine.js:563`): mantido como fallback dos rigs simples.
- **Ângulos de `senta`/`levanta`**: nenhum — a pose estava certa (ver §1.4).
- **Ciclo de caminhada** (`andaA–D`): nenhum — já era antissimétrico e
  verificado em t64.
- **Boca dos adultos**: só abre/fecha (escala). Sem `boca-interior`, sem
  troca de forma por emoção — isso é passo 2.
- **Sobrancelhas dos adultos**: sem ids, não mexem (passo 2).
- **Arquivos obsoletos do fix 3/4** (`guto-3q-rig-corrigido.svg`,
  `personagens_fix3q.js`, `v2fix.html`): não aplicados, continuam como backup.
- **Irmã/vó**: fora do escopo (passo 1 era mãe/pai).

## 5. Efeitos visíveis que são intencionais (não são regressão)

- **Boca dos adultos fecha quando calam** (linha fina) e abre quando falam.
  Antes ficava sempre escancarada. É o mesmo comportamento do Guto — o
  motor agora trata os adultos como personagens, não como cenário.
- **Olhos dos adultos** passam a piscar e a seguir a emoção (`e.olho`).
- **Cabeça balança menos** ao andar/falar (dobra na cintura em vez de
  inclinar o corpo inteiro a partir dos pés). O ângulo total do torso não
  muda.

## 6. O que fica para os passos 2–4

- **Passo 2** (atuação snappy + follow-through + bocas dos adultos):
  `boca-interior` + `lingua` nos rigs de mãe/pai (o path do sorriso já é
  byte-idêntico ao `BOCAS.sorriso`, então a troca de forma é segura);
  sobrancelhas com ids; follow-through.
- **Passo 3** (câmera + parallax + vida de objeto): nada deste passo depende
  dele.
- **Passo 4** (reescrever os 23 planos do teste de 30 s) / encenação:
  aplicar o `x: 540` do plano 53 em `dados_v2.js` (1 linha; o draft
  `dados_p1.js` prova que funciona). O mesmo vale revisar se há outros
  planos com personagem fora do móvel que deveria sustentá-lo.
- **Fora do plano, observado de passagem**: a legenda cobre os pés do Guto
  em t141 (e em t119/t121 cobre as pernas) — pendência conhecida da área
  segura de legenda (2 linhas chegam a y≈1708, limite 1600); o coque da mãe
  é cortado ~20 unidades pelo viewBox `0 190 600 750` (pré-existente, igual
  no original — não mexido aqui).

## 7. Decisões que precisam do usuário

1. **Aplicar os drafts?** Para virar o estado oficial: copiar
   `personagens_p1.js` → `personagens.js`, `rig_p1.js` → `rig.js`,
   `engine_p1.js` → `engine.js`, e o `x: 540` do plano 53 em `dados_v2.js`.
   (Os rigs em `guto/rigs/` já são os arquivos-fonte; `personagens_p1.js`
   só os embute.) Sugestão: aplicar e commitar como um commit só do passo 1.
2. **Boca fechada em silêncio**: confirmar que o visual "boca fina quando
   calado" está bom para mãe/pai, ou preferir que a boca deles descanse mais
   aberta (isso exigiria um `fala` mínimo maior só para adultos — passo 2).
