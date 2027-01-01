// work/W22-V/w22a_etalon.js : session principale, vague 22. ETALONNAGE du critere « K4 a plus de cellules coherentes que
// tous les melanges » pour les lots A1 (X2 sans troisieme etage, 140 cellules) et A4 (X2 + cle progressive, 161 000
// cellules) de W22-A : meme test que verif_w22a.js (lettre claire -> A(C_i) + s1 A(P_(i-L1)) + s2 y_i, fonction
// injective), sur K4, sur les 20 melanges de la campagne et sur N melanges tires ici (permutations des 97 lettres de K4,
// generateur a graine fixe). Dit combien de melanges atteignent ou depassent le nombre de K4.
// Usage : node work/W22-V/w22a_etalon.js [N, defaut 2000]      Sortie : work/W22-V/w22a_etalon.txt
'use strict';
const fs = require('fs'), NS = parseInt(process.argv[2] || '2000', 10);
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), prs = J.pairs.slice().sort((a, b) => a.pos - b.pos), POS = prs.map(p => p.pos), CL = prs.map(p => p.p), PLid = Int8Array.from(CL, ch => ch.charCodeAt(0) - 65), KV = new Map(POS.map((i, q) => [i, q]));
const TX = fs.readFileSync('work/W13-K/textes_nul.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')[1].trim());
const PL = []; { const vp = new Set(); for (let q = 2; q <= 26; q++) for (let d = 1; d <= 25; d++) { const v = Int8Array.from(POS, i => (d * Math.floor(i / q)) % 26), k = v.join(','); if (!vp.has(k)) { vp.add(k); PL.push(v); } } }
const LAGS = []; for (let L = 1; L <= 96; L++) if (POS.some(i => KV.has(i - L))) LAGS.push(L);
const mA = new Int8Array(26), sA = new Int32Array(26), sB = new Int32Array(26); let stamp = 0;
function compte(txt) { let a1 = 0, a4 = 0; const U = new Int32Array(24), bP = new Int8Array(24);
  for (let tab = 0; tab < 2; tab++) { const al = AL[tab], RC = Int8Array.from(POS, i => al.indexOf(txt[i])), AP = Int8Array.from(CL, ch => al.indexOf(ch));
    for (const L1 of LAGS) { let nU = 0; for (let q = 0; q < 24; q++) if (KV.has(POS[q] - L1)) U[nU++] = q;
      for (const s1 of [1, -1]) { for (let j = 0; j < nU; j++) { const q = U[j]; bP[q] = m26(RC[q] + s1 * AP[KV.get(POS[q] - L1)]); }
        for (let k = -1; k < PL.length; k++) for (const s2 of (k < 0 ? [0] : [1, -1])) { stamp++; let ok = true;
          for (let j = 0; j < nU; j++) { const q = U[j], x = PLid[q], y = k < 0 ? bP[q] : m26(bP[q] + s2 * PL[k][q]); if (sA[x] === stamp) { if (mA[x] !== y) { ok = false; break; } } else { if (sB[y] === stamp) { ok = false; break; } sA[x] = stamp; mA[x] = y; sB[y] = stamp; } }
          if (ok) { if (k < 0) a1++; else a4++; } } } } } return [a1, a4]; }
let s = 20221219 >>> 0; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
const k4 = compte(TX[0]), camp = TX.slice(1).map(compte), tir = [];
for (let n = 0; n < NS; n++) { const a = TX[0].split(''); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } tir.push(compte(a.join(''))); }
const st = (v, k) => { const x = v.map(r => r[k]).sort((a, b) => a - b), n = x.length; return 'min ' + x[0] + ', mediane ' + x[n >> 1] + ', max ' + x[n - 1] + ' ; atteignent ou depassent K4 : ' + x.filter(y => y >= k4[k]).length + ' sur ' + n; };
let out = 'w22a_etalon.js -- ' + new Date().toLocaleString('fr-FR') + '\nA1 : K4 ' + k4[0] + ' cellules coherentes (attendu 54) ; 20 melanges de la campagne : ' + st(camp, 0) + ' ; ' + NS + ' melanges tires : ' + st(tir, 0) + '\n';
out += 'A4 : K4 ' + k4[1] + ' cellules coherentes (attendu 60564) ; 20 melanges de la campagne : ' + st(camp, 1) + ' ; ' + NS + ' melanges tires : ' + st(tir, 1) + '\n';
fs.writeFileSync('work/W22-V/w22a_etalon.txt', out); process.stdout.write(out);
