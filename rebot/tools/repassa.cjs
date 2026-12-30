// Repassa la pantalla que hi ha oberta i diu què s'hi veu malament: dibuixos en blanc, paraules partides, textos tallats, tapats, que surten de la
// seva targeta o que se'n munten un a sobre de l'altre, i coses fora de la pantalla. El fa servir play.cjs amb REBOT_REPASSA=<fitxer>.
module.exports = (page) => page.evaluate(() => {
  const L = [], W = innerWidth, H = innerHeight;
  const tot = document.createElement('style');
  tot.textContent = '*{pointer-events:auto !important}'; // perquè elementFromPoint digui què hi ha de debò a sobre
  document.head.append(tot);
  const nom = (e) => { const c = []; for (let n = e; n && n !== document.body && c.length < 4; n = n.parentElement) c.push(n.id ? '#' + n.id : n.tagName.toLowerCase() + (n.classList.length ? '.' + [...n.classList].join('.') : '')); return c.reverse().join(' > '); };
  const diu = (mena, e, text, mes = '') => L.push({ mena, on: nom(e), text: String(text).slice(0, 70), mes });
  const dalt = (r, e) => {
    const x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2;
    if (x < 0 || y < 0 || x >= W || y >= H) return false;
    const t = document.elementFromPoint(x, y);
    return Boolean(t && (t === e || e.contains(t) || t.contains(e)));
  };
  const veu = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.15) return false; } return true; };
  const textos = [], totes = [];
  const camina = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = camina.nextNode());) {
    const e = n.parentElement, t = n.nodeValue;
    if (!t.trim() || !e || /^(SCRIPT|STYLE|OPTION)$/.test(e.tagName) || !e.getClientRects().length) continue;
    const g = document.createRange(); g.selectNodeContents(n);
    const r = g.getBoundingClientRect();
    if (!r.width || !r.height || r.bottom <= 0 || r.top >= H || !veu(e)) continue;
    if (r.left < -1 || r.right > W + 1) { let desliza = false; for (let a = e; a; a = a.parentElement) if (/auto|scroll/.test(getComputedStyle(a).overflowX)) desliza = true; if (!desliza) diu('fora', e, t, `${Math.round(r.left)}..${Math.round(r.right)} de ${W}`); }
    // paraules partides
    for (const m of t.matchAll(/[^\s\u00a0\u200b]+/g)) {
      if (m[0].length < 2) continue;
      g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length);
      const q = [...g.getClientRects()].filter((c) => c.width > 0.5);
      if (q.length > 1 && q.some((c) => c.top > q[0].top + q[0].height * 0.5) && dalt(q[0], e) && !/[-–/·→]/.test(m[0].slice(1, -1))) diu('partida', e, m[0], t);
    }
    g.selectNodeContents(n);
    const linies = [...g.getClientRects()].filter((c) => c.width > 1);
    for (const c of linies) totes.push({ e, t, c });
    if (!linies.some((c) => dalt(c, e))) continue;
    // tallats per una caixa que no es desplaça, o fora de la targeta on són
    let mira = 0;
    for (let a = e; a && a !== document.body; a = a.parentElement) {
      const s = getComputedStyle(a), b = a.getBoundingClientRect();
      if (/auto|scroll/.test(s.overflowY + s.overflowX)) break;
      if (s.position === 'fixed' && a !== e) break;
      const alt = 0.3 * linies[0].height; // la caixa d'una línia és més alta que les lletres: a dalt i a baix es deixa aquest marge
      const surt = Math.max(b.left - r.left, r.right - b.right, b.top - r.top - alt, r.bottom - b.bottom - alt);
      if (/hidden|clip/.test(s.overflowX + s.overflowY)) { if (surt > 2.5) { diu('tallat', e, t, `${surt.toFixed(1)} px, per ${nom(a).split(' > ').pop()}`); break; } } else if (mira < 3 && surt > 3 && (a.tagName === 'BUTTON' || s.borderImageSource !== 'none' || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent')) && s.position !== 'absolute') { diu('surt', e, t, `${surt.toFixed(1)} px de ${nom(a).split(' > ').pop()}`); break; }
      mira++;
    }
    for (const c of linies) if (dalt(c, e)) textos.push({ e, t, c });
  }
  // textos muntats
  for (let i = 0; i < textos.length; i++) for (let j = i + 1; j < textos.length; j++) {
    const a = textos[i], b = textos[j]; if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const x = Math.min(a.c.right, b.c.right) - Math.max(a.c.left, b.c.left), y = Math.min(a.c.bottom, b.c.bottom) - Math.max(a.c.top, b.c.top);
    if (x > 2 && y > 0.38 * Math.min(a.c.height, b.c.height)) diu('muntats', a.e, `${a.t.trim().slice(0, 30)} / ${b.t.trim().slice(0, 30)}`, nom(b.e));
  }
  // textos tapats per un dibuix: a sobre de les lletres hi ha un punt ple d'una imatge o d'un canvas que no és del seu marc
  const fulls = new Map();
  const ple = (i, x, y) => {
    try {
      if (!fulls.has(i)) {
        let c = i;
        if (i.tagName === 'IMG') { c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); }
        fulls.set(i, { w: c.width, h: c.height, d: c.getContext('2d').getImageData(0, 0, c.width, c.height).data });
      }
      const f = fulls.get(i), r = i.getBoundingClientRect(), X = Math.floor(((x - r.left) / r.width) * f.w), Y = Math.floor(((y - r.top) / r.height) * f.h);
      return X >= 0 && Y >= 0 && X < f.w && Y < f.h && f.d[(Y * f.w + X) * 4 + 3] > 150;
    } catch (_) { return false; }
  };
  for (const { e, t, c } of totes) {
    let n = 0, lliures = 0, qui = null;
    for (let k = 1; k < 12; k++) {
      const x = c.left + (c.width * k) / 12, y = c.top + c.height * 0.55;
      for (const q of document.elementsFromPoint(x, y)) {
        if (q === e || e.contains(q)) { lliures++; break; }
        if (q.contains(e)) break;
        if (q.closest('.vel') !== e.closest('.vel')) break; // una finestra oberta a sobre de la pantalla de sota no compta
        if (/^(IMG|CANVAS)$/.test(q.tagName) && ple(q, x, y)) { n++; qui = q; break; }
      }
    }
    if (n && lliures) diu('tapat', e, t, `${n} de 11 punts, per ${nom(qui).split(' > ').slice(-2).join(' > ')}`);
  }
  // dibuixos en blanc
  for (const c of document.querySelectorAll('canvas')) {
    const r = c.getBoundingClientRect();
    if (!c.width || !r.width || !c.getClientRects().length || r.bottom <= 0 || r.top >= H || !veu(c)) continue;
    let hiHa = false;
    try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let k = 3; k < d.length; k += 4) if (d[k] > 8) { hiHa = true; break; } } catch (_) { hiHa = true; }
    if (!hiHa) diu('en blanc', c, `${Math.round(r.width)}x${Math.round(r.height)}`, c.classList.contains('arribant') ? 'arribant' : '');
  }
  for (const i of document.querySelectorAll('img')) if (i.getClientRects().length && !(i.complete && i.naturalWidth) && veu(i)) diu('en blanc', i, i.getAttribute('src') || 'sense src');
  // botons i caixes amb filet: el que hi ha a dins no l'ha de tocar, i en un botó ha de quedar al mig
  const U = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || Math.min(W, H * 0.62) / 360, regla = document.createElement('canvas').getContext('2d');
  const tinta = (e) => { // la caixa del que es veu de debò dins d'un element: les lletres (de la base al cap de les majúscules) i les icones
    const C = [];
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const p = n.parentElement; if (!n.nodeValue.trim() || !veu(p)) continue;
      const s = getComputedStyle(p), g = document.createRange(); g.selectNodeContents(n);
      regla.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const m = regla.measureText('H'), f = regla.measureText(n.nodeValue);
      for (const r of g.getClientRects()) if (r.width > 1) { const base = r.top + (r.height * f.fontBoundingBoxAscent) / (f.fontBoundingBoxAscent + f.fontBoundingBoxDescent); C.push({ l: r.left, r: r.right, t: base - m.actualBoundingBoxAscent, b: base, text: n.nodeValue.trim(), abs: s.position === 'absolute' || getComputedStyle(p.parentElement).position === 'absolute' && p.parentElement !== e }); }
    }
    for (const c of e.querySelectorAll('canvas:not(.marc)')) {
      const r = c.getBoundingClientRect(); if (!r.width || !c.width || !veu(c)) continue;
      let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
      try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 110) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } } catch (_) { continue; }
      if (x1 < 0) continue;
      const kx = r.width / c.width, ky = r.height / c.height;
      C.push({ l: r.left + x0 * kx, r: r.left + (x1 + 1) * kx, t: r.top + y0 * ky, b: r.top + (y1 + 1) * ky, text: '(icona)', abs: getComputedStyle(c).position === 'absolute' });
    }
    for (const c of e.querySelectorAll('.marca-anunci')) { const r = c.getBoundingClientRect(); if (r.width && veu(c)) C.push({ l: r.left, r: r.right, t: r.top, b: r.bottom, text: '(anunci)', abs: getComputedStyle(c).position === 'absolute' }); }
    return C;
  };
  for (const cv of document.querySelectorAll('canvas.marc')) {
    const e = cv.parentElement, r = e.getBoundingClientRect();
    if (!cv.fil || !r.width || r.bottom <= 0 || r.top >= H || !veu(e) || !(e.tagName === 'BUTTON' || e.classList.contains('casella-premi')) || r.width > 0.62 * W || r.height > 90 * U) continue;
    if (/fila|targeta|carta|tasca|peca|figura/.test(e.className) && e.tagName === 'BUTTON' && !/boto/.test(e.className)) continue;
    const C = tinta(e), z = r.width / (e.offsetWidth || r.width); if (!C.length || !dalt(r, e)) continue;
    const f = cv.fil * U * z;
    for (const c of C) {
      const d = { esquerra: c.l - r.left - f, dreta: r.right - f - c.r, dalt: c.t - r.top - f, baix: r.bottom - f - c.b };
      for (const k in d) if (d[k] < 1.6 * U) diu('apretat', e, c.text, `${(d[k] / U).toFixed(1)} u per ${k}`);
    }
    const Q = e.classList.contains('amb-n') ? C : C.filter((c) => !c.abs); if (!Q.length || !/boto|casella-premi/.test(e.className)) continue;
    const x = (Math.min(...Q.map((c) => c.l)) + Math.max(...Q.map((c) => c.r)) - r.left - r.right) / 2, y = (Math.min(...Q.map((c) => c.t)) + Math.max(...Q.map((c) => c.b)) - r.top - r.bottom) / 2;
    if (Math.abs(x) > 2.4 * U || Math.abs(y) > 1.5 * U) diu('descentrat', e, Q.map((c) => c.text).join(' '), `${(x / U).toFixed(1)}, ${(y / U).toFixed(1)} u`);
  }
  tot.remove();
  return L;
});
