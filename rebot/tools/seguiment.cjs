// Genera seguiment/index.html a partir de seguiment/fases.json.
// Ús: node tools/seguiment.cjs
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'seguiment');
const d = JSON.parse(fs.readFileSync(path.join(dir, 'fases.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// fases.json té tres parts: `pla` (les fases de millora, numerades des de l'1),
// `idees` (l'última fase, sempre oberta) i `base` (les fases ja tancades de la versió de partida).
// Si hi ha `pausa`, és el que diu la capçalera mentre el treball està aturat.
// `plegades`: quantes fases, des de la primera, són de plans ja acabats. Van plegades a sota, i a dalt queda el pla d'ara.
// `tira`, en una fase: la imatge amb totes les seves captures; cada captura hi té el seu tros (`x` i `w`). La fa tools/tires.py.
// `bloc`, en una fase, és el títol del grup que comença. `decisions`: el que falta decidir, amb una proposta.
const ESTAT = { fet: 'Fet', en_curs: 'En curs', pendent: 'Pendent', viu: 'Sempre oberta' };
const fetes = d.pla.filter((f) => f.estat === 'fet').length;
const total = d.pla.length;
const actual = d.pla.findIndex((f) => f.estat === 'en_curs');
const seguent = d.pla.findIndex((f) => f.estat === 'pendent');
const lower = (t) => t.charAt(0).toLowerCase() + t.slice(1);

// Un punt d'una llista és un text, o { text, fonts: [[nom, adreça], …] } si diu d'on surt
const punt = (x) => (typeof x === 'string' ? esc(x) : !x.fonts ? esc(x.text) : `${esc(x.text)} <span class="fonts">${x.fonts.map(([nom, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(nom)}</a>`).join(' · ')}</span>`);
const llista = (items, cls, titol) => (items && items.length ? `${titol ? `
      <p class="etq">${titol}</p>` : ''}
      <ul class="${cls}">${items.map((x) => `
        <li>${punt(x)}</li>`).join('')}
      </ul>` : '');

// Quant fa una captura (JPEG o PNG), perquè la pàgina li guardi el lloc abans que arribi
const mida = (fitxer) => {
  const b = fs.readFileSync(path.join(dir, fitxer));
  if (b[0] === 0x89) return ` width="${b.readUInt32BE(16)}" height="${b.readUInt32BE(20)}"`;
  for (let i = 2; b[0] === 0xff && b[1] === 0xd8 && i < b.length - 9; i += 2 + b.readUInt16BE(i + 2)) {
    if (b[i] !== 0xff) break;
    if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc3) return ` width="${b.readUInt16BE(i + 7)}" height="${b.readUInt16BE(i + 5)}"`;
  }
  return '';
};

// Les captures de les fases antigues són totes en una tira (vegeu tools/tires.py): cada una n'és un tros
const tros = (f, c) => {
  const k = 320 / f.tira.h;
  return `<div class="tros" role="img" aria-label="${esc(c.peu)}" style="width:${Math.round(c.w * k)}px;background-image:url('${esc(f.tira.fitxer)}');background-position-x:${-Math.round(c.x * k * 100) / 100}px"></div>`;
};
const captures = (f) => (f.captures && f.captures.length ? `
      <div class="captures">${f.captures.map((c) => `
        <figure>
          ${f.tira ? tros(f, c) : `<img src="${esc(c.fitxer)}" alt="${esc(c.peu)}"${mida(c.fitxer)} loading="lazy">`}
          <figcaption>${esc(c.peu)}</figcaption>
        </figure>`).join('')}
      </div>` : '');

// Les fases fetes es pleguen, perquè la que està en curs es vegi de seguida
const fase = (f, n, id = '') => {
  const cos = `${llista(f.fet, 'fet', f.estat === 'en_curs' ? 'Fet' : '')}${llista(f.falta, 'falta', 'Falta')}${llista(f.inclou, 'inclou', '')}${captures(f)}`;
  const n_fet = (f.fet || []).length;
  const n_cap = (f.captures || []).length;
  return `
    <li class="fase ${f.estat}"${id ? ` id="${id}"` : ''}>
      <div class="cap">
        <span class="num">${n}</span>
        <h3>${esc(f.nom)}</h3>${f.versio ? `
        <span class="versio">v${esc(f.versio)}</span>` : ''}
        <span class="estat">${ESTAT[f.estat]}</span>
      </div>
      <p class="resum">${esc(f.resum)}</p>${f.estat === 'fet' && cos ? `
      <details class="detall">
        <summary>Què s'ha fet${n_cap ? ` i ${n_cap} captures` : ''}</summary>${cos}
      </details>` : cos}
    </li>`;
};

const idees = (f, n) => `
    <li class="fase viu">
      <div class="cap">
        <span class="num">${n}</span>
        <h3>${esc(f.nom)}</h3>
        <span class="estat">${ESTAT.viu}</span>
      </div>
      <p class="resum">${esc(f.resum)}</p>${f.grups.map((g) => `
      <details class="detall">
        <summary>${esc(g.titol)} (${g.items.length})</summary>${llista(g.items, 'idees')}
      </details>`).join('')}
    </li>`;

const velles = d.plegades || 0;
const numerada = (f, i) => `${f.bloc ? `
    <li class="grup"><h3>${esc(f.bloc)}</h3></li>` : ''}${fase(f, i + 1, `fase-${i + 1}`)}`;
const decisions = d.decisions && d.decisions.length ? `
  <section class="bloc" aria-labelledby="decidir">
    <h2 id="decidir">Per decidir</h2>
    <ol class="decisions">${d.decisions.map((x) => `
      <li><b>${esc(x.nom)}</b> ${punt(x)}</li>`).join('')}
    </ol>
  </section>` : '';

const html = `<!DOCTYPE html>
<html lang="ca">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Seguiment de Rebot</title>
<meta name="claude:search" content="Seguiment del desenvolupament de Rebot, un joc roguelike per a Android. Mostra el pla de millora amb l'estat de cada fase, què s'ha fet, què falta, captures de pantalla del joc i una llista viva d'idees. Pàgina fosca d'una sola columna, amb l'estil de tinta del joc.">
<style>
  /* La mateixa lletra que el joc */
  @font-face { font-family: 'Rebot Tinta'; src: url('lletra/RebotTinta.woff2') format('woff2'); font-display: swap; }
  @font-face { font-family: 'Rebot Text'; font-weight: 400 500; src: url('lletra/RebotText-500.woff2') format('woff2'); font-display: swap; }
  @font-face { font-family: 'Rebot Text'; font-weight: 600 700; src: url('lletra/RebotText-700.woff2') format('woff2'); font-display: swap; }
  :root {
    /* Una sola columna de lectura sobre fons de tinta; l'estat de cada fase es veu al número i a l'etiqueta. */
    color-scheme: dark;
    --fons: #131216;
    --panell: #1c1b21;
    --ratlla: #35333b;
    --text: #e8e1d2;
    --apagat: #9d978b;
    --brasa: #ff6a3d;
    --esperit: #62eaff;
    --or: #f4bb45;
    --titol: 'Rebot Tinta', 'Rebot Text', system-ui, sans-serif;
    --cos: 'Rebot Text', system-ui, -apple-system, 'Segoe UI', sans-serif;
  }
  * { box-sizing: border-box; }
  html { background: var(--fons); }
  body { margin: 0; background: var(--fons); color: var(--text); font-family: var(--cos); font-size: 16px; line-height: 1.5; }
  main { max-width: 760px; margin: 0 auto; padding: 28px 18px 48px; display: flex; flex-direction: column; gap: 22px; }
  header { display: flex; flex-direction: column; gap: 10px; }
  h1 { font-family: var(--titol); font-weight: 400; font-size: 56px; line-height: 1; margin: 0; letter-spacing: 0.5px; }
  .sub { margin: 0; color: var(--apagat); max-width: 56ch; }
  .progres { display: flex; flex-direction: column; gap: 8px; padding: 14px 16px; background: var(--panell); border: 1px solid var(--ratlla); border-radius: 10px; }
  .progres .linia { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; font-weight: 500; }
  .progres .linia span:last-child { color: var(--apagat); font-weight: 400; font-variant-numeric: tabular-nums; }
  .barra { height: 8px; background: #26252c; border-radius: 99px; overflow: hidden; display: flex; }
  .barra i { display: block; height: 100%; background: var(--esperit); }
  .barra b { display: block; height: 100%; background: var(--brasa); opacity: 0.85; }
  a.jugar { align-self: flex-start; color: var(--fons); background: var(--esperit); text-decoration: none; font-weight: 600; padding: 9px 16px; border-radius: 8px; }
  a.jugar:focus-visible { outline: 2px solid var(--text); outline-offset: 2px; }
  ol.fases { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
  .fase { background: var(--panell); border: 1px solid var(--ratlla); border-radius: 10px; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
  .fase.pendent { background: transparent; }
  .fase.en_curs { border-color: var(--brasa); }
  .cap { display: flex; align-items: center; gap: 12px; }
  .num { flex: none; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; font-weight: 600; font-size: 14px; background: #2a2930; color: var(--apagat); font-variant-numeric: tabular-nums; }
  .fet .num { background: var(--esperit); color: var(--fons); }
  .en_curs .num { background: var(--brasa); color: var(--fons); }
  section.bloc { display: flex; flex-direction: column; gap: 12px; }
  h2 { font-family: var(--titol); font-weight: 400; font-size: 32px; line-height: 1.1; margin: 0; }
  .nota { margin: 0; color: var(--apagat); max-width: 62ch; }
  h3 { font-size: 18px; font-weight: 600; margin: 0; flex: 1; min-width: 0; text-wrap: balance; }
  .pendent h3 { font-weight: 500; }
  .versio { flex: none; font-size: 13px; color: var(--apagat); font-variant-numeric: tabular-nums; }
  .etq { margin: 4px 0 0; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--apagat); }
  ul.falta, ul.inclou, ul.idees { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 4px; }
  ul.falta li::marker { color: var(--brasa); }
  ul.inclou { color: var(--apagat); }
  ul.idees li::marker { color: var(--or); }
  .fonts { display: block; font-size: 14px; color: var(--apagat); }
  .fonts a { color: var(--esperit); text-underline-offset: 3px; }
  .fonts a:focus-visible { outline: 2px solid var(--esperit); outline-offset: 2px; }
  .grup { margin-top: 14px; }
  .grup:first-child { margin-top: 0; }
  .grup h3 { font-family: var(--titol); font-weight: 400; font-size: 24px; line-height: 1.15; }
  ol.decisions { margin: 0; padding-left: 22px; display: flex; flex-direction: column; gap: 12px; max-width: 66ch; }
  ol.decisions li::marker { color: var(--brasa); font-weight: 600; }
  ol.decisions b { display: block; font-weight: 600; }
  .fase.viu { border-color: var(--or); }
  .viu .num { background: var(--or); color: var(--fons); }
  .viu .estat { border-color: var(--or); color: var(--or); }
  .viu .resum { color: var(--text); }
  .progres a { color: inherit; text-decoration: underline; text-decoration-color: var(--brasa); text-underline-offset: 4px; }
  .progres a:focus-visible { outline: 2px solid var(--esperit); outline-offset: 2px; }
  .fase { scroll-margin-top: 12px; }
  details.detall { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
  details.detall > summary { cursor: pointer; color: var(--esperit); font-size: 14px; font-weight: 500; padding: 2px 0; width: fit-content; }
  details.detall > summary:focus-visible { outline: 2px solid var(--esperit); outline-offset: 2px; }
  details.detall[open] > summary { margin-bottom: 8px; }
  details.detall > ul { margin-bottom: 8px; }
  details.base { border: 1px solid var(--ratlla); border-radius: 10px; }
  details.base > summary { cursor: pointer; padding: 14px 16px; display: flex; align-items: center; gap: 12px; list-style: none; }
  details.base > summary::-webkit-details-marker { display: none; }
  details.base > summary::before { content: ''; flex: none; width: 8px; height: 8px; border-right: 2px solid var(--apagat); border-bottom: 2px solid var(--apagat); transform: rotate(-45deg); transition: transform 0.15s ease; }
  details.base[open] > summary::before { transform: rotate(45deg); }
  details.base > summary:focus-visible { outline: 2px solid var(--esperit); outline-offset: 2px; border-radius: 10px; }
  details.base summary b { font-weight: 600; font-size: 18px; flex: 1; }
  details.base summary span { flex: none; font-size: 13px; font-weight: 500; padding: 2px 10px; border-radius: 99px; border: 1px solid var(--esperit); color: var(--esperit); }
  details.base .dins { padding: 0 16px 16px; display: flex; flex-direction: column; gap: 12px; }
  @media (prefers-reduced-motion: reduce) { details.base > summary::before { transition: none; } }
  .estat { flex: none; font-size: 13px; font-weight: 500; padding: 2px 10px; border-radius: 99px; border: 1px solid var(--ratlla); color: var(--apagat); }
  .fet .estat { border-color: var(--esperit); color: var(--esperit); }
  .en_curs .estat { border-color: var(--brasa); color: var(--brasa); }
  .resum { margin: 0; color: var(--apagat); }
  .fet .resum, .en_curs .resum { color: var(--text); }
  ul.fet { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 4px; color: var(--text); }
  ul.fet li::marker { color: var(--esperit); }
  .captures { display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 6px; min-width: 0; }
  figure { margin: 0; flex: none; scroll-snap-align: start; display: table; }
  figure img { height: 320px; width: auto; border-radius: 8px; border: 1px solid var(--ratlla); background: #0b0b0e; display: block; }
  figure .tros { height: 320px; background-size: auto 320px; background-repeat: no-repeat; border-radius: 8px; box-shadow: inset 0 0 0 1px var(--ratlla); }
  figcaption { display: table-caption; caption-side: bottom; padding-top: 6px; font-size: 13px; color: var(--apagat); }
  footer { color: var(--apagat); font-size: 13px; }
</style>
</head>
<body>
<main>
  <header>
    <h1>${esc(d.titol)}</h1>
    <p class="sub">${esc(d.subtitol)}</p>
  </header>
  <section class="progres" aria-label="Progrés">
    <div class="linia">
      <span>${d.pausa ? esc(d.pausa) : actual >= 0 ? `<a href="#fase-${actual + 1}">Ara: fase ${actual + 1}, ${esc(lower(d.pla[actual].nom))}</a>` : seguent >= 0 ? `Següent: fase ${seguent + 1}, ${esc(lower(d.pla[seguent].nom))}` : 'Totes les fases del pla fetes'}</span>
      <span>${fetes} de ${total} fases fetes · versió ${esc(d.versio)}</span>
    </div>
    <div class="barra"><i style="width:${(fetes / total) * 100}%"></i>${actual >= 0 ? `<b style="width:${(1 / total) * 100}%"></b>` : ''}</div>
  </section>${d.joc_url ? `
  <a class="jugar" href="${esc(d.joc_url)}">Juga a l'última versió</a>` : ''}

  <section class="bloc" aria-labelledby="pla">
    <h2 id="pla">Pla de millora</h2>
    <p class="nota">${esc(d.nota_pla)}</p>
    <ol class="fases">${d.pla.map(numerada).slice(velles).join('')}${idees(d.idees, d.pla.length + 1)}
    </ol>
  </section>
${decisions}${velles ? `
  <details class="base">
    <summary><b>El que ja està fet</b><span>Fases 1 a ${velles}</span></summary>
    <div class="dins">
      <ol class="fases">${d.pla.map(numerada).slice(0, velles).reverse().join('')}
      </ol>
    </div>
  </details>` : ''}
  <details class="base">
    <summary><b>${esc(d.base.nom)}: la de partida</b><span>${d.base.fases.length} fases fetes</span></summary>
    <div class="dins">
      <p class="nota">${esc(d.base.resum)}</p>
      <ol class="fases">${d.base.fases.map((f, i) => fase(f, i)).join('')}
      </ol>
    </div>
  </details>
  <footer>Actualitzat el ${esc(d.actualitzat)}.</footer>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(dir, 'index.html'), html);
const lletra = path.join(dir, 'lletra');
fs.mkdirSync(lletra, { recursive: true });
for (const f of ['RebotTinta', 'RebotText-500', 'RebotText-700']) fs.copyFileSync(path.join(__dirname, '..', 'web', 'assets', 'fonts', `${f}.woff2`), path.join(lletra, `${f}.woff2`));
console.log(`seguiment/index.html · pla ${fetes}/${total} · versió ${d.versio}`);
