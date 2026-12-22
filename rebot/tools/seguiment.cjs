// Genera seguiment/index.html a partir de seguiment/fases.json.
// Ús: node tools/seguiment.cjs
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'seguiment');
const d = JSON.parse(fs.readFileSync(path.join(dir, 'fases.json'), 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ESTAT = { fet: 'Fet', en_curs: 'En curs', pendent: 'Pendent' };
const fetes = d.fases.filter((f) => f.estat === 'fet').length;
const total = d.fases.length;
const actual = d.fases.findIndex((f) => f.estat === 'en_curs');

const fase = (f, i) => `
    <li class="fase ${f.estat}">
      <div class="cap">
        <span class="num">${i}</span>
        <h2>${esc(f.nom)}</h2>
        <span class="estat">${ESTAT[f.estat]}</span>
      </div>
      <p class="resum">${esc(f.resum)}</p>${
        f.fet.length ? `
      <ul class="fet">${f.fet.map((x) => `
        <li>${esc(x)}</li>`).join('')}
      </ul>` : ''}${
        f.captures.length ? `
      <div class="captures">${f.captures.map((c) => `
        <figure>
          <img src="${esc(c.fitxer)}" alt="${esc(c.peu)}" loading="lazy">
          <figcaption>${esc(c.peu)}</figcaption>
        </figure>`).join('')}
      </div>` : ''}
    </li>`;

const html = `<!DOCTYPE html>
<html lang="ca">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Seguiment de Rebot</title>
<meta name="claude:search" content="Seguiment del desenvolupament de Rebot, un joc roguelike de fona i rebots per a Android. Mostra les fases del projecte amb el seu estat, què s'ha fet a cadascuna i captures de pantalla del joc. Pàgina fosca d'una sola columna, amb l'estil de tinta del joc.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Caveat+Brush&family=Fredoka:wght@400;500;600&display=swap" rel="stylesheet">
<style>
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
    --titol: 'Caveat Brush', 'Fredoka', system-ui, sans-serif;
    --cos: 'Fredoka', system-ui, -apple-system, 'Segoe UI', sans-serif;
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
  h2 { font-size: 18px; font-weight: 600; margin: 0; flex: 1; min-width: 0; text-wrap: balance; }
  .pendent h2 { color: var(--apagat); font-weight: 500; }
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
      <span>${actual >= 0 ? `Ara: fase ${actual}, ${esc(d.fases[actual].nom.toLowerCase())}` : 'Totes les fases fetes'}</span>
      <span>${fetes} de ${total} fases fetes</span>
    </div>
    <div class="barra"><i style="width:${(fetes / total) * 100}%"></i>${actual >= 0 ? `<b style="width:${(1 / total) * 100}%"></b>` : ''}</div>
  </section>${d.joc_url ? `
  <a class="jugar" href="${esc(d.joc_url)}">Juga a l'última versió</a>` : ''}
  <ol class="fases">${d.fases.map(fase).join('')}
  </ol>
  <footer>Actualitzat el ${esc(d.actualitzat)}.</footer>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(dir, 'index.html'), html);
console.log(`seguiment/index.html · ${fetes}/${total} fases fetes`);
