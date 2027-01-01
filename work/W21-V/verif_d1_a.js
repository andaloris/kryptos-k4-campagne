// work/W21-V/verif_d1_a.js : session principale, vague 21. Recomptage A PART de la premiere partie de W21-A, lot L1 :
// E57 A3 et A4 (deux cles periodiques libres + cle progressive ou flux Gromark) avec une lettre perdue ou ajoutee dans la
// gravure entre les deux mots connus (modele « decalage d'indice »). Adapte de mon work/W17-A/verif_principale.js
// (aucun code du sous-agent).
// Hypothese : d[i] = k1[x mod p1] + k2[x mod p2] + s[x] (mod 26), x = i pour le bloc 1 (21-33), x = i + delta pour le
//   bloc 2 (63-73) ; delta = +1 (lettre omise, jeu 26), -1 (lettre en trop, jeu 25) ou 0 (regression). 4 flux
//   (std c-p, std c+p, KRYPTOS c-p, KRYPTOS c+p) ; 250 couples 2 <= p1 <= p2 <= 26 de ppcm > 24.
//   A3 : s[x] = d*floor(x/q), d 1-25, q = p1 ou p2.   A4 : s[x] = +/- g[x], g flux Gromark (amorce 2-5 chiffres, 2 regles).
//   Systeme coherent si toutes les contraintes de cycle valent 0 mod 26 ; verifications = nombre de contraintes.
// Usage   : node work/W21-V/verif_d1_a.js <delta> [fichier de textes « id TAB texte » [prefixe de sortie]]   (un fil, environ une minute)
//           Sans fichier : K4 et les 20 melanges. Avec fichier (temoins) : pas de regression, sorties sous le prefixe donne.
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt ; pour delta = 0, work/W17-A/res/k4_A3_comptes.tsv et k4_A4_comptes.tsv.
// Sorties : work/W21-V/d1a_delta<delta>_cnt.tsv (lot, delta, texte, verifications, systemes coherents),
//           work/W21-V/d1a_delta<delta>_log.txt (essais, testables, K4 contre melanges ; regression si delta = 0).
'use strict';
const fs = require('fs');
const DELTA = parseInt(process.argv[2], 10);
if (![0, 1, -1].includes(DELTA)) { console.error('usage : node verif_d1_a.js <0|1|-1>'); process.exit(2); }
const FT = process.argv[3] || 'work/W13-K/textes_nul.txt', TEM = !!process.argv[3];
const PRE = (process.argv[4] || 'work/W21-V/d1a') + '_delta' + DELTA, t0 = Date.now(), N = 97;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const m26 = x => ((x % 26) + 26) % 26;
const pgcd = (a, b) => b ? pgcd(b, a % b) : a, ppcm = (a, b) => a * b / pgcd(a, b);
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const KNOWN = new Array(N).fill(null); J.pairs.forEach(p => { KNOWN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
const IDX = POS.map(i => i >= 63 ? i + DELTA : i); // indice de tout ce qui depend de la position
const lignesT = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t'));
const IDS = lignesT.map(f => f[0]), TEXTES = lignesT.map(f => f[1].trim());
if (POS.length !== 24 || (!TEM && (TEXTES.length !== 21 || TEXTES[0] !== J.K4))) throw new Error('donnees');
const NT = TEXTES.length;
const RC = TEXTES.map(tx => AL.map(a => Array.from(tx, ch => a.indexOf(ch)))), RP = AL.map(a => KNOWN.map(ch => ch ? a.indexOf(ch) : -1));
const dval = (t, dv, i) => RC[t][dv >> 1][i] + ((dv & 1) ? 1 : -1) * RP[dv >> 1][i]; // dv : 0 std c-p, 1 std c+p, 2 kry c-p, 3 kry c+p
const COUPLES = []; for (let p1 = 2; p1 <= 26; p1++) for (let p2 = p1; p2 <= 26; p2++) if (ppcm(p1, p2) > 24) COUPLES.push([p1, p2]);

function contraintes(p1, p2) { // listes creuses [[indice dans POS, coefficient], ...] ; rangs lus a l'indice IDX
  const m = 24, n = p1 + p2, par = new Array(n), vec = new Array(n); for (let q = 0; q < n; q++) { par[q] = q; vec[q] = null; }
  const find = q => { const acc = new Int32Array(m); while (par[q] !== q) { const v = vec[q]; for (let k = 0; k < m; k++) acc[k] += v[k]; q = par[q]; } return { r: q, acc }; };
  const cons = [];
  for (let j = 0; j < m; j++) { const A = find(IDX[j] % p1), B = find(p1 + IDX[j] % p2), c = new Int32Array(m); for (let k = 0; k < m; k++) c[k] = A.acc[k] - B.acc[k]; c[j] -= 1;
    if (A.r === B.r) { const sp = []; for (let k = 0; k < m; k++) if (c[k] % 26 !== 0) sp.push([k, c[k]]); cons.push(sp); } else { par[B.r] = A.r; vec[B.r] = c; } }
  return cons;
}
const coherent = (cons, e) => { for (const c of cons) { let s = 0; for (const [k, a] of c) s += a * e[k]; if (s % 26 !== 0) return false; } return true; };
const nouveau = () => TEXTES.map(() => new Array(25).fill(0));
let tsv = 'lot\tdelta\ttexte\tverifs\tcoherents\n', log = 'verif_d1_a.js delta=' + DELTA + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
function rend(lot, cnt, essais, testables) {
  for (let t = 0; t < NT; t++) for (let v = 1; v < 25; v++) if (cnt[t][v]) tsv += [lot, DELTA, IDS[t], v, cnt[t][v]].join('\t') + '\n';
  if (TEM) for (let t = 0; t < NT; t++) log += '    temoin ' + IDS[t] + ' : ' + (cnt[t].map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') || 'rien') + '\n';
  const niv = t => { let x = 0; for (let v = 1; v < 25; v++) if (cnt[t][v]) x = v; return x; }, mel = []; for (let t = 1; t < NT; t++) mel.push(niv(t));
  const s6 = t => cnt[t].slice(6).reduce((a, b) => a + b, 0), m6 = []; for (let t = 1; t < NT; t++) m6.push(s6(t));
  log += lot + ' : systemes essayes par texte ' + essais + ', dont testables (6 verifications ou plus) ' + testables + '\n';
  log += '    K4 par nombre de verifications : ' + cnt[0].map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') + '\n';
  log += '    niveau maximal : K4 ' + niv(0) + ', melanges ' + mel.join(',') + '\n';
  log += '    coherents a 6 verifications ou plus : K4 ' + s6(0) + ' ; melanges ' + m6.join(',') + '\n';
  if (DELTA === 0 && !TEM) { // regression contre les comptes de W17-A (jeu 0)
    const ag = new Map(); for (const ln of fs.readFileSync('work/W17-A/res/k4_' + lot + '_comptes.tsv', 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f[0] === lot && f[1] === '0') ag.set(f[2] + '|' + f[3], +f[4]); }
    let same = 0, diff = 0; const vus = new Set();
    for (let t = 0; t < NT; t++) for (let v = 1; v < 25; v++) { const k = t + '|' + v, a = ag.has(k) ? ag.get(k) : 0; vus.add(k); if (!cnt[t][v] && !ag.has(k)) continue; if (cnt[t][v] === a) same++; else diff++; }
    for (const k of ag.keys()) if (!vus.has(k)) diff++;
    log += '    regression delta = 0 contre work/W17-A/res/k4_' + lot + '_comptes.tsv : lignes identiques ' + same + ', ecarts ' + diff + '\n';
  }
}
// ---------- A3 : cle progressive ----------
{ const cnt = nouveau(), e = new Int32Array(24); let essais = 0, testables = 0;
  for (const [p1, p2] of COUPLES) { const cons = contraintes(p1, p2), v = cons.length; if (!v) continue;
    for (const q of (p1 === p2 ? [p1] : [p1, p2])) for (let d = 1; d <= 25; d++) { essais += 4; if (v >= 6) testables += 4;
      for (let t = 0; t < NT; t++) for (let dv = 0; dv < 4; dv++) { for (let k = 0; k < 24; k++) e[k] = dval(t, dv, POS[k]) - d * Math.floor(IDX[k] / q); if (coherent(cons, e)) cnt[t][v]++; } } }
  rend('A3', cnt, essais, testables); }
// ---------- A4 : flux Gromark ----------
{ const vus = new Set(), G = []; let brut = 0;
  for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N + 1); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
    for (let n = L; n <= N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; brut++; const s = k.subarray(0, N).join(''); if (vus.has(s)) continue; vus.add(s); G.push(IDX.map(i => k[i])); }
  log += 'A4 : flux Gromark engendres ' + brut + ', distincts sur 97 termes ' + G.length + ' (attendu 222200 et 221082)\n';
  const cnt = nouveau(); let essais = 0, testables = 0;
  for (const [p1, p2] of COUPLES) { const cons = contraintes(p1, p2), v = cons.length; if (!v) continue; essais += G.length * 8; if (v >= 6) testables += G.length * 8;
    const A = cons.map(c => { const a = new Int8Array(NT * 4); for (let t = 0; t < NT; t++) for (let dv = 0; dv < 4; dv++) { let s = 0; for (const [k, co] of c) s += co * dval(t, dv, POS[k]); a[t * 4 + dv] = m26(s); } return a; });
    const parRes = []; for (let r = 0; r < 26; r++) parRes.push([]); for (let x = 0; x < NT * 4; x++) parRes[A[0][x]].push(x);
    const c0 = cons[0];
    for (const g of G) { let s0 = 0; for (const [k, co] of c0) s0 += co * g[k]; s0 = m26(s0);
      for (let sgn = 0; sgn < 2; sgn++) { const r = sgn === 0 ? s0 : (26 - s0) % 26, liste = parRes[r]; if (!liste.length) continue;
        for (const x of liste) { let ok = true; for (let ci = 1; ci < v && ok; ci++) { let s = 0; for (const [k, co] of cons[ci]) s += co * g[k]; s = m26(s); if (A[ci][x] !== (sgn === 0 ? s : (26 - s) % 26)) ok = false; } if (ok) cnt[x >> 2][v]++; } } } }
  rend('A4', cnt, essais, testables); }
log += 'Duree : ' + Math.round((Date.now() - t0) / 1000) + ' s\n';
fs.writeFileSync(PRE + '_cnt.tsv', tsv); fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log);
