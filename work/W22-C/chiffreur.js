// work/W22-C/chiffreur.js : W22-C. Chiffreur de TEMOINS plantes pour la famille F1, ecrit a part (n'importe pas resout.js).
// Systeme : masque monoalphabetique m (permutation de 0..25), cle periodique k (periode p), flux t (Gromark ou fenetre de
// la sculpture), tableau A (std ou KRYPTOS), signe s = +1 (si=0) ou -1 (si=1), position vraie j, rang j mod p :
//   b (P -> cle -> masque -> flux) : A(C) = m^-1[A(P) + k] + s t      d (P -> flux -> masque -> cle) : A(C) = m[A(P) + s t] - k
//   a : A(C) = m[A(P)] - k + s t                                        c : A(C) = m^-1[A(P) + s t + k]
// Lettre perdue (delta = +1) : clair vrai de 98 lettres (une lettre inseree en h dans 34-62, mots connus en 21-33 et 64-74),
// chiffre de 98 lettres, lettre chiffree retiree en g (34-62). Lettre en trop (delta = -1) : clair de 96 (lettre h retiree),
// chiffre, lettre au hasard inseree en g (34-62). Les mots connus du texte grave restent en 21-33 et 63-73.
// Usage  : node work/W22-C/chiffreur.js <graine> <prefixe>
// Entrees: work/W4-G/clairs.txt (5 clairs, mots connus en place), work/W6-R/textes.txt (fenetres RK).
// Sorties: <prefixe>_<FAM>_<delta>_textes.txt (id, chiffre grave), _cells.tsv (texte, flux, type, p, tableau, signe),
//          <prefixe>_secrets.json (clair attendu aux positions gravees, masque, cle, g, h) ; 36 temoins :
//          types b et d x delta 0, +1, -1 x (4 Gromark + 2 fenetres), periodes 6 et 7 alternees.
'use strict';
const fs = require('fs');
const [GS, PRE] = process.argv.slice(2); let a = parseInt(GS, 10) >>> 0;
const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ri = n => Math.floor(rnd() * n), md = x => ((x % 26) + 26) % 26;
const ALS = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const CL = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.trim());
const SRC = fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { n: f[0], t: (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '') }; }).filter(x => x.t.length >= 100);
const sorties = {}, secrets = {}; let num = 0;
for (const type of ['b', 'd']) for (const delta of [0, 1, -1]) for (let w = 0; w < 6; w++) {
  const FAM = w < 4 ? 'GR' : 'RK', p = w % 2 === 0 ? 7 : 6, A = ri(2), si = ri(2), s = si === 0 ? 1 : -1, al = ALS[A];
  let P = CL[(num + w) % CL.length], h = -1;
  if (delta === 1) { h = 34 + ri(29); P = P.slice(0, h) + P[ri(97)] + P.slice(h); } else if (delta === -1) { h = 34 + ri(29); P = P.slice(0, h) + P.slice(h + 1); }
  const L = P.length; // 97 + delta
  // flux
  let t, fid;
  if (FAM === 'GR') { const Lp = 2 + ri(4), rg = 1 + ri(2); const k = []; let prim = ''; for (let j = 0; j < Lp; j++) { k.push(ri(10)); prim += k[j]; }
    while (k.length < 99) { const n = k.length; k.push(rg === 1 ? (k[n - Lp] + k[n - Lp + 1]) % 10 : (k[n - 1] + k[n - Lp]) % 10); } t = k; fid = Lp + ':' + prim + ':R' + rg; }
  else { const S = SRC[ri(SRC.length)], o = ri(S.t.length - 99); t = []; for (let j = 0; j < 99; j++) t.push(al.indexOf(S.t[o + j])); fid = S.n + '@' + o; }
  const m = []; for (let j = 0; j < 26; j++) m.push(j); for (let j = 25; j > 0; j--) { const q = ri(j + 1); [m[j], m[q]] = [m[q], m[j]]; }
  const mi = new Array(26); m.forEach((v, j) => { mi[v] = j; });
  const k = []; for (let j = 0; j < p; j++) k.push(ri(26));
  let Ct = '';
  for (let j = 0; j < L; j++) { const x = al.indexOf(P[j]), kk = k[j % p], tv = t[j]; let c;
    if (type === 'b') c = md(mi[md(x + kk)] + s * tv); else if (type === 'd') c = md(m[md(x + s * tv)] - kk);
    else if (type === 'a') c = md(m[x] - kk + s * tv); else c = mi[md(x + s * tv + kk)];
    Ct += al[c]; }
  let g = -1, E = Ct; if (delta === 1) { g = 34 + ri(29); E = Ct.slice(0, g) + Ct.slice(g + 1); } else if (delta === -1) { g = 34 + ri(29); E = Ct.slice(0, g) + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[ri(26)] + Ct.slice(g); }
  if (E.length !== 97) throw new Error('longueur');
  // clair attendu aux positions gravees
  let attendu = ''; for (let i = 0; i < 97; i++) { let j; if (delta === 0) j = i; else if (delta === 1) j = i < g ? i : i + 1; else j = i < g ? i : (i === g ? -1 : i - 1); attendu += j < 0 ? '?' : P[j]; }
  if (attendu.slice(21, 34) !== 'EASTNORTHEAST' || attendu.slice(63, 74) !== 'BERLINCLOCK') throw new Error('mots connus ' + attendu);
  const id = 'T' + String(++num).padStart(2, '0') + type + (delta === 1 ? 'p' : delta === -1 ? 'm' : 'z');
  const key = FAM + '_' + delta; sorties[key] = sorties[key] || { tx: '', ce: 'texte\tflux\ttype\tp\ttableau\tsigne\n' };
  sorties[key].tx += id + '\t' + E + '\n'; sorties[key].ce += [id, fid, type, p, A, si].join('\t') + '\n';
  secrets[id] = { attendu, fam: FAM, delta, type, p, A, si, flux: fid, masque: m, cle: k, g, h };
}
for (const key of Object.keys(sorties)) { fs.writeFileSync(PRE + '_' + key + '_textes.txt', sorties[key].tx); fs.writeFileSync(PRE + '_' + key + '_cells.tsv', sorties[key].ce); }
fs.writeFileSync(PRE + '_secrets.json', JSON.stringify(secrets, null, 1));
console.log('temoins : ' + num + ' ; fichiers ' + Object.keys(sorties).join(', '));
