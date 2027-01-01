// W18-A : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent).
// Usage : node verif_principale.js > verif_principale.txt   (3 fils + le fil principal, quelques minutes, pas de carte)
// Hypothese rejouee : masque monoalphabetique LIBRE + DEUX flux enumeres, lettre i en face de la lettre i ; tableau std ou
//   KRYPTOS, A(x) = rang de x. Flux : AC(L) = A(C[i-L]) (i >= L) ; RK = fenetre de 97 lettres de ../W6-R/textes.txt (17 430
//   distinctes) ; GR = flux Gromark (amorces 2 a 5 chiffres, 2 regles, 221 082 distincts) ; PG = d*floor(i/q) (575 formes).
//   (P) mu(P_i) = A(C_i) + s1 x_i + s2 y_i : lettre claire -> valeur, fonction injective.
//   (C) C_i = mu(A(P_i) + s1 x_i + s2 y_i) : valeur -> lettre chiffree, fonction injective.
//   (M) mu(A(P_i) + s1 x_i) = A(C_i) + s2 y_i : premiere valeur -> seconde valeur, fonction injective.
// Ce qui est recompte, jeu de base, nombre de cellules coherentes PAR TEXTE compare a res/<lot>_resume.txt :
//   1. par enumeration directe (lots a autocle) : L0_P_AC, L4_P_ACPG, L5_M_PGAC, L5_M_RKAC pour K4 et les 20 melanges ;
//      L2_P_ACGR et L5_M_GRAC pour K4, M01, M02 (les plus gros : 1,7e8 cellules par texte) ; histogramme de v pour K4.
//   2. par jointure, avec ma propre table (cle = differences du second flux sur les paires de positions liees) puis test
//      complet : (P) et (C) {RK,RK}, {GR,RK}, {GR,GR} ; par jointure sur la partition des 24 positions : (M) {RK,RK},
//      {RK,GR}, {GR,RK}, {GR,GR}. K4 et les 20 melanges.
// Non recompte : lots a flux PG sans autocle, jeux a une lettre retiree, lectures.
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path');
const DIR = __dirname, N = 97;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const m26 = x => ((x % 26) + 26) % 26;

function charge() {
  const J = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'W6-F', 'jeux.json'), 'utf8'));
  const pairs = J.pairs.slice().sort((a, b) => a.pos - b.pos), POS = pairs.map(p => p.pos), CL = pairs.map(p => p.p);
  const TX = fs.readFileSync(path.join(DIR, '..', 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
  if (POS.length !== 24 || TX.length !== 21 || TX[0].t !== J.K4) throw new Error('donnees');
  const WS = [], vus = new Set();
  for (const ln of fs.readFileSync(path.join(DIR, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); WS.push(s); } }
  const NW = WS.length, RK = AL.map(a => { const fl = new Int8Array(NW * 24); WS.forEach((s, w) => { for (let q = 0; q < 24; q++) fl[w * 24 + q] = a.indexOf(s[POS[q]]); }); return fl; });
  const GL = [], vg = new Set(); let brut = 0;
  for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
      for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; brut++; const s = k.join(''); if (vg.has(s)) continue; vg.add(s); GL.push(Int8Array.from(POS, i => k[i])); }
  const NG = GL.length, GR = new Int8Array(NG * 24); GL.forEach((v, g) => GR.set(v, g * 24));
  const PL = [], vp = new Set(); for (let q = 2; q <= 26; q++) for (let d = 1; d <= 25; d++) { const v = Int8Array.from(POS, i => (d * Math.floor(i / q)) % 26), k = v.join(','); if (vp.has(k)) continue; vp.add(k); PL.push(v); }
  const NPG = PL.length, PG = new Int8Array(NPG * 24); PL.forEach((v, g) => PG.set(v, g * 24));
  return { POS, CL, TX, NW, RK, NG, GR, brut, NPG, PG };
}
const signe = (fl, s) => Int8Array.from(fl, v => m26(s * v));

if (!isMainThread) { // ---------- 1. enumeration directe des lots a autocle ----------
  const D = charge(), { textes, gros } = workerData, POS = D.POS;
  const SPG = [signe(D.PG, 1), signe(D.PG, -1)], SGR = [signe(D.GR, 1), signe(D.GR, -1)], SRK = D.RK.map(f => [signe(f, 1), signe(f, -1)]);
  const PLid = Int8Array.from(D.CL, ch => ch.charCodeAt(0) - 65), ZERO = new Int8Array(24);
  const mA = new Int8Array(26), sA = new Int32Array(26), sB = new Int32Array(26); let stamp = 0;
  // (P) : a = lettre claire, b = base + flux ; renvoie le nombre de lettres distinctes, ou -1
  function bijP(base, FX, off, q0) { stamp++; let d = 0; for (let q = q0; q < 24; q++) { const x = PLid[q]; let y = base[q] + FX[off + q]; if (y >= 26) y -= 26;
      if (sA[x] === stamp) { if (mA[x] !== y) return -1; } else { if (sB[y] === stamp) return -1; sA[x] = stamp; mA[x] = y; sB[y] = stamp; d++; } } return d; }
  // (M) : a = A(P) + flux, b = base
  function bijM(AP, FX, off, base, q0) { stamp++; let d = 0; for (let q = q0; q < 24; q++) { let x = AP[q] + FX[off + q]; if (x >= 26) x -= 26; const y = base[q];
      if (sA[x] === stamp) { if (mA[x] !== y) return -1; } else { if (sB[y] === stamp) return -1; sA[x] = stamp; mA[x] = y; sB[y] = stamp; d++; } } return d; }
  const res = {}, base = new Int8Array(24);
  for (const t of textes) { const txt = D.TX[t].t, big = gros.includes(t), r = {}, mk = k => (r[k] = { n: 0, h: new Array(25).fill(0) });
    const cAC = mk('L0_P_AC'), cACPG = mk('L4_P_ACPG'), cPGAC = mk('L5_M_PGAC'), cRKAC = mk('L5_M_RKAC'), cACGR = big ? mk('L2_P_ACGR') : null, cGRAC = big ? mk('L5_M_GRAC') : null;
    for (let tab = 0; tab < 2; tab++) { const R = Int8Array.from(txt, ch => AL[tab].indexOf(ch)), AP = Int8Array.from(D.CL, ch => AL[tab].indexOf(ch));
      for (let L = 1; L <= 96; L++) { let q0 = 0; while (q0 < 24 && POS[q0] < L) q0++; const nU = 24 - q0;
        for (let sI = 0; sI < 2; sI++) { for (let q = q0; q < 24; q++) base[q] = m26(R[POS[q]] + (sI ? -1 : 1) * R[POS[q] - L]);
          let d = bijP(base, ZERO, 0, q0); if (d >= 0) { cAC.n++; cAC.h[nU - d]++; }
          for (let s = 0; s < 2; s++) { const FP = SPG[s], FR = SRK[tab][s], FG = SGR[s];
            for (let k = 0; k < D.NPG; k++) { d = bijP(base, FP, k * 24, q0); if (d >= 0) { cACPG.n++; cACPG.h[nU - d]++; } d = bijM(AP, FP, k * 24, base, q0); if (d >= 0) { cPGAC.n++; cPGAC.h[nU - d]++; } }
            for (let w = 0; w < D.NW; w++) { d = bijM(AP, FR, w * 24, base, q0); if (d >= 0) { cRKAC.n++; cRKAC.h[nU - d]++; } }
            if (big) for (let g = 0; g < D.NG; g++) { d = bijP(base, FG, g * 24, q0); if (d >= 0) { cACGR.n++; cACGR.h[nU - d]++; } d = bijM(AP, FG, g * 24, base, q0); if (d >= 0) { cGRAC.n++; cGRAC.h[nU - d]++; } } } } } }
    res[t] = r; }
  parentPort.postMessage(res);
} else {
  const t0 = Date.now(), lignes = [], out = s => lignes.push(s), sec = () => Math.round((Date.now() - t0) / 1000) + ' s';
  const D = charge(), POS = D.POS, NT = D.TX.length, NW = D.NW, NG = D.NG;
  const lots = [[], [], []]; for (let t = 0; t < NT; t++) lots[t % 3].push(t);
  const fils = Promise.all(lots.map(tl => new Promise((ok, ko) => { const w = new Worker(__filename, { workerData: { textes: tl, gros: [0, 1, 2] } }); w.on('message', ok); w.on('error', ko); })));
  out('Recomptage W18-A par la session principale -- ' + new Date().toLocaleString('fr-FR')); out('');
  out('Catalogues : fenetres ' + NW + ' (attendu 17430) ; Gromark ' + D.brut + ' engendres, ' + NG + ' distincts (attendu 222200 et 221082) ; progressives ' + D.NPG + ' (attendu 575)'); out('');
  const PLid = Int8Array.from(D.CL, ch => ch.charCodeAt(0) - 65), AP = AL.map(a => Int8Array.from(D.CL, ch => a.indexOf(ch)));
  const CId = D.TX.map(x => Int8Array.from(POS, i => x.t.charCodeAt(i) - 65)), RC = D.TX.map(x => AL.map(a => Int8Array.from(POS, i => a.indexOf(x.t[i]))));
  const mA = new Int8Array(26), sA = new Int32Array(26), sB = new Int32Array(26); let stamp = 0;
  function bij(a, b) { stamp++; for (let q = 0; q < 24; q++) { const x = a[q], y = b[q]; if (sA[x] === stamp) { if (mA[x] !== y) return false; } else { if (sB[y] === stamp) return false; sA[x] = stamp; mA[x] = y; sB[y] = stamp; } } return true; }
  function aretes(ids) { const last = new Map(), E = []; for (let q = 0; q < 24; q++) { if (last.has(ids[q])) E.push([last.get(ids[q]), q]); last.set(ids[q], q); } return E; }
  function table(fl, n, E) { const m = new Map(), buf = new Array(E.length); for (let y = 0; y < n; y++) for (let s = 0; s < 2; s++) { for (let e = 0; e < E.length; e++) { const dv = fl[y * 24 + E[e][0]] - fl[y * 24 + E[e][1]]; buf[e] = m26(s ? -dv : dv); } const k = String.fromCharCode.apply(null, buf), v = m.get(k); if (v === undefined) m.set(k, [y * 2 + s]); else v.push(y * 2 + s); } return m; }
  const val = new Int8Array(24); let cand = 0;
  // sonde tous les (x, s1) dans la table des (y, s2) ; memeFamille : paire non ordonnee x < y ; socle = A(C) en (P), A(P) en (C)
  function sonde(flX, nX, E, bvec, tbl, flY, memeFamille, socle, a, b) { let c = 0; const buf = new Array(E.length);
    for (let x = 0; x < nX; x++) for (let s1 = 0; s1 < 2; s1++) { for (let e = 0; e < E.length; e++) { const dx = flX[x * 24 + E[e][0]] - flX[x * 24 + E[e][1]]; buf[e] = m26(-bvec[e] - (s1 ? -dx : dx)); }
        const hits = tbl.get(String.fromCharCode.apply(null, buf)); if (hits === undefined) continue;
        for (const h of hits) { const y = h >> 1, s2 = h & 1; if (memeFamille && !(x < y)) continue; cand++;
          for (let q = 0; q < 24; q++) val[q] = m26(socle[q] + (s1 ? -1 : 1) * flX[x * 24 + q] + (s2 ? -1 : 1) * flY[y * 24 + q]);
          if (a === null ? bij(val, b) : bij(a, val)) c++; } } return c; }
  const J = {}; for (const k of ['L1_P_RKRK', 'L2_P_GRRK', 'L2_P_GRGR', 'L3_C_RKRK', 'L3_C_GRRK', 'L3_C_GRGR', 'L5_M_RKRK', 'L5_M_RKGR', 'L5_M_GRRK', 'L5_M_GRGR']) J[k] = new Array(NT).fill(0);
  // ---------- (P) : egalites entre positions de meme lettre claire ----------
  { const EP = aretes(PLid), TGR = table(D.GR, NG, EP);
    for (let tab = 0; tab < 2; tab++) { const TRK = table(D.RK[tab], NW, EP);
      for (let t = 0; t < NT; t++) { const rc = RC[t][tab], bv = EP.map(e => rc[e[0]] - rc[e[1]]);
        J.L1_P_RKRK[t] += sonde(D.RK[tab], NW, EP, bv, TRK, D.RK[tab], true, rc, PLid, null);
        J.L2_P_GRRK[t] += sonde(D.RK[tab], NW, EP, bv, TGR, D.GR, false, rc, PLid, null);
        J.L2_P_GRGR[t] += sonde(D.GR, NG, EP, bv, TGR, D.GR, true, rc, PLid, null); } }
    out('(P) : ' + EP.length + ' egalites par cellule ; candidats sortis des tables et passes au test complet : ' + cand + ' ; ' + sec()); }
  // ---------- (C) : egalites entre positions de meme lettre chiffree ----------
  { cand = 0; const ne = [];
    for (let t = 0; t < NT; t++) { const EC = aretes(CId[t]); ne.push(EC.length); const TGR = table(D.GR, NG, EC);
      for (let tab = 0; tab < 2; tab++) { const ap = AP[tab], bv = EC.map(e => ap[e[0]] - ap[e[1]]), TRK = table(D.RK[tab], NW, EC);
        J.L3_C_RKRK[t] += sonde(D.RK[tab], NW, EC, bv, TRK, D.RK[tab], true, ap, null, CId[t]);
        J.L3_C_GRRK[t] += sonde(D.RK[tab], NW, EC, bv, TGR, D.GR, false, ap, null, CId[t]);
        J.L3_C_GRGR[t] += sonde(D.GR, NG, EC, bv, TGR, D.GR, true, ap, null, CId[t]); } }
    out('(C) : egalites par texte (K4 puis M01-M20) : ' + ne.join(' ') + ' ; candidats passes au test complet : ' + cand + ' ; ' + sec()); }
  // ---------- (M) : meme partition des 24 positions des deux cotes ----------
  { const lab = new Int8Array(26), sl = new Int32Array(26), code = new Array(24); let st = 0;
    function sig(socle, fl, off, s) { st++; let n = 0; for (let q = 0; q < 24; q++) { const v = m26(socle[q] + (s ? -1 : 1) * fl[off + q]); if (sl[v] !== st) { sl[v] = st; lab[v] = n++; } code[q] = lab[v]; } return String.fromCharCode.apply(null, code); }
    for (let tab = 0; tab < 2; tab++) { const fam = [[D.RK[tab], NW], [D.GR, NG]].map(([fl, n]) => { const S = new Array(n * 2), M = new Map(); for (let x = 0; x < n; x++) for (let s = 0; s < 2; s++) { const k = sig(AP[tab], fl, x * 24, s); S[x * 2 + s] = k; M.set(k, (M.get(k) || 0) + 1); } return { S, M }; });
      for (let t = 0; t < NT; t++) { const rc = RC[t][tab];
        for (let y = 0; y < NW; y++) for (let s = 0; s < 2; s++) { const k = sig(rc, D.RK[tab], y * 24, s); J.L5_M_RKRK[t] += (fam[0].M.get(k) || 0) - (fam[0].S[y * 2] === k ? 1 : 0) - (fam[0].S[y * 2 + 1] === k ? 1 : 0); J.L5_M_GRRK[t] += fam[1].M.get(k) || 0; }
        for (let y = 0; y < NG; y++) for (let s = 0; s < 2; s++) { const k = sig(rc, D.GR, y * 24, s); J.L5_M_GRGR[t] += (fam[1].M.get(k) || 0) - (fam[1].S[y * 2] === k ? 1 : 0) - (fam[1].S[y * 2 + 1] === k ? 1 : 0); J.L5_M_RKGR[t] += fam[0].M.get(k) || 0; } } }
    out('(M) : jointures faites ; ' + sec()); out(''); }
  // ---------- comparaison aux resumes du sous-agent ----------
  function agent(lot) { const tx = fs.readFileSync(path.join(DIR, 'res', lot + '_resume.txt'), 'utf8').split(/\r?\n/); const l = tx.find(x => x.startsWith('coherentes par texte')), h = tx.find(x => x.startsWith('histogramme v (K4 coherent, toutes)'));
    return { par: l.split(':')[1].trim().split(/\s+/).map(Number), hist: h.split(/\) :/)[1].trim() }; }
  let bilanOk = 0, bilanKo = 0;
  function compare(lot, moi, nTextes, histK4) { const a = agent(lot); let same = 0; for (let t = 0; t < nTextes; t++) if (a.par[t] === moi[t]) same++; const sh = moi.slice(1, nTextes);
    const hOk = histK4 === undefined ? '' : ' ; histogramme de v pour K4 ' + (histK4 === a.hist ? 'identique' : 'DIFFERENT (ici ' + histK4 + ' ; sous-agent ' + a.hist + ')');
    const ok = same === nTextes && (histK4 === undefined || histK4 === a.hist); if (ok) bilanOk++; else bilanKo++;
    out('  ' + lot + ' : K4 ' + moi[0] + ', melanges ' + Math.min(...sh) + ' a ' + Math.max(...sh) + ' ; textes identiques au sous-agent : ' + same + ' sur ' + nTextes + hOk + (ok ? '' : '   <-- ECART')); }
  fils.then(R => { const parT = {}; for (const r of R) for (const t in r) parT[t] = r[t];
    out('1. Lots a autocle, enumeration directe (cellules coherentes par texte) ; ' + sec());
    for (const [lot, nTx] of [['L0_P_AC', NT], ['L4_P_ACPG', NT], ['L5_M_PGAC', NT], ['L5_M_RKAC', NT], ['L2_P_ACGR', 3], ['L5_M_GRAC', 3]]) { const moi = []; for (let t = 0; t < nTx; t++) moi.push(parT[t][lot].n);
      const h = parT[0][lot].h, hs = h.map((n, v) => n ? v + ':' + n : '').filter(x => x).join(' '); compare(lot, moi, nTx, hs); }
    out(''); out('2. Lots sans autocle, jointures (cellules coherentes par texte)');
    for (const lot of Object.keys(J)) compare(lot, J[lot], NT);
    out(''); out('Bilan : ' + bilanOk + ' lots identiques, ' + bilanKo + ' avec ecart. Duree : ' + sec());
    console.log(lignes.join('\n'));
  }).catch(e => { console.log(lignes.join('\n')); console.error(e); process.exit(1); });
}
