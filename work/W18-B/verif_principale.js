// W18-B : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent).
// Usage : node verif_principale.js > verif_principale.txt   (un fil, quelques minutes)
// Hypothese rejouee : d[i] = k[i mod p] + s1[i] + s2[i] (mod 26), une cle periodique libre (p 1-20) et deux flux enumeres dont
//   un flux Gromark, meme tableau, 4 flux (std c-p, std c+p, KRYPTOS c-p, KRYPTOS c+p), jeu de base (24 lettres), K4 et les
//   20 melanges de ../W13-K/textes_nul.txt.
//   GR : chiffres d'un flux Gromark (amorces de 2 a 5 chiffres, deux regles ; flux distincts sur 97 termes), signe + ou -.
//   G1 {AC,GR} : AC = +/- rang(C[i-L]), L 1-96, positions i >= L.   G2 {AP,GR} : AP = +/- rang(P[i-L]), i et i-L connues.
//   G3 {GR,RK} : RK = +/- rang de la lettre i d'une des 17 430 fenetres distinctes de ../W6-R/textes.txt.
//   G4 {GR,GR} : deux flux distincts, signes ++ et -- (paires non ordonnees), +- (paires ordonnees).
// Methode : un systeme est coherent si e = d - s1 - s2 est constant sur chaque rang de cle ; verifications v = nombre de paires
//   de positions consecutives d'un meme rang. Table des flux Gromark indexee par leurs differences sur ces paires (les 6
//   premieres, puis verification complete) ; on y cherche le vecteur que l'autre flux impose.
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
// flux Gromark : G[w] = chiffres aux 24 positions connues
const G = []; let brut = 0; { const vus = new Set();
  for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
    for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; brut++; const s = k.join(''); if (vus.has(s)) continue; vus.add(s); G.push(Int8Array.from(POS, i => k[i])); } }
const NG = G.length;
// fenetres de la sculpture
const WR = [[], []]; { const vues = new Set();
  for (const ln of fs.readFileSync(path.join(DIR, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (vues.has(sub)) continue; vues.add(sub); for (let a = 0; a < 2; a++) WR[a].push(Int8Array.from(POS, i => AL[a].indexOf(sub[i]))); } } }
const NW = WR[0].length;
function pairesDe(pos, p) { const last = new Map(), A = [], B = []; for (const i of pos) { const r = i % p, k = IDXPOS[i]; if (last.has(r)) { A.push(last.get(r)); B.push(k); } last.set(r, k); } return { v: A.length, A, B }; }
function construit(pr) { const v = pr.v, kk = Math.min(v, 6), m = new Map();
  for (let w = 0; w < NG; w++) { const x = G[w]; let key = 0, mul = 1; for (let k = 0; k < kk; k++) { key += ((x[pr.A[k]] - x[pr.B[k]] + 26) % 26) * mul; mul *= 26; }
    if (v <= 6) m.set(key, (m.get(key) || 0) + 1); else { const l = m.get(key); if (l) l.push(w); else m.set(key, [w]); } } return m; }
const VAL = new Uint8Array(26); for (let x = 0; x < 26; x++) VAL[x] = (x <= 9 || x >= 17) ? 1 : 0; // difference de deux chiffres
function cherche(pr, map, tr, sauf) { const v = pr.v, kk = Math.min(v, 6); let key = 0, mul = 1; for (let k = 0; k < kk; k++) { const x = tr[k]; if (!VAL[x]) return 0; key += x * mul; mul *= 26; }
  const r = map.get(key); if (!r) return 0; if (v <= 6) return r; let n = 0;
  for (const w of r) { if (w === sauf) continue; const x = G[w]; let ok = true; for (let k = 6; k < v; k++) if ((x[pr.A[k]] - x[pr.B[k]] + 26) % 26 !== tr[k]) { ok = false; break; } if (ok) n++; } return n; }
const nouveau = () => TX.map(() => new Array(25).fill(0));
function compare(lot, cnt, nsys, n6) {
  const ag = new Map(); for (const ln of fs.readFileSync(path.join(DIR, 'k4_' + lot + '_cnt.tsv'), 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f.length > 5 && f[1] === '0' && f[2] === lot) ag.set(f[0], f.slice(3).map(Number)); }
  let same = 0, diff = 0; const ex = [];
  for (let t = 0; t < NT; t++) { const a = ag.get(TX[t].id); let ok = !!a; if (a) for (let v = 1; v < 25; v++) if ((a[v] || 0) !== cnt[t][v]) ok = false; if (ok) same++; else { diff++; if (ex.length < 3) ex.push(TX[t].id + ' ici ' + cnt[t].slice(1, 12).join(',') + ' ; sous-agent ' + (a ? a.slice(1, 12).join(',') : 'absent')); } }
  const haut = (t, v0) => cnt[t].slice(v0).reduce((x, y) => x + y, 0), m6 = [], m8 = []; for (let t = 1; t < NT; t++) { m6.push(haut(t, 6)); m8.push(haut(t, 8)); }
  out(lot + ' : systemes par texte a 1 verification ou plus ' + nsys + ', a 6 ou plus ' + n6 + ' ; histogrammes identiques ' + same + ' textes sur ' + NT + ', ecarts ' + diff);
  for (const e of ex) out('    ECART ' + e);
  out('    K4 par nombre de verifications : ' + (cnt[0].map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') || 'aucun systeme coherent') + ' ; a 6 ou plus : K4 ' + haut(0, 6) + ', melanges ' + Math.min(...m6) + ' a ' + Math.max(...m6) + ' (moyenne ' + (m6.reduce((x, y) => x + y, 0) / 20).toFixed(2) + ') ; a 8 ou plus : K4 ' + haut(0, 8) + ', melanges ' + Math.min(...m8) + ' a ' + Math.max(...m8));
  out('    (' + Math.round((Date.now() - t0) / 1000) + ' s)');
}
out('Recomptage W18-B par la session principale -- ' + new Date().toLocaleString('fr-FR'));
out('Flux Gromark : ' + brut + ' engendres, ' + NG + ' distincts (attendu 222200 et 221082) ; fenetres distinctes : ' + NW + ' (attendu 17430)'); out('');

// ---------- G1 et G2 : un flux calcule + un flux Gromark ----------
for (const lot of ['G1', 'G2']) { const cnt = nouveau(), e = new Int32Array(24), tr = new Int32Array(24), b = new Int32Array(24); let nsys = 0, n6 = 0; const groupes = new Map();
  for (let L = 1; L <= 96; L++) { const pos = POS.filter(i => lot === 'G1' ? i >= L : connue(i - L)); if (pos.length < 2) continue; const key = pos.join(','); if (!groupes.has(key)) groupes.set(key, { pos, Ls: [] }); groupes.get(key).Ls.push(L); }
  for (const g of groupes.values()) for (let p = 1; p <= 20; p++) { const pr = pairesDe(g.pos, p), v = pr.v; if (!v) continue; nsys += g.Ls.length * NG * 16; if (v >= 6) n6 += g.Ls.length * NG * 16;
    const map = construit(pr);
    for (const L of g.Ls) for (let t = 0; t < NT; t++) for (let dv = 0; dv < 4; dv++) for (const s1 of [1, -1]) { const a = dv >> 1;
      for (const i of g.pos) e[IDXPOS[i]] = dval(t, dv, i) - s1 * (lot === 'G1' ? RC[t][a][i - L] : RP[a][i - L]);
      for (let k = 0; k < v; k++) b[k] = m26(e[pr.A[k]] - e[pr.B[k]]);
      for (const s2 of [1, -1]) { for (let k = 0; k < v; k++) tr[k] = s2 === 1 ? b[k] : (26 - b[k]) % 26; cnt[t][v] += cherche(pr, map, tr, -1); } } }
  compare(lot, cnt, nsys, n6); }

// ---------- G3 {GR,RK} et G4 {GR,GR} ----------
{ const c3 = nouveau(), c4 = nouveau(), dd = new Int32Array(24), t1 = new Int32Array(24), t2 = new Int32Array(24), t3 = new Int32Array(24); let n3 = 0, n4 = 0, m3 = 0, m4 = 0;
  for (let p = 1; p <= 20; p++) { const pr = pairesDe(POS, p), v = pr.v; if (!v) continue; if (v <= 6) throw new Error('cas non prevu : v <= 6');
    n3 += NG * NW * 16; n4 += NG * (NG - 1) * 2 * 4; if (v >= 6) { m3 += NG * NW * 16; m4 += NG * (NG - 1) * 2 * 4; }
    const map = construit(pr), R = new Int8Array(NG * v); for (let w = 0; w < NG; w++) { const x = G[w]; for (let k = 0; k < v; k++) R[w * v + k] = (x[pr.A[k]] - x[pr.B[k]] + 26) % 26; }
    for (let t = 0; t < NT; t++) for (let dv = 0; dv < 4; dv++) { const a = dv >> 1, Wa = WR[a]; for (let k = 0; k < v; k++) dd[k] = m26(dval(t, dv, POS[pr.A[k]]) - dval(t, dv, POS[pr.B[k]]));
      // G3 : dd = s1*g + s2*r ; pour chaque fenetre et chaque signe s2, on cherche g = +/-(dd - s2*r)
      let n = 0; for (let w = 0; w < NW; w++) { const x = Wa[w]; for (let s2 = 0; s2 < 2; s2++) { for (let k = 0; k < v; k++) { const r = (x[pr.A[k]] - x[pr.B[k]] + 26) % 26, y = (dd[k] + (s2 === 0 ? 26 - r : r)) % 26; t1[k] = y; t2[k] = (26 - y) % 26; } n += cherche(pr, map, t1, -1) + cherche(pr, map, t2, -1); } }
      c3[t][v] += n;
      // G4 : ++ : g2 = dd - g1 ; -- : g2 = -dd - g1 ; +- : g2 = g1 - dd
      let npp = 0, nmm = 0, npm = 0; for (let w = 0; w < NG; w++) { const o = w * v; for (let k = 0; k < v; k++) { const r = R[o + k]; t1[k] = (dd[k] - r + 26) % 26; t2[k] = (52 - dd[k] - r) % 26; t3[k] = (r - dd[k] + 26) % 26; }
        npp += cherche(pr, map, t1, w); nmm += cherche(pr, map, t2, w); npm += cherche(pr, map, t3, w); }
      c4[t][v] += npp / 2 + nmm / 2 + npm; } }
  compare('G3', c3, n3, m3); compare('G4', c4, n4, m4); }
out(''); out('Duree : ' + Math.round((Date.now() - t0) / 1000) + ' s');
