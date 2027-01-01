// verif_q3.js -- session principale, 19/12. Recomptage PARTIEL du lot cle-mot de W20-B (Q3), programme ecrit a part.
// Hypothese rejouee (celle de W20-B, aucune nouvelle) : fractionnement F (bifide 5x5/6x6/7x7, trifide 3x3x3 ; les
//   420 structures de W19-A : periode 2 a 20 avec tous les decalages, ou message entier, deux sens) + cle periodique
//   donnee par un MOT, k[r] = rang de la r-ieme lettre du mot dans le tableau (STD ou KRYPTOS), position absolue.
//   apresF : D[j] = TAB[(A(C[j]) - k) mod 26] (f0) ou TAB[(k - A(C[j])) mod 26] (f1) ; X = clair connu, Y = D ;
//            5x5 teste si les lettres de D et du clair connu tiennent en 25.
//   avantF : P'[i] = TAB[(A(P[i]) - k) mod 26] (f0) ou TAB[(k - A(P[i])) mod 26] (f1) aux 24 positions connues ;
//            X = P', Y = C (26 lettres : pas de 5x5).
//   Toutes les egalites de coordonnees sont presentes (48 en bifide, 72 en trifide).
// Solveur : le mien, de work/W19-A/verif_principale.js (budget 300 000 noeuds ; non resolus comptes a part).
// Usage : node work/W20-V/verif_q3.js <source> <ids de textes | tous> <prefixe> [fichier de textes]
//   fichier de textes : lignes 'id TAB texte' ; par defaut work/W13-K/textes_nul.txt (K4 puis M01-M20)
//   source = THEM (132 mots de work/W4-K/mots.txt) | FILE:<liste de mots> | DICT:<lmin>-<lmax>:<debut>:<nombre>
//            (mots de work/W9-L/mots.txt de longueur lmin a lmax, dans l'ordre du fichier, tranche debut..debut+nombre)
// Sorties : <prefixe>_liste.tsv (texte, MOT|TAB|f|etage, per|off|sens, famille, statut), <prefixe>_cnt.tsv
//   (texte, etage, famille : tests, coherents, non resolus), <prefixe>_log.txt. 3 fils.
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path');
const FR = require(path.join(__dirname, '..', 'W19-A', 'verif_principale.js'));
const N = 97, STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', TABS = [STD, 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], TN = ['STD', 'KA'], FAMN = ['bif5', 'bif6', 'bif7', 'trif'];
function tablesF() { const tous = new Array(N).fill(true), tab = [];
  for (const D of [2, 3]) for (let dir = 0; dir < 2; dir++) FR.STRUCTS.forEach((st, si) => { const e = FR.egalites(st, D, dir, tous); if (e.n !== D * N) throw new Error('egalites'); const yp = new Uint8Array(N * 3), ya = new Uint8Array(N * 3), vu = new Uint8Array(N * 3);
    for (let k = 0; k < e.n; k++) { const q = e.pp[k] * 3 + e.pa[k]; if (vu[q]) throw new Error('double'); vu[q] = 1; yp[q] = e.yp[k]; ya[q] = e.ya[k]; } tab.push({ D, dir, per: st.per, off: st.off, yp, ya }); });
  return tab; }
function lisTextes(ids, fichier) { const l = fs.readFileSync(fichier || path.join(__dirname, '..', 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(x => x.trim()).map(x => { const c = x.split('\t'); return { id: c[0], t: c[1].trim() }; });
  return ids === 'tous' ? l : l.filter(x => ids.split(',').includes(x.id)); }
if (!isMainThread) {
  const { mots, ids, fichier } = workerData, { KN } = FR.donnees(), textes = lisTextes(ids, fichier), S = FR.creeSolveur(), TAB = tablesF();
  const connues = []; for (let i = 0; i < N; i++) if (KN[i] >= 0) connues.push(i);
  const A = new Uint8Array(80), B = new Uint8Array(80), r4 = [0, 0, 0, 0], liste = [], cnt = {};
  const plus = (k, ch) => { const o = cnt[k] || (cnt[k] = { tests: 0, coh: 0, nonres: 0 }); o[ch]++; };
  const RK = TABS.map(T => Int8Array.from(STD, ch => T.indexOf(ch))), LT = TABS.map(T => Int8Array.from(T, ch => STD.indexOf(ch)));
  const Cs = textes.map(x => Int8Array.from(x.t, ch => ch.charCodeAt(0) - 65)), X = new Int8Array(N), Y = new Int8Array(N);
  let pmask = 0; for (const i of connues) pmask |= 1 << KN[i];
  for (const w of mots) { const p = w.length;
    for (let tab = 0; tab < 2; tab++) { const key = Array.from(w, ch => RK[tab][ch.charCodeAt(0) - 65]);
      for (let f = 0; f < 2; f++) for (let etage = 0; etage < 2; etage++) for (let x = 0; x < textes.length; x++) { const C = Cs[x]; let req, sans5;
        if (etage === 0) { let m = pmask; for (let j = 0; j < N; j++) { const r = RK[tab][C[j]], v = f === 0 ? (r - key[j % p] + 26) % 26 : (key[j % p] - r + 26) % 26; Y[j] = LT[tab][v]; m |= 1 << Y[j]; } for (const i of connues) X[i] = KN[i];
          let nb = 0; for (let b = 0; b < 26; b++) if (m >> b & 1) nb++; req = m; sans5 = nb > 25; }
        else { for (const i of connues) { const r = RK[tab][KN[i]], v = f === 0 ? (r - key[i % p] + 26) % 26 : (key[i % p] - r + 26) % 26; X[i] = LT[tab][v]; } for (let j = 0; j < N; j++) Y[j] = C[j]; req = 0x3ffffff; sans5 = true; }
        const nomE = etage === 0 ? 'apresF' : 'avantF', idc = w + '|' + TN[tab] + '|f' + f + '|' + nomE;
        for (const t of TAB) { const D = t.D; let n = 0;
          for (const i of connues) { const q = i * 3; for (let a = 0; a < D; a++) { A[n] = X[i] * 3 + a; B[n] = Y[t.yp[q + a]] * 3 + t.ya[q + a]; n++; } }
          r4[0] = r4[1] = r4[2] = r4[3] = 0; if (S.prepare(n, A, B, D)) S.familles(D, req, sans5, r4);
          for (const fi of (D === 2 ? (sans5 ? [1, 2] : [0, 1, 2]) : [3])) { const k = textes[x].id + '\t' + nomE + '\t' + FAMN[fi]; plus(k, 'tests');
            if (r4[fi] === 1) plus(k, 'coh'); else if (r4[fi] === -1) plus(k, 'nonres');
            if (r4[fi] !== 0) liste.push([textes[x].id, idc, t.per + '|' + t.off + '|' + t.dir, FAMN[fi], r4[fi] === 1 ? 'coherent' : 'non resolu'].join('\t')); } } } } }
  parentPort.postMessage({ liste, cnt });
} else {
  const [src, ids, prefixe, fichier] = process.argv.slice(2); if (!src || !ids || !prefixe) { console.error('usage : node verif_q3.js <source> <ids|tous> <prefixe>'); process.exit(1); }
  const t0 = Date.now(); let mots;
  const propre = l => l.map(x => x.split(/\s/)[0].trim().toUpperCase()).filter(x => /^[A-Z]+$/.test(x));
  if (src === 'THEM') mots = propre(fs.readFileSync(path.join(__dirname, '..', 'W4-K', 'mots.txt'), 'utf8').split(/\r?\n/));
  else if (src.startsWith('FILE:')) mots = propre(fs.readFileSync(src.slice(5), 'utf8').split(/\r?\n/));
  else { const m = /^DICT:(\d+)-(\d+):(\d+):(\d+)$/.exec(src); if (!m) throw new Error('source'); const [a, b, deb, nb] = m.slice(1).map(Number);
    mots = propre(fs.readFileSync(path.join(__dirname, '..', 'W9-L', 'mots.txt'), 'utf8').split(/\r?\n/)).filter(w => w.length >= a && w.length <= b).slice(deb, deb + nb); }
  const lots = [[], [], []]; mots.forEach((w, i) => lots[i % 3].push(w));
  Promise.all(lots.map(l => new Promise((ok, ko) => { const wk = new Worker(__filename, { workerData: { mots: l, ids, fichier } }); wk.on('message', ok); wk.on('error', ko); }))).then(R => {
    const cnt = {}; let liste = []; for (const r of R) { liste = liste.concat(r.liste); for (const k in r.cnt) { const o = cnt[k] || (cnt[k] = { tests: 0, coh: 0, nonres: 0 }); for (const ch in o) o[ch] += r.cnt[k][ch]; } }
    liste.sort(); fs.writeFileSync(prefixe + '_liste.tsv', liste.join('\n') + (liste.length ? '\n' : ''));
    const L = ['texte\tetage\tfamille\ttests\tcoherents\tnon_resolus']; let tt = 0, tc = 0, tn = 0; for (const k of Object.keys(cnt).sort()) { L.push(k + '\t' + cnt[k].tests + '\t' + cnt[k].coh + '\t' + cnt[k].nonres); tt += cnt[k].tests; tc += cnt[k].coh; tn += cnt[k].nonres; }
    fs.writeFileSync(prefixe + '_cnt.tsv', L.join('\n') + '\n');
    const log = 'source=' + src + ' mots=' + mots.length + (mots.length ? ' (' + mots[0] + ' .. ' + mots[mots.length - 1] + ')' : '') + ' textes=' + ids + ' tests=' + tt + ' coherents(lignes)=' + tc + ' non_resolus=' + tn + ' temps_s=' + ((Date.now() - t0) / 1000).toFixed(1) + ' fils=3 fin=' + new Date().toLocaleString('fr-FR');
    fs.writeFileSync(prefixe + '_log.txt', log + '\n'); console.log(log);
  }).catch(e => { console.error(e); process.exit(1); });
}
