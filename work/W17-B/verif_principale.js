// W17-B : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent).
// Usage : node verif_principale.js > verif_principale.txt   (un fil, une a trois minutes)
// Hypothese rejouee : d[i] = k[i mod p] + s1[i] + s2[i] (mod 26), une cle periodique libre (p 1-20) et deux flux enumeres, meme
//   tableau, 4 flux (std c-p, std c+p, KRYPTOS c-p, KRYPTOS c+p), jeu de base (24 lettres), K4 et les 20 melanges de
//   ../W13-K/textes_nul.txt. Flux : AC(L, signe) = +/- rang(C[i-L]), utilisable si i >= L ; AP(L, signe) = +/- rang(P[i-L]),
//   utilisable si i et i-L sont connues ; RK(w, signe) = +/- rang de la lettre i de la fenetre w (17 430 fenetres distinctes de
//   ../W6-R/textes.txt). Lots : B1 {AC,AC} L1 < L2 ; B2 {AC,RK} ; B3 {AC,AP} ; B4 {AP,AP} L1 < L2 ; B5 {AP,RK} ;
//   B6 {RK,RK} : deux fenetres distinctes, signes ++ et -- (paires non ordonnees), +- (paires ordonnees).
// Methode : un systeme est coherent si e = d - s1 - s2 est constant sur chaque rang de cle ; verifications v = equations
//   utilisables - rangs touches = nombre de paires de positions consecutives d'un meme rang. B1, B3, B4 : essai direct.
//   B2, B5, B6 : table des fenetres indexee par leurs differences sur ces paires (6 premieres, puis verification complete).
// Sortie : par lot, nombre de systemes a au moins 1 et au moins 6 verifications, et comparaison texte par texte de
//   l'histogramme des systemes coherents par nombre de verifications avec k4_<lot>_cnt.tsv du sous-agent (jeu 0).
'use strict';
const fs = require('fs'), path = require('path');
const DIR = __dirname, t0 = Date.now(), N = 97;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const out = s => console.log(s), m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'W6-F', 'jeux.json'), 'utf8'));
const KNOWN = new Array(N).fill(null); J.pairs.forEach(p => { KNOWN[p.pos] = p.p; });
const POS = [], IDXPOS = new Array(N).fill(-1); for (let i = 0; i < N; i++) if (KNOWN[i]) { IDXPOS[i] = POS.length; POS.push(i); }
const TX = fs.readFileSync(path.join(DIR, '..', 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (POS.length !== 24 || TX.length !== 21 || TX[0].t !== J.K4) throw new Error('donnees');
const NT = TX.length, connue = i => i >= 0 && !!KNOWN[i];
const RC = TX.map(x => AL.map(a => Array.from(x.t, ch => a.indexOf(ch)))), RP = AL.map(a => KNOWN.map(ch => ch ? a.indexOf(ch) : -1));
const dval = (t, dv, i) => RC[t][dv >> 1][i] + ((dv & 1) ? 1 : -1) * RP[dv >> 1][i];
// fenetres distinctes de la sculpture : WR[a][w] = rangs aux 24 positions connues
const WR = [[], []]; { const vues = new Set();
  for (const ln of fs.readFileSync(path.join(DIR, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (vues.has(sub)) continue; vues.add(sub); for (let a = 0; a < 2; a++) WR[a].push(Int8Array.from(POS, i => AL[a].indexOf(sub[i]))); } } }
const NW = WR[0].length;
function pairesDe(pos, p) { const last = new Map(), A = [], B = []; for (const i of pos) { const r = i % p, k = IDXPOS[i]; if (last.has(r)) { A.push(last.get(r)); B.push(k); } last.set(r, k); } return { v: A.length, A, B }; }
const nouveau = () => TX.map(() => new Array(25).fill(0));
function compare(lot, cnt, nsys, n6) {
  const ag = new Map(); for (const ln of fs.readFileSync(path.join(DIR, 'k4_' + lot + '_cnt.tsv'), 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f.length > 5 && f[1] === '0' && f[2] === lot) ag.set(f[0], f.slice(3).map(Number)); }
  let same = 0, diff = 0; const ex = [];
  for (let t = 0; t < NT; t++) { const a = ag.get(TX[t].id); let ok = !!a; if (a) for (let v = 1; v < 25; v++) if ((a[v] || 0) !== cnt[t][v]) ok = false; if (ok) same++; else { diff++; if (ex.length < 3) ex.push(TX[t].id + ' ici ' + cnt[t].slice(1, 9).join(',') + ' ; sous-agent ' + (a ? a.slice(1, 9).join(',') : 'absent')); } }
  const haut = t => cnt[t].slice(6).reduce((x, y) => x + y, 0), mel = []; for (let t = 1; t < NT; t++) mel.push(haut(t));
  out(lot + ' : systemes par texte a 1 verification ou plus ' + nsys + ', a 6 ou plus ' + n6 + ' (colonne du sous-agent : ' + (ag.get('K4') || ['?'])[0] + ') ; histogrammes identiques ' + same + ' textes sur ' + NT + ', ecarts ' + diff);
  for (const e of ex) out('    ECART ' + e);
  out('    K4 par nombre de verifications : ' + (cnt[0].map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') || 'aucun systeme coherent') + ' ; coherents a 6 ou plus : K4 ' + haut(0) + ', melanges ' + Math.min(...mel) + ' a ' + Math.max(...mel) + ' (somme ' + mel.reduce((x, y) => x + y, 0) + ')');
}
out('Recomptage W17-B par la session principale -- ' + new Date().toLocaleString('fr-FR'));
out('Fenetres distinctes de la sculpture : ' + NW + ' (attendu 17430)'); out('');

// ---------- B1, B3, B4 : essai direct ----------
for (const lot of ['B1', 'B3', 'B4']) { const cnt = nouveau(), e = new Int32Array(24); let nsys = 0, n6 = 0; const LL = [];
  if (lot === 'B3') { for (let L1 = 1; L1 <= 96; L1++) for (let L2 = 1; L2 <= 96; L2++) LL.push([L1, L2]); } else for (let L2 = 2; L2 <= 96; L2++) for (let L1 = 1; L1 < L2; L1++) LL.push([L1, L2]);
  for (const [L1, L2] of LL) { const pos = POS.filter(i => lot === 'B1' ? i >= L2 : lot === 'B3' ? (i >= L1 && connue(i - L2)) : (connue(i - L1) && connue(i - L2))); if (pos.length < 2) continue;
    const PP = []; for (let p = 1; p <= 20; p++) { const pr = pairesDe(pos, p); if (pr.v) PP.push(pr); } if (!PP.length) continue; const h = PP.filter(x => x.v >= 6).length;
    for (const s1 of [1, -1]) for (const s2 of [1, -1]) for (let dv = 0; dv < 4; dv++) { nsys += PP.length; n6 += h; const a = dv >> 1;
      for (let t = 0; t < NT; t++) { for (const i of pos) e[IDXPOS[i]] = dval(t, dv, i) - s1 * (lot === 'B4' ? RP[a][i - L1] : RC[t][a][i - L1]) - s2 * (lot === 'B1' ? RC[t][a][i - L2] : RP[a][i - L2]);
        for (const pr of PP) { let ok = true; for (let k = 0; k < pr.v; k++) if ((e[pr.A[k]] - e[pr.B[k]]) % 26 !== 0) { ok = false; break; } if (ok) cnt[t][pr.v]++; } } } }
  compare(lot, cnt, nsys, n6); }

// ---------- table des fenetres ----------
function construit(pr, a) { const v = pr.v, kk = Math.min(v, 6), m = new Map(), Wa = WR[a];
  for (let w = 0; w < NW; w++) { const x = Wa[w]; let key = 0, mul = 1; for (let k = 0; k < kk; k++) { key += ((x[pr.A[k]] - x[pr.B[k]] + 26) % 26) * mul; mul *= 26; }
    if (v <= 6) m.set(key, (m.get(key) || 0) + 1); else { const l = m.get(key); if (l) l.push(w); else m.set(key, [w]); } } return m; }
function cherche(pr, a, map, tr, sauf) { const v = pr.v, kk = Math.min(v, 6); let key = 0, mul = 1; for (let k = 0; k < kk; k++) { key += tr[k] * mul; mul *= 26; }
  const r = map.get(key); if (!r) return 0; if (v <= 6) return r; let n = 0; const Wa = WR[a];
  for (const w of r) { if (w === sauf) continue; const x = Wa[w]; let ok = true; for (let k = 6; k < v; k++) if ((x[pr.A[k]] - x[pr.B[k]] + 26) % 26 !== tr[k]) { ok = false; break; } if (ok) n++; } return n; }

// ---------- B2 et B5 : un flux calcule + une fenetre ----------
for (const lot of ['B2', 'B5']) { const cnt = nouveau(), e = new Int32Array(24), tr = new Int32Array(24), b = new Int32Array(24); let nsys = 0, n6 = 0; const groupes = new Map();
  for (let L = 1; L <= 96; L++) { const pos = POS.filter(i => lot === 'B2' ? i >= L : connue(i - L)); if (pos.length < 2) continue; const key = pos.join(','); if (!groupes.has(key)) groupes.set(key, { pos, Ls: [] }); groupes.get(key).Ls.push(L); }
  for (const g of groupes.values()) for (let p = 1; p <= 20; p++) { const pr = pairesDe(g.pos, p), v = pr.v; if (!v) continue; nsys += g.Ls.length * NW * 16; if (v >= 6) n6 += g.Ls.length * NW * 16;
    for (let a = 0; a < 2; a++) { const map = construit(pr, a);
      for (const L of g.Ls) for (let t = 0; t < NT; t++) for (let dl = 0; dl < 2; dl++) for (const s1 of [1, -1]) { const dv = 2 * a + dl;
        for (const i of g.pos) e[IDXPOS[i]] = dval(t, dv, i) - s1 * (lot === 'B2' ? RC[t][a][i - L] : RP[a][i - L]);
        for (let k = 0; k < v; k++) b[k] = m26(e[pr.A[k]] - e[pr.B[k]]);
        for (const s2 of [1, -1]) { for (let k = 0; k < v; k++) tr[k] = s2 === 1 ? b[k] : (26 - b[k]) % 26; cnt[t][v] += cherche(pr, a, map, tr, -1); } } } }
  compare(lot, cnt, nsys, n6); }

// ---------- B6 : deux fenetres ----------
{ const cnt = nouveau(), dd = new Int32Array(24), t1 = new Int32Array(24), t2 = new Int32Array(24), t3 = new Int32Array(24); let nsys = 0, n6 = 0; const paires = NW * (NW - 1); // ++ et -- : paires/2 chacun ; +- : paires
  for (let p = 1; p <= 20; p++) { const pr = pairesDe(POS, p), v = pr.v; if (!v) continue; nsys += 2 * paires * 4; if (v >= 6) n6 += 2 * paires * 4; if (v <= 6) throw new Error('cas non prevu : v <= 6 pour B6');
    for (let a = 0; a < 2; a++) { const map = construit(pr, a), Wa = WR[a], R = new Int8Array(NW * v); for (let w = 0; w < NW; w++) { const x = Wa[w]; for (let k = 0; k < v; k++) R[w * v + k] = (x[pr.A[k]] - x[pr.B[k]] + 26) % 26; }
      for (let t = 0; t < NT; t++) for (let dl = 0; dl < 2; dl++) { const dv = 2 * a + dl; for (let k = 0; k < v; k++) dd[k] = m26(dval(t, dv, POS[pr.A[k]]) - dval(t, dv, POS[pr.B[k]]));
        let npp = 0, nmm = 0, npm = 0;
        for (let w = 0; w < NW; w++) { const o = w * v; for (let k = 0; k < v; k++) { const r = R[o + k]; t1[k] = (dd[k] - r + 26) % 26; t2[k] = (52 - dd[k] - r) % 26; t3[k] = (r - dd[k] + 26) % 26; }
          npp += cherche(pr, a, map, t1, w); nmm += cherche(pr, a, map, t2, w); npm += cherche(pr, a, map, t3, w); }
        cnt[t][v] += npp / 2 + nmm / 2 + npm; } } }
  compare('B6', cnt, nsys, n6); }
out(''); out('Duree : ' + Math.round((Date.now() - t0) / 1000) + ' s');
