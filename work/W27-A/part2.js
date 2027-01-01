'use strict';
// part2.js (W27-A) : PARTIE 2, fermeture par lecture (methode de E73) des cellules coherentes de K4 « mortes a 0-2 verifications » + celles de la partie 1.
// Usage  : node part2.js liste                     -> res/p2_cells.tsv (liste des cellules : E50 lot 1 [27], E59 C2 [63], cellules de la partie 1 [lot A, deltas +-1])
//          node part2.js run <w> <nw> [role]       -> travail du fil w sur nw : res/p2_out_<w>.tsv (reprise : cellules deja faites sautees) ; role = temoin|fausse|K4|tous (defaut tous)
//          node part2.js verdict                   -> res/p2_verdict.tsv, res/p2_resume.txt
// Par cellule : (K4) lecture sur K4 ; (temoins) 3 temoins plantes dans la meme cellule (enc27.js, clairs anglais, masque/cle au hasard) ; (fausses) jusqu'a 6 cellules cohérentes des melanges de
//   meme cote et meme p, de L le plus proche (la meme cellule sur les melanges d'abord). Budget 200 000 pas partout. Graines : temoins 2701, fausses 2702, K4 2703 (x 1000003 + numero x 7919 + j x 104729).
// Entrees: work/W14-M/res/lot1_k4_coherentes_B.tsv, work/W17-C/res/c2_k4_testables.tsv, res/lotA_d<delta>_k4_testables.tsv, res/lotA_d<delta>.bin, work/W13-K/textes_nul.txt.
const fs = require('fs'), path = require('path'), os = require('os');
const L7 = require('./lib27.js'), CE = require('./cells27.js'), R = require('./lis27.js'), E = require('./enc27.js'), C23 = require('./c23lib.js');
const X = L7.X; const RES = path.join(__dirname, 'res'); const BUD = 200000;
const TX = fs.readFileSync(path.join(X.ROOT, 'work/W13-K/textes_nul.txt'), 'utf8').split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split('\t')[1].trim());
const mode = process.argv[2];
const HDR = ['id', 'kind', 'delta', 'p', 'L', 'g0', 'A', 'sg', 'side', 'mode', 'L1', 'L2', 's1', 's2', 'v', 'ns'];
function readList() { const ls = fs.readFileSync(path.join(RES, 'p2_cells.tsv'), 'utf8').split(/\r?\n/).filter((l) => l.trim()).slice(1); return ls.map((l) => { const f = l.split('\t'); const o = {}; HDR.forEach((h, i) => { o[h] = h === 'id' || h === 'kind' ? f[i] : +f[i]; }); return o; }); }
if (mode === 'liste') {
  const rows = []; let n = 0;
  const add = (o) => rows.push(HDR.map((h) => o[h] === undefined ? 0 : o[h]).join('\t'));
  // E50 lot 1 delta 0
  for (const l of fs.readFileSync(path.join(X.ROOT, 'work/W14-M/res/lot1_k4_coherentes_B.tsv'), 'utf8').split(/\r?\n/).slice(1).filter((x) => x.trim())) {
    const f = l.split('\t'); if (+f[6] > 1) continue; add({ id: 'A0_' + String(++n).padStart(3, '0'), kind: 'A', delta: 0, p: +f[0], L: +f[1], g0: -1, A: f[2] === 'KRYPTOS' ? 1 : 0, sg: f[3] === '+' ? 1 : 0, side: f[4] === 'chiffre' ? 1 : 0, v: +f[5], ns: +f[6] });
  }
  n = 0;
  for (const l of fs.readFileSync(path.join(X.ROOT, 'work/W17-C/res/c2_k4_testables.tsv'), 'utf8').split(/\r?\n/).slice(1).filter((x) => x.trim())) {
    const f = l.split('\t'); add({ id: 'C2_' + String(++n).padStart(3, '0'), kind: 'C2', delta: 0, mode: +f[0], L1: +f[1], L2: +f[2], s1: +f[3], s2: +f[4], A: f[5] === 'KRYPTOS' ? 1 : 0, v: +f[6], ns: +f[7], p: 1 });
  }
  for (const [delta, tag] of [[1, 'Ap'], [-1, 'Am']]) { n = 0;
    for (const l of fs.readFileSync(path.join(RES, 'lotA_d' + delta + '_k4_testables.tsv'), 'utf8').split(/\r?\n/).slice(1).filter((x) => x.trim())) {
      const f = l.split('\t'); add({ id: tag + '_' + String(++n).padStart(3, '0'), kind: 'A', delta, p: +f[1], L: +f[2], g0: +f[3], A: f[5] === 'KRYPTOS' ? 1 : 0, sg: f[6] === '+' ? 1 : 0, side: f[7] === 'chiffre' ? 1 : 0, v: +f[8], ns: +f[9] });
    } }
  fs.writeFileSync(path.join(RES, 'p2_cells.tsv'), HDR.join('\t') + '\n' + rows.join('\n') + '\n'); console.log(rows.length + ' cellules');
  process.exit(0);
}
// ---------------------------------------------------------------- outils communs
function classOf(c) { return c.delta === 0 ? L7.classes(0, c.L)[0] : L7.classes(c.delta, c.L).find((k) => k.g0 === c.g0); }
function readerFor(c, text) { return c.kind === 'A' ? CE.readerA(text, c.delta, classOf(c), c.p, c.A, c.sg, c.side) : CE.readerC2(text, c.mode, c.L1, c.L2, c.s1, c.s2, c.A); }
const seedOf = (base, no, j) => ((base * 1000003 + no * 7919 + j * 104729) >>> 0);
function witnessSpec(c, no, r) {
  const rnd = E.prng(900000 + no * 31 + r); const sp = { seed: 800000 + no * 31 + r, tab: c.A, delta: c.delta, ci: (no + r) % 5, h: 34 + Math.floor(rnd() * 29), p: 1 };
  if (c.kind === 'A') { const cl = classOf(c); sp.p = c.p; sp.L = c.L; sp.s = c.sg === 0 ? 1 : -1; sp.ordre = c.side === 0 ? 'M,V,AC' : 'V,M,AC'; sp.g = c.delta === 0 ? -1 : cl.gs[Math.floor(rnd() * cl.gs.length)]; }
  else { sp.L1 = c.L1; sp.L2 = c.L2; sp.s1 = c.mode === 0 ? -c.s1 : c.s1; sp.s2 = c.mode === 0 ? -c.s2 : c.s2; /* mode 0 : D = C + s1 C(i-L1) + s2 C(i-L2) <=> chiffreur out = in - s1 out(i-L1) - s2 out(i-L2) ; mode 1 : etages AC1(L1,s1) puis AC2(L2,s2) tels quels */ sp.ordre = c.mode === 0 ? 'M,AC3' : 'M,AC1,AC2'; sp.g = -1; sp.delta = 0; }
  return sp;
}
// fausses cellules : [{t, ...params}] ; cote A : bin lotA_d<delta>.bin ; C2 : c2cell
const BINS = {};
function binFor(delta) { if (!BINS[delta]) { const CT = L7.classTable(delta); const NC = CT.total * L7.NCELL_PER_CLASS; const b = fs.readFileSync(path.join(RES, 'lotA_d' + delta + '.bin')); BINS[delta] = { CT, NC, res: Array.from({ length: 21 }, (_, t) => new Int8Array(b.buffer, b.byteOffset + t * NC, NC)) }; } return BINS[delta]; }
function falsePool(c, no, nWant) {
  const rnd = E.prng(700000 + no); const cand = [];
  if (c.kind === 'A') {
    const B = binFor(c.delta), same = c.delta === 0 ? null : c.g0;
    for (const row of B.CT.rows) for (let q = 0; q < row.n; q++) { const ci = row.first + q;
      for (let t = 1; t < 21; t++) for (let A = 0; A < 2; A++) for (let sg = 0; sg < 2; sg++) { const cell = ((((ci * 12 + (c.p - 1)) * 2 + A) * 2 + sg) * 2) + c.side; if (B.res[t][cell] < 0) continue;
        const exact = row.L === c.L && row.cs[q].g0 === (c.delta === 0 ? -1 : c.g0) && A === c.A && sg === c.sg;
        cand.push({ t, cl: row.cs[q], A, sg, d: Math.abs(row.L - c.L), exact: exact ? 0 : 1, r: rnd(), v: B.res[t][cell] }); } }
  } else {
    const S0 = X.SETS[0];
    for (let t = 1; t < 21; t++) for (let A = 0; A < 2; A++) { const Ci = X.idxText(TX[t], A);
      for (let L2 = Math.max(2, c.L2 - 4); L2 <= Math.min(96, c.L2 + 4); L2++) for (let L1 = 1; L1 < L2; L1++) for (const s1 of [1, -1]) for (const s2 of [1, -1]) {
        const v = C23.c2cell(Ci, S0, L1, L2, s1, s2, c.mode); if (v < 0) continue;
        const exact = L1 === c.L1 && L2 === c.L2 && s1 === c.s1 && s2 === c.s2 && A === c.A;
        cand.push({ t, A, L1, L2, s1, s2, d: Math.abs(L2 - c.L2), exact: exact ? 0 : 1, r: rnd(), v }); } }
  }
  cand.sort((a, b) => a.exact - b.exact || a.d - b.d || a.r - b.r);
  // une seule fausse par (texte, L, ...) pour eviter les quasi-doublons : diversite de textes
  const out = [], seen = new Set();
  for (const x of cand) { const k = x.t + '|' + (x.cl ? x.cl.L + '|' + x.cl.g0 : x.L1 + '|' + x.L2) + '|' + x.A + '|' + (x.sg === undefined ? x.s1 + x.s2 : x.sg); if (seen.has(k)) continue; seen.add(k); out.push(x); if (out.length >= nWant) break; }
  return { out, ncand: cand.length };
}
function fausseReader(c, f) {
  if (c.kind === 'A') return CE.readerA(TX[f.t], c.delta, f.cl, c.p, f.A, f.sg, c.side);
  return CE.readerC2(TX[f.t], c.mode, f.L1, f.L2, f.s1, f.s2, f.A);
}
function ligne(c, role, j, r, extra) { return [c.id, role, j, r.coherent ? 1 : 0, r.n, r.v, r.nc, r.ncomb, r.nlib, r.rlib, r.nw, r.note.toFixed(3), r.clair, extra || ''].join('\t'); }
const OH = 'id\trole\tj\tcoherent\tn_eq\tv\tcomposantes\tcombinaisons\tnoeuds_libres\trangs_libres\tfenetres\tnote\tclair\textra\n';
if (mode === 'run') {
  try { os.setPriority(0, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
  const w = +process.argv[3], nw = +process.argv[4], role = process.argv[5] || 'tous'; const cells = readList(); const f = path.join(RES, 'p2_out_' + w + '.tsv');
  let done = new Set(); if (fs.existsSync(f)) for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1)) { const q = l.split('\t'); if (q[2] === 'fin') done.add(q[0] + '|' + q[1]); } else fs.writeFileSync(f, OH);
  const t0 = Date.now(); let cnt = 0;
  for (let no = 0; no < cells.length; no++) { if (no % nw !== w) continue; const c = cells[no]; let buf = '';
    if ((role === 'tous' || role === 'temoin') && !done.has(c.id + '|temoin')) {
      for (let r = 0; r < 3; r++) { const sp = witnessSpec(c, no, r), pl = E.plant(sp); const rd = readerFor(c, pl.engrave); const res = R.lire(rd, BUD, seedOf(2701, no, r));
        // justes dans la zone jugee, hors mots connus
        let ok = 0, tot = 0; for (let i = 0; i < 97; i++) { if (R.KNOWN[i] || rd.T[i] === null || !rd.JUGE[i]) continue; const x = c.delta === 0 || i <= 33 ? i : i + c.delta; tot++; if (res.clair[i] === pl.clair[x]) ok++; }
        buf += ligne(c, 'temoin', r, res, 'justes=' + ok + '/' + tot + ';g=' + sp.g) + '\n'; } buf += c.id + '\ttemoin\tfin\n'; }
    if ((role === 'tous' || role === 'fausse') && !done.has(c.id + '|fausse')) {
      const fp = falsePool(c, no, 6); let j = 0; for (const x of fp.out) { const rd = fausseReader(c, x); const res = R.lire(rd, BUD, seedOf(2702, no, j)); buf += ligne(c, 'fausse', j, res, 'texte=' + x.t + ';exact=' + (x.exact === 0 ? 1 : 0) + ';L=' + (x.cl ? x.cl.L : x.L1 + '/' + x.L2) + ';v=' + x.v + ';cand=' + fp.ncand) + '\n'; j++; } buf += c.id + '\tfausse\tfin\n'; }
    if ((role === 'tous' || role === 'K4') && !done.has(c.id + '|K4')) { const rd = readerFor(c, TX[0]); const res = R.lire(rd, BUD, seedOf(2703, no, 0)); buf += ligne(c, 'K4', 0, res, '') + '\n' + c.id + '\tK4\tfin\n'; }
    if (buf) { fs.appendFileSync(f, buf); cnt++; } }
  fs.writeFileSync(path.join(__dirname, 'avancement_p2_' + w + '.txt'), 'fil ' + w + ' : ' + cnt + ' cellules traitees en ' + Math.round((Date.now() - t0) / 1000) + ' s ' + new Date().toLocaleTimeString('fr-FR') + '\n');
} else if (mode === 'verdict') {
  const cells = readList(); const rows = {};
  for (const fn of fs.readdirSync(RES).filter((x) => /^p2_out_\d+\.tsv$/.test(x))) for (const l of fs.readFileSync(path.join(RES, fn), 'utf8').split(/\r?\n/).slice(1)) { const q = l.split('\t'); if (q.length < 12 || q[2] === 'fin') continue; (rows[q[0]] = rows[q[0]] || []).push(q); }
  let out = 'id\tkind\tdelta\tp\tL\tL1\tL2\tA\tsg\tside\tv_K4\tmelanges_coherents\tn_eq\tcomposantes\tcombinaisons\tnoeuds_libres\trangs_libres\tfenetres\tnote_K4\tT_min\tF_max\tn_fausses\tpouvoir(T-F)\tverdict\talerte_lecture\tclair_K4\n'; const cnt = {};
  for (const c of cells) { const rr = rows[c.id] || []; const k4 = rr.find((q) => q[1] === 'K4'), T = rr.filter((q) => q[1] === 'temoin'), F = rr.filter((q) => q[1] === 'fausse' && q[3] === '1');
    if (!k4 || T.length < 3) { out += c.id + '\t(incomplet)\n'; cnt.incomplet = (cnt.incomplet || 0) + 1; continue; }
    if (+k4[5] !== c.v || k4[3] !== '1') cnt.ecart_lecteur_vs_solveur = (cnt.ecart_lecteur_vs_solveur || 0) + 1;
    const S = +k4[11], nwin = +k4[10], tmin = Math.min(...T.map((q) => +q[11])), fmax = F.length ? Math.max(...F.map((q) => +q[11])) : -99;
    const coherentK4 = k4[3] === '1'; let verdict, al = 0;
    if (!coherentK4) verdict = 'ERREUR(K4 incoherent pour le lecteur)';
    else if (nwin === 0) verdict = 'INDECIDABLE(0 fenetre)';
    else if (F.length < 3) verdict = 'INDECIDABLE(fausses<3)';
    else if (tmin - fmax >= 0.3) verdict = S >= tmin ? 'LISIBLE' : 'ILLISIBLE';
    else verdict = 'INDECIDABLE' + (S > fmax + 0.3 ? '(K4 au-dessus des fausses)' : '');
    if (coherentK4 && nwin >= 30 && S > -5.2 && S > fmax + 0.3) al = 1;
    const key = verdict.replace(/\(.*/, ''); cnt[key] = (cnt[key] || 0) + 1; if (al) cnt.alerte_lecture = (cnt.alerte_lecture || 0) + 1;
    out += [c.id, c.kind, c.delta, c.p, c.L || 0, c.L1 || 0, c.L2 || 0, c.A, c.sg, c.side, k4[5], c.ns, k4[4], k4[6], k4[7], k4[8], k4[9], nwin, S.toFixed(3), tmin.toFixed(3), fmax.toFixed(3), F.length, (tmin - fmax).toFixed(2), verdict, al, k4[12]].join('\t') + '\n'; }
  fs.writeFileSync(path.join(RES, 'p2_verdict.tsv'), out);
  const groups = {}; for (const l of out.split('\n').slice(1)) { const q = l.split('\t'); if (q.length < 20) continue; const g = q[0].replace(/_\d+$/, ''); (groups[g] = groups[g] || {}); const v = q[23].replace(/\(.*/, ''); groups[g][v] = (groups[g][v] || 0) + 1; if (q[24] === '1') groups[g].ALERTE = (groups[g].ALERTE || 0) + 1; }
  let sm = 'p2_resume ' + new Date().toLocaleString('fr-FR') + '\n' + JSON.stringify(cnt) + '\n'; for (const g of Object.keys(groups)) sm += g + ' : ' + JSON.stringify(groups[g]) + '\n';
  fs.writeFileSync(path.join(RES, 'p2_resume.txt'), sm); console.log(sm);
}
