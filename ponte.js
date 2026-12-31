// Una pagina sola: di giorno la mappa dipinta, di notte il rifugio in 3D dove si sceglie il letto.
(() => {
  const M = window.SF_MAPPA, root = document.documentElement, $ = q => document.querySelector(q), casa = $('#prenota'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const fuori = [$('.salta'), $('#barra'), $('#main'), $('body>footer')], EN = { inverno: 'winter', estate: 'summer' }, IT = { winter: 'inverno', summer: 'estate' };
  const veli = [0, 1, 2].map(() => { const v = document.createElement('i'); v.className = 'velo'; return v; }), luci = document.createElement('div'); luci.id = 'luci'; document.body.append(...veli, luci); // figli diretti di body: solo così l'ombra tinge la mappa
  // profilo a torri, come il Pomagagnon: ogni velo ha il suo
  const cresta = seme => { const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647; let seed = seme, x = 0, p = '0 9%'; while (x < 100) { const largo = .5 + r() * 2.6, alto = r() * r() * 7 + (r() < .22 ? 0 : 3); p += `,${x.toFixed(1)}% ${(10 - alto).toFixed(1)}%,${Math.min(x + largo * .45, 100).toFixed(1)}% ${(9.4 - alto).toFixed(1)}%`; x += largo; } return `polygon(${p},100% 7%,100% 100%,0 100%)`; };
  veli.forEach((v, i) => { v.style.clipPath = cresta(4211 + i * 977); });
  const pausa = ms => new Promise(r => setTimeout(r, ms));
  let aperta = false, occupato = false, mia = false, meta = null, daDove = null, carico = null;

  // il 3D pesa 1,7 MB: si scarica solo quando qualcuno si avvicina ai letti
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Non trovo ' + src)); document.head.append(s); });
  const prepara = () => carico || (carico = script('assets/rilievo.js').then(() => script('assets/prenota.js')).then(() => SF_PRENOTA.prepara()).catch(e => { carico = null; throw e; }));
  const annusa = e => { if (e.target.closest?.('[data-prenota]')) prepara().catch(() => { }); };
  for (const t of ['pointerover', 'focusin', 'touchstart']) document.addEventListener(t, annusa, { passive: true });
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); prepara().catch(() => { }); } }).observe($('#letti .tovaglia'));

  // l'ombra della sera sale dalla valle; al mattino il sole parte dalle cime e la spinge giù
  function ombra(cala) {
    veli.forEach(v => v.classList.add('su'));
    const passi = cala ? [[0, 1050, 260], [1, 1000, 130], [2, 950, 0]] : [[0, 1100, 0], [1, 1050, 200], [2, 900, 560]];
    return Promise.all(passi.map(([i, duration, delay]) => veli[i].animate({ translate: cala ? ['0 0', '0 102%'] : ['0 102%', '0 0'] }, { duration, delay, fill: 'both', easing: cala ? 'cubic-bezier(.5,0,.3,1)' : 'cubic-bezier(.45,.05,.4,1)' }).finished));
  }
  const via = () => veli.forEach(v => { v.getAnimations().forEach(a => a.cancel()); v.classList.remove('su'); });
  function accendi() { // le finestre dipinte restano accese sopra l'ombra
    const s = M.casa.querySelector('svg'), b = s.getBoundingClientRect(); luci.textContent = ''; if (b.bottom < 0 || b.top > innerHeight) return;
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); c.setAttribute('viewBox', s.getAttribute('viewBox')); c.style.cssText = `left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`;
    M.camere.forEach((p, i) => { const q = p.cloneNode(); q.setAttribute('fill', '#ffc46e'); q.removeAttribute('class'); c.append(q); q.animate({ opacity: [0, 1] }, { duration: 60, delay: 420 + (i * 5 % 9) * 85, fill: 'both' }); }); luci.append(c);
  }

  async function apri(o, el) {
    if (aperta || occupato) return; occupato = aperta = true; daDove = el || null;
    fuori.forEach(e => { e.inert = true; }); root.classList.add('notte-aperta');
    try {
      const pronto = prepara();
      if (!calm.matches) { accendi(); const buio = ombra(false); await Promise.all([pronto, buio]); } else await pronto;
      casa.classList.add('aperta'); SF_PRENOTA.apri({ stagione: EN[M.stagione()], ...o });
      if (!calm.matches) await casa.animate({ opacity: [0, 1] }, { duration: 450 }).finished;
      root.classList.add('notte-piena'); luci.textContent = '';
    } catch (err) { console.error(err); aperta = false; casa.classList.remove('aperta'); luci.textContent = ''; via(); root.classList.remove('notte-aperta'); fuori.forEach(e => { e.inert = false; }); }
    occupato = false; if (aperta && location.hash !== '#prenota') chiudi();
  }
  async function chiudi() {
    if (!aperta || occupato) return; occupato = true;
    const s = SF_PRENOTA.stato(), dove = meta; meta = null; SF_PRENOTA.chiudi(); root.classList.remove('notte-piena');
    if (s.notti && IT[s.stagione] !== M.stagione()) await M.cambia(IT[s.stagione], true);
    segna(); if (!calm.matches) await casa.animate({ opacity: [1, 0] }, { duration: 280, fill: 'forwards' }).finished;
    casa.classList.remove('aperta'); casa.getAnimations().forEach(a => a.cancel()); root.classList.remove('notte-aperta'); fuori.forEach(e => { e.inert = false; }); M.aggiorna();
    if (dove) $('#' + dove).scrollIntoView({ behavior: 'instant' }); await pausa(calm.matches ? 0 : 60);
    if (!calm.matches) await ombra(true); via();
    aperta = occupato = false; const f = dove ? $('#' + dove + ' h2') : daDove; if (f) { if (dove) f.tabIndex = -1; f.focus({ preventScroll: true }); }
    if (location.hash === '#prenota') apri({});
  }
  // chi esce con dei letti scelti li ritrova: sul bottone e nelle finestre del rifugio dipinto
  function segna() {
    const s = SF_PRENOTA.stato(), c = $('#cta'); c.classList.toggle('sospesa', s.letti > 0); const n = `${s.letti} ${s.letti === 1 ? 'letto' : 'letti'}`; c.innerHTML = s.letti ? `<span>Riprendi: </span>${n}` : 'Prenota'; s.letti ? c.setAttribute('aria-label', 'Riprendi: ' + n) : c.removeAttribute('aria-label');
    M.camere.forEach((p, i) => { const su = i < s.camere; p.classList.toggle('accesa', su); for (const t of [p.nextElementSibling, p.nextElementSibling?.nextElementSibling]) if (t?.getAttribute('fill') === '#c4232f') t.classList.toggle('tenda', su); });
  }

  const esci = dove => { meta = dove || null; if (mia) { mia = false; history.back(); } else { history.replaceState(null, '', location.pathname + location.search); chiudi(); } };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-prenota],[data-esci]'); if (!a || e.ctrlKey || e.metaKey) return; e.preventDefault(); if (occupato) return;
    if (a.matches('[data-esci]')) return esci(a.dataset.esci);
    const d = a.dataset; history.pushState(null, '', '#prenota'); mia = true; apri({ stanza: d.stanza, pasti: d.pasti, volo: 'volo' in d }, a);
  });
  addEventListener('popstate', () => { if (location.hash === '#prenota') { mia = true; apri({}); } else { mia = false; chiudi(); } });
  addEventListener('keydown', e => { if (e.key !== 'Escape' || !aperta || occupato || casa.classList.contains('flying')) return; if (!SF_PRENOTA.indietro()) esci(); });
  if (location.hash === '#prenota') apri({});
})();
