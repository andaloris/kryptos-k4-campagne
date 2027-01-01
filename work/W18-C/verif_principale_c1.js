// W18-C, lot C1 : recomptage partiel par la session principale (18/12), programme ecrit a part (aucun code du sous-agent).
// Usage : node verif_principale_c1.js > verif_principale_c1.txt   (3 fils, un texte par fil, quelques minutes)
// Hypothese rejouee : cle periodique LIBRE (p 1-20) + autocle par le chiffre (y_i = x_i + s.y_{i-L}, L 1-96, s = +-1) + une
//   transposition T (T[i] = position dans le chiffre de la lettre claire i). R = rang dans le tableau (std ou KRYPTOS).
//   F1 (V,AC,T) : B = R[T[i]] - s.R[T[i-L]], i >= L, rang de cle i mod p.
//   F2 (T,V,AC) : B = R[j] - s.R[j-L], j = T[i] >= L, rang de cle j mod p.
//   F3 (V,T,AC) : meme B que F2, rang de cle i mod p.
//   Flux e = B - A(P_i) ou B + A(P_i). Coherent = e constant sur chaque rang de cle ; v = equations utilisables - rangs touches.
//   Compte, comme le sous-agent : nombre de systemes (permutation, L, s, flux, p) coherents a chaque niveau v >= 1, par forme.
// Portee du recomptage : tranche 0 = les 50 000 premieres permutations distinctes (dedoublonnage sur la permutation entiere,
//   ordre de lecture de ../W15-R/w5c.txt), textes K4, M01 et M02. Comparaison ligne a ligne a k4_c1_0_cnt.tsv.
// Puis, en lecture seule : addition des 5 tranches du sous-agent (k4_c1_<a>_cnt.tsv) pour relire ses totaux par niveau.
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path');
const DIR = __dirname, N = 97, NP = 50000, TEXTES = ['K4', 'M01', 'M02'];
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const m26 = x => ((x % 26) + 26) % 26;

if (!isMainThread) {
  const { texte, posArr, clair, buf } = workerData, PERM = new Int16Array(buf);
  const R = AL.map(a => Int8Array.from(texte, ch => a.indexOf(ch))), AP = AL.map(a => Int8Array.from(clair, ch => a.indexOf(ch)));
  const MOD = []; for (let p = 0; p <= 20; p++) { const m = new Uint8Array(N); if (p) for (let i = 0; i < N; i++) m[i] = i % p; MOD.push(m); }
  const cnt = new Float64Array(3 * 4 * 21 * 25), st = new Int32Array(20), val = new Int8Array(20); let stamp = 0;
  const e0 = new Int8Array(24), e1 = new Int8Array(24), ixA = new Int8Array(24), ixB = new Int8Array(24);
  function test(form, tab, ix, n) { for (let p = 1; p <= 20; p++) { const M = MOD[p]; for (let sg = 0; sg < 2; sg++) { const e = sg ? e1 : e0; let touched = 0, ok = true; stamp++;
        for (let q = 0; q < n; q++) { const r = M[ix[q]]; if (st[r] !== stamp) { st[r] = stamp; val[r] = e[q]; touched++; } else if (val[r] !== e[q]) { ok = false; break; } }
        if (ok && n > touched) cnt[((form * 4 + tab * 2 + sg) * 21 + p) * 25 + (n - touched)]++; } } }
  for (let x = 0; x < NP; x++) { const T = PERM.subarray(x * N, x * N + N);
    for (let tab = 0; tab < 2; tab++) { const r = R[tab], ap = AP[tab]; for (let sI = 0; sI < 2; sI++) { const s = sI ? -1 : 1; for (let L = 1; L <= 96; L++) {
          let n = 0; for (let q = 0; q < 24; q++) { const i = posArr[q]; if (i < L) continue; const B = r[T[i]] - s * r[T[i - L]]; e0[n] = m26(B - ap[q]); e1[n] = m26(B + ap[q]); ixA[n] = i; n++; }
          if (n >= 2) test(0, tab, ixA, n);
          n = 0; for (let q = 0; q < 24; q++) { const i = posArr[q], j = T[i]; if (j < L) continue; const B = r[j] - s * r[j - L]; e0[n] = m26(B - ap[q]); e1[n] = m26(B + ap[q]); ixA[n] = j; ixB[n] = i; n++; }
          if (n >= 2) { test(1, tab, ixA, n); test(2, tab, ixB, n); } } } } }
  parentPort.postMessage(cnt);
} else {
  const t0 = Date.now(), out = s => console.log(s);
  const J = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'W6-F', 'jeux.json'), 'utf8'));
  const pairs = J.pairs.slice().sort((a, b) => a.pos - b.pos), posArr = pairs.map(p => p.pos), clair = pairs.map(p => p.p).join('');
  const TX = new Map(fs.readFileSync(path.join(DIR, '..', 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return [f[0], f[1].trim()]; }));
  if (posArr.length !== 24 || TX.get('K4') !== J.K4) throw new Error('donnees');
  const memes = fs.readFileSync(path.join(DIR, 'textes_nul.txt'), 'utf8').replace(/\r/g, '').trim() === fs.readFileSync(path.join(DIR, '..', 'W13-K', 'textes_nul.txt'), 'utf8').replace(/\r/g, '').trim();
  // tranche 0 : les NP premieres permutations distinctes de w5c.txt
  const buf = new SharedArrayBuffer(NP * N * 2), PERM = new Int16Array(buf), vus = new Set(); let n = 0, lues = 0;
  for (const ln of fs.readFileSync(path.join(DIR, '..', 'W15-R', 'w5c.txt'), 'utf8').split(/\r?\n/)) { if (!ln) continue; lues++; const a = ln.indexOf('\t'), b = ln.indexOf('\t', a + 1), key = ln.slice(b + 1).trim(); if (vus.has(key)) continue; vus.add(key);
    const v = key.split(' '); if (v.length !== N) throw new Error('permutation'); for (let i = 0; i < N; i++) PERM[n * N + i] = +v[i]; if (++n === NP) break; }
  out('Recomptage W18-C lot C1 par la session principale -- ' + new Date().toLocaleString('fr-FR')); out('');
  out('Textes du sous-agent (textes_nul.txt) identiques a ceux de W13-K : ' + (memes ? 'oui' : 'NON'));
  out('Tranche 0 : ' + n + ' permutations distinctes prises dans les ' + lues + ' premieres lignes de w5c.txt ; systemes par texte et par forme : ' + (n * 96 * 2 * 4 * 20) + ' (permutation, L, s, flux, p)');
  Promise.all(TEXTES.map(id => new Promise((res, rej) => { const w = new Worker(__filename, { workerData: { texte: TX.get(id), posArr, clair, buf } }); w.on('message', res); w.on('error', rej); }))).then(R => {
    out('Calcul : ' + Math.round((Date.now() - t0) / 1000) + ' s'); out('');
    const ag = new Map(); for (const ln of fs.readFileSync(path.join(DIR, 'k4_c1_0_cnt.tsv'), 'utf8').split(/\r?\n/).slice(1)) { const f = ln.split('\t'); if (f.length < 6) continue; ag.set(f.slice(0, 5).join('|'), +f[5]); }
    // correspondance de mes flux (tableau*2 + signe) avec ceux du sous-agent : on essaie les 24 et on garde la meilleure
    const perms4 = []; (function gen(a, rest) { if (!rest.length) { perms4.push(a); return; } for (const x of rest) gen(a.concat(x), rest.filter(y => y !== x)); })([], [0, 1, 2, 3]);
    function compare(map) { let same = 0, diff = 0; const ex = [], vusK = new Set();
      TEXTES.forEach((id, t) => { for (let f = 0; f < 3; f++) for (let fl = 0; fl < 4; fl++) for (let p = 1; p <= 20; p++) for (let v = 1; v < 25; v++) { const moi = R[t][((f * 4 + fl) * 21 + p) * 25 + v], key = [id, f + 1, map[fl], p, v].join('|'), lui = ag.has(key) ? ag.get(key) : 0; vusK.add(key); if (moi === 0 && lui === 0) continue; if (moi === lui) same++; else { diff++; if (ex.length < 5) ex.push(key + ' : ici ' + moi + ', sous-agent ' + lui); } } });
      let hors = 0; for (const [k, v] of ag) if (!vusK.has(k) && v && TEXTES.includes(k.split('|')[0])) hors++; return { same, diff, ex, hors }; }
    let best = null, bmap = null, zero = 0; for (const m of perms4) { const c = compare(m); if (c.diff + c.hors === 0) zero++; if (!best || c.diff + c.hors < best.diff + best.hors) { best = c; bmap = m; } }
    out('Correspondance des flux (ici : 0 std c-p, 1 std c+p, 2 KRYPTOS c-p, 3 KRYPTOS c+p -> sous-agent) : ' + bmap.join(' ') + ' ; correspondances sans ecart : ' + zero + ' sur 24');
    out('Comparaison a k4_c1_0_cnt.tsv pour ' + TEXTES.join(', ') + ' (texte, forme, flux, p, v) : ' + best.same + ' lignes non nulles identiques, ' + best.diff + ' ecart(s), ' + best.hors + ' ligne(s) du sous-agent absente(s) ici');
    for (const e of best.ex) out('  ECART ' + e);
    TEXTES.forEach((id, t) => { for (let f = 0; f < 3; f++) { const parV = new Array(25).fill(0); for (let fl = 0; fl < 4; fl++) for (let p = 1; p <= 20; p++) for (let v = 1; v < 25; v++) parV[v] += R[t][((f * 4 + fl) * 21 + p) * 25 + v]; let vmax = 0; for (let v = 1; v < 25; v++) if (parV[v]) vmax = v;
        out('  ' + id + ' F' + (f + 1) + ' : systemes coherents par niveau v=1.. : ' + parV.slice(1, vmax + 1).join(' ') + ' ; niveau maximal ' + vmax); } });
    // addition des 5 tranches du sous-agent
    out(''); out('Lecture des 5 tranches du sous-agent (247 088 permutations), systemes coherents par forme et niveau : K4 | melanges min, moyenne, max | melanges >= K4');
    const tot = new Map(), ids = new Set(); for (const a of [0, 50000, 100000, 150000, 200000]) for (const ln of fs.readFileSync(path.join(DIR, 'k4_c1_' + a + '_cnt.tsv'), 'utf8').split(/\r?\n/).slice(1)) { const f = ln.split('\t'); if (f.length < 6) continue; ids.add(f[0]); const key = f[0] + '|' + f[1] + '|' + f[4]; tot.set(key, (tot.get(key) || 0) + +f[5]); }
    const sh = [...ids].filter(x => x !== 'K4'); out('  textes : ' + ids.size + ' (K4 + ' + sh.length + ' melanges)');
    for (let f = 1; f <= 3; f++) { const l = []; for (let v = 3; v <= 8; v++) { const k = tot.get('K4|' + f + '|' + v) || 0, s = sh.map(x => tot.get(x + '|' + f + '|' + v) || 0); if (k === 0 && Math.max(...s) === 0) continue; l.push('v=' + v + ' : ' + k + ' | ' + Math.min(...s) + ', ' + (s.reduce((a, b) => a + b, 0) / s.length).toFixed(2) + ', ' + Math.max(...s) + ' | ' + s.filter(x => x >= k).length + '/' + s.length); } out('  F' + f + ' : ' + l.join(' ; ')); }
    out(''); out('Duree : ' + Math.round((Date.now() - t0) / 1000) + ' s');
  }).catch(e => { console.error(e); process.exit(1); });
}
