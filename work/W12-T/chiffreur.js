// W12-T chiffreur.js : fabrique les TEMOINS PLANTES (chiffres fictifs) des lots A et B. Programme SEPARE du solveur.
// Role    : chiffrer des clairs anglais de 97 lettres portant les mots connus aux bonnes positions, avec un systeme
//           "transposition x substitution a cle periodique" ou "transposition x Quagmire" choisi ici.
// Usage   : node chiffreur.js          (aucun argument)
// Entrees : ../W4-G/clairs.txt (5 clairs de 97 lettres) ; ../W9-Q/alph.txt (alphabets mot-cle, lot B).
// Sorties : temoins_A.txt, temoins_B.txt (TSV : id, description secrete du systeme, lettre connue fausse ou '-', chiffre),
//           temoins_secrets.json (parametres pour le verificateur verif.js).
// Conventions (donnees par la declaration de piste) :
//   T[i] = position DANS LE CHIFFRE de la lettre claire i. Colonnes de largeur w : le clair est ecrit en lignes de w,
//   les colonnes sont lues dans l'ordre ord[0], ord[1], ... (haut vers bas si sens=0, bas vers haut si sens=1) ; la
//   k-ieme lettre lue est celle qui va en position chiffree k. "inverse" : on remplace T par sa reciproque.
//   Decimation : T[i] = (a*i+b) mod 97.
//   (S puis T) "ST" : la lettre claire i est substituee avec la cle de rang i mod L, puis placee en T[i].
//   (T puis S) "TS" : la lettre claire i est placee en T[i], puis substituee avec la cle de rang T[i] mod L.
//   Substitution periodique, indices dans l'alphabet (std ou KRYPTOS) : Vigenere C=P+K, Beaufort C=K-P, Variant C=P-K.
//   Quagmire (alphabet melange a = rang dans l'alphabet du fichier, s = rang dans std ou KRYPTOS) :
//     QIII-D a(C)-a(P)=k ; QIII-S a(C)+a(P)=k ; QI : s(C) -/+ a(P)=k ; QII : a(C) -/+ s(P)=k ("-" = D, "+" = S).
'use strict';
const fs = require('fs'), path = require('path');
const here = __dirname;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const N = 97;
const clairs = fs.readFileSync(path.join(here, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(x => x.length === N);
if (clairs.length < 5) throw new Error('clairs');
const CRIB_POS = [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73];
const CRIB_TXT = 'EASTNORTHEAST' + 'BERLINCLOCK';
for (const c of clairs) for (let j = 0; j < 24; j++) if (c[CRIB_POS[j]] !== CRIB_TXT[j]) throw new Error('clair sans les mots connus');
const mod = (x, m) => ((x % m) + m) % m;

function colonnesT(w, ord, dir) {
  const T = new Array(N).fill(-1); let k = 0; const nr = Math.ceil(N / w);
  for (const c of ord) {
    if (dir === 0) for (let l = 0; l < nr; l++) { const p = l * w + c; if (p < N) T[p] = k++; }
    else for (let l = nr - 1; l >= 0; l--) { const p = l * w + c; if (p < N) T[p] = k++; }
  }
  return T;
}
function inv(T) { const U = new Array(N); for (let i = 0; i < N; i++) U[T[i]] = i; return U; }
function buildT(spec) {
  if (spec.type === 'dec') return Array.from({ length: N }, (_, i) => (spec.a * i + spec.b) % N);
  let T = colonnesT(spec.w, spec.ord, spec.sens); if (spec.inv) T = inv(T); return T;
}
function descT(spec) {
  if (spec.type === 'dec') return 'decimation a=' + spec.a + ' b=' + spec.b;
  return 'colonnes w=' + spec.w + ' ordre=' + spec.ord.join('') + ' sens=' + spec.sens + (spec.inv ? ' inverse' : ' direct');
}
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- lot A ----------
function chiffreA(t) {
  const r = rng(t.seed); const alpha = t.alpha === 'kry' ? KRY : STD;
  let P = clairs[t.clair].split('');
  let fausse = '-';
  if (t.fausse !== undefined) { // une lettre connue fausse : le clair chiffre differe du mot connu a cette position
    const j = t.fausse; const vrai = P[CRIB_POS[j]]; const nouv = STD[(STD.indexOf(vrai) + 7) % 26]; P[CRIB_POS[j]] = nouv; fausse = 'j=' + j + ' ' + vrai + '->' + nouv;
  }
  const key = Array.from({ length: t.L }, () => Math.floor(r() * 26));
  const T = buildT(t.T); const C = new Array(N);
  for (let i = 0; i < N; i++) {
    const rang = t.ordre === 'ST' ? i % t.L : T[i] % t.L;
    const p = alpha.indexOf(P[i]), k = key[rang];
    const c = t.var === 'V' ? mod(p + k, 26) : t.var === 'B' ? mod(k - p, 26) : mod(p - k, 26);
    C[T[i]] = alpha[c];
  }
  return { ct: C.join(''), fausse, key: key.join(','), desc: [t.ordre, t.var + '-' + t.alpha, 'L=' + t.L, descT(t.T)].join(' | ') };
}
const A = [
  { id: 'A1', ordre: 'ST', T: { type: 'col', w: 7, ord: [3, 0, 5, 1, 6, 2, 4], sens: 0, inv: false }, var: 'V', alpha: 'std', L: 19, clair: 0, seed: 101 },
  { id: 'A2', ordre: 'TS', T: { type: 'col', w: 7, ord: [6, 2, 4, 0, 1, 5, 3], sens: 1, inv: false }, var: 'B', alpha: 'kry', L: 21, clair: 1, seed: 102 },
  { id: 'A3', ordre: 'ST', T: { type: 'dec', a: 38, b: 11 }, var: 'W', alpha: 'std', L: 38, clair: 2, seed: 103 },
  { id: 'A4', ordre: 'TS', T: { type: 'col', w: 5, ord: [2, 4, 0, 3, 1], sens: 0, inv: false }, var: 'V', alpha: 'kry', L: 20, clair: 3, seed: 104 },
  { id: 'A5', ordre: 'TS', T: { type: 'col', w: 6, ord: [4, 1, 5, 0, 3, 2], sens: 1, inv: true }, var: 'W', alpha: 'kry', L: 52, clair: 4, seed: 105 },
  { id: 'A6', ordre: 'ST', T: { type: 'dec', a: 59, b: 5 }, var: 'B', alpha: 'std', L: 21, clair: 0, seed: 106, fausse: 5 },
  { id: 'A7', ordre: 'TS', T: { type: 'dec', a: 78, b: 40 }, var: 'V', alpha: 'std', L: 38, clair: 1, seed: 107 },
  { id: 'A8', ordre: 'ST', T: { type: 'col', w: 7, ord: [1, 6, 3, 0, 4, 2, 5], sens: 1, inv: true }, var: 'W', alpha: 'kry', L: 20, clair: 2, seed: 108 },
  { id: 'A9', ordre: 'ST', T: { type: 'col', w: 4, ord: [3, 1, 0, 2], sens: 0, inv: true }, var: 'V', alpha: 'kry', L: 25, clair: 3, seed: 109 },
  { id: 'A10', ordre: 'TS', T: { type: 'col', w: 3, ord: [2, 0, 1], sens: 0, inv: false }, var: 'B', alpha: 'std', L: 17, clair: 4, seed: 110 },
  { id: 'A11', ordre: 'TS', T: { type: 'col', w: 3, ord: [1, 0, 2], sens: 1, inv: true }, var: 'W', alpha: 'kry', L: 52, clair: 0, seed: 111 }, // remplace A5 (2 verifications seulement a L=52)
];
const secrets = { A: [], B: [] };
const outA = [];
for (const t of A) {
  const e = chiffreA(t);
  outA.push([t.id, e.desc, e.fausse, e.ct].join('\t'));
  secrets.A.push({ id: t.id, ordre: t.ordre, variant: t.var + '-' + t.alpha, L: t.L, T: descT(t.T), fausse: t.fausse === undefined ? null : t.fausse + 1, cle: e.key });
}
fs.writeFileSync(path.join(here, 'temoins_A.txt'), outA.join('\n') + '\n');

// ---------- lot B ----------
const alphLines = fs.readFileSync(path.join(here, '..', 'W9-Q', 'alph.txt'), 'utf8').split(/\r?\n/).filter(x => x.length > 0).map(x => x.split('\t'));
function chiffreB(t) {
  const r = rng(t.seed); const [mot, cons, a] = alphLines[t.alph];
  const ai = {}; for (let i = 0; i < 26; i++) ai[a[i]] = i;
  const sAl = t.s === 'kry' ? KRY : STD;
  const key = Array.from({ length: t.L }, () => Math.floor(r() * 26));
  const T = buildT(t.T); const P = clairs[t.clair]; const C = new Array(N);
  for (let i = 0; i < N; i++) {
    const k = key[t.ordre === 'ST' ? i % t.L : T[i] % t.L]; const p = P[i]; let c;
    const D = t.D;
    if (t.type === 'III') c = a[D ? mod(ai[p] + k, 26) : mod(k - ai[p], 26)];
    else if (t.type === 'I') c = sAl[D ? mod(ai[p] + k, 26) : mod(k - ai[p], 26)];   // s(C) -/+ a(P) = k
    else c = a[D ? mod(sAl.indexOf(p) + k, 26) : mod(k - sAl.indexOf(p), 26)];       // II : a(C) -/+ s(P) = k
    C[T[i]] = c;
  }
  return { ct: C.join(''), desc: [t.ordre, 'Q' + t.type + (t.type === 'III' ? '' : '-' + t.s) + (t.D ? '-D' : '-S'), 'L=' + t.L, mot + '/' + cons, descT(t.T)].join(' | '), key: key.join(',') };
}
const B = [
  { id: 'B1', ordre: 'ST', type: 'III', s: 'std', D: true, L: 19, alph: 12345, T: { type: 'col', w: 7, ord: [2, 5, 0, 6, 3, 1, 4], sens: 0, inv: false }, clair: 0, seed: 201 },
  { id: 'B2', ordre: 'TS', type: 'I', s: 'kry', D: false, L: 20, alph: 30001, T: { type: 'col', w: 7, ord: [0, 4, 2, 6, 1, 5, 3], sens: 1, inv: false }, clair: 1, seed: 202 },
  { id: 'B3', ordre: 'ST', type: 'II', s: 'std', D: true, L: 21, alph: 47777, T: { type: 'col', w: 7, ord: [5, 3, 1, 0, 6, 4, 2], sens: 0, inv: true }, clair: 2, seed: 203 },
  { id: 'B4', ordre: 'TS', type: 'III', s: 'std', D: false, L: 14, alph: 8888, T: { type: 'col', w: 7, ord: [6, 0, 3, 5, 2, 4, 1], sens: 1, inv: true }, clair: 3, seed: 204 },
  { id: 'B5', ordre: 'ST', type: 'II', s: 'kry', D: false, L: 7, alph: 55000, T: { type: 'col', w: 7, ord: [4, 6, 1, 3, 0, 2, 5], sens: 0, inv: false }, clair: 4, seed: 205 },
];
const outB = [];
for (const t of B) {
  const e = chiffreB(t);
  outB.push([t.id, e.desc, '-', e.ct].join('\t'));
  secrets.B.push({ id: t.id, ordre: t.ordre, type: t.type, s: t.s, D: t.D, L: t.L, alph: alphLines[t.alph][0] + '/' + alphLines[t.alph][1], T: descT(t.T), cle: e.key });
}
fs.writeFileSync(path.join(here, 'temoins_B.txt'), outB.join('\n') + '\n');
fs.writeFileSync(path.join(here, 'temoins_secrets.json'), JSON.stringify(secrets, null, 1));
console.log('temoins A:', outA.length, ' temoins B:', outB.length);
