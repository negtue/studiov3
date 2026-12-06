# Encenação v2 — piloto do Guto

**Episódio:** “Nesta casa, toda promessa quebrada apaga a estrela” ·
**Arquivo executável:** `guto/motor/dados_v2.js` (formato `dados_teste.js`) ·
**Base:** `ROTEIRO.md` (v1, 34 planos), `COMPARACAO.md`, `MOTOR.md`,
`_revisao/REVISAO-30s.md`, `estudo-tiktok/ESTUDO.md`

> A v2 não reescreve o roteiro: ela **reencena** o mesmo texto com a gramática
> que o motor já provou no teste de 30 s (câmera, corte, corpo inteiro,
> gestos, inserts). O que muda é onde a câmera está, quanto tempo ela fica
> e quantos lugares a história visita.

## 1. Regras da v2

1. **O áudio não muda.** As 34 falas de `piloto/build/audio/01–34` somam
   150,732 s e têm durações fixas. Cada fala vira **1 ou 2 planos visuais**;
   nenhum tempo de fala foi inventado. As legendas continuam presas ao áudio,
   não ao corte visual (119 blocos, 2–4 palavras, nenhum órfão).
2. **Uma única decisão editorial de áudio:** a fala 32 (“Porque promessa não
   é o que a gente diz.”, 3,042 s) foi **cortada**. É a moral explicada que
   a `COMPARACAO.md` manda tirar. O tempo dela vira um hold silencioso no
   plano final (loop), então o total continua 2:31. Para montar o áudio da
   v2 é preciso remontar a narração sem o `32.wav` (ver §6).
3. **Só cenários que o motor já desenha:** sala, cozinha, quarto, quarto2,
   corredor, rua e estrela. Banheiro e quintal continuam faltando (ver §7).
4. **Só gestos que o motor já tem:** `aponta`, `abre`, `aperta`, `olha-peito`,
   `recua`, `enverga`, `assusta`, `fala` + caminhada/senta do rig `guto3q`.
5. **Enquadramento pela tabela do `MOTOR.md`:** wide k 1,00–1,045 · dois-shot
   k 1,00–1,045 · médio k 1,40–1,47 · close k 1,47–1,52 · peito k 1,53–1,58
   (foco_estrela, estrela em y≈1420) · insert k 2,0–2,18 (sem elenco).

## 2. Métricas da v2 (validadas pelo gerador)

| métrica | v2 |
|---|---:|
| planos | **55** |
| duração total | **150,732 s (2:31)** |
| plano médio | **2,74 s** (meta 2,4–3,0) |
| plano mais curto / mais longo | 2,00 s / 6,02 s |
| planos acima de 4 s | 3, todos justificados (§4) |
| legendas | 119 blocos (2–4 palavras) |
| palavras narradas | 340 (349 − 9 da fala 32 cortada) |
| cenários distintos | 7 tipos (sala, cozinha, quarto, quarto2, corredor, rua, estrela) |

### Batidas na v2

| batida | planos | tempo | % |
|---|---:|---:|---:|
| Premissa | 1 | 0:00–0:06 | 4,0% |
| Exemplos | 10 | 0:06–0:34 | 18,9% |
| Custo pessoal | 7 | 0:34–0:53 | 12,1% |
| Incidente | 7 | 0:53–1:12 | 12,7% |
| Investigação (ex-tentativas) | 10 | 1:12–1:34 | 14,7% |
| Revelação | 7 | 1:34–1:53 | 12,7% |
| Clímax | 10 | 1:53–2:21 | 18,4% |
| Moral-imagem (sem moral falada) | 2 | 2:21–2:25 | 2,8% |
| Botão + loop | 1 | 2:25–2:31 | 3,7% |

### Cenários na v2

| cenário | planos | tempo | % |
|---|---:|---:|---:|
| quarto2 | 21 | 52,02 s | 34,5% |
| sala (dia/tarde/noite) | 12 | 33,89 s | 22,5% |
| estrela | 5 | 19,73 s | 13,1% |
| corredor | 6 | 15,16 s | 10,1% |
| quarto | 4 | 11,48 s | 7,6% |
| cozinha | 4 | 10,96 s | 7,3% |
| rua | 3 | 7,50 s | 5,0% |
| **quarto + quarto2** | **25** | **63,50 s** | **42,1%** |

## 3. Comparativo v1 × v2 × Vitinho

Referência Vitinho: “Nesta cidade, ninguém mente” (2:54, 52 planos), dados de
`COMPARACAO.md` e `ESTUDO.md`.

| | v1 (piloto) | v2 (esta encenação) | Vitinho |
|---|---:|---:|---:|
| duração | 2:31 | 2:31 | 2:54 |
| planos / cortes | 34 | **55** | 52 |
| plano médio | 4,43 s | **2,74 s** | 3,29 s |
| palavras narradas | 349 | 340 (fala 32 cortada) | ~380 |
| ritmo da fala (ppm) | 139 | 139 (áudio igual) | ~171 |
| premissa | 3 planos, 0–7% | **1 plano, 0–4%** | 0–4% |
| incidente | 0:53 (35%) | 0:53 (35%) — ver §6 | ~0:30 (18–25%) |
| investigação | 15% (5 planos, 1 cenário) | **14,7% (10 planos, 5 palcos)** | ~40% |
| % no quarto | 50,8% (76,6 s) | **42,1% (63,5 s)** | não medido no estudo |
| cenários distintos | 6 | **7 (+quarto2)** | 6 locais |
| enquadramento | busto centralizado | corpo inteiro, 7 tipos de plano | corpo inteiro, variado |
| texto dentro do mundo | só 1 cartaz discreto | cartaz, bolo, fogão, cobertor (ver §5) | placas, relógios, cartazes |
| moral | explicada em 2 planos (7,26 s) | **só imagem (2 planos, 4,22 s)** | embutida, nunca letreiro |
| trilha | nenhuma | nenhuma (prevista: pad −28 LUFS, atos 2 e 6) | voz + trilha baixa |
| loop | sim | sim (plano 55 = plano 1) | sim (54/64 vídeos) |

**Leitura honesta:** a v2 fecha a distância em ritmo (2,74 s/plano, dentro da
meta e mais rápido que o Vitinho), em variedade de palco e em moral. Ela
**não** fecha a distância em três pontos que dependem de áudio novo — ver §6.

## 4. Os 3 planos acima de 4 s (únicas exceções)

| plano | dur | por quê |
|---|---|---|
| 1 — premissa | 6,02 s | A fala 1 tem 6,018 s de áudio. É o gancho: regra + estrela em push-in. Encurtar para ~4 s exige regravar a fala 1 sem “É assim desde que eu me lembro” (v3). |
| 47 — clímax | 4,03 s | Close segurado do “eu só fiquei”. O Vitinho segura o close emocional no pico (ESTUDO §2.10); cortar aqui quebraria o clímax. |
| 55 — botão/loop | 5,58 s | Fala 34 (2,538 s) + hold silencioso de 3,042 s — o tempo da fala 32 cortada. É o quadro do loop; o TikTok emenda o fim no começo. |

Nenhum outro plano passa de 3,86 s. O plano mais curto tem 2,00 s — a v2 não
usa a cadência de stress test (1,26 s/plano) do teste de 30 s.

## 5. Plano a plano

Tempos em segundos (arredondados a 2 casas). `enq k` é o intervalo de escala
da câmera; o foco `f` segue a tabela do `MOTOR.md` (rosto close y≈687,
peito médio y≈846, peito close y≈804, wide/dois-shot y≈1000/1040).
“Legenda” é o `cap` da fala — os 119 blocos de legenda queimada estão em
`dados_v2.js` (`window.LEGENDAS`), presos ao áudio.

| # | tempo | dur | fala | cenário | tipo | enq k | elenco | ação / emoção | trans | legenda |
|---:|---|---|---|---|---|---|---|---|---|---:|
| 1 | 0.00–6.02 | 6.02 | 1 | estrela | insert estrela | 1.15–1.48 | — | serio | fade | apaga a estrela |
| 2 | 6.02–9.30 | 3.28 | 2 | sala | wide | 1.00–1.04 | guto | aponta / feliz | corte | desde os cinco anos |
| 3 | 9.30–13.16 | 3.86 | 3 | sala | médio | 1.40–1.47 | guto | olha-peito / carinho | corte | nasceu comigo |
| 4 | 13.16–15.64 | 2.48 | 4 | cozinha | dois-shot | 1.00–1.04 | pai, guto | feliz | corte | o bolo |
| 5 | 15.64–18.12 | 2.48 | 4 | cozinha | insert | 2.00–2.18 | — | serio | corte | o bolo |
| 6 | 18.12–21.12 | 3.00 | 5 | cozinha | médio | 1.45–1.51 | mae | tensao | corte | antes do primeiro pedaço |
| 7 | 21.12–24.11 | 3.00 | 5 | cozinha | insert | 2.00–2.18 | — | serio | corte | antes do primeiro pedaço |
| 8 | 24.11–26.52 | 2.41 | 6 | sala | dois-shot | 1.00–1.04 | mae, guto | carinho | fade | a chuva |
| 9 | 26.52–28.93 | 2.41 | 6 | sala | peito | 1.47–1.52 | guto | feliz | corte | a chuva |
| 10 | 28.93–31.69 | 2.76 | 7 | sala | dois-shot | 1.00–1.04 | guto, irma | carinho | corte | promessa é promessa |
| 11 | 31.69–34.45 | 2.76 | 7 | sala | médio | 1.40–1.47 | guto | abre / serio | corte | promessa é promessa |
| 12 | 34.45–36.60 | 2.16 | 8 | quarto2 | wide | 1.00–1.04 | guto | serio | fade | naquela noite |
| 13 | 36.60–38.76 | 2.16 | 8 | quarto2 | médio | 1.40–1.47 | guto | tensao | corte | naquela noite |
| 14 | 38.76–42.50 | 3.74 | 9 | quarto | close | 1.47–1.52 | irma | tensao | corte | fica comigo? |
| 15 | 42.50–45.02 | 2.52 | 10 | quarto2 | wide | 1.00–1.04 | guto | aperta / tensao | corte | medo do trovão |
| 16 | 45.02–47.53 | 2.52 | 10 | quarto2 | close | 1.47–1.52 | guto | culpa | corte | medo do trovão |
| 17 | 47.53–50.13 | 2.60 | 11 | quarto2 | médio | 1.40–1.47 | guto | aperta / emocao | corte | eu prometi |
| 18 | 50.13–52.73 | 2.60 | 11 | quarto2 | peito | 1.53–1.58 | guto | feliz | corte | eu prometi |
| 19 | 52.73–55.38 | 2.65 | 12 | rua | wide | 1.00–1.04 | guto | tensao | zoom | o chamado |
| 20 | 55.38–58.03 | 2.65 | 12 | rua | close | 1.47–1.52 | guto | assusta / tensao | corte | o chamado |
| 21 | 58.03–60.61 | 2.58 | 13 | quarto2 | wide | 1.00–1.04 | guto | carinho | corte | quase dormindo |
| 22 | 60.61–63.19 | 2.58 | 13 | quarto2 | médio | 1.40–1.47 | guto | recua / tensao | corte | quase dormindo |
| 23 | 63.19–66.18 | 2.99 | 14 | corredor | wide | 1.00–1.04 | guto | serio | corte | eu saí |
| 24 | 66.18–69.02 | 2.84 | 15 | estrela | insert estrela | 1.90–2.20 | — | serio | corte | ela piscou |
| 25 | 69.02–71.86 | 2.84 | 15 | corredor | peito | 1.47–1.52 | guto | culpa | corte | ela piscou |
| 26 | 71.86–74.07 | 2.21 | 16 | rua | wide | 1.00–1.04 | guto | tensao | fade | ela não olhou |
| 27 | 74.07–76.27 | 2.21 | 16 | quarto2 | wide | 1.00–1.04 | guto | serio | corte | ela não olhou |
| 28 | 76.27–78.44 | 2.17 | 17 | corredor | médio | 1.40–1.47 | guto | recua / culpa | corte | desculpa |
| 29 | 78.44–80.61 | 2.17 | 17 | corredor | close | 1.47–1.52 | guto | culpa | corte | desculpa |
| 30 | 80.61–82.61 | 2.00 | 18 | quarto2 | insert | 2.00–2.18 | — | serio | corte | o cobertor |
| 31 | 82.61–84.61 | 2.00 | 18 | quarto2 | wide | 1.00–1.04 | guto | abre / culpa | corte | o cobertor |
| 32 | 84.61–87.10 | 2.49 | 19 | corredor | insert | 2.00–2.18 | — | serio | corte | o cartaz |
| 33 | 87.11–89.60 | 2.49 | 19 | corredor | médio | 1.40–1.47 | guto | aponta / culpa | corte | o cartaz |
| 34 | 89.60–91.83 | 2.23 | 20 | sala | wide | 1.00–1.04 | guto | serio | fade | mais cinza |
| 35 | 91.83–94.06 | 2.23 | 20 | sala | peito | 1.53–1.58 | guto | culpa | corte | mais cinza |
| 36 | 94.06–97.48 | 3.43 | 21 | sala | wide | 1.00–1.04 | vo | carinho | fade | a vó Dalva |
| 37 | 97.48–100.55 | 3.07 | 22 | sala | close | 1.47–1.52 | vo | carinho | corte | quem acredita |
| 38 | 100.55–103.62 | 3.07 | 22 | sala | médio | 1.40–1.47 | guto | emocao | corte | quem acredita |
| 39 | 103.62–106.02 | 2.40 | 23 | sala | close | 1.47–1.52 | vo | carinho | corte | vê você |
| 40 | 106.02–108.41 | 2.40 | 23 | estrela | insert estrela | 1.90–2.20 | — | serio | corte | vê você |
| 41 | 108.41–110.84 | 2.42 | 24 | quarto | close | 1.47–1.52 | irma | serio | corte | parou de acreditar |
| 42 | 110.83–113.26 | 2.42 | 24 | quarto | médio | 1.40–1.47 | guto | culpa | corte | parou de acreditar |
| 43 | 113.26–115.86 | 2.60 | 25 | quarto2 | wide | 1.00–1.04 | guto | serio | corte | sem prometer |
| 44 | 115.86–118.46 | 2.60 | 25 | quarto2 | médio | 1.40–1.47 | guto | tensao | corte | sem prometer |
| 45 | 118.46–121.02 | 2.56 | 26 | quarto2 | médio | 1.40–1.47 | guto | serio | corte | mas lembrei |
| 46 | 121.02–123.59 | 2.56 | 26 | quarto2 | close | 1.47–1.52 | guto | emocao | corte | mas lembrei |
| 47 | 123.59–127.61 | 4.03 | 27 | quarto2 | close | 1.47–1.52 | guto | carinho | corte | eu só fiquei |
| 48 | 127.61–130.51 | 2.90 | 28 | quarto | close | 1.47–1.52 | irma | carinho | corte | você vai ficar? |
| 49 | 130.51–132.83 | 2.32 | 29 | quarto2 | close | 1.47–1.52 | guto | serio | corte | não prometo |
| 50 | 132.83–135.16 | 2.32 | 30 | quarto2 | close | 1.47–1.52 | guto | carinho | corte | eu fico |
| 51 | 135.16–138.05 | 2.89 | 31 | estrela | insert estrela | 1.15–1.48 | — | serio | corte | mais forte |
| 52 | 138.04–140.93 | 2.89 | 31 | quarto2 | peito | 1.53–1.58 | guto | feliz | corte | mais forte |
| 53 | 140.93–143.04 | 2.11 | 33 | quarto2 | wide | 1.00–1.04 | guto | carinho | fade | é o que se espera |
| 54 | 143.04–145.15 | 2.11 | 33 | quarto2 | peito | 1.53–1.58 | guto | carinho | corte | é o que se espera |
| 55 | 145.15–150.73 | 5.58 | 34 | estrela | insert estrela | 1.15–1.48 | — | serio | corte | boa noite |

### Notas de encenação por plano (o que a tabela não mostra)

- **1 e 55 — o loop é literal:** o plano 55 usa o mesmo enquadramento do
  plano 1 (insert estrela acesa, k 1,15–1,48). Na primeira vez a legenda é
  “apaga a estrela”; na última, “boa noite”. O sentido muda, a imagem não.
- **14, 41, 48 — closes da irmã em `quarto`, não `quarto2`:** o cenário
  `quarto2` já desenha a irmã dormindo de costas; colocar a personagem
  `irma` nele duplicaria a personagem. Nos planos em que ela é o elenco, usa
  `quarto`.
- **23, 26, 43 — caminhada de verdade:** o Guto atravessa o quadro com
  `traj` + `atuacao.anda` (rig `guto3q`), a mesma gramática da cena-prova de
  8 s. São os três momentos em que o corpo inteiro dele se desloca.
- **45 e 53 — sentar:** pose `senta` do rig (`dy ≈ −50`). O plano 45 é em
  plano médio — validar no render se a base precisa de ajuste; a cena-prova
  usou o sentar em wide.
- **26–35 — a investigação troca de lugar a cada tentativa:** rua → quarto2
  → corredor → quarto2 → corredor → sala. Na v1 as 5 tentativas eram 5
  closes no mesmo quarto. O texto das falas não muda; o que muda é o palco.
- **32 — insert do cartaz:** depende de desenho novo no motor (ver §7). Sem
  ele, o plano renderiza um corredor vazio — é o único plano da v2 que hoje
  não tem o que mostrar.
- **38 e 42 — reações:** a revelação ganha dois planos de reação do Guto
  (olha para a vó; olhar baixo). Na v1 a revelação era só a vó falando.
- **8, 9 e 20 — trovão:** `flash` dentro do plano (o motor já suporta).
- **Transições por batida:** premissa `fade` · exemplos `corte` (fade no
  plano 8) · custo `fade` · incidente `zoom` (plano 19) · investigação
  `corte` (fades nos planos 26 e 34) · revelação `fade` · clímax `corte` ·
  moral-imagem `fade` · botão `corte` (o corte seco do loop).

### Piadas visuais e texto no mundo (uma a cada ~25 s)

| onde | o que |
|---|---|
| plano 5 — insert do bolo | o bolo perfeito, brilhando (antes de queimar) |
| plano 7 — insert do fogão | o fogão fumando; a fumaça é a piada |
| plano 10 — sala, tarde | Guto e irmã lado a lado; o relógio e os quadros da sala já existem no motor |
| plano 30 — insert do cobertor | o cobertor preferido em close, como objeto |
| plano 32 — insert do cartaz | o cartaz de desculpa colado na porta — texto diegético (a desenhar) |
| plano 53 — wide quarto2 | a irmã dormindo com a mão na dele: a imagem que substitui a moral falada |

Falta ainda um letreiro no mundo (“PROMESSA É PROMESSA” na sala, plano 11)
e o brilho da boca do fogão (plano 7) — ver §7.

## 6. Inconsistências de áudio registradas (não inventadas)

A v2 foi desenhada **dentro** do áudio que existe. Estas são as fricções
entre o que a `COMPARACAO.md` pede e o que o áudio permite — nenhuma foi
resolvida inventando tempo:

1. **Premissa de ~4 s: impossível com a fala 1 atual.** A fala 1
   (“Nesta casa, toda promessa quebrada apaga a estrela. É assim desde que
   eu me lembro.”) tem 6,018 s. A v2 comprime a premissa para **1 plano**,
   mas ele dura 6,02 s. Para chegar a ~4 s é preciso regravar a fala 1 sem
   a segunda frase (v3).
2. **Incidente aos 0:25: impossível com a narração atual.** O incidente
   (fala 12, “O trovão veio de novo…”) começa aos **52,73 s** porque as
   falas 2–11 somam 52,73 s antes dele. A v2 encurta o *caminho visual*
   até lá (10 planos de exemplos em vez de 6, 7 de custo em vez de 4), mas
   o relógio não muda. Levar o incidente para 0:25 exige reordenar ou
   regravar a narração (v3).
3. **Investigação de 40%: impossível sem narração nova.** O miolo de
   investigação tem 22,19 s (14,7%) porque as falas 16–20 somam 22,19 s.
   A v2 multiplica os planos (10) e os palcos (5) dentro desse tempo, mas
   a fatia do relógio é a mesma da v1. Vitinho passa ~40% do vídeo
   investigando; para chegar lá, a jornada precisa de mais texto (v3).
4. **Ritmo da fala: 139 ppm, não 171.** São 340 palavras em 147,69 s de
   narração. O Vitinho fala a ~171 ppm. Acelerar a narração (ou regravar
   mais enxuta) é decisão de v3 — a v2 compensa com cortes mais curtos.
5. **Fala 32 cortada — remontar o áudio.** A narração da v2 é
   `01–31 + 33–34.wav` (147,690 s). O `montar.py` / `narracao.wav` atual
   inclui a 32; para renderizar a v2 é preciso remontar sem ela e deslocar
   as legendas das falas 33–34 em −3,042 s (já feito em `dados_v2.js`:
   fala 33 começa em 140,934 s; fala 34 em 145,152 s).
6. **Fala 22 é a mais longa (6,138 s).** Foi dividida em close da vó +
   reação do Guto (planos 37–38), sem tocar no áudio.
7. **Lip sync por fala não existe na v2.** Só a cena-prova tem envelope
   RMS real (`window.FALA`, fala 30). Nos demais planos o motor usa a boca
   sintética. Para o piloto, gerar o envelope por fala (ver §7).

## 7. Pendências que a v2 expõe mas não resolve

| # | pendência | onde dói na v2 |
|---|---|---|
| 1 | **Rig da irmã e dos outros sem `id`s** | Planos 14, 28, 36–37, 39, 41, 48: a boca de irmã/vó não mexe (`boca: null` em `dados_v2.js`). O motor só anima rosto/boca do Guto. Próximo passo: renomear os grupos dos rigs de mãe/pai/vó/irmã com os mesmos `id`s do Guto (MOTOR.md). |
| 2 | **Sobrancelhas sob a franja** | `sob`/`sobY` não produzem leitura visível no rig atual. Emoção hoje é boca + olhos + cabeça. Decisão: subir a franja/redesenhar o cabelo ou remover o código morto. |
| 3 | **Legenda de 2 linhas vs área segura** | Blocos longos chegam a y≈1708; a área segura inferior é 1600. Na v2 os blocos seguem a regra de 2–4 palavras (119 blocos, nenhum órfão), mas um bloco de 2 linhas em close ainda pode encostar na UI do TikTok. Opções: subir para 1480 ou reduzir para 76 px. |
| 4 | **Cartaz não existe no motor** | Plano 32 (insert do cartaz) renderiza corredor vazio hoje: `quarto()` ignora `p.cartaz` e `corredor()` não tem cartaz. Desenhar o cartaz com o texto “DESCULPA” em `corredor()`/`quarto()`. |
| 5 | **Insert do fogão ilegível** | Plano 7: bloco escuro + fumaça. Falta brilho de boca do fogão ou panela para ler “fogão” sem contexto (REVISAO-30s #3). |
| 6 | **Cenários novos** | Banheiro e quintal não existem. A v2 contorna com corredor/rua/sala; um episódio 2 vai precisar deles. |
| 7 | **SFX e trilha** | Sem trovão, porta, respiração ou pad. Previsto: pad suave a −28 LUFS nos atos 2 e 6, whoosh nas transições, impacto seco quando a estrela apaga, sino mínimo quando acende. |
| 8 | **Lip sync por fala** | Envelope RMS só existe para a fala 30 (“Eu fico.”). Gerar `window.FALA` por fala do piloto. |
| 9 | **Senta em plano médio (plano 45)** | Validar no render: a pose `senta` foi provada em wide (cena-prova); em médio a base pode precisar de ajuste. |
| 10 | **Costas e perfil pleno** | 3/4 é o máximo atual. Passada de perfil e sentar de perfil exigem desenho novo. |
| 11 | **Letreiro “PROMESSA É PROMESSA”** | Texto no mundo previsto no plano 11; a sala já tem quadros e relógio, mas não o letreiro. |

## 8. Como rodar a v2 (sem render completo)

A v2 é um rascunho executável, não um render. Para pré-visualizar:

```powershell
# 1. copiar o palco de teste (ele já carrega rig.js; index.html não carrega)
Copy-Item guto\motor\teste.html guto\motor\v2.html
# 2. em v2.html, trocar dados_teste.js por dados_v2.js
# 3. abrir v2.html no navegador e chamar MOTOR.render(t) no console,
#    ou pré-visualizar quadros com render.py:
$py = "C:\Users\adeni\Desktop\studiov3\estudo-tiktok\.venv\Scripts\python.exe"
& $py guto\motor\render.py --html=v2.html --out=_preview_v2 5.4 24.9 64.0 119.0 141.0
```

Para o vídeo completo seria preciso um `montar_v2.py` (análogo a
`montar_teste.py`) + remontar a narração sem o `32.wav` — fora do escopo
desta encenação, que entrega só o plano e o `dados_v2.js`.

## 9. Arquivos

| arquivo | o que é |
|---|---|
| `guto/piloto/ENCENACAO-V2.md` (este) | plano plano a plano, métricas, comparativo, pendências |
| `guto/motor/dados_v2.js` | 55 planos + 119 blocos de legenda + `TOTAL = 150.732` (gerado por `/tmp/gerar_v2.py`; não editar à mão — reeditar o gerador e rodar de novo) |
| `guto/piloto/ROTEIRO.md`, `guto/motor/dados.js`, `guto/motor/dados_teste.js`, `guto/motor/engine.js` | **não alterados** |

## 10. Decisões abertas para o Adeni

1. **Regravar a narração (v3)?** Sem regravar, premissa fica em 6,02 s,
   incidente em 0:53 e investigação em 14,7%. Com narração a ~171 ppm, o
   mesmo texto caberia em ~2:02 — ou daria para escrever mais jornada.
2. **Cortar a fala 32 de vez?** A v2 já corta. Se preferir manter a moral
   falada, é só devolver a fala 32 e tirar o hold do plano 55 (total volta
   a 150,732 s do mesmo jeito, mas o episódio volta a “explicar”).
3. **Cartaz e letreiro agora ou no próximo ciclo?** O plano 32 depende de
   desenho novo no motor; sem ele, renderiza corredor vazio.
4. **Rig da irmã/vó antes ou depois do primeiro render v2?** Sem ele, as
   falas da irmã e da vó têm boca parada — o defeito mais visível da v2.
5. **Sobrancelhas:** redesenhar o cabelo para revelar a testa, ou assumir
   emoção só por boca + olhos + cabeça?
