# Ângulo lateral — REJEITADO pelo Adeni (2026-12-10)

**Status: REJEITADO E REMOVIDO.** "O Guto de lado não fica bom não. Vamos
deixar igual o do Vitinho."

## O que aconteceu

O perfil foi implementado de verdade — não era zoom nem recorte:
`src/rigs/GutoSideRig.tsx` (Guto de perfil: um olho, nariz de perfil,
andar/sentar/ajoelhar de lado) + `QuintalSideMid` (o quintal desenhado do
lado) + `view: "side"` no schema/builder + ligação no `PilotoV3.tsx`.
A prova (`k1-prova.mp4`, 6 s) mostrava frontal → de lado → de lado
ajoelhado plantando, e a régua marcava K1 como PASSA (26/26).

O Adeni viu e rejeitou: o Guto de lado não fica bom. É a mesma classe de
rejeição das tentativas anteriores — ângulo da torre v3 ("muito ruim") e
praça estilo Vitinho ("estranho"). A remoção seguiu o padrão do pacote da
praça: os arquivos do ângulo descartado foram apagados
(`GutoSideRig.tsx`, `K1Prova.tsx`, `QuintalSideMid`,
`CHARACTER_VIEW_SUPPORT` / `SCENE_VIEW_SUPPORT`,
`resolveCharacterView` / `resolveSceneView`), o `PilotoV3.tsx` voltou a
ignorar `cut.view` para lado, e `"side"` saiu do `CharacterViewSchema`,
do `build_manifest.py` e do `story-form.schema.json`. Nenhum corte
existente usava `"side"` — piloto, carta, relógio e semente renderizam
idênticos a antes da remoção.

## O que "igual o do Vitinho" quer dizer (K1 redefinido)

No vídeo "Nesta cidade" os personagens são sempre DE FRENTE — dois olhos,
olhando pra câmera — em todos os planos. A variedade vem do ENQUADRAMENTO
e do DESENHO, não de girar o personagem:

- **Close de rosto:** a cara grande no quadro (o plano da emoção e da virada).
- **Porta como moldura:** a rua vista através da porta aberta — interior na frente, rua lá fora.
- **Plano aberto empilhado:** o lugar inteiro — casas no morro, cada uma de uma cor e numa altura, gente na janela e na porta.
- **Paleta dia/noite:** o mesmo desenho com a luz trocada. Mudar a luz é mudar o plano.
- **Multidão:** a rua inteira enfileirada, todo mundo olhando pro mesmo lugar.

O K1 da régua (§4) foi redefinido nesse sentido: passa quando o vídeo usa
pelo menos 3 dispositivos de enquadramento diferentes com personagens
sempre de frente; não passa quando a variedade é só zoom, ou quando o
personagem é virado de lado/costas. Perfil e costas não são mais uma
lacuna a preencher — são uma direção rejeitada. Não reimplementar.
