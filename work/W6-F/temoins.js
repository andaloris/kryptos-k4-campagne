// W6-F : chiffreur independant (Node) et temoins plantes pour toutes les familles.
// Lit : rien (les definitions viennent de results/*.md et de plan.md).  Ecrit : temoins.json.
// Lancer : node temoins.js
// Chaque temoin : {id, famille, modele, params, erreur: 'faux'|'omise'|'ajoutee', ct (97 lettres), vrai: {jeu, ...}}
//   faux   : une lettre chiffree parmi les 24 est changee (couple k) -> bon jeu = 1+k
//   omise  : le chiffre logique a 98 lettres, la lettre logique e (34..61) est supprimee a la gravure -> bon jeu = 26 (delta +1), g = e
//   ajoutee: le chiffre logique a 96 lettres, une lettre aleatoire est inseree a la position physique e (34..62) -> bon jeu = 25 (delta -1), g = e
'use strict';
const fs = require('fs'), path = require('path');
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const ALPHA = { STD, KRY };
const PLAIN = 'INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE';
if (PLAIN.length !== 97 || PLAIN.substr(21, 13) !== 'EASTNORTHEAST' || PLAIN.substr(63, 11) !== 'BERLINCLOCK') throw new Error('clair invalide');
const mod = (a, n) => ((a % n) + n) % n;
let seed = 777000111;
function rnd(n) { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed % n; }
function perm26() { const a = []; for (let i = 0; i < 26; i++) a.push(i); for (let i = 25; i > 0; i--) { const j = rnd(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function rkey(n, m) { const k = []; for (let i = 0; i < n; i++) k.push(rnd(m || 26)); return k; }

// plaintext logique selon l'erreur : 'faux' = 97 lettres ; 'omise' = 98 (une lettre de remplissage inseree a la position 40) ; 'ajoutee' = 96 (une lettre retiree en 40)
function plainFor(err) {
  if (err === 'omise') return PLAIN.slice(0, 40) + 'Q' + PLAIN.slice(40);
  if (err === 'ajoutee') return PLAIN.slice(0, 40) + PLAIN.slice(41);
  return PLAIN;
}
// applique l'erreur a un chiffre logique, rend {ct, vrai}
function applyErr(ctlog, err, k) {
  if (err === 'faux') {
    const pos = k < 13 ? 21 + k : 63 + (k - 13);
    const a = ctlog.split(''); a[pos] = STD[(STD.indexOf(a[pos]) + 7) % 26]; // lettre changee
    return { ct: a.join(''), vrai: { jeu: 1 + k, couple: k } };
  }
  if (err === 'omise') { const e = 45; return { ct: ctlog.slice(0, e) + ctlog.slice(e + 1), vrai: { jeu: 26, g: e } }; }
  const e = 50; const ins = 'Z'; // lettre ajoutee, position physique e
  return { ct: ctlog.slice(0, e) + ins + ctlog.slice(e), vrai: { jeu: 25, g: e } };
}

// ---------- chiffreurs (sur un clair logique de n lettres)
function encPeriodic(P, p, alpha, form, key) { const A = ALPHA[alpha]; let o = ''; for (let i = 0; i < P.length; i++) { const x = A.indexOf(P[i]), k = key[i % p]; o += A[mod(form === 'C-P' ? x + k : form === 'C+P' ? k - x : x - k, 26)]; } return o; }
function encMask(P, mdl, pr) { // mdl M1 M2 M3 M3x M4 M5 M6 M5n M6n ; pr {alpha, p, p2, s, L, mask(perm), key, key2, d, prim}
  const A = ALPHA[pr.alpha], n = P.length, v = [], C = [];
  const usemask = !(mdl === 'M2' || mdl === 'M3' || mdl === 'M3x' || mdl === 'M5n' || mdl === 'M6n');
  const Q = []; for (let i = 0; i < n; i++) Q.push(usemask ? pr.mask[STD.indexOf(P[i])] : A.indexOf(P[i]));
  for (let i = 0; i < n; i++) {
    let x;
    if (mdl === 'M1') x = Q[i] + pr.key[i % pr.p];
    else if (mdl === 'M2') x = pr.s * Q[i] + pr.key[i % pr.p] + pr.key2[i % pr.p2];
    else if (mdl === 'M3' || mdl === 'M3x') x = pr.s * Q[i] + pr.key[i % pr.p] + pr.d * Math.floor(i / pr.p);
    else if (mdl === 'M4') x = Q[i] + pr.key[i % pr.p] + pr.d * Math.floor(i / pr.p);
    else if (mdl === 'M5' || mdl === 'M5n') x = Q[i] + (i >= pr.L ? pr.s * v[i - pr.L] : pr.prim[i]);
    else /* M6, M6n */ x = Q[i] + (i >= pr.L ? pr.s * Q[i - pr.L] : pr.prim[i]);
    v.push(mod(x, 26)); C.push(A[v[i]]);
  }
  return C.join('');
}
function encHill(P, n, phi, pa, ca, M, t) { // blocs alignes sur l'indice logique : debut = phi + n*j ; hors blocs : lettre inchangee
  const PA = ALPHA[pa], CA = ALPHA[ca], out = P.split('');
  for (let s = phi; s + n <= P.length; s += n) { const x = []; for (let j = 0; j < n; j++) x.push(PA.indexOf(P[s + j])); for (let i = 0; i < n; i++) { let v = t ? t[i] : 0; for (let j = 0; j < n; j++) v += M[i][j] * x[j]; out[s + i] = CA[mod(v, 26)]; } }
  return out.join('');
}
function det(M) { const n = M.length; if (n === 1) return mod(M[0][0], 26); let d = 0; for (let c = 0; c < n; c++) { const sub = M.slice(1).map(r => r.filter((_, j) => j !== c)); d += (c % 2 ? -1 : 1) * M[0][c] * det(sub); } return mod(d, 26); }
function randInv(n) { for (;;) { const M = []; for (let i = 0; i < n; i++) M.push(rkey(n)); const d = det(M); if (d % 2 === 1 && d % 13 !== 0) return M; } }
function encDigits(P, ap, apRev, ac, key) { // C = AC[(AP^-1(P) + k) mod 26], AP connu (std ou KRY), AC permutation donnee (tableau de 26 lettres)
  const A = ALPHA[ap]; let o = ''; for (let i = 0; i < P.length; i++) { const a = A.indexOf(P[i]); o += ac[mod(a + key[i], 26)]; } return o; }

const T = [];
function add(id, famille, modele, params, err, k, chiffreur) {
  const P = plainFor(err); const ctlog = chiffreur(P);
  if (ctlog.length !== P.length) throw new Error('longueur');
  const r = applyErr(ctlog, err, k);
  if (r.ct.length !== 97) throw new Error('chiffre de longueur ' + r.ct.length);
  T.push({ id, famille, modele, params, erreur: err, k, ct: r.ct, vrai: r.vrai });
}
const ERR = [['faux', 7], ['faux', 18], ['omise', 0], ['ajoutee', 0]];
// F2 : periodique simple
[[13, 'STD', 'C-P'], [19, 'KRY', 'C+P'], [8, 'STD', 'C+P'], [20, 'KRY', 'C-P']].forEach(([p, al, form], n) => {
  const [err, k] = ERR[n]; const key = rkey(p);
  add('F2-' + (n + 1), 'F2', 'E2', { p, alpha: al, forme: form, key }, err, k, P => encPeriodic(P, p, al, form, key));
});
// F1 : modeles de W3-M (2 temoins par modele : un faux, un omis ; ajoutee pour M5 et M1)
function addM(idn, mdl, pr, err, k) { add(idn, 'F1', mdl, pr, err, k, P => encMask(P, mdl, pr)); }
let nM = 0;
function paramsFor(mdl, extra) { const pr = Object.assign({ alpha: 'STD', s: 1, mask: perm26() }, extra); if (pr.p) pr.key = rkey(pr.p); if (pr.p2) pr.key2 = rkey(pr.p2); if (pr.L) pr.prim = rkey(pr.L); pr.d = 1 + rnd(25); return pr; }
const MS = [
  ['M1', { alpha: 'STD', p: 3 }, 'faux', 7], ['M1', { alpha: 'KRY', p: 4 }, 'omise', 0], ['M1', { alpha: 'STD', p: 2 }, 'ajoutee', 0],
  ['M2', { alpha: 'STD', p: 5, p2: 11, s: -1 }, 'faux', 18], ['M2', { alpha: 'KRY', p: 7, p2: 9, s: 1 }, 'omise', 0],
  ['M3', { alpha: 'STD', p: 18, s: 1 }, 'faux', 3], ['M3', { alpha: 'KRY', p: 20, s: -1 }, 'omise', 0],
  ['M3x', { alpha: 'STD', p: 9, s: 1 }, 'faux', 20], ['M3x', { alpha: 'KRY', p: 6, s: 1 }, 'omise', 0],
  ['M4', { alpha: 'STD', p: 4 }, 'faux', 11], ['M4', { alpha: 'KRY', p: 5 }, 'omise', 0],
  ['M5', { alpha: 'STD', L: 9, s: 1 }, 'faux', 5], ['M5', { alpha: 'KRY', L: 12, s: -1 }, 'omise', 0], ['M5', { alpha: 'STD', L: 8, s: 1 }, 'ajoutee', 0],
  ['M6', { alpha: 'STD', L: 5, s: 1 }, 'faux', 15], ['M6', { alpha: 'KRY', L: 3, s: -1 }, 'omise', 0],
  ['M5n', { alpha: 'STD', L: 6, s: 1 }, 'faux', 9], ['M5n', { alpha: 'KRY', L: 10, s: -1 }, 'omise', 0],
  ['M6n', { alpha: 'STD', L: 4, s: 1 }, 'faux', 21], ['M6n', { alpha: 'KRY', L: 7, s: 1 }, 'omise', 0],
];
MS.forEach(([mdl, ex, err, k]) => { nM++; addM('F1-' + nM + '-' + mdl, mdl, paramsFor(mdl, ex), err, k); });
// F3 : Hill 2x2, 3x3 et 4x4. phi = phase des blocs sur l'indice logique
function addH(idn, n, phi, pa, ca, affine, err, k) {
  const M = randInv(n), t = affine ? rkey(n) : null;
  add(idn, 'F3', 'Hill' + n, { n, phi, pa, ca, affine, M, t }, err, k, P => encHill(P, n, phi, pa, ca, M, t));
}
addH('F3-H2a', 2, 1, 'STD', 'KRY', true, 'faux', 4); addH('F3-H2b', 2, 0, 'KRY', 'STD', false, 'omise', 0);
addH('F3-H3a', 3, 2, 'STD', 'STD', true, 'faux', 16); addH('F3-H3b', 3, 1, 'KRY', 'KRY', false, 'omise', 0);
addH('F3-H4a', 4, 1, 'STD', 'KRY', true, 'faux', 15); addH('F3-H4b', 4, 3, 'KRY', 'STD', true, 'omise', 0); addH('F3-H4c', 4, 2, 'STD', 'STD', false, 'ajoutee', 0);
// F4 : cle de chiffres (decimaux), un alphabet connu, l'autre libre
function addD(idn, ap, side, base, err, k) {
  const ac = perm26().map(i => STD[i]).join(''); const key = rkey(120, base);
  add(idn, 'F4', 'fenetre', { ap, side, base, ac }, err, k, P => {
    if (side === 'clair') return encDigits(P, ap, false, ac, key);
    // alphabet CHIFFRE connu : C = AC[(AP^-1(P)+k)], AC = ap, AP = ac libre (ac donne l'indice de chaque lettre claire)
    const A = ALPHA[ap]; let o = ''; for (let i = 0; i < P.length; i++) { const a = ac.indexOf(P[i]); o += A[mod(a + key[i], 26)]; } return o;
  });
}
for (let k = 0; k < 24; k++) addD('F4-' + (k + 1), k % 2 ? 'KRY' : 'STD', (k >> 1) % 2 ? 'clair' : 'chiffre', 10, 'faux', k);
addD('F4-25', 'STD', 'chiffre', 10, 'omise', 0);
// F4G : Gromark / cle de chiffres decimaux engendree par une recurrence (base 10), un alphabet connu, l'autre libre ; signe de la cle +-1.
// R1 : k_n = k_{n-L} + k_{n-L+1} (ACA) ; R2 : k_n = k_{n-1} + k_{n-L} ; amorce k_0..k_{L-1} (chiffres decimaux).
function gromarkKey(rule, L, primer, n) { const k = primer.slice(); for (let i = L; i < n; i++) k.push(rule === 1 ? (k[i - L] + k[i - L + 1]) % 10 : (k[i - 1] + k[i - L]) % 10); return k; }
function addG(idn, rule, L, ap, side, sg, err, kk) {
  const primer = rkey(L, 10), ac = perm26().map(i => STD[i]).join(''), A = ALPHA[ap];
  add(idn, 'F4G', 'gromark', { rule, L, primer: primer.join(''), ap, side, sg, ac }, err, kk, P => {
    const key = gromarkKey(rule, L, primer, P.length); let o = '';
    for (let i = 0; i < P.length; i++) { if (side === 'clair') o += ac[mod(A.indexOf(P[i]) + sg * key[i], 26)]; else o += A[mod(ac.indexOf(P[i]) + sg * key[i], 26)]; }
    return o;
  });
}
addG('G-1', 1, 5, 'STD', 'clair', 1, 'faux', 14); addG('G-2', 2, 5, 'KRY', 'chiffre', -1, 'omise', 0);
addG('G-3', 1, 4, 'KRY', 'clair', 1, 'ajoutee', 0); addG('G-4', 2, 6, 'STD', 'chiffre', 1, 'faux', 20); addG('G-5', 1, 5, 'KRY', 'chiffre', -1, 'faux', 3);
fs.writeFileSync(path.join(__dirname, 'temoins.json'), JSON.stringify(T));
console.log(T.length + ' temoins ecrits : ' + T.map(t => t.id + '(' + t.erreur + ')').join(' '));
