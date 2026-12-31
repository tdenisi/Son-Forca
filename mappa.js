// La pagina è la pista Rio Gere: scorrere in giù è scendere, scorrere in su è risalire in seggiovia.
(() => {
  const S = window.SCENA, A = window.DISEGNI, root = document.documentElement, $ = q => document.querySelector(q);
  const mondo = $('#mondo'), main = $('#main'), calm = matchMedia('(prefers-reduced-motion: reduce)');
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
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); const boscoBox = el('div'), seggiole = el('div');
  const g = (inner, vb, w, h) => `<svg viewBox="${vb}" width="${w}" height="${h}">${inner}</svg>`;
  const casa = el('div', g(A.hut, '-280 -260 640 397', 640, 397)), arrivo = el('div', g(A.top, '-80 -80 160 90', 160, 90)), partenza = el('div', g(A.top, '-80 -80 160 90', 160, 90));
  const auto = el('div', g([[0, 0, 0], [46, 4, 1], [94, 1, 2], [20, 32, 3], [68, 34, 0], [150, 30, 1], [140, 4, 2]].map(([x, y, i]) => `<g transform="translate(${x} ${y})">${A.cars[i]}</g>`).join(''), '-24 -26 200 74', 200, 74));
  const omino = el('div', '<svg class="w" viewBox="-32 -40 64 64" width="64" height="64"><g>' + A.skier + '</g></svg><svg class="e" viewBox="-32 -40 64 64" width="64" height="64"><g>' + A.walker + '</g></svg><b></b>'); omino.id = 'omino';
  const passeggero = el('div', '<svg viewBox="-32 -40 64 64" width="64" height="64">' + A.chair + A.rider + '</svg><b></b>', 'via'); passeggero.id = 'passeggero';
  omino.querySelectorAll('svg').forEach(s => { s.style.cssText = 'position:absolute;left:-32px;top:-52px;transform-origin:50% 80%'; }); passeggero.firstChild.style.cssText = 'position:absolute;left:-32px;top:-10px';
  mondo.append(cielo, terra, svg, boscoBox, seggiole, casa, arrivo, partenza, auto, omino, passeggero);

  let vw, vh, sx, sy, off, mapW, mapH, hero0, small, track, lift, tiles = [], rects = [], partMin = 0;
  const X = x => x * sx, Y = y => y <= SEAM ? off + (y - TOP) * sx : off + (SEAM - TOP) * sx + (y - SEAM) * sy;

  function disponi() {
    vw = root.clientWidth; vh = innerHeight; small = vw <= 820;
    sx = small ? .66 : Math.max(vw / W, .8); mapW = W * sx;
    off = Math.max((small ? (vh < 700 ? .53 : .57) : .74) * vh + TOP * sx, -20);
    const cima = $('#cima'), att = cima.querySelector('.attacco');
    hero0 = small ? clamp(X(385) - vw / 2, 0, mapW - vw) : (mapW - vw) / 2;
    // testo d'apertura: sulla neve, sotto il rifugio nel telefono e accanto alla seggiovia sul computer
    const ay = small ? Y(78) : Math.min(Y(-150), vh - att.offsetHeight - 36);
    att.style.top = ay + 'px'; att.style.left = small ? '20px' : clamp(X(905) - hero0, 0, vw - att.offsetWidth - 40) + 'px';
    cima.style.height = Math.max(Y(SEAM), ay + att.offsetHeight + (small ? .5 * vh : 60)) + 'px';
    for (const s of main.querySelectorAll('section:not(.cima)')) s.className = small ? 'cartello' : '';
    const scala = () => {
    mapH = main.offsetHeight; sy = (mapH - (off + (SEAM - TOP) * sx)) / (END - SEAM);
    partMin = small ? ay + att.offsetHeight + 40 : Y(98);

    lift = S.lift.map(p => [X(p[0]), Y(p[2]) - 34 * sx, Y(p[1])]).sort((a, b) => a[1] - b[1]);
    const pts = S.px.filter(p => Y(p[1]) >= partMin).map(p => [X(p[0]), Y(p[1]), p[2]]);
    track = traccia(pts); }; scala();

    if (!small) for (const s of main.querySelectorAll('section:not(.cima)')) { // il testo va dal lato libero dalla pista e dal cavo
      const t = s.querySelector('.testo'), y0 = s.offsetTop + t.offsetTop - 20, y1 = y0 + t.offsetHeight + 40, w = t.offsetWidth, pad = vw * .065;
      const gap = left => { const a = left + hero0, b = a + w; let m = 1e9; const f = (x, r) => { m = Math.min(m, (x < a ? a - x : x > b ? x - b : -Math.min(x - a, b - x)) - r); }; track.p.forEach(p => { if (p[1] > y0 && p[1] < y1) f(p[0], 46 * sx); }); for (let y = y0; y < y1; y += 40) f(sulCavo(y), 34 * sx); return m; };
      const l = gap(pad), r = gap(vw - pad - w); if (r > l) s.classList.add('destra'); if (Math.max(l, r) < -20) s.classList.add('cartello');
    }
    scala();
    rects = small ? [att] : [att, ...main.querySelectorAll('section:not(.cima) .testo')];
    rects = rects.map(t => { const b = t.getBoundingClientRect(); return [b.left + hero0 - 30, b.top + scrollY - 26, b.right + hero0 + 34, b.bottom + scrollY + 22]; });

    mondo.style.width = mapW + 'px'; mondo.style.height = mapH + 'px';
    const put = (e, x, y, k, ox, oy) => { e.style.transform = `translate(${x - ox * k}px,${y - oy * k}px) scale(${k})`; e.style.transformOrigin = '0 0'; };
    const seam = Y(SEAM); cielo.style.cssText = `width:${mapW}px;height:${seam - off}px;top:${off}px`; terra.style.cssText = `width:${mapW}px;height:${mapH - seam + 1}px;top:${seam - .5}px`;
    put(casa, X(376), Y(6), .74 * sx, 280, 260); const a = lift[0], b = lift[lift.length - 1];
    put(arrivo, a[0] + 4 * sx, a[2] + 6, .95 * sx, 80, 80); put(partenza, b[0] + 4 * sx, b[2] + 8, 1.15 * sx, 80, 80); put(auto, b[0] + (small ? -90 : 120) * sx, b[2] + (small ? 90 : 60) * sx, 1.2 * sx, 24, 26);
    linee(); piantaBosco(); giostra(); sfondi(); posiziona(true);
  }
  const sulCavo = y => { let i = 1; while (i < lift.length - 1 && lift[i][1] < y) i++; const a = lift[i - 1], b = lift[i]; return a[0] + (b[0] - a[0]) * clamp((y - a[1]) / (b[1] - a[1] || 1), 0, 1); };

  // d'inverno curve larghe da bordo a bordo, d'estate il sentiero segue la linea
  function traccia(pts) {
    const inv = stagione() === 'inverno', p = []; let s = 0; const Lc = 210 * sx, amp = (inv ? 30 : 7) * sx;
    pts.forEach((q, i) => { const a = pts[Math.max(i - 2, 0)], b = pts[Math.min(i + 2, pts.length - 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; if (i) s += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]); const o = Math.sin(s / Lc * 2 * Math.PI) * amp * Math.min(1, s / Lc, (pts.length - i) / 12); p.push([q[0] - dy / l * o, q[1] + dx / l * o, q[2]]); });
    let len = 0; const at = p.map((q, i) => (len += i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0)); return { p, at, len };
  }
  function linee() {
    svg.setAttribute('width', mapW); svg.setAttribute('height', mapH); const inv = stagione() === 'inverno', d = 'M' + track.p.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
    const cavo = o => 'M' + lift.map(p => (p[0] + o).toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), o = 17 * sx;
    const piloni = lift.slice(1, -1).filter((_, i) => i % 2 === 0).map(p => `M${p[0]} ${p[2] + 4}V${p[1] - 5}M${p[0] - o - 5} ${p[1]}H${p[0] + o + 5}`).join('');
    svg.innerHTML = (inv ? `<g fill="none" stroke="#5f8fcb" stroke-width="${Math.max(1.6, 2 * sx)}" stroke-dasharray="${track.len} ${track.len}" stroke-dashoffset="${track.len}" id="solchi"><path d="${d}"/><path d="${d}" transform="translate(${6 * sx} ${2 * sx})"/></g>`
      : `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${9 * sx + 2.6}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#ecdcb4" stroke-width="${9 * sx}" stroke-linecap="round"/>`)
      + `<path d="${piloni}" stroke="${INK}" stroke-width="${6 * sx}" fill="none"/><path d="${piloni}" stroke="#9aa8b8" stroke-width="${3 * sx}" fill="none"/><path d="${cavo(-o)}${cavo(o)}" fill="none" stroke="${INK}" stroke-width="1.4"/>`;
  }

  // gli alberi lasciano una radura attorno ai testi, a qualsiasi larghezza di schermo
  const occhio = new IntersectionObserver(es => es.forEach(e => { const t = e.target; if (e.isIntersecting) dipingi(t); else if (t.width) t.width = t.height = 0; }), { rootMargin: '900px 0px' });
  function piantaBosco() {
    occhio.disconnect(); boscoBox.textContent = ''; const TH = 640, n = Math.ceil(mapH / TH), T = S.trees; tiles = Array.from({ length: n }, () => []);
    const r = rand(77), keep = clamp(sy / sx * 1.05, .55, 1);
    for (let i = 0; i < T.length; i += 3) {
      const x = X(T[i]), y = Y(T[i + 1]), code = T[i + 2], abete = code >= 100, k = (code % 100) / 100 * sx * (abete ? 1.12 : 1), h = (abete ? 70 : 20) * k, u = r(); if (u > keep) continue;
      if (rects.some(q => x > q[0] - 12 * k && x < q[2] + 12 * k && y > q[1] && y - h < q[3])) continue;
      const v = [x, y, k, abete ? (u * 7.3 % 1 < .2 ? 'larice' : 'abete') : 'mugo', (u * 9973 | 0)];
      for (let t = Math.max(0, Math.floor((y - h - 14) / TH)); t <= Math.min(n - 1, Math.floor((y + 12) / TH)); t++) tiles[t].push(v);
    }
    tiles.forEach((_, i) => { const c = document.createElement('canvas'); c.width = c.height = 0; c.dataset.i = i; c.style.cssText = `position:absolute;left:0;top:${i * TH}px;width:${mapW}px;height:${TH}px`; boscoBox.append(c); occhio.observe(c); });
  }
  function dipingi(c) {
    if (c.width) return; const dpr = Math.min(devicePixelRatio || 1, 1.6), i = +c.dataset.i, B = bosco(stagione()); c.width = mapW * dpr; c.height = 640 * dpr;
    const q = c.getContext('2d'); q.scale(dpr, dpr); q.translate(0, -i * 640); for (const [x, y, k, t, n] of tiles[i]) { const s = B[t][n % B[t].length]; q.drawImage(s, x - 28 * k, y - 76 * k, 74 * k, 84 * k); }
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
  function sfondi() { const s = stagione(); const a = `assets/hero-${s}.webp`, b = `assets/slope-${s}.webp`; if (cielo.getAttribute('src') !== a) { cielo.src = a; terra.src = b; } }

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
    const guarda = su ? lx : x, vuoi = small ? (scrollY < vh * .35 ? hero0 : clamp(guarda - vw / 2, 0, mapW - vw)) : hero0; cam = cam === null || subito || calm.matches ? vuoi : cam + (vuoi - cam) * .1; if (Math.abs(vuoi - cam) < .3) cam = vuoi;
    mondo.style.transform = `translate3d(${-cam}px,0,0)`;
    return pos !== meta || cam !== vuoi;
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
  const carica = s => Promise.all(['hero', 'slope'].map(n => { const i = new Image(); i.src = `assets/${n}-${s}.webp`; return i.decode().catch(() => { }); }));
  function cambia(s, subito) {
    if (s === stagione()) return Promise.resolve(); const m = scrollY + vh / 2, sez = [...main.querySelectorAll('section')].find(e => e.offsetTop + e.offsetHeight > m) || main.lastElementChild, k = (m - sez.offsetTop) / sez.offsetHeight;
    const fai = () => { root.dataset.s = s; segna(); disponi(); if (scrollY > 40) scrollTo(0, sez.offsetTop + k * sez.offsetHeight - vh / 2); ultimo = scrollY; su = false; posiziona(true); boscoBox.querySelectorAll('canvas').forEach(c => { const t = c.offsetTop; if (t < scrollY + vh + 600 && t + 640 > scrollY - 600) dipingi(c); }); };
    return carica(s).then(() => { if (subito || !document.startViewTransition || calm.matches) return fai(); root.classList.toggle('nevica', s === 'inverno'); document.startViewTransition(fai); });
  }
  bottoni.forEach(b => b.addEventListener('click', () => cambia(b.dataset.s)));

  let att, vecchia = 0; addEventListener('resize', () => { clearTimeout(att); att = setTimeout(() => { if (root.clientWidth !== vecchia || !small) { vecchia = root.clientWidth; disponi(); } }, 120); });
  segna(); vecchia = root.clientWidth; disponi(); document.fonts.ready.then(disponi); $('#barra').classList.toggle('giu', scrollY > vh * .45);
  if (location.hash && location.hash !== '#prenota') { const t = $(location.hash); if (t) t.scrollIntoView(); }
  // per ponte.js: le nove finestre delle camere disegnate sulla facciata
  const camere = [...casa.querySelectorAll('path[fill="#2f4a78"]')].filter(p => { const b = p.getBBox(); return b.y < -60; });
  window.SF_MAPPA = { cambia, stagione, casa, camere, aggiorna() { if (root.clientWidth !== vecchia) { vecchia = root.clientWidth; disponi(); } } };
})();
