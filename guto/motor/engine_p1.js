/* Motor de animação — Guto
   Tudo é função do tempo: nenhum CSS animation, nada de wall-clock.
   window.MOTOR.render(t) desenha o quadro exato. */
(function () {
  const TINTA = "#140F0C";
  const raiz = document.getElementById("raiz");
  const legenda = document.getElementById("legenda");

  let SHOTS = [], TOTAL = 0, cur = null, saindo = [], contador = 0;

  // ---------------------------------------------------------------- helpers
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  function R(x, y, w, h, fill, stroke, sw, rx) {
    if (stroke === undefined) stroke = TINTA;
    if (sw === undefined) sw = 5;
    if (rx === undefined) rx = 0;
    const s = stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : "";
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${s}/>`;
  }
  function L(x1, y1, x2, y2, cor, sw) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${cor || TINTA}" stroke-width="${sw || 5}" stroke-linecap="round"/>`;
  }
  function estrela(cx, cy, re, ri, giro) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (giro === undefined ? -Math.PI / 2 : giro) + (i * Math.PI) / 5;
      const rr = i % 2 === 0 ? re : ri;
      pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
    }
    return "M " + pts.join(" L ") + " Z";
  }
  function chuvaJanela(x, y, w, h, noite) {
    let o = "";
    for (let i = 0; i < 14; i++) {
      const xx = x + 12 + ((i * 53) % (w - 20));
      const yy = y + 14 + ((i * 71) % (h - 40));
      o += L(xx, yy, xx - 6, yy + 34, noite ? "#8FA9B8" : "#7E9AA8", 3);
    }
    return o;
  }
  function janela(x, y, w, h, noite, chuva) {
    let o = R(x, y, w, h, noite ? "#2B2450" : "#B8CFD1", TINTA, 8, 6);
    if (noite) {
      o += `<circle cx="${x + w * 0.74}" cy="${y + h * 0.22}" r="${Math.min(w, h) * 0.10}" fill="#F4EFE6"/>`;
      o += `<circle cx="${x + w * 0.77}" cy="${y + h * 0.20}" r="${Math.min(w, h) * 0.085}" fill="#2B2450"/>`;
    }
    if (chuva) o += chuvaJanela(x, y, w, h, noite);
    o += L(x + w / 2, y, x + w / 2, y + h, TINTA, 7);
    o += L(x, y + h / 2, x + w, y + h / 2, TINTA, 7);
    // cortina
    o += `<path d="M ${x - 34} ${y - 16} L ${x + 6} ${y - 16} L ${x + 6} ${y + h + 26} L ${x - 34} ${y + h + 10} Z" class="cortina" fill="#C96474" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/>`;
    return o;
  }

  // retângulos das janelas: a chuva só pode cair do lado de fora
  const JANELAS = {
    sala: [90, 290, 380, 520],
    quarto: [620, 240, 360, 470],
    cozinha: [700, 280, 320, 380],
  };

  function luzinhas(y, noite) {
    let o = "";
    const bulbs = [];
    for (let x = 10; x <= 1070; x += 84) {
      const sag = Math.sin((x / 1080) * Math.PI) * 52;
      bulbs.push([x, y + sag]);
    }
    let d = `M ${bulbs[0][0]} ${bulbs[0][1]}`;
    for (const b of bulbs) d += ` L ${b[0]} ${b[1]}`;
    o += `<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="4"/>`;
    for (const [x, yy] of bulbs) {
      if (noite) o += `<circle cx="${x}" cy="${yy + 20}" r="38" fill="#F4C95D" opacity=".16"/>`;
      o += `<rect x="${x - 6}" y="${yy + 2}" width="12" height="13" rx="4" fill="${TINTA}"/>`;
      o += `<circle cx="${x}" cy="${yy + 22}" r="${noite ? 14 : 12}" fill="${noite ? "#FFE08A" : "#F4C95D"}" stroke="${TINTA}" stroke-width="4"/>`;
    }
    return o;
  }

  function panelas(y) {
    let o = "";
    for (const [x, w, h, cor] of [[470, 110, 80, "#8E3D4B"], [610, 130, 96, "#2A7B88"], [770, 96, 70, "#D97742"]]) {
      o += L(x, y, x, y + 46, TINTA, 5);
      o += `<path d="M ${x - w / 2} ${y + 46} L ${x + w / 2} ${y + 46} L ${x + w * 0.4} ${y + 46 + h} L ${x - w * 0.4} ${y + 46 + h} Z" fill="${cor}" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/>`;
      o += L(x - w / 2 - 26, y + 58, x - w / 2 + 4, y + 58, TINTA, 7);
      o += L(x + w / 2 - 4, y + 58, x + w / 2 + 26, y + 58, TINTA, 7);
    }
    return o;
  }

  // ---------------------------------------------------------------- cenários
  const CENA = {
    sala(p) {
      const noite = p.hora === "noite";
      const parede = noite ? "#3A3560" : p.hora === "tarde" ? "#E8D3B4" : "#EFE3D2";
      let o = `<rect width="1080" height="1920" fill="${parede}"/>`;
      o += luzinhas(150, noite);
      o += R(-10, 1230, 1100, 700, noite ? "#4A3F5E" : "#D9B98F", "", 0, 0);
      o += R(-10, 1190, 1100, 46, noite ? "#2E2745" : "#C9A87C", TINTA, 4, 0);
      o += janela(90, 290, 380, 520, noite, p.chuva);
      // quadros e relógio
      o += R(690, 300, 150, 190, "#F4EFE6", TINTA, 6, 4);
      o += R(706, 316, 118, 92, "#D9B98F", "", 0, 2);
      o += `<circle cx="765" cy="404" r="24" fill="#D97742"/>`;
      o += R(870, 300, 120, 150, "#F4EFE6", TINTA, 6, 4);
      o += R(884, 314, 92, 82, "#B8CFD1", "", 0, 2);
      o += `<circle cx="800" cy="590" r="54" fill="#FFFDF8" stroke="${TINTA}" stroke-width="6"/>`;
      o += `<line class="relogio-h" x1="800" y1="590" x2="800" y2="556" stroke="${TINTA}" stroke-width="5" stroke-linecap="round"/>`;
      o += `<line class="relogio-m" x1="800" y1="590" x2="826" y2="602" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"/>`;
      // sofá
      o += R(110, 1000, 570, 240, "#8E3D4B", TINTA, 6, 28);
      o += R(140, 1052, 240, 156, "#C96474", TINTA, 5, 20);
      o += R(410, 1052, 240, 156, "#C96474", TINTA, 5, 20);
      o += R(90, 1120, 60, 130, "#8E3D4B", TINTA, 6, 14);
      o += R(640, 1120, 60, 130, "#8E3D4B", TINTA, 6, 14);
      // planta
      o += R(930, 1090, 90, 130, "#D97742", TINTA, 6, 8);
      o += `<path d="M 975 1090 Q 930 990 950 930 Q 990 990 975 1090 Z" fill="#4E8B63" stroke="${TINTA}" stroke-width="5"/>`;
      o += `<path d="M 975 1090 Q 1020 1000 1000 940 Q 960 1000 975 1090 Z" fill="#5DA071" stroke="${TINTA}" stroke-width="5"/>`;
      // tapete (rente ao chão: não pode cruzar o tronco)
      o += `<ellipse cx="420" cy="1840" rx="330" ry="58" fill="${noite ? "#3B3357" : "#C9A87C"}" opacity=".55"/>`;
      if (noite) {
        o += `<circle class="lamp-glow" cx="880" cy="900" r="150" fill="#F4C95D" opacity=".10"/>`;
        o += R(850, 800, 60, 110, "#F4C95D", TINTA, 5, 10);
        o += L(880, 910, 880, 1080, TINTA, 8);
        o += R(820, 1080, 120, 18, "#C9A87C", TINTA, 4, 8);
      }
      return o;
    },

    quarto(p) {
      let o = `<rect width="1080" height="1920" fill="#3A3560"/>`;
      o += luzinhas(140, true);
      o += R(-10, 1230, 1100, 700, "#2E2745", "", 0, 0);
      o += R(-10, 1190, 1100, 46, "#241F3A", TINTA, 4, 0);
      o += janela(620, 240, 360, 470, true, p.chuva);
      // cama
      o += R(60, 1120, 540, 120, "#8A6A4F", TINTA, 6, 14);
      o += R(40, 1000, 90, 320, "#8A6A4F", TINTA, 6, 14);
      o += R(80, 1180, 540, 330, "#B8CFD1", TINTA, 6, 22);
      o += R(100, 1200, 230, 120, "#FFFDF8", TINTA, 5, 26);
      o += R(310, 1210, 280, 110, "#D97742", TINTA, 5, 18);
      o += R(600, 1080, 150, 250, "#8A6A4F", TINTA, 6, 10);
      o += `<circle class="lamp-glow" cx="675" cy="1010" r="120" fill="#F4C95D" opacity=".10"/>`;
      o += R(630, 1010, 90, 80, "#F4C95D", TINTA, 5, 10);
      // pôster + brinquedos
      o += R(120, 300, 150, 190, "#F4EFE6", TINTA, 6, 4);
      o += `<path d="${estrela(195, 395, 46, 20)}" fill="#F4C95D" stroke="${TINTA}" stroke-width="5"/>`;
      o += `<circle cx="470" cy="1500" r="34" fill="#D97742" stroke="${TINTA}" stroke-width="5"/>`;
      o += `<path d="M 440 1500 Q 470 1470 500 1500" fill="none" stroke="${TINTA}" stroke-width="4"/>`;
      o += `<ellipse cx="430" cy="1850" rx="170" ry="38" fill="#3B3357" opacity=".55"/>`;
      if (p.irma) {
        // irmã dormindo: deitada de lado, de costas, sob o cobertor
        o += `<g class="irma-dorme">`;
        // cobertor: volume sobre o corpo, do ombro aos pés
        o += `<path d="M 120 1246 Q 300 1206 520 1252 L 560 1470 Q 330 1512 100 1478 Z" fill="#7C8FA6" stroke="${TINTA}" stroke-width="6" stroke-linejoin="round"/>`;
        o += `<path d="M 140 1306 Q 320 1276 540 1316" fill="none" stroke="${TINTA}" stroke-width="3" opacity=".35"/>`;
        o += `<path d="M 120 1400 Q 330 1436 552 1402" fill="none" stroke="${TINTA}" stroke-width="3" opacity=".30"/>`;
        // cabeça de costas sobre o travesseiro (só cabelo + orelha + bochecha)
        o += `<ellipse cx="188" cy="1246" rx="86" ry="72" fill="#1E1512" stroke="${TINTA}" stroke-width="6"/>`;
        o += `<path d="M 120 1230 Q 96 1290 128 1336 Q 158 1300 152 1250 Z" fill="#2A1D18" stroke="${TINTA}" stroke-width="4"/>`;
        o += `<ellipse cx="252" cy="1268" rx="26" ry="30" fill="#BD8B69" stroke="${TINTA}" stroke-width="5"/>`;
        o += `<path d="M 214 1310 Q 246 1336 280 1320" fill="none" stroke="${TINTA}" stroke-width="4" opacity=".5"/>`;
        o += `</g>`;
      }
      return o;
    },

    cozinha(p) {
      let o = `<rect width="1080" height="1920" fill="#EFE3D2"/>`;
      o += panelas(170);
      o += R(-10, 1230, 1100, 700, "#D9B98F", "", 0, 0);
      o += R(-10, 1190, 1100, 46, "#C9A87C", TINTA, 4, 0);
      o += janela(700, 280, 320, 380, false, false);
      o += R(60, 300, 420, 150, "#2A7B88", TINTA, 6, 8);
      o += R(70, 320, 190, 110, "#226874", TINTA, 4, 6);
      o += R(280, 320, 190, 110, "#226874", TINTA, 4, 6);
      o += `<circle cx="165" cy="375" r="7" fill="${TINTA}"/><circle cx="375" cy="375" r="7" fill="${TINTA}"/>`;
      o += R(40, 980, 640, 60, "#C9A87C", TINTA, 6, 8);
      o += R(60, 1040, 600, 190, "#8A6A4F", TINTA, 6, 6);
      // prateleira
      o += R(700, 760, 300, 16, "#C9A87C", TINTA, 4, 4);
      o += R(730, 700, 60, 60, "#C96474", TINTA, 4, 8);
      o += R(820, 690, 70, 70, "#F4C95D", TINTA, 4, 8);
      if (p.fumaca) {
        o += R(430, 880, 190, 100, "#3A2A26", TINTA, 6, 14);
        o += R(430, 880, 190, 24, "#241A17", TINTA, 5, 10);
        o += `<g class="fumaca" opacity=".55" fill="#6B6259"><circle cx="450" cy="800" r="26"/><circle cx="500" cy="740" r="34"/><circle cx="560" cy="780" r="28"/><circle cx="600" cy="700" r="20"/></g>`;
      } else {
        o += R(430, 870, 190, 110, "#F4EFE6", TINTA, 6, 14);
        o += R(430, 870, 190, 30, "#D97A6C", TINTA, 5, 10);
        o += L(470, 870, 470, 820, "#F4C95D", 8) + L(520, 870, 520, 820, "#F4C95D", 8) + L(570, 870, 570, 820, "#F4C95D", 8);
        o += `<circle cx="470" cy="812" r="12" fill="#D97742"/><circle cx="520" cy="812" r="12" fill="#D97742"/><circle cx="570" cy="812" r="12" fill="#D97742"/>`;
      }
      return o;
    },

    // quarto com a cama no MESMO plano de chão do personagem (base ~1800),
    // para que sentar na beira da cama leia espacialmente.
    quarto2(p) {
      let o = `<rect width="1080" height="1920" fill="#3A3560"/>`;
      o += luzinhas(140, true);
      o += R(-10, 1500, 1100, 440, "#2E2745", "", 0, 0);
      o += R(-10, 1470, 1100, 34, "#241F3A", TINTA, 4, 0);
      o += janela(620, 240, 360, 470, true, p.chuva);
      // cama de frente, base no chão (1850), colchão no quadril (~1500)
      o += R(40, 1200, 130, 620, "#8A6A4F", TINTA, 6, 14);           // cabeceira
      o += R(70, 1620, 560, 220, "#8A6A4F", TINTA, 6, 16);           // estrado
      o += R(70, 1640, 560, 90, "#6F5138", "", 0, 10);
      o += R(80, 1490, 560, 150, "#B8CFD1", TINTA, 6, 22);           // colchão
      o += R(100, 1450, 220, 96, "#FFFDF8", TINTA, 5, 30);           // travesseiro
      // irmã dormindo, de costas, sob o cobertor
      o += `<g class="irma-dorme">`;
      o += `<path d="M 120 1504 Q 320 1472 620 1510 L 630 1660 Q 340 1688 110 1656 Z" fill="#7C8FA6" stroke="${TINTA}" stroke-width="6" stroke-linejoin="round"/>`;
      o += `<path d="M 150 1560 Q 360 1536 620 1568" fill="none" stroke="${TINTA}" stroke-width="3" opacity=".32"/>`;
      o += `<ellipse cx="212" cy="1470" rx="82" ry="66" fill="#1E1512" stroke="${TINTA}" stroke-width="6"/>`;
      o += `<path d="M 148 1450 Q 124 1506 156 1544 Q 186 1508 180 1462 Z" fill="#2A1D18" stroke="${TINTA}" stroke-width="4"/>`;
      o += `<ellipse cx="272" cy="1498" rx="24" ry="26" fill="#BD8B69" stroke="${TINTA}" stroke-width="5"/>`;
      o += `</g>`;
      // criado-mudo + lampião (à direita, fora do caminho do Guto)
      o += R(800, 1380, 130, 320, "#8A6A4F", TINTA, 6, 10);
      o += `<circle class="lamp-glow" cx="865" cy="1310" r="140" fill="#F4C95D" opacity=".12"/>`;
      o += R(830, 1300, 72, 84, "#F4C95D", TINTA, 5, 10);
      o += L(865, 1384, 865, 1380, TINTA, 8);
      // pôster estrela + tapete
      o += R(120, 300, 150, 190, "#F4EFE6", TINTA, 6, 4);
      o += `<path d="${estrela(195, 395, 46, 20)}" fill="#F4C95D" stroke="${TINTA}" stroke-width="5"/>`;
      o += `<ellipse cx="470" cy="1880" rx="330" ry="46" fill="#3B3357" opacity=".5"/>`;
      return o;
    },

    rua(p) {      let o = `<rect width="1080" height="1920" fill="#2B2450"/>`;
      o += `<circle cx="860" cy="300" r="90" fill="#F4EFE6"/>`;
      o += `<circle cx="890" cy="275" r="80" fill="#2B2450"/>`;
      const casas = [[0, 300, 620], [300, 320, 520], [620, 300, 700], [920, 200, 560]];
      casas.forEach(([x, w, h], i) => {
        o += R(x, 1300 - h, w, h, "#1F1B33", TINTA, 6, 0);
        o += `<path d="M ${x} ${1300 - h} L ${x + w / 2} ${1300 - h - 90} L ${x + w} ${1300 - h} Z" fill="#1F1B33" stroke="${TINTA}" stroke-width="6" stroke-linejoin="round"/>`;
        for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
          const lig = (i + j + k) % 3 !== 0;
          o += R(x + 45 + j * 110, 1300 - h + 70 + k * 130, 60, 70, lig ? "#F4C95D" : "#3A3560", TINTA, 4, 0);
        }
      });
      o += R(-10, 1300, 1100, 620, "#241F3A", "", 0, 0);
      o += R(-10, 1290, 1100, 30, "#3A3560", TINTA, 4, 0);
      o += `<g fill="#3A3560" stroke="#0B0814" stroke-width="5" stroke-linejoin="round">
        <circle cx="380" cy="1110" r="42"/><rect x="340" y="1152" width="80" height="128" rx="18"/>
        <circle cx="520" cy="1080" r="38"/><rect x="484" y="1118" width="72" height="120" rx="16"/>
        <circle cx="650" cy="1120" r="40"/><rect x="612" y="1160" width="76" height="120" rx="17"/></g>`;
      o += `<circle cx="720" cy="1250" r="24" fill="#F4EFE6" stroke="#0B0814" stroke-width="5"/>`;
      o += L(160, 780, 160, 1300, TINTA, 10);
      o += `<circle cx="160" cy="760" r="40" fill="#F4C95D" stroke="${TINTA}" stroke-width="6"/>`;
      o += `<circle class="lamp-glow" cx="160" cy="760" r="150" fill="#F4C95D" opacity=".10"/>`;
      return o;
    },

    corredor() {
      let o = `<rect width="1080" height="1920" fill="#241F33"/>`;
      o += R(-10, 1400, 1100, 520, "#1A1628", "", 0, 0);
      o += R(330, 420, 420, 1000, "#3A2A2A", TINTA, 8, 6);
      o += R(360, 450, 360, 940, "#2A1E1E", TINTA, 4, 4);
      o += R(330, 1390, 420, 30, "#F4C95D", "", 0, 0);
      o += `<circle cx="720" cy="620" r="16" fill="#F4C95D"/>`;
      o += `<circle class="lamp-glow" cx="720" cy="620" r="95" fill="#F4C95D" opacity=".14"/>`;
      o += `<path d="M 330 1420 L 750 1420 L 900 1920 L 180 1920 Z" fill="#F4C95D" opacity=".07"/>`;
      return o;
    },

    estrela(p) {
      const cores = { acesa: "#F4C95D", forte: "#FFE08A", apagada: "#9A948C", piscando: "#C9BE78" };
      const cor = cores[p.estado] || "#F4C95D";
      const glow = { acesa: .55, forte: .85, apagada: .10, piscando: .28 }[p.estado] || .55;
      let o = `<defs><radialGradient id="glowstar" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${cor}" stop-opacity="${glow}"/>
        <stop offset="55%" stop-color="${cor}" stop-opacity="${(glow * 0.45).toFixed(2)}"/>
        <stop offset="100%" stop-color="${cor}" stop-opacity="0"/></radialGradient></defs>`;
      o += `<rect width="1080" height="1920" fill="#2A7B88"/>`;
      o += R(-10, 470, 1100, 150, "#F4EFE6", "", 0, 0);
      o += R(-10, 1290, 1100, 150, "#F4EFE6", "", 0, 0);
      o += R(-10, 900, 1100, 46, "#226874", "", 0, 0);
      let raios = "";
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        const r1 = 330, r2 = i % 2 ? 470 : 560;
        raios += L(540 + Math.cos(a) * r1, 900 + Math.sin(a) * r1,
                   540 + Math.cos(a) * r2, 900 + Math.sin(a) * r2, cor, 10);
      }
      o += `<g class="raios" style="opacity:.2">${raios}</g>`;
      o += `<ellipse class="star-glow" cx="540" cy="900" rx="640" ry="640" fill="url(#glowstar)"/>`;
      o += `<path class="star-big" d="${estrela(540, 900, 300, 126)}" fill="${cor}" stroke="${TINTA}" stroke-width="16" stroke-linejoin="round"/>`;
      o += `<path d="${estrela(540, 872, 138, 57)}" fill="#FFFDF8" opacity=".20"/>`;
      for (const [x, y, rr] of [[250, 520, 16], [830, 470, 12], [880, 1240, 18], [210, 1290, 11]]) {
        o += `<path d="${estrela(x, y, rr * 2.2, rr * 0.9)}" fill="${cor}" opacity=".85"/>`;
      }
      return o;
    },
  };

  function cenaSVG(c) {
    const fn = CENA[c.tipo];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice">${fn(c)}</svg>`;
  }

  // ---------------------------------------------------------------- personagem
  function personagemSVG(nome, p) {
    let s = window.PERSONAGENS[nome];
    const limpa = (g) => g.replace(/[^A-Za-z0-9_-]/g, "-");
    const ids = {};
    s = s.replace(/\bid="([^"]+)"/g, (m, g) => {
      const novo = limpa(g);
      ids[g] = novo;
      return `id="${p}${novo}"`;
    });
    s = s.replace(/url\(#([^)]+)\)/g, (m, g) => `url(#${p}${ids[g] || limpa(g)})`);
    s = s.replace(/href="#([^"]+)"/g, (m, g) => `href="#${p}${ids[g] || limpa(g)}"`);
    return s;
  }

  function montarChar(c, p, container) {
    const el = document.createElement("div");
    el.className = "char";
    el.style.left = c.x - c.tam / 2 + "px";
    el.style.top = c.base - c.tam + "px";
    el.style.width = c.tam + "px";
    el.style.height = c.tam + "px";
    if (c.flip) el.style.transform = "scaleX(-1)";
    const anim = document.createElement("div");
    anim.className = "anim";
    anim.style.cssText = "width:100%;height:100%;transform-origin:50% 100%;line-height:0";
    anim.innerHTML = personagemSVG(c.rig || c.nome, p);
    el.appendChild(anim);

    const sombra = document.createElement("div");
    sombra.className = "sombra";
    sombra.style.left = c.x + "px";
    sombra.style.top = c.base - 4 + "px";
    sombra.style.width = c.tam * 0.62 + "px";
    sombra.style.height = c.tam * 0.09 + "px";
    container.appendChild(sombra);
    container.appendChild(el);

    const q = (suf) => anim.querySelector("#" + p + suf);
    const star = q("estrela");
    if (star) {
      const cores = { acesa: "#F4C95D", forte: "#FFE08A", apagada: "#9A948C", piscando: "#C9BE78" };
      const paths = star.querySelectorAll("path");
      paths.forEach((n) => n.setAttribute("fill", cores[c.star] || "#F4C95D"));
      // o halo externo da estrela apagada não pode continuar brilhando
      if (paths[0]) paths[0].setAttribute("opacity", c.star === "apagada" ? "0" : "0.18");
    }
    return (() => {
      const obj = {
        c, el, anim, star, sombra,
        root: q("guto"), corpo: q("corpo"),
        bracoE: q("braco-esq"), bracoD: q("braco-dir"), pescoco: q("pescoco"),
        pernaE: q("perna-esq"), pernaD: q("perna-dir"),
        peE: q("pe-esq"), peD: q("pe-dir"),
        head: q("cabeca"), mouth: q("boca-forma"),
        bocaI: q("boca-interior"), lingua: q("lingua"),
        olhoE: q("olho-esq"), olhoD: q("olho-dir"),
        sobE: q("sobrancelha-esq"), sobD: q("sobrancelha-dir"),
        fase: (c.x * 0.013 + c.base * 0.007) % 6.283,
      };
      if (window.RIG) window.RIG.init(obj);
      return obj;
    })();
  }

  // boca: sorriso | reto | triste. A forma troca de verdade, não só abre/fecha.
  const EXPR = {
    feliz:   { sob: 3, sobY: -2, olhoY: -1, boca: 1.00, olho: 0.74, cabeca: 0.5,  bocaTipo: "sorriso" },
    carinho: { sob: 0, sobY: 0,  olhoY: 0,  boca: 0.85, olho: 0.92, cabeca: 2.2,  bocaTipo: "sorriso" },
    tensao:  { sob: 5, sobY: -6, olhoY: -2, boca: 0.90, olho: 1.06, cabeca: -1.2, bocaTipo: "reto" },
    culpa:   { sob: -6, sobY: 7, olhoY: 4,  boca: 0.70, olho: 0.55, cabeca: -5,   bocaTipo: "triste" },
    serio:   { sob: 0, sobY: 1,  olhoY: 0,  boca: 0.75, olho: 1.00, cabeca: 0,    bocaTipo: "reto" },
    emocao:  { sob: 4, sobY: 5,  olhoY: 3,  boca: 0.65, olho: 0.62, cabeca: 2.5,  bocaTipo: "triste" },
  };
  const BOCAS = {
    sorriso: "M -34 -6 Q 0 36 34 -6 Z",
    reto: "M -31 8 Q 0 17 31 8 Q 0 27 -31 8 Z",
    triste: "M -32 18 Q 0 -16 32 18 Q 0 5 -32 18 Z",
  };

  // ---------------------------------------------------------------- atuação
  // Cada plano pode pedir uma ação. O gesto é uma curva dentro do plano
  // (entra, segura, sai) para ter tempo de leitura mesmo em planos de 1 s.
  function acaoAt(nome, u, t, fase) {
    const o = { armE: 0, armD: 0, lean: 0, lift: 0, headY: 0, headRot: 0,
                olhoY: 0, olhoX: 0, deslX: 0, squash: 0 };
    if (!nome) return o;
    const sobe = (a, b) => easeOut(clamp((u - a) / (b - a), 0, 1));
    const desce = (a, b) => ease(clamp((u - a) / (b - a), 0, 1));
    const segura = (a, b, c, d) => sobe(a, b) * (1 - desce(c, d));
    // sinal: rotação no espaço local do braço, em torno do ombro (origem do
    // grupo). Braço esquerdo abre com ângulo positivo; o direito, negativo.
    if (nome === "aperta") {
      const p = segura(0.06, 0.30, 0.72, 0.96);
      o.armD = 70 * p; o.armE = -16 * p; o.headY = 9 * p; o.olhoY = 4 * p;
      o.lean = 2.4 * p; o.squash = -0.02 * p;
    } else if (nome === "olha-peito") {
      const p = segura(0, 0.28, 0.66, 0.92);
      o.headY = 14 * p; o.olhoY = 6 * p; o.headRot = -3.5 * p;
      o.lean = 1.8 * p; o.armD = 12 * p; o.armE = -10 * p;
    } else if (nome === "recua") {
      const p = segura(0, 0.16, 0.62, 1);
      o.lean = -7 * p; o.lift = -10 * p; o.armE = 26 * p; o.armD = -26 * p;
      o.headRot = -4 * p; o.deslX = -12 * p;
    } else if (nome === "enverga") {
      const p = easeOut(clamp(u / 0.45, 0, 1));
      o.lean = 3.5 * p; o.headY = 11 * p; o.headRot = 2.5 * p;
      o.armE = -14 * p; o.armD = 14 * p; o.squash = -0.04 * p;
      o.olhoY = 2 * p;
    } else if (nome === "abre") {
      const p = segura(0.05, 0.34, 0.78, 1);
      o.armE = 64 * p; o.armD = -64 * p; o.lift = -6 * p; o.headRot = 2 * p;
      o.squash = 0.02 * p;
    } else if (nome === "aponta") {
      const p = segura(0.08, 0.32, 0.75, 1);
      o.armD = -70 * p; o.armE = 5 * p; o.lean = 2.2 * p;
      o.headRot = -2 * p; o.deslX = 8 * p;
    } else if (nome === "assusta") {
      const p = segura(0, 0.14, 0.5, 1);
      o.lift = -18 * p; o.armE = 70 * p; o.armD = -70 * p;
      o.headRot = 5 * p; o.olhoY = -3 * p; o.squash = 0.025 * p;
    } else if (nome === "trem") {
      const q = 1 - ease(clamp(u / 0.9, 0, 1));
      o.lean = Math.sin(u * 58) * 1.8 * q;
      o.deslX = Math.sin(u * 73) * 4.5 * q;
      o.headRot = Math.sin(u * 61) * 2.0 * q;
    } else if (nome === "fala") {
      o.armD = -10 + 8 * Math.sin(t * 6.6 + fase);
      o.armE = 10 - 8 * Math.sin(t * 6.6 + fase + 1.3);
      o.lean = 1.2 * Math.sin(t * 3.3 + fase);
    }
    return o;
  }

  function posTraj(tr, lt) {
    if (!tr || !tr.length) return 0;
    if (lt <= tr[0].t) return tr[0].x;
    if (lt >= tr[tr.length - 1].t) return tr[tr.length - 1].x;
    for (let i = 0; i < tr.length - 1; i++) {
      const a = tr[i], b = tr[i + 1];
      if (lt >= a.t && lt <= b.t) {
        const f = ease(clamp((lt - a.t) / Math.max(0.001, b.t - a.t), 0, 1));
        return lerp(a.x, b.x, f);
      }
    }
    return tr[tr.length - 1].x;
  }

  // Vida de corpo inteiro: peso, passos, coluna, ombros e cabeça.
  // Tudo determinístico — o mesmo t sempre desenha o mesmo quadro.
  function atuarCorpo(ch, t, lt, s, falando, A) {
    const c = ch.c, f = ch.fase;
    const V = {
      hipX: 0, hipY: 0, lean: 0, legE: 0, legD: 0, footE: 0, footD: 0,
      headTilt: 0, headNod: 0, armE: 0, armD: 0, andando: false,
    };

    // ---- deslocamento / caminhada
    let dist = 0;
    let andando = false;
    let sinalPasso = 1;
    if (c.traj && c.traj.length > 1) {
      const x0 = posTraj(c.traj, lt - 0.12);
      const x1 = posTraj(c.traj, lt);
      const vel = (x1 - x0) / 0.12;
      andando = Math.abs(vel) > 9;
      sinalPasso = vel >= 0 ? 1 : -1;
      dist = x1 / 86;
      ch.el.style.left = x1 - c.tam / 2 + "px";
      if (ch.sombra) ch.sombra.style.left = x1 + "px";
    }
    V.andando = andando;

    // ---- peso parado: troca de apoio lenta (~11 s) e respiração (~3,3 s)
    const peso = Math.sin(t * 0.56 + f);
    const peso2 = Math.sin(t * 0.56 + f - 0.55);
    const resp = Math.sin(t * 1.9 + f);
    const L = Math.max(120, 0.20 * c.tam);   // comprimento da perna em px de tela

    if (andando) {
      const ph = dist * Math.PI * sinalPasso;
      const passo = Math.sin(ph);
      V.legE = passo * 26;
      V.legD = -passo * 26;
      V.footE = -V.legE * 0.55 + Math.max(0, passo) * 7;
      V.footD = -V.legD * 0.55 + Math.max(0, -passo) * 7;
      V.hipY = -Math.abs(Math.cos(ph)) * 3.4;
      V.hipX = Math.sin(ph * 0.5) * 1.2;
      V.armE = -passo * 20;
      V.armD = passo * 20;
      V.lean = 1.6;
      V.headNod = Math.abs(Math.cos(ph)) * 1.2;
    } else {
      // o quadril desliza e as pernas compensam para o pé ficar plantado
      V.hipX = peso * 3.4;
      const comp = Math.asin(clamp(V.hipX / L, -0.42, 0.42)) * 180 / Math.PI;
      V.legE = comp;
      V.legD = comp;
      V.footE = -comp;
      V.footD = -comp;
      // perna de apoio fica reta; a outra solta o calcanhar
      const alivioE = Math.max(0, -peso);
      const alivioD = Math.max(0, peso);
      V.footE += alivioE * 4.5;
      V.footD += alivioD * 4.5;
      V.hipY = resp * 0.7 + Math.abs(peso) * 0.5;
      V.armE += -peso * 2.4;
      V.armD += -peso * 2.4;
      V.headTilt = -peso2 * 0.7;
      V.lean = peso2 * 0.55;
    }

    // ---- fala: corpo entra junto, não só a boca
    if (falando) {
      V.lean += 0.55 + 0.35 * Math.sin(t * 3.1 + f);
      V.headNod += Math.sin(t * 6.4 + f) * 1.1;
      V.armE += 1.6 * Math.sin(t * 6.6 + f);
      V.armD -= 1.6 * Math.sin(t * 6.6 + f + 1.1);
      V.hipY += Math.abs(Math.sin(t * 3.2 + f)) * 0.9;
    }

    // ---- micro-olhares: a cabeça não fica congelada
    const sac = Math.sin(t * 0.37 + f) * 1.6 + Math.sin(t * 0.91 + f * 1.7) * 0.7;
    V.headTilt += sac * 0.5;
    V.headNod += Math.sin(t * 0.63 + f) * 0.45;

    V.lean += A.lean;
    V.hipX += A.deslX * 0.25;
    V.hipY += A.lift;
    return V;
  }

  function atualizarChar(ch, t, s, falando, lt) {
    const e = EXPR[ch.c.expr] || EXPR[s.emocao] || EXPR.serio;
    const u = s && s.dur ? clamp(lt / s.dur, 0, 1) : 0;
    const acaoNome = (s && s.acao) || (falando ? "fala" : null);
    const A = acaoAt(acaoNome, u, t, ch.fase);
    // [P1] RIG.update movido para depois de atuarCorpo: o lean do corpo (V.lean)
    // precisa existir antes, para dobrar o tronco na cintura em vez de inclinar
    // o container inteiro. RIG.update nao le A nem V; a reordenacao nao muda
    // nenhum outro calculo.
    // direção de olhar: olhos lideram, cabeça acompanha
    if (ch.c.olhar === "esq") { A.olhoX -= 10; A.headRot -= 7; A.headY += 3; }
    else if (ch.c.olhar === "dir") { A.olhoX += 10; A.headRot += 7; A.headY += 3; }
    else if (ch.c.olhar === "baixo") { A.olhoY += 6; A.headY += 5; }
    else if (ch.c.olhar === "cima") { A.olhoY -= 6; A.headRot -= 1.5; }
    // vida de corpo inteiro: peso, passos, coluna, ombros, cabeça
    const V = atuarCorpo(ch, t, lt, s, falando, A);
    // [P1] um dono por junta: com rig articulado, o lean do corpo vai para o
    // tronco (RIG.update, via ch.leanExtra) e o container fica so com o
    // translate (respiracao, balanco, bounce). Sem rig, o rotate do container
    // continua como antes — comportamento original preservado.
    ch.leanExtra = ch.rigOk ? V.lean : 0;
    if (window.RIG) window.RIG.update(ch, t, lt, ch.c);
    const br = Math.sin(t * 1.85 + ch.fase);
    const falaBounce = falando ? Math.abs(Math.sin(t * 6.4 + ch.fase)) * -2.2 : 0;
    const falaSquash = falando ? Math.sin(t * 6.4 + ch.fase) * 0.010 : 0;
    ch.anim.style.transform =
      `translate(${V.hipX.toFixed(2)}px, ${(V.hipY + br * 2.0 + falaBounce).toFixed(2)}px) ` +
      (ch.rigOk ? `` : `rotate(${V.lean.toFixed(3)}deg)`);

    // pernas e pés: quando o rig articulado está ativo, ele é o dono das
    // juntas (quadril/joelho/tornozelo). O bloco legado só vale para rigs
    // simples, senão sobrescreve a pose de sentar/andar.
    if (!ch.rigOk && ch.pernaE && ch.pernaD) {
      const rx = (a) => clamp(a, -38, 38).toFixed(2);
      ch.pernaE.setAttribute("transform", `translate(-28 0) rotate(${rx(V.legE)})`);
      ch.pernaD.setAttribute("transform", `translate(28 0) scale(-1 1) rotate(${rx(V.legD)})`);
      if (ch.peE) ch.peE.setAttribute("transform", `translate(0 152) rotate(${rx(V.footE)})`);
      if (ch.peD) ch.peD.setAttribute("transform", `translate(0 152) rotate(${rx(V.footD)})`);
    }

    if (ch.corpo) {
      ch.corpo.style.transformBox = "fill-box";
      ch.corpo.style.transformOrigin = "50% 100%";
      ch.corpo.style.scale = `${(1 - falaSquash * 0.5).toFixed(4)} ${(1 + 0.008 * br + A.squash + falaSquash).toFixed(4)}`;
    }
    if (ch.bracoE && ch.bracoD) {
      const micro = falando ? 2.0 * Math.sin(t * 6.2 + ch.fase) : 1.0 * Math.sin(t * 1.1 + ch.fase);
      // rotação em torno do ombro via atributo transform: o CSS rotate girava
      // em torno da caixa e jogava os braços para dentro do corpo.
      for (const [braco, tx0, ty0, sinal, add] of [
        [ch.bracoE, -88, -172, 1, A.armE + V.armE],
        [ch.bracoD, 88, -174, -1, A.armD + V.armD],
      ]) {
        const ombro = (braco.dataset.ombro || `${tx0} ${ty0}`).trim().split(/\s+/).map(Number);
        const tx = isFinite(ombro[0]) ? ombro[0] : tx0;
        const ty = isFinite(ombro[1]) ? ombro[1] : ty0;
        const ang = sinal * 2.2 + micro * sinal + add;
        braco.setAttribute("transform",
          `translate(${tx} ${ty}) rotate(${ang.toFixed(2)})`);
      }
    }

    if (!ch.head) return;

    const pisca = ((t + ch.fase * 2) % 3.7) < 0.13;
    let fala;
    if (falando && window.FALA && s && s.falaKey) {
      // envelope RMS real do áudio: boca acompanha a fala, fecha no silêncio
      const fr = Math.round(t * 30);
      const env = window.FALA[clamp(fr, 0, window.FALA.length - 1)] || 0;
      fala = 0.10 + env;
    } else {
      fala = falando ? 0.35 + 0.65 * Math.abs(Math.sin(t * 9.4 + ch.fase) * 0.65 + Math.sin(t * 15.1 + ch.fase * 2) * 0.35) : 0.18;
    }
    const abre = clamp(fala * e.boca, 0.12, 1.15);

    const tipoBoca = e.bocaTipo || "sorriso";
    if (ch.bocaI) {
      const d = BOCAS[tipoBoca] || BOCAS.sorriso;
      if (ch.bocaI.getAttribute("d") !== d) ch.bocaI.setAttribute("d", d);
    }
    if (ch.lingua) ch.lingua.style.display = tipoBoca === "sorriso" ? "" : "none";
    if (ch.mouth) {
      ch.mouth.style.transformBox = "fill-box";
      ch.mouth.style.transformOrigin = "50% 40%";
      ch.mouth.style.scale = `1 ${abre.toFixed(3)}`;
    }

    for (const olho of [ch.olhoE, ch.olhoD]) {
      if (!olho) continue;
      olho.style.transformBox = "fill-box";
      olho.style.transformOrigin = "50% 50%";
      olho.style.scale = `1 ${(pisca ? 0.06 : e.olho).toFixed(3)}`;
      olho.style.translate =
        `${A.olhoX.toFixed(2)}px ${(Math.sin(t * 0.8 + ch.fase) * 1.1 + A.olhoY + (e.olhoY || 0)).toFixed(2)}px`;
    }
    if (ch.sobE && ch.sobD) {
      ch.sobE.style.transformBox = "fill-box";
      ch.sobD.style.transformBox = "fill-box";
      ch.sobE.style.transformOrigin = "50% 80%";
      ch.sobD.style.transformOrigin = "50% 80%";
      const giro = 4 + e.sob;
      ch.sobE.style.rotate = `${-giro}deg`;
      ch.sobD.style.rotate = `${giro}deg`;
      ch.sobE.style.translate = `0px ${(e.sobY || 0).toFixed(1)}px`;
      ch.sobD.style.translate = `0px ${(e.sobY || 0).toFixed(1)}px`;
    }

    ch.head.style.transformBox = "fill-box";
    ch.head.style.transformOrigin = "50% 92%";
    ch.head.style.rotate = `${(Math.sin(t * 1.1 + ch.fase) * 0.9 + e.cabeca + A.headRot + V.headTilt).toFixed(2)}deg`;
    ch.head.style.translate = `0 ${(br * 1.0 + A.headY + V.headNod).toFixed(2)}px`;

    if (ch.star) {
      const pulso = 1 + 0.035 * Math.sin(t * 2.4 + ch.fase);
      ch.star.style.transformBox = "fill-box";
      ch.star.style.transformOrigin = "center";
      ch.star.style.scale = `${pulso.toFixed(3)}`;
      ch.star.style.opacity = ch.c.star === "apagada" ? 0.92 : 1;
    }
  }

  // ---------------------------------------------------------------- fx
  function montarFx(s, fx) {
    const itens = [];
    const chuva = s.cena.chuva || s.cena.tipo === "rua";
    const jan = JANELAS[s.cena.tipo];
    if (chuva && jan) {
      // interior: chuva confinada ao vidro da janela
      const box = document.createElement("div");
      box.style.cssText = `position:absolute;left:${jan[0]}px;top:${jan[1]}px;` +
        `width:${jan[2]}px;height:${jan[3]}px;overflow:hidden;pointer-events:none`;
      fx.appendChild(box);
      for (let i = 0; i < 18; i++) {
        const d = document.createElement("i");
        d.className = "drop";
        d.style.left = "0px";
        d.style.height = 18 + ((i * 29) % 24) + "px";
        box.appendChild(d);
        itens.push({
          el: d, x: (i * 61) % jan[2], y0: (i * 83) % jan[3],
          v: 520 + ((i * 47) % 220), tipo: "chuva-janela", h: jan[3],
        });
      }
    } else if (chuva) {
      // rua: chuva no quadro inteiro
      for (let i = 0; i < 46; i++) {
        const d = document.createElement("i");
        d.className = "drop";
        d.style.left = "0px";
        const x = (i * 97) % 1080;
        d.style.height = 26 + ((i * 31) % 26) + "px";
        fx.appendChild(d);
        itens.push({ el: d, x, y0: (i * 173) % 1250, v: 640 + ((i * 53) % 260), tipo: "chuva" });
      }
    }
    if (s.cena.tipo === "quarto" || s.cena.tipo === "sala" || s.cena.tipo === "cozinha" || s.cena.tipo === "estrela") {
      for (let i = 0; i < 14; i++) {
        const m = document.createElement("i");
        m.className = "mote";
        const r = 2 + ((i * 7) % 3);
        m.style.width = r * 2 + "px";
        m.style.height = r * 2 + "px";
        fx.appendChild(m);
        itens.push({ el: m, x: 40 + ((i * 149) % 980), y0: 300 + ((i * 211) % 1300), v: 9 + ((i * 13) % 14), tipo: "mote", fase: i });
      }
    }
    return itens;
  }

  function atualizarFx(itens, t) {
    for (const it of itens) {
      if (it.tipo === "chuva") {
        const y = (it.y0 + t * it.v) % 1250;
        it.el.style.transform = `translate(${it.x}px, ${y}px) rotate(9deg)`;
      } else if (it.tipo === "chuva-janela") {
        const ciclo = it.h + 40;
        const y = ((it.y0 + t * it.v) % ciclo) - 20;
        it.el.style.transform = `translate(${it.x}px, ${y}px) rotate(9deg)`;
      } else {
        const y = it.y0 - ((t * it.v + it.fase * 13) % 1100);
        it.el.style.transform = `translate(${it.x + Math.sin(t * 0.4 + it.fase) * 8}px, ${y}px)`;
        it.el.style.opacity = (0.10 + 0.10 * Math.sin(t * 0.9 + it.fase)).toFixed(2);
      }
    }
  }

  // ---------------------------------------------------------------- palco
  function montarPalco(s) {
    const p = "p" + ++contador + "-";
    const el = document.createElement("div");
    el.className = "palco";
    const bg = document.createElement("div");
    bg.className = "camada bg";
    bg.innerHTML = cenaSVG(s.cena);
    const chars = document.createElement("div");
    chars.className = "camada chars";
    const fx = document.createElement("div");
    fx.className = "camada fx";
    el.append(bg, chars, fx);
    let flash = null;
    if (s.flash && s.flash.length) {
      flash = document.createElement("div");
      flash.className = "flash";
      el.appendChild(flash);
    }
    raiz.insertBefore(el, legenda);
    const C = s.chars.map((c, i) => montarChar(c, p + (i + 1) + "-", chars));
    const F = montarFx(s, fx);
    return { s, el, bg, chars, fx, C, F, flash, ultimo: "translate(0,0) scale(1)" };
  }

  function atualizarPalco(P, t, entrada) {
    const s = P.s;
    const lt = clamp(t - s.ini, 0, s.dur);
    const u = ease(clamp(lt / s.dur, 0, 1));
    let k, fx, fy;
    if (s.enq) {
      // gramática de enquadramento: escala + ponto de foco (coordenadas do palco)
      k = lerp(s.enq.k[0], s.enq.k[1], u);
      fx = lerp(s.enq.f[0][0], s.enq.f[1][0], u);
      fy = lerp(s.enq.f[0][1], s.enq.f[1][1], u);
      // micro-vida da câmera: respiração e deriva
      k *= 1 + 0.006 * Math.sin(t * 0.9 + s.id);
      fx += Math.sin(t * 0.55 + s.id) * 3;
      fy += Math.cos(t * 0.7 + s.id) * 2.5;
    } else {
      const [s0, x0, y0, s1, x1, y1] = s.cam;
      k = lerp(s0, s1, u);
      fx = 540;
      fy = 960;
      P._sobra = [lerp(x0, x1, u), lerp(y0, y1, u)];
    }
    if (entrada && s.trans === "zoom") k *= lerp(0.965, 1, easeOut(clamp(lt / 0.4, 0, 1)));

    let tx = -(fx - 540) * k;
    let ty = -60 - (fy - 960) * k;
    if (P._sobra) {
      tx = P._sobra[0] + Math.sin(t * 0.85) * 1.6;
      ty = P._sobra[1] + Math.cos(t * 1.15) * 1.2;
    } else {
      const mx = (k - 1) * 540, my = (k - 1) * 960;
      tx = clamp(tx, -mx, mx);
      ty = clamp(ty, -my, my);
    }
    const rot = Math.sin(t * 0.55) * 0.10;
    if (s.tremor) {
      const q = Math.max(0, 1 - lt / (s.tremorDur || 1.1));
      tx += Math.sin(t * 61) * s.tremor * q;
      ty += Math.cos(t * 53) * s.tremor * 0.7 * q;
    }
    const tr = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${k.toFixed(4)}) rotate(${rot.toFixed(3)}deg)`;
    P.el.style.transform = tr;
    P.ultimo = tr;
    P.bg.style.transform = `translate(${(tx * 0.30).toFixed(2)}px,${(ty * 0.30).toFixed(2)}px) scale(${(1.02 + (k - 1) * 0.025).toFixed(4)})`;

    const falandoBase = lt > 0.10 && lt < s.dur - 0.10;
    let falando = falandoBase;
    if (s.falaJanela) falando = lt >= s.falaJanela[0] && lt <= s.falaJanela[1];
    for (const ch of P.C) atualizarChar(ch, t, s, falando && (!s.boca || s.boca === ch.c.nome), lt);
    atualizarFx(P.F, t);

    const raios = P.el.querySelector(".raios");
    if (raios) {
      const giro = (t * 4.5) % 360;
      raios.style.transformBox = "fill-box";
      raios.style.transformOrigin = "center";
      raios.style.rotate = giro.toFixed(1) + "deg";
      raios.style.opacity = s.cena.estado === "apagada" ? 0.06 : s.cena.estado === "forte" ? 0.5 : 0.22;
    }

    if (P.flash) {
      let op = 0;
      for (const ft of s.flash || []) {
        const d = lt - ft;
        if (d >= 0 && d < 0.4) op = Math.max(op, d < 0.05 ? 0.55 : 0.55 * Math.exp(-(d - 0.05) * 11));
      }
      P.flash.style.opacity = op.toFixed(3);
    }

    const star = P.el.querySelector(".star-big");
    if (star) {
      const pulso = 1 + 0.022 * Math.sin(t * 2.2);
      star.style.transformBox = "fill-box";
      star.style.transformOrigin = "center";
      star.style.scale = pulso.toFixed(3);
      const halo = P.el.querySelector(".star-glow");
      if (halo) halo.style.opacity = (0.85 + 0.15 * Math.sin(t * 2.2)).toFixed(3);
    }
    const fumaca = P.el.querySelector(".fumaca");
    if (fumaca) {
      const s2 = 1 + 0.06 * Math.sin(t * 1.3);
      fumaca.style.transformOrigin = "50% 100%";
      fumaca.style.transformBox = "fill-box";
      fumaca.style.transform = `translate(0,${(-6 + 4 * Math.sin(t * 1.2)).toFixed(1)}px) scale(${s2.toFixed(3)})`;
      fumaca.style.opacity = (0.42 + 0.14 * Math.sin(t * 0.9)).toFixed(3);
    }

    // relógio, cortina e luzes ganham vida própria
    const hh = P.el.querySelector(".relogio-h");
    if (hh) hh.setAttribute("transform", `rotate(${(((t / 1080) * 360) % 360).toFixed(2)} 800 590)`);
    const mm = P.el.querySelector(".relogio-m");
    if (mm) mm.setAttribute("transform", `rotate(${(((t / 90) * 360) % 360).toFixed(2)} 800 590)`);
    P.el.querySelectorAll(".cortina").forEach((el, i) => {
      el.style.transformBox = "fill-box";
      el.style.transformOrigin = "55% 0%";
      el.style.rotate = `${(Math.sin(t * 0.42 + i * 1.7) * 1.3).toFixed(2)}deg`;
    });
    P.el.querySelectorAll(".lamp-glow").forEach((el, i) => {
      const base = parseFloat(el.getAttribute("opacity")) || 0.12;
      el.style.opacity = (base * (0.82 + 0.18 * Math.sin(t * (1.7 + i * 0.4) + i))).toFixed(3);
    });

    const dorme = P.el.querySelector(".irma-dorme");
    if (dorme) dorme.setAttribute("transform",
      `translate(0 ${(Math.sin(t * 1.05) * 3.2).toFixed(2)}) scale(1 ${(1 + 0.008 * Math.sin(t * 1.05)).toFixed(4)})`);
  }

  // ---------------------------------------------------------------- legenda
  let legendaTxt = "";
  function pedacos(cap) {
    const w = cap.split(" ");
    const out = [];
    for (let i = 0; i < w.length; i += 2) out.push(w.slice(i, i + 2).join(" "));
    return out;
  }
  const cacheCap = {};
  function atualizarLegenda(s, t) {
    let cs, ini, dur, i, lt, txt;
    if (window.LEGENDAS) {
      const lista = window.LEGENDAS;
      let b = lista[lista.length - 1];
      for (const x of lista) if (t >= x.ini && t < x.fim) { b = x; break; }
      ini = b.ini;
      dur = b.fim - b.ini;
      txt = b.txt;
      lt = t - ini;
    } else {
      cs = cacheCap[s.id] || (cacheCap[s.id] = pedacos(s.cap));
      dur = s.dur / cs.length;
      i = clamp(Math.floor((t - s.ini) / dur), 0, cs.length - 1);
      lt = t - s.ini - i * dur;
      txt = cs[i];
    }
    if (txt !== legendaTxt) {
      legendaTxt = txt;
      const ws = txt.split(" ");
      const linhas = txt.length > 21 && ws.length > 2
        ? [ws.slice(0, Math.ceil(ws.length / 2)).join(" "),
           ws.slice(Math.ceil(ws.length / 2)).join(" ")]
        : [txt];
      legenda.innerHTML = linhas.map((l) => `<span>${l}</span>`).join("");
    }
    const entra = easeOut(clamp(lt / 0.10, 0, 1));
    const op = entra;
    const esc = 1 + (1 - entra) * 0.16;
    const desl = (1 - entra) * 14;
    legenda.style.opacity = op.toFixed(3);
    legenda.style.transform = `translateY(${desl.toFixed(1)}px) scale(${esc.toFixed(3)})`;
  }

  // ---------------------------------------------------------------- timeline
  function shotAt(t) {
    for (const s of SHOTS) if (t >= s.ini && t < s.ini + s.dur) return s;
    return SHOTS[SHOTS.length - 1];
  }

  function render(t) {
    const s = shotAt(t);
    // preview fora de ordem: ao voltar no tempo, limpa palcos empilhados
    if (cur && s.ini < cur.s.ini) {
      for (const p of raiz.querySelectorAll(".palco")) p.remove();
      saindo = [];
      cur = null;
    }
    if (!cur || cur.s.id !== s.id) {
      if (cur) {
        cur.el.style.zIndex = 3;
        saindo.push({ el: cur.el, tIni: Math.min(t, cur.s.ini + cur.s.dur), base: cur.ultimo, tipo: cur.s.trans });
      }
      cur = montarPalco(s);
      cur.el.style.zIndex = 2;
    }
    atualizarPalco(cur, t, true);
    atualizarLegenda(s, t);

    for (let i = saindo.length - 1; i >= 0; i--) {
      const o = saindo[i];
      if (o.tipo === "corte") { o.el.remove(); saindo.splice(i, 1); continue; }
      const p = clamp((t - o.tIni) / 0.16, 0, 1);
      o.el.style.opacity = (1 - p).toFixed(3);
      if (o.tipo === "blur") o.el.style.filter = `blur(${(p * 10).toFixed(1)}px)`;
      if (o.tipo === "zoom") o.el.style.transform = `${o.base} scale(${(1 + p * 0.045).toFixed(3)})`;
      if (p >= 1) { o.el.remove(); saindo.splice(i, 1); }
    }
  }

  window.MOTOR = {
    init(shots, total) { SHOTS = shots; TOTAL = total; },
    render,
    total: () => TOTAL,
  };
})();


