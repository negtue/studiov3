/**
 * Vocabulário narração → encenação (item 6, generalização do lote fix).
 *
 * Fonte: os exemplos do Vitinho (@aprendendocomvitinho1) e da rede de
 * referências pesquisada (docs/REFERENCIAS-FORMATO.md). No formato, TUDO
 * QUE É FALADO ACONTECE: cada verbo da narração tem uma encenação
 * (pose / gesto / animação de prop) que o sistema JÁ desenha. Quando a
 * ação pede algo que nenhum rig desenha, ela está em STAGING_GAPS — é
 * lacuna documentada, não encenação inventada: não afirmar que a mão
 * toca a caixa, que a tampa abre ou que a Vó olha para baixo, porque
 * isso não existe no código.
 *
 * Espelho em JSON para a ferramenta Python:
 * packages/episode-builder/staging-map.json — os dois têm que ter as
 * mesmas chaves (verificação: `python packages/episode-builder/
 * build_manifest.py staging --check`).
 */

export type StagingStatus = "supported" | "partial" | "gap";

export interface StagingEntry {
  /** Verbos no infinitivo/radical que disparam esta encenação. */
  verbos: string[];
  /** Pose do corte (ver EpisodeCutSchema). */
  pose?: "stand" | "walk" | "sit" | "kneel";
  /** Gesto do corte (ver CutGestureSchema). */
  gesture?:
    | "none"
    | "aponta"
    | "aponta-esq"
    | "abre"
    | "segura"
    | "maos-rosto"
    | "ombros-caidos"
    | "comemora"
    | "corre"
    | "recolhido"
    | "maos-peito"
    | "mao-estrela"
    | "acolhe"
    | "ouvinte"
    | "plantar"
    | "tocar"
    | "olhar-baixo";
  /** Animação do prop durante o corte. */
  propAnim?: "none" | "emerge";
  /** Prop que a encenação pede (o prop da linha pode mudar no corte). */
  prop?: string;
  /** Expressão que acompanha (quando a reação é o ponto da fala). */
  expression?: string;
  /** O que acontece na tela, em uma frase. */
  encenacao: string;
  /** De onde vem o exemplo (canal/vídeo da rede de referências). */
  fonte: string;
  status: StagingStatus;
  /** Limite honesto, quando "partial": o que NÃO acontece. */
  limite?: string;
}

export const STAGING_MAP: Record<string, StagingEntry> = {
  abrir: {
    verbos: ["abrir", "abre", "abri", "abriu"],
    gesture: "tocar",
    propAnim: "emerge",
    prop: "carta",
    encenacao:
      "A tampa da caixa de correio abre de verdade (articulada, gira na dobradiça) e o prop emerge de dentro dela até a mão estendida, que encosta na caixa.",
    fonte:
      "Demo 'A carta esquecida' (linhas 1–2): a tampa abre + a carta sai da caixa. Antes a abertura era contada pelo cadeado que some.",
    status: "supported",
    limite:
      "Só a caixa de correio do bairro tem tampa articulada; outra tampa precisa do mesmo desenho (dobradiça + interior escuro).",
  },
  plantar: {
    verbos: ["plantar", "plantei", "plantou", "planta", "cavar", "cavei", "cavou"],
    pose: "kneel",
    gesture: "plantar",
    encenacao:
      "O personagem ajoelha (um joelho no chão, pé da frente plantado), curva a cabeça para a terra e amassa o solo com as duas mãos num monte de terra — o objeto fica meio enterrado no monte (a bolinha some até a metade, a erva fica com a raiz na terra).",
    fonte:
      "Teste 'A semente plantada à noite' (2026-12-10): Mãe planta a erva, Guto planta a bolinha. Veredito do Adeni: plantar tinha que ser MOSTRADO, não dito.",
    status: "partial",
    limite:
      "Só Guto e Mãe ajoelham (pernas redesenhadas na pose 'kneel'); os demais rigs fazem só os braços e a cabeça do gesto 'plantar', sem o ajoelhar — a Vó, de saia longa, não ajoelha.",
  },
  tocar: {
    verbos: ["tocar", "tocou", "toca", "encostar", "encostou"],
    gesture: "tocar",
    encenacao:
      "O personagem é encenado AO LADO do objeto (stageLeft) com o braço direito estendido reto até ele, e o prop é desenhado na mão estendida — a mão encosta no objeto no quadro, não para no ar.",
    fonte:
      "Demo 'A carta esquecida' t3.5 (antes: a mão parava a ~400 px da caixa de correio). A regra é: encostar pede stageLeft + gesto 'tocar' + prop na âncora da mão.",
    status: "partial",
    limite:
      "A âncora da mão é calibrada por rig (Guto/Mãe/Vó, em PilotoV3.tsx); rigs sem âncora própria usam a do Guto e a mão pode ficar a alguns px do objeto.",
  },
  apontar: {
    verbos: ["apontar", "aponta", "apontou", "mostrar", "mostra"],
    gesture: "aponta",
    encenacao:
      "O personagem estende o braço em direção ao objeto/lugar de que a fala trata — e a mão BALANÇA de leve o corte inteiro (o gesto nunca congela em pose). Se o objeto está à ESQUERDA do personagem, usar \"apontar-esquerda\" (gesto \"aponta-esq\"): o \"aponta\" comum aponta para a direita.",
    fonte:
      "Vitinho, 'A seta do melhor amigo': a seta aponta o melhor amigo — o objeto da fala aparece na tela. Demo, linha 1.",
    status: "supported",
  },
  "apontar-esquerda": {
    verbos: ["apontar-esquerda", "aponta-esquerda"],
    gesture: "aponta-esq",
    encenacao:
      "O personagem estende o BRAÇO ESQUERDO em direção ao objeto, que está à esquerda dele no quadro, e a mão balança de leve o corte inteiro — com as pupilas viradas para o objeto (lookAt para a esquerda). O \"aponta\" comum aponta para a direita e faria o personagem apontar para o lado oposto.",
    fonte:
      "Teste 'A semente plantada à noite' (2026-12-10): o Vizinho aponta o vaso com a flor, que fica à esquerda dele no quintal. Veredito do Adeni: ele 'só fica lá parado' — o gesto 'abre' era uma pose fixa.",
    status: "supported",
  },
  "levar-ir": {
    verbos: ["levar", "levei", "levou", "ir", "fui", "foi", "andar", "caminha", "caminhar", "chegar", "cheguei"],
    pose: "walk",
    encenacao:
      "O personagem caminha (pose walk, ciclo do rig) — nunca parado no meio do caminho.",
    fonte:
      "Demo, linha 3 ('Levei até a casa dela'): Guto em pose walk na rua. Vitinho: os cenários mudam acompanhando a narração — quem vai a algum lugar se move.",
    status: "supported",
  },
  ler: {
    verbos: ["ler", "leu", "lendo", "lê"],
    gesture: "olhar-baixo",
    prop: "carta-aberta",
    encenacao:
      "O personagem segura a carta ABERTA (folha com linhas à mostra) com as duas mãos, curva a cabeça para baixo de verdade e desce o olhar para a folha; a carta treme (±3 px) enquanto ele lê.",
    fonte:
      "Demo, linha 4: Vó Dalva com carta-aberta + tremor. Antes a Vó lia de cabeça erguida (lacuna 'olhar-para-baixo'); agora a cabeça inclina e as pupilas descem. Vitinho, 'A prova da escola': a carta 'APROVADO' aparece na tela.",
    status: "supported",
    limite:
      "O tremor é sutil (±3 px), visível em movimento, não num quadro parado.",
  },
  segurar: {
    verbos: ["segurar", "segura", "segurou", "pegar", "pegou", "guardar"],
    gesture: "segura",
    encenacao: "O personagem junta as mãos no centro, segurando o objeto.",
    fonte: "Demo, linha 4 (Vó segurando a carta).",
    status: "supported",
  },
  entregar: {
    verbos: ["entregar", "entregue", "entreguei", "dar", "deu", "devolver"],
    gesture: "abre",
    propAnim: "emerge",
    encenacao:
      "O objeto viaja da mão de quem entrega para a mão de quem recebe (emerge) e a estrela/objeto reage.",
    fonte:
      "Demo, linha 6: carta entregue → estrela acende. Vitinho, 'Os pontos na palma': o valor é encarnado na cena final.",
    status: "supported",
  },
  esperar: {
    verbos: ["esperar", "esperei", "esperou", "esperava", "aperta", "apertar"],
    gesture: "maos-peito",
    expression: "surpresa",
    prop: "carta-aberta",
    encenacao:
      "O personagem aperta o objeto contra o peito (mãos-no-peito), boca aberta e sobrancelhas levantadas.",
    fonte: "Demo, linha 5 ('eu esperei por ela a vida inteira'): Vó com carta-aberta no peito + surpresa.",
    status: "supported",
  },
  reagir: {
    verbos: ["surpreender", "assustar", "chorar", "rir", "gritar"],
    gesture: "maos-peito",
    expression: "surpresa",
    encenacao:
      "A reação está no rosto E no corpo (mãos no peito, boca aberta), não só na legenda.",
    fonte:
      "Vitinho, 'O monstro da rua': os olhos vermelhos viram azuis quando ele oferece café — a reação é visível.",
    status: "supported",
  },
  correr: {
    verbos: ["correr", "corri", "correu", "fugir", "fugiu"],
    gesture: "corre",
    encenacao:
      "Passada de 30°, joelho −38°, inclinação de 7° e braços bombeando (gesto 'corre' do Guto).",
    fonte: "Gesto 'corre' do lote Formato; Vitinho: a ação do verbo aparece no corpo.",
    status: "supported",
  },
  comemorar: {
    verbos: ["comemorar", "celebrar", "ganhar", "vencer", "conseguir"],
    gesture: "comemora",
    encenacao: "Braços para cima, corpo aberto — a vitória é celebrada em cena.",
    fonte: "Gesto 'comemora' do rig; Vitinho, 'ninguém mente': o bolo surpresa é a comemoração visível.",
    status: "supported",
  },
  chorar: {
    verbos: ["chorar", "chorei", "chorou", "sofrer"],
    gesture: "maos-rosto",
    expression: "choro",
    encenacao: "Mãos no rosto, expressão de choro — a emoção é encenada, não narrada.",
    fonte: "Gesto 'maos-rosto' do rig.",
    status: "supported",
  },
  medo: {
    verbos: ["medo", "assustado", "esconder", "tremer"],
    gesture: "recolhido",
    expression: "medo",
    encenacao: "Corpo recolhido, ombros caídos — o medo encolhe o personagem.",
    fonte: "Gesto 'recolhido' do rig; Vitinho, 'O monstro da janela': o medo é o motor da história.",
    status: "supported",
  },
  ouvir: {
    verbos: ["ouvir", "ouviu", "escutar", "escutou"],
    gesture: "ouvinte",
    encenacao:
      "Quem ouve a narração fora de cena relaxa os braços e inclina levemente a cabeça (gesto 'ouvinte').",
    fonte:
      "Narrador fora de cena (Vitinho narra, outro protagoniza — 'Coração inteiro', 'A prova da escola').",
    status: "supported",
  },
  acender: {
    verbos: ["acender", "acende", "acendeu", "acesa", "brilhar", "iluminar"],
    prop: "close_estrela",
    expression: "carinho",
    encenacao:
      "Close na estrela/objeto: ele acende (amarelo + halo) no momento em que a fala diz que acendeu.",
    fonte:
      "Demo, linha 6: estrela acende no close final. Vitinho: um objeto mágico visível por história (seta, balão, estrela).",
    status: "supported",
  },
  acolher: {
    verbos: ["acolher", "abraçar", "abraço", "ajudar", "ajudou", "consolar"],
    gesture: "acolhe",
    encenacao: "Braços abertos em acolhimento para o outro personagem.",
    fonte:
      "Vitinho, 'A prova da escola': ajudar a senhora na chuva é o teste de verdade. Gesto 'acolhe' em Guto, Mãe e rigs baseados em rigMotion.",
    status: "supported",
  },
  agradecer: {
    verbos: ["agradecer", "agradeço", "agradeceu", "obrigado", "obrigada"],
    gesture: "abre",
    encenacao:
      "O personagem entrega o obrigado (gesto aberto, mãos no peito no fim) e o objeto da história reage — no relógio, os ponteiros voltam a andar.",
    fonte:
      "'O relógio parado', linha 5: Guto entrega o obrigado à vó Dalva e o relógio da parede volta a andar (corte com clockRunning).",
    status: "supported",
  },
  "andar-com-cenario-rolando": {
    verbos: ["passar", "passa", "rolar", "rola", "atravessar"],
    pose: "walk",
    encenacao:
      "O personagem caminha e o fundo ROLA atrás dele (WalkStrip como pose de corte: trechos lado a lado, parallax 0,6×/1,0×) — nunca andar no lugar com o cenário parado.",
    fonte:
      "'O relógio parado', linha 3: Guto caminha pela praça e passa duas vezes pelo mesmo banco (trechos praca + praca-b).",
    status: "supported",
  },
  "dois-em-cena": {
    verbos: ["juntos", "junto", "ambos", "conversa", "conversam", "lado a lado"],
    encenacao:
      "Dois ou três personagens no MESMO plano (esquerda/centro/direita, caixas menores sem sobrepor — 2 em 110/450, 3 em 20/370/720): a cena deixa de ser um personagem só no meio do quadro vazio. O stageLeft só vale com 1 personagem em cena.",
    fonte:
      "Teste 'A semente plantada à noite' (2026-12-10): C3 vira plano duplo — Vizinho e Guto apontam juntos para o vaso com a flor. Vitinho: 3–8 pessoas por plano, nunca um só no meio do quadro.",
    status: "supported",
  },
  multidao: {
    verbos: ["multidao", "povo", "rua cheia", "plateia"],
    encenacao:
      "4 figurantes pequenos de estilo chapado parados no fundo do plano médio, atrás do elenco (crowd:true) — a rua inteira olhando para o mesmo lugar.",
    fonte:
      "Vitinho, 'Nesta cidade': a rua inteira enfileirada diante das casas no final.",
    status: "partial",
    limite:
      "Silhuetas de fundo, sem rosto/gesto/prop e sem interagir com o elenco; não valem em close de rosto nem em corte de caminhada (o WalkStrip não as desenha).",
  },
  "close-de-rosto": {
    verbos: ["rosto", "close", "cara", "expressao"],
    encenacao:
      "Close de rosto de verdade (shot 'rosto'): o rosto enche 70–90% da altura do quadro, de frente, com a legenda abaixo do queixo — o plano da emoção e da virada. A expressão segue a LINHA (triste, surpresa, tensao com suor), não só o visema.",
    fonte:
      "Teste 'A semente plantada à noite' (2026-12-10): C11 vira close de rosto do Guto triste; C4, do Vizinho. Vitinho abre 'Nesta cidade' com um close de rosto.",
    status: "supported",
    limite:
      "Só 1 personagem por close; prop 'none' (um prop na mão ficaria gigante/fora do quadro); a âncora do rosto é aproximada para irma/pai/gutos adultos (usa a do Guto).",
  },
  "porta-moldura": {
    verbos: ["porta", "soleira", "espiar", "entrar"],
    encenacao:
      "Dispositivo K1 'porta-moldura' (framing='porta-moldura'): moldura de porta entreaberta no primeiro plano (fg) enquadrando a cena externa lá fora.",
    fonte: "Vitinho ('Nesta cidade'): a rua vista através da porta aberta — interior na frente, rua lá fora.",
    status: "supported",
  },
  empilhado: {
    verbos: ["morro", "subida", "ladeira", "casas"],
    encenacao:
      "Dispositivo K1 'empilhado' (framing='empilhado'): casas coloridas em patamares no morro ligadas por escadaria sinuosa no plano médio (mid).",
    fonte: "Vitinho ('Nesta cidade'): plano aberto empilhado — casas no morro, cada uma de uma cor e numa altura.",
    status: "supported",
  },
};

/**
 * Lacunas documentadas — ações que as histórias pedem e o sistema AINDA
 * NÃO desenha. Não inventar encenação para elas: o formulário aceita a
 * `acao`, mas o corte tem que contar a ação por um símbolo (cadeado,
 * carta que emerge, tremor) até o gesto existir. Prioridade:
 *  (RESOLVIDAS em 2026-12-10, no lote das lacunas — saíram daqui:
 *   1. alcançar/tocar → gesto "tocar" + stageLeft + prop na âncora da mão
 *      (PilotoV3.tsx: TOCAR_HAND; DiegeticProp segue o stageLeft).
 *   2. olhar-para-baixo → gesto "olhar-baixo" (cabeça curva + pupilas
 *      descem; PilotoV3 passa lookAt para baixo; entrada "ler").
 *   3. abrir-tampa → tampa articulada da caixa de correio (DiegeticProp:
 *      dobradiça + interior escuro; entrada "abrir").
 *   4. plantar/agachar (nova, veredito do Adeni 2026-12-10 21:39) →
 *      pose "kneel" + gesto "plantar" + monte de terra (entrada "plantar").
 *   5. vizinho parado (veredito do Adeni 2026-12-10 22:14) → gestos que
 *      se MOVEM o corte inteiro ("abre" pulsa, "aponta"/"aponta-esq"
 *      balançam a mão) + gesto "aponta-esq" para objeto à esquerda
 *      (entradas "apontar"/"apontar-esquerda").
 *  A lacuna 4 da lista antiga — andar-com-cenário-rolando — foi RESOLVIDA
 *  em "O relógio parado": o WalkStrip virou pose de corte em PilotoV3, e
 *  a ação entrou no mapa como "andar-com-cenario-rolando".)
 */
export const STAGING_GAPS: { acao: string; porQue: string; prioridade: number }[] = [];

/** Sugere a encenação para uma `acao` (procura o primeiro verbo conhecido). */
export function suggestStaging(acao: string): StagingEntry | null {
  const text = acao
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  for (const entry of Object.values(STAGING_MAP)) {
    if (entry.verbos.some((v) => text.includes(v))) return entry;
  }
  return null;
}
