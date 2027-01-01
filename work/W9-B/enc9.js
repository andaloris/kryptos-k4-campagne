// W9-B : moteur de chiffrement des temoins plantes du lot B (ecrit a part des solveurs : aucune fonction de lib9.js ni des b_*.js).
// enc(model, prm, P) : P = tableau de 97 indices de lettres (0-25) ; renvoie le chiffre (97 indices). Modeles : B1a B1b B2a B2b B3a B3b B4 B5a B5b
// B6a B6b B7 B8 B9 B10 B11 B12a B12b B13 B14 B15. Les alphabets sont donnes en chaines ; delta = decalage de l'indice de cle du bloc 2.
// Aucun lancement direct ; utilise par mk_temoins.js.  Date : 16/12/2026.
'use strict';
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KAS = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const al = (n) => (n === 'std' ? STD : KAS);
const m26 = (v) => ((v % 26) + 26) % 26;
const ix = (A, L) => A.indexOf(String.fromCharCode(65 + L));      // lettre (0-25) -> indice dans l'alphabet A
const lt = (A, i) => A.charCodeAt(m26(i)) - 65;                    // indice -> lettre
const tkey = (j, delta) => (j >= 63 ? j + delta : j);
// alphabets d'un Quagmire : type 0 (clair A, chiffre std), 1 (clair std, chiffre A), 2 (A des deux cotes)
function qgAl(type, A) { return { Ap: type === 1 ? STD : A, Ac: type === 0 ? STD : A }; }
// etage QG : lettre x -> lettre chiffree, cle K (valeur numerique) ; forme 'Vig' : Ac(C) = Ap(x) + K ; 'Beau' : Ac(C) = K - Ap(x)
function qgEnc(q, form, x, K) { const ap = ix(q.Ap, x); return lt(q.Ac, form === 'Vig' ? ap + K : K - ap); }

function enc(model, z, P) {
  const n = 97, C = new Array(n), d = z.delta || 0;
  switch (model) {
    case 'B1a': { // masque puis cle de mot : C = alpha^-1(sigma(P) + kw[offset mod L])
      const A = al(z.al); let start = 0;
      for (let j = 0; j < n; j++) { if (z.starts.includes(j)) start = j; C[j] = lt(A, z.sigma[P[j]] + z.kw[(j - start) % z.L]); } return C; }
    case 'B1b': { // cle de mot puis masque : C = tau[x], x = alpha(P) + kw ou kw - alpha(P)
      const A = al(z.al); let start = 0;
      for (let j = 0; j < n; j++) { if (z.starts.includes(j)) start = j; const k = z.kw[(j - start) % z.L]; const x = z.form === 'Vig' ? ix(A, P[j]) + k : k - ix(A, P[j]); C[j] = z.tau[m26(x)]; } return C; }
    case 'B2a': { const q = qgAl(2, z.A); for (let j = 0; j < n; j++) C[j] = lt(z.A, z.sigma[P[j]] + z.K[tkey(j, d) % z.p]); return C; }
    case 'B2b': { for (let j = 0; j < n; j++) { const ap = ix(z.A, P[j]); const k = z.K[tkey(j, d) % z.p]; C[j] = z.tau[m26(z.form === 'Vig' ? ap + k : k - ap)]; } return C; }
    case 'B3a': { const A = al(z.al); for (let j = 0; j < n; j++) { const t = tkey(j, d), r = t % z.p; const y = z.alph[r][P[j]]; C[j] = lt(A, y + z.d * Math.floor(t / z.p)); } return C; }
    case 'B3b': { const A = al(z.al); for (let j = 0; j < n; j++) { const t = tkey(j, d), r = t % z.p; const x = ix(A, P[j]) + z.d * Math.floor(t / z.p); C[j] = z.alph[r][m26(x)]; } return C; }
    case 'B4': { const A = al(z.al); for (let j = 0; j < n; j++) { const r = tkey(j, d) % z.p; const x = z.alph[r][P[j]]; // x : indice dans A
        if (j < z.L) C[j] = lt(A, x + z.primer[j]); else { const prev = ix(A, C[j - z.L]); C[j] = lt(A, z.form === 'diff' ? x + prev : x - prev); } } return C; }
    case 'B5a': case 'B6a': { const A = al(z.al); for (let j = 0; j < n; j++) { const t = tkey(j, d), r = t % z.p; C[j] = lt(A, z.alph[r][P[j]] + z.s * z.flux[t]); } return C; }
    case 'B5b': case 'B6b': { const A = al(z.al); for (let j = 0; j < n; j++) { const t = tkey(j, d), r = t % z.p; C[j] = z.alph[r][m26(ix(A, P[j]) + z.s * z.flux[t])]; } return C; }
    case 'B7': { const A = al(z.al); for (let j = 0; j < n; j++) { const t = tkey(j, d); const k = z.K[t % z.p] + z.d * Math.floor(t / z.p); const a = ix(A, P[j]); C[j] = z.tau[m26(z.form === 'Vig' ? a + k : k - a)]; } return C; }
    case 'B8': { const A = al(z.al); for (let j = 0; j < n; j++) { const a = ix(A, P[j]); const k = j >= z.L ? ix(A, P[j - z.L]) : z.primer[j]; C[j] = z.tau[m26(z.form === 'sum' ? a + k : a - k)]; } return C; }
    case 'B9': { const A = al(z.al); const w = new Array(n); for (let j = 0; j < n; j++) { const a = ix(A, P[j]); const k = j >= z.L ? w[j - z.L] : z.primer[j]; w[j] = m26(z.form === 'Vig' ? a + k : a - k); C[j] = z.tau[w[j]]; } return C; }
    case 'B10': case 'B13': case 'B14': case 'B15': {
      const q = qgAl(z.type, z.A);
      for (let j = 0; j < n; j++) { const t = tkey(j, d); let fl;
        if (model === 'B10') fl = z.d * Math.floor(t / z.p); else if (model === 'B13') fl = z.s * z.flux[t]; else if (model === 'B14') fl = z.s * z.flux[t]; else fl = z.s * z.digits[j];
        C[j] = qgEnc(q, z.form, P[j], z.K[t % z.p] + fl); }
      return C; }
    case 'B11': { const q = qgAl(z.type, z.A), A = al(z.al); const x = new Array(n);
      for (let j = 0; j < n; j++) { const a = ix(A, P[j]); const k = j >= z.L ? ix(A, P[j - z.L]) : z.primer[j];
        const v = z.acform === 'Vig' ? a + k : z.acform === 'Beau' ? k - a : a - k; x[j] = lt(A, v); C[j] = qgEnc(q, z.form, x[j], z.K[tkey(j, d) % z.p]); } return C; }
    case 'B12a': { const q = qgAl(z.type, z.A), A = al(z.al);
      for (let j = 0; j < n; j++) { const v = qgEnc(q, z.form, P[j], z.K[tkey(j, d) % z.p]); const a = ix(A, v);
        if (j < z.L) C[j] = lt(A, a + z.primer[j]); else { const kk = ix(A, C[j - z.L]); C[j] = lt(A, z.acform === 'Vig' ? a + kk : z.acform === 'Beau' ? kk - a : a - kk); } } return C; }
    case 'B12b': { const q = qgAl(z.type, z.A); const w = new Array(n); // autocle par le chiffre dans l'alphabet Ap du QG : w = sortie de l'etage AC
      for (let j = 0; j < n; j++) { const a = ix(q.Ap, P[j]);
        const k = j >= z.L ? ix(q.Ap, w[j - z.L]) : z.primer[j];
        w[j] = lt(q.Ap, z.acform === 'Vig' ? a + k : k - a); C[j] = qgEnc(q, z.form, w[j], z.K[tkey(j, d) % z.p]); } return C; }
  }
  throw new Error('modele ' + model);
}
module.exports = { enc, STD, KAS, al, ix, lt };
