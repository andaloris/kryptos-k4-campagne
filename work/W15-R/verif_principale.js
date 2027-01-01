// W15-R : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent).
// Usage : node verif_principale.js > verif_principale.txt   (un fil, une a deux minutes)
// Hypothese rejouee : C[T[i]] = S2(S1(P[i])), deux cles periodiques LIBRES (p1 sur la position i du clair, p2 sur la position
//   T[i] du chiffre), meme tableau, 4 flux (std-D d=c-p, std-S d=c+p, kry-D, kry-S), periodes 2 a 26 ; T dans les familles
//   ROUTE, RAIL, ROT du sous-agent (fichiers route.txt, rail.txt, rot.txt : description, classe, 97 valeurs T[i]).
// Section 1 : familles. Relit les trois fichiers, compte les groupes (transpositions distinctes sur les 24 positions connues),
//   verifie qu'aucun n'est dans la famille W5-C (regeneree ici), et REGENERE a part les familles RAIL et ROT a partir de leur
//   definition pour comparer les ensembles de groupes.
// Section 2 : jeu de base, K4 : comptes des systemes coherents par nombre de verifications h et par flux, pour chaque famille ;
//   compare a k_<famille>_cnt.tsv ; meilleure lecture hors mots connus, comparee a k_<famille>_best.tsv.
// Section 3 : jeux 11 (sans A en 31) et 21 (sans L en 70) : systemes coherents a h >= 5 ; puis examen du systeme signale
//   (route de largeur 7, std-S, p1=2, p2=25) : coherence dans les trois jeux, cycle en defaut, lettres predites, lecture.
// Section 4 : nombre attendu par hasard de systemes coherents a h >= 8 sur les 24 jeux "une lettre en moins".
// Entrees : route.txt, rail.txt, rot.txt, k_*_cnt.tsv, k_*_best.tsv, k_*_struct.tsv ; ../W6-F/jeux.json ; ../W2-P4/quadgrams.txt.
'use strict';
const fs = require('fs'), path = require('path');
const DIR = __dirname, t0 = Date.now();
const N = 97;
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const SN = ['std-D', 'std-S', 'kry-D', 'kry-S'];
const mod26 = x => ((x % 26) + 26) % 26;
const out = s => console.log(s);
const J = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'W6-F', 'jeux.json'), 'utf8'));
function jeu(id) { const s = J.sets.find(x => x.id === id); if (s.delta !== 0) throw new Error('jeu decale non gere ici'); const k = new Array(N).fill(null); J.pairs.forEach((p, j) => { if (j !== s.remove) k[p.pos] = p.p; }); return { id, desc: s.desc, known: k, pos: k.map((x, i) => x ? i : -1).filter(i => i >= 0) }; }
const BASE = jeu(0); if (BASE.pos.length !== 24) throw new Error('jeu de base');

// ---------- quadgrammes ----------
const quad = new Float64Array(26 * 26 * 26 * 26);
{ const L = []; let total = 0;
  for (const ln of fs.readFileSync(path.join(DIR, '..', 'W2-P4', 'quadgrams.txt'), 'utf8').split(/\r?\n/)) { const f = ln.trim().split(/\s+/); if (f.length < 2 || !/^[A-Z]{4}$/.test(f[0])) continue; total += +f[1]; L.push([f[0], +f[1]]); }
  quad.fill(Math.log10(0.01 / total));
  for (const [g, n] of L) { let id = 0; for (let k = 0; k < 4; k++) id = id * 26 + (g.charCodeAt(k) - 65); quad[id] = Math.log10(n / total); } }

// ---------- famille W5-C (pour l'exclusion) ----------
function decim(a, b) { const T = new Uint8Array(N); for (let i = 0; i < N; i++) T[i] = (a * i + b) % N; return T; }
function colonnes(w, ord, sens) { const lu = []; for (const c of ord) { const col = []; for (let p = c; p < N; p += w) col.push(p); if (sens === 1) col.reverse(); for (const p of col) lu.push(p); } const T = new Uint8Array(N); lu.forEach((p, k) => { T[p] = k; }); return T; }
function inverse(T) { const U = new Uint8Array(N); for (let i = 0; i < N; i++) U[T[i]] = i; return U; }
function permutations(w) { const res = [], cur = [], used = new Array(w).fill(false); (function rec() { if (cur.length === w) { res.push(cur.slice()); return; } for (let x = 0; x < w; x++) if (!used[x]) { used[x] = true; cur.push(x); rec(); cur.pop(); used[x] = false; } })(); return res; }
const sig = (T, pos) => { let s = ''; for (const i of pos) s += String.fromCharCode(T[i]); return s; };
const w5c = new Set();
for (let a = 1; a < N; a++) for (let b = 0; b < N; b++) w5c.add(sig(decim(a, b), BASE.pos));
for (let w = 2; w <= 8; w++) for (const ord of permutations(w)) for (let sens = 0; sens < 2; sens++) { const T = colonnes(w, ord, sens); w5c.add(sig(T, BASE.pos)); w5c.add(sig(inverse(T), BASE.pos)); }

// ---------- familles regenerees a part ----------
function depuisLecture(lu) { const T = new Uint8Array(N); lu.forEach((p, k) => { T[p] = k; }); return T; } // lu[k] = position du clair lue en k-ieme
function rail(r, off, sens) { // palissade : la lettre i va sur le rail zigzag(i + off) ; rails releves de haut en bas (sens 0) ou de bas en haut (sens 1)
  const per = 2 * (r - 1), rails = []; for (let k = 0; k < r; k++) rails.push([]);
  for (let i = 0; i < N; i++) { let z = (i + off) % per; if (z >= r) z = per - z; rails[z].push(i); }
  if (sens === 1) rails.reverse(); return depuisLecture([].concat(...rails)); }
function tourne(seq, w, horaire, masque) { // seq ecrit par rangees de largeur w (cases vides en fin de derniere rangee, ou en debut de premiere si masque 1), quart de tour, relu par rangees
  const n = seq.length, R = Math.ceil(n / w), vide = R * w - n, g = new Array(R * w).fill(-1);
  for (let k = 0; k < n; k++) g[masque === 1 ? k + vide : k] = seq[k];
  const o = [];
  if (horaire) { for (let c = 0; c < w; c++) for (let r = R - 1; r >= 0; r--) { const x = g[r * w + c]; if (x >= 0) o.push(x); } }
  else { for (let c = w - 1; c >= 0; c--) for (let r = 0; r < R; r++) { const x = g[r * w + c]; if (x >= 0) o.push(x); } }
  return o; }
const ident = []; for (let i = 0; i < N; i++) ident.push(i);
const mesRail = new Set(), mesRot = new Set(); let nRail = 0, nRot = 0;
for (let r = 2; r <= 48; r++) for (let off = 0; off < 2 * (r - 1); off++) for (let s = 0; s < 2; s++) { const T = rail(r, off, s); nRail++; mesRail.add(sig(T, BASE.pos)); mesRail.add(sig(inverse(T), BASE.pos)); }
for (let m = 0; m < 2; m++) for (let w1 = 2; w1 <= 48; w1++) for (let h1 = 0; h1 < 2; h1++) { const a = tourne(ident, w1, h1 === 1, m); let T = depuisLecture(a); nRot++; mesRot.add(sig(T, BASE.pos)); mesRot.add(sig(inverse(T), BASE.pos));
  for (let w2 = 2; w2 <= 48; w2++) for (let h2 = 0; h2 < 2; h2++) { T = depuisLecture(tourne(a, w2, h2 === 1, m)); nRot++; mesRot.add(sig(T, BASE.pos)); mesRot.add(sig(inverse(T), BASE.pos)); } }

// ---------- lecture des fichiers du sous-agent ----------
function charge(nom) { const perms = []; for (const ln of fs.readFileSync(path.join(DIR, nom + '.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'); const v = f[2].trim().split(/\s+/).map(Number); if (v.length !== N || new Set(v).size !== N) throw new Error('ligne invalide ' + f[0]); perms.push({ d: f[0], cls: f[1], T: Uint8Array.from(v) }); } return perms; }
const FAM = {}; for (const nom of ['route', 'rail', 'rot']) FAM[nom] = charge(nom);
function groupes(perms, pos) { const g = new Map(); for (const p of perms) { const k = sig(p.T, pos) + '|' + p.cls; let a = g.get(k); if (!a) { a = []; g.set(k, a); } a.push(p); } return g; }
out('Recomptage W15-R par la session principale -- ' + new Date().toLocaleString('fr-FR'));
out(''); out('== Section 1 : familles ==');
const attendu = { route: 12608, rail: 4270, rot: 33940 };
for (const nom of ['route', 'rail', 'rot']) { const g = groupes(FAM[nom], BASE.pos); const sigs = new Set([...g.keys()].map(k => k.split('|')[0])); const dansW5C = [...sigs].filter(s => w5c.has(s)).length;
  let l = nom + ' : ' + FAM[nom].length + ' permutations dans le fichier, ' + g.size + ' groupes (attendu ' + attendu[nom] + '), dont deja dans W5-C : ' + dansW5C;
  if (nom !== 'route') { const mes = nom === 'rail' ? mesRail : mesRot, neuf = [...mes].filter(s => !w5c.has(s)); const communs = neuf.filter(s => sigs.has(s)).length;
    l += ' ; regeneration a part : ' + (nom === 'rail' ? nRail : nRot) + ' engendrees, ' + mes.size + ' groupes, ' + neuf.length + ' hors W5-C ; communs avec le fichier ' + communs + ' ; seulement ici ' + (neuf.length - communs) + ' ; seulement dans le fichier ' + (sigs.size - communs); }
  out(l); }

// ---------- chemin lent ----------
function systeme(T, p1, p2, s, jx) {
  const al = s < 2 ? STD : KRY, S = s % 2 === 1, comp = new Array(p1 + p2).fill(-1), val = new Array(p1 + p2).fill(0);
  const E = jx.pos.map(i => { const c = al.indexOf(K4[T[i]]), p = al.indexOf(jx.known[i]); return { i, a: i % p1, b: p1 + T[i] % p2, d: S ? c + p : c - p }; });
  const used = new Array(E.length).fill(false), defauts = []; let nc = 0, h = 0;
  while (true) { let ch = true;
    while (ch) { ch = false; E.forEach((e, k) => { if (used[k]) return;
      if (comp[e.a] >= 0 && comp[e.b] >= 0) { used[k] = true; ch = true; h++; if (mod26(val[e.a] + val[e.b] - e.d) !== 0) defauts.push(e.i); }
      else if (comp[e.a] >= 0) { used[k] = true; ch = true; comp[e.b] = comp[e.a]; val[e.b] = e.d - val[e.a]; }
      else if (comp[e.b] >= 0) { used[k] = true; ch = true; comp[e.a] = comp[e.b]; val[e.a] = e.d - val[e.b]; } }); }
    const k = E.findIndex((e, q) => !used[q]); if (k < 0) break; const e = E[k]; used[k] = true; comp[e.a] = nc; val[e.a] = 0; comp[e.b] = nc; val[e.b] = e.d; nc++; }
  let clair = '', nfix = 0; const fix = new Uint8Array(N), pl = new Int8Array(N);
  for (let i = 0; i < N; i++) { const a = i % p1, b = p1 + T[i] % p2; if (comp[a] >= 0 && comp[a] === comp[b]) { const ks = val[a] + val[b], c = al.indexOf(K4[T[i]]), p = mod26(S ? ks - c : c - ks); fix[i] = 1; nfix++; clair += al[p]; pl[i] = al.charCodeAt(p) - 65; } else clair += '.'; }
  let nw = 0, sum = 0, nwS = 0, sumS = 0;
  for (let j = 0; j + 3 < N; j++) if (fix[j] && fix[j + 1] && fix[j + 2] && fix[j + 3]) { const q = quad[((pl[j] * 26 + pl[j + 1]) * 26 + pl[j + 2]) * 26 + pl[j + 3]]; const nk = [0, 1, 2, 3].filter(k => BASE.known[j + k]).length; if (nk < 4) { nw++; sum += q; } if (nk === 0) { nwS++; sumS += q; } }
  return { coherent: defauts.length === 0, h, defauts, nfix, clair, nw, note: nw ? sum / nw : -99, nwS, noteS: nwS ? sumS / nwS : -99, E };
}

// ---------- chemin rapide : comptes par h et par flux, lecture ----------
const PMIN = 2, PMAX = 26;
const IDXK = new Int8Array(26); for (let x = 0; x < 26; x++) IDXK[x] = KRY.indexOf(STD[x]);
const KRY2STD = new Int8Array(26); for (let x = 0; x < 26; x++) KRY2STD[x] = KRY.charCodeAt(x) - 65;
const C = new Int8Array(N); for (let i = 0; i < N; i++) C[i] = K4.charCodeAt(i) - 65;
function compte(perms, jx, lire, hmin, gpos) { // gpos : positions qui definissent les groupes (le sous-agent garde toujours les 24 du jeu de base)
  const pos = jx.pos, m = pos.length, g = groupes(perms, gpos || pos);
  const allKnown = new Uint8Array(N); for (let j = 0; j + 3 < N; j++) allKnown[j] = (jx.known[j] && jx.known[j + 1] && jx.known[j + 2] && jx.known[j + 3]) ? 1 : 0;
  const IM = new Uint8Array((PMAX + 1) * m), IMF = new Uint8Array((PMAX + 1) * N);
  for (let p = PMIN; p <= PMAX; p++) { for (let j = 0; j < m; j++) IM[p * m + j] = pos[j] % p; for (let i = 0; i < N; i++) IMF[p * N + i] = i % p; }
  const cnt = [0, 1, 2, 3].map(() => new Array(26).fill(0)), stru = new Array(26).fill(0), forts = [];
  const par = new Int32Array(64), pot = new Int32Array(256), rt = new Int32Array(64), ptl = new Int32Array(256), TM = new Uint8Array((PMAX + 1) * m), dd = new Int32Array(4 * m), fix = new Uint8Array(N), pl = new Int8Array(N), na = new Uint8Array(N), nb = new Uint8Array(N);
  let best = -99, bestD = '';
  for (const [, mem] of g) { const T0 = mem[0].T;
    for (let j = 0; j < m; j++) { const t = T0[pos[j]], cs = C[t], ps = jx.known[pos[j]].charCodeAt(0) - 65, ck = IDXK[cs], pk = IDXK[ps]; dd[j * 4] = cs - ps; dd[j * 4 + 1] = cs + ps; dd[j * 4 + 2] = ck - pk; dd[j * 4 + 3] = ck + pk; for (let p = PMIN; p <= PMAX; p++) TM[p * m + j] = t % p; }
    for (let p1 = PMIN; p1 <= PMAX; p1++) for (let p2 = PMIN; p2 <= PMAX; p2++) { const n = p1 + p2; for (let q = 0; q < n; q++) par[q] = q; let alive = 15, h = 0;
      for (let j = 0; j < m; j++) { let ra = IM[p1 * m + j], a0 = 0, a1 = 0, a2 = 0, a3 = 0; while (par[ra] !== ra) { const q = ra << 2; a0 += pot[q]; a1 += pot[q + 1]; a2 += pot[q + 2]; a3 += pot[q + 3]; ra = par[ra]; }
        let rb = p1 + TM[p2 * m + j], b0 = 0, b1 = 0, b2 = 0, b3 = 0; while (par[rb] !== rb) { const q = rb << 2; b0 += pot[q]; b1 += pot[q + 1]; b2 += pot[q + 2]; b3 += pot[q + 3]; rb = par[rb]; }
        const e = j << 2;
        if (ra === rb) { h++; if ((alive & 1) && (a0 - b0 - dd[e]) % 26 !== 0) alive &= ~1; if ((alive & 2) && (a1 - b1 - dd[e + 1]) % 26 !== 0) alive &= ~2; if ((alive & 4) && (a2 - b2 - dd[e + 2]) % 26 !== 0) alive &= ~4; if ((alive & 8) && (a3 - b3 - dd[e + 3]) % 26 !== 0) alive &= ~8; }
        else { par[rb] = ra; const q = rb << 2; pot[q] = a0 - dd[e] - b0; pot[q + 1] = a1 - dd[e + 1] - b1; pot[q + 2] = a2 - dd[e + 2] - b2; pot[q + 3] = a3 - dd[e + 3] - b3; } }
      stru[h]++; if (!alive) continue;
      for (let s = 0; s < 4; s++) if (alive & (1 << s)) { cnt[s][h]++; if (h >= hmin) forts.push({ s, p1, p2, h, d: mem[0].d, T: T0 }); }
      if (!lire) continue;
      for (let q = 0; q < n; q++) { let r = q, x0 = 0, x1 = 0, x2 = 0, x3 = 0; while (par[r] !== r) { const z = r << 2; x0 += pot[z]; x1 += pot[z + 1]; x2 += pot[z + 2]; x3 += pot[z + 3]; r = par[r]; } rt[q] = r; const z = q << 2; ptl[z] = x0; ptl[z + 1] = x1; ptl[z + 2] = x2; ptl[z + 3] = x3; }
      for (let k = 0; k < mem.length; k++) { const T = mem[k].T; let nf = 0;
        for (let i = 0; i < N; i++) { const a = IMF[p1 * N + i], b = p1 + T[i] % p2; if (rt[a] === rt[b]) { fix[i] = 1; na[i] = a; nb[i] = b; nf++; } else fix[i] = 0; }
        if (nf < 33) continue; let nw = 0; for (let j = 0; j + 3 < N; j++) if (fix[j] && fix[j + 1] && fix[j + 2] && fix[j + 3] && !allKnown[j]) nw++; if (nw < 30) continue;
        for (let s = 0; s < 4; s++) if (alive & (1 << s)) { const kr = s >> 1, S = s & 1;
          for (let i = 0; i < N; i++) if (fix[i]) { const ks = ptl[(na[i] << 2) + s] - ptl[(nb[i] << 2) + s], c = kr ? IDXK[C[T[i]]] : C[T[i]]; const p = mod26(S ? ks - c : c - ks); pl[i] = kr ? KRY2STD[p] : p; }
          let sum = 0; for (let j = 0; j + 3 < N; j++) if (fix[j] && fix[j + 1] && fix[j + 2] && fix[j + 3] && !allKnown[j]) sum += quad[((pl[j] * 26 + pl[j + 1]) * 26 + pl[j + 2]) * 26 + pl[j + 3]];
          if (sum / nw > best) { best = sum / nw; bestD = SN[s] + ' p1=' + p1 + ' p2=' + p2 + ' h=' + h + ' ' + mem[k].d; } } } } }
  return { cnt, stru, forts, best, bestD, ng: g.size };
}
function lisCnt(nom, jeuId) { const ag = {}; for (const ln of fs.readFileSync(path.join(DIR, 'k_' + nom + '_cnt.tsv'), 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f[0] !== 'K4' || +f[1] !== jeuId) continue; (ag[f[2]] = ag[f[2]] || {})[+f[3]] = (ag[f[2]][+f[3]] || 0) + (+f[4]); } return ag; }
function compare(res, ag) { let ok = true; const lignes = []; for (let h = 0; h < 26; h++) { const moi = res.cnt.map(c => c[h]), lui = SN.map(s => (ag[s] && ag[s][h]) || 0); if (moi.some(x => x) || lui.some(x => x)) { const same = moi.join(',') === lui.join(','); if (!same) ok = false; lignes.push('  h=' + h + ' : ici ' + moi.join(' / ') + ' ; sous-agent ' + lui.join(' / ') + (same ? '  identique' : '  DIFFERENT')); } } return { ok, lignes }; }

out(''); out('== Section 2 : jeu de base, K4, par famille (flux std-D / std-S / kry-D / kry-S) ==');
const tot = new Array(26).fill(0);
for (const nom of ['route', 'rail', 'rot']) { const r = compte(FAM[nom], BASE, true, 5), c = compare(r, lisCnt(nom, 0));
  out(nom + ' : ' + r.ng + ' groupes, ' + (r.ng * 625) + ' structures ; comptes ' + (c.ok ? 'IDENTIQUES a ceux du sous-agent' : 'DIFFERENTS')); for (const l of c.lignes) out(l);
  r.cnt.forEach(cs => cs.forEach((x, h) => { tot[h] += x; }));
  const bl = fs.readFileSync(path.join(DIR, 'k_' + nom + '_best.tsv'), 'utf8').split(/\r?\n/).map(l => l.split('\t')).find(f => f[0] === 'K4' && f[1] === '0');
  out('  meilleure lecture hors mots connus : ici ' + r.best.toFixed(3) + ' [' + r.bestD + '] ; sous-agent ' + (bl ? bl[2] + ' [' + bl[3] + ']' : '?'));
  out('  part des structures a h >= 6 : ' + (100 * r.stru.slice(6).reduce((a, b) => a + b, 0) / (r.ng * 625)).toFixed(1) + ' %'); }
out('Total des trois familles : ' + tot.map((x, h) => x && h > 0 ? 'h=' + h + ':' + x : '').filter(x => x).join(' ') + '  (sous-agent : h=1 616092 ; h=2 16830 ; h=3 621 ; h=4 21 ; rien au-dessus)');

out(''); out('== Section 3 : jeux 11 (sans A en 31) et 21 (sans L en 70) ==');
const signales = [];
for (const id of [11, 21]) { const jx = jeu(id); out('jeu ' + id + ' (' + jx.desc + ', ' + jx.pos.length + ' lettres connues)');
  for (const nom of ['route', 'rail', 'rot']) { const r = compte(FAM[nom], jx, false, 5, BASE.pos), c = compare(r, lisCnt(nom, id)), r23 = compte(FAM[nom], jx, false, 99);
    out('  ' + nom + ' : comptes ' + (c.ok ? 'identiques a ceux du sous-agent' : 'DIFFERENTS') + ' (groupes definis sur les 24 positions du jeu de base, comme lui : ' + r.ng + ' ; sur les 23 lettres utilisees : ' + r23.ng + ' groupes, soit ' + (r.ng - r23.ng) + ' comptes en double chez lui) ; systemes coherents a h >= 5 : ' + r.forts.length);
    if (!c.ok) for (const l of c.lignes) out('  ' + l);
    for (const f of r.forts) { out('    ' + SN[f.s] + ' p1=' + f.p1 + ' p2=' + f.p2 + ' h=' + f.h + ' ' + f.d); signales.push(f); } } }
// examen des systemes a h >= 6
const vus = new Set();
for (const f of signales) { if (f.h < 6) continue; const cle = f.s + '|' + f.p1 + '|' + f.p2 + '|' + Array.from(f.T).join(','); if (vus.has(cle)) continue; vus.add(cle);
  out(''); out('Systeme ' + SN[f.s] + ' p1=' + f.p1 + ' p2=' + f.p2 + ' ' + f.d);
  for (const id of [0, 11, 21]) { const jx = jeu(id), r = systeme(f.T, f.p1, f.p2, f.s, jx);
    out('  jeu ' + id + ' : ' + (r.coherent ? 'COHERENT' : 'incoherent (lettres en defaut aux positions ' + r.defauts.join(', ') + ')') + ', h=' + r.h + ', lettres fixees ' + r.nfix + ', fenetres hors mots connus ' + r.nw + ' note ' + r.note.toFixed(3) + ', fenetres sans lettre connue ' + r.nwS + ' note ' + r.noteS.toFixed(3));
    out('    clair : ' + r.clair);
    if (id !== 0) { const manque = BASE.pos.filter(i => !jx.known[i]); for (const i of manque) out('    position ' + i + ' : lettre connue ' + BASE.known[i] + ', lettre predite par le systeme ' + r.clair[i]); } }
  const r0 = systeme(f.T, f.p1, f.p2, f.s, BASE);
  out('  detail (position i, T[i], lettre du chiffre lue, d, rang cle 1, rang cle 2) :');
  out('    ' + r0.E.map(e => e.i + '>' + f.T[e.i] + ' ' + K4[f.T[e.i]] + ' d=' + mod26(e.d) + ' (' + e.a + ',' + (e.b - f.p1) + ')').join(' | '));
  out('  positions connues laissees en place par T (T[i] = i) : ' + BASE.pos.filter(i => f.T[i] === i).length + ' sur 24 ; decalage constant T[i]-i : ' + [...new Set(BASE.pos.map(i => f.T[i] - i))].join(',')); }

// Section 3 bis : la meme transposition vue avec d'autres periodes (caracterisation de la curiosite, jeu de base, 24 lettres)
out(''); out('== Section 3 bis : la route signalee, flux std-S, jeu de base, autres periodes (p1 sur le clair, p2 sur le chiffre) ==');
{ const f = signales.find(x => x.h >= 8); if (f) { const lignes = [];
    for (const p1 of [1, 2, 4]) for (const p2 of [25, 50, 75]) { const r = systeme(f.T, p1, p2, 1, BASE); lignes.push('  p1=' + p1 + ' p2=' + p2 + ' : ' + (r.coherent ? 'COHERENT' : 'incoherent (defaut en ' + r.defauts.join(',') + ')') + ', h=' + r.h + ', lettres fixees ' + r.nfix + ', clair ' + r.clair); }
    for (const l of lignes) out(l);
    // toutes les periodes 1..52 x 1..52 pour cette route, 4 flux : systemes coherents sur les 24 lettres a h >= 4
    let n4 = 0; for (let p1 = 1; p1 <= 52; p1++) for (let p2 = 1; p2 <= 52; p2++) for (let s = 0; s < 4; s++) { const r = systeme(f.T, p1, p2, s, BASE); if (r.coherent && r.h >= 4) { n4++; out('  coherent sur les 24 lettres : ' + SN[s] + ' p1=' + p1 + ' p2=' + p2 + ' h=' + r.h + ' fixees ' + r.nfix + ' fenetres ' + r.nw + ' note ' + r.note.toFixed(3) + ' clair ' + r.clair); } }
    out('  total des systemes coherents a h >= 4 pour cette route, periodes 1 a 52 des deux cotes : ' + n4 + ' sur ' + (52 * 52 * 4)); } }

out(''); out('== Section 4 : hasard attendu a h >= 8 sur les 24 jeux "une lettre en moins" (structures du sous-agent x 4 flux x 26^-h) ==');
let att8 = 0, att6 = 0;
for (const nom of ['route', 'rail', 'rot']) { let a8 = 0, a6 = 0; for (const ln of fs.readFileSync(path.join(DIR, 'k_' + nom + '_struct.tsv'), 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); const id = +f[0], h = +f[1], n = +f[2]; if (!(id >= 1 && id <= 24) || !(n > 0)) continue; if (h >= 8) a8 += n * 4 * Math.pow(26, -h); if (h >= 6) a6 += n * 4 * Math.pow(26, -h); }
  out(nom + ' : attendu a h >= 8 : ' + a8.toExponential(2) + ' ; a h >= 6 : ' + a6.toExponential(2)); att8 += a8; att6 += a6; }
out('trois familles, 24 jeux : attendu a h >= 8 : ' + att8.toExponential(2) + ' (un meme systeme compte dans chaque jeu ou il apparait) ; a h >= 6 : ' + att6.toExponential(2));
out(''); out('Duree : ' + Math.round((Date.now() - t0) / 1000) + ' s');
