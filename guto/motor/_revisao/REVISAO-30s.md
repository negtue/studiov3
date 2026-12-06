# Revisão do teste de 30 s — motor Guto

Arquivo revisto: `motor/_teste/TESTE-30s.mp4`
Render: 1080×1920, 30 fps, 28,932 s, H.264 + AAC 48 kHz mono.
Áudio: −15,8 LUFS integrado, true peak −1,3 dBFS (dentro da meta −15,5 / −1,5).

## Como foi revisto

- `ffprobe` + `ebur128` para formato e loudness.
- Contato 4×6: `_revisao/contato_teste.png` (antes) e `contato_teste_v3.png` (depois).
- Quadros em resolução cheia nas âncoras da história (`_revisao/f*.png`, `v*/`).
- `_revisao/diagnostico.py`: planos, durações, tipos de transição e blocos de legenda.
- Conferência quadro a quadro de cada defeito apontado, antes e depois.

## Números do teste

| métrica | valor |
|---|---|
| planos | 23 |
| duração média do plano | 1,26 s |
| planos mais curtos / mais longos | 0,71 s / 1,69 s |
| transições | 22 (19 cortes + 3 fades) |
| blocos de legenda | 26 (média 1,11 s) |
| tipos de plano | wide, dois-shot, médio, close, insert, cena-estrela |
| quadros renderizados | 868 (30 fps) |

O teste é um stress test: 1,26 s/plano é ~2,4× mais rápido que a meta do piloto
(2,4–3,0 s/plano). Não usar essa cadência no episódio final.

## Correções aplicadas nesta rodada

### 1. Chuva dentro de casa

**Antes:** a chuva era desenhada no quadro inteiro em `sala` e `quarto`; caía na
parede, no rosto e no sofá.

**Agora:** `JANELAS` define o retângulo do vidro por cenário e a chuva é recortada
por um `overflow:hidden` (18 gotas, velocidade menor). Na rua continua no quadro
inteiro. Ver `v8/t024.60.png` e `v8/t025.20.png`.

### 2. Tapete lido como bambolê

**Antes:** elipse com contorno em `cx 420, cy 1520, rx 330, ry 90` cruzava o
tronco do personagem; no quarto, `cy 1620`.

**Agora:** as duas elipses desceram para o chão (`cy 1840`/`1850`), sem contorno
e com opacidade 0,55. Leem como sombra/tapete, não como objeto. Ver `v9/t002.30.png`.

### 3. Enquadramento contra a área segura

**Antes:** nos closes a estrela do peito caía em y≈1750–1790 e o meio close em
y≈1628 — dentro dos 320 px inferiores reservados à UI.

**Agora:** `foco_estrela()` calcula o foco para colocar a estrela em y≈1420,
acima da legenda; closes usam k 1,47–1,52 (antes 1,54–1,62) e médios k 1,40–1,47.
O topo do cabelo deixou de ser cortado. Ver `v8/t008.80.png` e `v8/t022.60.png`.

### 4. Inserts

**Antes:** o insert da estrela (k 2,3) e o do bolo/fogão (k 2,15) cortavam o
queixo e ombros e liam como close errado; o insert de bolo/fogão ainda escalava
personagens inteiros fora de quadro.

**Agora:** inserts de prop usam k 2,0–2,18 com foco no objeto e elenco vazio;
o insert da estrela usa k 1,53–1,58 com foco no peito. Ver `v7/t015.20.png`,
`v8/t019.95.png` e `v8/t000.40.png`.

### 5. Expressões

**Antes:** todas as bocas eram o mesmo sorriso (`M -34 -6 Q 0 36 34 -6 Z`);
`culpa` e `tensao` só encolhiam o sorriso. Ou seja: Guto continuava feliz na
hora da culpa.

**Agora:** três formas reais (`sorriso`, `reto`, `triste`) trocadas em
`boca-interior`, com a língua escondida fora do sorriso. `culpa`/`emocao` usam
boca triste, `tensao`/`serio` boca reta. Ver `v8/t022.60.png`.

### 6. Legendas

**Antes:** o fatiamento era por contagem de caracteres e quebrava no meio da
frase ("É assim desde / que eu me / lembro.", "mãe prometeu que / o bolo não /
ia queimar, a").

**Agora:** `gerar_teste.py` quebra em pontuação e resolve o resto por
programação dinâmica, punindo blocos de 1 palavra e término em palavra de
ligação. Resultado: 26 blocos, nenhum órfão. O motor também divide blocos
longos em duas linhas equilibradas. Ver `_revisao/legendas.py`.

### 7. Pernas do Guto

**Antes:** o rig terminava no quadril. Em wide solo o torso flutuava e, ao lado
de mãe/pai, o contraste ficava evidente.

**Agora:** o rig ganhou calça navy e tênis, e o recorte passou a ser de corpo
inteiro (`viewBox 0 190 600 750`, pés em y=940). Todos os `tam` foram
recalibrados por 750/610 para manter o tamanho de cena; a estrela subiu para
47,2% da base (`foco_estrela`) e os dois-shots voltaram a ser abertos. Guto é
escalado a 900 px (≈81% dos 1107 px dos adultos) para ler como criança.
Ver `v13/t002.30.png`, `v14/t014.00.png` e `v14/t024.60.png`.

### 8. Dois-shots

Voltaram ao enquadramento aberto (k 1,00) agora que os dois personagens têm
pernas e chão em comum. Ver `contato_teste_v4.png`.

### 9. Braços curvados para dentro

**Antes:** os braços do rig nasciam com `rotate(16)`/`rotate(-18)` (os dois para
dentro) e o motor ainda girava o grupo via CSS `rotate` com origem na caixa do
braço — o eixo caía perto da mão, então o braço varria para dentro do corpo.
Além disso, `acao` nunca era gravado em `dados_teste.js`, então `aponta` e
`abre` nem chegavam à cena.

**Agora:** a rotação é aplicada no atributo `transform` do grupo, em torno do
ombro (`translate(±88 −17x) rotate(...)`), com sinal positivo abrindo o braço
esquerdo e negativo o direito. Os gestos `aponta`, `abre`, `aperta`,
`olha-peito`, `recua`, `enverga`, `assusta` e `fala` estão afinados e o campo
`acao` é gravado no `dados_teste.js`. Ver `v19/` e `contato_teste_v5.png`.

### 10. Estrela apagada

O halo externo da estrela (path de opacidade 0,18) agora vai a 0 quando o estado
é `apagada`; antes sobrava um brilho azulado em volta do cinza.

## O que ainda está aberto

1. **Sobrancelhas não existem na prática.** No rig elas ficam em y≈−56, sob a
   franja. `sob`/`sobY` não produzem leitura visível. Decisão para o piloto:
   subir a franja/redesenhar o cabelo para revelar a testa, ou assumir que a
   emoção é boca + olhos + cabeça e remover o código morto.
2. **Legenda de 2 linhas** termina em y≈1708; a área segura inferior é 1600.
   Se o TikTok sobrepuser UI, a segunda linha encosta. Opções: subir para 1480
   (mas aí cobre a estrela dos closes) ou reduzir para 76 px.
3. **Insert de fogão** é um bloco escuro com fumaça; falta um brilho de boca do
   fogão ou uma panela para ler "fogão" sem contexto.
4. **Cadência.** 23 planos em 29 s não é a cadência final. Para o piloto de
   2:31, a meta é 55–60 planos e 45–55 cortes (2,4–3,0 s/plano).
5. **Doc.** `MOTOR.md` foi atualizado para 23 planos / 26 legendas / 1,26 s e
   para o recorte de corpo inteiro.

## Veredito

O motor está pronto para o piloto: câmera, corte, enquadramento por tipo,
expressão, braços (com gestos), legenda e corpo inteiro funcionam, e o teste
re-renderiza em ~85 s. Com pernas e braços no lugar, o próximo passo é aplicar a
gramática aos 55–60 planos do episódio. Restam duas decisões de desenho
(sobrancelhas e altura da legenda) que podem ser resolvidas em paralelo, sem
bloquear o piloto.

## Arquivos desta revisão

- `_revisao/contato_teste.png` — contato do render antigo
- `_revisao/contato_teste_v5.png` — contato do render com braços corrigidos
- `_revisao/legendas.py` — inspeção dos blocos de legenda
- `_revisao/plano.py` — lista de planos/cenas/elenco
- `_revisao/diagnostico.py` — métricas do timeline
- `_revisao/v8/` a `v11/` — quadros das correções
- `_revisao/v13/`, `v14/` — quadros das pernas e da escala infantil
