// W9-C : solveur du lot A2, modeles {etage libre, flux externe connu a un parametre pres}.
// Modeles : B1 {G,GR}  B2 {G,RK}  B3 {AP,GR}  B4 {AP,RK}  B6 {GR,W}  B7 {GR,GRID}  B8 {RK,W}  B9 {RK,GRID}   (B5 {GR,GR} : w9c_gg.js)
// Ce que fait ce programme : pour chaque structure de l'etage libre (parametres, signes), le systeme des 24 equations
//   est LINEAIRE : clair_k = (partie inconnue) + (partie chiffre) + (partie flux). Le moteur symbolique (sym.js) donne l'espace nul
//   a gauche Y du systeme (independant du chiffre et du flux). La coherence d'un (chiffre, flux) se lit sur f_a = Y_a . b, avec
//   f_a = alpha_a(chiffre, alphabets) - beta_a(flux) : beta est precalcule UNE fois par structure et par flux, alpha une fois par chiffre.
//   Test exact sur Z2 x Z13, tolerance d'une lettre connue fausse (cand), decalage +-1 de l'indice de cle du bloc 2 (flux decale).
//   Les flux : GR (221 082 flux distincts), RK (17 430 fenetres) ; alphabets (clair, chiffre[, cle RK]) dans {std, KRYPTOS}.
// Usage : node w9c_lin.js <B1|B2|B3|B4|B6|B7|B8|B9> <fragment k> <nb fragments> <prefixe sortie> [ct <de> <a> | wit <f1,f2,...> | count]
//   (par defaut ct 0 20 = K4 + 20 melanges).  Un fragment = les structures dont le rang = k modulo nb fragments.
// Sorties : <prefixe>_hits.tsv (une ligne par coincidence testable), _cnt.tsv (comptes par chiffre), _info.txt, <AVANCE ou prefixe>_avance.txt
//   (une ligne par structure faite).  Date : 16/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const S = require('./sym.js'); const C = S.C; const X = require('./ext.js');
const [MODEL, SH, NSH, PRE, MODE, A, B] = process.argv.slice(2);
const sh = +SH, nsh = +NSH;
const AL = ['std', 'KA'];
const AUTO3 = [[1, 1], [-1, 1], [1, -1]], FN = ['Vig', 'Beau', 'Var'];
const SE = [[1, 1], [-1, 1], [1, -1], [-1, -1]];            // forme (s,e) de l'etage externe place en second : C = s*x + s*kLibre + e*flux
const seid = (v) => 'S' + (SE[v][0] > 0 ? '+' : '-') + 'E' + (SE[v][1] > 0 ? '+' : '-');
const KIND = { B1: 'GR', B2: 'RK', B3: 'GR', B4: 'RK', B6: 'GR', B7: 'GR', B8: 'RK', B9: 'RK' }[MODEL];
const FREE = { B1: 'G', B2: 'G', B3: 'AP', B4: 'AP', B6: 'W', B7: 'GRID', B8: 'W', B9: 'GRID' }[MODEL];
const XLAB = { B1: '{G,GR}', B2: '{G,RK}', B3: '{AP,GR}', B4: '{AP,RK}', B6: '{GR,W}', B7: '{GR,GRID}', B8: '{RK,W}', B9: '{RK,GRID}' }[MODEL];

// ---------- enumeration des structures (etage libre + etage externe 'EXT')
function* wspecs() { for (let one = 0; one < 2; one++) for (let s = 0; s <= 21; s++) for (let L = 1; L <= 12; L++) yield { t: 'W', L, one, s }; }
function* gspecs() { for (let w = 2; w <= 48; w++) for (let o = 0; o < w; o++) yield { t: 'GRID', w, o }; }
const wid = (x) => `W(L${x.L},${x.one ? 'mot1' : 'mots2'},s${x.s})`, gid = (x) => `GRID(w${x.w},o${x.o})`;
function* structs() {
  const EXT = () => ({ t: 'EXT' });
  if (FREE === 'G') { for (let p = 1; p <= 24; p++) for (let v = 0; v < 4; v++) yield { id: `G${p}+${KIND} ${seid(v)}`, stages: [{ t: 'G', p }, EXT()], forms: [[1, 1], SE[v]], usesT: true }; }
  else if (FREE === 'W') { for (const w of wspecs()) for (let v = 0; v < 4; v++) yield { id: `${wid(w)}+${KIND} ${seid(v)}`, stages: [Object.assign({}, w), EXT()], forms: [[1, 1], SE[v]], usesT: false }; }
  else if (FREE === 'GRID') { for (const g of gspecs()) for (let v = 0; v < 4; v++) yield { id: `${gid(g)}+${KIND} ${seid(v)}`, stages: [Object.assign({}, g), EXT()], forms: [[1, 1], SE[v]], usesT: true }; }
  else if (FREE === 'AP') {
    for (let L = 1; L <= 96; L++) for (let f = 0; f < 3; f++) for (let g = 0; g < 3; g++) {
      yield { id: `AP${L}>${KIND} ${FN[f]},${FN[g]}`, stages: [{ t: 'AP', L }, EXT()], forms: [AUTO3[f], AUTO3[g]], usesT: false };
      yield { id: `${KIND}>AP${L} ${FN[g]},${FN[f]}`, stages: [EXT(), { t: 'AP', L }], forms: [AUTO3[g], AUTO3[f]], usesT: false };
    }
  }
}
// ---------- signature canonique d'un espace nul (RREF sur Z2 / Z13) pour fusionner les structures qui donnent le meme systeme
function rref(Y, m, p) {
  const R = []; for (let a = 0; a < m; a++) R.push(Array.from(Y.subarray(a * 24, a * 24 + 24)));
  let row = 0;
  for (let c = 0; c < 24 && row < m; c++) {
    let s = -1; for (let i = row; i < m; i++) if (R[i][c]) { s = i; break; } if (s < 0) continue;
    const t = R[s]; R[s] = R[row]; R[row] = t;
    const inv = p === 2 ? 1 : [0, 1, 7, 9, 10, 8, 11, 2, 5, 3, 4, 6, 12][R[row][c]];
    for (let k = 0; k < 24; k++) R[row][k] = (R[row][k] * inv) % p;
    for (let i = 0; i < m; i++) if (i !== row && R[i][c]) { const f = R[i][c]; for (let k = 0; k < 24; k++) R[i][k] = (((R[i][k] - f * R[row][k]) % p) + p) % p; }
    row++;
  }
  return R.slice(0, row).map(r => r.join(',')).join('/');
}
const rowsKey = (NS) => NS.rows.map(e => e.ci.join(',') + ':' + e.cc.join(',')).join(';');
const sigNS = (NS) => rref(NS.Y2, NS.m2, 2) + '|' + rref(NS.Y13, NS.m13, 13) + '|' + rowsKey(NS);
// ---------- coefficients (cipher / flux) des lignes de l'espace nul, et masques de prefixe nul
const INV13 = [0, 1, 7, 9, 10, 8, 11, 2, 5, 3, 4, 6, 12];
function prep(NS) {
  for (const p of [2, 13]) {
    const m = NS['m' + p], Y = NS['Y' + p];
    const Vc = new Int32Array(m * 97), Vs = new Int32Array(m * 97);
    for (let a = 0; a < m; a++) for (let k = 0; k < 24; k++) {
      const y = Y[a * 24 + k]; if (!y) continue; const e = NS.rows[k];
      for (let i = 0; i < e.ci.length; i++) { const id = e.ci[i], c = e.cc[i] % p; if (id < 128) Vc[a * 97 + id] = (Vc[a * 97 + id] + y * c) % p; else Vs[a * 97 + id - 128] = (Vs[a * 97 + id - 128] + y * c) % p; }
    }
    const suppS = [], suppC = [];
    for (let a = 0; a < m; a++) { const s = [], c = []; for (let j = 0; j < 97; j++) { if (Vs[a * 97 + j]) s.push(j); if (Vc[a * 97 + j]) c.push(j); } suppS.push(Int32Array.from(s)); suppC.push(Int32Array.from(c)); }
    const zp = new Int32Array(m + 1); let z = (1 << 24) - 1;
    for (let a = 0; a < m; a++) { zp[a] = z; for (let k = 0; k < 24; k++) if (Y[a * 24 + k]) z &= ~(1 << k); }
    NS['Vc' + p] = Vc; NS['Vs' + p] = Vs; NS['sS' + p] = suppS; NS['sC' + p] = suppC; NS['zp' + p] = zp;
  }
  return NS;
}
// ---------- construction de la liste des structures uniques
const KPOS = S.KPOS;
const t0 = Date.now();
const all = []; let nParam = 0;
{
  const bySig = new Map();
  for (const sp of structs()) {
    nParam++;
    const NSs = [S.leftNull(S.build(sp, 0, 74).x0)];
    if (sp.usesT) for (const d of [-1, 1]) NSs.push(S.leftNull(S.build(sp, d, 74).x0)); else NSs.push(NSs[0], NSs[0]);
    const sig = NSs[0] === NSs[1] ? sigNS(NSs[0]) : NSs.map(sigNS).join('##');
    const f = bySig.get(sig);
    if (f) { f.ids.push(sp.id); continue; }
    const lm = Math.max(...NSs.map(n => n.lfp0));
    const o = { ids: [sp.id], spec: sp, NS: NSs, testable: lm >= 3.999, lmax: lm };
    bySig.set(sig, o); all.push(o);
  }
}
const testable = all.filter(o => o.testable), untest = all.filter(o => !o.testable);
const hist = new Array(12).fill(0); for (const o of all) hist[Math.min(11, Math.floor(o.lmax))]++;
if (MODE === 'count') {
  const f = PRE + '_count.txt';
  fs.writeFileSync(f, [MODEL, XLAB, 'parametres ' + nParam, 'systemes_uniques ' + all.length, 'testables(lfp>=4 base ou delta) ' + testable.length, 'non_testables ' + untest.length,
    'parametres_testables ' + testable.reduce((a, o) => a + o.ids.length, 0), 'histogramme_lfp_max(0..11+) ' + hist.join(','), 'duree_s ' + ((Date.now() - t0) / 1000).toFixed(0)].join(' | ') + '\n');
  console.log(fs.readFileSync(f, 'utf8')); process.exit(0);
}
for (const o of all) for (const ns of new Set(o.NS)) prep(ns);
// ---------- flux
const ST = KIND === 'GR' ? X.loadGR() : X.loadRK();
const N = ST.n;
const AK = KIND === 'RK' ? [0, 1] : [0];                       // alphabet de la cle RK (GR : un seul jeu de flux)
const arrOf = (ak) => KIND === 'GR' ? ST.arr : ST.arr[AL[ak]];
// flux decale : SVd[ak][di] = valeurs de cle a l'indice t(j) = j (j<63) ou j + delta, di : 0 -> 0, 1 -> -1, 2 -> +1
const DELT = [0, -1, 1];
const SVd = AK.map(ak => DELT.map(d => { const a = arrOf(ak), out = new Uint8Array(N * 100); for (let s = 0; s < N; s++) for (let j = 0; j < 100; j++) { const jj = j >= 63 ? Math.min(99, j + d) : j; out[s * 100 + j] = a[s * 100 + jj]; } return out; }));
// ---------- chiffres
let cts;
if (MODE === 'wit') cts = A.split(',').map(f => ({ name: path.basename(f, '.txt'), c: Array.from(fs.readFileSync(f, 'utf8').trim(), ch => ch.charCodeAt(0) - 65) }));
else cts = C.loadCts(20).slice(MODE === 'ct' ? +A : 0, MODE === 'ct' ? +B + 1 : 21);
const NC = cts.length;
const Pk = AL.map(a => Int32Array.from(S.KPL.map(l => C.AIDX[a][l])));
const Cx = AL.map(a => cts.map(ct => Int32Array.from(ct.c, x => C.AIDX[a][x])));
const ALPHS = []; for (let aP = 0; aP < 2; aP++) for (let aC = 0; aC < 2; aC++) for (const ak of AK) ALPHS.push({ aP, aC, ak, name: AL[aP] + '/' + AL[aC] + (KIND === 'RK' ? '/' + AL[ak] : '') });
// ---------- compteurs, sorties
const THR2 = 4 + Math.log10(N * ALPHS.length);              // seuil corrige du nombre de flux et d'alphabets essayes
const cnt = cts.map(() => ({ strong: 0, base: 0, retrait: 0, delta: 0, samp: 0, sampCoh: 0, nfixed: 0, best: -99, bestK: '', solved: 0, hitLines: 0, ltests: 0 }));
const hits = fs.createWriteStream(PRE + '_hits.tsv', { flags: 'a' });
const avFile = process.env.AVANCE || (PRE + '_avance.txt');
const CAPSOLVE = MODE === 'wit' ? 400 : 300;                    // solveFull au plus CAPSOLVE fois par chiffre (K4 : 3000)
const LAM = new Int32Array(24); let GCAND = 0;
// classification d'un flux s : renvoie 0 incoherent, 1 base, 2 retrait possible (GCAND = masque des rangs) ; a13/a2 = alpha, b13/b2 = beta (m x n)
function cls(NS, a13, a2, b13, b2, s, n) {
  const m13 = NS.m13, Y13 = NS.Y13, zp13 = NS.zp13; let cand = (1 << 24) - 1, a0 = -1;
  for (let a = 0; a < m13; a++) {
    let f = a13[a] - b13[a * n + s]; if (f < 0) f += 13;
    if (a0 < 0) {
      if (f === 0) continue;
      a0 = a; cand = 0; const zp = zp13[a], o = a * 24;
      for (let k = 0; k < 24; k++) { const y = Y13[o + k]; if (y && (zp >> k & 1)) { cand |= 1 << k; LAM[k] = (f * INV13[y]) % 13; } }
      if (!cand) return 0;
    } else {
      const o = a * 24; let c = cand;
      while (c) { const lb = c & -c, k = 31 - Math.clz32(lb); c ^= lb; if ((f - LAM[k] * Y13[o + k]) % 13 !== 0) cand &= ~lb; }
      if (!cand) return 0;
    }
  }
  const coh13 = a0 < 0, c13 = cand;
  const m2 = NS.m2, Y2 = NS.Y2, zp2 = NS.zp2; cand = (1 << 24) - 1; a0 = -1;
  for (let a = 0; a < m2; a++) {
    const f = (a2[a] - b2[a * n + s]) & 1;
    if (a0 < 0) {
      if (!f) continue;
      a0 = a; cand = 0; const zp = zp2[a], o = a * 24;
      for (let k = 0; k < 24; k++) if (Y2[o + k] && (zp >> k & 1)) cand |= 1 << k;
      if (!cand) return 0;
    } else {
      const o = a * 24; let c = cand;
      while (c) { const lb = c & -c, k = 31 - Math.clz32(lb); c ^= lb; if (((f - Y2[o + k]) & 1) !== 0) cand &= ~lb; }
      if (!cand) return 0;
    }
  }
  const coh2 = a0 < 0;
  if (coh13 && coh2) return 1;
  const cd = (coh13 ? (1 << 24) - 1 : c13) & (coh2 ? (1 << 24) - 1 : cand);
  if (!cd) return 0; GCAND = cd; return 2;
}
function baseCoh(NS, a13, a2, b13, b2, s, n) {
  for (let a = 0; a < NS.m13; a++) if (((a13[a] - b13[a * n + s]) % 13) !== 0) return false;
  for (let a = 0; a < NS.m2; a++) if (((a2[a] - b2[a * n + s]) & 1) !== 0) return false;
  return true;
}
// beta : (m x n) pour les flux de la liste sl (Int32Array d'indices) ; ak, di
function betaOf(NS, ak, di, sl) {
  const n = sl.length, SV = SVd[AK.indexOf(ak)][di], out = {};
  for (const p of [2, 13]) {
    const m = NS['m' + p], Vs = NS['Vs' + p], sS = NS['sS' + p], B = new Uint8Array(Math.max(1, m * n));
    for (let a = 0; a < m; a++) {
      const sup = sS[a], nn = sup.length; if (!nn) continue; const co = new Int32Array(nn); for (let i = 0; i < nn; i++) co[i] = Vs[a * 97 + sup[i]];
      for (let q = 0; q < n; q++) { const base = sl[q] * 100; let v = 0; for (let i = 0; i < nn; i++) v += co[i] * SV[base + sup[i]]; B[a * n + q] = v % p; }
    }
    out[p] = B;
  }
  return out;
}
// alpha pour un chiffre : valeur mod p de sum_k Y[a,k] Pk[k] - sum_j Vc[a,j] Cx[j]
function alphaOf(NS, P, Cj) {
  const out = {};
  for (const p of [2, 13]) {
    const m = NS['m' + p], Y = NS['Y' + p], Vc = NS['Vc' + p], sC = NS['sC' + p], r = new Int32Array(Math.max(1, m));
    for (let a = 0; a < m; a++) { let v = 0; for (let k = 0; k < 24; k++) v += Y[a * 24 + k] * P[k]; const sc = sC[a]; for (let i = 0; i < sc.length; i++) v -= Vc[a * 97 + sc[i]] * Cj[sc[i]]; v %= p; if (v < 0) v += p; r[a] = v; }
    out[p] = r;
  }
  return out;
}
const pendHits = cts.map(() => []);
function runStruct(o, sl, testableMode) {
  // sl : liste de flux (indices) ; testableMode : enregistre les coincidences ; sinon compte les coherences (echantillon)
  const n = sl.length;
  for (const ak of AK) {
    const bet = [0, 1, 2].map(di => (di === 0 || o.spec.usesT || true) ? betaOf(o.NS[di], ak, di, sl) : null);
    for (let ci = 0; ci < NC; ci++) for (const al of ALPHS) {
      if (al.ak !== ak) continue;
      const alp = [0, 1, 2].map(di => alphaOf(o.NS[di], Pk[al.aP], Cx[al.aC][ci]));
      const NS0 = o.NS[0], b0 = bet[0];
      for (let q = 0; q < n; q++) {
        let res = null, coh = false;
        const r0 = cls(NS0, alp[0][13], alp[0][2], b0[13], b0[2], q, n);
        if (r0 === 1) { coh = true; if (NS0.lfp0 >= 3.999) res = { cl: 'base', lfp: NS0.lfp0 }; }
        else if (r0 === 2) {
          coh = true; let lk = 0; const ks = [];
          for (let k = 0; k < 24; k++) if (GCAND >> k & 1 && NS0.lfpK[k] >= 3.999) { ks.push(k); if (NS0.lfpK[k] > lk) lk = NS0.lfpK[k]; }
          if (ks.length) res = { cl: 'retrait', lfp: lk, ks };
        }
        if (!res) for (let di = 1; di < 3; di++) {
          const NSd = o.NS[di];
          if (baseCoh(NSd, alp[di][13], alp[di][2], bet[di][13], bet[di][2], q, n)) { coh = true; if (NSd.lfp0 >= 3.999) { res = { cl: 'delta', lfp: NSd.lfp0, d: DELT[di], di }; break; } }
        }
        if (!testableMode) { cnt[ci].samp++; if (coh) cnt[ci].sampCoh++; continue; }
        if (!res) continue;
        cnt[ci][res.cl]++; if (res.lfp >= THR2) cnt[ci].strong++;
        pendHits[ci].push({ o, ak, al, s: sl[q], res });
      }
    }
  }
}
function flush(ci) {
  const list = pendHits[ci]; pendHits[ci] = [];
  const isK4 = cts[ci].name === 'K4' && MODE !== 'wit';
  for (const h of list) {
    const { o, al, s, res } = h; const c = cnt[ci];
    let fx = '', sc = '', plainS = '';
    const doSolve = c.solved < (isK4 ? 3000 : CAPSOLVE);
    if (doSolve) {
      c.solved++;
      const di = res.cl === 'delta' ? res.di : 0, delta = DELT[di], rem = res.cl === 'retrait' ? res.ks[0] : -1;
      const Sv = SVd[AK.indexOf(al.ak)][di].subarray(h.s * 100, h.s * 100 + 100);
      const nl = Math.min(o.ids.length, isK4 || MODE === 'wit' ? 40 : 1);
      for (let q = 0; q < nl; q++) {
        const spec = q === 0 ? o.spec : null; if (!spec) break;   // le representant seul (les structures fusionnees ont le meme systeme sur les lettres connues)
        const f = S.solveFull(spec, delta, Pk[al.aP], Cx[al.aC][ci], rem, Sv);
        if (!f.bad) {
          fx = f.nfix;
          if (f.fixed) { const pl = f.plain.map(v => C.ALET[AL[al.aP]][v]); const qd = C.quad(pl); sc = qd.toFixed(3); plainS = C.toStr(pl); c.nfixed++;
            if (qd > c.best) { c.best = qd; c.bestK = o.ids[0] + ' ' + al.name + ' ' + ST.id(h.s) + ' ' + res.cl; }
            if (cts[ci].name === 'K4' && qd > -5.2 && res.cl !== 'delta') fs.appendFileSync(path.join(path.dirname(PRE), 'ALERTE.txt'), [MODEL, o.ids[0], al.name, ST.id(h.s), res.cl, sc, plainS].join('\t') + '\n');
          }
        }
      }
    }
    if (isK4 || MODE === 'wit' || c.hitLines < 300) {
      c.hitLines++;
      hits.write([cts[ci].name, MODEL, (MODE === 'wit' ? o.ids.join('|') : o.ids[0] + (o.ids.length > 1 ? ' (+' + (o.ids.length - 1) + ')' : '')), al.name, ST.id(h.s), res.cl + (res.cl === 'retrait' ? ':' + res.ks.join(',') : res.cl === 'delta' ? ':' + res.d : ''), res.lfp.toFixed(1), fx, sc, plainS].join('\t') + '\n');
    }
  }
}
// ---------- boucle principale
const myT = testable.filter((_, i) => i % nsh === sh), myU = untest.filter((_, i) => i % nsh === sh);
const allSl = Int32Array.from({ length: N }, (_, i) => i);
const STR = Math.max(1, Math.floor(N / 300)); const sampSl = Int32Array.from(Array.from({ length: N }, (_, i) => i).filter(i => i % STR === 0));
const t1 = Date.now();
for (const o of myT) { runStruct(o, allSl, true); for (let ci = 0; ci < NC; ci++) flush(ci); fs.appendFileSync(avFile, 'structure ' + o.ids[0] + '\n'); }
for (const o of myU) { runStruct(o, sampSl, false); fs.appendFileSync(avFile, 'structure ' + o.ids[0] + ' (non testable, echantillon)\n'); }
hits.end();
const out = fs.createWriteStream(PRE + '_cnt.tsv', { flags: 'a' });
cts.forEach((ct, i) => out.write([ct.name, MODEL, sh, cnt[i].base, cnt[i].retrait, cnt[i].delta, cnt[i].samp, cnt[i].sampCoh, cnt[i].nfixed, cnt[i].best.toFixed(3), cnt[i].bestK, cnt[i].strong].join('\t') + '\n'));
out.end();
const nAl = ALPHS.length;
fs.appendFileSync(PRE + '_info.txt', [MODEL + ' ' + XLAB, 'fragment ' + sh + '/' + nsh, 'parametres ' + nParam, 'systemes_uniques ' + all.length, 'testables ' + testable.length, 'du_fragment ' + myT.length + '+' + myU.length,
  'flux ' + N + ' (avant fusion ' + ST.total + ')', 'combinaisons_alphabets ' + nAl, 'chiffres ' + NC, 'essais_testables_fragment ' + myT.length * N * nAl * NC * 3, 'echantillon_flux 1/' + STR,
  'seuil_corrige ' + THR2.toFixed(2) + ' structures_au_dessus ' + testable.filter(o => o.lmax >= THR2).length, 'histogramme_lfp_max(0..11+) ' + hist.join(','), 'duree_s ' + ((Date.now() - t1) / 1000).toFixed(0)].join(' | ') + '\n');
