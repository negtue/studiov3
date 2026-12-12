# -*- coding: utf-8 -*-
"""Ferramenta do item 6 — roteiro (formulário) -> manifesto de episódio.

Roda no WINDOWS do Adeni (só stdlib do Python 3.10+ — nada para instalar).
Não gera áudio nem decide cortes: isso é passo do Antigravity (ver
docs/ITEM6-FERRAMENTA-EPISODIO.md).

Uso (no PowerShell, dentro de studio/):
    # 1. formulário -> manifesto BASE (linhas anotadas, sem cortes)
    python packages\\episode-builder\\build_manifest.py base ^
        packages\\episode-builder\\carta-esquecida.form.json ^
        --out public\\carta-esquecida\\carta-esquecida-base-manifest.json

    # 2. depois do áudio (build_audio.py) e do plano de cortes do Antigravity:
    python packages\\episode-builder\\build_manifest.py finalize ^
        public\\carta-esquecida\\carta-esquecida-base-manifest.json ^
        --audio public\\carta-esquecida\\audio-manifest.json ^
        --cut-plan packages\\episode-builder\\carta-esquecida.cut-plan.json ^
        --out public\\carta-esquecida\\carta-esquecida-manifest.json

Regras que este script impõe (espelho de src/schema/episode.ts — os dois
precisam aceitar/recusar as mesmas coisas):
  - formulário: episodeId é slug; regra mágica tem no máximo 12 palavras;
    TODOS os campos de cada linha são obrigatórios (falante, cena, humor,
    elenco, expressão, estrela, prop, AÇÃO VISÍVEL); SFX começa vazio por padrão.
  - história: premissa, virada e pergunta final são obrigatórias (formato
    Vitinho — ver docs/REFERENCIAS-FORMATO.md).
  - acao: cada linha TEM que dizer o que acontece na tela — o que o
    personagem faz, o que muda, o que aparece. Narração sem ilustração não
    é o formato (princípio do Vitinho: tudo que é falado acontece).
  - ANTI-REPETIÇÃO (Adeni 2026-12-10): premissa, regra mágica, OBJETO
    MÁGICO e conjunto de cenários são validados contra registry.json. A
    estrela é identidade do Guto, não clímax: uma história cujo clímax é
    de novo "a estrela acende/apaga" é RECUSADA (o piloto e a demo já
    repetiram esse final). Um conjunto de cenários idêntico a um registrado
    também é recusado; mesmo cenário principal só avisa.
  - finalize: cortes contíguos, começando em 0.0 e terminando no fim do
    áudio; toda linha tem pelo menos 1 corte; cena/falante/expressão/estrela
    do corte têm que ser iguais aos da linha (o prop pode mudar no meio da
    linha, como o close_estrela do piloto). Campos opcionais por corte:
    pose (stand/walk/sit) e panXStart/panXEnd/panYStart/panYEnd (px do
    palco — ver docs/ITEM6-FERRAMENTA-EPISODIO.md, passo 4).
  - LEGENDA FORA DAS PERNAS (lote fix da demo, generalizado): zoom < 1.0 é
    recusado; com panY explícito, os pés não podem cair dentro da banda da
    legenda (glifos y>=1488) — a conta é péNaTela = 960 + (1645-960-panY)*zoom.
    Sem panY, o finalize só AVISA (legenda não verificada). Nunca levantar
    o personagem.
  - CLOSE DE ROSTO (shot "rosto", K1): zoom >= 5, 1 personagem, queixo
    acima da legenda nos dois extremos e rosto ocupando 60-95% do quadro
    (a conta usa FACE_ANCHOR, espelho de src/schema/episode.ts). O close
    antigo (zoom 1,55) era plano médio, não close.
  - TREMIDA (Adeni 2026-12-10 23:36): dois cortes seguidos, mesma cena +
    mesmo elenco, mudando SÓ o zoom (mesma pose/shot/view/stageLeft/
    gesto) = AVISO — lê como tremida/glitch, não como corte; fundir os
    cortes ou mudar o enquadramento de verdade (close de rosto, outro
    personagem em cena, outra posição, outro plano). O PilotoV3 também
    não dispara a entrada blur+zoom entre dois planos da mesma cena
    contínua (a câmera sem salto não é um corte novo).
"""
import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path

WORDS_PER_SEC = 2.5  # ritmo medido no piloto: 349 palavras / 137,3 s
PAUSE_BETWEEN_LINES_SEC = 0.35

SCENES = [
    "sala", "cozinha", "quarto", "rua", "escola",
    "praca", "banheiro", "quintal", "bairro", "cidade",
]
CHARACTERS = [
    "guto", "guto_adolescente", "guto_adulto", "irma", "mae",
    "pai", "vo_dalva", "vizinho", "colega",
]
MOODS = ["warm", "night", "tense", "noite"]  # "noite" = noite forte (véu quadro inteiro + estrelas + lua); "night" legado do piloto, não mudar
EXPRESSIONS = [
    "neutro", "feliz", "triste", "medo", "surpresa",
    "choro", "tensao", "culpa", "carinho",
]
STAR_STATES = ["acesa", "apagada", "tremendo", "gigante", "normal"]  # "normal": o piloto usa 1 vez (corte 44)
PROPS = [
    "none", "close_estrela", "bolo", "bolo_queimado", "cobertor",
    "cartaz", "carta", "carta-aberta", "caixa-correio",
    # Props da história "A semente plantada à noite" (teste, 20s).
    "semente", "bolinha", "regador", "bola",
    # erva = mudinha com raiz, para plantar (gesto "plantar", pose "kneel").
    "erva",
]
GESTURES = [
    "none", "aponta", "aponta-esq", "abre", "segura", "maos-rosto", "ombros-caidos",
    "comemora", "corre", "recolhido", "maos-peito", "mao-estrela",
    "acolhe", "ouvinte",
    # plantar = mãos na terra, com a pose "kneel" (ajoelhado). Só Guto e
    # Mãe desenham por enquanto — os demais rigs caem no neutro.
    # tocar = braço estendido até o objeto (alcançar/tocar).
    # olhar-baixo = cabeça curvada para ler (olhar-para-baixo).
    "plantar",
    "tocar",
    "olhar-baixo",
]
# Ângulos de câmera (espelho de CharacterViewSchema): personagens sempre
# de frente (Vitinho) — "frontal" e "3q". O perfil ("side") foi
# implementado e rejeitado pelo Adeni em 2026-12-10, e removido.
VIEWS = ["frontal", "3q"]
EMOTIONS = [
    "vergonha", "luto", "medo", "saudade", "aparencia", "culpa", "amor-nao-dito",
]
SFX_SOUNDS = ["chuva", "trovao", "porta", "estrela", "whoosh",
              # Sons por história (a partir de "A semente plantada à noite"):
              # nunca reutilizar a tabela do piloto.
              "pa", "agua", "passaros", "pop"]
EFFECT_TYPES = ["glow", "halo", "hud", "floatText"]
FRAMINGS = ["padrao", "porta-moldura", "empilhado"]

_ALL_RIG_GESTURES = set(GESTURES) - {"none"}
_MAE_GESTURES = {
    "aponta", "aponta-esq", "abre", "segura", "plantar", "tocar",
    "olhar-baixo", "ouvinte", "acolhe", "mao-estrela", "recolhido",
}
_IRMA_GESTURES = _ALL_RIG_GESTURES - {"mao-estrela", "acolhe"}
RIG_SUPPORTED_GESTURES = {
    "guto": _ALL_RIG_GESTURES,
    "guto_adolescente": _ALL_RIG_GESTURES,
    "guto_adulto": _ALL_RIG_GESTURES,
    "irma": _IRMA_GESTURES,
    "mae": _MAE_GESTURES,
    "pai": _ALL_RIG_GESTURES,
    "vo_dalva": _ALL_RIG_GESTURES,
    "vizinho": _ALL_RIG_GESTURES,
    "colega": _ALL_RIG_GESTURES,
}

EPISODE_ID_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")

# --- Regra da legenda fora das pernas (espelho de src/schema/episode.ts) ---
# Fórmula verdadeira do CSS (Camera25D, transform translate(-pan) scale(zoom)):
#   péNaTela(zoom, panY) = 960 + (FEET_STAGE_Y - 960) * zoom - panY.
# FEET_STAGE_Y = 1565 medido nos quadros da semente; glifos da legenda
# começam em y≈1488. Close = pés fora do quadro (>1920) nos dois extremos.
FEET_STAGE_Y = 1565
CAMERA_CENTER_Y = 960
CAPTION_GLYPH_TOP_Y = 1488
STAGE_H = 1920


def _feet_screen_y(zoom, pan_y):
    return CAMERA_CENTER_Y + (FEET_STAGE_Y - CAMERA_CENTER_Y) * zoom - pan_y


def _min_pan_y(zoom):
    return CAMERA_CENTER_Y + (
        FEET_STAGE_Y - CAMERA_CENTER_Y) * zoom - CAPTION_GLYPH_TOP_Y


def check_cut_caption_safety(cut):
    """Devolve (erros, avisos) da legenda de um corte. Erro = recusa."""
    errors, warnings = [], []
    if cut["zoomStart"] < 1.0 or cut["zoomEnd"] < 1.0:
        errors.append(
            "zoom abaixo de 1.0 é proibido — a camada far deixaria de "
            "cobrir o quadro")
    if "panYStart" not in cut or "panYEnd" not in cut:
        warnings.append(
            "sem panY explícito: legenda não verificada neste corte "
            "(reenquadrar e medir por quadro — ver docs/ITEM6-FERRAMENTA-EPISODIO.md)")
        return errors, warnings
    start = _feet_screen_y(cut["zoomStart"], cut["panYStart"])
    end = _feet_screen_y(cut["zoomEnd"], cut["panYEnd"])
    if start > STAGE_H and end > STAGE_H:
        return errors, warnings  # close: pés fora do quadro, legenda na barriga
    worst = max(start, end)
    if worst > CAPTION_GLYPH_TOP_Y:
        errors.append(
            f"pernas dentro da banda da legenda: pés em y≈{round(worst)} "
            f"(limite {CAPTION_GLYPH_TOP_Y}) — subir o panY (mínimo "
            f"{round(_min_pan_y(max(cut['zoomStart'], cut['zoomEnd'])))} no "
            f"zoom {max(cut['zoomStart'], cut['zoomEnd'])}) ou reduzir o "
            f"zoom; nunca levantar o personagem")
    return errors, warnings


# --- Close de rosto (espelho de src/schema/episode.ts: FACE_ANCHOR) ---
# Geometria do rosto no palco (px), medida nos rigs (caixa 560x860,
# bottom 260). Quem não está na tabela usa a âncora do Guto.
FACE_ANCHOR = {
    "guto": {"centerY": 1088, "chinY": 1179, "heightPx": 181},
    "mae": {"centerY": 1050, "chinY": 1137, "heightPx": 173},
    "vizinho": {"centerY": 1071, "chinY": 1156, "heightPx": 170},
    "colega": {"centerY": 1120, "chinY": 1190, "heightPx": 141},
    "vo_dalva": {"centerY": 1052, "chinY": 1141, "heightPx": 177},
}
SHOTS = ["normal", "rosto"]


def _face_anchor(char):
    return FACE_ANCHOR.get(char, FACE_ANCHOR["guto"])


def _chin_screen_y(zoom, pan_y, char):
    # Conta VERDADEIRA do CSS (o pan NÃO é multiplicado pelo zoom — ver
    # chinScreenY em src/schema/episode.ts): tela = 960 + (y-960)*zoom - panY.
    return CAMERA_CENTER_Y + (
        _face_anchor(char)["chinY"] - CAMERA_CENTER_Y) * zoom - pan_y


def check_face_shot_caption_safety(cut):
    """Close de rosto: queixo acima da legenda e rosto com 60-95% do
    quadro. Devolve a lista de erros (recusa)."""
    errors = []
    if len(cut["cast"]) != 1:
        errors.append(
            "close de rosto pede 1 personagem em cena (é o rosto de um só)")
    if "panYStart" not in cut or "panYEnd" not in cut:
        errors.append(
            "close de rosto precisa de panY explícito (o queixo tem que "
            "ficar acima da legenda)")
        return errors
    char = cut["cast"][0] if cut["cast"] else "guto"
    worst = max(
        _chin_screen_y(cut["zoomStart"], cut["panYStart"], char),
        _chin_screen_y(cut["zoomEnd"], cut["panYEnd"], char))
    if worst >= CAPTION_GLYPH_TOP_Y:
        errors.append(
            f"close de rosto com a legenda sobre o rosto: queixo em "
            f"y≈{round(worst)} (glifos a partir de {CAPTION_GLYPH_TOP_Y}) "
            f"— subir o panY para baixar o queixo na tela; num close de "
            f"rosto não há barriga em quadro, a legenda só cabe abaixo do "
            f"queixo")
    frac = min(
        _face_anchor(char)["heightPx"] * cut["zoomStart"] / STAGE_H,
        _face_anchor(char)["heightPx"] * cut["zoomEnd"] / STAGE_H)
    if frac < 0.6:
        errors.append(
            f"close de rosto com o rosto pequeno demais: ocupa "
            f"~{round(frac * 100)}% da altura (o close pede 70–90% — zoom "
            f"~7,5–8,3, por personagem, para o rosto ocupar ~72% do quadro)")
    if frac > 0.95:
        errors.append(
            f"close de rosto com o rosto grande demais: ocupa "
            f"~{round(frac * 100)}% da altura (acima de 95% o rosto sai do "
            f"quadro — reduzir o zoom)")
    return errors


# --- Vocabulário narração -> encenação (espelho de src/engine/staging.ts) ---
def _load_staging_map():
    p = Path(__file__).with_name("staging-map.json")
    if not p.exists():
        return None
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return None


def _strip_accents(s):
    return "".join(
        ch for ch in unicodedata.normalize("NFD", s)
        if unicodedata.category(ch) != "Mn")


def _norm(s):
    s = _strip_accents(str(s).lower())
    s = re.sub(r"[^a-z0-9 ]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def _acao_has_known_verb(acao, staging):
    if not staging:
        return True
    text = _norm(acao)
    for entry in staging.get("map", {}).values():
        if any(_norm(v) in text for v in entry.get("verbos", [])):
            return True
    return False


# --- Registro de histórias / anti-repetição (registry.json) ---
def _is_star_climax(rule, obj):
    """Clímax de estrela: a regra (ou o objeto) é a estrela acendendo/apagando.
    A estrela é identidade do Guto — não pode ser o clímax de toda história."""
    text = _norm(f"{rule} {obj}")
    return "estrela" in text and any(
        w in text for w in ("acend", "apag", "acesa", "apagada"))


def check_registry(form, registry):
    """Valida a história contra o registro. Devolve (erros, avisos)."""
    errors, warnings = [], []
    stories = registry.get("stories", []) if isinstance(registry, dict) else []
    if any(e.get("episodeId") == form.get("episodeId") for e in stories):
        # Revalidar uma história JÁ registrada não é duplicata: o piloto e
        # a demo são anteriores à regra (a demo repetiu o clímax de estrela
        # e está marcada como tal no registro). Novas histórias passam pelo
        # resto da função.
        return errors, warnings
    story = form.get("story", {})
    rule_n = _norm(story.get("rule", ""))
    premissa_n = _norm(story.get("premissa", ""))
    object_n = _norm(story.get("object", ""))
    lines = form.get("lines", [])
    scenarios = sorted({line.get("sceneId") for line in lines})
    from collections import Counter
    primary = Counter(
        line.get("sceneId") for line in lines).most_common(1)[0][0] \
        if lines else None
    star_climax = _is_star_climax(
        story.get("rule", ""), story.get("object", ""))
    for entry in stories:
        if entry.get("episodeId") == form.get("episodeId"):
            continue  # revalidar a própria história não é duplicata
        if rule_n and rule_n == _norm(entry.get("rule", "")):
            errors.append(
                f"regra mágica repetida: '{story.get('rule')}' já é a regra "
                f"de '{entry.get('episodeId')}' — cada história tem a sua "
                f"(Vitinho: nunca repetir uma história)")
        if premissa_n and premissa_n == _norm(entry.get("premissa", "")):
            errors.append(
                f"premissa repetida: já existe em '{entry.get('episodeId')}'")
        if object_n and object_n == _norm(entry.get("object", "")):
            errors.append(
                f"objeto mágico repetido: '{story.get('object')}' já é o "
                f"objeto de '{entry.get('episodeId')}' — o objeto de cada "
                f"história tem que ser outro (relógio, porta, semente...)")
        if star_climax and entry.get("starClimax"):
            errors.append(
                "clímax de estrela repetido: a regra termina de novo na "
                "estrela acendendo/apagando — o piloto e a 'carta-esquecida' "
                "já fizeram esse final. A estrela é identidade do Guto, "
                "não o clímax de toda história; inventar outro objeto/regra")
        if scenarios and scenarios == sorted(entry.get("scenarios", [])):
            errors.append(
                f"conjunto de cenários repetido: {scenarios} é o mesmo de "
                f"'{entry.get('episodeId')}' — o cenário nasce da história, "
                f"não do conjunto padrão (bairro/rua/sala)")
        if primary and primary == entry.get("primaryScenario"):
            warnings.append(
                f"cenário principal '{primary}' igual ao de "
                f"'{entry.get('episodeId')}' — conferir se a história pede "
                f"mesmo esse cenário")
    return errors, warnings


class FormError(ValueError):
    pass


def _fail(msg):
    raise FormError(msg)


def _need(cond, msg):
    if not cond:
        _fail(msg)


def _is_num(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool)


def _check_enum(value, allowed, where):
    _need(value in allowed, f"{where}: valor inválido {value!r} — aceitos: {allowed}")


def _check_line(line, where):
    _need(isinstance(line, dict), f"{where}: linha tem que ser um objeto")
    for field in ("lineId", "speaker", "text", "sceneId", "mood",
                  "cast", "expression", "starState", "prop", "acao"):
        _need(field in line, f"{where}: falta o campo obrigatório {field!r}")
    _need(isinstance(line["lineId"], int) and line["lineId"] >= 1,
          f"{where}: lineId tem que ser inteiro >= 1")
    _check_enum(line["speaker"], CHARACTERS, f"{where}.speaker")
    _need(isinstance(line["text"], str) and 1 <= len(line["text"]) <= 200,
          f"{where}.text: tem que ter de 1 a 200 caracteres")
    _need(isinstance(line.get("acao"), str) and 1 <= len(line["acao"]) <= 120,
          f"{where}.acao: a AÇÃO VISÍVEL na tela (1 a 120 caracteres) — "
          f"tudo que é falado tem que acontecer (regra do Vitinho)")
    _check_enum(line["sceneId"], SCENES, f"{where}.sceneId")
    _check_enum(line["mood"], MOODS, f"{where}.mood")
    _need(isinstance(line["cast"], list) and len(line["cast"]) >= 1,
          f"{where}.cast: tem que ter pelo menos 1 personagem em cena")
    for c in line["cast"]:
        _check_enum(c, CHARACTERS, f"{where}.cast")
    _check_enum(line["expression"], EXPRESSIONS, f"{where}.expression")
    _check_enum(line["starState"], STAR_STATES, f"{where}.starState")
    _check_enum(line["prop"], PROPS, f"{where}.prop")
    # Ângulo da câmera (K1, opcional; espelho de StoryFormLineSchema).
    if "view" in line:
        _check_enum(line["view"], VIEWS, f"{where}.view")


def _check_sfx(sfx, line_ids, where="sfx"):
    _need(isinstance(sfx, dict), f"{where}: tem que ser um objeto")
    events = sfx.get("events", [])
    rain_lines = sfx.get("rainLines", [])
    _need(isinstance(events, list), f"{where}.events: tem que ser lista")
    _need(isinstance(rain_lines, list), f"{where}.rainLines: tem que ser lista")
    for i, ev in enumerate(events):
        _need(isinstance(ev, dict), f"{where}.events[{i}]: tem que ser objeto")
        _need(ev.get("lineId") in line_ids,
              f"{where}.events[{i}].lineId: linha {ev.get('lineId')} não existe")
        _check_enum(ev.get("sound"), SFX_SOUNDS, f"{where}.events[{i}].sound")
        if "atSec" in ev:
            _need(_is_num(ev["atSec"]) and ev["atSec"] >= 0,
                  f"{where}.events[{i}].atSec: tem que ser número >= 0")
    for rl in rain_lines:
        _need(rl in line_ids, f"{where}.rainLines: linha {rl} não existe")


def validate_form(form):
    """Valida o formulário guiado. Devolve o formulário (inalterado)."""
    _need(isinstance(form, dict), "formulário tem que ser um objeto JSON")
    _need(EPISODE_ID_RE.match(form.get("episodeId", "")),
          "episodeId: slug minúsculo com hífens, ex.: carta-esquecida")
    title = form.get("title", "")
    _need(isinstance(title, str) and 1 <= len(title) <= 80,
          "title: tem que ter de 1 a 80 caracteres")
    story = form.get("story")
    _need(isinstance(story, dict), "story: falta o bloco da história")
    rule = story.get("rule", "")
    _need(isinstance(rule, str) and 1 <= len(rule) <= 120,
          "story.rule: tem que ter de 1 a 120 caracteres")
    words = len(rule.split())
    _need(words <= 12,
          f"story.rule: a regra tem no máximo 12 palavras (esta tem {words})")
    _check_enum(story.get("emotion"), EMOTIONS, "story.emotion")
    _need(isinstance(story.get("object"), str) and 1 <= len(story["object"]) <= 60,
          "story.object: objeto visível da regra (1 a 60 caracteres) — tem "
          "que ser DIFERENTE do objeto das histórias do registro (a estrela "
          "é identidade do Guto, não objeto mágico de toda história)")
    _need(isinstance(story.get("moral"), str) and 1 <= len(story["moral"]) <= 140,
          "story.moral: uma frase só (1 a 140 caracteres)")
    _need(isinstance(story.get("premissa"), str) and 1 <= len(story["premissa"]) <= 140,
          "story.premissa: a história em uma frase (1 a 140 caracteres) — "
          "tem que ser diferente das premissas do registro")
    _need(isinstance(story.get("virada"), str) and 1 <= len(story["virada"]) <= 140,
          "story.virada: a revelação que reenquadra tudo (1 a 140 caracteres)")
    _need(isinstance(story.get("perguntaFinal"), str) and 1 <= len(story["perguntaFinal"]) <= 120,
          "story.perguntaFinal: a pergunta direta ao espectador no "
          "fechamento (1 a 120 caracteres)")
    _check_enum(story.get("protagonist"), CHARACTERS, "story.protagonist")
    _check_enum(story.get("narrator"), CHARACTERS, "story.narrator")
    if "saidaPlantada" in story:
        _need(isinstance(story["saidaPlantada"], str) and 1 <= len(story["saidaPlantada"]) <= 140,
              "story.saidaPlantada: solução da virada (1 a 140 caracteres)")
    else:
        print("AVISO roteiro (Vitinho): story.saidaPlantada ausente — plantar a saída da virada no 1º terço",
              file=sys.stderr)
    if "custoVisivel" in story:
        _cv = story["custoVisivel"]
        _need(isinstance(_cv, dict)
              and isinstance(_cv.get("objeto"), str) and 1 <= len(_cv["objeto"]) <= 100
              and isinstance(_cv.get("rosto"), str) and 1 <= len(_cv["rosto"]) <= 100,
              "story.custoVisivel: requer objeto e rosto (1 a 100 caracteres cada)")
    else:
        print("AVISO roteiro (Vitinho): story.custoVisivel ausente — definir custo em objeto + rosto",
              file=sys.stderr)
    _need(isinstance(form.get("voice"), str) and len(form["voice"]) <= 120,
          "voice: texto (pode ficar vazio — é parâmetro do Voice Studio, item 7)")
    lines = form.get("lines")
    _need(isinstance(lines, list) and 1 <= len(lines) <= 60,
          "lines: tem que ter de 1 a 60 falas anotadas")
    for i, line in enumerate(lines):
        _check_line(line, f"lines[{i}]")
        _need(line["lineId"] == i + 1,
              f"lines[{i}].lineId: tem que ser sequencial (esperado {i + 1})")
    # Aviso (não recusa): a `acao` deveria usar um verbo do vocabulário
    # narração->encenação (staging-map.json) — se não usa nenhum, conferir
    # se a ação é encenável ou se falta gesto no mapa (ver STAGING_GAPS).
    staging = _load_staging_map()
    for line in lines:
        if not _acao_has_known_verb(line.get("acao", ""), staging):
            print(f"AVISO lines[{line['lineId']}].acao: nenhum verbo conhecido "
                  f"do vocabulário de encenação em {line.get('acao')!r} — "
                  f"conferir se a ação é encenável (staging-map.json / "
                  f"docs/REFERENCIAS-FORMATO.md)", file=sys.stderr)
    line_ids = {line["lineId"] for line in lines}
    _check_sfx(form.get("sfx", {"events": [], "rainLines": []}), line_ids)
    return form


def build_base(form, _validated=False):
    """Formulário validado -> manifesto BASE (linhas + estimativas, sem cortes)."""
    if not _validated:
        form = validate_form(form)
    lines_out = []
    cursor = 0.0
    total_words = 0
    for line in form["lines"]:
        word_count = len(line["text"].split())
        total_words += word_count
        dur = round(word_count / WORDS_PER_SEC, 2)
        start = round(cursor, 2)
        end = round(cursor + dur, 2)
        lines_out.append({
            **line,
            "wordCount": word_count,
            "estimatedDurationSec": dur,
            "estimatedStartSec": start,
            "estimatedEndSec": end,
        })
        cursor = end + PAUSE_BETWEEN_LINES_SEC
    total = round(sum(l["estimatedDurationSec"] for l in lines_out)
                  + PAUSE_BETWEEN_LINES_SEC * (len(lines_out) - 1), 2)
    return {
        "episodeId": form["episodeId"],
        "title": form["title"],
        "story": form["story"],
        "voice": form["voice"],
        "lines": lines_out,
        "cuts": [],
        "sfx": form.get("sfx", {"events": [], "rainLines": []}),
        "status": "base — cortes pendentes (Antigravity)",
        "stats": {
            "lines": len(lines_out),
            "words": total_words,
            "estimatedDurationSec": total,
        },
    }


def _check_audio(audio):
    _need(isinstance(audio, dict), "audio-manifest tem que ser um objeto")
    for field in ("text", "voice", "audioFile", "durationSec",
                  "sampleRate", "channels", "words", "visemes"):
        _need(field in audio, f"audio-manifest: falta o campo {field!r}")
    _need(_is_num(audio["durationSec"]) and audio["durationSec"] > 0,
          "audio.durationSec: tem que ser número > 0")
    _need(isinstance(audio["words"], list), "audio.words: tem que ser lista")
    prev_end = 0.0
    for i, w in enumerate(audio["words"]):
        _need(_is_num(w.get("start")) and _is_num(w.get("end"))
              and 0 <= w["start"] < w["end"] <= audio["durationSec"] + 0.01,
              f"audio.words[{i}]: janela fora da duração do áudio")
        _need(w["start"] >= prev_end - 0.001,
              f"audio.words[{i}]: palavras fora de ordem")
        prev_end = w["end"]
    _need(isinstance(audio["visemes"], list), "audio.visemes: tem que ser lista")


def _check_cut(cut, where, line_by_id):
    for field in ("cutIndex", "lineId", "speaker", "start", "end", "durationSec",
                  "sceneId", "mood", "cast", "expression", "starState",
                  "prop", "zoomStart", "zoomEnd", "rain"):
        _need(field in cut, f"{where}: falta o campo obrigatório {field!r}")
    _need(isinstance(cut["cutIndex"], int) and cut["cutIndex"] >= 1,
          f"{where}.cutIndex: inteiro >= 1")
    line = line_by_id.get(cut["lineId"])
    _need(line is not None, f"{where}.lineId: linha {cut['lineId']} não existe")
    _need(_is_num(cut["start"]) and _is_num(cut["end"])
          and 0 <= cut["start"] < cut["end"],
          f"{where}: start/end inválidos")
    _need(abs(cut["durationSec"] - (cut["end"] - cut["start"])) < 0.011,
          f"{where}.durationSec: tem que ser end - start")
    _need(cut["speaker"] == line["speaker"],
          f"{where}.speaker: tem que ser igual ao da linha {cut['lineId']}")
    _need(cut["sceneId"] == line["sceneId"],
          f"{where}.sceneId: tem que ser igual ao da linha {cut['lineId']}")
    _need(cut["expression"] == line["expression"],
          f"{where}.expression: tem que ser igual ao da linha {cut['lineId']}")
    _need(cut["starState"] == line["starState"],
          f"{where}.starState: tem que ser igual ao da linha {cut['lineId']}")
    _check_enum(cut["speaker"], CHARACTERS, f"{where}.speaker")
    _check_enum(cut["sceneId"], SCENES, f"{where}.sceneId")
    _check_enum(cut["mood"], MOODS, f"{where}.mood")
    _need(isinstance(cut["cast"], list) and len(cut["cast"]) >= 1,
          f"{where}.cast: pelo menos 1 personagem em cena")
    for c in cut["cast"]:
        _check_enum(c, CHARACTERS, f"{where}.cast")
    _check_enum(cut["expression"], EXPRESSIONS, f"{where}.expression")
    _check_enum(cut["starState"], STAR_STATES, f"{where}.starState")
    _check_enum(cut["prop"], PROPS, f"{where}.prop")
    _need(_is_num(cut["zoomStart"]) and _is_num(cut["zoomEnd"])
          and cut["zoomStart"] > 0 and cut["zoomEnd"] > 0,
          f"{where}: zoomStart/zoomEnd têm que ser > 0")
    # Regra da legenda fora das pernas (espelho de EpisodeCutSchema):
    # zoom < 1.0 recusa; pés dentro da banda da legenda recusa (em "rosto",
    # vale check_face_shot_caption_safety); sem panY explícito só avisa.
    if cut.get("shot") != "rosto":
        cap_errors, cap_warnings = check_cut_caption_safety(cut)
        for _e in cap_errors:
            _fail(f"{where}: {_e}")
        for _w in cap_warnings:
            print(f"AVISO {where}: {_w}", file=sys.stderr)
    # Campos opcionais por corte (espelho de EpisodeCutSchema): pose e
    # enquadramento. Sem eles valem "stand" e o drift padrão da câmera.
    # Regra: zoom < 1.0 não pode — a camada far deixaria de cobrir o quadro.
    if "pose" in cut:
        _check_enum(cut["pose"], ["stand", "walk", "sit", "kneel"], f"{where}.pose")
    if "view" in cut:
        _check_enum(cut["view"], VIEWS, f"{where}.view")
    if "gesture" in cut:
        _check_enum(cut["gesture"], GESTURES, f"{where}.gesture")
    if "gestures" in cut:
        _need(isinstance(cut["gestures"], dict),
              f"{where}.gestures: tem que ser um objeto {{personagem: gesto}}")
        for _ch, _g in cut["gestures"].items():
            _check_enum(_ch, CHARACTERS, f"{where}.gestures chave")
            _check_enum(_g, GESTURES, f"{where}.gestures[{_ch}]")
    if "takeContinua" in cut:
        _need(isinstance(cut["takeContinua"], bool),
              f"{where}.takeContinua: true ou false")
    if "stageLeft" in cut:
        _need(_is_num(cut["stageLeft"]) and -300 <= cut["stageLeft"] <= 820,
              f"{where}.stageLeft: tem que ser número entre -300 e 820")
    if "effect" in cut:
        _ef = cut["effect"]
        _need(isinstance(_ef, dict) and "type" in _ef,
              f"{where}.effect: precisa ser objeto com campo 'type'")
        _check_enum(_ef["type"], EFFECT_TYPES, f"{where}.effect.type")
        if _ef["type"] == "hud":
            _need(_is_num(_ef.get("hearts")) and _ef["hearts"] >= 0
                  and _is_num(_ef.get("score")),
                  f"{where}.effect (hud): requer hearts >= 0 e score numéricos")
        elif _ef["type"] == "floatText":
            _need(isinstance(_ef.get("text"), str) and len(_ef["text"].strip()) > 0,
                  f"{where}.effect (floatText): requer text não vazio")
    if "framing" in cut:
        _check_enum(cut["framing"], FRAMINGS, f"{where}.framing")
        if cut["framing"] in ("porta-moldura", "empilhado") and cut.get("shot") == "rosto":
            print(f"AVISO {where}: framing='{cut['framing']}' ignorado em close shot='rosto'",
                  file=sys.stderr)
    if "propAnim" in cut:
        _check_enum(cut["propAnim"], ["none", "emerge"], f"{where}.propAnim")
    # Relógio da história (torre da praça / parede da sala, em código):
    # false = parado às 3h, true = ponteiros andando. Opcional.
    if "clockRunning" in cut:
        _need(isinstance(cut["clockRunning"], bool),
              f"{where}.clockRunning: true ou false")
    # Plano do corte (opcional; padrão "normal"). "rosto" = close de rosto
    # de verdade (K1): zoom >= 5, 1 personagem, queixo acima da legenda.
    if "shot" in cut:
        _check_enum(cut["shot"], SHOTS, f"{where}.shot")
    if cut.get("shot") == "rosto":
        if cut["zoomStart"] < 5 or cut["zoomEnd"] < 5:
            _fail(f"{where}: close de rosto pede zoom >= 5 — o zoom 1,55 "
                  f"do close antigo é um plano médio de corpo inteiro, não "
                  f"um close (o rosto tem que ocupar 70–90% do quadro)")
        for _e in check_face_shot_caption_safety(cut):
            _fail(f"{where}: {_e}")
    # Multidão de fundo (opcional; padrão false): 4 figurantes pequenos
    # no fundo do plano médio, atrás do elenco (cenas de rua).
    if "crowd" in cut:
        _need(isinstance(cut["crowd"], bool),
              f"{where}.crowd: true ou false")
    # Checagens de coerência/cobertura (M9): avisos não fatais.
    if cut["mood"] != line["mood"]:
        print(f"AVISO {where}: mood '{cut['mood']}' difere da linha {cut['lineId']} ('{line['mood']}')",
              file=sys.stderr)
    if cut.get("crowd") is True and (cut.get("shot") == "rosto" or cut.get("pose") == "walk"):
        print(f"AVISO {where}: crowd=true é ignorado em shot='rosto' ou pose='walk'",
              file=sys.stderr)
    if cut.get("clockRunning") is True and cut["sceneId"] not in ("praca", "sala"):
        print(f"AVISO {where}: clockRunning=true é ignorado em '{cut['sceneId']}' (só vale em praca/sala)",
              file=sys.stderr)
    if cut.get("pose") == "kneel":
        for _ch in cut["cast"]:
            if _ch not in ("guto", "mae"):
                print(f"AVISO {where}: pose='kneel' não tem pernas ajoelhadas dedicadas para '{_ch}'",
                      file=sys.stderr)
    if cut.get("pose") == "sit":
        for _ch in cut["cast"]:
            if _ch not in ("guto", "irma", "mae"):
                _fail(f"{where}: pose='sit' não tem sentar dedicado para '{_ch}' (só guto/irma/mae)")
    for _ch in cut["cast"]:
        _g = cut.get("gestures", {}).get(_ch, cut.get("gesture"))
        if _g and _g != "none" and _g not in RIG_SUPPORTED_GESTURES.get(_ch, set()):
            print(f"AVISO {where}: gesto '{_g}' cai no neutro em '{_ch}'",
                  file=sys.stderr)
    for _f in ("panXStart", "panXEnd", "panYStart", "panYEnd"):
        if _f in cut:
            _need(_is_num(cut[_f]),
                  f"{where}.{_f}: tem que ser número (px do palco)")
    _need(isinstance(cut["rain"], bool), f"{where}.rain: true ou false")


def finalize(base, audio, cut_plan):
    """Base + áudio real + plano de cortes -> manifesto FINAL validado."""
    _need(isinstance(base, dict) and isinstance(base.get("lines"), list),
          "manifesto base inválido (rode o passo 'base' primeiro)")
    _check_audio(audio)
    line_by_id = {line["lineId"]: line for line in base["lines"]}
    cuts = cut_plan.get("cuts") if isinstance(cut_plan, dict) else None
    _need(isinstance(cuts, list) and len(cuts) >= 1,
          "plano de cortes: tem que ter pelo menos 1 corte")
    for i, cut in enumerate(cuts):
        _check_cut(cut, f"cuts[{i}]", line_by_id)
        _need(cut["cutIndex"] == i + 1,
              f"cuts[{i}].cutIndex: tem que ser sequencial (esperado {i + 1})")
        if i == 0:
            _need(cut["start"] == 0.0, "cuts[0].start: o primeiro corte começa em 0.0")
        else:
            _need(abs(cut["start"] - cuts[i - 1]["end"]) < 0.011,
                  f"cuts[{i}].start: tem que continuar o fim do corte anterior "
                  f"({cuts[i - 1]['end']})")
    _need(abs(cuts[-1]["end"] - audio["durationSec"]) <= 0.5,
          f"último corte termina em {cuts[-1]['end']}s, mas o áudio tem "
          f"{audio['durationSec']}s (diferença maior que 0,5s)")
    covered = {cut["lineId"] for cut in cuts}
    missing = sorted(set(line_by_id) - covered)
    _need(not missing, f"linhas sem nenhum corte: {missing}")
    # TREMIDA (Adeni 2026-12-10 23:36, régua K1): dois cortes seguidos,
    # mesma cena + mesmo elenco, mudando SÓ o zoom (mesma pose/shot/view/
    # stageLeft/gesto) — lê como tremida/glitch, não como corte. AVISO
    # (não recusa — o piloto e as demos antigas têm pares assim, e o
    # PilotoV3 já não dispara a entrada blur+zoom entre dois planos da
    # mesma cena contínua). O autor deve fundir os cortes ou mudar o
    # enquadramento de verdade (close de rosto, outro personagem em cena,
    # outra posição, outro plano). O panX NÃO isenta: no caso original o
    # panX só compensava o zoom para manter o vaso em quadro. Mas um
    # salto de panY ≥ 50 px na fronteira ISENTA: ele move o personagem
    # na vertical do quadro (os pés sobem/descem ~50 px na tela) — é
    # outro enquadramento, não compensação do zoom (é o que o
    # reenquadramento L1 da semente faz em C6→C7 e C13→C14).
    def _same_framing(a, b):
        # "Só o zoom muda": pose, shot, view, stageLeft e gesto iguais —
        # e também humor e prop iguais. Um corte que muda o HUMOR (dia→
        # noite, o dispositivo "Noite" do Vitinho) ou o PROP na mão já é
        # outro plano de verdade, mesmo com a mesma câmera.
        return (
            a.get("pose", "stand") == b.get("pose", "stand")
            and a.get("shot", "normal") == b.get("shot", "normal")
            and a.get("view") == b.get("view")
            and a.get("stageLeft") == b.get("stageLeft")
            and a.get("gesture") == b.get("gesture")
            and a.get("mood") == b.get("mood")
            and a.get("prop") == b.get("prop"))
    for _i in range(1, len(cuts)):
        _prev, _cur = cuts[_i - 1], cuts[_i]
        _pan_y_jump = abs(
            _prev.get("panYEnd", _prev.get("panYStart", 0))
            - _cur.get("panYStart", 0))
        _pan_x_jump = abs(
            _prev.get("panXEnd", _prev.get("panXStart", 0))
            - _cur.get("panXStart", 0))
        _zoom_jump = abs(_cur["zoomStart"] - _prev["zoomEnd"])
        # Mesma regra de continuidade do skipEntrance em PilotoV3.tsx (M1):
        # quando não há salto na fronteira (Δzoom ≤ 0,1 e Δpan ≤ 50 px) ou há
        # takeContinua=true, o renderer trata como tomada contínua (sem blur).
        _is_continuous_take = (
            _cur.get("takeContinua") is True
            or (
                _zoom_jump <= 0.1
                and _pan_x_jump <= 50
                and _pan_y_jump <= 50
            )
        )
        if (_prev["sceneId"] == _cur["sceneId"]
                and _prev["cast"] == _cur["cast"]
                and _pan_y_jump < 50
                and not _is_continuous_take
                and _same_framing(_prev, _cur)):
            print(f"AVISO tremida (K1): cortes {_prev['cutIndex']} e "
                  f"{_cur['cutIndex']} — mesma cena '{_cur['sceneId']}' + "
                  f"mesmo elenco {_cur['cast']}, mudando só o zoom "
                  f"({_prev['zoomStart']}–{_prev['zoomEnd']} → "
                  f"{_cur['zoomStart']}–{_cur['zoomEnd']}): lê como "
                  f"tremida/glitch, não como corte — fundir os cortes ou "
                  f"mudar o enquadramento de verdade (close de rosto, "
                  f"outro personagem em cena, outra posição, outro plano)",
                  file=sys.stderr)
    # RITMO DE CORTE (régua K2, correção Adeni 2026-12-10 21:47): plano
    # novo a cada ~1,5–2s nas partes de ação/exemplo; dentro do plano o
    # personagem nunca fica parado. Aviso (não recusa): média acima de
    # 2,2s/corte, ou corte parado com mais de 2,5s (a caminhada, com
    # movimento contínuo, é a exceção — ela pode ter ~3s).
    avg_cut = audio["durationSec"] / len(cuts)
    if avg_cut > 2.2:
        print(f"AVISO ritmo (K2): média de {avg_cut:.2f}s/corte — o padrão "
              f"é plano novo a cada ~1,5–2s (dividir os cortes mais longos "
              f"em 2 planos)", file=sys.stderr)
    for _c in cuts:
        if (_c["durationSec"] > 2.5 and _c.get("pose") != "walk"
                and _c.get("gesture") != "plantar"):
            print(f"AVISO ritmo (K2): corte {_c['cutIndex']} (linha "
                  f"{_c['lineId']}) tem {_c['durationSec']}s parado — "
                  f"dividir em 2 planos ou garantir movimento contínuo "
                  f"dentro dele", file=sys.stderr)
    for _w in audio.get("words", []):
        _txt = str(_w.get("text", ""))
        if len(_txt) > 18:
            print(f"AVISO legenda (B7): palavra longa '{_txt}' ({len(_txt)} chars) "
                  f"pode exigir redução de fonte", file=sys.stderr)
    _check_sfx(base.get("sfx", {"events": [], "rainLines": []}), set(line_by_id))
    duration = audio["durationSec"]
    return {
        "episodeId": base["episodeId"],
        "title": base["title"],
        "audio": audio,
        "cuts": cuts,
        "sfx": base.get("sfx", {"events": [], "rainLines": []}),
        "stats": {
            "lines": len(base["lines"]),
            "cuts": len(cuts),
            "avgCutSec": round(duration / len(cuts), 3),
            "durationSec": duration,
        },
    }


def _load(path, what):
    p = Path(path)
    _need(p.exists(), f"arquivo não encontrado: {p} ({what})")
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        _fail(f"{what}: JSON inválido em {p}: {e}")


def _save(obj, path):
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n",
                 encoding="utf-8")
    return p


def _load_registry(path=None):
    p = Path(path) if path else Path(__file__).with_name("registry.json")
    if not p.exists():
        return {"stories": []}, p
    return _load(p, "registro de histórias"), p


def _registry_entry(form):
    """Entrada do registro derivada do formulário validado."""
    from collections import Counter
    story = form["story"]
    lines = form["lines"]
    scenarios = sorted({line["sceneId"] for line in lines})
    primary = Counter(line["sceneId"] for line in lines).most_common(1)[0][0]
    characters = sorted({c for line in lines for c in line["cast"]})
    sounds = sorted({ev["sound"] for ev in form.get("sfx", {}).get("events", [])})
    if form.get("sfx", {}).get("rainLines"):
        sounds = sorted(set(sounds) | {"chuva"})
    return {
        "episodeId": form["episodeId"],
        "title": form["title"],
        "premissa": story["premissa"],
        "rule": story["rule"],
        "object": story["object"],
        "emotion": story["emotion"],
        "moral": story["moral"],
        "virada": story["virada"],
        "perguntaFinal": story["perguntaFinal"],
        "starClimax": _is_star_climax(story["rule"], story["object"]),
        "scenarios": scenarios,
        "primaryScenario": primary,
        "characters": characters,
        "sfxSounds": sounds,
    }


def _print_staging(staging, check=False):
    if not staging:
        print("ERRO: staging-map.json não encontrado", file=sys.stderr)
        return 1
    if check:
        ts = Path(__file__).resolve().parent.parent.parent / "src" / "engine" / "staging.ts"
        text = ts.read_text(encoding="utf-8") if ts.exists() else ""
        block = text.split("STAGING_MAP", 1)[1].split("};", 1)[0] if "STAGING_MAP" in text else ""
        ts_keys = set(re.findall(r'^  "?([a-z0-9\-]+)"?:', block, re.M))
        json_keys = set(staging.get("map", {}).keys())
        if ts_keys == json_keys:
            print(f"OK staging: TS e JSON com as mesmas {len(json_keys)} chaves")
            return 0
        print(f"ERRO staging: TS={sorted(ts_keys)} JSON={sorted(json_keys)}",
              file=sys.stderr)
        return 1
    for key, entry in staging.get("map", {}).items():
        print(f"- {key} [{entry.get('status')}]: {entry.get('encenacao')}")
        if entry.get("limite"):
            print(f"    limite: {entry['limite']}")
    print("LACUNAS (ainda sem desenho):")
    for gap in staging.get("gaps", []):
        print(f"  [{gap['prioridade']}] {gap['acao']}: {gap['porQue']}")
    return 0


def main(argv=None):
    parser = argparse.ArgumentParser(
        description="Item 6: formulário -> manifesto BASE | base+áudio+plano -> manifesto FINAL.")
    sub = parser.add_subparsers(dest="cmd", required=True)
    p_base = sub.add_parser("base", help="formulário -> manifesto base (sem cortes)")
    p_base.add_argument("form")
    p_base.add_argument("--out", required=True)
    p_base.add_argument("--registry", default=None,
                        help="registro de histórias (padrão: registry.json ao lado do script)")
    p_base.add_argument("--skip-registry-check", action="store_true",
                        help="não validar contra o registro (só para revalidar histórias já registradas)")
    p_fin = sub.add_parser("finalize", help="base + áudio + plano de cortes -> manifesto final")
    p_fin.add_argument("base")
    p_fin.add_argument("--audio", required=True)
    p_fin.add_argument("--cut-plan", required=True)
    p_fin.add_argument("--out", required=True)
    p_reg = sub.add_parser("register", help="validar o formulário contra o registro e registrar a história")
    p_reg.add_argument("form")
    p_reg.add_argument("--registry", default=None)
    p_stg = sub.add_parser("staging", help="mostrar o vocabulário narração -> encenação")
    p_stg.add_argument("--check", action="store_true",
                       help="conferir se o mapa TS e o JSON têm as mesmas chaves")
    args = parser.parse_args(argv)

    try:
        if args.cmd == "base":
            form = _load(args.form, "formulário")
            validate_form(form)
            if not args.skip_registry_check:
                registry, _rp = _load_registry(args.registry)
                r_errors, r_warnings = check_registry(form, registry)
                for _w in r_warnings:
                    print(f"AVISO registro: {_w}", file=sys.stderr)
                for _e in r_errors:
                    _fail(f"registro: {_e}")
            manifest = build_base(form, _validated=True)
            out = _save(manifest, args.out)
            print(f"OK base: {manifest['episodeId']} | "
                  f"{manifest['stats']['lines']} linhas, "
                  f"{manifest['stats']['words']} palavras, "
                  f"~{manifest['stats']['estimatedDurationSec']}s estimados | -> {out}")
        elif args.cmd == "register":
            form = validate_form(_load(args.form, "formulário"))
            registry, rp = _load_registry(args.registry)
            if any(e.get("episodeId") == form.get("episodeId")
                   for e in registry.get("stories", [])):
                _fail(f"registro: '{form['episodeId']}' já está registrado")
            r_errors, r_warnings = check_registry(form, registry)
            for _w in r_warnings:
                print(f"AVISO registro: {_w}", file=sys.stderr)
            for _e in r_errors:
                _fail(f"registro: {_e}")
            entry = _registry_entry(form)
            registry.setdefault("stories", []).append(entry)
            _save(registry, rp)
            print(f"OK registro: {entry['episodeId']} registrado em {rp} "
                  f"(objeto '{entry['object']}', cenários {entry['scenarios']})")
        elif args.cmd == "staging":
            return _print_staging(_load_staging_map(), check=args.check)
        else:
            manifest = finalize(_load(args.base, "manifesto base"),
                                _load(args.audio, "audio-manifest"),
                                _load(args.cut_plan, "plano de cortes"))
            out = _save(manifest, args.out)
            print(f"OK final: {manifest['episodeId']} | "
                  f"{manifest['stats']['cuts']} cortes, "
                  f"{manifest['stats']['durationSec']}s | -> {out}")
    except FormError as e:
        print(f"ERRO: {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
