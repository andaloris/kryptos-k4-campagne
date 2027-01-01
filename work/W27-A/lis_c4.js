'use strict';
// lis_c4.js (W27-A) : LECTURE des cellules E59 C4 (ordres O1 = (V,AC,M) et O3 = (AC,M,V)) par recuit DANS L'ESPACE EXACT DES SOLUTIONS du systeme lineaire des 24 lettres connues
//   (les equations ne forment pas un graphe : trois inconnues par equation, donc pas d'union-find).
// Modele : O1 : P_i = nu(C_i) - s nu(C_src) - k[x mod p] ; O3 : a_j = A(C_j) - k[x_j mod p], P_i = nu(a_i) - s nu(a_src) (cle de la source au rang z mod p) ; nu : permutation des 26 symboles
//   (lettres chiffrees, ou valeurs a) vers les indices du tableau ; k[0] = 0 pour O3 (jauge), les autres rangs de cle sont des inconnues de O1, un etat de l'enumeration pour O3.
// Methode : les equations (n lignes) sont reduites mod 13 et mod 2 (CRT : Z26 = Z13 x Z2). Les inconnues non pivots (dont les symboles non touches) sont les parametres LIBRES ; un etat = valeurs des parametres
//   libres (chiffres mod 13, bits mod 2) -> nu et cle complets, qui satisfont EXACTEMENT les 24 lettres connues ; la seule contrainte restante est l'injectivite de nu, penalisee (12 par collision).
//   Objectif S = somme des log10 quadgrammes (fenetres hors mots connus, dans la zone jugee, dont les 4 positions ont une source definie et la meme pour tout g de la classe) - 12 x collisions ;
//   coups : un parametre libre change (97 %), autre cle coherente (O3, 3 %) ; BUDGET 200 000 pas = 10 departs x 20 000 ; T(it) = 0,6 x (0,01/0,6)^(it/20000) ; acceptation exp(dS/(10 T)).
//   Seuls les etats a 0 collision sont retenus (« resolu »). Note = moyenne par fenetre de l'etat retenu. d13, d2 = nombre de parametres libres mod 13 et mod 2.
// Usage  : bibliotheque : require('./lis_c4.js').lireC4(cell, budget, graine) ; cell = readerC4(...) de ce fichier.
const R = require('./lis27.js'), L7 = require('./lib27.js'); const X = L7.X; const { AIDX, md } = X;
const N = 97, KNOWN = R.KNOWN, POS = R.POS, QG = R.QG;
const INV = { 13: [0, 1, 7, 9, 10, 8, 11, 2, 5, 3, 4, 6, 12], 2: [0, 1] };
function readerC4(text, order, delta, cl, p, s, A) {
  const C = Int32Array.from(text, (c) => c.charCodeAt(0) - 65), a = AIDX[A];
  const src = new Int32Array(N).fill(-1), xr = new Int32Array(N), zr = new Int32Array(N), JUGE = new Array(N).fill(false);
  for (let i = 0; i < N; i++) {
    JUGE[i] = delta === 0 || i <= 33 || i >= 63; if (!JUGE[i]) continue;
    const x = delta === 0 ? i : (i <= 33 ? i : i + delta), z = x - cl.L; xr[i] = x % p; zr[i] = ((z % p) + p) % p; if (z < 0) continue;
    let s0 = null, ok = true;
    for (const g of cl.gs) { const q = L7.srcOf(delta, g, z); if (q < 0) { ok = false; break; } if (s0 === null) s0 = q; else if (q !== s0) { ok = false; break; } }
    if (ok) src[i] = s0;
  }
  return { order, p, s, A, a, C, src, xr, zr, JUGE };
}
// reduction RREF d'une matrice (lignes Int32Array(nv+1)) mod q ; renvoie {ok, piv, rank, free}
function rref(q, rows, nv) {
  const inv = INV[q]; let rk = 0; const piv = [];
  for (let c = 0; c < nv && rk < rows.length; c++) {
    let pr = -1; for (let r = rk; r < rows.length; r++) if (rows[r][c]) { pr = r; break; } if (pr < 0) continue;
    const t = rows[pr]; rows[pr] = rows[rk]; rows[rk] = t; const iv = inv[rows[rk][c]]; for (let j = c; j <= nv; j++) rows[rk][j] = (rows[rk][j] * iv) % q;
    for (let r = 0; r < rows.length; r++) if (r !== rk && rows[r][c]) { const f = rows[r][c]; for (let j = c; j <= nv; j++) rows[r][j] = (((rows[r][j] - f * rows[rk][j]) % q) + q) % q; }
    piv.push(c); rk++;
  }
  let ok = true; for (let r = rk; r < rows.length; r++) if (rows[r][nv] % q) ok = false;
  const ps = new Set(piv), free = []; for (let c = 0; c < nv; c++) if (!ps.has(c)) free.push(c);
  return { ok, piv, rank: rk, free, rows };
}
function build(eqs, nv) { // eqs : [{c:[[var,coef]], r}] -> {ok, s13, s2}
  const mk = (q) => eqs.map((e) => { const r = new Int32Array(nv + 1); for (const [v, c] of e.c) r[v] = (((r[v] + c) % q) + q) % q; r[nv] = ((e.r % q) + q) % q; return r; });
  const s13 = rref(13, mk(13), nv), s2 = rref(2, mk(2), nv); return { ok: s13.ok && s2.ok, s13, s2 };
}
function lireC4(cell, BUDGET, seed) {
  const { order, p, s, A, a, C, src, xr, zr, JUGE } = cell; const o3 = order === 'O3'; const al = R.AL[A];
  const W = []; for (let i = 0; i + 3 < N; i++) { let ok = true; for (let j = i; j < i + 4; j++) if (KNOWN[j] || !JUGE[j] || src[j] < 0) ok = false; if (ok) W.push(i); }
  const kn = POS.filter((i) => src[i] >= 0), nEq = kn.length, nw = W.length;
  const res = { n: nEq, nw, resolu: false, note: -99, clair: '', d13: -1, d2: -1, lin: false };
  const rnd = R.rng(seed); const STD = Int32Array.from(al, (ch) => ch.charCodeAt(0) - 65);
  const nv = o3 ? 26 : 26 + p;
  // equations selon la cle (O3) ; O1 : cle inconnue
  const eqsFor = (key) => kn.map((i) => {
    const Pi = al.indexOf(KNOWN[i]);
    if (!o3) return { c: [[C[i], 1], [C[src[i]], -s], [26 + xr[i], -1]], r: Pi };
    const u = md(a[C[i]] - key[xr[i]]), w = md(a[C[src[i]]] - key[zr[i]]); return { c: [[u, 1], [w, -s]], r: Pi };
  });
  // cles candidates
  let keys = [];
  if (!o3) keys = [null]; else { const nk = Math.pow(26, p - 1); for (let kc = 0; kc < nk; kc++) { const k = [0]; let q = kc; for (let r = 1; r < p; r++) { k.push(q % 26); q = (q / 26) | 0; } if (build(eqsFor(k), nv).ok) keys.push(k); } }
  if (!keys.length) return res; res.lin = true;
  const nuV = new Int32Array(26), keyV = new Int32Array(p), Ps = new Int32Array(N);
  let sys = null, f13 = [], f2 = [], x13 = null, x2 = null, curKey = null;
  const setKey = (k) => { curKey = k; sys = build(eqsFor(k), nv); f13 = sys.s13.free; f2 = sys.s2.free; x13 = new Int32Array(f13.length); x2 = new Int32Array(f2.length); };
  const solve = () => { // valeurs mod 13 et mod 2 de toutes les inconnues -> nuV, keyV
    const v13 = new Int32Array(nv), v2 = new Int32Array(nv);
    for (let j = 0; j < f13.length; j++) v13[f13[j]] = x13[j]; for (let j = 0; j < f2.length; j++) v2[f2[j]] = x2[j];
    const R13 = sys.s13.rows, P13 = sys.s13.piv; for (let r = 0; r < P13.length; r++) { let t = R13[r][nv]; for (let j = 0; j < f13.length; j++) t -= R13[r][f13[j]] * x13[j]; v13[P13[r]] = ((t % 13) + 13) % 13; }
    const R2 = sys.s2.rows, P2 = sys.s2.piv; for (let r = 0; r < P2.length; r++) { let t = R2[r][nv]; for (let j = 0; j < f2.length; j++) t -= R2[r][f2[j]] * x2[j]; v2[P2[r]] = ((t % 2) + 2) % 2; }
    for (let c = 0; c < nv; c++) { const x = v13[c] + 13 * ((((v2[c] - v13[c]) % 2) + 2) % 2); if (c < 26) nuV[c] = x; else keyV[c - 26] = x; }
    if (o3) for (let r = 0; r < p; r++) keyV[r] = curKey[r];
  };
  const sym = (i, own) => own ? (o3 ? md(a[C[i]] - keyV[xr[i]]) : C[i]) : (o3 ? md(a[C[src[i]]] - keyV[zr[i]]) : C[src[i]]);
  const pv = (i) => md(nuV[sym(i, true)] - s * nuV[sym(i, false)] - (o3 ? 0 : keyV[xr[i]]));
  const seen = new Int32Array(26); let ep = 0;
  const coll = () => { ep++; let d = 0; for (let c = 0; c < 26; c++) { if (seen[nuV[c]] !== ep) { seen[nuV[c]] = ep; d++; } } return 26 - d; };
  const score = () => { for (let i = 0; i < N; i++) Ps[i] = (src[i] >= 0 && JUGE[i]) ? STD[pv(i)] : -1; let sc = 0; for (const i of W) sc += QG[((Ps[i] * 26 + Ps[i + 1]) * 26 + Ps[i + 2]) * 26 + Ps[i + 3]]; return sc; };
  setKey(keys[0]); res.d13 = f13.length; res.d2 = f2.length;
  // controle : toutes les lettres connues justes pour tout etat (exactitude lineaire)
  const NDEP = BUDGET > 0 ? Math.max(1, Math.floor(BUDGET / 20000)) : 0; let best = -1e9, bestP = null, nres = 0;
  for (let dep = 0; dep < NDEP; dep++) {
    setKey(keys[Math.floor(rnd() * keys.length)]);
    for (let j = 0; j < f13.length; j++) x13[j] = Math.floor(rnd() * 13); for (let j = 0; j < f2.length; j++) x2[j] = Math.floor(rnd() * 2);
    solve(); let cl_ = coll(), sc = score(), cur = sc - 12 * cl_;
    if (cl_ === 0 && sc > best) { best = sc; bestP = Int32Array.from(Ps); nres++; }
    if (!f13.length && !f2.length && keys.length === 1) continue;
    for (let it = 0; it < 20000; it++) {
      const temp = 0.6 * Math.pow(0.01 / 0.6, it / 20000), u = rnd(); let undo;
      if (o3 && keys.length > 1 && u < 0.03) { const ok_ = curKey, s13 = Array.from(x13), s2_ = Array.from(x2); setKey(keys[Math.floor(rnd() * keys.length)]); for (let j = 0; j < f13.length; j++) x13[j] = Math.floor(rnd() * 13); for (let j = 0; j < f2.length; j++) x2[j] = Math.floor(rnd() * 2);
        undo = () => { setKey(ok_); for (let j = 0; j < f13.length; j++) x13[j] = s13[j]; for (let j = 0; j < f2.length; j++) x2[j] = s2_[j]; }; }
      else { const tot = f13.length + f2.length; if (!tot) break; const j = Math.floor(rnd() * tot);
        if (j < f13.length) { const old = x13[j]; x13[j] = (old + 1 + Math.floor(rnd() * 12)) % 13; undo = () => { x13[j] = old; }; } else { const jj = j - f13.length; x2[jj] ^= 1; undo = () => { x2[jj] ^= 1; }; } }
      solve(); const c2 = coll(), sc2 = score(), cu2 = sc2 - 12 * c2;
      if (cu2 >= cur || rnd() < Math.exp((cu2 - cur) / (10 * temp))) { cur = cu2; cl_ = c2; sc = sc2; if (cl_ === 0 && sc > best) { best = sc; bestP = Int32Array.from(Ps); nres++; } }
      else { undo(); solve(); }
    }
  }
  if (bestP) { res.resolu = true; res.note = nw ? best / nw : -99; res.clair = Array.from(bestP, (q) => q < 0 ? '?' : String.fromCharCode(65 + q)).join('');
    // controle independant : les 24 lettres connues sont justes dans l'etat retenu ? (on rejoue la solution retenue n'est pas stockee : verification faite a chaque etat par construction lineaire ; ici on verifie Ps aux positions connues)
    for (const i of kn) { if (bestP[i] !== STD[al.indexOf(KNOWN[i])]) throw new Error('lettre connue fausse en ' + i); } }
  return res;
}
module.exports = { readerC4, lireC4 };
