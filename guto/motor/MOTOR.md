# Motor de animação — Guto

Motor de cena por tempo: `MOTOR.render(t)` desenha o quadro exato, sem CSS
animation e sem wall-clock. É a base para trocar o animatic de planos parados
por uma sequência com corte, enquadramento e movimento de câmera.

## Arquivos

| arquivo | função |
|---|---|
| `engine.js` | cenários SVG procedurais, personagens, expressões, FX, legendas, transições e a gramática de enquadramento |
| `personagens.js` | SVGs inline dos 7 personagens (gerado) |
| `dados.js` | timeline do piloto completo, 34 planos (gerado) |
| `dados_teste.js` | timeline do teste de 30 s, 23 planos + 26 legendas (gerado) |
| `index.html` | piloto completo |
| `teste.html` | teste de 30 s |
| `gerar_assets.py` | gera `personagens.js` e `dados.js` a partir de `piloto/` |
| `gerar_teste.py` | gera `dados_teste.js` com o elenco escalado por tipo de plano |
| `render.py` | quadros avulsos no Edge headless (preview) |
| `montar_teste.py` | renderiza 868 quadros, mixa o áudio e monta `_teste/TESTE-30s.mp4` |

## Gramática de enquadramento

Cada plano declara `enq = { k:[k0,k1], f:[[x,y],[x,y]] }`: escala da câmera e
ponto de foco em coordenadas do palco, interpolados ao longo do plano. O motor
converte foco em `translate` e trava as bordas para o fundo nunca abrir.

Os rigs usam recorte de corpo inteiro (`viewBox 0 190 600 750`): topo do
cabelo em 190, chão em 940. Os pés caem na base do personagem, então a sombra
e o chão batem.

| tipo | corpo do personagem | escala | uso |
|---|---|---|---|
| wide | 1008 px, base 1790 | 1,00–1,045 | estabelecer cenário |
| dois-shot adulto | 1107 px, base 1810 | 1,00–1,045 | duas pessoas |
| dois-shot criança | 900 px, base 1810 | 1,00–1,045 | Guto ao lado de adulto |
| médio | 1574 px, base 1960 | 1,40–1,47 | fala, busto |
| close | 1820 px, base 2010 | 1,47–1,60 | rosto, emoção |
| insert | mesmo corpo | 2,0–2,18 | prop: estrela, bolo, fogão |

Todo plano tem ainda: `boca` (quem mexe a boca), `expr` por personagem,
`flash` (relâmpago), `trans` (`corte`, `fade`, `zoom`, `blur`) e legenda presa
ao áudio por `window.LEGENDAS`, independente do corte visual.

Novos elementos de cenário: luzinhas no alto da sala/quarto e panelas na
cozinha — preenchem a parede alta que aparecia vazia nos planos abertos.

## Números

| | piloto v1 (0–28,9 s) | teste do motor |
|---|---|---|
| planos | 6 | 23 |
| transições | 5 | 22 (19 cortes + 3 fades) |
| duração média do plano | 4,82 s | 1,26 s |
| legendas | — | 26 (média 1,11 s, 4–27 caracteres) |
| tipos de plano | 1 (busto centralizado) | 5 (wide, dois, médio, close, insert) |
| câmera | parada | movimento em todos |
| áudio | — | −15,8 LUFS / TP −1,3 dBFS |

Referência externa (Vitinho, "Ninguém mente"): 3,29 s por plano. O teste está
mais rápido de propósito — é um teste de stress de movimento; a meta do piloto
final é ~2,4–3,0 s por plano.

## Como rodar

```powershell
$py = "C:\Users\adeni\Desktop\studiov3\estudo-tiktok\.venv\Scripts\python.exe"

# regenerar timeline + assets
& $py gerar_teste.py

# preview de quadros avulsos
& $py render.py --html=teste.html --out=_preview 5.4 9.0 15.2 24.9

# vídeo completo do teste (868 quadros @30fps)
& $py montar_teste.py
```

## Pendências conhecidas

- Aplicar a gramática aos 34 planos do piloto e regerar o animatic v2.
- Poses de braço: o motor já anima os braços do Guto (`aponta`, `abre`,
  `olha-peito`, `aperta`, `recua`, `enverga`, `assusta`, `fala`) girando o grupo
  em torno do ombro pelo atributo `transform`. O `acao` de cada plano precisa
  estar em `dados_teste.js`/`dados.js` para o gesto tocar.
- Sem SFX (trovão, porta, respiração); o `flash` de relâmpago já está no motor.
- Dois cenários novos (banheiro, quintal) ainda não foram desenhados.
- Guto ganhou pernas e tênis; os dois-shots voltaram a ser abertos e Guto entra
  a 900 px (≈81% dos adultos) para ler como criança.
- Sobrancelhas do rig ficam sob a franja: não dá para ler expressão por elas.
  Emoção hoje vem de boca (sorriso/reto/triste), olhos e inclinação da cabeça.
- Legendas de 2 linhas chegam a y≈1708; a área segura inferior é 1600.
- `_revisao/` guarda contato, quadros e diagnóstico desta rodada.

---

## Rig articulado + cena-prova (v2)

### Arquivos novos

| arquivo | função |
|---|---|
| `guto-3q-rig.svg` | rig 3/4 do Guto, com juntas aninhadas (`quadril → perna → canela → pé`, `tronco`, `ombro`) |
| `motor/rig.js` | poses por ângulo de junta, mistura, ciclo de caminhada, `dy` do corpo |
| `motor/gerar_cena_prova.py` | gera `dados_prova.js` (1 plano de 8 s + envelope de fala) |
| `motor/cena_prova.html` | palco da prova |
| `motor/montar_prova.py` | renderiza 241 quadros e monta `_teste/prova/CENA-PROVA-8s.mp4` |
| `motor/_revisao/poses.html` | pose sheet para conferir idle/andaA-D/senta/levanta |

### Como o rig anima

- **Perna**: `perna-*` → `canela-*` → `pe-*`, cada uma com `data-pivo` e
  `data-ombro`. O motor lê o pivô do dado e aplica `translate(px py) rotate(a)`
  no atributo `transform` do SVG — nada de CSS `rotate` em caixa.
- **Poses** (ângulos de junta): `idle`, `andaA`..`andaD`, `senta`, `levanta`
  em `RIG.POSES`. `senta` usa `dy ≈ -50` para o quadril subir até a cama.
- **Caminhada**: `atuacao.anda = [t0, t1]` + `fase`; os braços balançam em
  oposição às pernas (fase 2π·1,55·(t−t0)).
- **Trajetória**: `char.traj = [{t,x},…]` move personagem e sombra no chão.
- **Olhar**: `char.olhar = "esq|dir|baixo|cima"` desloca olhos e cabeça.
- **Lip sync**: `window.FALA` é o envelope RMS por quadro (30 fps) do áudio real
  (`piloto/build/audio/30.wav` — “Eu fico.”); o plano marca `falaKey: true` e
  `falaJanela: [ini, fim]`. A boca abre com o envelope e fecha no silêncio.

### Cena-prova `_teste/prova/CENA-PROVA-8s.mp4`

- 8,0 s, 1080×1920, 30 fps, 241 quadros; áudio real posicionado em 4,55 s.
- Guto (3/4) entra pela direita, anda até a cama, para, senta na beira, olha a
  irmã e fala; a boca acompanha o envelope; a chuva, o lampião e o cobertor da
  irmã respiram; a câmera dá push-in de k 1,10→1,26.
- Cenário `quarto2`: cama no **mesmo plano de chão** do personagem (base 1800),
  para “sentar” ler espacialmente. O `quarto` original mantém a cama ao fundo.
- Pose sheet: `_revisao/v20/poses.png`; contato: `_revisao/contato_prova.png`.

### Pendências do rig

- Irmã/demais personagens ainda vêm de `C:\studio ia` **sem `id`s**, então o
  motor não anima rosto/boca deles. Próximo passo: renomear os grupos dos rigs
  de mae/pai/vo/irma com os mesmos `id`s do Guto.
- Costas e perfil pleno (3/4 é o máximo atual). Passada de perfil e sentar de
  perfil exigem desenho novo.
- Envelope de fala hoje cobre só a cena-prova; para o piloto, gerar por fala.

