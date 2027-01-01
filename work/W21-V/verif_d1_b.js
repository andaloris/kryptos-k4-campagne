// work/W21-V/verif_d1_b.js : session principale, vague 21. Recomptage A PART de la premiere partie de W21-A, lots L2 et L3 :
// E58 B6 (une cle libre + deux fenetres de la sculpture), E60 G3 (cle + Gromark + fenetre) et G4 (cle + deux Gromark)
// avec une lettre perdue ou ajoutee dans la gravure (modele « decalage d'indice »). Adapte de mes recomptages
// work/W17-B/verif_principale.js et work/W18-B/verif_principale.js (aucun code du sous-agent).
// Hypothese : d[i] = k[x mod p] + s1[x] + s2[x] (mod 26), p 1-20, x = i (bloc 1, 21-33) ou i + delta (bloc 2, 63-73) ;
//   delta = +1 (lettre omise, jeu 26), -1 (lettre en trop, jeu 25), 0 (regression). 4 flux (std/KRYPTOS, c-p/c+p).
//   RK(w) = +/- rang de la lettre x de la fenetre w (17 430 fenetres distinctes de work/W6-R/textes.txt) ;
//   GR = +/- chiffre x d'un flux Gromark (amorce 2-5 chiffres, 2 regles ; 221 082 flux distincts sur 97 termes).
//   B6 {RK,RK} et G4 {GR,GR} : deux flux distincts, signes ++ et -- (paires non ordonnees), +- (paires ordonnees) ; G3 {GR,RK}.
//   Coherent si e = d - s1 - s2 est constant sur chaque rang de cle ; verifications v = nombre de paires de positions
//   consecutives d'un meme rang (rang = x mod p).
// Usage   : node work/W21-V/verif_d1_b.js <delta> <lots, ex. B6,G3,G4> [fichier de textes [prefixe]]
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt, work/W6-R/textes.txt ; pour delta = 0 :
//           work/W17-B/k4_B6_cnt.tsv, work/W18-B/k4_G3_cnt.tsv, work/W18-B/k4_G4_cnt.tsv (regression).
// Sorties : <prefixe>_delta<delta>_<lots>_cnt.tsv (lot, delta, texte, verifications, systemes coherents) et ..._log.txt.
//           Prefixe par defaut : work/W21-V/d1b.
'use strict';
const fs = require('fs');
const DELTA = parseInt(process.argv[2], 10), LOTS = (process.argv[3] || '').split(',').filter(x => x);
if (![0, 1, -1].includes(DELTA) || !LOTS.length) { console.error('usage : node verif_d1_b.js <0|1|-1> <lots> [textes [prefixe]]'); process.exit(2); }
const FT = process.argv[4] || 'work/W13-K/textes_nul.txt', TEM = !!process.argv[4];
const PRE = (process.argv[5] || 'work/W21-V/d1b') + '_delta' + DELTA, t0 = Date.now(), N = 97;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const KNOWN = new Array(N).fill(null); J.pairs.forEach(p => { KNOWN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
const IDX = POS.map(i => i >= 63 ? i + DELTA : i);
const TX = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (POS.length !== 24 || (!TEM && (TX.length !== 21 || TX[0].t !== J.K4))) throw new Error('donnees');
const NT = TX.length;
const RC = TX.map(x => AL.map(a => Array.from(x.t, ch => a.indexOf(ch)))), RP = AL.map(a => KNOWN.map(ch => ch ? a.indexOf(ch) : -1));
const dval = (t, dv, i) => RC[t][dv >> 1][i] + ((dv & 1) ? 1 : -1) * RP[dv >> 1][i];
// fenetres distinctes : WR[a][w] = rangs aux 24 indices IDX
const WR = [[], []]; { const vues = new Set();
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (vues.has(sub)) continue; vues.add(sub); for (let a = 0; a < 2; a++) WR[a].push(Int8Array.from(IDX, i => AL[a].indexOf(sub[i]))); } } }
const NW = WR[0].length;
// flux Gromark distincts : G[w] = chiffres aux 24 indices IDX
const G = []; let brut = 0; { const vus = new Set();
  for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
    for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; brut++; const s = k.join(''); if (vus.has(s)) continue; vus.add(s); G.push(Int8Array.from(IDX, i => k[i])); } }
const NG = G.length;
// paires de positions consecutives d'un meme rang (indices dans POS)
function pairesDe(p) { const last = new Map(), A = [], B = []; for (let k = 0; k < 24; k++) { const r = IDX[k] % p; if (last.has(r)) { A.push(last.get(r)); B.push(k); } last.set(r, k); } return { v: A.length, A, B }; }
// table d'une famille de flux F (tableau de Int8Array) indexee par les differences sur les min(v,6) premieres paires ; toujours des listes
function construit(pr, F) { const kk = Math.min(pr.v, 6), m = new Map();
  for (let w = 0; w < F.length; w++) { const x = F[w]; let key = 0, mul = 1; for (let k = 0; k < kk; k++) { key += ((x[pr.A[k]] - x[pr.B[k]] + 26) % 26) * mul; mul *= 26; } const l = m.get(key); if (l) l.push(w); else m.set(key, [w]); } return m; }
function cherche(pr, F, map, tr, sauf) { const v = pr.v, kk = Math.min(v, 6); let key = 0, mul = 1; for (let k = 0; k < kk; k++) { key += tr[k] * mul; mul *= 26; }
  const r = map.get(key); if (!r) return 0; let n = 0;
  for (const w of r) { if (w === sauf) continue; const x = F[w]; let ok = true; for (let k = 6; k < v; k++) if ((x[pr.A[k]] - x[pr.B[k]] + 26) % 26 !== tr[k]) { ok = false; break; } if (ok) n++; } return n; }
const nouveau = () => TX.map(() => new Array(25).fill(0));
let tsv = 'lot\tdelta\ttexte\tverifs\tcoherents\n', log = 'verif_d1_b.js delta=' + DELTA + ' lots=' + LOTS.join(',') + ' textes=' + FT + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
log += 'fenetres distinctes ' + NW + ' (attendu 17430) ; flux Gromark ' + brut + ' engendres, ' + NG + ' distincts (attendu 222200 et 221082)\n';
log += 'verifications par periode : ' + Array.from({ length: 20 }, (_, i) => (i + 1) + ':' + pairesDe(i + 1).v).join(' ') + '\n';
function rend(lot, cnt, nsys, n6) {
  for (let t = 0; t < NT; t++) for (let v = 1; v < 25; v++) if (cnt[t][v]) tsv += [lot, DELTA, TX[t].id, v, cnt[t][v]].join('\t') + '\n';
  const haut = (t, v0) => cnt[t].slice(v0).reduce((x, y) => x + y, 0), m6 = [], m8 = []; for (let t = 1; t < NT; t++) { m6.push(haut(t, 6)); m8.push(haut(t, 8)); }
  log += lot + ' : systemes par texte a 1 verification ou plus ' + nsys + ', a 6 ou plus ' + n6 + ' (' + Math.round((Date.now() - t0) / 1000) + ' s)\n';
  if (TEM) { for (let t = 0; t < NT; t++) log += '    temoin ' + TX[t].id + ' : ' + (cnt[t].map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') || 'rien') + '\n'; return; }
  log += '    K4 par nombre de verifications : ' + (cnt[0].map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') || 'aucun systeme coherent') + '\n';
  log += '    a 6 ou plus : K4 ' + haut(0, 6) + ' ; melanges ' + m6.join(',') + '\n    a 8 ou plus : K4 ' + haut(0, 8) + ' ; melanges ' + m8.join(',') + '\n';
  if (DELTA === 0) { const fa = (lot === 'B6' ? 'work/W17-B/' : 'work/W18-B/') + 'k4_' + lot + '_cnt.tsv', ag = new Map();
    for (const ln of fs.readFileSync(fa, 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f.length > 5 && f[1] === '0' && f[2] === lot) ag.set(f[0], f.slice(3).map(Number)); }
    let same = 0, diff = 0; for (let t = 0; t < NT; t++) { const a = ag.get(TX[t].id); let ok = !!a; if (a) for (let v = 1; v < 25; v++) if ((a[v] || 0) !== cnt[t][v]) ok = false; if (ok) same++; else diff++; }
    log += '    regression delta = 0 contre ' + fa + ' : histogrammes identiques ' + same + ' textes sur ' + NT + ', ecarts ' + diff + '\n'; }
}
const dd = new Int32Array(24), t1 = new Int32Array(24), t2 = new Int32Array(24), t3 = new Int32Array(24);
// ---------- B6 : deux fenetres ----------
if (LOTS.includes('B6')) { const cnt = nouveau(); let nsys = 0, n6 = 0; const paires = NW * (NW - 1);
  for (let p = 1; p <= 20; p++) { const pr = pairesDe(p), v = pr.v; if (!v) continue; nsys += 2 * paires * 4; if (v >= 6) n6 += 2 * paires * 4;
    for (let a = 0; a < 2; a++) { const Wa = WR[a], map = construit(pr, Wa), R = new Int8Array(NW * v); for (let w = 0; w < NW; w++) { const x = Wa[w]; for (let k = 0; k < v; k++) R[w * v + k] = (x[pr.A[k]] - x[pr.B[k]] + 26) % 26; }
      for (let t = 0; t < NT; t++) for (let dl = 0; dl < 2; dl++) { const dv = 2 * a + dl; for (let k = 0; k < v; k++) dd[k] = m26(dval(t, dv, POS[pr.A[k]]) - dval(t, dv, POS[pr.B[k]]));
        let npp = 0, nmm = 0, npm = 0;
        for (let w = 0; w < NW; w++) { const o = w * v; for (let k = 0; k < v; k++) { const r = R[o + k]; t1[k] = (dd[k] - r + 26) % 26; t2[k] = (52 - dd[k] - r) % 26; t3[k] = (r - dd[k] + 26) % 26; }
          npp += cherche(pr, Wa, map, t1, w); nmm += cherche(pr, Wa, map, t2, w); npm += cherche(pr, Wa, map, t3, w); }
        cnt[t][v] += npp / 2 + nmm / 2 + npm; } } }
  rend('B6', cnt, nsys, n6); }
// ---------- G3 {GR,RK} et G4 {GR,GR} ----------
if (LOTS.includes('G3') || LOTS.includes('G4')) { const c3 = nouveau(), c4 = nouveau(); let n3 = 0, n4 = 0, m3 = 0, m4 = 0; const f3 = LOTS.includes('G3'), f4 = LOTS.includes('G4');
  for (let p = 1; p <= 20; p++) { const pr = pairesDe(p), v = pr.v; if (!v) continue;
    n3 += NG * NW * 16; n4 += NG * (NG - 1) * 2 * 4; if (v >= 6) { m3 += NG * NW * 16; m4 += NG * (NG - 1) * 2 * 4; }
    const map = construit(pr, G), R = new Int8Array(NG * v); for (let w = 0; w < NG; w++) { const x = G[w]; for (let k = 0; k < v; k++) R[w * v + k] = (x[pr.A[k]] - x[pr.B[k]] + 26) % 26; }
    for (let t = 0; t < NT; t++) for (let dv = 0; dv < 4; dv++) { const a = dv >> 1, Wa = WR[a]; for (let k = 0; k < v; k++) dd[k] = m26(dval(t, dv, POS[pr.A[k]]) - dval(t, dv, POS[pr.B[k]]));
      if (f3) { let n = 0; for (let w = 0; w < NW; w++) { const x = Wa[w]; for (let s2 = 0; s2 < 2; s2++) { for (let k = 0; k < v; k++) { const r = (x[pr.A[k]] - x[pr.B[k]] + 26) % 26, y = (dd[k] + (s2 === 0 ? 26 - r : r)) % 26; t1[k] = y; t2[k] = (26 - y) % 26; } n += cherche(pr, G, map, t1, -1) + cherche(pr, G, map, t2, -1); } }
        c3[t][v] += n; }
      if (f4) { let npp = 0, nmm = 0, npm = 0; for (let w = 0; w < NG; w++) { const o = w * v; for (let k = 0; k < v; k++) { const r = R[o + k]; t1[k] = (dd[k] - r + 26) % 26; t2[k] = (52 - dd[k] - r) % 26; t3[k] = (r - dd[k] + 26) % 26; }
          npp += cherche(pr, G, map, t1, w); nmm += cherche(pr, G, map, t2, w); npm += cherche(pr, G, map, t3, w); }
        c4[t][v] += npp / 2 + nmm / 2 + npm; } } }
  if (f3) rend('G3', c3, n3, m3); if (f4) rend('G4', c4, n4, m4); }
log += 'Duree : ' + Math.round((Date.now() - t0) / 1000) + ' s\n';
const suf = '_' + LOTS.join('');
fs.writeFileSync(PRE + suf + '_cnt.tsv', tsv); fs.writeFileSync(PRE + suf + '_log.txt', log); process.stdout.write(log);
