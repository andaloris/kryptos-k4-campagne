'use strict';
// part2_c4.js (W27-A) : PARTIE 2 pour le lot B (E59 C4, ordres O1 et O3) : lecture par recuit a penalite (lis_c4.js), meme protocole que part2.js (temoins, fausses, verdict).
// Usage  : node part2_c4.js liste              -> res/p2c4_cells.tsv : cellules de K4 du lot B coherentes avec <= 1 melange coherent, aux deltas 0, +1, -1
//          node part2_c4.js run <w> <nw> [temoin|fausse|K4|tous] -> res/p2c4_out_<w>.tsv (reprise)
//          node part2_c4.js verdict            -> res/p2c4_verdict.tsv, res/p2c4_resume.txt
// Entrees: res/c4_d<delta>_cellules_K4.tsv et res/c4_d<delta>_<ordre>_t<t>.json (sorties de c4_27.js), work/W13-K/textes_nul.txt.
const fs = require('fs'), path = require('path'), os = require('os');
const L7 = require('./lib27.js'), R = require('./lis27.js'), RC = require('./lis_c4.js'), E = require('./enc27.js');
const X = L7.X, RES = path.join(__dirname, 'res'), BUD = 200000;
const TX = fs.readFileSync(path.join(X.ROOT, 'work/W13-K/textes_nul.txt'), 'utf8').split(/\r?\n/).filter((l) => l.trim()).map((l) => l.split('\t')[1].trim());
const mode = process.argv[2];
const HDR = ['id', 'order', 'delta', 'p', 'L', 'g0', 's', 'A', 'v', 'ns'];
const readList = () => fs.readFileSync(path.join(RES, 'p2c4_cells.tsv'), 'utf8').split(/\r?\n/).filter((l) => l.trim()).slice(1).map((l) => { const f = l.split('\t'); const o = {}; HDR.forEach((h, i) => { o[h] = h === 'id' || h === 'order' ? f[i] : +f[i]; }); return o; });
if (mode === 'liste') {
  const rows = []; let n = 0;
  for (const delta of [0, 1, -1]) { const fn = path.join(RES, 'c4_d' + delta + '_cellules_K4.tsv'); if (!fs.existsSync(fn)) continue;
    for (const l of fs.readFileSync(fn, 'utf8').split(/\r?\n/).slice(1).filter((x) => x.trim())) { const f = l.split('\t'); const ord = f[0].startsWith('O1') ? 'O1' : (f[0] === 'O3 (toutes cles)' ? 'O3' : null); if (!ord) continue; if (+f[f.length - 1] > 1) continue;
      // colonnes : ordre p L g0 g_classe signe tableau v non_resolu melanges_coherents
      rows.push(['C4_' + String(++n).padStart(3, '0'), ord, delta, +f[1], +f[2], +f[3], f[5] === '+' ? 1 : -1, f[6] === 'KRYPTOS' ? 1 : 0, +f[7], +f[9]].join('\t')); } }
  fs.writeFileSync(path.join(RES, 'p2c4_cells.tsv'), HDR.join('\t') + '\n' + rows.join('\n') + '\n'); console.log(rows.length + ' cellules C4'); process.exit(0);
}
const classOf = (c) => c.delta === 0 ? L7.classes(0, c.L)[0] : L7.classes(c.delta, c.L).find((k) => k.g0 === c.g0);
const seedOf = (base, no, j) => ((base * 1000003 + no * 7919 + j * 104729) >>> 0);
const JS = {}; function js(delta, ord, t) { const k = delta + ord + t; if (!JS[k]) JS[k] = JSON.parse(fs.readFileSync(path.join(RES, 'c4_d' + delta + '_' + ord + '_t' + t + '.json'), 'utf8')); return JS[k]; }
function falsePool(c, no, nWant) {
  const rnd = E.prng(600000 + no); const CT = L7.classTable(c.delta); const cand = []; const o1 = c.order === 'O1', np = o1 ? 12 : 3;
  for (let t = 1; t < 21; t++) { const D = js(c.delta, c.order, t);
    for (const row of CT.rows) for (let q = 0; q < row.n; q++) { const ci = row.first + q;
      for (let si = 0; si < 2; si++) for (let A = 0; A < 2; A++) { const idx = ((ci * np + (c.p - 1)) * 2 + si) * 2 + A; const ok = o1 ? D.c[idx] === 1 : D.a[idx] === 1; if (!ok) continue;
        const exact = row.L === c.L && row.cs[q].g0 === c.g0 && si === (c.s === 1 ? 0 : 1) && A === c.A;
        cand.push({ t, cl: row.cs[q], s: si === 0 ? 1 : -1, A, d: Math.abs(row.L - c.L), exact: exact ? 0 : 1, r: rnd() }); } } }
  cand.sort((a, b) => a.exact - b.exact || a.d - b.d || a.r - b.r);
  const out = [], seen = new Set(); for (const x of cand) { const k = x.t + '|' + x.cl.L + '|' + x.cl.g0 + '|' + x.A + '|' + x.s; if (seen.has(k)) continue; seen.add(k); out.push(x); if (out.length >= nWant) break; }
  return { out, ncand: cand.length };
}
const OH = 'id\trole\tj\tresolu\tn_eq\tfenetres\tnote\tclair\textra\n';
const ligne = (c, role, j, r, extra) => [c.id, role, j, r.resolu ? 1 : 0, r.n, r.nw, r.note.toFixed(3), r.clair, extra || ''].join('\t');
if (mode === 'run') {
  try { os.setPriority(0, os.constants.priority.PRIORITY_LOW); } catch (e) { /* ignore */ }
  const w = +process.argv[3], nw = +process.argv[4], role = process.argv[5] || 'tous'; const cells = readList(); const f = path.join(RES, 'p2c4_out_' + w + '.tsv');
  const done = new Set(); if (fs.existsSync(f)) { for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1)) { const q = l.split('\t'); if (q[2] === 'fin') done.add(q[0] + '|' + q[1]); } } else fs.writeFileSync(f, OH);
  const t0 = Date.now(); let cnt = 0;
  for (let no = 0; no < cells.length; no++) { if (no % nw !== w) continue; const c = cells[no]; const cl = classOf(c); let buf = '';
    if ((role === 'tous' || role === 'temoin') && !done.has(c.id + '|temoin')) { for (let r = 0; r < 3; r++) { const rnd = E.prng(950000 + no * 31 + r);
        const sp = { seed: 850000 + no * 31 + r, tab: c.A, delta: c.delta, ci: (no + r) % 5, h: 34 + Math.floor(rnd() * 29), p: c.p, L: c.L, s: c.s, ordre: c.order === 'O1' ? 'V,AC,M' : 'AC,M,V', g: c.delta === 0 ? -1 : cl.gs[Math.floor(rnd() * cl.gs.length)] };
        const pl = E.plant(sp); const rd = RC.readerC4(pl.engrave, c.order, c.delta, cl, c.p, c.s, c.A); const res = RC.lireC4(rd, BUD, seedOf(2701, no, r));
        let ok = 0, tot = 0; for (let i = 0; i < 97; i++) { if (R.KNOWN[i] || rd.src[i] < 0 || !rd.JUGE[i]) continue; const x = c.delta === 0 || i <= 33 ? i : i + c.delta; tot++; if (res.clair[i] === pl.clair[x]) ok++; }
        buf += ligne(c, 'temoin', r, res, 'justes=' + ok + '/' + tot + ';g=' + sp.g) + '\n'; } buf += c.id + '\ttemoin\tfin\n'; }
    if ((role === 'tous' || role === 'fausse') && !done.has(c.id + '|fausse')) { const fp = falsePool(c, no, 6); let j = 0; for (const x of fp.out) { const rd = RC.readerC4(TX[x.t], c.order, c.delta, x.cl, c.p, x.s, x.A); const res = RC.lireC4(rd, BUD, seedOf(2702, no, j)); buf += ligne(c, 'fausse', j, res, 'texte=' + x.t + ';exact=' + (x.exact === 0 ? 1 : 0) + ';L=' + x.cl.L + ';cand=' + fp.ncand) + '\n'; j++; } buf += c.id + '\tfausse\tfin\n'; }
    if ((role === 'tous' || role === 'K4') && !done.has(c.id + '|K4')) { const rd = RC.readerC4(TX[0], c.order, c.delta, cl, c.p, c.s, c.A); const res = RC.lireC4(rd, BUD, seedOf(2703, no, 0)); buf += ligne(c, 'K4', 0, res, '') + '\n' + c.id + '\tK4\tfin\n'; }
    if (buf) { fs.appendFileSync(f, buf); cnt++; } }
  fs.writeFileSync(path.join(__dirname, 'avancement_p2c4_' + w + '.txt'), 'fil ' + w + ' : ' + cnt + ' cellules en ' + Math.round((Date.now() - t0) / 1000) + ' s ' + new Date().toLocaleTimeString('fr-FR') + '\n');
} else if (mode === 'verdict') {
  const cells = readList(); const rows = {};
  for (const fn of fs.readdirSync(RES).filter((x) => /^p2c4_out_\d+\.tsv$/.test(x))) for (const l of fs.readFileSync(path.join(RES, fn), 'utf8').split(/\r?\n/).slice(1)) { const q = l.split('\t'); if (q.length < 8 || q[2] === 'fin') continue; (rows[q[0]] = rows[q[0]] || []).push(q); }
  let out = 'id\torder\tdelta\tp\tL\ts\tA\tv\tmelanges_coherents\tn_eq\tfenetres\tresolu_K4\tnote_K4\tT_min\tF_max\tn_fausses\tpouvoir(T-F)\tverdict\talerte_lecture\tclair_K4\n'; const cnt = {};
  for (const c of cells) { const rr = rows[c.id] || []; const k4 = rr.find((q) => q[1] === 'K4'), T = rr.filter((q) => q[1] === 'temoin'), F = rr.filter((q) => q[1] === 'fausse' && q[3] === '1');
    if (!k4 || T.length < 3) { out += c.id + '\t(incomplet)\n'; cnt.incomplet = (cnt.incomplet || 0) + 1; continue; }
    const S = +k4[6], nwin = +k4[5], tmin = Math.min(...T.map((q) => +q[6])), fmax = F.length ? Math.max(...F.map((q) => +q[6])) : -99; let verdict, al = 0;
    if (k4[3] !== '1') verdict = 'INDECIDABLE(K4 non resolu par le recuit)'; else if (nwin === 0) verdict = 'INDECIDABLE(0 fenetre)'; else if (F.length < 3) verdict = 'INDECIDABLE(fausses<3)';
    else if (tmin - fmax >= 0.3) verdict = S >= tmin ? 'LISIBLE' : 'ILLISIBLE'; else verdict = 'INDECIDABLE' + (S > fmax + 0.3 ? '(K4 au-dessus des fausses)' : '');
    if (k4[3] === '1' && nwin >= 30 && S > -5.2 && S > fmax + 0.3) al = 1; const key = verdict.replace(/\(.*/, ''); cnt[key] = (cnt[key] || 0) + 1; if (al) cnt.alerte_lecture = (cnt.alerte_lecture || 0) + 1;
    out += [c.id, c.order, c.delta, c.p, c.L, c.s, c.A, c.v, c.ns, k4[4], nwin, k4[3], S.toFixed(3), tmin.toFixed(3), fmax.toFixed(3), F.length, (tmin - fmax).toFixed(2), verdict, al, k4[7]].join('\t') + '\n'; }
  fs.writeFileSync(path.join(RES, 'p2c4_verdict.tsv'), out); const sm = 'p2c4_resume ' + new Date().toLocaleString('fr-FR') + '\n' + JSON.stringify(cnt) + '\n'; fs.writeFileSync(path.join(RES, 'p2c4_resume.txt'), sm); console.log(sm);
}
