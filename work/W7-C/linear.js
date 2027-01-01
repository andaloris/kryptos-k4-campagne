// W7-C : tests lineaires exacts sur Z26 (T2 {V ou G, AC}, T4 {V, AP}, T6 {M, GRID}) sur les 27 jeux.
// But :
//  T2a V(beta) puis AC(alpha) : le chiffre etant connu partout, l'entree de l'autocle se lit exactement ; residu de cle
//      periodique (d = 0) ou progressif (d = 1..25 enumere), p = 1..26. Formes : AC Vig/Beau/Var x V Vig(=Var)/Beau.
//  T2b AC puis V, meme tableau : k(t_i) - b k(t_{i-L}) = C_i - b C_{i-L} - h P_i (b, h = +-1 : les 9 formes s'y ramenent),
//      k(t) = c[t mod p] + d floor(t/p), d libre ; systeme lineaire exact.
//  T4  AP et V, meme tableau, deux ordres : chaines de decalage L eliminees exactement (z_i = s z_{i-L} + ...), puis
//      systeme lineaire en c[0..p-1], p = 1..16 (s, h = +-1 : les 9 formes s'y ramenent).
//  T6  M puis GRID (sigma(P) + a[col] + b[ligne] = C) ou GRID puis M (P + a + b = sigma^-1(C)), w = 2..48, o = 0..w-1 ;
//      systeme lineaire + injectivite du masque.
// Lettre retiree (jeux 1-24) : clair ET chiffre de cette position deviennent inconnus (contamination des autocles).
// Usage : node linear.js T2|T4|T6 <ct de> <ct a> <prefixe> [fichier temoin]
// Sorties : <prefixe>_hits.tsv, <prefixe>_cnt.tsv, <prefixe>_avance.txt (une ligne par chiffre), <prefixe>_essais.txt.
// Date : 14/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./common.js'), E = require('./enc.js');
const [TEST, A0, A1, PRE, WIT] = process.argv.slice(2);
let cts = C.loadCts(20).slice(+A0, +A1 + 1);
if (WIT) cts = [{ name: path.basename(WIT), c: Array.from(fs.readFileSync(WIT, 'utf8').trim(), ch => ch.charCodeAt(0) - 65) }];
const md = C.md, AIDX = C.AIDX, ALET = C.ALET, AL = ['std', 'KA'];
const FI = { Vig: (y, k) => y - k, Beau: (y, k) => k - y, Var: (y, k) => y + k };
const out = fs.createWriteStream(PRE + '_hits.tsv', { flags: 'a' });
let trials = 0;

const LG26 = Math.log10(26);
// log10(1/taux de faux positifs) d'un systeme lineaire coherent : (n - rang) par corps
function lfpLin(S) { const n = S.rows.length; return (n - S.e2.piv.length) * Math.log10(2) + (n - S.e13.piv.length) * Math.log10(13); }
function scoreFrom(pl, from) { const s = pl.slice(from); return s.length >= 20 ? C.quad(s) : NaN; }

// ---------------- T2
function runT2(ct, set, rec) {
  const pm = C.plainMap(set), rp = set.remove >= 0 ? C.PAIRS[set.remove].pos : -1, dl = set.delta;
  const ks = C.knowns(set);
  const cc = ct.c;
  // (a) V(beta) -> AC(alpha)
  for (const al of AL) for (const be of AL) for (const fA of ['Vig', 'Beau', 'Var']) for (const fV of ['Vig', 'Beau']) {
    const A = AIDX[al], Lt = ALET[al], B = AIDX[be];
    for (let L = 1; L <= 96; L++) {
      const T = [], R = [];
      for (const q of ks) { const j = q.pos; if (j - L < 0 || j - L === rp) continue;
        const x = Lt[md(FI[fA](A[cc[j]], A[cc[j - L]]))]; T.push(q.t); R.push(fV === 'Vig' ? md(B[x] - B[q.p]) : md(B[x] + B[q.p])); }
      for (let p = 1; p <= 26; p++) {
        trials++;
        for (let d = 0; d < 26; d++) {
          const slot = new Int32Array(p).fill(-1); let ok = true;
          for (let i = 0; i < T.length; i++) { const v = md(R[i] - d * Math.floor(T[i] / p)), r = T[i] % p; if (slot[r] < 0) slot[r] = v; else if (slot[r] !== v) { ok = false; break; } }
          if (!ok) continue;
          let score = NaN, plain = '';
          if (slot.every(v => v >= 0)) {
            const st = [{ type: 'V', alpha: be, form: fV, key: Array.from(slot), d }, { type: 'AC', alpha: al, form: fA, L, primer: new Array(L).fill(0) }];
            const pl = E.decrypt(st, cc, dl); score = scoreFrom(pl, L); plain = C.toStr(pl);
          }
          const cov = new Set(T.map(t => t % p)).size, lfp = Math.max(0, T.length - cov - (d ? 1 : 0)) * LG26;
          rec(['V>AC', al, be, fA, fV, L, p, d === 0 ? 'per' : 'prog d=' + d], 'eq=' + T.length, lfp, score, plain);
          break; // premier d coherent seulement (d = 0 : periodique)
        }
      }
    }
  }
  // (b) AC(alpha) -> V(alpha)
  for (const al of AL) for (const b of [1, -1]) for (const h of [1, -1]) {
    const A = AIDX[al];
    for (let L = 1; L <= 96; L++) {
      const eqs = [];
      for (const q of ks) { const j = q.pos; if (j - L < 0 || j - L === rp) continue;
        eqs.push({ t1: q.t, t2: C.keyIndex(j - L, dl), rhs: md(A[cc[j]] - b * A[cc[j - L]] - h * A[q.p]) }); }
      for (let p = 1; p <= 26; p++) {
        trials++;
        const S = new C.Lin(p + 1);
        for (const e of eqs) { const co = new Array(p + 1).fill(0); co[e.t1 % p] += 1; co[e.t2 % p] -= b; co[p] = Math.floor(e.t1 / p) - b * Math.floor(e.t2 / p); S.add(co, e.rhs); }
        if (!S.solve()) continue;
        const sols = S.solutions(676); let best = NaN, plain = '', d0 = false;
        if (sols) for (const x of sols) {
          if (x[p] === 0) d0 = true;
          const st = [{ type: 'AC', alpha: al, form: b === 1 ? 'Vig' : 'Var', L, primer: new Array(L).fill(0) }, { type: 'V', alpha: al, form: h === 1 ? 'Vig' : 'Beau', key: Array.from(x.slice(0, p)), d: x[p] }];
          const pl = E.decrypt(st, cc, dl); const sc = scoreFrom(pl, L); if (!(sc <= best)) { best = sc; plain = C.toStr(pl); }
        }
        const fd = S.freeDims();
        rec(['AC>V', al, al, 'b=' + b, 'h=' + h, L, p], (sols ? (d0 ? 'per possible' : 'prog') : 'libre') + ' sol=' + Math.pow(2, fd.f2) * Math.pow(13, fd.f13) + ' eq=' + eqs.length, lfpLin(S), best, plain);
      }
    }
  }
}

// ---------------- T4
function runT4(ct, set, rec) {
  const pm = C.plainMap(set), rp = set.remove >= 0 ? C.PAIRS[set.remove].pos : -1, dl = set.delta, cc = ct.c;
  for (const ord of ['AP>V', 'V>AP']) for (const al of AL) for (const s of [1, -1]) for (const h of [1, -1]) {
    const A = AIDX[al];
    for (let L = 1; L <= 96; L++) for (let p = 1; p <= 16; p++) {
      trials++;
      const S = new C.Lin(p); let neq = 0;
      for (let r0 = 0; r0 < L; r0++) {
        let act = false, co = null, cst = 0;
        for (let j = r0; j < 97; j += L) {
          if (j === rp) { act = false; continue; }
          const t = C.keyIndex(j, dl);
          if (act) { // pas : z_j = s z_{j-L} + h C_j (- k(t_j) pour AP>V)
            for (let i = 0; i < p; i++) co[i] = s * co[i]; cst = s * cst + h * A[cc[j]];
            if (ord === 'AP>V') co[t % p] -= 1;
          }
          if (pm[j] >= 0) {
            // valeur connue : AP>V z_j = P_j ; V>AP z_j = P_j + k(t_j)
            if (act) { const e = co.slice(); if (ord === 'V>AP') e[t % p] -= 1; S.add(e, A[pm[j]] - cst); neq++; }
            co = new Array(p).fill(0); cst = A[pm[j]]; if (ord === 'V>AP') co[t % p] += 1; act = true;
          }
        }
      }
      if (neq === 0) continue;
      if (!S.solve()) continue;
      const fd = S.freeDims(), nsol = Math.pow(2, fd.f2) * Math.pow(13, fd.f13);
      let best = NaN, plain = '';
      const sols = S.solutions(52);
      if (sols) for (const x of sols) { const r = decT4(ord, al, s, h, L, Array.from(x), cc, dl, pm, rp); if (r && !(r.sc <= best)) { best = r.sc; plain = r.pl; } }
      rec([ord, al, 's=' + s, 'h=' + h, L, p], 'sol=' + nsol + ' eq=' + neq, lfpLin(S), best, plain);
    }
  }
}
// dechiffrement T4 avec enc.js : amorce de l'autocle choisie classe par classe pour coller aux lettres connues
function decT4(ord, al, s, h, L, kk, cc, dl, pm, rp) {
  if (L > 13) return null; // au-dela, des classes de chaine n'ont aucune lettre connue : clair non fixe
  const fAP = s === -1 ? 'Vig' : 'Var', fV = h === 1 ? 'Vig' : 'Beau', key = kk.map(v => md(h * v));
  const primer = new Array(L).fill(0);
  const mk = () => { const ap = { type: 'AP', alpha: al, form: fAP, L, primer }, v = { type: 'V', alpha: al, form: fV, key }; return ord === 'AP>V' ? [ap, v] : [v, ap]; };
  for (let r = 0; r < L; r++) {
    // amorce de la classe r : la valeur qui donne le plus de lettres connues justes sur la chaine (une lettre chiffree
    // fausse se propage dans le dechiffrement d'une autocle par le clair : on n'exige pas l'accord total)
    let found = -1, bestN = -1;
    for (let v = 0; v < 26; v++) { primer[r] = v; const pl = E.decrypt(mk(), cc, dl); let n = 0, tot = 0;
      for (let j = r; j < 97; j += L) if (pm[j] >= 0 && j !== rp) { tot++; if (pl[j] === pm[j]) n++; }
      if (n > bestN) { bestN = n; found = v; } }
    primer[r] = found;
  }
  const pl = E.decrypt(mk(), cc, dl); return { sc: C.quad(pl), pl: C.toStr(pl) };
}

// ---------------- T6
function runT6(ct, set, rec) {
  const ks = C.knowns(set), cc = ct.c;
  for (const ord of ['M>GRID', 'GRID>M']) for (const al of AL) {
    const A = AIDX[al];
    const mk = []; const mi = {}; for (const q of ks) { const L = ord === 'M>GRID' ? q.p : cc[q.pos]; if (!(L in mi)) { mi[L] = mk.length; mk.push(L); } }
    for (let w = 2; w <= 48; w++) for (let o = 0; o < w; o++) {
      trials++;
      const ci = {}, ri = {}; let nv = mk.length;
      for (const q of ks) { const c = (q.t + o) % w, r = Math.floor((q.t + o) / w); if (!(('c' + c) in ci)) ci['c' + c] = nv++; if (!(('r' + r) in ri)) ri['r' + r] = nv++; }
      const S = new C.Lin(nv);
      for (const q of ks) {
        const a = ci['c' + (q.t + o) % w], b = ri['r' + Math.floor((q.t + o) / w)];
        if (ord === 'M>GRID') S.addSparse([[mi[q.p], 1], [a, 1], [b, 1]], A[cc[q.pos]]);
        else S.addSparse([[mi[cc[q.pos]], 1], [a, -1], [b, -1]], A[q.p]);
      }
      if (!S.solve()) continue;
      if (S.anyForcedEqual([...Array(mk.length).keys()])) continue;
      const fd = S.freeDims();
      rec([ord, al, w, o], 'libres2=' + fd.f2 + ' libres13=' + fd.f13 + ' nv=' + nv, lfpLin(S), NaN, '');
    }
  }
}

const RUN = { T2: runT2, T4: runT4, T6: runT6 }[TEST];
const cntOut = fs.createWriteStream(PRE + '_cnt.tsv', { flags: 'a' });
for (const ct of cts) {
  const t0 = Date.now();
  const seen = new Map(); // parametres -> {jeux:[], score, plain}
  for (const set of C.SETS) {
    RUN(ct, set, (params, info, lfp, score, plain) => {
      const k = params.join(' ');
      if (!seen.has(k)) seen.set(k, { jeux: [], score, plain, info, lfp });
      const e = seen.get(k); e.jeux.push(set.id); if (lfp > e.lfp) { e.lfp = lfp; e.info = info; } if (!(score <= e.score)) { e.score = score; e.plain = plain; }
    });
  }
  // comptes : tous les distincts ; testables (log10(1/FP) >= 4) par categorie ; meilleure note des clairs fixes
  const n = { tot: 0, b: 0, r: 0, d: 0, tb: 0, tr: 0, td: 0 }; let best = -99, bestK = '';
  for (const [k, e] of seen) {
    const cat = e.jeux.includes(0) ? 'base' : e.jeux.some(i => i >= 1 && i <= 24) ? 'retrait' : 'delta';
    n.tot++; n[cat[0]]++; const testable = e.lfp >= 4; if (testable) n['t' + cat[0]]++;
    if (!isNaN(e.score) && e.score > best) { best = e.score; bestK = k; }
    if (WIT || testable || (!isNaN(e.score) && e.score > -5.5))
      out.write([ct.name, TEST, k, e.info, e.lfp.toFixed(1), cat, e.jeux.length === 27 ? 'tous' : e.jeux.join(','), isNaN(e.score) ? '' : e.score.toFixed(3), e.plain].join('\t') + '\n');
  }
  cntOut.write([ct.name, TEST, n.tot, n.b, n.r, n.d, n.tb, n.tr, n.td, best.toFixed(3), bestK].join('\t') + '\n');
  fs.appendFileSync(process.env.AVANCE || (PRE + '_avance.txt'), TEST + ' ' + ct.name + ' fini en ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s\n');
}
out.end(); cntOut.end();
fs.appendFileSync(PRE + '_essais.txt', 'chiffres ' + cts.length + ' systemes (tous jeux) ' + trials + '\n');
