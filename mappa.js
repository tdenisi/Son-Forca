// La pagina è la pista Rio Gere: scorrere in giù è scendere, scorrere in su è risalire in seggiovia.
(() => {
  const S = window.SCENA, A = window.DISEGNI, root = document.documentElement, $ = q => document.querySelector(q);
  const mondo = $('#mondo'), sopra = $('#mondo2'), main = $('#main'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const INK = '#17233f', W = 1600, TOP = S.top, SEAM = S.seam, END = S.end;
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b), stagione = () => root.dataset.s;
  const el = (tag, html = '', cls = '') => { const e = document.createElement(tag); e.innerHTML = html; if (cls) e.className = cls; return e; };
  const rand = seed => () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 374761393 | 0), ((seed ^ (seed >>> 13)) >>> 0) / 4294967296);

  /* ---------- alberi: poche sagome disegnate una volta e ripetute dove il bosco c'è davvero ---------- */
  const SPR = 2, sprites = {};
  function albero(tipo, inv, seed) {
    const c = document.createElement('canvas'), w = 74, h = 84; c.width = w * SPR; c.height = h * SPR;
    const g = c.getContext('2d'), r = rand(seed * 977 + 13), j = a => (r() - .5) * a; g.scale(SPR, SPR); g.translate(28, 76); g.lineJoin = g.lineCap = 'round';
    const path = (p, f, s = 1.3) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (f) { g.closePath(); g.fillStyle = f; g.fill(); } if (s) { g.lineWidth = s; g.strokeStyle = INK; g.stroke(); } };
    const ombra = inv ? 'rgba(104,146,205,.42)' : 'rgba(47,84,44,.42)';
    if (tipo === 'mugo') {
      path([[-13, 1], [0, 4], [27, -4], [14, -7]], ombra, 0);
      const p = []; for (let i = 0; i <= 12; i++) { const t = Math.PI * (1 + i / 12); p.push([Math.cos(t) * (14 + j(5)), Math.sin(t) * (11 + (i % 2 ? 4 : 0) + j(3))]); }
      path(p, inv ? '#2c5750' : ['#3d7443', '#4a8347'][seed % 2]);
      if (inv) path(p.map(([x, y], i) => [x * .84 - 1, i > 1 && i < 10 ? y * .96 - 1 : y * .55 - 4]).concat([[7, -6 + j(2)], [1, -3], [-6, -6 + j(2)]]), '#fbfdff', .8);
      return c;
    }
    const H = 58 + j(16), B = 13 + j(3);
    path([[-3, 0], [3, 1], [40, -9 - j(4)], [30, -14], [12, -8]], ombra, 0);
    path([[-1.6, 1], [1.6, 1], [1.2, -14], [-1.2, -14]], '#6d4a33', 1);
    if (tipo === 'larice' && inv) { // il larice d'inverno è spoglio
      path([[0, 0], [j(1), -H]], null, 2); g.strokeStyle = '#a8703a';
      for (let y = 9; y < H - 3; y += 3.3) { const l = B * (1 - y / H) + 2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -y); g.quadraticCurveTo(s * l * .6, -y + 1, s * (l + j(3)), -y - 3 + j(3)); g.lineWidth = 1.7; g.stroke(); } }
      return c;
    }
    const n = 5 + (seed % 2), L = [], R = [];
    for (let i = 0; i < n; i++) { const y0 = -H + (H - 7) * i / n, y1 = -H + (H - 7) * (i + 1.25) / n, b = B * (i + 1.2) / n; R.push([b * .34, y0 + 3], [b + j(2.5), y1 + j(2)]); L.push([-b * .34, y0 + 3], [-b + j(2.5), y1 + j(2)]); }
    const fill = tipo === 'larice' ? ['#8fae45', '#7f9f3f'][seed % 2] : inv ? ['#214b49', '#1c423f', '#2b5a52'][seed % 3] : ['#2c6440', '#255638', '#37734a'][seed % 3];
    path([[0, -H - 2], ...R, [1, -7], ...L.reverse()], fill);
    if (inv) for (let i = 0; i < n; i++) { const y = -H + (H - 7) * (i + 1) / n, b = B * (i + 1.1) / n; path([[-b * .9, y + 3 + j(1.5)], [-b * .3, y - 4], [b * .3, y - 3], [b * .55, y + 1.5 + j(2)], [0, y - .5], [-b * .4, y + 3]], '#fbfdff', .7); }
    else { g.fillStyle = 'rgba(12,38,30,.32)'; g.beginPath(); g.moveTo(0, -H); R.forEach(p => g.lineTo(...p)); g.lineTo(1, -7); g.fill(); }
    return c;
  }
  const bosco = s => sprites[s] || (sprites[s] = { mugo: [1, 2, 3, 4].map(i => albero('mugo', s === 'inverno', i)), abete: [1, 2, 3, 4, 5, 6].map(i => albero('abete', s === 'inverno', i)), larice: [1, 2, 3].map(i => albero('larice', s === 'inverno', i)) });

  /* ---------- scena ---------- */
  const cielo = el('img'), terra = el('img'); for (const i of [cielo, terra]) { i.alt = ''; i.decoding = 'async'; }
  const NS = 'http://www.w3.org/2000/svg', sotto = document.createElementNS(NS, 'svg'), svg = document.createElementNS(NS, 'svg'); const boscoBox = el('div'), seggiole = el('div');
  const g = (inner, vb, w, h) => `<svg viewBox="${vb}" width="${w}" height="${h}">${inner}</svg>`;
  const casa = el('div', g(A.hut, '-280 -260 640 397', 640, 397)), arrivo = el('div', g(A.top, '-80 -80 160 90', 160, 90)), partenza = el('div', g(A.top, '-80 -80 160 90', 160, 90));
  const auto = el('div', g([[0, 0, 0], [46, 4, 1], [94, 1, 2], [20, 32, 3], [68, 34, 0], [150, 30, 1], [140, 4, 2]].map(([x, y, i]) => `<g transform="translate(${x} ${y})">${A.cars[i]}</g>`).join(''), '-24 -26 200 74', 200, 74));
  const omino = el('div', '<svg class="w" viewBox="-32 -40 64 64" width="64" height="64"><g>' + A.skier + '</g></svg><svg class="e" viewBox="-32 -40 64 64" width="64" height="64"><g>' + A.walker + '</g></svg><b></b>'); omino.id = 'omino';
  const passeggero = el('div', '<svg viewBox="-32 -40 64 64" width="64" height="64">' + A.chair + A.rider + '</svg><b></b>', 'via'); passeggero.id = 'passeggero';
  omino.querySelectorAll('svg').forEach(s => { s.style.cssText = 'position:absolute;left:-32px;top:-52px;transform-origin:50% 80%'; }); passeggero.firstChild.style.cssText = 'position:absolute;left:-32px;top:-10px';
  mondo.append(cielo, terra, sotto); sopra.append(svg, boscoBox, seggiole, casa, arrivo, partenza, auto, omino, passeggero); // in mezzo ci stanno i testi

  let vw, vh, sx, sy, off, mapW, mapH, hero0, small, track, lift, letto = null, tiles = [], rects = [], partMin = 0;
  const X = x => x * sx, Y = y => y <= SEAM ? off + (y - TOP) * sx : off + (SEAM - TOP) * sx + (y - SEAM) * sy;

  const pezzi = '.grande,.nota,.azioni,.tovaglia,.telo,.piste,.cartelli,address';
  const visibile = e => e.offsetParent !== null || e.getClientRects().length > 0;
  const posto = e => { let x = 0, y = 0; for (let n = e; n && n !== document.body; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x, y, x + e.offsetWidth, y + e.offsetHeight]; }; // senza le rotazioni
  const quotaA = y => { const P = S.px; let i = 1; while (i < P.length - 1 && P[i][1] < y) i++; const a = P[i - 1], b = P[i]; return a[2] + (b[2] - a[2]) * clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); };
  // ogni riga della scritta si allarga fino a riempire lo spazio, come uno striscione steso sulla pista
  function stendi() {
    for (const g of main.querySelectorAll('.grande')) { if (!visibile(g)) continue; const righe = [...g.children], w = g.clientWidth - 12; righe.forEach(r => { r.style.fontSize = ''; }); const base = parseFloat(getComputedStyle(g).fontSize), mis = righe.map(r => r.offsetWidth); righe.forEach((r, i) => { r.style.fontSize = Math.min(w / mis[i] * base, base * 1.45).toFixed(1) + 'px'; }); }
  }

  function disponi() {
    vw = root.clientWidth; vh = innerHeight; small = vw <= 820;
    sx = small ? vw / 568 : Math.max(vw / W, .8); mapW = W * sx;
    off = Math.max((small ? Math.max(.5 * vh, (vw > 560 ? .72 : .9) * vw) : .74 * vh) + TOP * sx, small ? -400 : -20);
    const cima = $('#cima'), att = cima.querySelector('.attacco'); stendi();
    hero0 = small ? X(385) - vw / 2 : (mapW - vw) / 2;
    // testo d'apertura: sulla neve, sotto il rifugio nel telefono e accanto alla seggiovia sul computer
    const ay = small ? Y(82) : Math.min(Y(-150), vh - att.offsetHeight - 36);
    att.style.top = ay + 'px'; att.style.left = small ? '20px' : clamp(X(905) - hero0, 0, vw - att.offsetWidth - 40) + 'px';
    cima.style.height = Math.max(Y(SEAM), ay + att.offsetHeight + (small ? 0 : 60)) + 'px';
    const gruppi = [...main.querySelectorAll('section:not(.cima) .gruppo')].filter(visibile); gruppi.forEach(g => { g.style.marginLeft = ''; });
    mapH = main.offsetHeight; sy = (mapH - (off + (SEAM - TOP) * sx)) / (END - SEAM);
    if (small) telefono(att, gruppi); else computer(gruppi);
    rects = [att, ...gruppi.flatMap(g => [...g.querySelectorAll(pezzi)])].filter(visibile).map(t => { const [a, b, c, d] = posto(t); return [a + hero0 - 14, b - 12, c + hero0 + 14, d + 14]; });

    mondo.style.width = sopra.style.width = mapW + 'px'; mondo.style.height = sopra.style.height = mapH + 'px';
    const put = (e, x, y, k, ox, oy) => { e.style.transform = `translate(${x - ox * k}px,${y - oy * k}px) scale(${k})`; e.style.transformOrigin = '0 0'; };
    const seam = Y(SEAM); cielo.style.cssText = `left:${small ? X(60) : 0}px;width:${small ? 650 * sx : mapW}px;height:${seam - off}px;top:${off}px`; terra.style.cssText = `left:${small ? X(60) : 0}px;width:${small ? 650 * sx : mapW}px;height:${mapH - seam + 1}px;top:${seam - .5}px`;
    put(casa, X(376), Y(6), .74 * sx, 280, 260); const a = lift[0], b = lift[lift.length - 1];
    put(arrivo, a[0] + 4 * sx, a[2] + 6, .95 * sx, 80, 80); put(partenza, b[0] + 4 * sx, b[2] + 8, 1.15 * sx, 80, 80); put(auto, b[0] + (small ? -330 : 120) * sx, b[2] + (small ? 70 : 60) * sx, 1.2 * sx, 24, 26);
    linee(); piantaBosco(); giostra(); sfondi(); posiziona(true);
  }

  // telefono: la pista si piega attorno alle parole e le taglia solo dove sono grandi; la seggiovia corre sul bordo, come la barra di scorrimento
  function telefono(att, gruppi) {
    const destra = .815 * vw, sinistra = .135 * vw, fine = mapH - 150, via = [[Y(70), destra], [posto(att)[3] + 10, destra]];
    for (const g of gruppi) { const n = [...g.querySelectorAll('.nota,.telo,.piste,address,.fondo>.azioni')].filter(visibile), porta = g.classList.contains('porta'), x = g.dataset.lato === 'dx' ? sinistra : destra; if (!n.length || g.classList.contains('steso')) continue; if (porta) via.push([(posto(n[0])[1] + posto(n[0])[3]) / 2, x]); else via.push([posto(n[0])[1] + 8, x], [posto(n[n.length - 1])[3] + 46, x]); }
    for (const g of gruppi.filter(g => g.classList.contains('steso'))) { const [, a, , b] = posto(g); via.push([(a + b) / 2, vw * .5]); }
    via.sort((a, b) => a[0] - b[0]); via.push([fine, vw * .3]);
    const pts = []; let i = 1; for (let y = via[0][0]; y <= fine; y += 9) { while (i < via.length - 1 && via[i][0] < y) i++; const a = via[i - 1], b = via[i], t = clamp((y - a[0]) / (b[0] - a[0] || 1), 0, 1), e = t * t * (3 - 2 * t); pts.push([a[1] + (b[1] - a[1]) * e + hero0, y]); }
    const q0 = 2235, realY = y => SEAM + (y - Y(SEAM)) / sy; // la quota resta quella vera
    const liscia = pts.map((p, j) => { let x = 0, n = 0; for (let k = -15; k <= 15; k++) { const o = pts[clamp(j + k, 0, pts.length - 1)]; x += o[0]; n++; } return [x / n, p[1], Math.round(p[1] < Y(SEAM) ? q0 - 60 * clamp((p[1] - via[0][0]) / (Y(SEAM) - via[0][0] || 1), 0, 1) : quotaA(realY(p[1])))]; });
    for (let j = 1; j < liscia.length; j++) liscia[j][2] = Math.min(liscia[j][2], liscia[j - 1][2]);
    letto = liscia; track = traccia(liscia, .34);
    const n = Math.max(6, Math.round(mapH / 430)), cima = Y(8), base = mapH - 190; lift = Array.from({ length: n + 1 }, (_, j) => { const t = j / n, y = cima + (base - cima) * t, x = j === 0 ? vw + 14 : j === n ? vw * .72 : vw - 21; return [x + hero0, y, y + 11]; });
  }

  // computer: la pista è quella vera, i testi le si mettono accanto
  function computer(gruppi) {
    letto = null; partMin = Y(98);
    lift = S.lift.map(p => [X(p[0]), Y(p[2]) - 34 * sx, Y(p[1])]).sort((a, b) => a[1] - b[1]);
    const vere = S.px.filter(p => Y(p[1]) >= partMin).map(p => [X(p[0]), Y(p[1]), p[2]]), fitte = []; // punti ogni 14 px: curve morbide
    for (let i = 1; i < vere.length; i++) { const a = vere[i - 1], b = vere[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14)); for (let k = 0; k < n; k++) fitte.push(a.map((v, j) => v + (b[j] - v) * k / n)); } fitte.push(vere[vere.length - 1]);
    track = traccia(fitte);
    let prima = 0;
    for (const g of gruppi) {
      const [gx, a, , b] = posto(g), w = g.offsetWidth, y0 = a - 30, y1 = b + 30, m = vw * .045; let p0 = 1e9, p1 = -1e9, c0 = 1e9, c1 = -1e9;
      track.p.forEach(p => { if (p[1] > y0 && p[1] < y1) { p0 = Math.min(p0, p[0]); p1 = Math.max(p1, p[0]); } }); for (let y = y0; y < y1; y += 40) { const x = sulCavo(y); c0 = Math.min(c0, x); c1 = Math.max(c1, x); }
      p0 -= 74 * sx + hero0; p1 += 74 * sx - hero0; c0 -= 44 * sx + hero0; c1 += 44 * sx - hero0;
      // spazi liberi fra pista, cavo e bordi dello schermo; a parità vince il lato opposto al testo di prima
      const muri = [[p0, p1], [c0, c1]].sort((u, v) => u[0] - v[0]), liberi = []; let x = m; for (const [u, v] of muri) { if (u - x >= w) liberi.push([x, u]); x = Math.max(x, v); } if (vw - m - x >= w) liberi.push([x, vw - m]);
      const scelte = liberi.map(([u, v]) => { const l = v <= p0 + 1 ? v - w : u >= p1 - 1 ? u : (u + v - w) / 2, lato = l + w / 2 < (p0 + p1) / 2 ? -1 : 1; return [Math.abs(l + w / 2 - (p0 + p1) / 2) + (lato === prima ? 260 : 0) * sx, l, lato]; }).sort((u, v) => u[0] - v[0]);
      const ok = scelte[0] || [0, (p0 + p1) / 2 > vw / 2 ? m : vw - m - w, 0]; prima = ok[2]; g.style.marginLeft = ok[1] - gx + 'px';
    }
  }
  const sulCavo = y => { let i = 1; while (i < lift.length - 1 && lift[i][1] < y) i++; const a = lift[i - 1], b = lift[i]; return a[0] + (b[0] - a[0]) * clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); };

  // d'inverno curve larghe da bordo a bordo, d'estate il sentiero segue la linea
  function traccia(pts, calma = 1) {
    const inv = stagione() === 'inverno', p = []; let s = 0; const Lc = 210 * sx, amp = (inv ? 30 : 7) * sx * calma;
    pts.forEach((q, i) => { const a = pts[Math.max(i - 2, 0)], b = pts[Math.min(i + 2, pts.length - 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; if (i) s += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]); const o = Math.sin(s / Lc * 2 * Math.PI) * amp * Math.min(1, s / Lc, (pts.length - i) / 12); p.push([q[0] - dy / l * o, q[1] + dx / l * o, q[2]]); });
    let len = 0; const at = p.map((q, i) => (len += i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0)); return { p, at, len };
  }
  function linee() {
    svg.setAttribute('width', mapW); svg.setAttribute('height', mapH); const inv = stagione() === 'inverno', d = 'M' + track.p.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
    const cavo = o => 'M' + lift.map(p => (p[0] + o).toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), o = 17 * sx;
    const piloni = lift.slice(1, -1).filter((_, i) => i % 2 === 0).map(p => `M${p[0]} ${p[2] + 4}V${p[1] - 5}M${p[0] - o - 5} ${p[1]}H${p[0] + o + 5}`).join('');
    sotto.setAttribute('width', mapW); sotto.setAttribute('height', mapH); let fondo = '';
    if (letto) { // pista battuta disegnata lungo la curva, con le righe del gatto
      const P = letto.filter((_, i) => i % 3 === 0), N = P.map((p, i) => { const a = P[Math.max(i - 1, 0)], b = P[Math.min(i + 1, P.length - 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
      const lato = o => 'M' + P.map((p, i) => (p[0] + N[i][0] * o).toFixed(1) + ' ' + (p[1] + N[i][1] * o).toFixed(1)).join('L'), m = 62 * sx, k = 7.4 * sx; let righe = ''; for (let o = -m + k; o < m; o += k) righe += lato(o);
      const sfuma = (id, c) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${P[0][1]}" y2="${P[0][1] + 150}"><stop stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
      fondo = `<defs>${sfuma('pa', inv ? '#fff' : '#d3d58c')}${sfuma('pb', '#d3e2f2')}</defs><path d="${lato(0)}" fill="none" stroke="url(#pa)" stroke-width="${2 * m}" stroke-linejoin="round"/>` + (inv ? `<path d="${righe}" fill="none" stroke="url(#pb)" stroke-width="${2.6 * sx}"/>` : `<path d="${lato(-m * .55)}${lato(m * .6)}" fill="none" stroke="#bfc673" stroke-width="${9 * sx}" stroke-dasharray="70 46"/>`);
    }
    if (!inv) fondo += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${9 * sx + 2.6}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ecdcb4" stroke-width="${9 * sx}" stroke-linecap="round"/>`;
    sotto.innerHTML = fondo;
    const dash = `stroke-dasharray="${track.len} ${track.len}" stroke-dashoffset="${track.len}"`, g6 = Math.max(6 * sx, 5);
    svg.innerHTML = (inv ? `<g fill="none" ${dash} id="solchi"><path d="${d}" transform="translate(${g6 / 2} 1)" stroke="#fbfdff" stroke-width="${g6 + 5}"/><g stroke="#5f8fcb" stroke-width="${Math.max(1.6, 2 * sx)}"><path d="${d}"/><path d="${d}" transform="translate(${g6} 2)"/></g></g>` : '')
      + `<path d="${piloni}" stroke="${INK}" stroke-width="${6 * sx}" fill="none"/><path d="${piloni}" stroke="#9aa8b8" stroke-width="${3 * sx}" fill="none"/><path d="${cavo(-o)}${cavo(o)}" fill="none" stroke="${INK}" stroke-width="1.4"/>`;
  }

  // gli alberi lasciano una radura attorno ai testi, a qualsiasi larghezza di schermo
  const occhio = new IntersectionObserver(es => es.forEach(e => { const t = e.target; if (e.isIntersecting) dipingi(t); else if (t.width) t.width = t.height = 0; }), { rootMargin: '900px 0px' });
  function piantaBosco() {
    occhio.disconnect(); boscoBox.textContent = ''; const TH = 640, n = Math.ceil(mapH / TH), T = S.trees; tiles = Array.from({ length: n }, () => []);
    const r = rand(77), corsia = y => { const P = letto; return P[clamp(Math.round((y - P[0][1]) / 9), 0, P.length - 1)][0]; }, tx = small ? hero0 : 0, tw = small ? vw : mapW, keep = clamp(sy / sx * 1.05, .55, 1);
    for (let i = 0; i < T.length; i += 3) {
      const x = X(T[i]), y = Y(T[i + 1]), code = T[i + 2], abete = code >= 100, k = (code % 100) / 100 * sx * (abete ? 1.12 : 1), h = (abete ? 70 : 20) * k, u = r(); if (u > keep) continue;
      if (small && (x < hero0 - 40 || x > hero0 + vw + 40 || Math.abs(corsia(y) - x) < 74 * sx || Math.abs(corsia(y - h) - x) < 66 * sx || Math.abs(x - hero0 - vw + 21) < 26 * sx || y > mapH - 300)) continue;
      if (rects.some(q => x > q[0] - 12 * k && x < q[2] + 12 * k && y > q[1] && y - h < q[3])) continue;
      const v = [x, y, k, abete ? (u * 7.3 % 1 < .2 ? 'larice' : 'abete') : 'mugo', (u * 9973 | 0)];
      for (let t = Math.max(0, Math.floor((y - h - 14) / TH)); t <= Math.min(n - 1, Math.floor((y + 12) / TH)); t++) tiles[t].push(v);
    }
    tiles.forEach((_, i) => { const c = document.createElement('canvas'); c.width = c.height = 0; c.dataset.i = i; c.style.cssText = `position:absolute;left:${tx}px;top:${i * TH}px;width:${tw}px;height:${TH}px`; boscoBox.append(c); occhio.observe(c); });
  }
  function dipingi(c) {
    if (c.width) return; const dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.6), i = +c.dataset.i, B = bosco(stagione()); c.width = (small ? vw : mapW) * dpr; c.height = 640 * dpr;
    const q = c.getContext('2d'); q.scale(dpr, dpr); q.translate(small ? -hero0 : 0, -i * 640); for (const [x, y, k, t, n] of tiles[i]) { const s = B[t][n % B[t].length]; q.drawImage(s, x - 28 * k, y - 76 * k, 74 * k, 84 * k); }
  }

  function giostra() { // seggiole: animazioni del browser, girano senza calcoli nostri
    seggiole.textContent = ''; const o = 17 * sx, L = [0]; lift.forEach((p, i) => { if (i) L.push(L[i - 1] + Math.hypot(p[0] - lift[i - 1][0], p[1] - lift[i - 1][1])); });
    const tot = L[L.length - 1], k = .8 * sx, n = Math.round(tot / (230 * sx)), dur = tot / (26 * sx) * 1000;
    for (const lato of [1, -1]) for (let i = 0; i < n; i++) {
      const e = el('div', `<svg viewBox="-32 -32 64 50" width="64" height="50">${A.chair}${lato > 0 && i % 3 ? A.rider : ''}</svg>`, 'sg'); if (i % 3 === 2) e.style.setProperty('--jacket', '#f2b51d'); seggiole.append(e);
      let K = lift.map((p, j) => ({ offset: L[j] / tot, transform: `translate(${p[0] + o * lato - 32 * k}px,${p[1] - 2 * k}px) scale(${k})` })); if (lato > 0) K = K.reverse().map(f => ({ ...f, offset: 1 - f.offset })); K[0].offset = 0; K[K.length - 1].offset = 1;
      e.style.transformOrigin = '0 0'; const an = e.animate(K, { duration: dur, iterations: Infinity, delay: -dur * (i + (lato > 0 ? 0 : .5)) / n }); if (calm.matches) an.pause();
    }
  }
  function sfondi() { const s = stagione(); const a = `assets/${small ? 'telefono-cima' : 'hero'}-${s}.webp`, b = `assets/${small ? 'telefono' : 'slope'}-${s}.webp`; if (cielo.getAttribute('src') !== a) cielo.src = a; if (terra.getAttribute('src') !== b) terra.src = b; }

  /* ---------- chi scende e chi risale ---------- */
  let pos = 0, su = false, ultimo = scrollY, accumulo = 0, cam = null, attivo = false, verso = 1;
  const solchi = () => $('#solchi');
  function posiziona(subito) {
    const y = scrollY + vh * (small ? .5 : .6), p = track.p; let lo = 0, hi = p.length - 1; const fine = scrollY + vh >= root.scrollHeight - 4;
    if (fine) lo = hi; else while (lo < hi) { const m = (lo + hi) >> 1; if (p[m][1] < y) lo = m + 1; else hi = m; }
    const i1 = Math.max(lo, 1), a = p[i1 - 1], b = p[i1], f = clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1), meta = lo === 0 ? 0 : fine ? track.len : track.at[i1 - 1] + (track.at[i1] - track.at[i1 - 1]) * f;
    pos = subito || calm.matches ? meta : pos + (meta - pos) * .2; if (Math.abs(meta - pos) < .4) pos = meta;
    let k = 1; { let l = 1, h = p.length - 1; while (l < h) { const m = (l + h) >> 1; if (track.at[m] < pos) l = m + 1; else h = m; } k = l; }
    const c = p[k - 1], d = p[k], t = clamp((pos - track.at[k - 1]) / (track.at[k] - track.at[k - 1] || 1), 0, 1), x = c[0] + (d[0] - c[0]) * t, yy = c[1] + (d[1] - c[1]) * t, quota = Math.round(c[2] + (d[2] - c[2]) * t);
    const dx = d[0] - c[0], dy = d[1] - c[1]; if (Math.abs(dx) > .25 * Math.abs(dy)) verso = dx > 0 ? 1 : -1;
    const q = clamp(sx, .8, 1.15); omino.style.transform = `translate(${x}px,${yy}px) scale(${q})`;
    omino.querySelectorAll('svg>g').forEach(n => n.setAttribute('transform', `scale(${verso} 1) rotate(${stagione() === 'inverno' ? 14 : 0})`));
    omino.lastChild.textContent = quota + ' m'; const s = solchi(); if (s) s.style.strokeDashoffset = track.len - pos;
    const ly = clamp(yy - 20, lift[0][1] + 20, lift[lift.length - 1][1] - 10), lx = sulCavo(ly) + 17 * sx; passeggero.style.transform = `translate(${lx}px,${ly + 20 * q}px) scale(${q})`; passeggero.lastChild.textContent = quota + ' m';
    omino.classList.toggle('via', su); passeggero.classList.toggle('via', !su);
    if (cam !== hero0) { cam = hero0; mondo.style.transform = sopra.style.transform = `translate3d(${-cam}px,0,0)`; }
    return pos !== meta;
  }
  const giro = () => { attivo = posiziona(false); if (attivo) requestAnimationFrame(giro); };
  addEventListener('scroll', () => {
    const d = scrollY - ultimo; ultimo = scrollY; accumulo = Math.sign(d) === Math.sign(accumulo) ? accumulo + d : d;
    if (accumulo < -40) su = true; else if (accumulo > 24 || scrollY < 40) su = false;
    $('#barra').classList.toggle('giu', scrollY > vh * .45); if (!attivo) { attivo = true; requestAnimationFrame(giro); }
  }, { passive: true });

  // "Risali in seggiovia": il ritorno in cima è una corsa vera, si interrompe appena tocchi la pagina
  $('#risali').addEventListener('click', () => {
    if (calm.matches) { scrollTo(0, 0); return; }
    const da = scrollY, t0 = performance.now(), dur = clamp(da * 1.35, 3500, 8500); let vivo = true; const stop = () => { vivo = false; }; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, stop, { once: true, passive: true }));
    const passo = now => { if (!vivo) return; const t = clamp((now - t0) / dur, 0, 1), e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; scrollTo(0, da * (1 - e)); if (t < 1) requestAnimationFrame(passo); else $('.nome').focus({ preventScroll: true }); };
    requestAnimationFrame(passo);
  });

  /* ---------- stagione ---------- */
  const bottoni = document.querySelectorAll('.stagione button'), segna = () => bottoni.forEach(b => b.setAttribute('aria-pressed', b.dataset.s === stagione()));
  const carica = s => Promise.all(small ? ['telefono-cima', 'telefono'] : ['hero', 'slope'].map(n => { const i = new Image(); i.src = `assets/${n}-${s}.webp`; return i.decode().catch(() => { }); }));
  function cambia(s, subito) {
    if (s === stagione()) return Promise.resolve(); const m = scrollY + vh / 2, sez = [...main.querySelectorAll('section')].find(e => e.offsetTop + e.offsetHeight > m) || main.lastElementChild, k = (m - sez.offsetTop) / sez.offsetHeight;
    const fai = () => { root.dataset.s = s; segna(); disponi(); if (scrollY > 40) scrollTo(0, sez.offsetTop + k * sez.offsetHeight - vh / 2); ultimo = scrollY; su = false; posiziona(true); boscoBox.querySelectorAll('canvas').forEach(c => { const t = c.offsetTop; if (t < scrollY + vh + 600 && t + 640 > scrollY - 600) dipingi(c); }); };
    return carica(s).then(() => { if (subito || !document.startViewTransition || calm.matches) return fai(); root.classList.toggle('nevica', s === 'inverno'); document.startViewTransition(fai); });
  }
  bottoni.forEach(b => b.addEventListener('click', () => cambia(b.dataset.s)));

  { // grana della tinta: piccoli vuoti, come quando si spruzza sulla neve
    const c = document.createElement('canvas'), n = 220, r = rand(91); c.width = c.height = n * 2; const q = c.getContext('2d'); q.scale(2, 2); q.fillRect(0, 0, n, n); q.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 900; i++) { q.globalAlpha = .25 + r() * .6; q.beginPath(); q.arc(r() * n, r() * n, .3 + r() * r() * 1.3, 0, 7); q.fill(); } root.style.setProperty('--grana', `url(${c.toDataURL()}) 0 0/${n}px`);
  }
  let att, vecchia = 0; addEventListener('resize', () => { clearTimeout(att); att = setTimeout(() => { if (root.clientWidth !== vecchia || !small) { vecchia = root.clientWidth; disponi(); } }, 120); });
  segna(); vecchia = root.clientWidth; disponi(); document.fonts.ready.then(disponi); $('#barra').classList.toggle('giu', scrollY > vh * .45);
  if (location.hash && location.hash !== '#prenota') { const t = $(location.hash); if (t) t.scrollIntoView(); }
  // per ponte.js: le nove finestre delle camere disegnate sulla facciata
  const camere = [...casa.querySelectorAll('path[fill="#2f4a78"]')].filter(p => { const b = p.getBBox(); return b.y < -60; });
  window.SF_MAPPA = { cambia, stagione, casa, camere, aggiorna() { if (root.clientWidth !== vecchia) { vecchia = root.clientWidth; disponi(); } } };
})();
