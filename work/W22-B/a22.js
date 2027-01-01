// W22-B a22.js : lots A1 (deux cles periodiques libres + autocle par le CHIFFRE) et A2 (deux cles libres + autocle par le CLAIR) de E57,
//   etendus au modele D1 (lettre perdue ou ajoutee dans la gravure ; jeux 25 = delta -1, 26 = delta +1 de jeux.tsv/jeux.json ; delta 0 = lots d'origine).
//   Modele : d_x = k1[x mod p1] + k2[x mod p2] + s_x, x = indice VRAI (rang de cle = cr[j].idx de lib15), A1 : s_x = sigma*A(c[x-L]) lu sur le VRAI chiffre (depend de g), A2 : s_x = sigma*A(P[x-L]) (deux lettres connues).
//   Configurations de g : A1, par L, les vecteurs distincts des 24 indices graves lus (cf. w22.cs) ; A2 : aucune (la position g n'intervient pas). Verifications = cycles du graphe biparti (lib15.prep).
//   Reutilise lib22.js (= lib21.js) et lib15.js sans modification. delta = 0 doit redonner work/W17-A/res/k4_A1_*.tsv et k4_A2_*.tsv.
// Usage : node a22.js run <A1|A2> <jeu> <prefixe> [minRecord=6] [fichier_textes]   (textes : id<TAB>texte de 97 lettres ; defaut work/W13-K/textes_nul.txt : K4 puis M01..M20)
//         node a22.js tableau <A1|A2> <jeu> <prefixe>                            (SANS texte : configurations, systemes par nombre de verifications, attendu hasard)
// Sorties : <prefixe>_comptes.tsv (lot, jeu, texte, verifs, coherents : texte = rang dans le fichier de textes), <prefixe>_systemes.tsv (systemes testes par texte), <prefixe>_lectures.tsv (coherents a >= minRecord : lecture directe),
//           <prefixe>_tableau.txt (mode tableau), avancement_<nom>.txt.
'use strict';
const fs = require('fs'), path = require('path');
const X = require('./lib22.js');
const L15 = X.L, J = X.J, COUPLES = X.COUPLES, IA = X.IA, ALPHS = X.ALPHS, SG = X.SG, mod26 = X.mod26;
const L13 = require('../W13-S/lib.js');

function srcIdx(delta, g, z) {
  if (z < 0) return -1;
  if (delta === 0) return z;
  if (delta === 1) { if (z < g) return z; if (z === g) return -1; return z - 1; }
  return z < g ? z : z + 1;
}
function gvalsOf(delta) { const a = []; if (delta === 0) return [0]; for (let g = 34; g <= (delta === 1 ? 63 : 62); g++) a.push(g); return a; }
const key = a => a.join(',');

// pour un jeu : cr (cribs), par L : classes AC {srcs: [[24 indices]], gs: [[g...]]}, et pour A2 la liste js de L
function setupSet(set) {
  const cr = X.cribs(set), n = cr.length, gv = gvalsOf(set.delta);
  const idxOf = cr.map(e => e.idx), pkT = new Map(); cr.forEach(e => pkT.set(e.idx, e.p));
  const ac = [null], ap = [null];
  for (let Lg = 1; Lg <= 96; Lg++) {
    const m = new Map(), srcs = [], gs = [];
    for (const g of gv) {
      const src = idxOf.map(x => srcIdx(set.delta, g, x - Lg)), k = key(src);
      if (!m.has(k)) { m.set(k, srcs.length); srcs.push(src); gs.push([]); }
      gs[m.get(k)].push(g);
    }
    ac.push({ srcs, gs });
    const js = []; cr.forEach((e, j) => { const z = e.idx - Lg; if (z >= 0 && pkT.has(z)) js.push(j); });
    ap.push({ js });
  }
  return { cr, n, gv, ac, ap, pkT };
}
function gdesc(gl) { if (!gl.length) return '-'; const o = []; let i = 0; while (i < gl.length) { let j = i; while (j + 1 < gl.length && gl[j + 1] === gl[j] + 1) j++; o.push(gl[i] === gl[j] ? '' + gl[i] : gl[i] + '-' + gl[j]); i = j + 1; } return o.join(','); }

// ---- balayage. rend {tally[t][v], nSys, ncfg}
function scan(lot, set, texts, minRecord, cb) {
  const st = setupSet(set), cr = st.cr, T = texts.length;
  const tally = texts.map(() => new Float64Array(26)); let nSys = 0, ncfg = 0;
  for (const [p1, p2] of COUPLES) {
    for (let Lg = 1; Lg <= 96; Lg++) {
      const cfgs = lot === 'A1' ? st.ac[Lg].srcs.map((src, c) => ({ c, js: src.map((s, j) => s >= 0 ? j : -1).filter(j => j >= 0), src })) : [{ c: 0, js: st.ap[Lg].js, src: null }];
      for (const cf of cfgs) {
        const js = cf.js, sub = js.map(j => cr[j]);
        const P = X.getPrep(set.id, cr, js, p1, p2);
        if (P.checks === 0) continue;
        ncfg++;
        for (let t = 0; t < T; t++) {
          const ct = texts[t];
          for (let f = 0; f < 4; f++) {
            const a = f >> 1, ia = IA[a];
            const Dfull = L15.Dvec(ct, cr, f), D = js.length === cr.length ? Dfull : Int32Array.from(js.map(j => Dfull[j]));
            const nn = sub.length, S = new Int32Array(nn), b = new Int32Array(nn);
            if (lot === 'A1') for (let k = 0; k < nn; k++) S[k] = ia[ct.charCodeAt(cf.src[js[k]])];
            else for (let k = 0; k < nn; k++) S[k] = ia[st.pkT.get(sub[k].idx - Lg).charCodeAt(0)];
            for (const sg of [1, -1]) {
              for (let k = 0; k < nn; k++) b[k] = D[k] - sg * S[k];
              nSys++;
              if (X.coh(P, b)) { tally[t][P.checks]++; if (P.checks >= minRecord && cb) cb(t, { lot, p1, p2, Lg, c: cf.c, gs: lot === 'A1' ? st.ac[Lg].gs[cf.c] : [], f, sg, checks: P.checks, P, js }); }
            }
          }
        }
      }
    }
  }
  return { tally, nSys, ncfg, st };
}

// ---- lecture directe sur les indices vrais (34..bstart-1 non lus si delta != 0)
function readA(rec, set, st, ct) {
  const cr = st.cr, P = rec.P, f = rec.f, a = f >> 1, ia = IA[a], A = ALPHS[a], sgf = SG[f], delta = set.delta, N = 97 + delta, bstart = delta === 0 ? 0 : (delta === 1 ? 64 : 62);
  const Ct = new Int32Array(100).fill(-1), Pc = new Int32Array(100).fill(-1);
  const g0 = rec.gs.length ? rec.gs[0] : (delta === 0 ? 0 : 34);
  for (let z = 0; z < 100; z++) { const s = srcIdx(delta, g0, z); if (s >= 0 && s < 97) Ct[z] = ia[ct.charCodeAt(s)]; }
  cr.forEach(e => { Pc[e.idx] = ia[e.p.charCodeAt(0)]; });
  const sAt = x => { if (x < rec.Lg) return null; if (rec.lot === 'A1') return Ct[x - rec.Lg] >= 0 ? rec.sg * Ct[x - rec.Lg] : null; return Pc[x - rec.Lg] >= 0 ? rec.sg * Pc[x - rec.Lg] : null; };
  const Dfull = L15.Dvec(ct, cr, f), sub = rec.js.map(j => cr[j]), n = sub.length, b = new Int32Array(n);
  for (let k = 0; k < n; k++) { const s = sAt(sub[k].idx); b[k] = mod26(Dfull[rec.js[k]] - (s === null ? 0 : s)); }
  const nn = P.p1 + P.p2, val = new Int32Array(nn);
  for (let v = 0; v < nn; v++) if (P.coef[v]) { let s = 0; for (let k = 0; k < n; k++) s += P.coef[v][k] * b[k]; val[v] = mod26(s); }
  const out = new Int32Array(100).fill(-1); cr.forEach(e => { out[e.idx] = ia[e.p.charCodeAt(0)]; });
  const known = new Set(cr.map(e => e.idx));
  for (let z = 0; z < N; z++) {
    if (delta !== 0 && z >= 34 && z < bstart) continue; if (Ct[z] < 0) continue;
    const na = z % P.p1, nb = P.p1 + (z % P.p2);
    if (!P.coef[na] || !P.coef[nb] || P.comp[na] !== P.comp[nb]) continue;
    const s = sAt(z); if (s === null) continue;
    const dd = mod26(val[na] + val[nb] + s), pi = sgf === -1 ? mod26(Ct[z] - dd) : mod26(dd - Ct[z]);
    if (!known.has(z)) { out[z] = pi; Pc[z] = pi; }
  }
  let str = '', fixes = 0; for (let z = 0; z < N; z++) { if (out[z] < 0) str += '?'; else { str += A[out[z]]; fixes++; } }
  let n4 = 0, s4 = 0, ns = 0, ss = 0;
  for (let i = 0; i + 4 <= N; i++) {
    const g4 = str.substr(i, 4); if (g4.indexOf('?') >= 0) continue; let kn = 0; for (let k = 0; k < 4; k++) if (known.has(i + k)) kn++;
    if (kn === 4) continue; const q = L13.qscore(g4); n4++; s4 += q; if (kn === 0) { ns++; ss += q; }
  }
  return { plain: str, fixes, n: n4, mean: n4 >= 30 ? s4 / n4 : null, nStrict: ns, meanStrict: ns >= 30 ? ss / ns : null };
}

function tableau(lot, set, pre) {
  const st = setupSet(set), N = new Float64Array(30); let ncfg = 0, cellsAt1 = 0, maxc = 0;
  for (const [p1, p2] of COUPLES) for (let Lg = 1; Lg <= 96; Lg++) {
    const cfgs = lot === 'A1' ? st.ac[Lg].srcs.map(src => src.map((s, j) => s >= 0 ? j : -1).filter(j => j >= 0)) : [st.ap[Lg].js];
    for (const js of cfgs) { const P = X.getPrep(set.id, st.cr, js, p1, p2); if (P.checks === 0) continue; ncfg++; N[P.checks] += 8; }
  }
  if (lot === 'A1') for (let Lg = 1; Lg <= 96; Lg++) maxc = Math.max(maxc, st.ac[Lg].srcs.length);
  let tot = 0, t6 = 0, e6 = 0; for (let v = 1; v <= 24; v++) { tot += N[v]; if (v >= 6) { t6 += N[v]; e6 += N[v] * Math.pow(26, -v); } }
  const line = 'jeu ' + set.id + ' (delta ' + set.delta + ')\tlot ' + lot + '\tcellules (couple, L, configuration) a >= 1 verification ' + ncfg + '\tmax configs par L ' + maxc + '\tsystemes(v>=1) ' + tot + '\tsystemes(v>=6) ' + t6 + '\tattendu hasard par texte (v>=6) ' + e6.toExponential(3) + '\thistogramme v:nb ' + Array.from(N).map((x, v) => x ? v + ':' + x : '').filter(Boolean).join(' ');
  fs.writeFileSync(pre + '_tableau.txt', line + '\n'); console.log(line);
}

if (require.main === module) {
  const [mode, lot, jeu, PRE, MR, TF] = process.argv.slice(2);
  const set = J.sets[+jeu]; if (!set) throw new Error('jeu inconnu');
  if (mode === 'tableau') { tableau(lot, set, PRE); }
  else {
    const minRecord = MR ? +MR : 6;
    const tf = TF || path.join(__dirname, '..', 'W13-K', 'textes_nul.txt');
    const all = X.loadTextes(tf), texts = all.map(x => x.t);
    fs.writeFileSync(PRE + '_comptes.tsv', 'lot\tjeu\ttexte\tverifs\tcoherents\n'); fs.writeFileSync(PRE + '_systemes.tsv', 'lot\tjeu\ttexte\tsystemes_testes\n');
    fs.writeFileSync(PRE + '_lectures.tsv', 'lot\tjeu\ttexte\tp1\tp2\tL\tg\tflux\tsigma\tverifs\tfixees\tfen_n\tfen_moy\tfen_strict_n\tfen_strict_moy\tclair\n');
    const hits = [];
    const res = scan(lot, set, texts, minRecord, (t, rec) => hits.push([t, rec]));
    let c = '', s = '', l = '';
    texts.forEach((_, t) => { for (let k = 1; k <= 25; k++) if (res.tally[t][k]) c += [lot, set.id, t, k, res.tally[t][k]].join('\t') + '\n'; s += [lot, set.id, t, res.nSys / texts.length].join('\t') + '\n'; });
    for (const [t, rec] of hits) {
      const rd = readA(rec, set, res.st, texts[t]);
      l += [lot, set.id, t, rec.p1, rec.p2, 'L' + rec.Lg, gdesc(rec.gs), rec.f, rec.sg, rec.checks, rd.fixes, rd.n, rd.mean === null ? '' : rd.mean.toFixed(3), rd.nStrict, rd.meanStrict === null ? '' : rd.meanStrict.toFixed(3), rd.plain, all[t].id].join('\t') + '\n';
    }
    fs.appendFileSync(PRE + '_comptes.tsv', c); fs.appendFileSync(PRE + '_systemes.tsv', s); fs.appendFileSync(PRE + '_lectures.tsv', l);
    fs.writeFileSync(path.join(path.dirname(PRE), 'avancement_' + path.basename(PRE) + '.txt'), '1 1 ' + lot + ' jeu ' + jeu + ' cfg ' + res.ncfg + '\n');
    console.log('FINI ' + lot + ' jeu ' + jeu + ' ' + PRE + ' cellules ' + res.ncfg + ' systemes/texte ' + res.nSys / texts.length);
  }
}
module.exports = { scan, readA, setupSet, srcIdx, gvalsOf };
