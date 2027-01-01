// W9-A : solveur des modeles lineaires du lot A1 (M1 {V,G}, M2 {V,W}, M3 {V,GRID}, M5 {G,G}, M6 {G,W}, M8 {G,AP}, M9 {AP,AP},
//   M10 {AP,W}, M11 {AP,GRID}, M13 {AC,W}, M14 {AC,GRID}). M4, M7, M12 (cles de chiffres) : w9_dig.js.
// Ce que fait ce programme : pour chaque structure (etages, formes, parametres) il construit le systeme symbolique (sym.js),
//   mesure son pouvoir de test (lfp), puis, si lfp >= 4 (ou si la structure est tiree dans l'echantillon des non testables),
//   classe chaque chiffre pour les 4 couples d'alphabets (clair, chiffre) : base / retrait d'une lettre connue / decalage du bloc 2.
// Usage : node w9_lin.js <M1|M2|...> <fragment k> <nb fragments> <prefixe sortie> [ct <de> <a> | wit <fichier1,fichier2,...>]
//   (par defaut : ct 0 20 = K4 + 20 melanges).  Un fragment = les structures dont le numero = k modulo nb fragments.
// Sorties : <prefixe>_hits.tsv (une ligne par coincidence testable), <prefixe>_cnt.tsv (comptes par chiffre), <prefixe>_info.txt
//   (nombre de structures), <prefixe>_avance.txt (une ligne par unite faite, pour le compteur).  Date : 16/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const S = require('./sym.js'); const C = S.C;
const [MODEL, SH, NSH, PRE, MODE, A, B] = process.argv.slice(2);
const sh = +SH, nsh = +NSH;
const AL = ['std', 'KA'];
const FREE2 = [[1, 1], [-1, 1]], AUTO3 = [[1, 1], [-1, 1], [1, -1]], VIG = [1, 1];
const FN = ['Vig', 'Beau', 'Var'];
const fname = (f) => f[0] === 1 && f[1] === 1 ? 'Vig' : f[0] === -1 ? 'Beau' : 'Var';

// ---------- enumeration des structures
function* wspecs() { for (let one = 0; one < 2; one++) for (let s = 0; s <= 21; s++) for (let L = 1; L <= 12; L++) yield { t: 'W', L, one, s }; }
function* gspecs() { for (let w = 2; w <= 48; w++) for (let o = 0; o < w; o++) yield { t: 'GRID', w, o }; }
const wid = (x) => `W(L${x.L},${x.one ? 'mot1' : 'mots2'},s${x.s})`, gid = (x) => `GRID(w${x.w},o${x.o})`;
function* structs(M) {
  switch (M) {
    case 'M1': for (let q = 1; q <= 24; q++) for (let p = 1; p <= 24; p++) for (let f = 0; f < 2; f++)
      yield { id: `V${q}+G${p} ${fname(FREE2[f])}`, stages: [{ t: 'V', q }, { t: 'G', p }], forms: [FREE2[f], VIG], usesT: true }; break;
    case 'M2': for (let q = 1; q <= 24; q++) for (const w of wspecs()) for (let f = 0; f < 2; f++)
      yield { id: `V${q}+${wid(w)} ${fname(FREE2[f])}`, stages: [{ t: 'V', q }, w], forms: [FREE2[f], VIG], usesT: true }; break;
    case 'M3': for (let q = 1; q <= 24; q++) for (const g of gspecs()) for (let f = 0; f < 2; f++)
      yield { id: `V${q}+${gid(g)} ${fname(FREE2[f])}`, stages: [{ t: 'V', q }, g], forms: [FREE2[f], VIG], usesT: true }; break;
    case 'M5': for (let p1 = 1; p1 <= 24; p1++) for (let p2 = p1; p2 <= 24; p2++) for (let f = 0; f < 2; f++)
      yield { id: `G${p1}+G${p2} ${fname(FREE2[f])}`, stages: [{ t: 'G', p: p1 }, { t: 'G', p: p2 }], forms: [FREE2[f], VIG], usesT: true }; break;
    case 'M6': for (let p = 1; p <= 24; p++) for (const w of wspecs()) for (let f = 0; f < 2; f++)
      yield { id: `G${p}+${wid(w)} ${fname(FREE2[f])}`, stages: [{ t: 'G', p }, w], forms: [FREE2[f], VIG], usesT: true }; break;
    case 'M8': for (let p = 1; p <= 24; p++) for (let L = 1; L <= 96; L++) for (let f = 0; f < 2; f++) for (let g = 0; g < 3; g++) {
      yield { id: `G${p}>AP${L} ${fname(FREE2[f])},${FN[g]}`, stages: [{ t: 'G', p }, { t: 'AP', L }], forms: [FREE2[f], AUTO3[g]], usesT: true };
      yield { id: `AP${L}>G${p} ${FN[g]},${fname(FREE2[f])}`, stages: [{ t: 'AP', L }, { t: 'G', p }], forms: [AUTO3[g], FREE2[f]], usesT: true }; } break;
    case 'M9': for (let L1 = 1; L1 <= 96; L1++) for (let L2 = L1; L2 <= 96; L2++) for (let f = 0; f < 3; f++) for (let g = (L1 === L2 ? f : 0); g < 3; g++)
      yield { id: `AP${L1}>AP${L2} ${FN[f]},${FN[g]}`, stages: [{ t: 'AP', L: L1 }, { t: 'AP', L: L2 }], forms: [AUTO3[f], AUTO3[g]], usesT: false }; break;
    case 'M10': case 'M13': { const K = M === 'M10' ? 'AP' : 'AC';
      for (let L = 1; L <= 96; L++) for (const w of wspecs()) for (let f = 0; f < 2; f++) for (let g = 0; g < 3; g++) {
        yield { id: `${K}${L}>${wid(w)} ${FN[g]},${fname(FREE2[f])}`, stages: [{ t: K, L }, w], forms: [AUTO3[g], FREE2[f]], usesT: false };
        yield { id: `${wid(w)}>${K}${L} ${fname(FREE2[f])},${FN[g]}`, stages: [w, { t: K, L }], forms: [FREE2[f], AUTO3[g]], usesT: false }; } break; }
    case 'M11': case 'M14': { const K = M === 'M11' ? 'AP' : 'AC';
      for (let L = 1; L <= 96; L++) for (const gr of gspecs()) for (let f = 0; f < 2; f++) for (let g = 0; g < 3; g++) {
        yield { id: `${K}${L}>${gid(gr)} ${FN[g]},${fname(FREE2[f])}`, stages: [{ t: K, L }, gr], forms: [AUTO3[g], FREE2[f]], usesT: true };
        yield { id: `${gid(gr)}>${K}${L} ${fname(FREE2[f])},${FN[g]}`, stages: [gr, { t: K, L }], forms: [FREE2[f], AUTO3[g]], usesT: true }; } break; }
    default: throw new Error('modele ' + MODEL);
  }
}
let NTOT = 0; for (const _ of structs(MODEL)) NTOT++;
// ---------- chiffres
let cts;
if (MODE === 'wit') cts = A.split(',').map(f => ({ name: path.basename(f, '.txt'), c: Array.from(fs.readFileSync(f, 'utf8').trim(), ch => ch.charCodeAt(0) - 65) }));
else cts = C.loadCts(20).slice(MODE === 'ct' ? +A : 0, MODE === 'ct' ? +B + 1 : 21);
const NC = cts.length;
// indices : Pk[aP][k], Cx[aC][i] = indices du chiffre i dans l'alphabet aC
const Pk = AL.map(a => S.KPL.map(l => C.AIDX[a][l]));
const Cx = AL.map(a => cts.map(ct => Int32Array.from(ct.c, x => C.AIDX[a][x])));
// ---------- compteurs
const cnt = cts.map(() => ({ base: 0, retrait: 0, delta: 0, samp: 0, sampCoh: 0, best: -99, bestK: '', nfixed: 0 }));
const st = { n: 0, test0: 0, testAny: 0, lfpHist: new Array(12).fill(0) };
const SAMP = Math.max(1, Math.ceil(NTOT / 15000));
const hits = fs.createWriteStream(PRE + '_hits.tsv', { flags: 'a' });
const hitCount = cts.map(() => 0);
const CH = Math.ceil(NTOT / 60); let lastChunk = -1, written = 0; const avFile = process.env.AVANCE || (PRE + '_avance.txt');
const t0 = Date.now();
let idx = -1;
for (const sp of structs(MODEL)) {
  idx++;
  const chunk = Math.floor(idx / CH);
  if (chunk !== lastChunk) { if (lastChunk >= 0) { fs.appendFileSync(avFile, 'chunk ' + lastChunk + ' fragment ' + sh + '\n'); written++; } lastChunk = chunk; }
  if (idx % nsh !== sh) continue;
  st.n++;
  const NSs = [{ NS: S.leftNull(S.build(sp, 0, 74).x0), delta: 0 }];
  if (sp.usesT) for (const d of [-1, 1]) NSs.push({ NS: S.leftNull(S.build(sp, d, 74).x0), delta: d });
  const l0 = NSs[0].NS.lfp0, lmax = Math.max(...NSs.map(x => x.NS.lfp0));
  st.lfpHist[Math.min(11, Math.floor(lmax))]++;
  const test0 = l0 >= 3.999, testAny = lmax >= 3.999;
  if (test0) st.test0++; if (testAny) st.testAny++;
  const sample = !testAny && (idx % SAMP === 0 || SAMP === 1);
  if (!testAny && !sample) continue;
  for (let a = 0; a < 4; a++) {
    const aP = a >> 1, aC = a & 1;
    for (let i = 0; i < NC; i++) {
      let res = null; // {cls: 'base'|'retrait'|'delta', ks, lfp, delta, remove}
      let anyCoh = false;
      for (const { NS, delta } of NSs) {
        const b = S.rhs(NS, Pk[aP], Cx[aC][i]); const r = S.classify(NS, b);
        if (r.cls === 0) continue;
        if (delta === 0) {
          if (r.cls === 1) { anyCoh = true; if (r.lfp >= 3.999) { res = { cls: 'base', lfp: r.lfp, delta: 0, remove: -1, ks: [] }; break; } }
          else { anyCoh = true; const ks = []; for (let k = 0; k < 24; k++) if (r.cand >> k & 1 && NS.lfpK[k] >= 3.999) ks.push(k); if (ks.length) { res = { cls: 'retrait', lfp: Math.max(...ks.map(k => NS.lfpK[k])), delta: 0, remove: ks[0], ks }; } }
        } else if (r.cls === 1) { anyCoh = true; if (!res && r.lfp >= 3.999) res = { cls: 'delta', lfp: r.lfp, delta, remove: -1, ks: [] }; }
      }
      if (testAny) {
        if (!res) continue;
        cnt[i][res.cls]++; hitCount[i]++;
        // clair fixe ?
        let sc = '', fx = '', plainS = '';
        const f = S.solveFull(sp, res.delta, Pk[aP], Cx[aC][i], res.remove);
        if (!f.bad) {
          fx = f.nfix;
          if (f.fixed) { const pl = f.plain.map(v => C.ALET[AL[aP]][v]); const q = C.quad(pl); sc = q.toFixed(3); plainS = C.toStr(pl); cnt[i].nfixed++; if (q > cnt[i].best) { cnt[i].best = q; cnt[i].bestK = sp.id + ' ' + AL[aP] + '/' + AL[aC] + ' ' + res.cls; } }
        }
        if (i === 0 || MODE === 'wit' || hitCount[i] <= 300)
          hits.write([cts[i].name, MODEL, sp.id, AL[aP] + '/' + AL[aC], res.cls + (res.cls === 'retrait' ? ':' + res.ks.join(',') : res.cls === 'delta' ? ':' + res.delta : ''), res.lfp.toFixed(1), fx, sc, plainS].join('\t') + '\n');
      } else { cnt[i].samp++; if (anyCoh) cnt[i].sampCoh++; }
    }
  }
}
if (lastChunk >= 0) { fs.appendFileSync(avFile, 'chunk ' + lastChunk + ' fragment ' + sh + '\n'); written++; }
while (written < 60) { fs.appendFileSync(avFile, 'pad fragment ' + sh + '\n'); written++; }
hits.end();
const out = fs.createWriteStream(PRE + '_cnt.tsv', { flags: 'a' });
cts.forEach((ct, i) => out.write([ct.name, MODEL, sh, cnt[i].base, cnt[i].retrait, cnt[i].delta, cnt[i].samp, cnt[i].sampCoh, cnt[i].nfixed, cnt[i].best.toFixed(3), cnt[i].bestK].join('\t') + '\n'));
out.end();
fs.appendFileSync(PRE + '_info.txt', [MODEL, 'fragment ' + sh + '/' + nsh, 'structures_total ' + NTOT, 'structures_du_fragment ' + st.n, 'testables_base ' + st.test0, 'testables_base_ou_delta ' + st.testAny,
  'echantillon_non_testables 1/' + SAMP, 'histogramme_lfp_max(0..11+) ' + st.lfpHist.join(','), 'chiffres ' + NC, 'alphabets 4', 'duree_s ' + ((Date.now() - t0) / 1000).toFixed(0)].join(' | ') + '\n');

