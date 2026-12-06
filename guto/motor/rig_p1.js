/* Rig articulado — poses por ângulo de junta.
   Tudo determinístico: RIG.update(ch, t, ...) lê a atuação e aplica.
   Só mexe em pernas, tronco e deslocamento; braços/cabeça seguem no engine. */
(function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);

  // ângulos em graus; dy em px de tela (o rig é desenhado em 600x750)
  const POSES = {
    idle:  { tronco: 0,  qE: 0,   jE: 0,   pE: 0,   qD: 0,   jD: 0,   pD: 0,  dy: 0 },
    andaA: { tronco: 2,  qE: 26,  jE: -4,  pE: 10,  qD: -20, jD: 12,  pD: -8, dy: -5 },
    andaB: { tronco: 2,  qE: 2,   jE: -26, pE: 24,  qD: 10,  jD: -6,  pD: 4,  dy: 0 },
    andaC: { tronco: 2,  qE: -20, jE: 12,  pE: -8,  qD: 26,  jD: -4,  pD: 10, dy: -5 },
    andaD: { tronco: 2,  qE: 10,  jE: -6,  pE: 4,   qD: 2,   jD: -26, pD: 24, dy: 0 },
    senta: { tronco: -4, qE: 82,  jE: -96, pE: 22,  qD: 74,  jD: -88, pD: 20, dy: -50 },
    levanta: { tronco: -2, qE: 26, jE: -46, pE: 20, qD: 22, jD: -40, pD: 18, dy: -18 },
  };

  function pivo(el, fallback) {
    const s = el && el.dataset ? (el.dataset.pivo || "") : "";
    const p = s.trim().split(/\s+/).map(Number);
    return [isFinite(p[0]) ? p[0] : fallback[0], isFinite(p[1]) ? p[1] : fallback[1]];
  }

  function setRot(el, px, py, ang) {
    if (!el) return;
    el.setAttribute("transform", `translate(${px} ${py}) rotate(${ang.toFixed(2)})`);
  }

  function init(ch) {
    const q = (suf) => ch.anim.querySelector('[id$="' + suf + '"]');
    ch.raizSvg = ch.anim.querySelector("svg > g");
    ch.raizBase = ch.raizSvg ? ch.raizSvg.getAttribute("transform") || "" : "";
    ch.pernaE = q("perna-esq"); ch.pernaD = q("perna-dir");
    ch.canelaE = q("canela-esq"); ch.canelaD = q("canela-dir");
    ch.peE = q("pe-esq"); ch.peD = q("pe-dir");
    ch.pernaE0 = pivo(ch.pernaE, [-28, -2]);
    ch.pernaD0 = pivo(ch.pernaD, [30, -6]);
    ch.canelaE0 = pivo(ch.canelaE, [0, 74]);
    ch.canelaD0 = pivo(ch.canelaD, [0, 72]);
    ch.peE0 = pivo(ch.peE, [0, 72]);
    ch.peD0 = pivo(ch.peD, [0, 70]);
    ch.troncoEl = q("tronco");
    ch.tronco0 = pivo(ch.troncoEl, [0, 0]);
    ch.rigOk = !!(ch.pernaE && ch.pernaD && ch.canelaE && ch.canelaD && ch.peE && ch.peD);
    ch.rig = { dy: 0, pose: "idle" };
  }

  function aplicar(ch, P) {
    if (!ch.rigOk) return;
    setRot(ch.pernaE, ch.pernaE0[0], ch.pernaE0[1], P.qE);
    setRot(ch.canelaE, ch.canelaE0[0], ch.canelaE0[1], P.jE);
    setRot(ch.peE, ch.peE0[0], ch.peE0[1], P.pE);
    setRot(ch.pernaD, ch.pernaD0[0], ch.pernaD0[1], P.qD);
    setRot(ch.canelaD, ch.canelaD0[0], ch.canelaD0[1], P.jD);
    setRot(ch.peD, ch.peD0[0], ch.peD0[1], P.pD);
    // [P1] um dono por junta: o lean do corpo (atuarCorpo) dobra o tronco na
    // cintura, somado a rotacao da pose. O angulo total do torso
    // (pose.tronco + lean) e o mesmo de antes; so muda o ponto de dobra
    // (pes -> cintura). Sem leanExtra, comportamento identico ao original.
    if (ch.troncoEl) setRot(ch.troncoEl, ch.tronco0[0], ch.tronco0[1], P.tronco + (ch.leanExtra || 0));
    ch.rig.dy = P.dy || 0;
    if (ch.raizSvg) {
      const m = /translate\(\s*(-?[\d.]+)\s+(-?[\d.]+)\s*\)/.exec(ch.raizBase);
      const bx = m ? parseFloat(m[1]) : 300;
      const by = m ? parseFloat(m[2]) : 760;
      ch.raizSvg.setAttribute("transform",
        `translate(${bx} ${(by + (P.dy || 0)).toFixed(2)}) scale(1) rotate(0)`);
    }
  }

  function misturar(a, b, t) {
    const o = {};
    for (const k of ["tronco", "qE", "jE", "pE", "qD", "jD", "pD", "dy"]) {
      o[k] = lerp(a[k] || 0, b[k] || 0, t);
    }
    return o;
  }

  // ciclo de caminhada: 4 poses em loop, com fase por personagem
  function passo(t, fase) {
    const ciclo = (t * 1.55 + fase) % 1;
    const i = Math.floor(ciclo * 4) % 4;
    const f = ease(clamp((ciclo * 4) % 1, 0, 1));
    const nomes = ["andaA", "andaB", "andaC", "andaD"];
    return misturar(POSES[nomes[i]], POSES[nomes[(i + 1) % 4]], f);
  }

  // atuacao: { poses:[{t,p}], anda:[t0,t1], fase }
  function update(ch, t, lt, c) {
    if (!ch.rigOk) return;
    const A = (c && c.atuacao) || null;
    if (!A) { aplicar(ch, POSES.idle); return; }
    if (A.anda && lt >= A.anda[0] && lt <= A.anda[1]) {
      aplicar(ch, passo(t - A.anda[0], A.fase || 0));
      return;
    }
    const lista = A.poses || [];
    if (!lista.length) { aplicar(ch, POSES.idle); return; }
    if (lt <= lista[0].t) { aplicar(ch, POSES[lista[0].p] || POSES.idle); return; }
    for (let i = 0; i < lista.length - 1; i++) {
      const a = lista[i], b = lista[i + 1];
      if (lt >= a.t && lt <= b.t) {
        const f = ease(clamp((lt - a.t) / Math.max(0.001, b.t - a.t), 0, 1));
        aplicar(ch, misturar(POSES[a.p] || POSES.idle, POSES[b.p] || POSES.idle, f));
        return;
      }
    }
    aplicar(ch, POSES[lista[lista.length - 1].p] || POSES.idle);
  }

  window.RIG = { init, update, POSES };
})();
