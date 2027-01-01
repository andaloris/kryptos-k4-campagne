'use strict';
// enc27.js (W27-A) : CHIFFREUR de temoins plantes, ECRIT A PART : n'importe aucun solveur (ni lib14, lib27, c4_27, lin26). Logique recopiee de la DEFINITION du plan, pas du solveur.
// Role   : applique des etages alignes (masque M, cle periodique V, autocle par SA PROPRE sortie AC) a un clair VRAI de longueur 97+delta, puis fabrique le texte GRAVE
//          (delta +1 : la lettre du chiffre vrai d'indice vrai g est omise ; delta -1 : une lettre au hasard est inseree a l'indice grave g).
// Modele : tableau T (std ou KRYPTOS), ix(lettre) = T.indexOf(lettre) ; M : lettre -> lettre (permutation de A-Z) ; V : out = T[(ix(in) + k[i mod p]) mod 26] ;
//          AC : out_i = T[(ix(in_i) + (i < L ? primer[i] : s * ix(out_{i-L}))) mod 26] (autocle sur le chiffre DE CET ETAGE, indices vrais).
//          Ordres : chaine de stages dans l'ordre d'application, ex. 'M,V,AC' (clair -> M -> V -> AC).
// Usage  : module : const E = require('./enc27.js'); E.plant(spec) -> {engrave, vrai, clair, params}. Pas de lancement direct.
//          Etages ajoutes pour E59 C2 (delta 0) : 'AC1' (L1,s1) puis 'AC2' (L2,s2) = composition exacte ; 'AC3' = out_i = in_i + s1 out_{i-L1} + s2 out_{i-L2} (trois termes).
// spec   : {seed, ordre, tab (0 std, 1 KRYPTOS), p, L, s (+1/-1), delta, g, h, ci (indice du clair de work/W4-G/clairs.txt)}
//          h : indice vrai de la lettre inseree (delta +1) ou retiree (delta -1) du clair, 34..62 (sans effet si delta 0).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const CLAIRS = fs.readFileSync(path.join(ROOT, 'work/W4-G/clairs.txt'), 'utf8').split(/\r?\n/).filter((x) => x.trim()).map((x) => x.trim());
function prng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function permAlea(rnd) { const a = []; for (let i = 0; i < 26; i++) a.push(String.fromCharCode(65 + i)); for (let i = 25; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a.join(''); }
function plant(spec) {
  const rnd = prng(spec.seed), T = TAB[spec.tab], ix = (c) => T.indexOf(c), lt = (v) => T[((v % 26) + 26) % 26], delta = spec.delta || 0;
  let P = CLAIRS[spec.ci % CLAIRS.length];
  if (P.length !== 97) throw new Error('clair de longueur ' + P.length);
  if (delta === 1) P = P.slice(0, spec.h) + String.fromCharCode(65 + Math.floor(rnd() * 26)) + P.slice(spec.h);
  else if (delta === -1) P = P.slice(0, spec.h) + P.slice(spec.h + 1);
  const n = P.length; if (n !== 97 + delta) throw new Error('longueur vraie');
  if (P.slice(21, 34) !== 'EASTNORTHEAST' || P.slice(63 + delta, 74 + delta) !== 'BERLINCLOCK') throw new Error('mots connus mal places (h ?)');
  const primer1 = Array.from({ length: 100 }, () => Math.floor(rnd() * 26)), primer2 = Array.from({ length: 100 }, () => Math.floor(rnd() * 26));
  const perm = permAlea(rnd), key = Array.from({ length: spec.p }, () => Math.floor(rnd() * 26)), primer = Array.from({ length: spec.L || 0 }, () => Math.floor(rnd() * 26));
  let cur = P;
  for (const st of spec.ordre.split(',')) {
    let out = '';
    if (st === 'M') { for (const c of cur) out += perm[c.charCodeAt(0) - 65]; }
    else if (st === 'V') { for (let i = 0; i < n; i++) out += lt(ix(cur[i]) + key[i % spec.p]); }
    else if (st === 'AC') { for (let i = 0; i < n; i++) out += lt(ix(cur[i]) + (i < spec.L ? primer[i] : spec.s * ix(out[i - spec.L]))); }
    else if (st === 'AC1' || st === 'AC2') { const Lq = st === 'AC1' ? spec.L1 : spec.L2, sq = st === 'AC1' ? spec.s1 : spec.s2, pr = st === 'AC1' ? primer1 : primer2;
      for (let i = 0; i < n; i++) out += lt(ix(cur[i]) + (i < Lq ? pr[i] : sq * ix(out[i - Lq]))); }
    else if (st === 'AC3') { for (let i = 0; i < n; i++) { let v = ix(cur[i]); if (i >= spec.L1) v += spec.s1 * ix(out[i - spec.L1]); if (i >= spec.L2) v += spec.s2 * ix(out[i - spec.L2]); if (i < spec.L2) v += primer1[i]; out += lt(v); } }
    else throw new Error('etage ' + st);
    cur = out;
  }
  const vrai = cur; let eng;
  if (delta === 0) eng = vrai;
  else if (delta === 1) eng = vrai.slice(0, spec.g) + vrai.slice(spec.g + 1);
  else eng = vrai.slice(0, spec.g) + String.fromCharCode(65 + Math.floor(rnd() * 26)) + vrai.slice(spec.g);
  if (eng.length !== 97) throw new Error('longueur gravee ' + eng.length);
  return { engrave: eng, vrai, clair: P, params: { spec, perm, key, primer } };
}
module.exports = { plant, TAB, prng, permAlea, CLAIRS };
