# episode-builder — item 6 (roteiro → manifesto)

Ferramenta de montar episódio. Guia completo para o Antigravity (Windows):
`docs/ITEM6-FERRAMENTA-EPISODIO.md`.

- `story-form.schema.json` — o formulário guiado (JSON Schema).
- `build_manifest.py` — validador + gerador (só stdlib; `base`, `finalize`,
  `register` e `staging`).
- `registry.json` — registro de histórias (anti-repetição).
- `staging-map.json` — vocabulário narração → encenação (espelho de
  `src/engine/staging.ts`).
- `make_placeholder_audio.py` — áudio silencioso SÓ para teste visual na VM.
- `carta-esquecida.form.json` / `carta-esquecida.cut-plan.json` — demo.
