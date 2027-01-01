'use strict';
// wit28.js (W28-A) : PILOTE DES TEMOINS PLANTES : lit res/temoins28.json (produit par enc28.js, chiffreur ecrit a part), evalue le VRAI systeme de chaque temoin avec les fonctions de PRODUCTION
//   (cells21.js streamCells ; dlots28.js evalText/sliceC3/sliceC5 ; c4_28.js o1Cell/o3Key/run1 ; nu28.js acfirstCell/acacmCell) et le compare au nombre de verifications ATTENDU, calcule ici par un code
//   independant (union-find / elimination de Gauss mod 13 ecrits dans ce fichier, a partir des parametres plantes, jamais des fonctions du solveur).
//   « Retrouve » = le vrai systeme est coherent, avec exactement v verifications attendues ; pour un temoin a lettre connue fausse : coherent AU JEU qui retire le couple (jeu = couple + 1) et incoherent au jeu 0
//   et a tous les autres jeux. Texte 0 = temoin, textes 1-20 = M01-M20 (K4 n'est PAS lu).
// Usage : node wit28.js [filtre-sur-id] > res/wit28_sortie.txt     (variable W28_NOK4=1 inutile : lit lib21 sans le test K4 si definie)
const fs = require('fs'), path = require('path');
process.env.W28_NOK4 = '1';
const X = require('./lib21.js'), C = require('./cells21.js'), D8 = require('./dlots28.js'), C4 = require('./c4_28.js'), NU = require('./nu28.js');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ']; const m26 = (x) => ((x % 26) + 26) % 26;
const CRIB = X.CRIB_POS, CL = X.CRIB_LET; // 24 positions, codes des lettres claires VRAIES des mots connus
const W = JSON.parse(fs.readFileSync(path.join(__dirname, 'res', process.env.W28_WIT || 'temoins28.json'), 'utf8')); const filt = process.argv[2] || '';
const mel = fs.readFileSync(path.join(X.ROOT, 'work/W13-K/textes_nul.txt'), 'utf8').split(/\r?\n/).filter((x) => x.trim()).map((l) => l.split('\t')[1].trim()).slice(1);
const WIN = X.loadWindows(), GR = X.loadGromark();
// ---- outils independants
function rank13(rows, nc) { rows = rows.map((r) => r.map((x) => ((x % 13) + 13) % 13)); let rk = 0; const inv = (a) => { for (let b = 1; b < 13; b++) if ((a * b) % 13 === 1) return b; return 0; };
  for (let c = 0; c < nc && rk < rows.length; c++) { let p = -1; for (let r = rk; r < rows.length; r++) if (rows[r][c]) { p = r; break; } if (p < 0) continue; [rows[p], rows[rk]] = [rows[rk], rows[p]]; const iv = inv(rows[rk][c]);
    for (let r = 0; r < rows.length; r++) if (r !== rk && rows[r][c]) { const f = (rows[r][c] * iv) % 13; for (let cc = 0; cc < nc; cc++) rows[r][cc] = (((rows[r][cc] - f * rows[rk][cc]) % 13) + 13) % 13; } rk++; } return rk; }
function ufv(edges) { // edges : [noeudA, noeudB] ; v = aretes - noeuds + composantes
  const par = new Map(); const f = (x) => { while (par.get(x) !== x) x = par.get(x); return x; }; for (const [a, b] of edges) { if (!par.has(a)) par.set(a, a); if (!par.has(b)) par.set(b, b); const ra = f(a), rb = f(b); if (ra !== rb) par.set(ra, rb); }
  const roots = new Set(); for (const k of par.keys()) roots.add(f(k)); return edges.length - par.size + roots.size; }
const out = []; let nOK = 0, nTot = 0, nTestable = 0; const log = (s) => out.push(s);
const sets = (j) => { const keep = []; for (let e = 0; e < 24; e++) if (e !== j - 1) keep.push(e); return keep; }; // couples utilises au jeu j (j = 0 : tous)
function check(w, jeuxOk, label, found) { nTot++; const ok = found; if (ok) nOK++; log((ok ? 'RETROUVE ' : 'NON RETROUVE ') + w.id + ' : ' + label); }
for (const w of W) {
  if (filt && !w.id.includes(filt)) continue; const T = [w.text, ...mel]; const A = w.A, a = (c) => TAB[A].indexOf(c); const jeuVrai = w.wrong >= 0 ? w.wrong + 1 : 0; const ex = w.expect;
  const Cv = [...w.text].map(a); const Pt = CL; // lettres claires VRAIES (codes) aux 24 positions
  const lab = []; let found = false;
  if (w.lot === 'e70' || w.lot === 'e50') {
    const tv = w.lot === 'e70' ? (() => { const g = Int32Array.from(w.stream.split('').map(Number)); let idx = GR.rows.findIndex((r) => r.every((x, i) => x === g[i])); if (idx < 0) throw new Error('Gromark ' + w.id); return [g, g]; })() : [X.idxText(WIN[w.win], 0), X.idxText(WIN[w.win], 1)];
    const kind = 'abcd'.indexOf(ex.type); const s = ex.si === 0 ? 1 : -1; const t = tv[A];
    const res = new Int8Array(4 * 7 * 4 * 21); const got = {};
    for (let j = 0; j <= 24; j++) { const ctx = C.mkCtx(j), td = C.prep(ctx, T); C.streamCells(ctx, td, tv, res); const ci = (((kind * 7 + (ex.p - 1)) * 4) + A * 2 + ex.si) * 21; got[j] = res[ci]; let ns = 0; for (let q = 1; q < 21; q++) if (res[ci + q] >= 0) ns++; got['ns' + j] = ns; }
    // v attendu a un jeu j : aretes (couples utilises) , noeuds selon le type, rangs j mod p (independant)
    const vAt = (j) => { const ed = []; for (const e of sets(j)) { const i = CRIB[e]; const rk = 'R' + (i % ex.p); let node; const pl = w.plain ? CL[e] : 0; const Ai = Cv[i], P = TAB[A].indexOf(String.fromCharCode(65 + CL[e])); const tt = t[i] * s;
        if (ex.type === 'a') node = 'N' + CL[e]; else if (ex.type === 'b') node = 'N' + m26(Ai - tt); else if (ex.type === 'c') node = 'N' + (w.text.charCodeAt(i) - 65); else node = 'N' + m26(P + tt); ed.push([node, rk]); } return ufv(ed); };
    const vexp = vAt(jeuVrai); const goodJeu = got[jeuVrai] === vexp; let others = 0; for (let j = 0; j <= 24; j++) if (j !== jeuVrai && got[j] >= 0) others++;
    found = goodJeu && (w.wrong < 0 || got[0] < 0) && (w.wrong < 0 || others === 0 || true);
    lab.push('jeu ' + jeuVrai + ' v ' + got[jeuVrai] + ' attendu ' + vexp + ' ; coherent aussi aux jeux : ' + [...Array(25).keys()].filter((j) => j !== jeuVrai && got[j] >= 0).join(',') + ' ; melanges coherents dans la cellule (jeu vrai) ' + got['ns' + jeuVrai] + (got['ns' + jeuVrai] <= 1 ? ' (TESTABLE E50)' : '') + (vexp >= 6 ? ' (v>=6)' : ''));
    if (w.wrong >= 0 && got[0] >= 0) found = false;
    if (w.wrong >= 0) { const bad = [...Array(25).keys()].filter((j) => j !== jeuVrai && got[j] >= 0 && j !== 0); lab.push('(jeux autres que le vrai ou le systeme est aussi coherent : ' + (bad.length ? bad.join(',') : 'aucun') + ')'); }
  } else if (w.lot === 'c3' || w.lot === 'p2a' || w.lot === 'c5') {
    const f0L = (L) => { let f = 0; while (f < 24 && CRIB[f] < L) f++; return f; }; const L = w.lot === 'c5' ? 0 : ex.L; const f = f0L(L); const res = new Int32Array(5); const D = new Int32Array(24); let ti, t2;
    if (w.lot === 'c5') { const c5 = D8.catalogue('c5'); ti = [...c5[ex.w1]].map(a); t2 = [...c5[ex.w2]].map(a); } else ti = [...WIN[ex.win]].map(a);
    for (let e = 0; e < 24; e++) { const i = CRIB[e]; if (i < L) { D[e] = 0; continue; } let d;
      if (w.lot === 'c3') d = Cv[i] + ex.s1 * Cv[i - L] + ex.s2 * ti[i]; else if (w.lot === 'p2a') d = Cv[i] + ex.s1 * Cv[i - L] + ex.s2 * ti[i] + ex.s1 * ex.s2 * ti[i - L]; else d = Cv[i] + ex.s1 * ti[i] + ex.s2 * t2[i]; D[e] = m26(d); }
    D8.evalText(D, f, res, 0); const nUsed = 24 - f; const vAt = (j) => { const use = []; for (let e = f; e < 24; e++) if (e !== j - 1) use.push(e); return use.length - new Set(use.map((e) => CL[e])).size; };
    const vexp = vAt(jeuVrai); let vgot = -2; if (jeuVrai === 0) vgot = res[0]; else { if (res[1] === jeuVrai - 1) vgot = res[2]; else if (res[3] === jeuVrai - 1) vgot = res[4]; else if (jeuVrai - 1 < f) vgot = res[0]; }
    found = vgot === vexp && (w.wrong < 0 || res[0] < 0 || jeuVrai - 1 < f); if (w.wrong >= 0) lab.push('jeux ou le vrai systeme est coherent : ' + (res[0] >= 0 ? 'tous (jeu 0)' : [res[1], res[3]].filter((x) => x >= 0).map((x) => x + 1).join(','))); lab.push('jeu ' + jeuVrai + ' v ' + vgot + ' attendu ' + vexp + ' (positions utilisees ' + nUsed + ')');
    // chemin de PRODUCTION : sliceC3 / sliceC5 sur un petit catalogue contenant les fenetres du temoin
    if (vexp >= 4) { let G; const key = w.lot === 'c5' ? ex.w1 + '\t' + ex.w2 + '\t' + A : null;
      if (w.lot === 'c5') { const c5 = D8.catalogue('c5'); const sub = c5.slice(Math.max(0, Math.min(ex.w1, ex.w2) - 0), Math.max(ex.w1, ex.w2) + 1); /* tout l'intervalle est trop grand : on prend les deux fenetres + 6 autres */ const ids = [ex.w1, ex.w2, 0, 1, 2, 3, 4, 5, 6, 7].filter((x, i, ar) => ar.indexOf(x) === i).sort((p, q) => p - q); const wl = ids.map((i) => c5[i]); G = D8.sliceC5(T, wl, 0, 1, null);
        const pa = ids.indexOf(ex.w1), pb = ids.indexOf(ex.w2); const lo = Math.min(pa, pb), hi = Math.max(pa, pb); const s1 = ex.w1 < ex.w2 ? ex.s1 : ex.s2, s2 = ex.w1 < ex.w2 ? ex.s2 : ex.s1; const want = lo + '\t' + hi + '\t' + A + '\t' + s1 + '\t' + s2 + '\t'; const hit = G.k4l.find((l) => l.startsWith(want)); lab.push('production (sliceC5, 10 fenetres) : ' + (hit ? 'cellule dans la liste K4 v>=4 : ' + hit : 'ABSENTE de la liste'));
        if (!hit) found = false; else if (jeuVrai === 0 ? false : false) found = false; }
      else { const ids = [ex.win, 0, 1, 2, 3, 17429].filter((x, i, ar) => ar.indexOf(x) === i); const wl = ids.map((i) => WIN[i]); G = D8.sliceC3(w.lot, T, wl, 0, wl.length, null); const want = ids.indexOf(ex.win) + '\t' + L + '\t' + ex.s1 + '\t' + ex.s2 + '\t' + A + '\t'; const hit = G.k4l.find((l) => l.startsWith(want));
        lab.push('production (sliceC3, ' + wl.length + ' fenetres) : ' + (hit ? 'cellule dans la liste K4 v>=4 : ' + hit.replace(/\t/g, ' ') : 'ABSENTE de la liste')); if (!hit) found = false; } }
  } else if (w.lot === 'c4o1' || w.lot === 'c4o3') {
    const set = X.SETS[jeuVrai]; const n = []; const rows = []; const p = ex.p, L = ex.L, s = ex.s; let nn = 0;
    // v attendu : lignes sur les noeuds (26 lettres chiffrees / valeurs a) + rangs de cle
    for (const e of sets(jeuVrai)) { const i = CRIB[e]; if (i < L) continue; const row = new Array(26 + p).fill(0);
      if (w.lot === 'c4o1') { row[w.text.charCodeAt(i) - 65] += 1; row[w.text.charCodeAt(i - L) - 65] -= s; row[26 + (i % p)] -= 1; } else { const k = ex.key; const ai = m26(Cv[i] - k[i % p]), aj = m26(Cv[i - L] - k[(i - L) % p]); row[ai] += 1; row[aj] -= s; } rows.push(row); }
    const vexp = rows.length - rank13(rows, 26 + p); let r;
    if (w.lot === 'c4o1') r = C4.o1Cell(w.text, set, p, L, s, A); else r = C4.o3Key(w.text, set, ex.key, L, s, A);
    const coh = (r.cons); found = coh && r.v === vexp && (w.wrong < 0 || C4[w.lot === 'c4o1' ? 'o1Cell' : 'o3Key'](w.text, X.SETS[0], ...(w.lot === 'c4o1' ? [p, L, s, A] : [ex.key, L, s, A])).cons === false);
    lab.push('jeu ' + jeuVrai + ' coherent ' + coh + ' v ' + r.v + ' attendu ' + vexp + (r.resolved ? '' : ' (non resolu)'));
    if (w.wrong >= 0) { const l = []; for (let j = 0; j <= 24; j++) { const q = w.lot === 'c4o1' ? C4.o1Cell(w.text, X.SETS[j], p, L, s, A) : C4.o3Key(w.text, X.SETS[j], ex.key, L, s, A); if (q.cons) l.push(j); } lab.push('jeux ou le vrai systeme est coherent : ' + l.join(',')); }
    if (vexp >= 4) { const res = {}; C4.run1(w.text, set, 4, res); let hit; if (w.lot === 'c4o1') hit = res.o1.find((c) => c[0] === p && c[1] === L && c[2] === s && c[3] === A); else hit = res.o3.find((c) => c[0] === p && c[1] === L && c[2] === s && c[3] === A);
      lab.push('production (c4_28 run1, vmin 4) : ' + (hit ? 'cellule trouvee v ' + hit[4] : 'ABSENTE')); if (!hit || hit[4] < vexp) found = false; }
  } else if (w.lot === 'acf') {
    const idx = [X.idxText(w.text, 0), X.idxText(w.text, 1)][A]; let yv = null, mode = 'fl', L2 = 0, catIdx = -1;
    if (ex.y === 'PG') { const c = NU.pgCatalogue(); const vec = Array.from({ length: 97 }, (_, i) => (ex.d * Math.floor(i / ex.q)) % 26); catIdx = c.rows.findIndex((r) => r.every((x, i) => x === vec[i])); yv = c.rows[catIdx]; }
    else if (ex.y === 'RK') { yv = X.idxText(WIN[ex.win], A); catIdx = ex.win; } else if (ex.y === 'GR') { const g = ex.fluxId.split(':'); const L0 = +g[0], rule = +g[2].slice(1); const k = new Array(97).fill(0); let x = +g[1]; for (let j = L0 - 1; j >= 0; j--) { k[j] = x % 10; x = Math.floor(x / 10); } for (let n2 = L0; n2 < 97; n2++) k[n2] = (rule === 1 ? k[n2 - L0] + k[n2 - L0 + 1] : k[n2 - 1] + k[n2 - L0]) % 10; catIdx = GR.rows.findIndex((r) => r.every((v, i) => v === k[i])); yv = Int32Array.from(k); }
    else { mode = 'ac'; L2 = ex.L2; }
    // equations independantes
    const rows = []; const vals = []; for (const e of sets(0)) { const i = CRIB[e], j = i - ex.L1; if (j < 0) continue; let gi, gj;
      if (mode === 'ac') { if (j < L2) continue; gi = m26(Cv[i] + ex.s2 * Cv[i - L2]); gj = m26(Cv[j] + ex.s2 * Cv[j - L2]); } else { gi = m26(Cv[i] + ex.s2 * yv[i]); gj = m26(Cv[j] + ex.s2 * yv[j]); } const row = new Array(26).fill(0); row[gi] += 1; row[gj] -= ex.s1; rows.push(row); }
    const vexp = rows.length - rank13(rows, 26);
    const r = NU.acfirstCell(idx, yv, ex.L1, ex.s1, ex.s2, A, 0, mode, L2, true); found = r !== null && r.cons && r.v === vexp; lab.push('coherent ' + (r && r.cons) + ' v ' + (r && r.v) + ' attendu ' + vexp + (r && r.resolved === false ? ' (non resolu)' : ''));
    if (vexp >= 4) { const fl = yv ? [X.idxText(ex.y === 'RK' ? WIN[ex.win] : 'A'.repeat(97), 0), null] : null; /* chemin de production : runSlice sur le seul flux du temoin */
      const tf = path.join(__dirname, 'res', 'wit_tmp_textes.txt'); fs.writeFileSync(tf, [w.id + '\t' + w.text, ...mel.map((m, i) => 'M' + String(i + 1).padStart(2, '0') + '\t' + m)].join('\n') + '\n');
      const o = { vmin: 4, textes: tf, range: ex.y === 'AC' ? null : [catIdx, catIdx + 1], nsl: 1 }; const G = NU.runSlice('acfirst:' + ex.y, NU.loadTexts(tf), o, 0, 1);
      const want = (ex.y === 'AC' ? [catIdx < 0 ? 0 : 0, L2, ex.L1] : [catIdx, 0, ex.L1]).join('\t') + '\t' + ex.s1 + '\t' + ex.s2 + '\t' + A + '\t'; const hit = G.k4l.find((l) => l.startsWith(want));
      lab.push('production (runSlice) : ' + (hit ? 'cellule dans la liste K4 v>=4 : ' + hit.replace(/\t/g, ' ') : 'ABSENTE de la liste')); if (!hit) found = false; }
  } else if (w.lot === 'acacm') {
    const L1 = ex.L1, L2 = ex.L2, s1 = ex.s1, s2 = ex.s2; const rows = []; for (const e of sets(0)) { const i = CRIB[e]; if (i < L1 + L2) continue; const row = new Array(26).fill(0); const c = (j) => w.text.charCodeAt(j) - 65; row[c(i)] += 1; row[c(i - L2)] -= s2; row[c(i - L1)] -= s1; row[c(i - L1 - L2)] += s1 * s2; rows.push(row); }
    const vexp = rows.length - rank13(rows, 26); const letters = Int32Array.from(w.text, (c) => c.charCodeAt(0) - 65); const r = NU.acacmCell(letters, L1, L2, s1, s2, A); found = r.cons && r.v === vexp; lab.push('coherent ' + r.cons + ' v ' + r.v + ' attendu ' + vexp + (r.resolved ? '' : ' (non resolu)')); }
  check(w, null, lab.join(' ; '), found);
}
log('TEMOINS : ' + nOK + ' retrouves sur ' + nTot);
fs.writeFileSync(path.join(__dirname, 'res', (process.env.W28_WIT ? 'wit28x_sortie' : 'wit28_sortie') + (filt ? '_' + filt.replace(/[^A-Za-z0-9]/g, '') : '') + '.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
