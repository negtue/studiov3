# Playbook do formato — Vitinho + rede de referências

> **O que é este documento:** o checklist que TODA história do Guto tem que
> cumprir antes de entrar no formulário do item 6. Ele destila os padrões
> do canal de referência e da rede de perfis parecidos pesquisados na
> madrugada de 2026-12-10 — não é opinião, é o que os vídeos que performam
> fazem. O Antigravity usa este documento para criar histórias; a ferramenta
> (`packages/episode-builder/build_manifest.py`) impõe as regras que dão
> para impor em código; o resto é conferido na revisão por quadro.
>
> **Fontes:** pesquisa Vitinho
> (`pesquisa-vitinho-deep-dive.md`, 2026-12-10) e pesquisa de perfis
> similares (`pesquisa-perfis-similares.md`, 2026-12-10). Os números citados
> trazem a data da coleta; contadores mudam todo dia.

## 0. A regra das regras — nunca repetir uma história

A avó do Vitinho contava uma história por noite desde que ele nasceu, com
uma regra: **"nunca repetir uma história"** (vídeo "A origem das histórias
da avó", 23 nov 2026). É a justificativa interna do formato — e é a regra
do Guto também, imposta pelo Adeni (2026-12-09): **o FORMATO é sempre o
mesmo, a HISTÓRIA é sempre outra**.

- **Template = a estrutura do vídeo** (vertical 9:16, Guto narra em
  primeira pessoa, legendas grandes queimadas com palavra-chave amarela,
  história curta e emocional com regra/moral, loop do último quadro no
  primeiro). Isso se repete sempre — é o formato.
- **História = premissa + regra mágica + objeto mágico + cenários +
  coadjuvantes + SFX.** Isso NUNCA se repete. O sistema recusa (não só
  avisa) uma história que repete premissa, regra, objeto ou conjunto de
  cenários de uma história registrada (`registry.json`).

**O erro que já cometemos:** o piloto ("promessa quebrada") termina com a
estrela apagando/acendendo, e a demo "A carta esquecida" termina DE NOVO
com a estrela acendendo. Mesma regra de fechamento, mesmo objeto. O
Adeni apontou em 2026-12-10: essa é a repetição que ele não quer.

> **A demo da carta foi rebaixada a TESTE APENAS (Adeni 2026-12-10).**
> Ela está marcada com status `"teste"` no `registry.json` e o vídeo dela
> se chama `carta-esquecida-TESTE.mp4`. Ela NÃO é uma história válida
> entregue e NÃO serve de modelo para histórias novas — nem a história,
> nem a regra, nem o final. As técnicas de encenação que nasceram nela
> (apontar, carta que emerge, tremor da leitura) continuam válidas e
> estão no vocabulário (`src/engine/staging.ts`); o que não vale é copiar
> a história. **A prova do sistema agora é "O relógio parado"**
> (`relogio-parado`): o relógio da torre para às 3h e só volta a andar
> com um obrigado — regra, objeto e cenários (praça/sala) diferentes de
> tudo no registro, estrela sempre apagada.

**A estrela da camisa é IDENTIDADE, não clímax.** Ela está sempre no
peito do Guto (é o objeto que o identifica, como a sombra do Davi no
Mundo Narrado ou a seta do Vitinho), mas NÃO pode ser o objeto mágico /
a regra / o clímax de toda história. A validação recusa qualquer história
nova cujo clímax seja de novo "a estrela acende/apaga". Objetos mágicos
esperados: um relógio que para, uma porta que só abre para a verdade,
uma semente que cresce da noite para o dia — cada história, um objeto.

**Cenários também não repetem o conjunto.** A demo usou bairro/rua/sala
— o conjunto cotidiano de rua + casa. Uma história nova com o MESMO
conjunto de cenários é recusada; com o mesmo cenário PRINCIPAL, é
avisada. O cenário nasce da história (princípio do Adeni): se a história
pede um lugar novo, cria-se o cenário no padrão S2
(`docs/ITEM6-FERRAMENTA-EPISODIO.md`, "cenário novo") — não se força a
história a caber no bairro de novo.

## 1. A estrutura da história (Vitinho, ~15 sinopses confirmadas)

| Batida | O que é | Exemplo do Vitinho |
| --- | --- | --- |
| **1. Gancho — a regra no título e na primeira frase** | A premissa cabe numa frase e já é o título. Uma regra só, instantaneamente compreensível. | "Nesta cidade, ninguém mente" (3,2 M plays); "tudo é decidido no pedra, papel e tesoura"; "as poças te levam para o mundo invertido" |
| **2. Desenvolvimento — viver sob a regra** | O protagonista vive a regra no cotidiano (escola, rua, casa, padaria). A regra gera um problema concreto e traz coadjuvantes. Os cenários mudam várias vezes dentro do vídeo. | "ninguém mente": o mistério do livro de receitas roubado; "pedra, papel e tesoura": a regra vira o motor cômico do dia |
| **3. Preço pessoal** | A regra cobra algo do protagonista (vergonha, medo, saudade, culpa). Sem preço, a história não emociona. | "Os pontos na palma": o valor não é o número, é quem vai te procurar; "O envelope do destino": preocupar-se é pior que viver |
| **4. Virada — a revelação que reenquadra tudo** | O que parecia uma coisa era outra. A virada reinterpreta a história inteira, não só explica o final. | "ninguém mente": o "ladrão" roubou para fazer o bolo surpresa dos 80 anos da avó; "O monstro da rua": o monstro é um viúvo solitário, os olhos vermelhos viram azuis com o café; "A cidade das trocas": a voz que narra não é a do Vitinho, é uma IA |
| **5. Moral encarnada, nunca sermão** | A moral é vivida na cena final, não discursada. Uma frase curta. | "a bondade é a verdadeira qualificação" ("A prova da escola"); "aceitar os próprios traços" ("A cidade das trocas") |
| **6. Fechamento — pergunta ao espectador** | O vídeo termina com uma pergunta direta, que ativa os comentários. | "Você carregaria quem você ama?"; "E você? Contaria o seu maior segredo pro seu melhor amigo?" A bio repete: "Segue a gente se alguma história te fez rir ou chorar" |

**A receita do gênero (MakeViral, análise dos virais de desenho com
moral):** 6 batidas — (1) herói + desejo na cena; (2) mundo + um amigo,
elenco pequeno até o fim; (3) problema/erro (ganância, orgulho, preguiça,
medo); (4) piora uma vez; (5) virada gentil (alguém ajuda ou o herói
escolhe melhor); (6) final feliz e a moral numa frase curta. Gancho nos
primeiros 2 segundos nomeando herói + desejo. O piloto do Guto já segue
a maior parte; o que falta fechar nas histórias novas é o gancho
nomeando herói + desejo na primeira frase e a batida "piora uma vez".

**Serialização vs. variedade (rede):** "Parte 2", "CONTINUA..." e séries
em 8 partes (Stickerzeiros, Mundo Narrado, Fruit Tales) fazem o público
voltar — mas os comentários também mostram fadiga ("sempre a mesma
história, só mudam os personagens de IA", nos vídeos de frutas). A
resposta do Guto: serializar *arcos dentro de uma mesma história*
(várias partes da mesma história), nunca repetir a premissa.

## 2. Tudo que é falado acontece

No Vitinho, a narração é ilustrada: quando ele fala da seta, a seta
aparece na cabeça dele; quando fala do balão, o balão sobe; quando fala
que ninguém mente, a cena mostra a pessoa tentando mentir e não
conseguindo. A regra não é só dita — ela acontece na tela.

**Regra do Guto (Adeni 2026-12-10):** cada fala do formulário tem o campo
obrigatório `acao` — a ação visível na tela naquela fala. Narração sem
ilustração não é o formato. O vocabulário narração → encenação está em
`src/engine/staging.ts` (espelho em
`packages/episode-builder/staging-map.json`): cada verbo comum (abrir,
levar/ir, ler, segurar, entregar, apontar, esperar, reagir) mapeia para
pose/gesto/animação de prop que o sistema já desenha. O que ainda não
existe está em `STAGING_GAPS` como lacuna documentada — não inventar
encenação: a mão do Guto não toca a caixa, a tampa não abre, a Vó não
olha para baixo ao ler (a leitura é contada pela carta aberta + tremor).

**Metáforas físicas fixam a moral melhor que discursos** (rede): o prato
quebrado do Zack D. Films (palavras machucam como prato estilhaçado), a
sombra do Davi (Mundo Narrado), a estrela do Guto. Cada história se
constrói em torno de UM objeto mágico visível — e esse objeto é
diferente a cada história (ver seção 0).

## 3. Formato visual

- **Desenho:** 2D chapado, cores vivas, formas simples, contorno escuro,
  vertical 9:16, sem gradiente. (Vitinho; o 2D é o diferencial — a cena
  brasileira de histórias morais é dominada por dramatização realista ou
  com IA: Cleiton Luiz, Contos da Vall. Não trocar por realismo de IA.)
- **Guto:** quase sempre frontal — corpo inteiro/plano médio ou close de
  rosto. Perfil não existe no referência; no máximo um leve 3/4 em grupo.
- **Legendas:** grandes, queimadas no vídeo, palavra-chave em amarelo e
  o resto em branco — o elemento visual mais marcante. Frases curtas
  (1–4 palavras por cartão), sincronizadas com a voz. **Legenda nunca
  cobre as pernas:** a regra é de câmera (panY/zoom por corte, validada
  em `EpisodeCutSchema`/`build_manifest.py`), nunca levantando o
  personagem (levantar faz os pés saírem do chão). Ver
  `docs/ITEM6-FERRAMENTA-EPISODIO.md`, passo 4.
- **Planos e câmera:** planos fixos alternando plano geral/médio e close
  de rosto; os cortes seguem a narração (~2,7–3,3 s por corte; "ninguém
  mente": 52 cortes, 3,29 s/corte, ~171 palavras/min). Cenários mudam
  várias vezes no mesmo vídeo.
- **Coadjuvantes:** aparecem em quase todos os vídeos — pais, crianças,
  vizinhos, colegas — frontais, gesticulando. O Guto é protagonista e
  narrador; os outros são coadjuvantes na cena.
- **Narrador fora de cena:** em várias histórias o Vitinho só narra e
  outro personagem protagoniza ("Coração inteiro", "A prova da escola" —
  o menino Caio). O sistema já suporta: o falante pode não estar no
  elenco, e quem está em cena ouve (gesto "ouvinte").
- **Efeitos pontuais:** brilho no rosto, HUD de videogame (corações,
  "+50", placar), halos, balões de pensamento. Efeitos são biblioteca
  (`src/engine/Effects.tsx`), não enfeite obrigatório: só entram quando
  a história pede.
- **Loop:** o último quadro volta ao primeiro (o piloto começa e termina
  no close da estrela; no estudo local, 54/64 vídeos do Vitinho têm loop
  literal). O `PilotoV3` impõe isso em código (frame 0 e último frame =
  StarCloseUp).
- **Um objeto mágico visível por história** (ver seção 0).

## 4. Narração, voz, música e SFX

- **Narração em primeira pessoa** ("eu"), tom caloroso, jovem, gentil,
  emotivo, ~171 palavras/min. O Guto narra e protagoniza; os outros são
  coadjuvantes.
- **Voz real, não IA:** até ~9 nov 2026 a narração do Vitinho era voz de
  IA/TTS. Em "A cidade das trocas" (9 nov) a história revela que a voz
  não é a do Vitinho — e a partir daí o criador passou a usar a voz real
  dele. A audiência comemorou nos comentários e o vídeo virou o maior do
  canal (7,5 M plays, 1,6 M likes, 16,3 mil comentários). Autenticidade
  virou o diferencial. Relevante para o item 7 (Voice Studio): não
  assumir que voz sintética é neutra.
- **Música: nenhuma trilha de fundo detectada.** Os 11 vídeos do TikTok
  consultados trazem todos "Music: som original". O áudio é a narração
  como elemento dominante. (Decisão do Adeni 2026-12-09: sem trilha no
  piloto por enquanto.)
- **SFX: por história, nunca global.** A presença de SFX no perfil não
  foi verificável por texto — não afirmar que não há SFX. No Guto, cada
  história cria a sua tabela de SFX; nunca copiar a do piloto. Um som
  curto e sincronizado com o visual vende "premium" (Gridflux: 13 sons
  de interface em cartões; Wesley Santos: som no quadro exato, sem
  abafar a voz).

## 5. Duração e ritmo de postagem (Vitinho, medido 2026-12-10)

- Durações no TikTok: 1:12 a 2:54; média ~2:22, mediana ~2:29. O piloto
  do Guto tem 2:17 — dentro da faixa.
- ~1 vídeo a cada 1–3 dias no TikTok; postagens concentradas às 11:00 e
  às 17:00 (-03). Séries saem diariamente, com cliffhanger.
- Vídeos longos rendem pouco ("Agente Vitinho" 6:32/8:17, ~50–68 mil
  views, contra 1,3–3,2 M dos Shorts). O formato que performa é o Short
  vertical de ~2–3 min.

## 6. Checklist obrigatório da história (antes do formulário)

Toda história nova tem que responder SIM a tudo — o formulário do item 6
exige os campos, e o `build_manifest.py` valida contra o registro:

1. A premissa cabe numa frase e é diferente da premissa de toda história
   registrada? (campo `story.premissa`)
2. A regra mágica cabe numa frase de até 12 palavras, é diferente de
   toda regra registrada, e já está no título/primeira frase?
   (campo `story.rule`)
3. O objeto mágico é UM objeto físico visível, diferente do objeto de
   toda história registrada — e NÃO é a estrela? (campo `story.object`)
4. A história tem 2–3 exemplos que provam a regra no cotidiano, e o Guto
   paga um preço pessoal?
5. Tem uma virada que reinterpreta tudo (não só explica o final)?
   (campo `story.virada`)
6. A moral cabe numa frase só e é encarnada na cena final, não discursada?
   (campo `story.moral`)
7. Termina com uma pergunta direta ao espectador? (campo
   `story.perguntaFinal`)
8. O conjunto de cenários é diferente do de toda história registrada — e
   o cenário nasceu da história, não do conjunto padrão?
9. Cada fala tem uma `acao` visível (o que é falado acontece)? Ver
   `staging-map.json`.
10. A tabela de SFX é nova, só com os sons que ESTA história pede?
11. O último quadro volta ao primeiro (loop)?

## 7. O que NÃO fazer (erros já cometidos e documentados)

- Não repetir premissa/regra/objeto/cenários de história registrada
  (seção 0 — o erro do piloto + demo com a estrela).
- Não narrar sem mostrar (a carta não pode "brotar" na mão; o Guto não
  pode "levar" parado; a Vó não pode "ler" sem a carta aberta).
- Não cobrir as pernas com a legenda; não levantar o personagem para
  "resolver" a legenda (ele flutua).
- Não usar prop de mão do tamanho do tronco (envelope era 170×110 e
  parecia um cartaz; o certo é 120×78 — ver `PROP_SIZE_RULES`).
- Não copiar a tabela de SFX do piloto; não colocar trilha por enquanto.
- Não trocar o 2D chapado por realismo de IA.
- Não afirmar que o perfil de referência não tem SFX (não foi
  verificável) nem que todos os 95 vídeos foram assistidos (8 assistidos
  + 87 por título/miniatura em 2026-12-09; a pesquisa noturna usou
  metadados/texto, sem assistir/ouvir nenhum vídeo).
