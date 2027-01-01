'use strict';
// verif27.js (W27-A) : VERIFICATEUR INDEPENDANT des temoins : n'importe aucun solveur (ni lib14, lib27, c4_27, lin26). Code ecrit a part.
// Role   : a partir d'un temoin plante (sortie de enc27.plant : chiffre VRAI, clair vrai, masque, cle, g) et des parametres de la cellule, (1) recalcule les equations des 24 mots
//          connus A PARTIR DU CHIFFRE VRAI (donc independamment de la lecture gravee et du dedoublonnage de g), (2) verifie que la solution plantee les satisfait toutes
//          (le modele des equations decrit bien le chiffreur), (3) calcule le nombre de verifications attendu v = n - rang (elimination de Gauss mod 13, autre algorithme que l'union-find).
// Usage  : module : const V = require('./verif27.js'); V.lotA(pl, {p,A,sg,side}) ; V.lotB(pl, {order:'O1'|'O2'|'O3', p, A, s}) -> {n, vexp, plantedOK, eqs(g), ...}
// Entrees: l'objet plante par enc27.plant.
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const KN = []; { const a = 'EASTNORTHEAST', b = 'BERLINCLOCK'; for (let i = 0; i < 13; i++) KN.push([21 + i, a[i]]); for (let i = 0; i < 11; i++) KN.push([63 + i, b[i]]); }
const m26 = (x) => ((x % 26) + 26) % 26;
function rank13(rows, nv) { // rows : tableaux de nv entiers mod 13
  const R = rows.map((r) => r.map((v) => ((v % 13) + 13) % 13)); let rk = 0;
  for (let c = 0; c < nv && rk < R.length; c++) {
    let piv = -1; for (let r = rk; r < R.length; r++) if (R[r][c]) { piv = r; break; } if (piv < 0) continue;
    [R[rk], R[piv]] = [R[piv], R[rk]]; let inv = 1; while ((R[rk][c] * inv) % 13 !== 1) inv++;
    for (let j = 0; j < nv; j++) R[rk][j] = (R[rk][j] * inv) % 13;
    for (let r = 0; r < R.length; r++) if (r !== rk && R[r][c]) { const f = R[r][c]; for (let j = 0; j < nv; j++) R[r][j] = (((R[r][j] - f * R[rk][j]) % 13) + 13) % 13; }
    rk++;
  }
  return rk;
}
function ctx(pl) {
  const sp = pl.params.spec, T = TAB[sp.tab], A = (c) => T.indexOf(c), delta = sp.delta || 0;
  const perm = pl.params.perm, inv = []; for (let i = 0; i < 26; i++) inv[perm.charCodeAt(i) - 65] = String.fromCharCode(65 + i); // inv[lettre chiffree] = lettre avant masque
  return { sp, T, A, delta, perm, inv: inv.join(''), key: pl.params.key, c: pl.vrai, P: pl.clair, eng: pl.engrave };
}
function sources(cx, L) { // pour chaque mot connu : {pos, x, z, lettre claire} (retire si z<0 ou si z = lettre omise)
  const out = [];
  for (const [pos, ch] of KN) {
    const x = pos <= 33 ? pos : pos + cx.delta; const z = x - L;
    if (cx.P[x] !== ch) throw new Error('clair vrai != mot connu en ' + x);
    if (cx.c[x] !== cx.eng[pos]) throw new Error('chiffre vrai != grave en pos ' + pos);
    if (z < 0) continue; if (cx.delta === 1 && z === cx.sp.g) continue;
    out.push({ pos, x, z, ch });
  }
  return out;
}
function lotA(pl, cell) {
  const cx = ctx(pl), { A, T } = cx, { p, sg, side } = cell, L = cx.sp.L, s = cx.sp.s; if ((sg === 0) !== (s === 1)) throw new Error('signe incoherent');
  const ord = cx.sp.ordre; const eqs = []; let ok = true; const rows = [];
  for (const q of sources(cx, L)) {
    const D = m26(sg === 0 ? A(cx.c[q.x]) - A(cx.c[q.z]) : A(cx.c[q.x]) + A(cx.c[q.z])); const r = q.x % p; const Pstd = q.ch.charCodeAt(0) - 65, Pa = A(q.ch);
    const node = side === 0 ? Pstd : D, w = side === 0 ? D : Pa;
    // solution plantee : relation mu'(node) - kappa_r = w
    let mu, kappa;
    if (ord === 'M,V,AC') { mu = A(cx.perm[Pstd]); kappa = -cx.key[r]; if (side !== 0) throw new Error('cote'); }
    else if (ord === 'M,AC,V') { mu = A(cx.perm[Pstd]); kappa = -(cx.key[q.x % p] - s * cx.key[q.z % p]); if (side !== 0) throw new Error('cote'); }
    else if (ord === 'V,M,AC') { mu = A(cx.inv[T[D].charCodeAt(0) - 65]); kappa = cx.key[r]; if (side !== 1) throw new Error('cote'); }
    else throw new Error('ordre lot A ' + ord);
    if (m26(mu - kappa - w) !== 0) ok = false;
    const row = new Array(26 + p).fill(0); row[node] += 1; row[26 + r] -= 1; rows.push(row); eqs.push({ pos: q.pos, node, r, w });
  }
  return { n: eqs.length, vexp: eqs.length - rank13(rows, 26 + p), plantedOK: ok, eqs };
}
function lotB(pl, cell) {
  const cx = ctx(pl), { A, T } = cx, { order, p } = cell, L = cx.sp.L, s = cx.sp.s; const eqs = []; let ok = true; const rows = [];
  const nuLetter = (ch) => A(cx.inv[ch.charCodeAt(0) - 65]); // nu(lettre chiffree) = indice (dans le tableau) de la lettre avant masque
  const kN = cx.key.map((v) => m26(v - cx.key[0]));
  for (const q of sources(cx, L)) {
    const Pa = A(q.ch);
    if (order === 'O1' || order === 'O2') {
      const kp = order === 'O1' ? cx.key[q.x % p] : cx.key[q.x % p] - s * cx.key[q.z % p];
      if (m26(nuLetter(cx.c[q.x]) - s * nuLetter(cx.c[q.z]) - kp - Pa) !== 0) ok = false;
      const row = new Array(26 + p).fill(0); row[cx.c[q.x].charCodeAt(0) - 65] += 1; row[cx.c[q.z].charCodeAt(0) - 65] -= s; row[26 + (q.x % p)] -= 1; rows.push(row);
    } else { // O3 : a_j = A(C_j) - k_j ; nu(a) = A(inv[T[a]])
      const aIt = m26(A(cx.c[q.x]) - cx.key[q.x % p]), aZt = m26(A(cx.c[q.z]) - cx.key[q.z % p]); // valeurs vraies (cle plantee)
      const nu = (a) => A(cx.inv[T[a].charCodeAt(0) - 65]);
      if (m26(nu(aIt) - s * nu(aZt) - Pa) !== 0) ok = false;
      const aI = m26(A(cx.c[q.x]) - kN[q.x % p]), aZ = m26(A(cx.c[q.z]) - kN[q.z % p]); // cle normalisee k[0]=0 (jauge du solveur) : memes egalites
      const row = new Array(26).fill(0); row[aI] += 1; row[aZ] -= s; rows.push(row);
    }
    eqs.push({ pos: q.pos });
  }
  const nv = order === 'O3' ? 26 : 26 + p;
  return { n: eqs.length, vexp: eqs.length - rank13(rows, nv), plantedOK: ok, kN, eqs };
}
module.exports = { lotA, lotB, rank13 };
