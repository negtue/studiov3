# Produção do piloto

Episódio: **“Nesta casa, toda promessa quebrada apaga a estrela”**
Animatic: `PILOTO.mp4` (2:31, 1080×1920, 30 qps, voz + legenda)
Roteiro com timecodes: `ROTEIRO.md` · Storyboard: `STORYBOARD.png`

---

## 1. O que este arquivo é (e não é)

É um **animatic**: 34 quadros desenhados, com narração real, legenda queimada e câmera simulada. Serve para testar história, ritmo e legibilidade antes de animar.

Não é o episódio final: os personagens estão em pose única, os cenários são blocos chapados e não há animação de boca, piscada ou transição desenhada.

---

## 2. Direção por ato

| ato | planos | temperatura | o que muda na imagem |
|---|---|---|---|
| Premissa + exemplos | 1–7 | dia, creme e teal | mundo seguro, muita luz, ninguém em perigo |
| Custo | 8–11 | noite azul, lampião | o quarto encolhe; a câmera fecha no rosto |
| Incidente | 12–15 | roxo quase preto | a rua chama; o corredor engole |
| Tentativas | 16–20 | roxo sem luz | tudo fica cinza, inclusive a estrela |
| Revelação | 21–24 | roxo + lilás da vó | uma fonte de calor volta ao quadro |
| Clímax | 25–31 | roxo → amarelo | a estrela é a única luz da cena |
| Moral + loop | 32–34 | teal e amarelo | volta ao primeiro quadro |

**Regra:** a cor da estrela é o termômetro. Nada mais no quadro muda de cor sem que ela mude primeiro.

---

## 3. Câmera e transição

- **Premissa (1–3):** close no objeto → plano médio → close no rosto. Corte seco.
- **Exemplos (4–7):** planos médios dois-a-dois. Passagem por match cut no objeto (bolo, chuva, promessa).
- **Custo (8–11):** aproximação lenta (push-in) a cada fala. O último plano é o mais fechado.
- **Incidente (12–15):** corte para a rua (fora), volta para o quarto (dentro), porta fechando, estrela piscando. Contraste de espaço.
- **Tentativas (16–20):** mesma composição repetida cinco vezes, mudando só o objeto da tentativa. A repetição é o castigo.
- **Revelação (21–24):** a vó entra em plano médio e vira close. Único momento em que alguém explica algo.
- **Clímax (25–31):** plano aberto do quarto → senta → closes alternados → estrela. Ritmo encurta: 2 s por plano.
- **Loop (34):** corte seco para o quadro 1.

**Transições:** blur/zoom nas mudanças de tempo, fade só na entrada da vó, match cut no cobertor e no cartaz.

---

## 4. Som

- **Voz:** TTS pt-BR, uma voz para o Guto (Thalita, pitch +18 Hz), uma para a irmã (Francisca, +45 Hz) e uma para a vó (Francisca, −8 Hz). O narrador é o Guto adulto contando a própria infância — por isso a voz não é infantil.
- **Trilha:** nenhuma no animatic. No episódio final, pad suave a −28 LUFS, entrando só nos atos 2 e 6.
- **Efeitos:** whoosh nas transições, impacto seco quando a estrela apaga, sino mínimo quando acende.
- **Master:** −15 LUFS integrado, true peak −1,5 dB (o animatic já está normalizado).

---

## 5. O loop

O primeiro e o último quadro são o **mesmo close da estrela no peito**. Muda só a legenda: “apaga a estrela” vira “boa noite”. O espectador que reassiste vê a regra de novo, agora sabendo o que ela significa.

É o mesmo recurso de “A cidade onde rir é proibido”: imagem idêntica, sentido diferente.

---

## 6. O que o animatic provou

1. **O Guto carrega 2:30 sozinho.** A história não precisa de elenco novo.
2. **A estrela funciona como objeto-assinatura.** Ela aparece em 17 dos 34 planos e nunca precisa ser explicada.
3. **A virada se sustenta sem narração.** Nos planos 28 a 30, a pergunta da irmã, o “não prometo” e o “eu fico” contam a história só pela imagem e pela legenda.
4. **A legenda de 1–4 palavras cabe em 2 linhas** em todos os planos, inclusive nos mais longos.
5. **O ritmo de 34 planos em 2:31** dá ~4,4 s por plano — o formato pede ~2,8 s. O episódio final precisa de mais cortes internos dentro de cada plano (olhar, objeto, reação), não de mais planos.

---

## 7. O que falta para o episódio final

| item | quantidade | observação |
|---|---|---|
| poses do Guto | 19 (6 expressões, 4 bocas, 3 ângulos, 6 gestos) | hoje existe 1 |
| poses da irmã | 8 | idem |
| cenários em camadas | 6 cenários × 3 camadas | hoje são blocos |
| props | estrela, bolo, cobertor, cartaz, bola, lampião | desenhar em SVG |
| transições | 5 tipos | blur/zoom, giro, fade, match cut, wipe |
| animação | 12–15 poses/s | Remotion ou After Effects |

**Gargalo:** arte, não roteiro. Com o kit pronto, este episódio sai em 8–12 h de animação.

---

## 8. Próximos passos

1. Desenhar as 19 poses do Guto a partir do SVG atual (a mesma cabeça, bocas e sobrancelhas trocáveis).
2. Fechar os 6 cenários em camadas.
3. Migrar o animatic para Remotion: cada plano vira um componente, a legenda é um componente, o loop é programático.
4. Gravar a narração final com o mesmo texto (ou regravar com voz humana, se o canal quiser identidade própria).
5. Publicar como episódio 1 e medir retenção em 3 s, 15 s e 50%.
