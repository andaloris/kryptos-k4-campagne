'use strict';
// lis27.js (W27-A) : LECTURE d'une cellule « masque libre + cle periodique libre (p) + flux D lu sur le chiffre » (methode de E73 : work/W22-C/resout.js, reecrite sur des tableaux
//   de flux deja calcules). Une cellule = {type 'a'|'b', p, A, C[97] (indices du tableau), T[97] (flux t : D_i = C_i - t_i, ou null si D_i inconnu), R[97] (rang de cle), JUGE[97] (zone jugee)}.
//   Relation (pour chaque lettre connue i avec T[i] != null) : type a : noeud = A(P), w = D ; type b : noeud = D, w = A(P) ; m[noeud] - k[R[i]] = w (mod 26).
// Role   : (1) controle d'entree : cycles + masque injectif (au moins une combinaison de decalages des composantes) ; enumeration exacte des combinaisons (composante 0 fixee) ;
//          (2) recuit simule sur (combinaison, valeurs libres du masque, rangs libres de la cle), les lettres connues restant JUSTES a chaque pas (verifie) ;
//          note = moyenne log10 des quadgrammes (work/W2-P4/quadgrams.txt, plancher log10(0,01/total)) sur les fenetres de 4 positions entierement hors mots connus, dans la zone jugee et
//          dont les 4 positions ont un flux defini. BUDGET = nombre de pas (10 departs x 20 000) ; T(it) = 0,6 x (0,01/0,6)^(it/20000) ; acceptation exp(delta_somme/(10 T)).
// Usage  : bibliotheque : const R = require('./lis27.js'); R.lire(cell, budget, graine) -> {coherent, nc, ncomb, nlib, rlib, n, v, note, nw, clair}.
//          budget 0 = controle d'entree seul.   Entrees : work/W6-F/jeux.json (mots connus), work/W2-P4/quadgrams.txt.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const m26 = (x) => ((x % 26) + 26) % 26;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const N = 97;
const J = JSON.parse(fs.readFileSync(path.join(ROOT, 'work/W6-F/jeux.json'), 'utf8'));
const KNOWN = new Array(N).fill(null); J.pairs.forEach((q) => { KNOWN[q.pos] = q.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
const QG = new Float64Array(26 * 26 * 26 * 26);
{ let tot = 0; const Ls = fs.readFileSync(path.join(ROOT, 'work/W2-P4/quadgrams.txt'), 'utf8').split(/\r?\n/).filter((l) => l.trim()).map((l) => l.trim().split(/\s+/));
  for (const [g, c] of Ls) tot += +c; QG.fill(Math.log10(0.01 / tot));
  for (const [g, c] of Ls) { const a = [...g].map((ch) => ch.charCodeAt(0) - 65); QG[((a[0] * 26 + a[1]) * 26 + a[2]) * 26 + a[3]] = Math.log10(+c / tot); } }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function fenetres(cell) { const W = []; for (let i = 0; i + 3 < N; i++) { let ok = true; for (let j = i; j < i + 4; j++) if (KNOWN[j] || !cell.JUGE[j] || cell.T[j] === null) ok = false; if (ok) W.push(i); } return W; }
function lire(cell, BUDGET, seed) {
  const { type, p, A, C, T, R } = cell; const al = AL[A];
  const nd = [], rk = [], w = [];
  for (const i of POS) { const tv = T[i]; if (tv === null) continue; const Pi = al.indexOf(KNOWN[i]); let a, ww;
    if (type === 'a') { a = Pi; ww = C[i] - tv; } else { a = m26(C[i] - tv); ww = Pi; }
    nd.push(a); rk.push(R[i]); w.push(m26(ww)); }
  const ne = nd.length, WIN = fenetres(cell);
  const tot = 26 + p, adj = Array.from({ length: tot }, () => []);
  for (let k = 0; k < ne; k++) { adj[nd[k]].push([26 + rk[k], -w[k]]); adj[26 + rk[k]].push([nd[k], w[k]]); }
  const off = new Array(tot).fill(null), compOf = new Array(tot).fill(-1), comps = []; let coherent = true;
  for (let st = 0; st < tot; st++) { if (off[st] !== null || adj[st].length === 0) continue; const ci = comps.length; comps.push([]); off[st] = 0; compOf[st] = ci; const q = [st];
    while (q.length) { const u = q.pop(); comps[ci].push(u); for (const [v, dw] of adj[u]) { const want = m26(off[u] + dw); if (off[v] === null) { off[v] = want; compOf[v] = ci; q.push(v); } else if (off[v] !== want) coherent = false; } } }
  let touched = 0; for (const cc of comps) touched += cc.length;
  const res = { coherent: false, nc: comps.length, ncomb: 0, nlib: 0, rlib: 0, n: ne, v: ne - touched + comps.length, note: -99, nw: WIN.length, clair: '' };
  if (!coherent) return res;
  const cm = comps.map((cc) => { let mk = 0; for (const u of cc) if (u < 26) { const b = 1 << off[u]; if (mk & b) return -1; mk |= b; } return mk; });
  if (cm.some((x) => x === -1)) return res;
  const rangsLibres = []; for (let r = 0; r < p; r++) if (off[26 + r] === null) rangsLibres.push(r);
  const rot = (mk, d) => d === 0 ? mk : (((mk << d) | (mk >>> (26 - d))) & 0x3FFFFFF);
  const combos = []; const cur = new Array(comps.length).fill(0); let explos = false;
  (function rec(j, used) { if (combos.length > 200000) { explos = true; return; } if (j === comps.length) { combos.push(cur.slice()); return; }
    for (let d = 0; d < (j === 0 ? 1 : 26); d++) { const r = rot(cm[j], d); if (r & used) continue; cur[j] = d; rec(j + 1, used | r); } })(0, 0);
  res.ncomb = combos.length; if (!combos.length) return res; res.coherent = true; if (explos) res.ncomb = -combos.length;
  const fixedNodes = [], freeNodes = []; for (let u = 0; u < 26; u++) (off[u] !== null ? fixedNodes : freeNodes).push(u);
  res.nlib = freeNodes.length; res.rlib = rangsLibres.length;
  const rnd = rng(seed), m = new Int32Array(26), minv = new Int32Array(26), key = new Int32Array(p), P = new Int32Array(N);
  function pose(cb) { let used = 0; for (const u of fixedNodes) { m[u] = m26(off[u] + cb[compOf[u]]); used |= 1 << m[u]; }
    for (let r = 0; r < p; r++) if (off[26 + r] !== null) key[r] = m26(off[26 + r] + cb[compOf[26 + r]]); return used; }
  function dechiffre(out) { for (let u = 0; u < 26; u++) minv[m[u]] = u;
    for (let i = 0; i < N; i++) { const tv = T[i]; if (tv === null) { out[i] = -1; continue; } const kr = key[R[i]];
      if (type === 'b') out[i] = m26(m[m26(C[i] - tv)] - kr); else out[i] = minv[m26(C[i] - tv + kr)]; }
    return out; }
  const STD = Int32Array.from(al, (ch) => ch.charCodeAt(0) - 65), S = new Int32Array(N);
  function note() { dechiffre(P); for (let i = 0; i < N; i++) S[i] = P[i] < 0 ? -1 : STD[P[i]]; let sc = 0, nw = 0;
    for (const i of WIN) { if (S[i] < 0 || S[i + 1] < 0 || S[i + 2] < 0 || S[i + 3] < 0) continue; sc += QG[((S[i] * 26 + S[i + 1]) * 26 + S[i + 2]) * 26 + S[i + 3]]; nw++; } return nw ? sc / nw : -99; }
  function complete(used) { const vals = []; for (let v = 0; v < 26; v++) if (!(used & (1 << v))) vals.push(v); for (let j = vals.length - 1; j > 0; j--) { const k = Math.floor(rnd() * (j + 1)); [vals[j], vals[k]] = [vals[k], vals[j]]; } freeNodes.forEach((u, j) => { m[u] = vals[j]; }); }
  { const used = pose(combos[0]); for (const r of rangsLibres) key[r] = 0; complete(used); dechiffre(P); for (const i of POS) if (T[i] !== null && al[P[i]] !== KNOWN[i]) throw new Error('lettre connue fausse ' + i); }
  const STEPS = 20000, NDEP = BUDGET > 0 ? Math.max(1, Math.floor(BUDGET / STEPS)) : 0;
  let best = -100, bestP = null;
  const canSwap = freeNodes.length >= 2, canComb = combos.length > 1, canKey = rangsLibres.length > 0, NW = Math.max(1, WIN.length);
  const verifie = () => { for (const i of POS) if (T[i] !== null && al[P[i]] !== KNOWN[i]) throw new Error('derive'); };
  for (let dep = 0; dep < NDEP; dep++) {
    let ci = Math.floor(rnd() * combos.length); let used = pose(combos[ci]); for (const r of rangsLibres) key[r] = Math.floor(rnd() * 26); complete(used);
    let sc = note();
    if (!canSwap && !canComb && !canKey) { if (sc > best) { best = sc; bestP = dechiffre(new Int32Array(N)); } continue; }
    for (let it = 0; it < STEPS; it++) { const temp = 0.6 * Math.pow(0.01 / 0.6, it / STEPS); const u = rnd();
      if (canComb && (u < 0.08 || !canSwap)) {
        const nci = Math.floor(rnd() * combos.length); if (nci === ci) continue; const sm = Int32Array.from(m), sk = Int32Array.from(key);
        const nu = pose(combos[nci]); const pris = new Set(); const aRe = []; for (const f of freeNodes) { if (nu & (1 << m[f]) || pris.has(m[f])) aRe.push(f); else pris.add(m[f]); }
        const vals = []; for (let v = 0; v < 26; v++) if (!(nu & (1 << v)) && !pris.has(v)) vals.push(v); for (let j = vals.length - 1; j > 0; j--) { const k = Math.floor(rnd() * (j + 1)); [vals[j], vals[k]] = [vals[k], vals[j]]; }
        aRe.forEach((f, j) => { m[f] = vals[j]; });
        const ns = note(); if (ns >= sc || rnd() < Math.exp((ns - sc) * NW / temp / 10)) { sc = ns; ci = nci; } else { m.set(sm); key.set(sk); } }
      else if (canKey && u < 0.12) { const r = rangsLibres[Math.floor(rnd() * rangsLibres.length)], old = key[r]; key[r] = Math.floor(rnd() * 26); const ns = note(); if (ns >= sc || rnd() < Math.exp((ns - sc) * NW / temp / 10)) sc = ns; else key[r] = old; }
      else if (canSwap) { const a = freeNodes[Math.floor(rnd() * freeNodes.length)], b = freeNodes[Math.floor(rnd() * freeNodes.length)]; if (a === b) continue; let x = m[a]; m[a] = m[b]; m[b] = x;
        const ns = note(); if (ns >= sc || rnd() < Math.exp((ns - sc) * NW / temp / 10)) sc = ns; else { x = m[a]; m[a] = m[b]; m[b] = x; } }
      if (sc > best) { best = sc; bestP = dechiffre(new Int32Array(N)); for (const i of POS) if (T[i] !== null && al[bestP[i]] !== KNOWN[i]) throw new Error('derive'); } } }
  res.note = best; res.clair = bestP ? Array.from(bestP, (v) => v < 0 ? '?' : al[v]).join('') : ''; return res;
}
module.exports = { lire, KNOWN, POS, AL, N, QG, rng, fenetres };
