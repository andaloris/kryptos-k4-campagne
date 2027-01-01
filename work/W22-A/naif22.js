// naif22.js -- W22-A : reference NAIVE ecrite a part (aucun code de w22.cs), pour valider le solveur par identite des listes de cellules coherentes.
// Role   : enumere les cellules (a, L1, y, s1, s2) d'un lot et teste la coherence PAR DEFINITION :
//   ap  P|C|M  : comparaison de toutes les paires de positions utilisables (P : meme lettre claire <=> meme D ; C : meme lettre chiffree <=> meme E ; M : meme f <=> meme g)
//   x1         : systeme y_a + s y_b = r mod 26 resolu par elimination de Gauss mod 2 et mod 13, variables libres enumerees, puis injectivite
//   pk         : cle periodique libre, noyau exact de work/W14-M/lib14.js (valide par W14-M et la session principale)
// Usage  : node naif22.js ap P|C|M y=none|AC|AP|PG|RK|GR <fichier textes (1re ligne)> <keep> [sub]     > liste
//          node naif22.js x1 y=... <textes> <keep> [sub]     node naif22.js pk <textes> <keep>
// Sortie : une ligne par cellule coherente : L=<lag> TAB y=<..> TAB s1=.. TAB s2=.. TAB tab=.. TAB v   (meme format que w22.exe dumpk4)
'use strict';
const fs = require('fs'), path = require('path');
const R0 = path.join(__dirname, '..');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const m26 = x => ((x % 26) + 26) % 26;
const jeux = JSON.parse(fs.readFileSync(path.join(R0, 'W6-F', 'jeux.json'), 'utf8'));
const KPOS = jeux.pairs.map(o => o.pos), KLET = jeux.pairs.map(o => o.p);
const known = {}; KPOS.forEach((p, i) => { known[p] = KLET[i]; });
const LAGS = []; for (let L = 1; L <= 12; L++) LAGS.push(L); for (let L = 30; L <= 52; L++) LAGS.push(L);
const mode = process.argv[2];
let argi = 3; let place = null; if (mode === 'ap') place = process.argv[argi++];
let yfam = 'none'; if (mode !== 'pk') yfam = process.argv[argi++].replace('y=', '');
const textFile = process.argv[argi++], keep = parseInt(process.argv[argi++], 10), subFile = process.argv[argi] || null;
const CT = fs.readFileSync(textFile, 'utf8').split(/\r?\n/).filter(x => x.trim())[0].split('\t')[1].trim();
const usedPos = KPOS.slice(0, keep);
// catalogues (ecrits ici, ordre identique a la description du plan)
function windows() { const out = [], seen = new Set(); for (const ln of fs.readFileSync(path.join(R0, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const tx = ln.split('\t')[1].toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + 97 <= tx.length; o++) { const w = tx.substr(o, 97); if (!seen.has(w)) { seen.add(w); out.push(w); } } } return out; }
function gromarks() { const out = [], seen = new Set(); for (let L = 2; L <= 5; L++) { const lim = Math.pow(10, L); for (let a0 = 0; a0 < lim; a0++) for (let rule = 1; rule <= 2; rule++) { const k = new Array(97).fill(0); let x = a0; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = Math.floor(x / 10); } for (let n = L; n < 97; n++) k[n] = (rule === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.join(''); if (!seen.has(s)) { seen.add(s); out.push(s); } } } return out; }
function progressives() { const out = [], seen = new Set(); for (let q = 2; q <= 26; q++) for (let d = 1; d <= 25; d++) { const v = Array.from({ length: 97 }, (_, i) => (d * Math.floor(i / q)) % 26); const key = KPOS.map(p => v[p]).join(','); if (!seen.has(key)) { seen.add(key); out.push({ q, d, v }); } } return out; }
let CAT = null; if (yfam === 'RK') CAT = windows(); else if (yfam === 'GR') CAT = gromarks(); else if (yfam === 'PG') CAT = progressives();
let ylist; // liste des indices ou lags
if (yfam === 'none') ylist = [0]; else if (yfam === 'AP') ylist = LAGS.map((_, i) => i); else if (yfam === 'AC') ylist = Array.from({ length: 96 }, (_, i) => i + 1); else ylist = CAT.map((_, i) => i);
if (subFile) for (const ln of fs.readFileSync(subFile, 'utf8').split(/\r?\n/)) { const f = ln.trim().split(/\s+/); if (f[0] === yfam) ylist = f.slice(1).map(Number); }
const out = [];
function plainAt(p) { return known[p]; }
function stream(a, y, i) { // valeur du flux y a la position i, ou null si indefini
  if (yfam === 'none') return 0; const T = TAB[a];
  if (yfam === 'AC') return i >= y ? T.indexOf(CT[i - y]) : null;
  if (yfam === 'AP') { const l = plainAt(i - LAGS[y]); return l === undefined ? null : T.indexOf(l); }
  if (yfam === 'RK') return T.indexOf(CAT[y][i]);
  if (yfam === 'GR') return +CAT[y][i];
  return CAT[y].v[i]; }
function pairsCoherent(groupOf, valOf, n) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if ((groupOf[i] === groupOf[j]) !== (valOf[i] === valOf[j])) return false; } return true; }
if (mode === 'ap') {
  for (let a = 0; a < 2; a++) { const T = TAB[a];
    for (let i1 = 0; i1 < LAGS.length; i1++) for (const y of ylist) {
      if (yfam === 'AP' && place !== 'M' && y <= i1) continue;
      for (const s1 of [1, -1]) for (const s2 of (yfam === 'none' ? [0] : [1, -1])) {
        const grp = [], val = []; const seenG = new Set(); let n = 0, ok = true;
        for (const i of usedPos) { const px = plainAt(i - LAGS[i1]); if (px === undefined) continue; const x = T.indexOf(px); const yv = stream(a, y, i); if (yv === null) continue;
          const Pi = T.indexOf(plainAt(i)), Ci = T.indexOf(CT[i]);
          if (place === 'P') { grp.push(plainAt(i)); val.push(m26(Ci + s1 * x + s2 * yv)); }
          else if (place === 'C') { grp.push(CT[i]); val.push(m26(Pi + s1 * x + s2 * yv)); }
          else { grp.push(m26(Pi + s1 * x)); val.push(m26(Ci + s2 * yv)); } n++; }
        if (!pairsCoherent(grp, val, n)) continue; const distinctGroups = new Set(grp).size; const v = n - distinctGroups;
        const yd = yfam === 'none' ? '-' : yfam === 'AC' ? String(y) : yfam === 'AP' ? String(LAGS[y]) : yfam === 'RK' ? 'rk' + y : yfam === 'GR' ? CAT[y] : CAT[y].q + '/' + CAT[y].d;
        out.push('L=' + LAGS[i1] + '\ty=' + yd + '\ts1=' + s1 + '\ts2=' + s2 + '\ttab=' + a + '\t' + v); } } }
} else if (mode === 'x1') {
  // elimination de Gauss sur un corps fini p (2 ou 13) : renvoie {sol: tableau de solutions (affines) ou null}, nombre de variables libres
  function gauss(p, rows, nv) { // rows : [coeffs(nv), rhs]
    const M = rows.map(r => r.slice().map(x => ((x % p) + p) % p)); const piv = []; let r = 0; const inv = x => { for (let y = 1; y < p; y++) if ((x * y) % p === 1) return y; return 0; };
    for (let c = 0; c < nv && r < M.length; c++) { let k = -1; for (let i = r; i < M.length; i++) if (M[i][c] !== 0) { k = i; break; } if (k < 0) continue; [M[r], M[k]] = [M[k], M[r]]; const iv = inv(M[r][c]); for (let j = 0; j <= nv; j++) M[r][j] = (M[r][j] * iv) % p;
      for (let i = 0; i < M.length; i++) if (i !== r && M[i][c] !== 0) { const f = M[i][c]; for (let j = 0; j <= nv; j++) M[i][j] = ((M[i][j] - f * M[r][j]) % p + p) % p; } piv.push(c); r++; }
    for (let i = r; i < M.length; i++) if (M[i][nv] !== 0) return null; // incoherent
    const freeV = []; for (let c = 0; c < nv; c++) if (!piv.includes(c)) freeV.push(c); return { M, piv, freeV, r }; }
  function sols(p, g, nv, cap) { const res = []; const nf = g.freeV.length; const tot = Math.pow(p, nf); if (tot > cap) return 'trop'; for (let t = 0; t < tot; t++) { const y = new Array(nv).fill(0); let x = t; for (const c of g.freeV) { y[c] = x % p; x = Math.floor(x / p); } for (let i = 0; i < g.piv.length; i++) { let s = g.M[i][nv]; for (const c of g.freeV) s -= g.M[i][c] * y[c]; y[g.piv[i]] = ((s % p) + p) % p; } res.push(y); } return res; }
  let skipped = 0;
  for (let a = 0; a < 2; a++) { const T = TAB[a];
    for (let i1 = 0; i1 < LAGS.length; i1++) for (const y of ylist) for (const s of [1, -1]) for (const s2 of (yfam === 'none' ? [0] : [1, -1])) {
      const eq = []; let n = 0; for (const i of usedPos) { const pb = plainAt(i - LAGS[i1]); if (pb === undefined) continue; const z = stream(a, y, i); if (z === null) continue; eq.push({ a: plainAt(i), b: pb, r: m26(T.indexOf(CT[i]) - s2 * z) }); }
      const letters = [...new Set(eq.flatMap(e => [e.a, e.b]))].sort(); const idx = {}; letters.forEach((l, i) => { idx[l] = i; }); const nv = letters.length;
      const mk = p => eq.map(e => { const row = new Array(nv + 1).fill(0); row[idx[e.a]] += 1; row[idx[e.b]] += s; row[nv] = e.r; return row.map(x => ((x % p) + p) % p); });
      // verifications = aretes - (noeuds - composantes) (union-find naive)
      const par = {}; letters.forEach(l => { par[l] = l; }); const fd = x => { while (par[x] !== x) x = par[x]; return x; }; let nonTree = 0; for (const e of eq) { const fa = fd(e.a), fb = fd(e.b); if (fa === fb) nonTree++; else par[fa] = fb; }
      const g2 = gauss(2, mk(2), nv), g13 = gauss(13, mk(13), nv); let coherent = false;
      if (g2 && g13) { const S2 = sols(2, g2, nv, 64), S13 = sols(13, g13, nv, 2200);
        if (S2 === 'trop' || S13 === 'trop') { skipped++; const yd0 = yfam === 'none' ? '-' : yfam === 'AC' ? String(y) : yfam === 'RK' ? 'rk' + y : yfam === 'GR' ? CAT[y] : CAT[y].q + '/' + CAT[y].d; out.push('#SKIP\tL=' + LAGS[i1] + '\ty=' + yd0 + '\ts1=' + s + '\ts2=' + s2 + '\ttab=' + a); continue; }
        outer: for (const u of S2) for (const w of S13) { const vals = new Set(); let ok = true; for (let i = 0; i < nv; i++) { const v = (13 * u[i] * 1 + 14 * w[i]) % 26; /* CRT : v = 1 mod 2 si u, v = w mod 13 */ vals.add(v); }
            // CRT propre : v == u mod 2, v == w mod 13
            const vv = []; for (let i = 0; i < nv; i++) { for (let c = 0; c < 26; c++) if (c % 2 === u[i] && c % 13 === w[i]) { vv.push(c); break; } }
            if (new Set(vv).size === nv) { coherent = true; break outer; } } }
      if (coherent) { const yd = yfam === 'none' ? '-' : yfam === 'AC' ? String(y) : yfam === 'RK' ? 'rk' + y : yfam === 'GR' ? CAT[y] : CAT[y].q + '/' + CAT[y].d; out.push('L=' + LAGS[i1] + '\ty=' + yd + '\ts1=' + s + '\ts2=' + s2 + '\ttab=' + a + '\t' + nonTree); } } }
} else if (mode === 'pk') {
  const X = require('./lib14.js');
  for (let a = 0; a < 2; a++) { const T = TAB[a];
    for (let i1 = 0; i1 < LAGS.length; i1++) for (let p = 1; p <= 7; p++) for (const s1 of [1, -1]) {
      const M = [], R = [], Wt = []; for (const i of usedPos) { const pb = plainAt(i - LAGS[i1]); if (pb === undefined) continue; M.push(plainAt(i).charCodeAt(0) - 65); R.push(i % p); Wt.push(m26(T.indexOf(CT[i]) + s1 * T.indexOf(pb))); }
      const v = X.evalEdges(M.length, M, R, Wt, null); if (v >= 0) out.push('L=' + LAGS[i1] + '\tp=' + p + '\ts1=' + s1 + '\ttab=' + a + '\t' + v); } }
}
console.log(out.join('\n'));
