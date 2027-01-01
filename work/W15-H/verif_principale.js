// W15-H : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent).
// Usage : node verif_principale.js > verif_principale.txt   (un fil, une a deux minutes)
// Methode volontairement differente de celle du sous-agent (Gauss mod 2 et mod 13) : ENUMERATION directe. Au dechiffrement,
//   p = D.z + e ; la lettre claire de rang r dans son bloc ne depend que de la ligne r de D : on essaie les 676 lignes (d0, d1).
// Section 1 : H1 (Hill 2x2 affine + cle de blocs libre de periode P = 1 a 8), K4, jeu de base : par cellule, rangs mod 2 et
//   mod 13 (par le nombre de solutions homogenes), coherence, existence d'un D inversible ; compare a r_h1_cells.tsv.
//   P = 1 est la regression "Hill affine seul" (E14, E19).
// Section 2 : H3 (Hill sur le flux C[i] -/+ C[i-L], L = 1 a 96) : memes grandeurs, comparees a r_h3_cells.tsv (1 536 cellules).
// Section 3 : H4a et H4b (transposition de la famille W5-C apres ou avant Hill) : toute la famille regeneree ici, 8 cellules
//   par transposition ; nombre de cellules coherentes pour K4 (attendu : 0) ; un temoin plante par ordre, chiffre ici.
// Section 4 : H2p (masque monoalphabetique libre cote clair) : nombre brut de solutions (D inversible, e, masque injectif)
//   pour K4 (attendu : 0) et pour un temoin plante ici (attendu : un multiple de 312).
// Entrees : ../W6-F/jeux.json ; r_h1_cells.tsv, r_h3_cells.tsv (sorties du sous-agent, lues seulement).
'use strict';
const fs = require('fs'), path = require('path');
const DIR = __dirname, t0 = Date.now(), N = 97;
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], ALN = ['std', 'kry'];
const out = s => console.log(s), m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'W6-F', 'jeux.json'), 'utf8'));
const KNOWN = new Array(N).fill(null); J.pairs.forEach(p => { KNOWN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
if (POS.length !== 24 || J.K4 !== K4) throw new Error('donnees');
const IDX = AL.map(a => { const t = new Int8Array(26); for (let c = 0; c < 26; c++) t[c] = a.indexOf(String.fromCharCode(65 + c)); return t; });
const code = s => Array.from(s, ch => ch.charCodeAt(0) - 65);
const inversible = det => { const d = m26(det); return d % 2 === 1 && d % 13 !== 0; };
out('Recomptage W15-H par la session principale -- ' + new Date().toLocaleString('fr-FR'));
{ let n = 0; for (let a = 0; a < 26; a++) for (let b = 0; b < 26; b++) for (let c = 0; c < 26; c++) for (let d = 0; d < 26; d++) if (inversible(a * d - b * c)) n++; out('Matrices 2x2 inversibles modulo 26 : ' + n + ' (attendu 157248)'); }

// ---------- une ligne de D par enumeration ----------
const TOUS = []; for (let u = 0; u < 676; u++) TOUS.push(u);
function ligne(E) { // E : equations {x, y, p, c} : p = d0*x + d1*y + w[c]
  const m = E.length; if (m === 0) return { m: 0, sols: null, nhom: 1, U: 0 };
  const U = 2 + new Set(E.map(e => e.c)).size, sols = [], ref = new Map(), refh = new Map(); let nhom = 0;
  for (let d0 = 0; d0 < 26; d0++) for (let d1 = 0; d1 < 26; d1++) { ref.clear(); refh.clear(); let ok = true, okh = true;
    for (const e of E) { const lin = d0 * e.x + d1 * e.y, v = m26(e.p - lin), vh = m26(-lin);
      if (ok) { if (!ref.has(e.c)) ref.set(e.c, v); else if (ref.get(e.c) !== v) ok = false; }
      if (okh) { if (!refh.has(e.c)) refh.set(e.c, vh); else if (refh.get(e.c) !== vh) okh = false; }
      if (!ok && !okh) break; }
    if (ok) sols.push(d0 * 26 + d1); if (okh) nhom++; }
  return { m, sols, nhom, U };
}
function cellule(E0, E1) {
  const a = ligne(E0), b = ligne(E1), n = a.m + b.m, U = a.U + b.U; let nh = a.nhom * b.nhom, e2 = 0, e13 = 0;
  while (nh % 2 === 0) { nh /= 2; e2++; } while (nh % 13 === 0) { nh /= 13; e13++; } if (nh !== 1) throw new Error('compte homogene');
  const r2 = U - e2, r13 = U - e13, v = ((n - r2) * Math.log(2) + (n - r13) * Math.log(13)) / Math.log(26);
  const coh = (a.sols === null || a.sols.length > 0) && (b.sols === null || b.sols.length > 0); let inv = false;
  if (coh) { const A = a.sols || TOUS, B = b.sols || TOUS; boucle: for (const u of A) { const a0 = (u / 26) | 0, a1 = u % 26; for (const w of B) { if (inversible(a0 * (w % 26) - a1 * ((w / 26) | 0))) { inv = true; break boucle; } } } }
  return { n, r2, r13, v, coh, inv };
}
function lisCells(nom) { const m = new Map(); for (const ln of fs.readFileSync(path.join(DIR, nom), 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f.length >= 8) m.set(f[1], { n: +f[2], r2: +f[3], r13: +f[4], v: +f[5], coh: +f[6], inv: +f[7] }); } return m; }
const pareil = (a, b) => b && a.n === b.n && a.r2 === b.r2 && a.r13 === b.r13 && (a.coh ? 1 : 0) === b.coh && (a.inv ? 1 : 0) === b.inv && Math.abs(a.v - b.v) < 0.0006;
const CK = code(K4);

out(''); out('== Section 1 : H1, K4, jeu de base (64 cellules) ==');
{ const ag = lisCells('r_h1_cells.tsv'); let same = 0, diff = 0, test = 0, coh = 0, inv = 0, seul = 0; const parP = {};
  for (let pa = 0; pa < 2; pa++) for (let ac = 0; ac < 2; ac++) for (let ph = 0; ph < 2; ph++) for (let P = 1; P <= 8; P++) { const E = [[], []];
    for (const q of POS) { const r = (q - ph) % 2, s = q - r, j = (s - ph) / 2; E[r].push({ x: IDX[ac][CK[s]], y: IDX[ac][CK[s + 1]], p: IDX[pa][KNOWN[q].charCodeAt(0) - 65], c: j % P }); }
    const c = cellule(E[0], E[1]), lab = 'pa=' + ALN[pa] + ' ac=' + ALN[ac] + ' ph=' + ph + ' P=' + P;
    if (pareil(c, ag.get(lab))) same++; else { diff++; out('  ECART ' + lab + ' : ici ' + JSON.stringify(c) + ' ; sous-agent ' + JSON.stringify(ag.get(lab))); }
    if (c.v >= 6) test++; if (c.coh) coh++; if (c.inv) inv++; if (P === 1 && !c.coh) seul++;
    (parP[P] = parP[P] || []).push(c.v.toFixed(0)); }
  out('cellules identiques a celles du sous-agent (n, rangs, v, coherence, inversible) : ' + same + ' sur 64 ; ecarts ' + diff);
  out('testables (v >= 6) : ' + test + ' ; coherentes : ' + coh + ' ; coherentes a D inversible : ' + inv + ' (sous-agent : 56 / 0 / 0)');
  out('regression, Hill affine seul (P = 1) : ' + seul + ' cellules incoherentes sur 8');
  out('verifications par periode P : ' + Object.keys(parP).map(P => 'P' + P + '=' + [...new Set(parP[P])].join('/')).join(' ')); }

out(''); out('== Section 2 : H3, K4, jeu de base (1 536 cellules) ==');
{ const ag = lisCells('r_h3_cells.tsv');
  for (const sens of [0, 1]) { let same = 0, diff = 0, test = 0, coh = 0, inv = 0, absent = 0; const ex = [];
    for (let pa = 0; pa < 2; pa++) for (let ac = 0; ac < 2; ac++) for (let ph = 0; ph < 2; ph++) for (let g = 0; g < 2; g++) for (let L = 1; L <= 96; L++) { const moins = (g === 0) !== (sens === 1);
      const st = new Int32Array(N); for (let i = L; i < N; i++) st[i] = m26(IDX[ac][CK[i]] + (moins ? -1 : 1) * IDX[ac][CK[i - L]]);
      const E = [[], []]; for (const q of POS) { const r = (q - ph) % 2, s = q - r; if (s < L || s + 1 >= N) continue; E[r].push({ x: st[s], y: st[s + 1], p: IDX[pa][KNOWN[q].charCodeAt(0) - 65], c: 0 }); }
      const c = cellule(E[0], E[1]), lab = 'pa=' + ALN[pa] + ' ac=' + ALN[ac] + ' ph=' + ph + ' sg=' + (g === 0 ? '-' : '+') + ' L=' + L, a = ag.get(lab);
      if (!a) absent++; else if (pareil(c, a)) same++; else { diff++; if (ex.length < 4) ex.push(lab + ' ici ' + JSON.stringify(c) + ' / sous-agent ' + JSON.stringify(a)); }
      if (c.v >= 6) test++; if (c.coh) coh++; if (c.inv) inv++; }
    out('convention ' + (sens === 0 ? '"sg=-" : flux C[i] - C[i-L]' : '"sg=-" : flux C[i] + C[i-L]') + ' : identiques ' + same + ', ecarts ' + diff + ', absentes du fichier ' + absent + ' ; testables ' + test + ', coherentes ' + coh + ', coherentes a D inversible ' + inv + ' (sous-agent : 520 / 460 / 444)');
    for (const e of ex) out('    ' + e); } }

// ---------- famille W5-C ----------
function decim(a, b) { const T = new Uint8Array(N); for (let i = 0; i < N; i++) T[i] = (a * i + b) % N; return T; }
function colonnes(w, ord, sens) { const lu = []; for (const c of ord) { const col = []; for (let p = c; p < N; p += w) col.push(p); if (sens === 1) col.reverse(); for (const p of col) lu.push(p); } const T = new Uint8Array(N); lu.forEach((p, k) => { T[p] = k; }); return T; }
function inverse(T) { const U = new Uint8Array(N); for (let i = 0; i < N; i++) U[T[i]] = i; return U; }
function permutations(w) { const res = [], cur = [], used = new Array(w).fill(false); (function rec() { if (cur.length === w) { res.push(cur.slice()); return; } for (let x = 0; x < w; x++) if (!used[x]) { used[x] = true; cur.push(x); rec(); cur.pop(); used[x] = false; } })(); return res; }
const TS = [], DESC = [];
for (let a = 1; a < N; a++) for (let b = 0; b < N; b++) { TS.push(decim(a, b)); DESC.push('decimation a=' + a + ' b=' + b); }
for (let w = 2; w <= 8; w++) for (const ord of permutations(w)) for (let sens = 0; sens < 2; sens++) { const T = colonnes(w, ord, sens), d = 'colonnes w=' + w + ' ordre=' + ord.join('') + ' sens=' + sens; TS.push(T); DESC.push(d + ' direct'); TS.push(inverse(T)); DESC.push(d + ' inverse'); }

// ---------- H4 : balayage ----------
const dx = new Int32Array(24), dy = new Int32Array(24), dp = new Int32Array(24);
function rangeeOk(m) { for (let d0 = 0; d0 < 26; d0++) for (let d1 = 0; d1 < 26; d1++) { let k = 1; while (k < m && (d0 * dx[k] + d1 * dy[k] - dp[k]) % 26 === 0) k++; if (k === m) return true; } return false; }
const PK = [0, 1].map(pa => POS.map(q => IDX[pa][KNOWN[q].charCodeAt(0) - 65]));
function balaye(Cs, mode) { // mode 'a' : T apres Hill ; 'b' : T avant Hill
  const Cc = code(Cs), CA = [0, 1].map(ac => Cc.map(c => IDX[ac][c])), util = mode === 'a' ? [] : POS; if (mode === 'a') { for (let i = 20; i <= 34; i++) util.push(i); for (let i = 62; i <= 74; i++) util.push(i); }
  const vus = new Set(), trouves = []; let groupes = 0, cellules = 0, rangees = 0, rangeesOk = 0, eqMin = 99;
  const ra = [new Int32Array(24), new Int32Array(24)], rb = [new Int32Array(24), new Int32Array(24)], rj = [new Int32Array(24), new Int32Array(24)], cnt = [0, 0];
  for (let t = 0; t < TS.length; t++) { const T = TS[t]; let sg = ''; for (const i of util) sg += String.fromCharCode(T[i]); if (vus.has(sg)) continue; vus.add(sg); groupes++;
    for (let ph = 0; ph < 2; ph++) { cnt[0] = 0; cnt[1] = 0;
      for (let j = 0; j < 24; j++) { const q = POS[j]; let r, a, b;
        if (mode === 'a') { r = (q - ph) % 2; const s = q - r; if (s < 0 || s + 1 >= N) continue; a = T[s]; b = T[s + 1]; }
        else { const k = T[q]; r = ((k - ph) % 2 + 2) % 2; const s = k - r; if (s < 0 || s + 1 >= N) continue; a = s; b = s + 1; }
        const z = cnt[r]++; ra[r][z] = a; rb[r][z] = b; rj[r][z] = j; }
      if (cnt[0] + cnt[1] < eqMin) eqMin = cnt[0] + cnt[1];
      for (let ac = 0; ac < 2; ac++) for (let pa = 0; pa < 2; pa++) { cellules++; let ok = true;
        for (let r = 0; r < 2; r++) { const m = cnt[r]; rangees++; for (let k = 1; k < m; k++) { dx[k] = CA[ac][ra[r][k]] - CA[ac][ra[r][0]]; dy[k] = CA[ac][rb[r][k]] - CA[ac][rb[r][0]]; dp[k] = PK[pa][rj[r][k]] - PK[pa][rj[r][0]]; }
          if (m <= 1 || rangeeOk(m)) rangeesOk++; else ok = false; }
        if (ok) trouves.push({ t, d: DESC[t], pa, ac, ph }); } } }
  return { groupes, cellules, rangees, rangeesOk, eqMin, trouves };
}
// chiffreurs des temoins (ecrits ici)
const REMPL = 'THEQUICKBROWNFOXJUMPSOVERTHELAZYDOGANDKEEPSRUNNINGTHROUGHTHEFIELDSUNTILTHESUNGOESDOWNBEHINDTHEHILLSX';
const CLAIR = Array.from(REMPL.slice(0, N), (ch, i) => KNOWN[i] || ch).join('');
const A_T = [[3, 5], [2, 7]], B_T = [4, 19]; if (!inversible(A_T[0][0] * A_T[1][1] - A_T[0][1] * A_T[1][0])) throw new Error('matrice du temoin');
function hill(x, ph) { const h = x.slice(); for (let s = ph; s + 1 < N; s += 2) { h[s] = m26(A_T[0][0] * x[s] + A_T[0][1] * x[s + 1] + B_T[0]); h[s + 1] = m26(A_T[1][0] * x[s] + A_T[1][1] * x[s + 1] + B_T[1]); } return h; }
function chiffreA(T, pa, ac, ph) { const x = Array.from(CLAIR, ch => AL[pa].indexOf(ch)), h = hill(x, ph), c = new Array(N); for (let i = 0; i < N; i++) c[T[i]] = AL[ac][h[i]]; return c.join(''); }
function chiffreB(T, pa, ac, ph) { const x = new Array(N); for (let i = 0; i < N; i++) x[T[i]] = AL[pa].indexOf(CLAIR[i]); return hill(x, ph).map(v => AL[ac][v]).join(''); }

out(''); out('== Section 3 : H4a et H4b, famille W5-C regeneree (' + TS.length + ' transpositions engendrees) ==');
for (const mode of ['a', 'b']) { const r = balaye(K4, mode);
  out('H4' + mode + ', K4, jeu de base : ' + r.groupes + ' groupes distincts sur les positions utiles, ' + r.cellules + ' cellules ; cellules coherentes : ' + r.trouves.length + ' ; rangees coherentes ' + r.rangeesOk + ' sur ' + r.rangees + ' ; equations par cellule au minimum ' + r.eqMin);
  for (const f of r.trouves.slice(0, 5)) out('    ' + f.d + ' pa=' + ALN[f.pa] + ' ac=' + ALN[f.ac] + ' ph=' + f.ph);
  const tw = DESC.indexOf(mode === 'a' ? 'colonnes w=7 ordre=3605142 sens=1 inverse' : 'colonnes w=8 ordre=41720653 sens=0 direct'), cel = mode === 'a' ? { pa: 1, ac: 0, ph: 1 } : { pa: 0, ac: 1, ph: 0 };
  const cw = mode === 'a' ? chiffreA(TS[tw], cel.pa, cel.ac, cel.ph) : chiffreB(TS[tw], cel.pa, cel.ac, cel.ph), w = balaye(cw, mode);
  const bon = w.trouves.filter(f => f.pa === cel.pa && f.ac === cel.ac && f.ph === cel.ph && (mode === 'a' ? [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74] : POS).every(i => TS[f.t][i] === TS[tw][i]));
  out('  temoin plante ici (' + DESC[tw] + ', pa=' + ALN[cel.pa] + ' ac=' + ALN[cel.ac] + ' ph=' + cel.ph + ') : cellules coherentes ' + w.trouves.length + ', dont la vraie : ' + (bon.length === 1 ? 'OUI' : 'NON (' + bon.length + ')')); }

// ---------- H2p : masque libre cote clair ----------
function h2p(Cs, ac, ph) { const Cc = code(Cs), E = [[], []];
  for (const q of POS) { const r = (q - ph) % 2, s = q - r; E[r].push({ x: IDX[ac][Cc[s]], y: IDX[ac][Cc[s + 1]], l: KNOWN[q].charCodeAt(0) - 65 }); }
  const cand = [[], []];
  for (let r = 0; r < 2; r++) for (let d0 = 0; d0 < 26; d0++) for (let d1 = 0; d1 < 26; d1++) for (let e = 0; e < 26; e++) { const vals = new Int8Array(26).fill(-1); let used = 0, ok = true;
    for (const q of E[r]) { const v = (d0 * q.x + d1 * q.y + e) % 26; if (vals[q.l] === -1) { if (used & (1 << v)) { ok = false; break; } vals[q.l] = v; used |= 1 << v; } else if (vals[q.l] !== v) { ok = false; break; } }
    if (ok) cand[r].push({ d0, d1, vals, used }); }
  let n = 0;
  for (const a of cand[0]) for (const b of cand[1]) { if (!inversible(a.d0 * b.d1 - a.d1 * b.d0)) continue; let ok = true;
    for (let l = 0; l < 26 && ok; l++) { if (b.vals[l] === -1) continue; if (a.vals[l] !== -1) { if (a.vals[l] !== b.vals[l]) ok = false; } else if (a.used & (1 << b.vals[l])) ok = false; }
    if (ok) n++; }
  return { n, c0: cand[0].length, c1: cand[1].length };
}
out(''); out('== Section 4 : H2p, masque libre cote clair (nombre brut de solutions : D inversible, e, masque injectif) ==');
for (let ac = 0; ac < 2; ac++) for (let ph = 0; ph < 2; ph++) { const r = h2p(K4, ac, ph); out('K4 ac=' + ALN[ac] + ' ph=' + ph + ' : lignes candidates ' + r.c0 + ' et ' + r.c1 + ' ; solutions ' + r.n); }
{ let g = 12345; const alea = n => { g = (g * 1103515245 + 12345) % 2147483648; return g % n; }; const tau = []; for (let i = 0; i < 26; i++) tau.push(i); for (let i = 25; i > 0; i--) { const j = alea(i + 1), x = tau[i]; tau[i] = tau[j]; tau[j] = x; }
  for (const cel of [{ ac: 1, ph: 0 }, { ac: 0, ph: 1 }]) { const cw = hill(Array.from(CLAIR, ch => tau[ch.charCodeAt(0) - 65]), cel.ph).map(v => AL[cel.ac][v]).join(''), r = h2p(cw, cel.ac, cel.ph);
    out('temoin plante ici, ac=' + ALN[cel.ac] + ' ph=' + cel.ph + ' : solutions ' + r.n + ' (multiple de 312 : ' + (r.n > 0 && r.n % 312 === 0 ? 'OUI' : 'NON') + ')'); } }
out(''); out('Duree : ' + Math.round((Date.now() - t0) / 1000) + ' s');
