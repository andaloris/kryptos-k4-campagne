// work/W22-C/resout.js : W22-C, famille F1. Recherche des parties libres d'une cellule « masque libre + cle periodique
// libre (p) + flux connu » (definitions de work/W21-V/verif_mv.js et work/W21-B/plan.md, reecrites ici sans importer ces codes).
// Role   : pour chaque cellule (texte, flux, type, p, tableau A, signe si), (1) controle d'entree : les 24 lettres connues
//          donnent-elles un systeme coherent (cycles + masque injectif) ? (2) enumeration exacte des decalages relatifs des
//          composantes (le decalage global est une symetrie : composante 0 fixee a 0) qui laissent le masque injectif ;
//          (3) recuit simule sur (combinaison de decalages, valeurs libres du masque), les 24 lettres restant justes par
//          construction ; note = moyenne log10 des quadgrammes sur les fenetres de 4 lettres entierement hors mots connus
//          et dans la zone jugee (delta 0 : 0-96 ; delta +-1 : 0-33 et 63-96).
// Relation (pour chaque lettre connue, indice x = i, ou i + delta si i >= 63 ; rang r = x mod p ; t = flux a l'indice x) :
//   a : noeud = A(P),          w = A(C) - s t       b : noeud = A(C) - s t,  w = A(P)
//   c : noeud = A(C),          w = A(P) + s t       d : noeud = A(P) + s t,  w = A(C)        m[noeud] - k[r] = w (mod 26)
// Dechiffrement d'une position quelconque : b, c : w = m[noeud(C)] - k[r] ; P = w (b) ou w - s t (c).
//                                           a, d : noeud = m^-1[w(C) + k[r]] ; P = noeud (a) ou noeud - s t (d).
// Usage  : node work/W22-C/resout.js <cellules.tsv> <GR|RK> <delta> <textes.txt> <budget> <graine> <sortie.tsv> [debut fin]
//          cellules.tsv : texte, flux, type, p, tableau, signe[, ...] (en-tete ignore si la 1re colonne vaut "texte") ;
//          textes.txt : id<TAB>chiffre (97 lettres) ; budget = nombre d'evaluations de la note par cellule.
// Entrees: work/W6-F/jeux.json (lettres connues), work/W2-P4/quadgrams.txt, work/W6-R/textes.txt (flux RK).
// Sortie : TSV : texte, flux, type, p, A, si, coherent, composantes, combinaisons, noeuds_libres, note, fenetres, clair
//          (pour delta != 0, positions 34-62 lues a l'indice i ; la note ne les utilise pas), clair_bis (34-62 a i+delta).
'use strict';
const fs = require('fs'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) {}
const m26 = x => ((x % 26) + 26) % 26;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const N = 97;
const [FCELL, FAM, DS, FTX, BS, GS, FOUT, D0, D1] = process.argv.slice(2);
const DELTA = parseInt(DS, 10), BUDGET = parseInt(BS, 10), SEED0 = parseInt(GS, 10);
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const KNOWN = new Array(N).fill(null); J.pairs.forEach(q => { KNOWN[q.pos] = q.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
if (POS.length !== 24) throw new Error('jeux');
const idx = i => (i >= 63 ? i + DELTA : i);
// zone jugee
const JUGE = new Array(N).fill(false); for (let i = 0; i < N; i++) JUGE[i] = DELTA === 0 || i <= 33 || i >= 63;
// quadgrammes
const QG = new Float64Array(26 * 26 * 26 * 26); { let tot = 0; const L = fs.readFileSync('work/W2-P4/quadgrams.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.trim().split(/\s+/));
  for (const [g, c] of L) tot += +c; QG.fill(Math.log10(0.01 / tot));
  for (const [g, c] of L) { const a = [...g].map(ch => ch.charCodeAt(0) - 65); QG[((a[0] * 26 + a[1]) * 26 + a[2]) * 26 + a[3]] = Math.log10(+c / tot); } }
// textes
const TX = {}; for (const l of fs.readFileSync(FTX, 'utf8').split(/\r?\n/)) { if (!l.trim()) continue; const f = l.split('\t'); TX[f[0]] = f[1].trim(); }
// sources RK
let RKSRC = null; if (FAM === 'RK') { RKSRC = {}; for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'); RKSRC[f[0]] = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); } }
// flux : renvoie un tableau de 99 valeurs (indice 0..98) ou null (inconnu), pour le tableau A
function flux(id, A) { const out = new Array(99).fill(null);
  if (FAM === 'GR') { const [Ls, as, rs] = id.split(':'); const L = +Ls, regle = +rs.slice(1); const k = new Array(99).fill(0);
    for (let j = 0; j < L; j++) k[j] = +as[j]; for (let n = L; n < 99; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; return k; }
  const at = id.lastIndexOf('@'), name = id.slice(0, at), o = +id.slice(at + 1), tx = RKSRC[name]; if (tx === undefined) throw new Error('source ' + name);
  for (let j = 0; j < 99; j++) if (o + j < tx.length) out[j] = AL[A].indexOf(tx[o + j]); return out; }
// quadgramme : fenetres hors mots connus, dans la zone jugee
const WIN = []; for (let i = 0; i + 3 < N; i++) { let ok = true; for (let j = i; j < i + 4; j++) if (KNOWN[j] || !JUGE[j]) ok = false; if (ok) WIN.push(i); }
// PRNG
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function traite(cell, seed) {
  const { tx, fl, type, p, A, si } = cell; const s = si === 0 ? 1 : -1, al = AL[A];
  const C = [...tx].map(ch => al.indexOf(ch)); const t = flux(fl, A);
  // contraintes
  const nd = [], rk = [], w = [];
  for (const i of POS) { const x = idx(i), tv = t[x], Pi = al.indexOf(KNOWN[i]); if (tv === null) throw new Error('flux inconnu sur mot connu');
    let a, ww; if (type === 'a') { a = Pi; ww = C[i] - s * tv; } else if (type === 'b') { a = m26(C[i] - s * tv); ww = Pi; } else if (type === 'c') { a = C[i]; ww = Pi + s * tv; } else { a = m26(Pi + s * tv); ww = C[i]; }
    nd.push(a); rk.push(x % p); w.push(m26(ww)); }
  // graphe : sommets 0..25 masque, 26..26+p-1 rangs ; off(a) - off(26+r) = w
  const tot = 26 + p, adj = Array.from({ length: tot }, () => []);
  for (let k = 0; k < 24; k++) { adj[nd[k]].push([26 + rk[k], -w[k]]); adj[26 + rk[k]].push([nd[k], w[k]]); }
  const off = new Array(tot).fill(null), compOf = new Array(tot).fill(-1); const comps = [];
  let coherent = true;
  for (let st = 0; st < tot; st++) { if (off[st] !== null || adj[st].length === 0) continue; const ci = comps.length; comps.push([]); off[st] = 0; compOf[st] = ci; const q = [st];
    while (q.length) { const u = q.pop(); comps[ci].push(u); for (const [v, dw] of adj[u]) { // off(v) = off(u) + dw  (u masque, v rang : off(v) = off(u) - w)
        const want = m26(off[u] + dw); if (off[v] === null) { off[v] = want; compOf[v] = ci; q.push(v); } else if (off[v] !== want) coherent = false; } } }
  const res = { coherent: false, nc: comps.length, ncomb: 0, nlib: 0, note: -99, clair: '', clair2: '' };
  if (!coherent) return res;
  // injectivite interne
  const cm = comps.map(cc => { let mk = 0; for (const u of cc) if (u < 26) { const b = 1 << off[u]; if (mk & b) return -1; mk |= b; } return mk; });
  if (cm.some(x => x === -1)) return res;
  const rangsLibres = []; for (let r = 0; r < p; r++) if (off[26 + r] === null) rangsLibres.push(r);
  // combinaisons de decalages (composante 0 a 0)
  const rot = (mk, d) => d === 0 ? mk : (((mk << d) | (mk >>> (26 - d))) & 0x3FFFFFF);
  const combos = []; const cur = new Array(comps.length).fill(0); let explos = false;
  (function rec(j, used) { if (combos.length > 200000) { explos = true; return; } if (j === comps.length) { combos.push(cur.slice()); return; }
    for (let d = 0; d < (j === 0 ? 1 : 26); d++) { const r = rot(cm[j], d); if (r & used) continue; cur[j] = d; rec(j + 1, used | r); } })(0, 0);
  res.ncomb = combos.length; if (!combos.length) return res; res.coherent = true; if (explos) res.ncomb = -combos.length;
  const fixedNodes = []; for (let u = 0; u < 26; u++) if (off[u] !== null) fixedNodes.push(u);
  const freeNodes = []; for (let u = 0; u < 26; u++) if (off[u] === null) freeNodes.push(u);
  res.nlib = freeNodes.length;
  // donnees de dechiffrement par position
  const T = new Array(N), R = new Array(N), T2 = new Array(N), R2 = new Array(N);
  for (let i = 0; i < N; i++) { const x = idx(i); T[i] = t[x]; R[i] = x % p; const x2 = (DELTA !== 0 && i >= 34 && i <= 62) ? i + DELTA : x; T2[i] = t[x2]; R2[i] = x2 % p; }
  const rnd = rng(seed);
  const m = new Int32Array(26), minv = new Int32Array(26), key = new Int32Array(p), P = new Int32Array(N);
  function pose(cb) { // pose les noeuds fixes et la cle d'apres la combinaison ; renvoie le masque des valeurs prises
    let used = 0; for (const u of fixedNodes) { m[u] = m26(off[u] + cb[compOf[u]]); used |= 1 << m[u]; }
    for (let r = 0; r < p; r++) if (off[26 + r] !== null) key[r] = m26(off[26 + r] + cb[compOf[26 + r]]); return used; }
  function dechiffre(Tt, Rr, out) { for (let u = 0; u < 26; u++) minv[m[u]] = u;
    for (let i = 0; i < N; i++) { const tv = Tt[i]; if (tv === null || tv === undefined) { out[i] = -1; continue; } const kr = key[Rr[i]];
      if (type === 'b' || type === 'c') { const nod = m26(C[i] - (type === 'b' ? s * tv : 0)); const ww = m26(m[nod] - kr); out[i] = type === 'b' ? ww : m26(ww - s * tv); }
      else { const ww = m26(C[i] + (type === 'a' ? -s * tv : 0) + kr); const nod = minv[ww]; out[i] = type === 'a' ? nod : m26(nod - s * tv); } }
    return out; }
  const STD = Int32Array.from(al, ch => ch.charCodeAt(0) - 65), S = new Int32Array(N); // indice du tableau A -> lettre standard (quadgrammes)
  function note() { dechiffre(T, R, P); for (let i = 0; i < N; i++) S[i] = P[i] < 0 ? -1 : STD[P[i]]; let sc = 0, nw = 0; for (const i of WIN) { if (S[i] < 0 || S[i + 1] < 0 || S[i + 2] < 0 || S[i + 3] < 0) continue; sc += QG[((S[i] * 26 + S[i + 1]) * 26 + S[i + 2]) * 26 + S[i + 3]]; nw++; } return nw ? sc / nw : -99; }
  // controle : les 24 lettres connues avec n'importe quelle completion
  function complete(used) { const vals = []; for (let v = 0; v < 26; v++) if (!(used & (1 << v))) vals.push(v); for (let j = vals.length - 1; j > 0; j--) { const k = Math.floor(rnd() * (j + 1)); [vals[j], vals[k]] = [vals[k], vals[j]]; } freeNodes.forEach((u, j) => { m[u] = vals[j]; }); }
  { const used = pose(combos[0]); for (const r of rangsLibres) key[r] = 0; complete(used); dechiffre(T, R, P); for (const i of POS) if (al[P[i]] !== KNOWN[i]) throw new Error('lettre connue fausse ' + i + ' ' + JSON.stringify(cell)); }
  // recuit : etapes par depart
  const STEPS = 20000, NDEP = BUDGET > 0 ? Math.max(1, Math.floor(BUDGET / STEPS)) : 0; // budget 0 = controle d'entree seul
  let best = -99, bestP = null, bestP2 = null, nwBest = 0;
  const canSwap = freeNodes.length >= 2, canComb = combos.length > 1, canKey = rangsLibres.length > 0;
  for (let dep = 0; dep < NDEP; dep++) {
    let ci = Math.floor(rnd() * combos.length); let used = pose(combos[ci]); for (const r of rangsLibres) key[r] = Math.floor(rnd() * 26); complete(used);
    let sc = note(), lb = sc, T0 = 0.6, T1 = 0.01;
    if (!canSwap && !canComb && !canKey) { if (sc > best) { best = sc; bestP = dechiffre(T, R, new Int32Array(N)); bestP2 = dechiffre(T2, R2, new Int32Array(N)); } continue; }
    for (let it = 0; it < STEPS; it++) { const temp = T0 * Math.pow(T1 / T0, it / STEPS); const u = rnd();
      if (canComb && (u < 0.08 || !canSwap)) { // changer de combinaison : les noeuds libres gardent leur valeur si elle reste libre
        const nci = Math.floor(rnd() * combos.length); if (nci === ci) continue; const sm = Int32Array.from(m), sk = Int32Array.from(key);
        const nu = pose(combos[nci]); const pris = new Set(); const aRe = []; for (const f of freeNodes) { if (nu & (1 << m[f]) || pris.has(m[f])) aRe.push(f); else pris.add(m[f]); }
        const vals = []; for (let v = 0; v < 26; v++) if (!(nu & (1 << v)) && !pris.has(v)) vals.push(v); for (let j = vals.length - 1; j > 0; j--) { const k = Math.floor(rnd() * (j + 1)); [vals[j], vals[k]] = [vals[k], vals[j]]; }
        aRe.forEach((f, j) => { m[f] = vals[j]; });
        const ns = note(); if (ns >= sc || rnd() < Math.exp((ns - sc) * WIN.length / temp / 10)) { sc = ns; ci = nci; } else { m.set(sm); key.set(sk); } }
      else if (canKey && u < 0.12) { const r = rangsLibres[Math.floor(rnd() * rangsLibres.length)], old = key[r]; key[r] = Math.floor(rnd() * 26); const ns = note(); if (ns >= sc || rnd() < Math.exp((ns - sc) * WIN.length / temp / 10)) sc = ns; else key[r] = old; }
      else if (canSwap) { const a = freeNodes[Math.floor(rnd() * freeNodes.length)], b = freeNodes[Math.floor(rnd() * freeNodes.length)]; if (a === b) continue; let x = m[a]; m[a] = m[b]; m[b] = x;
        const ns = note(); if (ns >= sc || rnd() < Math.exp((ns - sc) * WIN.length / temp / 10)) sc = ns; else { x = m[a]; m[a] = m[b]; m[b] = x; } }
      if (sc > best) { best = sc; bestP = dechiffre(T, R, new Int32Array(N)); bestP2 = dechiffre(T2, R2, new Int32Array(N)); for (const i of POS) if (al[bestP[i]] !== KNOWN[i]) throw new Error('derive'); } } }
  res.note = best; res.nw = WIN.length;
  const lit = arr => Array.from(arr, v => v < 0 ? '?' : al[v]).join('');
  res.clair = bestP ? lit(bestP) : ''; res.clair2 = bestP2 ? lit(bestP2) : ''; return res;
}
// ----------------------------------------------------------------------------------------------------------------- passe
const lignes = fs.readFileSync(FCELL, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')).filter(f => f[0] !== 'texte');
const d0 = D0 ? parseInt(D0, 10) : 0, d1 = D1 ? parseInt(D1, 10) : lignes.length - 1;
let out = 'texte\tflux\ttype\tp\tA\tsi\tcoherent\tcomposantes\tcombinaisons\tnoeuds_libres\tnote\tfenetres\tclair\tclair_bis\n'; const t0 = Date.now();
for (let li = d0; li <= d1 && li < lignes.length; li++) { const f = lignes[li]; const cell = { id: f[0], tx: TX[f[0]], fl: f[1], type: f[2], p: +f[3], A: +f[4], si: +f[5] };
  if (!cell.tx) throw new Error('texte ' + f[0]);
  const r = traite(cell, (SEED0 * 1000003 + li * 7919) >>> 0);
  out += [cell.id, cell.fl, cell.type, cell.p, cell.A, cell.si, r.coherent ? 1 : 0, r.nc, r.ncomb, r.nlib, r.note.toFixed(3), WIN.length, r.clair, r.clair2].join('\t') + '\n';
  fs.writeFileSync(FOUT, out); }
fs.appendFileSync(FOUT.replace(/\.tsv$/, '') + '_log.txt', 'resout.js ' + process.argv.slice(2).join(' ') + ' : ' + (d1 - d0 + 1) + ' cellules, ' + Math.round((Date.now() - t0) / 1000) + ' s, ' + new Date().toLocaleString('fr-FR') + '\n');
