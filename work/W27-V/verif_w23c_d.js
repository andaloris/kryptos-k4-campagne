// work/W27-V/verif_w23c_d.js : FICHIER FABRIQUE par work/W27-V/patch_verif_w23c.js (vague 27) : work/W23-V/verif_w23c.js
// avec rangs, pas et flux lus a l'indice vrai (W27_DELTA = -1, 0, 1 ; lots C3, C4, C5). Ne pas modifier a la main.
// Texte d'origine : session principale, vague 23. RECOMPTAGE A PART de la piste W23-C (aucun code du sous-agent ;
// part de mon recomptage de E57, work/W17-A/verif_principale.js, auquel s'ajoute le pas progressif).
// Hypothese : d[i] = k1[i mod p1] + k2[i mod p2] + d*floor(i/q) + s*t[i] (mod 26), deux cles periodiques libres, meme
//   tableau, 4 flux d (0 std c-p, 1 std c+p, 2 KRYPTOS c-p, 3 KRYPTOS c+p) ; couples 2 <= p1 <= p2 <= 26 de ppcm > 24
//   (250) ; q = p1 ou p2 (un seul cas si p1 = p2) ; d 1-25 ; s = +1/-1 ; jeu de base ; K4 et les 20 melanges.
//   C1 : t[i] = rang(C[i-L]), L 1-96, lettres connues i >= L.    C2 : t[i] = rang(P[i-L]), i et i-L connues.
//   C3 : pas de t ; deux pas d1*floor(i/p1) + d2*floor(i/p2), d1, d2 1-25, couples p1 < p2.
//   C4 : t = une des 17 430 fenetres distinctes de work/W6-R/textes.txt.   C5 : t = un des 221 082 flux Gromark.
// Methode : contraintes de cycle du graphe biparti (rangs de k1 / rangs de k2), en combinaisons entieres des valeurs
//   e[j] = d[j] - pas - s*t[j] ; coherent si toutes valent 0 mod 26 ; verifications = nombre de contraintes.
//   C4, C5 : pour chaque couple, table des flux par valeur des contraintes ; pour chaque (texte, flux d, q, d, s) la
//   valeur voulue est cherchee dans la table (6 premieres contraintes en cle, les autres comparees).
// Usage   : node work/W23-V/verif_w23c.js <lots, ex. C1,C2,C3,C4,C5> [prefixe, defaut work/W23-V/w23c] [fichier de textes, K4 en premier]
// Sorties : <prefixe>_<lot>_cnt.tsv (texte, verifications, systemes coherents), <prefixe>_<lots>_log.txt avec la comparaison
//           ligne a ligne a work/W23-C/res/k4_<lot>_comptes.tsv (jeu 0) quand ce fichier existe.
'use strict';
const fs = require('fs');
const LOTS = (process.argv[2] || '').split(',').filter(x => x), PRE = process.argv[3] || 'work/W23-V/w23c';
if (!LOTS.length) { console.error('usage : node verif_w23c.js <lots> [prefixe]'); process.exit(2); }
const t0 = Date.now(), N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const pgcd = (a, b) => b ? pgcd(b, a % b) : a, ppcm = (a, b) => a * b / pgcd(a, b);
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), KNOWN = new Array(N).fill(null); J.pairs.forEach(p => { KNOWN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
const DELTA = parseInt(process.env.W27_DELTA || '0', 10), IDX = POS.map(i => i + (i >= 63 ? DELTA : 0)); if (![-1, 0, 1].includes(DELTA)) throw new Error('delta');
if (DELTA && LOTS.some(l => l === 'C1' || l === 'C2')) throw new Error('C1 et C2 ne sont pas adaptes a la lettre perdue');
const FTX = process.argv[4] || '';
const TEXTES = fs.readFileSync(FTX || 'work/W13-K/textes_nul.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')[1].trim());
if (POS.length !== 24 || (!FTX && TEXTES.length !== 21) || TEXTES[0] !== J.K4) throw new Error('donnees');
const NT = TEXTES.length, RC = TEXTES.map(tx => AL.map(a => Array.from(tx, ch => a.indexOf(ch)))), RP = AL.map(a => KNOWN.map(ch => ch ? a.indexOf(ch) : -1));
const dval = (t, dv, i) => RC[t][dv >> 1][i] + ((dv & 1) ? 1 : -1) * RP[dv >> 1][i];
const DVS = process.env.W23C_DV !== undefined ? [parseInt(process.env.W23C_DV, 10)] : [0, 1, 2, 3];
const COUPLES = []; for (let p1 = 2; p1 <= 26; p1++) for (let p2 = p1; p2 <= 26; p2++) if (ppcm(p1, p2) > 24) COUPLES.push([p1, p2]);
if (COUPLES.length !== 250) throw new Error('couples');
function contraintes(p1, p2, pos) {   // listes creuses [[indice dans pos, coefficient], ...]
  const m = pos.length, n = p1 + p2, par = new Array(n), vec = new Array(n); for (let q = 0; q < n; q++) { par[q] = q; vec[q] = null; }
  const find = q => { const acc = new Int32Array(m); while (par[q] !== q) { const v = vec[q]; for (let k = 0; k < m; k++) acc[k] += v[k]; q = par[q]; } return { r: q, acc }; };
  const cons = [];
  for (let j = 0; j < m; j++) { const A = find(pos[j] % p1), B = find(p1 + pos[j] % p2), c = new Int32Array(m); for (let k = 0; k < m; k++) c[k] = A.acc[k] - B.acc[k]; c[j] -= 1;
    if (A.r === B.r) { const sp = []; for (let k = 0; k < m; k++) if (c[k] % 26 !== 0) sp.push([k, c[k]]); cons.push(sp); } else { par[B.r] = A.r; vec[B.r] = c; } }
  return cons; }
const somme = (c, f) => { let s = 0; for (const [k, co] of c) s += co * f(k); return m26(s); };
const QS = (p1, p2) => p1 === p2 ? [p1] : [p1, p2], nouveau = () => TEXTES.map(() => new Array(25).fill(0));
let log = 'verif_w23c_d.js delta ' + DELTA + ' lots ' + LOTS.join(',') + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
const note = s => { log += s + '\n'; console.log(s); };
function rend(lot, cnt, essais, testables) { let tsv = 'texte\tverifications\tsystemes_coherents\n'; for (let t = 0; t < NT; t++) for (let v = 1; v < 25; v++) if (cnt[t][v]) tsv += [t, v, cnt[t][v]].join('\t') + '\n'; fs.writeFileSync(PRE + '_' + lot + '_cnt.tsv', tsv);
  const niv = t => { let x = 0; for (let v = 1; v < 25; v++) if (cnt[t][v]) x = v; return x; }, s6 = t => cnt[t].slice(6).reduce((a, b) => a + b, 0), mel = []; for (let t = 1; t < NT; t++) mel.push(t);
  note(lot + ' : systemes par texte ' + essais + ', testables (6 verifications ou plus) ' + testables + ' (' + Math.round((Date.now() - t0) / 1000) + ' s)');
  note('    K4 par nombre de verifications : ' + cnt[0].map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') + ' ; niveau maximal K4 ' + niv(0) + ', melanges ' + Math.max(...mel.map(niv)) + ' ; coherents a 6 ou plus : K4 ' + s6(0) + ', melanges ' + mel.map(s6).join(' '));
  const f = DELTA ? 'work/W27-B/res/k4_' + lot + '_j' + (DELTA === 1 ? 26 : 25) + '_comptes.tsv' : 'work/W23-C/res/k4_' + lot + '_comptes.tsv'; if (FTX) return; if (!fs.existsSync(f)) { note('    pas de fichier du sous-agent ' + f); return; }
  const ag = new Map(); for (const ln of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const q = ln.split('\t'); if (q[0] === lot && q[1] === String(DELTA === 0 ? 0 : DELTA === 1 ? 26 : 25)) ag.set(q[2] + '|' + q[3], +q[4]); }
  let same = 0, diff = 0; const ex = [], vus = new Set();
  for (let t = 0; t < NT; t++) for (let v = 1; v < 25; v++) { const k = t + '|' + v, a = ag.has(k) ? ag.get(k) : 0; vus.add(k); if ((lot === 'C4' || lot === 'C5') && v === 1) continue; if (!cnt[t][v] && !ag.has(k)) continue; if (cnt[t][v] === a) same++; else { diff++; if (ex.length < 5) ex.push('texte ' + t + ' verifications ' + v + ' : ici ' + cnt[t][v] + ', sous-agent ' + a); } }
  for (const k of ag.keys()) if (!vus.has(k)) { diff++; ex.push('ligne du sous-agent hors portee : ' + k); }
  note('    comparaison a ' + f + ' (jeu 0) : lignes identiques ' + same + ', ecarts ' + diff); for (const e of ex) note('    ECART ' + e); }

// ---------- C1 et C2 : autocle + pas ----------
for (const lot of ['C1', 'C2']) { if (!LOTS.includes(lot)) continue; const cnt = nouveau(); let essais = 0, testables = 0;
  for (let L = 1; L <= 96; L++) { const pos = POS.filter(i => lot === 'C1' ? i >= L : (i - L >= 0 && KNOWN[i - L])); if (pos.length < 2) continue;
    for (const [p1, p2] of COUPLES) { const cons = contraintes(p1, p2, pos), v = cons.length; if (!v) continue; const qs = QS(p1, p2), S = qs.map(q => cons.map(c => somme(c, k => Math.floor(pos[k] / q))));
      essais += 8 * 25 * qs.length; if (v >= 6) testables += 8 * 25 * qs.length;
      for (let t = 0; t < NT; t++) for (const dv of DVS) for (const sg of [1, -1]) { const a = dv >> 1, base = cons.map(c => somme(c, k => dval(t, dv, pos[k]) - sg * (lot === 'C1' ? RC[t][a][pos[k] - L] : RP[a][pos[k] - L])));
        for (let qi = 0; qi < qs.length; qi++) for (let d = 1; d <= 25; d++) { let ok = true; for (let ci = 0; ci < v; ci++) if ((base[ci] - d * S[qi][ci]) % 26 !== 0) { ok = false; break; } if (ok) cnt[t][v]++; } } } }
  rend(lot, cnt, essais, testables); }

// ---------- C3 : deux pas ----------
if (LOTS.includes('C3')) { const cnt = nouveau(); let essais = 0, testables = 0;
  for (const [p1, p2] of COUPLES) { if (p1 === p2) continue; const cons = contraintes(p1, p2, IDX), v = cons.length; if (!v) continue; essais += 4 * 625; if (v >= 6) testables += 4 * 625;
    const S1 = cons.map(c => somme(c, k => Math.floor(IDX[k] / p1))), S2 = cons.map(c => somme(c, k => Math.floor(IDX[k] / p2)));
    for (let t = 0; t < NT; t++) for (const dv of DVS) { const base = cons.map(c => somme(c, k => dval(t, dv, POS[k])));
      for (let d1 = 1; d1 <= 25; d1++) for (let d2 = 1; d2 <= 25; d2++) { let ok = true; for (let ci = 0; ci < v; ci++) if ((base[ci] - d1 * S1[ci] - d2 * S2[ci]) % 26 !== 0) { ok = false; break; } if (ok) cnt[t][v]++; } } }
  rend('C3', cnt, essais, testables); }

// ---------- C4 et C5 : gros flux + pas ----------
function tableDe(cons, nf, val) {   // val(w, k) = valeur du flux w a la position POS[k]
  const v = cons.length, m = new Map();
  for (let w = 0; w < nf; w++) { let key = 0, mul = 1; const reste = v > 6 ? new Int8Array(v - 6) : null;
    for (let ci = 0; ci < v; ci++) { let s = 0; for (const [k, co] of cons[ci]) s += co * val(w, k); s = m26(s); if (ci < 6) { key += s * mul; mul *= 26; } else reste[ci - 6] = s; }
    if (v <= 6) m.set(key, (m.get(key) || 0) + 1); else { const l = m.get(key); if (l) l.push(reste); else m.set(key, [reste]); } }
  return m; }
function cherche(m, v, tr) { let key = 0, mul = 1; for (let ci = 0; ci < Math.min(v, 6); ci++) { key += tr[ci] * mul; mul *= 26; } const r = m.get(key); if (!r) return 0; if (v <= 6) return r;
  let n = 0; for (const reste of r) { let ok = true; for (let ci = 6; ci < v; ci++) if (reste[ci - 6] !== tr[ci]) { ok = false; break; } if (ok) n++; } return n; }
for (const lot of ['C4', 'C5']) { if (!LOTS.includes(lot)) continue; let FL, nf, ntab;
  if (lot === 'C4') { const WS = [], vus = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); WS.push(s); } }
    if (WS.length !== 17430) throw new Error('fenetres ' + WS.length); nf = WS.length; ntab = 2; FL = AL.map(a => WS.map(w => Int8Array.from(IDX, i => a.indexOf(w[i])))); }
  else { const vus = new Set(), G = []; for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
      for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.join(''); if (vus.has(s)) continue; vus.add(s); G.push(Int8Array.from(IDX, i => k[i])); }
    if (G.length !== 221082) throw new Error('Gromark ' + G.length); nf = G.length; ntab = 1; FL = [G]; }
  const cnt = nouveau(), tr = new Int32Array(24); let essais = 0, testables = 0;
  for (const [p1, p2] of COUPLES) { const cons = contraintes(p1, p2, IDX), v = cons.length; if (!v) continue; const qs = QS(p1, p2), S = qs.map(q => cons.map(c => somme(c, k => Math.floor(IDX[k] / q))));
    essais += nf * 8 * 25 * qs.length; if (v >= 6) testables += nf * 8 * 25 * qs.length;
    const tables = []; for (let a = 0; a < ntab; a++) tables.push(tableDe(cons, nf, (w, k) => FL[a][w][k]));
    for (let t = 0; t < NT; t++) for (const dv of DVS) { const base = cons.map(c => somme(c, k => dval(t, dv, POS[k]))), m = tables[ntab === 2 ? dv >> 1 : 0];
      for (let qi = 0; qi < qs.length; qi++) for (let d = 1; d <= 25; d++) for (const sg of [1, -1]) { for (let ci = 0; ci < v; ci++) tr[ci] = m26(sg * (base[ci] - d * S[qi][ci])); cnt[t][v] += cherche(m, v, tr); } } }
  rend(lot, cnt, essais, testables); }
note('duree ' + Math.round((Date.now() - t0) / 1000) + ' s'); fs.writeFileSync(PRE + '_' + LOTS.join('') + '_log.txt', log);
