// work/W21-V/verif_d1_c.js : session principale, vague 21. Recomptage A PART des lots « masque libre + un ou deux flux
// enumeres, sans autocle » de W21-B (D1c, D1d) sous l'hypothese d'une lettre perdue ou ajoutee dans la gravure.
// Adapte de MON recomptage de la vague 18 (work/W18-A/verif_principale.js, partie jointures) ; aucun code du sous-agent.
// Hypothese : lettre i en face de lettre i ; tableau std ou KRYPTOS, A(x) = rang de x ; flux x, y lus a l'indice vrai
//   idx = i (bloc 1), i + delta (bloc 2, positions gravees 63-73) ; les lettres claires et chiffrees restent a la position i.
//   RK = fenetre de 97 lettres de work/W6-R/textes.txt (17 430 distinctes) ; GR = flux Gromark (221 082) ;
//   PG = d*floor(idx/q), q 2-26, d 1-25, dedoublonne sur les 24 indices lus.
//   (P) mu(P_i) = A(C_i) + s1 x + s2 y   (lettre claire -> valeur, injective)
//   (C) C_i = mu(A(P_i) + s1 x + s2 y)   (valeur -> lettre chiffree, injective)
//   (M) mu(A(P_i) + s1 x) = A(C_i) + s2 y (valeur -> valeur, injective) ; lot L5_M_XY : x de la famille X, y de la famille Y.
// Lots recomptes : L0 (P) et (C) a UN flux RK, GR, PG (enumeration directe) ; L0_P_RKRK2070 (= E59 C5 : paires de fenetres
//   des textes K1-K3) ; L1_P_RKRK, L2_P_GRRK, L2_P_GRGR, L3_C_RKRK, L3_C_GRRK, L3_C_GRGR (jointure sur les egalites entre
//   positions de meme lettre) ; L5_M_RKRK, RKGR, GRRK, GRGR (jointure sur la partition des 24 positions).
// Non recompte : les lots a deux flux dont un PG (L4, L5 avec PG), les lectures.
// Usage   : node work/W21-V/verif_d1_c.js <0|1|-1> [fichier de textes "id<TAB>texte" [prefixe de sortie]]
//           sans fichier : K4 + 20 melanges (work/W13-K/textes_nul.txt) et comparaison aux resumes du sous-agent
//           (delta 0 : work/W18-A/res ; delta -1 : work/W21-B/res_d1c_j25 ; delta +1 : work/W21-B/res_d1c_j26).
// Sortie  : <prefixe>.txt (defaut work/W21-V/d1c_delta<delta>.txt) : cellules coherentes par lot et par texte.
'use strict';
const fs = require('fs');
const DELTA = parseInt(process.argv[2], 10), FT0 = process.argv[3], TEM = !!FT0, FT = FT0 || 'work/W13-K/textes_nul.txt';
if (![0, 1, -1].includes(DELTA)) { console.error('usage : node verif_d1_c.js <0|1|-1> [textes [prefixe]]'); process.exit(2); }
const PRE = process.argv[4] || 'work/W21-V/d1c_delta' + DELTA, N = 97, t0 = Date.now(), sec = () => Math.round((Date.now() - t0) / 1000) + ' s';
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const J0 = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const pairs = J0.pairs.slice().sort((a, b) => a.pos - b.pos), POS = pairs.map(p => p.pos), CL = pairs.map(p => p.p), IDX = POS.map(i => i >= 63 ? i + DELTA : i);
const TX = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (POS.length !== 24 || (!TEM && (TX.length !== 21 || TX[0].t !== J0.K4))) throw new Error('donnees');
const NT = TX.length, lignes = [], out = s => lignes.push(s);
// ---- catalogues, lus aux indices IDX
const WS = [], W7 = [], vus = new Set(), K13 = new Set(['pt:K1', 'pt:K2eng', 'pt:K2cor', 'pt:K3', 'ct:K1', 'ct:K2', 'ct:K3']);
for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''), dedans = K13.has(f[0].replace(/\|rev$/, ''));
  for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); WS.push(s); W7.push(dedans); } }
const lettre = (s, i) => i < s.length ? s[i] : 'A';
const NW = WS.length, RK = AL.map(a => { const fl = new Int8Array(NW * 24); WS.forEach((s, w) => { for (let q = 0; q < 24; q++) fl[w * 24 + q] = a.indexOf(lettre(s, IDX[q])); }); return fl; });
const i7 = []; W7.forEach((d, w) => { if (d) i7.push(w); }); const N7 = i7.length, RK7 = RK.map(fl => { const g = new Int8Array(N7 * 24); i7.forEach((w, j) => { for (let q = 0; q < 24; q++) g[j * 24 + q] = fl[w * 24 + q]; }); return g; });
const GL = [], vg = new Set(); let brut = 0;
for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N + 2); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
  for (let n = L; n < N + 2; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; brut++; const s = k.subarray(0, N).join(''); if (vg.has(s)) continue; vg.add(s); GL.push(Int8Array.from(IDX, i => k[i])); }
const NG = GL.length, GR = new Int8Array(NG * 24); GL.forEach((v, g) => GR.set(v, g * 24));
const PL = [], vp = new Set(); for (let q = 2; q <= 26; q++) for (let d = 1; d <= 25; d++) { const v = Int8Array.from(IDX, i => (d * Math.floor(i / q)) % 26), k = v.join(','); if (vp.has(k)) continue; vp.add(k); PL.push(v); }
const NPG = PL.length, PG = new Int8Array(NPG * 24); PL.forEach((v, g) => PG.set(v, g * 24));
out('verif_d1_c.js delta=' + DELTA + ' textes=' + FT + ' -- ' + new Date().toLocaleString('fr-FR'));
out('Catalogues : fenetres ' + NW + ' (attendu 17430), dont textes K1-K3 ' + N7 + ' (attendu 2070) ; Gromark ' + brut + ' engendres, ' + NG + ' distincts (attendu 222200 et 221082) ; progressives ' + NPG); out('');
const PLid = Int8Array.from(CL, ch => ch.charCodeAt(0) - 65), AP = AL.map(a => Int8Array.from(CL, ch => a.indexOf(ch)));
const CId = TX.map(x => Int8Array.from(POS, i => x.t.charCodeAt(i) - 65)), RC = TX.map(x => AL.map(a => Int8Array.from(POS, i => a.indexOf(x.t[i]))));
const mA = new Int8Array(26), sA = new Int32Array(26), sB = new Int32Array(26); let stamp = 0;
function bij(a, b) { stamp++; for (let q = 0; q < 24; q++) { const x = a[q], y = b[q]; if (sA[x] === stamp) { if (mA[x] !== y) return false; } else { if (sB[y] === stamp) return false; sA[x] = stamp; mA[x] = y; sB[y] = stamp; } } return true; }
function aretes(ids) { const last = new Map(), E = []; for (let q = 0; q < 24; q++) { if (last.has(ids[q])) E.push([last.get(ids[q]), q]); last.set(ids[q], q); } return E; }
function table(fl, n, E) { const m = new Map(), buf = new Array(E.length); for (let y = 0; y < n; y++) for (let s = 0; s < 2; s++) { for (let e = 0; e < E.length; e++) { const dv = fl[y * 24 + E[e][0]] - fl[y * 24 + E[e][1]]; buf[e] = m26(s ? -dv : dv); } const k = String.fromCharCode.apply(null, buf), v = m.get(k); if (v === undefined) m.set(k, [y * 2 + s]); else v.push(y * 2 + s); } return m; }
const val = new Int8Array(24); let cand = 0;
function sonde(flX, nX, E, bvec, tbl, flY, memeFamille, socle, a, b) { let c = 0; const buf = new Array(E.length);
  for (let x = 0; x < nX; x++) for (let s1 = 0; s1 < 2; s1++) { for (let e = 0; e < E.length; e++) { const dx = flX[x * 24 + E[e][0]] - flX[x * 24 + E[e][1]]; buf[e] = m26(-bvec[e] - (s1 ? -dx : dx)); }
    const hits = tbl.get(String.fromCharCode.apply(null, buf)); if (hits === undefined) continue;
    for (const h of hits) { const y = h >> 1, s2 = h & 1; if (memeFamille && !(x < y)) continue; cand++;
      for (let q = 0; q < 24; q++) val[q] = m26(socle[q] + (s1 ? -1 : 1) * flX[x * 24 + q] + (s2 ? -1 : 1) * flY[y * 24 + q]);
      if (a === null ? bij(val, b) : bij(a, val)) c++; } } return c; }
const LOTS = ['L0_P_RK', 'L0_P_GR', 'L0_P_PG', 'L0_C_RK', 'L0_C_GR', 'L0_C_PG', 'L0_P_RKRK2070', 'L1_P_RKRK', 'L2_P_GRRK', 'L2_P_GRGR', 'L3_C_RKRK', 'L3_C_GRRK', 'L3_C_GRGR', 'L5_M_RKRK', 'L5_M_RKGR', 'L5_M_GRRK', 'L5_M_GRGR'];
const J = {}; for (const k of LOTS) J[k] = new Array(NT).fill(0);
// ---------- L0 : un seul flux, enumeration directe ----------
for (let tab = 0; tab < 2; tab++) for (let t = 0; t < NT; t++) { const rc = RC[t][tab], ap = AP[tab];
  for (const [nom, fl, n] of [['RK', RK[tab], NW], ['GR', GR, NG], ['PG', PG, NPG]]) for (let x = 0; x < n; x++) for (let s = 0; s < 2; s++) { const sg = s ? -1 : 1;
    for (let q = 0; q < 24; q++) val[q] = m26(rc[q] + sg * fl[x * 24 + q]); if (bij(PLid, val)) J['L0_P_' + nom][t]++;
    for (let q = 0; q < 24; q++) val[q] = m26(ap[q] + sg * fl[x * 24 + q]); if (bij(val, CId[t])) J['L0_C_' + nom][t]++; } }
out('L0 (un flux) : fait ; ' + sec());
// ---------- (P) : egalites entre positions de meme lettre claire ----------
{ const EP = aretes(PLid), TGR = table(GR, NG, EP);
  for (let tab = 0; tab < 2; tab++) { const TRK = table(RK[tab], NW, EP), TRK7 = table(RK7[tab], N7, EP);
    for (let t = 0; t < NT; t++) { const rc = RC[t][tab], bv = EP.map(e => rc[e[0]] - rc[e[1]]);
      J.L0_P_RKRK2070[t] += sonde(RK7[tab], N7, EP, bv, TRK7, RK7[tab], true, rc, PLid, null);
      J.L1_P_RKRK[t] += sonde(RK[tab], NW, EP, bv, TRK, RK[tab], true, rc, PLid, null);
      J.L2_P_GRRK[t] += sonde(RK[tab], NW, EP, bv, TGR, GR, false, rc, PLid, null);
      J.L2_P_GRGR[t] += sonde(GR, NG, EP, bv, TGR, GR, true, rc, PLid, null); } }
  out('(P) : ' + EP.length + ' egalites par cellule ; candidats passes au test complet : ' + cand + ' ; ' + sec()); }
// ---------- (C) : egalites entre positions de meme lettre chiffree ----------
{ cand = 0; const ne = [];
  for (let t = 0; t < NT; t++) { const EC = aretes(CId[t]); ne.push(EC.length); const TGR = table(GR, NG, EC);
    for (let tab = 0; tab < 2; tab++) { const ap = AP[tab], bv = EC.map(e => ap[e[0]] - ap[e[1]]), TRK = table(RK[tab], NW, EC);
      J.L3_C_RKRK[t] += sonde(RK[tab], NW, EC, bv, TRK, RK[tab], true, ap, null, CId[t]);
      J.L3_C_GRRK[t] += sonde(RK[tab], NW, EC, bv, TGR, GR, false, ap, null, CId[t]);
      J.L3_C_GRGR[t] += sonde(GR, NG, EC, bv, TGR, GR, true, ap, null, CId[t]); } }
  out('(C) : egalites par texte : ' + ne.join(' ') + ' ; candidats passes au test complet : ' + cand + ' ; ' + sec()); }
// ---------- (M) : meme partition des 24 positions des deux cotes ----------
{ const lab = new Int8Array(26), sl = new Int32Array(26), code = new Array(24); let st = 0;
  function sig(socle, fl, off, s) { st++; let n = 0; for (let q = 0; q < 24; q++) { const v = m26(socle[q] + (s ? -1 : 1) * fl[off + q]); if (sl[v] !== st) { sl[v] = st; lab[v] = n++; } code[q] = lab[v]; } return String.fromCharCode.apply(null, code); }
  for (let tab = 0; tab < 2; tab++) { const fam = [[RK[tab], NW], [GR, NG]].map(([fl, n]) => { const S = new Array(n * 2), M = new Map(); for (let x = 0; x < n; x++) for (let s = 0; s < 2; s++) { const k = sig(AP[tab], fl, x * 24, s); S[x * 2 + s] = k; M.set(k, (M.get(k) || 0) + 1); } return { S, M }; });
    for (let t = 0; t < NT; t++) { const rc = RC[t][tab];
      for (let y = 0; y < NW; y++) for (let s = 0; s < 2; s++) { const k = sig(rc, RK[tab], y * 24, s); J.L5_M_RKRK[t] += (fam[0].M.get(k) || 0) - (fam[0].S[y * 2] === k ? 1 : 0) - (fam[0].S[y * 2 + 1] === k ? 1 : 0); J.L5_M_GRRK[t] += fam[1].M.get(k) || 0; }
      for (let y = 0; y < NG; y++) for (let s = 0; s < 2; s++) { const k = sig(rc, GR, y * 24, s); J.L5_M_GRGR[t] += (fam[1].M.get(k) || 0) - (fam[1].S[y * 2] === k ? 1 : 0) - (fam[1].S[y * 2 + 1] === k ? 1 : 0); J.L5_M_RKGR[t] += fam[0].M.get(k) || 0; } } }
  out('(M) : jointures faites ; ' + sec()); out(''); }
// ---------- rendu ----------
if (TEM) { out('Cellules coherentes par temoin (' + TX.map(x => x.id).join(' ') + ') :'); for (const lot of LOTS) out('  ' + lot + ' : ' + J[lot].join(' ')); }
else { const dir = DELTA === 0 ? 'work/W18-A/res/' : DELTA === -1 ? 'work/W21-B/res_d1c_j25/' : 'work/W21-B/res_d1c_j26/'; let okN = 0, koN = 0, abs = 0;
  out('Cellules coherentes par texte (K4 puis M01-M20), comparees aux resumes de ' + dir);
  for (const lot of LOTS) { const moi = J[lot], sh = moi.slice(1); let verdict;
    if (!fs.existsSync(dir + lot + '_resume.txt')) { verdict = 'pas de resume du sous-agent'; abs++; }
    else { const l = fs.readFileSync(dir + lot + '_resume.txt', 'utf8').split(/\r?\n/).find(x => x.startsWith('coherentes par texte')), a = l.split(':')[1].trim().split(/\s+/).map(Number); let same = 0; for (let t = 0; t < NT; t++) if (a[t] === moi[t]) same++;
      verdict = 'textes identiques au sous-agent : ' + same + ' sur ' + NT + (same === NT ? '' : '   <-- ECART (lui : ' + a.join(' ') + ')'); if (same === NT) okN++; else koN++; }
    out('  ' + lot + ' : K4 ' + moi[0] + ', melanges ' + Math.min(...sh) + ' a ' + Math.max(...sh) + ' (somme ' + sh.reduce((x, y) => x + y, 0) + ') ; ' + verdict); }
  out(''); out('Bilan : ' + okN + ' lots identiques, ' + koN + ' avec ecart, ' + abs + ' sans resume. Duree : ' + sec()); }
fs.writeFileSync(PRE + '.txt', lignes.join('\n') + '\n'); console.log(lignes.join('\n'));
