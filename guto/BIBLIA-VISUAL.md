# Bíblia visual — Guto

Fonte de verdade visual do canal. Tudo o que for desenhado depois sai daqui.
Base: os 7 SVGs de `C:\studio ia` + o estudo do formato "Nesta cidade" (`estudo-tiktok/ESTUDO.md`).

---

## 1. A ideia do canal

**Uma casa onde uma emoção vira regra física.**

O formato do Vitinho usa "nesta cidade". O nosso usa **"nesta casa"** (ou "nesta família", "neste bairro"): o mundo é doméstico, o elenco é fixo e o sobrenatural é pequeno — uma estrela que apaga, uma foto que guarda um dia, um silêncio que vira fumaça.

- **Herói:** Guto, 9 anos, curioso, coração grande, erra bastante.
- **Objeto-assinatura:** a estrela da camisa. É o equivalente da seta do outro canal: entra na premissa, reage no meio e fecha o episódio.
- **Promessa ao espectador:** 2 minutos, uma emoção, uma virada e um loop.

---

## 2. Elenco fixo

| personagem | arquivo | idade | função dramática | traço |
|---|---|---|---|---|
| Guto | `guto-v5.svg` | 9 | protagonista, narrador | camisa teal listrada, estrela no peito, cabelo espetado, calça navy, tênis |
| Guto adolescente | `guto-adolescente-v5.svg` | 15 | flash-forward, "o que eu virei" | mesma silhueta, mais alto, camisa escura |
| Guto adulto | `guto-adulto-v5.svg` | 35 | epílogo, pai do próprio passado | barba, camisa verde-escura |
| Irma | `irma-guto-v5.svg` | 7 | contraponto, humor, ciúme | vestido coral, laço, sardas |
| Mãe | `mae-guto-v5.svg` | 38 | colo, regra moral | coque, blusa vinho |
| Pai | `pai-guto-v5.svg` | 40 | silêncio, trabalho, ausência | barba, camisa azul |
| Vó Dalva | `vo-dalva-v5.svg` | 72 | memória, luto, sabedoria | óculos, cabelo branco, xale lilás |

**Regra de elenco:** nenhum episódio inventa personagem novo sem necessidade. Figurantes (padeiro, professor, vizinho) podem aparecer, mas sem nome e sem close.

---

## 3. Paleta

### Base (do Guto)
| token | hex | uso |
|---|---|---|
| `tinta` | `#140F0C` | contorno de tudo, sem exceção |
| `teal` | `#2A7B88` | camisa do Guto |
| `teal-escuro` | `#226874` | sombra da camisa, manga |
| `pele` | `#C79674` | pele base |
| `pele-sombra` | `#BD8B69` | orelha, pescoço |
| `creme` | `#F4EFE6` | listras, fundos claros |
| `branco` | `#FFFDF8` | olhos, highlights |
| `cabelo` | `#3A251B` | cabelo |
| `bochecha` | `#D97A6C` | blush |
| `boca` | `#59221F` | interior da boca |

### Elenco
| personagem | cor principal | apoio |
|---|---|---|
| Guto adolescente | `#1B4854` | `#B84B39` |
| Guto adulto | `#1D5863` / `#2E8594` | `#1E2538` |
| Irmã | `#E88D67` | `#F4C95D`, `#2A4D69` |
| Mãe | `#8E3D4B` | `#C96474`, `#2B3A4A` |
| Pai | `#3D5A80` | `#23395B`, `#5C4033` |
| Vó Dalva | `#6B4C66` | `#D8E0EB`, `#D4AA8A` |

### cenário
| token | hex | uso |
|---|---|---|
| `parede` | `#EFE3D2` | parede interna padrão |
| `parede-noite` | `#2B2450` | cena noturna |
| `chão` | `#D9B98F` | madeira clara |
| `estrela` | `#F4C95D` | a estrela e destaques de emoção |
| `alerta` | `#D97742` | tensão, perigo |
| `tristeza` | `#7C8FA6` | cena de perda |

**Regra de cor:** no máximo 5 cores por cena + tinta. Quando a emoção muda, muda **uma** cor dominante, não a paleta inteira.

---

## 4. Traço e proporção

- **Contorno:** sempre `#140F0C`. Espessura 1,6% da largura do quadro (≈17 px em 1080). Nunca contorno colorido.
- **Cantos:** `stroke-linejoin: round`, `stroke-linecap: round`. Nada de ponta viva.
- **Preenchimento:** chapado, zero gradiente — exceto o halo da estrela.
- **Proporção:** cabeça ≈ 1/3 da altura total (chibi). Olhos grandes, nariz mínimo, boca expressiva.
- **Sombras:** uma única sombra chapada, 8% mais escura, sempre do mesmo lado (luz à esquerda).
- **Fundo:** chapado + 1 ou 2 elementos de cenário. Nunca textura.

**Proibições:** outline duplo, gradiente em personagem, textura de papel, sombra borrada, mais de um ponto de luz.

---

## 5. Tipografia

- **Legenda:** Fredoka (Google Fonts), peso 600–700, ou Baloo 2 ExtraBold. Arredondada, grossa, legível em 3 s.
- **Tamanho:** ~86–96 px em 1080×1920 (4,5–5% da altura).
- **Preenchimento:** `#F4C95D` (amarelo da estrela, não o amarelo do outro canal).
- **Contorno:** 12–14 px `#140F0C` + sombra dura 4 px para baixo.
- **Regra:** 1 a 4 palavras por cartão. Quebra manual, nunca automática.
- **Posição:** centro horizontal, base em ~80% da altura (y ≈ 1540 em 1920).
- **Nunca:** caixa alta, itálico, fonte fina, legenda fora do desenho.

---

## 6. A estrela (objeto-assinatura)

A estrela existe em todos os episódios. Ela é o termômetro emocional do mundo.

| estado | aparência | quando |
|---|---|---|
| normal | mostarda `#F4C95D`, contorno tinta | repouso |
| acesa | halo 18% + escala 1,1 | promessa cumprida, verdade dita |
| apagada | cinza `#9A948C` | mentira, promessa quebrada |
| tremendo | rotação ±6° rápida | medo, iminência |
| gigante | ocupa o peito inteiro | clímax |

**Regra de ouro:** a estrela nunca fala e nunca é explicada pela narração. O espectador descobre sozinho.

---

## 7. Poses necessárias (o kit mínimo)

Não são 30 poses. São estas, e elas cobrem 90% dos episódios:

**Expressões (6):** neutro, feliz, triste, medo, surpresa, choro.
**Bocas (4):** fechada, entreaberta, aberta, sorriso.
**Ângulos (3):** frontal, 3/4 esquerda, perfil.
**Gestos (6):** apontar, segurar objeto com as duas mãos, mãos no rosto, ombros caídos, comemorar, correr.

Total: **19 desenhos por personagem**. Com 7 personagens, 133 — mas só o Guto precisa dos 19; os adultos precisam de 6 expressões + 3 gestos.

**O que os SVGs atuais não têm:**
- braços em primeiro plano (estão atrás do tronco e somem quando giram);
- vistas 3/4 e perfil;
- bocas fonéticas.

---

## 8. Cenários (6)

| cenário | elementos | episódios |
|---|---|---|
| Sala | sofá, abajur, quadro da família, tapete | maioria |
| Cozinha | mesa, geladeira, panela, janela | memória, comida, afeto |
| Quarto do Guto | cama, estante, posters, janela | medo, sonho, segredo |
| Rua | calçada, poste, muro, céu | encontro, vizinhança |
| Escola | quadro-negro, carteiras, corredor | amizade, vergonha |
| Praça | banco, árvore, coreto | epílogo, tempo |

Cada cenário em **3 camadas** (fundo, meio, primeiro plano) para permitir parallax.

---

## 9. Especificação técnica

| item | valor |
|---|---|
| quadro | 1080×1920, 9:16, 30 qps |
| área segura | 220 px no topo, 320 px embaixo |
| duração | 2:10–2:40 (alvo 2:20) |
| palavras | 380–460 |
| ritmo de fala | ~170 ppm |
| trocas de cena | 45–55 (1 a cada ~2,8 s) |
| tempo parado | < 5% |
| cadência de desenho | 12–15 poses/s efetivas (segurar 2–4 quadros) |
| transições | blur/zoom, giro, fade, match cut |
| loop | último quadro = primeiro quadro |
| áudio | TTS pt-BR + trilha baixa; voz à frente |

---

## 10. Pipeline

```
história → premissa (regra + objeto) → roteiro 8 batidas → storyboard
   → arte (SVG) → animação (Remotion/CSS) → TTS → legenda → montagem → loop
```

**Recomendação:** Remotion (React) para animar os SVGs. Motivo: o mesmo componente de personagem serve para todos os episódios, a legenda é componente, o loop é programável e o render é reprodutível.

**Alternativa sem código:** After Effects com o SVG importado em camadas, ou CapCut para o primeiro piloto.

---

## 11. Checklist antes de animar

- [ ] O roteiro tem regra, objeto e virada?
- [ ] A virada reinterpreta a regra (não só explica)?
- [ ] A estrela aparece 3 vezes (premissa, meio, clímax)?
- [ ] As 8 batidas estão no tempo certo?
- [ ] As poses necessárias existem no kit?
- [ ] A legenda cabe em 1–4 palavras por cartão?
- [ ] O último quadro é o primeiro?
- [ ] O áudio está em -14 a -18 LUFS com a voz à frente?
