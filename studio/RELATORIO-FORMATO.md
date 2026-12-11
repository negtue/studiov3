# Relatório — Lote "Formato" (crescer até o perfil de referência)

**Data:** 09/12/2026. **Base:** commit 81de900 (Studio v4). **Trabalho local:** commit 12624d4a sobre 57edd7a1 (lote v1). **Nada no GitHub** — patch/zip para o Adeni revisar e aplicar.

## O que foi feito neste lote

### 1. Efeitos visuais do formato (`src/engine/Effects.tsx` — novo)
Biblioteca reutilizável dos efeitos que o perfil de referência usa:
- **Halo** — auréola dourada flutuando sobre a cabeça (como em "O app"), com balanço suave.
- **GameHud** — HUD de videogame: corações (cheios/vazios) + placar (como em "Fácil, normal, difícil e pesadelo").
- **FloatText** — texto flutuante de pontos ("+50") que sobe e some.
- **Glow** — brilho radial suave atrás de um personagem/objeto.

Verificado em `EffectsShowcase` (60 frames): HUD com 3 corações + placar 1.250, halo sobre a cabeça do Guto, "+50" subindo e sumindo, brilho suave. Frames `fx_f10.png` / `fx_f30.png`.

### 2. Modelo de coadjuvante (`src/rigs/SupportRig.tsx` — novo)
`makeSupportRig(appearance)` cria um personagem novo escolhendo cores e cabelo — sem desenhar rig do zero. Frontal, usa Eyes/Eyebrows/MouthViseme/CartoonHand (lip-sync funciona), poses stand/walk/sit, 4 estilos de cabelo (curto, longo, careca, boné). Dois exemplos registrados no `CHARACTER_RIGS`:
- **Vizinho** — adulto, boné, camisa verde (9º rig).
- **Colega** — criança, cabelo longo, camisa rosa, marca amarela no peito (10º rig).

Verificado em `SupportShowcase` (rua): Vizinho parado, Colega andando (pernas animam entre f15 e f30), boca aberta no visema "A". Frames `sup_f15.png` / `sup_f30.png`. QA rigs-lint atualizado para 8/8 (inclui SupportRig).

### 3. Gestos do Guto (`src/rigs/GutoRig.tsx`)
Os 4 gestos que só avisavam no console agora têm desenho:
- **segura** — mãos se encontram no centro da barriga (segurar algo). (1ª tentativa deixou as mãos nas laterais; corrigido: braços para dentro.)
- **corre** — corrida de verdade: passada maior (30°), joelho dobra mais (38°), frequência 0.55, corpo inclina 7° para frente, braços dobrados bombeando.
- **maos-peito** — mãos no peito (promessa/sinceridade).
- **ouvinte** — braços relaxados, cabeça levemente inclinada para quem fala.

Verificado em `GestureShowcase` (grade 2x2). Frames `gest_f10.png`, `gest_f25.png`, `gest_f10_v2.png` (segura corrigido).

### 4. Narrador fora de cena (`src/compositions/PilotoV3.tsx`)
Descoberta: o piloto **já tem 5 cortes** com o Guto narrando fora de cena (speaker=guto, cast sem ele): C6 (só Pai), C8 e C10 (só Mãe), C36 e C37 (só Irma). Antes, o personagem em cena ficava parado com gesto "none". Agora, quando o speaker está fora do cast, o personagem em cena usa **"ouvinte"** (escuta a narração). Irma e Guto têm o gesto desenhado; Mãe/Pai/Vó caem no neutro (sem mudança visual, sem aviso).
Verificado: C36 (Irma ouvinte, mãos juntas, f3000) e C6 (Pai segurando o bolo, sem regressão, f440). Frames `pilot_c36_ouvinte.png`, `pilot_c6_pai.png`.

## Verificação
- `tsc --noEmit`: **0 erros**.
- QA: **3/4** (typecheck ✓, rigs-lint **8/8** ✓, scenes-png 6/6 ✓, media-prova-fase2 ✗ — `out/prova-fase2.mp4` não existe no repo, esperado).
- 3/4 restaurado (ver abaixo): GutoRig 12× `is3q`, IrmaRig 9×, PilotoV3 usa 3q em planos de dois.

## Notion (documentado)
- Documento "Avaliação do Perfil de Referência — @aprendendocomvitinho1": https://app.notion.com/p/431b2fb20c55814e804ee584b13f1950
- Tarefa "[Nova etapa] Crescer o projeto até o formato do perfil de referência" (Em andamento): https://app.notion.com/p/431b2fb20c55810f84beff76a446b71f

## Correção — o 3/4
Um processo em segundo plano removeu o 3q do Studio v4 (commit 25a32129, pacote "v2") agindo sobre uma frase errada minha. Você tinha decidido deixar como está. **Reverti para 57edd7a1.** O pacote v2 (com 3q removido) **não vale** — não use. O pacote válido é este (v1 + lote formato), com o 3/4 intacto.

## Pendente (próximo passo)
- **Música/SFX:** o navegador está buscando o link direto do MP3 da faixa recomendada ("Piano Background Gentle Study Flow", Pixabay, 2:27 — cobre o piloto inteiro sem loop). Pixabay bloqueia download direto (Cloudflare). Quando o link chegar: baixar, mixar sob a narração preservando -15 LUFS, integrar como trilha opcional. Faixa 4 do brief ("Soft Piano") tem selo Content ID — não usar sem certificado.
- Amigos na rua (t51–53), Voice Studio, cenários banheiro/quintal, ferramenta de episódio.

## Arquivos alterados (10, +1011/−10)
- `src/engine/Effects.tsx` (novo), `src/rigs/SupportRig.tsx` (novo)
- `src/compositions/EffectsShowcase.tsx`, `GestureShowcase.tsx`, `SupportShowcase.tsx` (novos)
- `src/rigs/GutoRig.tsx`, `src/compositions/PilotoV3.tsx`, `src/rigs/index.ts`, `src/Root.tsx`, `packages/qa/run_qa.mjs`
