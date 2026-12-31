// Passa els sons gravats d'art/so/ a web/js/mostres.js: mono, 16 bits, al mateix ritme que la resta de mostres i sense silenci al davant.
// Ús: node tools/mostres.mjs   (cal ffmpeg)
import { execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { SR } from '../web/js/musica.js';

const dir = new URL('../art/so/', import.meta.url).pathname;
const files = readdirSync(dir).filter((f) => f.endsWith('.wav')).sort();
const linies = files.map((f) => {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', dir + f, '-ac', '1', '-ar', String(SR), '-f', 's16le', '-']);
  const d = new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~1)));
  const pic = d.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  const sona = (k) => (x) => Math.abs(x) > pic * k;
  // Es treu el silenci del davant, i del final el que ja no se sent
  const tros = d.slice(Math.max(0, d.findIndex(sona(0.02)) - 16), d.findLastIndex(sona(0.004)) + 1);
  console.log(`${f}: ${Math.round((tros.length / SR) * 1000)} ms, ${Math.round((tros.byteLength * 4) / 3 / 1024)} KB`);
  return `  ${f.slice(0, -4)}: '${Buffer.from(tros.buffer).toString('base64')}',`;
});
writeFileSync(
  new URL('../web/js/mostres.js', import.meta.url),
  `// mostres.js — els sons gravats del joc (d'on surten i amb quina llicència: art/so/LLEGEIX.md). El fa tools/mostres.mjs: no l'editeu a mà.
const DADES = {
${linies.join('\n')}
};

// Un so gravat, com les altres mostres: una llista de números d'entre -1 i 1
export function gravat(id) {
  const b = atob(DADES[id]);
  const d = new Float32Array(b.length >> 1);
  for (let i = 0; i < d.length; i++) d[i] = (((b.charCodeAt(2 * i) | (b.charCodeAt(2 * i + 1) << 8)) << 16) >> 16) / 32768;
  return d;
}
`,
);
