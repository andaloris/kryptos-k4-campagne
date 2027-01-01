// W17-A : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent ni de W15-V/lib15.js).
// Usage : node verif_principale.js > verif_principale.txt   (un fil, moins de deux minutes)
// Hypothese rejouee : d[i] = k1[i mod p1] + k2[i mod p2] + s[i] (mod 26), deux cles periodiques libres, meme tableau, 4 flux
//   (std c-p, std c+p, KRYPTOS c-p, KRYPTOS c+p) ; couples 2 <= p1 <= p2 <= 26 de ppcm > 24 (250) ; jeu de base (24 lettres) ;
//   K4 et les 20 melanges de ../W13-K/textes_nul.txt.
//   A1 : s[i] = +/- rang(C[i-L]), L 1-96, lettres connues i >= L.   A2 : s[i] = +/- rang(P[i-L]), i et i-L connues.
//   A3 : s[i] = d*floor(i/q), d 1-25, q = p1 ou p2.   A4 : s[i] = +/- g[i], g flux Gromark (amorce de 2 a 5 chiffres, 2 regles).
// Methode : contraintes de cycle du graphe biparti (rangs de k1 / rangs de k2) tirees une fois par (couple, ensemble d'equations),
//   en combinaisons entieres des valeurs e[j] = d[j] - s[j] ; un systeme est coherent si toutes valent 0 mod 26.
//   Nombre de verifications d'un systeme = nombre de contraintes.
// Sortie : par lot, systemes essayes et testables (6 verifications ou plus), puis comparaison ligne a ligne (texte, verifications)
//   avec res/k4_<lot>_comptes.tsv du sous-agent (jeu 0).
'use strict';
const fs = require('fs'), path = require('path');
const DIR = __dirname, t0 = Date.now(), N = 97;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const out = s => console.log(s), m26 = x => ((x % 26) + 26) % 26;
const pgcd = (a, b) => b ? pgcd(b, a % b) : a, ppcm = (a, b) => a * b / pgcd(a, b);
const J = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'W6-F', 'jeux.json'), 'utf8'));
const KNOWN = new Array(N).fill(null); J.pairs.forEach(p => { KNOWN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
const TEXTES = fs.readFileSync(path.join(DIR, '..', 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')[1].trim());
if (POS.length !== 24 || TEXTES.length !== 21 || TEXTES[0] !== J.K4) throw new Error('donnees');
const NT = TEXTES.length;
// rangs : RC[t][a][i] = rang de la lettre i du texte t dans l'alphabet a ; RP[a][i] = rang de la lettre claire connue
const RC = TEXTES.map(tx => AL.map(a => Array.from(tx, ch => a.indexOf(ch)))), RP = AL.map(a => KNOWN.map(ch => ch ? a.indexOf(ch) : -1));
const dval = (t, dv, i) => RC[t][dv >> 1][i] + ((dv & 1) ? 1 : -1) * RP[dv >> 1][i]; // dv : 0 std c-p, 1 std c+p, 2 kry c-p, 3 kry c+p
const COUPLES = []; for (let p1 = 2; p1 <= 26; p1++) for (let p2 = p1; p2 <= 26; p2++) if (ppcm(p1, p2) > 24) COUPLES.push([p1, p2]);

function contraintes(p1, p2, pos) { // renvoie des listes creuses [[indice dans pos, coefficient], ...]
  const m = pos.length, n = p1 + p2, par = new Array(n), vec = new Array(n); for (let q = 0; q < n; q++) { par[q] = q; vec[q] = null; }
  const find = q => { const acc = new Int32Array(m); while (par[q] !== q) { const v = vec[q]; for (let k = 0; k < m; k++) acc[k] += v[k]; q = par[q]; } return { r: q, acc }; };
  const cons = [];
  for (let j = 0; j < m; j++) { const A = find(pos[j] % p1), B = find(p1 + pos[j] % p2), c = new Int32Array(m); for (let k = 0; k < m; k++) c[k] = A.acc[k] - B.acc[k]; c[j] -= 1;
    if (A.r === B.r) { const sp = []; for (let k = 0; k < m; k++) if (c[k] % 26 !== 0) sp.push([k, c[k]]); cons.push(sp); } else { par[B.r] = A.r; vec[B.r] = c; } }
  return cons;
}
const coherent = (cons, e) => { for (const c of cons) { let s = 0; for (const [k, a] of c) s += a * e[k]; if (s % 26 !== 0) return false; } return true; };
const nouveau = () => TEXTES.map(() => new Array(25).fill(0));
function compare(lot, cnt, essais, testables) {
  const ag = new Map(); for (const ln of fs.readFileSync(path.join(DIR, 'res', 'k4_' + lot + '_comptes.tsv'), 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f[0] === lot && f[1] === '0') ag.set(f[2] + '|' + f[3], +f[4]); }
  let same = 0, diff = 0; const ex = [], vus = new Set();
  for (let t = 0; t < NT; t++) for (let v = 1; v < 25; v++) { const k = t + '|' + v, a = ag.has(k) ? ag.get(k) : 0; vus.add(k); if (!cnt[t][v] && !ag.has(k)) continue; if (cnt[t][v] === a) same++; else { diff++; if (ex.length < 5) ex.push('texte ' + t + ' verifs ' + v + ' : ici ' + cnt[t][v] + ', sous-agent ' + a); } }
  for (const k of ag.keys()) if (!vus.has(k)) { diff++; ex.push('ligne du sous-agent hors portee : ' + k); }
  const niv = t => { let x = 0; for (let v = 1; v < 25; v++) if (cnt[t][v]) x = v; return x; }, mel = []; for (let t = 1; t < NT; t++) mel.push(niv(t));
  out(lot + ' : systemes essayes par texte ' + essais + ', dont testables (6 verifications ou plus) ' + testables + ' ; lignes identiques a celles du sous-agent ' + same + ', ecarts ' + diff);
  for (const e of ex) out('    ' + e);
  out('    K4 par nombre de verifications : ' + cnt[0].map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') + ' ; niveau maximal K4 ' + niv(0) + ', melanges ' + Math.max(...mel) + ' ; systemes coherents a 6 ou plus : K4 ' + cnt[0].slice(6).reduce((a, b) => a + b, 0) + ', tous melanges ' + cnt.slice(1).reduce((a, c) => a + c.slice(6).reduce((x, y) => x + y, 0), 0));
}
out('Recomptage W17-A par la session principale -- ' + new Date().toLocaleString('fr-FR'));
out('Couples de ppcm > 24 : ' + COUPLES.length + ' (attendu 250)'); out('');

// ---------- A1 et A2 ----------
for (const lot of ['A1', 'A2']) { const cnt = nouveau(); let essais = 0, testables = 0;
  for (let L = 1; L <= 96; L++) { const pos = POS.filter(i => lot === 'A1' ? i >= L : (i - L >= 0 && KNOWN[i - L])); if (pos.length < 2) continue; const m = pos.length, e = new Int32Array(m);
    for (const [p1, p2] of COUPLES) { const cons = contraintes(p1, p2, pos), v = cons.length; if (!v) continue; essais += 8; if (v >= 6) testables += 8;
      for (let t = 0; t < NT; t++) for (let dv = 0; dv < 4; dv++) for (const sg of [1, -1]) { for (let k = 0; k < m; k++) { const i = pos[k]; e[k] = dval(t, dv, i) - sg * (lot === 'A1' ? RC[t][dv >> 1][i - L] : RP[dv >> 1][i - L]); } if (coherent(cons, e)) cnt[t][v]++; } } }
  compare(lot, cnt, essais, testables); }

// ---------- A3 ----------
{ const cnt = nouveau(), e = new Int32Array(24); let essais = 0, testables = 0;
  for (const [p1, p2] of COUPLES) { const cons = contraintes(p1, p2, POS), v = cons.length; if (!v) continue;
    for (const q of (p1 === p2 ? [p1] : [p1, p2])) for (let d = 1; d <= 25; d++) { essais += 4; if (v >= 6) testables += 4;
      for (let t = 0; t < NT; t++) for (let dv = 0; dv < 4; dv++) { for (let k = 0; k < 24; k++) e[k] = dval(t, dv, POS[k]) - d * Math.floor(POS[k] / q); if (coherent(cons, e)) cnt[t][v]++; } } }
  compare('A3', cnt, essais, testables); }

// ---------- A4 : flux Gromark ----------
{ const vus = new Set(), G = []; let brut = 0;
  for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
    for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; brut++; const s = k.join(''); if (vus.has(s)) continue; vus.add(s); G.push(POS.map(i => k[i])); }
  out(''); out('A4 : flux Gromark engendres ' + brut + ', distincts sur 97 termes ' + G.length + ' (sous-agent : 222200 et 221082)');
  const cnt = nouveau(); let essais = 0, testables = 0;
  for (const [p1, p2] of COUPLES) { const cons = contraintes(p1, p2, POS), v = cons.length; if (!v) continue; essais += G.length * 8; if (v >= 6) testables += G.length * 8;
    // A[c][t*4+dv] = somme des coefficients x d, mod 26 ; liste des (texte, flux) par residu pour la premiere contrainte
    const A = cons.map(c => { const a = new Int8Array(NT * 4); for (let t = 0; t < NT; t++) for (let dv = 0; dv < 4; dv++) { let s = 0; for (const [k, co] of c) s += co * dval(t, dv, POS[k]); a[t * 4 + dv] = m26(s); } return a; });
    const parRes = []; for (let r = 0; r < 26; r++) parRes.push([]); for (let x = 0; x < NT * 4; x++) parRes[A[0][x]].push(x);
    const c0 = cons[0];
    for (const g of G) { let s0 = 0; for (const [k, co] of c0) s0 += co * g[k]; s0 = m26(s0);
      for (let sgn = 0; sgn < 2; sgn++) { const r = sgn === 0 ? s0 : (26 - s0) % 26, liste = parRes[r]; if (!liste.length) continue; // contrainte 0 : A = sg * somme(c*g)
        for (const x of liste) { let ok = true; for (let ci = 1; ci < v && ok; ci++) { let s = 0; for (const [k, co] of cons[ci]) s += co * g[k]; s = m26(s); if (A[ci][x] !== (sgn === 0 ? s : (26 - s) % 26)) ok = false; } if (ok) cnt[x >> 2][v]++; } } } }
  compare('A4', cnt, essais, testables); }
out(''); out('Duree : ' + Math.round((Date.now() - t0) / 1000) + ' s');
