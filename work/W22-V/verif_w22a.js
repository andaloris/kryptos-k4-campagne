// work/W22-V/verif_w22a.js : session principale, vague 22. Recomptage A PART des lots X2, X3, X4 de W22-A : masque
// monoalphabetique LIBRE + autocle par le clair AP(L1, s1) + un troisieme etage, par enumeration directe. Ecrit d'apres
// work/W22-V/consigne_W22-A.txt et les definitions de work/W22-A/plan.md, sans lire le code du sous-agent (le test
// « fonction injective » reprend celui de mon recomptage work/W18-A/verif_principale.js).
// Hypothese : lettre i du clair en face de la lettre i du chiffre, meme tableau partout (std ou KRYPTOS), A(x) = rang.
//   x_i = A(P_(i-L1)), utilisable si i et i-L1 portent une lettre connue : L1 dans 1-12 et 30-52 (35 valeurs).
//   X2 (place P) : mu(P_i) = A(C_i) + s1 x_i + s2 y_i : lettre claire -> valeur, fonction injective.
//   X3 (place C) : C_i = mu(A(P_i) + s1 x_i + s2 y_i)  : valeur -> lettre chiffree, fonction injective.
//   X4 (place M) : mu(A(P_i) + s1 x_i) = A(C_i) + s2 y_i : premiere valeur -> seconde valeur, fonction injective.
//   Troisieme etage y : aucun ; AC(L2) = A(C_(i-L2)), L2 1-96, i >= L2 (X2 et X4 seulement) ; AP2(L2) = A(P_(i-L2)), L2
//   parmi les 35 (X2, X3 : L1 < L2 ; X4 : couples ordonnes, L1 = L2 permis) ; PG = d*floor(i/q) (575 formes distinctes
//   sur les 24 positions, q 2-26 puis d 1-25) ; RK = fenetre de la sculpture (17 430) ; GR = flux Gromark (221 082), sur demande.
//   Cellule = (L1, y, s1, s2, tableau). Verifications v = positions utilisables - valeurs distinctes. Toute cellule est
//   comptee, meme sans position utilisable (v = 0).
// Lots (noms du sous-agent) : A1 A2 A3 A4 A5 A6 = X2 aucun, AC, AP2, PG, RK, GR ; B1 B3 B4 B5 B6 = X3 aucun, AP2, PG, RK,
//   GR ; C1 C2 C3 C4 C5 C6 = X4 aucun, AC, AP2, PG, RK, GR.
// Usage   : node work/W22-V/verif_w22a.js <prefixe> <texte debut> <texte fin> [textes ou -] [GR ou -] [tout]
//           (« tout » : liste aussi les cellules coherentes a moins de 3 verifications des lots 1, 2, 3 : temoins de bord)
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt (defaut), work/W6-R/textes.txt.
// Sorties : <prefixe>_cnt.tsv (lot, texte, verifications, cellules coherentes), <prefixe>_cellules.tsv (cellules coherentes
//           a 3 verifications ou plus : lot, texte, tableau, L1, s1, y, s2, v), <prefixe>_log.txt (cellules par lot).
'use strict';
const fs = require('fs');
const PRE = process.argv[2], T0 = parseInt(process.argv[3], 10), T1 = parseInt(process.argv[4], 10), FT = process.argv[5] && process.argv[5] !== '-' ? process.argv[5] : 'work/W13-K/textes_nul.txt', AVECGR = process.argv[6] === 'GR', TOUT = process.argv[7] === 'tout';
if (!PRE || !(T0 >= 0) || !(T1 >= T0)) { console.error('usage : node verif_w22a.js <prefixe> <t0> <t1> [textes|-] [GR]'); process.exit(2); }
const N = 97, t0 = Date.now(), AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const prs = J.pairs.slice().sort((a, b) => a.pos - b.pos), POS = prs.map(p => p.pos), CL = prs.map(p => p.p), PLid = Int8Array.from(CL, ch => ch.charCodeAt(0) - 65), KV = new Map(POS.map((i, q) => [i, q]));
const TX = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (POS.length !== 24) throw new Error('donnees');
// flux enumeres, aux 24 positions connues
const WS = []; { const vus = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); WS.push(s); } } }
const NW = WS.length; if (NW !== 17430) throw new Error('fenetres');
const signe = (fl, s) => Int8Array.from(fl, v => m26(s * v));
const RKf = AL.map(a => { const fl = new Int8Array(NW * 24); WS.forEach((s, w) => { for (let q = 0; q < 24; q++) fl[w * 24 + q] = a.indexOf(s[POS[q]]); }); return [signe(fl, 1), signe(fl, -1)]; });
const PL = []; { const vp = new Set(); for (let q = 2; q <= 26; q++) for (let d = 1; d <= 25; d++) { const v = Int8Array.from(POS, i => (d * Math.floor(i / q)) % 26), k = v.join(','); if (vp.has(k)) continue; vp.add(k); PL.push({ v, q, d }); } }
const NPG = PL.length; if (NPG !== 575) throw new Error('PG ' + NPG); const PG0 = new Int8Array(NPG * 24); PL.forEach((x, g) => PG0.set(x.v, g * 24)); const PGf = [signe(PG0, 1), signe(PG0, -1)];
let NG = 0, GRf = null; if (AVECGR) { const GL = [], vg = new Set(); for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
    for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.join(''); if (vg.has(s)) continue; vg.add(s); GL.push(Int8Array.from(POS, i => k[i])); }
  NG = GL.length; if (NG !== 221082) throw new Error('GR ' + NG); const G0 = new Int8Array(NG * 24); GL.forEach((v, g) => G0.set(v, g * 24)); GRf = [signe(G0, 1), signe(G0, -1)]; }
const LAGS = []; for (let L = 1; L <= 96; L++) if (POS.some(i => KV.has(i - L))) LAGS.push(L); if (LAGS.length !== 35) throw new Error('decalages ' + LAGS.length);
// test « fonction injective » a -> b sur les positions de U ; renvoie le nombre de valeurs distinctes, ou -1
const mA = new Int8Array(26), sA = new Int32Array(26), sB = new Int32Array(26); let stamp = 0;
function inj(a, b, U, nU) { stamp++; let d = 0; for (let j = 0; j < nU; j++) { const q = U[j], x = a[q], y = b[q]; if (sA[x] === stamp) { if (mA[x] !== y) return -1; } else { if (sB[y] === stamp) return -1; sA[x] = stamp; mA[x] = y; sB[y] = stamp; d++; } } return d; }
const LOTS = ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'B3', 'B4', 'B5', 'C1', 'C2', 'C3', 'C4', 'C5'].concat(AVECGR ? ['A6', 'B6', 'C6'] : []);
let tsv = 'lot\ttexte\tverifications\tcellules_coherentes\n', cel = 'lot\ttexte\ttableau\tL1\ts1\ty\ts2\tv\n', log = 'verif_w22a.js textes ' + T0 + '-' + T1 + ' de ' + FT + (AVECGR ? ' avec GR' : '') + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
const tmpA = new Int8Array(24), tmpB = new Int8Array(24), U = new Int32Array(24), U2 = new Int32Array(24), F1 = new Int8Array(24);
for (let t = T0; t <= T1 && t < TX.length; t++) { const txt = TX[t].t, LCid = Int8Array.from(POS, i => txt.charCodeAt(i) - 65), H = {}, NC = {}; for (const l of LOTS) { H[l] = new Array(25).fill(0); NC[l] = 0; }
  const ok = (lot, d, nU, tab, L1, s1, y, s2) => { if (d < 0) return; const v = nU - d; H[lot][v]++; if (v >= 3 || (TOUT && '123'.includes(lot[1]))) cel += [lot, TX[t].id, tab, L1, s1, y, s2, v].join('\t') + '\n'; };
  for (let tab = 0; tab < 2; tab++) { const al = AL[tab], R = Int8Array.from(txt, ch => al.indexOf(ch)), RC = Int8Array.from(POS, i => R[i]), AP = Int8Array.from(CL, ch => al.indexOf(ch));
    for (const L1 of LAGS) { let nU = 0; for (let q = 0; q < 24; q++) if (KV.has(POS[q] - L1)) U[nU++] = q;
      for (const s1 of [1, -1]) { const bP = new Int8Array(24), aC = new Int8Array(24);   // bP = A(C) + s1 x ; aC = A(P) + s1 x
        for (let j = 0; j < nU; j++) { const q = U[j], x = s1 * AP[KV.get(POS[q] - L1)]; bP[q] = m26(RC[q] + x); aC[q] = m26(AP[q] + x); }
        // aucun troisieme etage
        NC.A1++; ok('A1', inj(PLid, bP, U, nU), nU, tab, L1, s1, '-', 0); NC.B1++; ok('B1', inj(aC, LCid, U, nU), nU, tab, L1, s1, '-', 0); NC.C1++; ok('C1', inj(aC, RC, U, nU), nU, tab, L1, s1, '-', 0);
        // flux calcules : AC(L2) et AP2(L2)
        for (const s2 of [1, -1]) {
          for (let L2 = 1; L2 <= 96; L2++) { let n2 = 0; for (let j = 0; j < nU; j++) { const q = U[j]; if (POS[q] >= L2) { U2[n2++] = q; const y = m26(s2 * R[POS[q] - L2]); tmpB[q] = (bP[q] + y) % 26; F1[q] = (RC[q] + y) % 26; } }
            NC.A2++; ok('A2', inj(PLid, tmpB, U2, n2), n2, tab, L1, s1, 'AC' + L2, s2); NC.C2++; ok('C2', inj(aC, F1, U2, n2), n2, tab, L1, s1, 'AC' + L2, s2); }
          for (const L2 of LAGS) { let n2 = 0; for (let j = 0; j < nU; j++) { const q = U[j]; if (KV.has(POS[q] - L2)) { U2[n2++] = q; const y = m26(s2 * AP[KV.get(POS[q] - L2)]); tmpB[q] = (bP[q] + y) % 26; tmpA[q] = (aC[q] + y) % 26; F1[q] = (RC[q] + y) % 26; } }
            if (L1 < L2) { NC.A3++; ok('A3', inj(PLid, tmpB, U2, n2), n2, tab, L1, s1, 'AP' + L2, s2); NC.B3++; ok('B3', inj(tmpA, LCid, U2, n2), n2, tab, L1, s1, 'AP' + L2, s2); }
            NC.C3++; ok('C3', inj(aC, F1, U2, n2), n2, tab, L1, s1, 'AP' + L2, s2); }
          // flux enumeres : PG, RK, GR
          const fam = [['4', PGf[s2 === 1 ? 0 : 1], NPG, 'PG'], ['5', RKf[tab][s2 === 1 ? 0 : 1], NW, 'RK']].concat(AVECGR ? [['6', GRf[s2 === 1 ? 0 : 1], NG, 'GR']] : []);
          for (const [num, F, nf, nom] of fam) { NC['A' + num] += nf; NC['B' + num] += nf; NC['C' + num] += nf;
            for (let k = 0; k < nf; k++) { const off = k * 24; for (let j = 0; j < nU; j++) { const q = U[j], y = F[off + q]; let v = bP[q] + y; if (v >= 26) v -= 26; tmpB[q] = v; v = aC[q] + y; if (v >= 26) v -= 26; tmpA[q] = v; v = RC[q] + y; if (v >= 26) v -= 26; F1[q] = v; }
              let d = inj(PLid, tmpB, U, nU); if (d >= 0) ok('A' + num, d, nU, tab, L1, s1, nom + k, s2); d = inj(tmpA, LCid, U, nU); if (d >= 0) ok('B' + num, d, nU, tab, L1, s1, nom + k, s2); d = inj(aC, F1, U, nU); if (d >= 0) ok('C' + num, d, nU, tab, L1, s1, nom + k, s2); } } } } } }
  for (const l of LOTS) for (let v = 0; v < 25; v++) if (H[l][v]) tsv += [l, TX[t].id, v, H[l][v]].join('\t') + '\n';
  log += TX[t].id + ' (' + Math.round((Date.now() - t0) / 1000) + ' s) : ' + LOTS.map(l => l + ' ' + NC[l] + ' cellules, coherentes ' + H[l].reduce((x, y) => x + y, 0) + ' [' + H[l].map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') + ']').join(' ; ') + '\n';
  fs.writeFileSync(PRE + '_cnt.tsv', tsv); fs.writeFileSync(PRE + '_cellules.tsv', cel); fs.writeFileSync(PRE + '_log.txt', log); }
log += 'duree ' + Math.round((Date.now() - t0) / 1000) + ' s\n'; fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log.length > 6000 ? log.slice(0, 3000) + '\n...\n' + log.slice(-2500) : log);
