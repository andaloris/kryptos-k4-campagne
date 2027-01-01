// W18-C chiffreur_c1.js : TEMOINS PLANTES du lot C1 (programme a part : ne lit ni c1.cs ni le generateur de transpositions).
// Role    : chiffrer des clairs anglais de 97 lettres (../W4-G/clairs.txt : EASTNORTHEAST en 21-33, BERLINCLOCK en 63-73, positions a partir de 0) en appliquant VRAIMENT les etages dans l'ordre :
//           cle periodique (Vigenere C=P+k, Beaufort C=k-P ou Variant C=P-k sur l'alphabet std ou KRYPTOS, indexee par la position dans le texte sur lequel l'etage agit),
//           autocle par le chiffre y_i = x_i + s*y_{i-L} (amorce i<L tiree au hasard), transposition (y[T[i]] = x[i]).
//           Ordres : VAT = (V,AC,T), ACVT, TVAC, TACV, VTAC (formes F1-F3) ; ACTV (forme F4, seulement avec l'option f4).
// Usage   : node chiffreur_c1.js [f4]       Sorties : temoins_c1.txt (id TAB chiffre), temoins_c1_secrets.json (parametres).
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const clairs = fs.readFileSync('../W4-G/clairs.txt', 'utf8').split(/\r?\n/).filter(x => x.trim());
const files = {w5c: '../W15-R/w5c.txt', route: '../W15-R/route.txt', rail: '../W15-R/rail.txt', rot: '../W15-R/rot.txt'};
const cache = {};
function permLine(f, idx) { if (!cache[f]) cache[f] = fs.readFileSync(files[f], 'utf8').split(/\r?\n/).filter(x => x); const ln = cache[f][idx].split('\t'); return { name: ln[0], T: ln[2].split(' ').map(Number) }; }
let seed = 18121801; function rnd(n) { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; }
const m26 = x => ((x % 26) + 26) % 26;
function keyStage(x, p, form, k) { return x.map((v, i) => form === 'vig' ? m26(v + k[i % p]) : form === 'beau' ? m26(k[i % p] - v) : m26(v - k[i % p])); }
function acStage(x, L, s, primer) { const y = []; for (let i = 0; i < x.length; i++) y[i] = m26(x[i] + s * (i >= L ? y[i - L] : primer[i])); return y; }
function tStage(x, T) { const y = []; for (let i = 0; i < x.length; i++) y[T[i]] = x[i]; return y; }
const ST = { V: 'key', A: 'ac', T: 't' };
// specification : id, ordre, perm [fichier, ligne], a, forme de cle, p, L, s, clair
const SPEC = [
  ['F1a', 'VAT', ['w5c', 150000], 0, 'vig', 9, 7, 1, 0],
  ['F1b', 'ACVT', ['route', 5000], 1, 'beau', 14, 20, -1, 1],
  ['F1c', 'VAT', ['rail', 2000], 0, 'var', 5, 40, 1, 2],
  ['F1d', 'ACVT', ['rot', 20000], 1, 'vig', 20, 1, -1, 3],
  ['F1e', 'VAT', ['w5c', 3000], 0, 'beau', 20, 64, 1, 4],
  ['F2a', 'TVAC', ['w5c', 100], 0, 'vig', 6, 5, 1, 0],
  ['F2b', 'TACV', ['rot', 3000], 1, 'beau', 11, 3, -1, 1],
  ['F2c', 'TVAC', ['route', 9000], 0, 'var', 16, 2, 1, 2],
  ['F2d', 'TACV', ['rail', 100], 1, 'vig', 4, 60, -1, 3],
  ['F3a', 'VTAC', ['w5c', 190000], 0, 'vig', 10, 4, 1, 4],
  ['F3b', 'VTAC', ['rot', 12000], 1, 'beau', 7, 12, -1, 0],
  ['F3c', 'VTAC', ['route', 100], 0, 'var', 20, 1, 1, 1],
  ['F3d', 'VTAC', ['w5c', 100000], 1, 'vig', 3, 50, -1, 2],
];
if (process.argv.includes('f4')) SPEC.push(['F4a', 'ACTV', ['w5c', 120000], 0, 'vig', 8, 3, 1, 3], ['F4b', 'ACTV', ['rot', 9000], 1, 'beau', 5, 6, -1, 4], ['F4c', 'ACTV', ['route', 7000], 0, 'var', 12, 2, 1, 0], ['F4d', 'ACTV', ['rail', 3000], 1, 'vig', 10, 1, -1, 1]);
const NOAC = process.argv.includes("noac");
if (NOAC) { SPEC.length = 0; SPEC.push(["N1", "VT", ["w5c", 150000], 0, "vig", 12, 0, 1, 0], ["N2", "TV", ["w5c", 20000], 1, "beau", 14, 0, 1, 1], ["N3", "VT", ["w5c", 5000], 0, "var", 8, 0, 1, 2]); }
const out = [], sec = [];
for (const [id, ordre, pf, a, kf, p, L, s, ci] of SPEC) {
  const { name, T } = permLine(pf[0], pf[1]); const P = clairs[ci]; if (P.length !== 97) throw new Error('clair');
  let x = Array.from(P, ch => AL[a].indexOf(ch)); const k = Array.from({ length: p }, () => rnd(26)), primer = Array.from({ length: 97 }, () => rnd(26));
  for (const c of ordre.replace(/AC/g, 'A')) { const t = ST[c]; if (!t) throw new Error('etage inconnu ' + c); x = t === 'key' ? keyStage(x, p, kf, k) : t === 'ac' ? acStage(x, L, s, primer) : tStage(x, T); }
  const C = x.map(v => AL[a][v]).join(''); out.push(id + '\t' + C);
  sec.push({ id, ordre, perm: name, permFile: pf[0], T, a, kf, p, L, s, plaintext: P, key: k });
}
const sfx = NOAC ? '_noac' : ''; fs.writeFileSync('temoins_c1' + sfx + '.txt', out.join('\n') + '\n'); fs.writeFileSync('temoins_c1' + sfx + '_secrets.json', JSON.stringify(sec));
console.log('temoins : ' + out.length);
