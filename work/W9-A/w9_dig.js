// W9-A : modeles a cle de chiffres 0-9 non periodique : M4 {V,N}, M7 {G,N}, M12 {AP,N} (les deux ordres).
// Ce que fait ce programme : test exact par fenetre. M4/M7 : r_k = C' - S*P' - d*floor(t/p) ; dans chaque classe de la periode
//   les residus doivent tenir dans un arc de 10 residus consecutifs (la cle periodique a est inconnue, le signe de N est absorbe).
//   M12 AP puis N : n_j = e1 (C_j - s1 (s0 P_j + e0 P_{j-L})) doit etre dans [0,9] aux couples (j-L, j) connus.
//   M12 N puis AP : x1_j = s1 (C_j - e1 x1_{j-L}) a amorce libre par chaine (26 valeurs), n_j = e0 (x1_j - s0 P_j) dans [0,9].
//   Classes : base, retrait (une lettre connue fausse, on la retire), delta (indice de cle du bloc 2 decale, M4 et M7 seulement).
// Usage : node w9_dig.js <M4|M7|M12> <prefixe> [ct <de> <a> | wit <fichiers>]   Sorties : _hits.tsv, _cnt.tsv, _info.txt (comme w9_lin.js)
// lfp = log10(1/FP) : arc de 10 par classe : FP = 26 (10^m - 9^m)/26^m ; residu dans [0,9] : (10/26) par equation ;
//   chaine a amorce libre : FP = 1-(1-(10/26)^m)^26 (approximation prudente).  Date : 16/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./common.js');
const [MODEL, PRE, MODE, A, B] = process.argv.slice(2);
const AL = ['std', 'KA'], FN = ['Vig', 'Beau', 'Var'], AUTO3 = [[1, 1], [-1, 1], [1, -1]];
const KPOS = C.PAIRS.map(q => q.pos), KPL = C.PAIRS.map(q => q.p.charCodeAt(0) - 65);
const md = C.md;
let cts;
if (MODE === 'wit') cts = A.split(',').map(f => ({ name: path.basename(f, '.txt'), c: Array.from(fs.readFileSync(f, 'utf8').trim(), ch => ch.charCodeAt(0) - 65) }));
else cts = C.loadCts(20).slice(MODE === 'ct' ? +A : 0, MODE === 'ct' ? +B + 1 : 21);
const NC = cts.length;
const Pk = AL.map(a => KPL.map(l => C.AIDX[a][l]));
const Cx = AL.map(a => cts.map(ct => Int32Array.from(ct.c, x => C.AIDX[a][x])));
const ARC = []; for (let c = 0; c < 26; c++) { let m = 0; for (let i = 0; i < 10; i++) m |= 1 << ((c + i) % 26); ARC.push(m); }
const fitsArc = (mask) => { for (let c = 0; c < 26; c++) if ((mask & ~ARC[c]) === 0) return true; return false; };
const lfpArc = (n) => n <= 1 ? 0 : -Math.log10(Math.min(1, 26 * (Math.pow(10, n) - Math.pow(9, n)) / Math.pow(26, n)));
const LG26_10 = Math.log10(2.6);
const lfpChain = (m) => m <= 0 ? 0 : -Math.log10(1 - Math.pow(1 - Math.pow(10 / 26, m), 26));
const kt = (k, d) => (KPOS[k] >= 63 ? KPOS[k] + d : KPOS[k]);

// ---- systeme "arc par classe" : r[k] residus (24), cl[k] classes ; skip = rang retire (-1 aucun) ; renvoie lfp ou -1 si incoherent
function arcSys(r, cl, nc, skip) {
  const mask = new Int32Array(nc), cn = new Int32Array(nc);
  for (let k = 0; k < 24; k++) if (k !== skip) { mask[cl[k]] |= 1 << r[k]; cn[cl[k]]++; }
  let lfp = 0;
  for (let c = 0; c < nc; c++) { if (cn[c] > 1) { if (!fitsArc(mask[c])) return -1; lfp += lfpArc(cn[c]); } else if (cn[c] === 1) { /* toujours coherent */ } }
  return lfp;
}
// classe d'un systeme : renvoie {cls, lfp, ks} ; testable si lfp >= 4. Nombre de lfp "meilleur possible" pour la structure : lfpPossible
function classifyArc(rOf, clOf, nc, deltas) {
  // rOf(delta) -> residus ; clOf(delta) -> classes
  const out = { best: null, cohNon: false, lfpMax: 0 };
  for (const d of deltas) {
    const r = rOf(d), cl = clOf(d);
    const l0 = arcSys(r, cl, nc, -1);
    if (d === 0) {
      // lfp que ce systeme aurait s'il etait coherent (ne depend que des classes)
      const cn = new Int32Array(nc); for (let k = 0; k < 24; k++) cn[cl[k]]++; let lp = 0; for (let c = 0; c < nc; c++) lp += lfpArc(cn[c]); out.lfpMax = Math.max(out.lfpMax, lp);
      if (l0 >= 0) { if (l0 >= 3.999) { out.best = { cls: 'base', lfp: l0, ks: [] }; return out; } out.cohNon = true; }
      const ks = []; let any = false;
      for (let k = 0; k < 24; k++) { const l = arcSys(r, cl, nc, k); if (l >= 0) { any = true; if (l >= 3.999) ks.push(k); } }
      if (ks.length) { out.best = { cls: 'retrait', lfp: 4, ks }; }
      else if (any) out.cohNon = true;
    } else {
      const cn = new Int32Array(nc); for (let k = 0; k < 24; k++) cn[cl[k]]++; let lp = 0; for (let c = 0; c < nc; c++) lp += lfpArc(cn[c]); out.lfpMax = Math.max(out.lfpMax, lp);
      if (l0 >= 0) { if (l0 >= 3.999) { if (!out.best) out.best = { cls: 'delta', lfp: l0, ks: [], delta: d }; } else out.cohNon = true; }
    }
  }
  return out;
}

const cnt = cts.map(() => ({ base: 0, retrait: 0, delta: 0, samp: 0, sampCoh: 0 }));
const hits = fs.createWriteStream(PRE + '_hits.tsv', { flags: 'a' });
const st = { n: 0, test: 0, hist: new Array(12).fill(0) };
const hc = cts.map(() => 0);
const t0 = Date.now();
function record(i, sid, a, res) {
  cnt[i][res.cls]++; hc[i]++;
  if (i === 0 || MODE === 'wit' || hc[i] <= 300) hits.write([cts[i].name, MODEL, sid, AL[a >> 1] + '/' + AL[a & 1], res.cls + (res.cls === 'retrait' ? ':' + res.ks.join(',') : res.cls === 'delta' ? ':' + res.delta : ''), res.lfp.toFixed(1), '', '', ''].join('\t') + '\n');
}
if (MODEL === 'M4' || MODEL === 'M7') {
  // M4 : V(q) + N ; M7 : G(p, d) + N (d = 1..25)
  const list = [];
  if (MODEL === 'M4') for (let q = 1; q <= 24; q++) for (const S of [1, -1]) list.push({ id: `V${q}+N S${S > 0 ? '+' : '-'}`, q, d: 0, S });
  else for (let p = 1; p <= 24; p++) for (let d = 1; d <= 25; d++) for (const S of [1, -1]) list.push({ id: `G${p}+N d${d} S${S > 0 ? '+' : '-'}`, q: p, d, S });
  for (const sp of list) {
    st.n++;
    let lfpMaxStruct = 0, structDone = false;
    for (let a = 0; a < 4; a++) for (let i = 0; i < NC; i++) {
      const aP = a >> 1, aC = a & 1, cx = Cx[aC][i];
      const rOf = (d) => { const r = new Int32Array(24); for (let k = 0; k < 24; k++) r[k] = md(cx[KPOS[k]] - sp.S * Pk[aP][k] - sp.d * Math.floor(kt(k, d) / sp.q)); return r; };
      const clOf = (d) => { const c = new Int32Array(24); for (let k = 0; k < 24; k++) c[k] = kt(k, d) % sp.q; return c; };
      const o = classifyArc(rOf, clOf, sp.q, [0, -1, 1]);
      lfpMaxStruct = Math.max(lfpMaxStruct, o.lfpMax);
      if (o.best) record(i, sp.id, a, o.best); else if (o.cohNon) { cnt[i].samp++; cnt[i].sampCoh++; } else cnt[i].samp++;
    }
    st.hist[Math.min(11, Math.floor(lfpMaxStruct))]++; if (lfpMaxStruct >= 3.999) st.test++;
  }
} else if (MODEL === 'M12') {
  const list = [];
  for (let L = 1; L <= 96; L++) for (let f = 0; f < 3; f++) for (let g = 0; g < 3; g++) {
    list.push({ id: `AP${L}>N ${FN[f]},${FN[g]}`, ord: 0, L, f: AUTO3[f], g: AUTO3[g] });
    list.push({ id: `N>AP${L} ${FN[g]},${FN[f]}`, ord: 1, L, f: AUTO3[f], g: AUTO3[g] });  // ord 1 : f = forme de AP (2e etage), g = forme de N (1er)
  }
  for (const sp of list) {
    st.n++;
    let lmax = 0;
    for (let a = 0; a < 4; a++) for (let i = 0; i < NC; i++) {
      const aP = a >> 1, aC = a & 1, cx = Cx[aC][i], P = Pk[aP];
      const knownIdx = new Int32Array(97).fill(-1); for (let k = 0; k < 24; k++) knownIdx[KPOS[k]] = k;
      // evalue le systeme en retirant eventuellement skip (rang) ; renvoie lfp si coherent, -1 sinon
      let evalSys;
      if (sp.ord === 0) {
        // AP (forme f) puis N (forme g) : x1 = s0 P_j + e0 P_{j-L} ; n = e1 (C_j - s1 x1) dans [0,9]
        const [s0, e0] = sp.f, [s1, e1] = sp.g;
        evalSys = (skip) => { let n = 0; for (let k = 0; k < 24; k++) { const j = KPOS[k]; if (j < sp.L) continue; const k2 = knownIdx[j - sp.L]; if (k2 < 0 || k === skip || k2 === skip) continue;
          n++; const x1 = s0 * P[k] + e0 * P[k2]; const nn = md(e1 * (cx[j] - s1 * x1)); if (nn > 9) return -1; } return n * LG26_10; };
        const total = (() => { let n = 0; for (let k = 0; k < 24; k++) { const j = KPOS[k]; if (j >= sp.L && knownIdx[j - sp.L] >= 0) n++; } return n * LG26_10; })();
        if (total > lmax) lmax = total;
      } else {
        // N (forme g) puis AP (forme f) : x1 = s0 P + e0 n ; C = s1 x1 + e1 x1_{j-L}
        const [s0, e0] = sp.g, [s1, e1] = sp.f;
        evalSys = (skip) => {
          let lfp = 0;
          for (let r = 0; r < sp.L && r < 97; r++) {
            const mem = []; for (let j = r; j < 97; j += sp.L) { const k = knownIdx[j]; if (k >= 0 && k !== skip) mem.push(j); }
            if (!mem.length) continue;
            let okc = false;
            for (let u = 0; u < 26 && !okc; u++) {
              let x = u, good = true; // x1 a la position r
              for (let j = r, q = 0; j < 97; j += sp.L, q++) {
                if (q > 0) x = md(s1 * (cx[j] - e1 * x)); else x = u;
                const k = knownIdx[j]; if (k >= 0 && k !== skip) { const nn = md(e0 * (x - s0 * P[k])); if (nn > 9) { good = false; break; } }
              }
              if (good) okc = true;
            }
            if (!okc) return -1; lfp += lfpChain(mem.length);
          }
          return lfp;
        };
        let lt = 0; for (let r = 0; r < sp.L && r < 97; r++) { let m = 0; for (let j = r; j < 97; j += sp.L) if (knownIdx[j] >= 0) m++; lt += lfpChain(m); } if (lt > lmax) lmax = lt;
      }
      const l0 = evalSys(-1); let res = null, coh = false;
      if (l0 >= 0) { coh = true; if (l0 >= 3.999) res = { cls: 'base', lfp: l0, ks: [] }; }
      else { const ks = []; let lk = 0; for (let k = 0; k < 24; k++) { const l = evalSys(k); if (l >= 0) { coh = true; if (l >= 3.999) { ks.push(k); lk = Math.max(lk, l); } } } if (ks.length) res = { cls: 'retrait', lfp: lk, ks }; }
      if (res) record(i, sp.id, a, res); else { cnt[i].samp++; if (coh) cnt[i].sampCoh++; }
    }
    st.hist[Math.min(11, Math.floor(lmax))]++; if (lmax >= 3.999) st.test++;
  }
} else throw new Error(MODEL);
hits.end();
const out = fs.createWriteStream(PRE + '_cnt.tsv', { flags: 'a' });
cts.forEach((ct, i) => out.write([ct.name, MODEL, 0, cnt[i].base, cnt[i].retrait, cnt[i].delta, cnt[i].samp, cnt[i].sampCoh, 0, (-99).toFixed(3), ''].join('\t') + '\n'));
out.end();
fs.appendFileSync(PRE + '_info.txt', [MODEL, 'fragment 0/1', 'structures_total ' + st.n, 'structures_du_fragment ' + st.n, 'testables_base ' + st.test, 'testables_base_ou_delta ' + st.test,
  'echantillon_non_testables tous (samp = structures x alphabets non testables ou non coherentes)', 'histogramme_lfp_max(0..11+) ' + st.hist.join(','), 'chiffres ' + NC, 'alphabets 4', 'duree_s ' + ((Date.now() - t0) / 1000).toFixed(0)].join(' | ') + '\n');
fs.appendFileSync(process.env.AVANCE || (PRE + '_avance.txt'), 'fini ' + MODEL + '\n');

