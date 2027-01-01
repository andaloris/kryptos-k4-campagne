// W7-C : tests a flux de cle connu par parametre (T1 {V,RK}, T3 {M,RK}, T5 {V,GR}).
// But : pour chaque flux connu (fenetre de texte de la sculpture ou amorce Gromark), calculer le residu aux lettres connues
//   et tester exactement (T1, T5) une cle periodique p = 1..26 sur ce residu, ou (T3) un masque injectif.
//   Tolerance d'une erreur : jeux 1-24 par masque de lettres retirables (candMask), jeux 25-26 (delta +-1) recalcules.
// Entrees : common.js (jeux, melanges, textes W6-R), enc.js (dechiffrement des systemes qui fixent tout le clair).
// Usage : node streams.js T1|T3|T5 <ct de> <ct a> <prefixe sortie> [fichier chiffre temoin]
//   ct de/a : rangs dans la liste [K4, mel1..mel20] (inclus). Avec un fichier temoin : ce seul chiffre est teste.
// Sorties : <prefixe>_hits.tsv (systemes coherents), <prefixe>_cnt.tsv (comptes par chiffre et p), ligne ajoutee a
//   <prefixe>_avance.txt par chiffre fini.  Date : 14/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./common.js'), E = require('./enc.js');
const [TEST, A0, A1, PRE, WIT] = process.argv.slice(2);
const PMAX = TEST === 'T3' ? 0 : 26, PSTART = TEST === 'T3' ? 0 : 1;
let cts = C.loadCts(20).slice(+A0, +A1 + 1);
if (WIT) cts = [{ name: path.basename(WIT), c: Array.from(fs.readFileSync(WIT, 'utf8').trim(), ch => ch.charCodeAt(0) - 65) }];
const AL = ['std', 'KA'], FORMS = ['Vig', 'Beau', 'Var'];
const F = { Vig: (x, k) => x + k, Beau: (x, k) => k - x, Var: (x, k) => x - k };
const FI = { Vig: (y, k) => y - k, Beau: (y, k) => k - y, Var: (y, k) => y + k };
const md = C.md, AIDX = C.AIDX, ALET = C.ALET;

// ---- flux : liste de {id, val(t) -> valeur de cle (lettre std pour RK, chiffre pour GR), stage(alpha, form) -> etage enc.js}
const streams = [];
if (TEST === 'T1' || TEST === 'T3') {
  for (const tx of C.loadTexts()) for (let off = 0; off + 97 <= tx.t.length; off++)
    streams.push({ id: tx.name + '@' + off, kind: 'RK', arr: tx.t, off, stage: (al, f) => ({ type: 'RK', alpha: al, form: f, text: tx.t, off }) });
} else {
  for (let L = 2; L <= 5; L++) for (let z = 0; z < Math.pow(10, L); z++) {
    const pr = []; let q = z; for (let i = 0; i < L; i++) { pr.unshift(q % 10); q = Math.floor(q / 10); }
    const g = E.gromark(pr, 100);
    streams.push({ id: 'GR' + pr.join(''), kind: 'GR', arr: g, off: 0, stage: (al, f) => ({ type: 'GR', alpha: al, form: f, g }) });
  }
}
// ---- configurations
const cfgs = [];
for (const ax of AL) for (const fx of FORMS) {
  if (TEST === 'T3') {
    if (fx === 'Beau') continue; // M->RK : Beau = -Vig sous masque libre ; RK->M : Beau = -Var sous masque libre
    cfgs.push({ ord: 'M>X', ax, fx }); cfgs.push({ ord: 'X>M', ax, fx });
  } else for (const bv of AL) for (const fv of ['Vig', 'Beau']) { cfgs.push({ ord: 'X>V', ax, fx, bv, fv }); cfgs.push({ ord: 'V>X', ax, fx, bv, fv }); }
}
const DELTAS = [0, -1, 1];
const KN = DELTAS.map(d => C.knowns({ remove: -1, delta: d })); // 24 connus par delta
const TABS = KN.map(ks => C.pairTables(ks.map(q => q.t), PMAX));
const out = fs.createWriteStream(PRE + '_hits.tsv', { flags: 'a' });
const cntOut = fs.createWriteStream(PRE + '_cnt.tsv', { flags: 'a' });
let trials = 0;
for (const ct of cts) {
  const t0 = Date.now();
  // compte[p] : [distincts, base, seulement_retrait, seulement_delta, testables (log10(1/FP) >= 4)]
  const cnt = []; for (let p = 0; p <= 26; p++) cnt.push([0, 0, 0, 0, 0]);
  const r = [new Int32Array(24), new Int32Array(24), new Int32Array(24)], X = new Int32Array(24);
  for (const s of streams) for (const cf of cfgs) {
    trials++;
    const Ax = AIDX[cf.ax], Lx = ALET[cf.ax], Bv = cf.bv ? AIDX[cf.bv] : null;
    for (let di = 0; di < 3; di++) {
      const ks = KN[di], rr = r[di];
      for (let a = 0; a < 24; a++) {
        const q = ks[a], cc = ct.c[q.pos];
        const kv = s.kind === 'RK' ? Ax[s.arr[s.off + q.t]] : s.arr[q.t];
        if (TEST === 'T3') {
          if (cf.ord === 'M>X') { rr[a] = md(FI[cf.fx](Ax[cc], kv)); X[a] = q.p; } else { rr[a] = md(F[cf.fx](Ax[q.p], kv)); X[a] = cc; }
        } else if (cf.ord === 'X>V') { const y = Lx[md(F[cf.fx](Ax[q.p], kv))]; rr[a] = cf.fv === 'Vig' ? md(Bv[cc] - Bv[y]) : md(Bv[cc] + Bv[y]); }
        else { const y = Lx[md(FI[cf.fx](Ax[cc], kv))]; rr[a] = cf.fv === 'Vig' ? md(Bv[y] - Bv[q.p]) : md(Bv[y] + Bv[q.p]); }
      }
    }
    for (let p = PSTART; p <= PMAX; p++) {
      const cand = TEST === 'T3' ? C.candInj(TABS[0][p], r[0], X) : C.candDiff(TABS[0][p], r[0]);
      const dOK = [false, false];
      for (let di = 1; di < 3; di++) dOK[di - 1] = (TEST === 'T3' ? C.candInj(TABS[di][p], r[di], X) : C.candDiff(TABS[di][p], r[di])) === C.ALL24;
      if (cand === 0 && !dOK[0] && !dOK[1]) continue;
      const base = cand === C.ALL24;
      cnt[p][0]++; if (base) cnt[p][1]++; else if (cand) cnt[p][2]++; else cnt[p][3]++;
      if (p > 24) continue; // p = 25, 26 : presque tout est coherent (non testable) ; comptes seulement
      // dechiffrement si la cle periodique est connue sur toutes ses classes (T1, T5) ; T3 : le masque n'est connu que sur
      // les lettres connues, le clair n'est pas fixe (pas de dechiffrement)
      let score = '', plain = '';
      const di = base || cand ? 0 : (dOK[0] ? 1 : 2);
      const rem = base ? -1 : (cand ? 31 - Math.clz32(cand & -cand) : -1);
      // log10(1/FP) : contraintes = lettres utilisees - classes (cle periodique) ou - lettres de depart distinctes (masque)
      const used = [...Array(24).keys()].filter(a => a !== rem);
      const ncls = TEST === 'T3' ? new Set(used.map(a => X[a])).size : new Set(used.map(a => KN[di][a].t % p)).size;
      const lfp = (used.length - ncls) * Math.log10(26);
      if (lfp >= 4) cnt[p][4]++;
      if (TEST !== 'T3') {
        const ks = KN[di], rr = r[di], key = new Array(p).fill(-1);
        for (let a = 0; a < 24; a++) if (a !== rem) key[ks[a].t % p] = rr[a];
        if (key.every(v => v >= 0)) {
          const sx = s.stage(cf.ax, cf.fx), sv = { type: 'V', alpha: cf.bv, form: cf.fv, key };
          const st = cf.ord === 'X>V' ? [sx, sv] : [sv, sx];
          const pl = E.decrypt(st, ct.c, DELTAS[di]);
          score = C.quad(pl).toFixed(3); plain = C.toStr(pl);
        }
      }
      const cat = base ? 'base' : cand ? 'retrait:' + [...Array(24).keys()].filter(k => cand >> k & 1).join(',') : 'delta:' + (dOK[0] ? '-1' : '') + (dOK[1] ? '+1' : '');
      if (WIT || lfp >= 4 || (score !== '' && +score > -5.5)) out.write([ct.name, TEST, s.id, cf.ord, cf.ax, cf.fx, cf.bv || '', cf.fv || '', p, lfp.toFixed(1), cat, score, plain].join('\t') + '\n');
    }
  }
  for (let p = PSTART; p <= PMAX; p++) cntOut.write([ct.name, TEST, p, ...cnt[p]].join('\t') + '\n');
  fs.appendFileSync(process.env.AVANCE || (PRE + '_avance.txt'), TEST + ' ' + ct.name + ' fini en ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s, systemes ' + streams.length * cfgs.length + '\n');
}
out.end(); cntOut.end();
fs.appendFileSync(PRE + '_essais.txt', 'chiffres ' + cts.length + ' flux ' + streams.length + ' configs ' + cfgs.length + ' systemes ' + trials + ' (x ' + (PMAX || 1) + ' periodes x 27 jeux)\n');
