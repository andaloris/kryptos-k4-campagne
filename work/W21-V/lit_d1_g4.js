// work/W21-V/lit_d1_g4.js : session principale, vague 21. LECTURE DIRECTE des systemes coherents de K4 du lot G4
// (une cle periodique libre + deux flux Gromark) sous l'hypothese « lettre perdue ou ajoutee dans la gravure », a partir
// d'un nombre de verifications donne. Complete verif_d1_b.js, qui compte sans lister.
// Hypothese : d[i] = k[x mod p] + s1*g1[x] + s2*g2[x] (mod 26), x = i (positions 0-33), i + delta (positions 63-96) ;
//   entre 34 et 62 la position de la lettre en cause est inconnue : deux lectures, x = i (variante A) et x = i + delta (B).
//   d = rang(C) - rang(P) (c-p) ou rang(C) + rang(P) (c+p), tableau std ou KRYPTOS. Signes : ++, --, +-.
// Usage   : node work/W21-V/lit_d1_g4.js <delta> <vmin>
// Entrees : work/W6-F/jeux.json (K4, lettres connues), work/W2-P4/quadgrams.txt.
// Sortie  : work/W21-V/lit_d1_g4_delta<delta>.txt : par systeme (periode, flux, amorces, regles, signes, verifications) :
//           clair relu (variantes A et B, « ? » si le rang de cle est inconnu), note moyenne des quadgrammes sur les
//           fenetres de 4 lettres entierement hors mots connus et hors zone 34-62 (positions 0-20 et 74-96).
'use strict';
const fs = require('fs');
const DELTA = parseInt(process.argv[2], 10), VMIN = parseInt(process.argv[3], 10);
if (![1, -1].includes(DELTA) || !(VMIN >= 6)) { console.error('usage : node lit_d1_g4.js <1|-1> <vmin>'); process.exit(2); }
const N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), K4 = J.K4;
const KNOWN = new Array(N).fill(null); J.pairs.forEach(p => { KNOWN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
const IDX = POS.map(i => i >= 63 ? i + DELTA : i);
// quadgrammes
const Q = new Map(); let total = 0;
for (const ln of fs.readFileSync('work/W2-P4/quadgrams.txt', 'utf8').split(/\r?\n/)) { const f = ln.split(/\s+/); if (f.length >= 2 && f[0].length === 4) { Q.set(f[0], +f[1]); total += +f[1]; } }
const plancher = Math.log10(0.01 / total), note4 = s => Q.has(s) ? Math.log10(Q.get(s) / total) : plancher;
// flux Gromark distincts sur 97 termes (meme ordre que verif_d1_b.js), 99 termes gardes pour la lecture
const GF = [], GD = [], G24 = []; { const vus = new Set();
  for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N + 2); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
    for (let n = L; n < N + 2; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.subarray(0, N).join(''); if (vus.has(s)) continue; vus.add(s);
    GF.push(k); GD.push(String(a).padStart(L, '0') + '/r' + regle); G24.push(Int8Array.from(IDX, i => k[i])); } }
const NG = GF.length;
function pairesDe(p) { const last = new Map(), A = [], B = []; for (let k = 0; k < 24; k++) { const r = IDX[k] % p; if (last.has(r)) { A.push(last.get(r)); B.push(k); } last.set(r, k); } return { v: A.length, A, B }; }
const RC = AL.map(a => Array.from(K4, ch => a.indexOf(ch))), RP = AL.map(a => KNOWN.map(ch => ch ? a.indexOf(ch) : -1));
const dval = (dv, i) => RC[dv >> 1][i] + ((dv & 1) ? 1 : -1) * RP[dv >> 1][i];
const sys = [];
for (let p = 1; p <= 20; p++) { const pr = pairesDe(p), v = pr.v; if (v < VMIN) continue; const kk = Math.min(v, 6), map = new Map();
  const diff = (w, k) => (G24[w][pr.A[k]] - G24[w][pr.B[k]] + 26) % 26;
  for (let w = 0; w < NG; w++) { let key = 0, mul = 1; for (let k = 0; k < kk; k++) { key += diff(w, k) * mul; mul *= 26; } const l = map.get(key); if (l) l.push(w); else map.set(key, [w]); }
  const tr = new Int32Array(24);
  for (let dv = 0; dv < 4; dv++) { const dd = []; for (let k = 0; k < v; k++) dd.push(m26(dval(dv, POS[pr.A[k]]) - dval(dv, POS[pr.B[k]])));
    for (let w = 0; w < NG; w++) for (const cas of ['++', '--', '+-']) {
      for (let k = 0; k < v; k++) { const r = diff(w, k); tr[k] = cas === '++' ? (dd[k] - r + 26) % 26 : cas === '--' ? (52 - dd[k] - r) % 26 : (r - dd[k] + 26) % 26; }
      let key = 0, mul = 1; for (let k = 0; k < kk; k++) { key += tr[k] * mul; mul *= 26; }
      const l = map.get(key); if (!l) continue;
      for (const w2 of l) { if (w2 === w || (cas !== '+-' && w2 < w)) continue; let ok = true; for (let k = 6; k < v; k++) if (diff(w2, k) !== tr[k]) { ok = false; break; } if (ok) sys.push({ p, v, dv, w1: w, w2, cas }); } } } }
let out = 'lit_d1_g4.js delta=' + DELTA + ' vmin=' + VMIN + ' -- ' + new Date().toLocaleString('fr-FR') + '\nsystemes coherents de K4 a ' + VMIN + ' verifications ou plus : ' + sys.length + '\n';
const zones = []; for (let i = 0; i + 3 <= 20; i++) zones.push(i); for (let i = 74; i + 3 <= 96; i++) zones.push(i);
let meilleur = -99;
for (const s of sys) { const a = s.dv >> 1, al = AL[a], s1 = s.cas === '--' ? -1 : 1, s2 = s.cas === '++' ? 1 : -1, g1 = GF[s.w1], g2 = GF[s.w2];
  const key = new Array(s.p).fill(null); let coh = true;
  for (let k = 0; k < 24; k++) { const e = m26(dval(s.dv, POS[k]) - s1 * g1[IDX[k]] - s2 * g2[IDX[k]]), r = IDX[k] % s.p; if (key[r] === null) key[r] = e; else if (key[r] !== e) coh = false; }
  const lit = x => i => { const xi = x(i); if (xi < 0 || key[xi % s.p] === null) return '?'; const d = key[xi % s.p] + s1 * g1[xi] + s2 * g2[xi]; return al[m26((s.dv & 1) ? d - RC[a][i] : RC[a][i] - d)]; };
  const fA = lit(i => i <= 62 ? i : i + DELTA), fB = lit(i => i <= 33 ? i : i + DELTA);
  const A = Array.from({ length: N }, (_, i) => fA(i)).join(''), B = Array.from({ length: N }, (_, i) => fB(i)).join('');
  let n = 0, tot = 0; for (const i of zones) { const q = A.substr(i, 4); if (q.includes('?')) continue; n++; tot += note4(q); }
  const note = n ? tot / n : NaN; if (n >= 30 && note > meilleur) meilleur = note;
  out += '\np=' + s.p + ' verifications=' + s.v + ' flux=' + ['std c-p', 'std c+p', 'kry c-p', 'kry c+p'][s.dv] + ' signes=' + s.cas + ' gromark1=' + GD[s.w1] + ' gromark2=' + GD[s.w2] + ' coherence relue=' + (coh ? 'oui' : 'NON') + ' rangs de cle connus=' + key.filter(x => x !== null).length + '/' + s.p + '\n';
  out += '  A (x = i jusqu a 62)   : ' + A + '\n  B (x = i+delta des 34) : ' + B + '\n  mots connus relus : ' + A.slice(21, 34) + ' ' + A.slice(63, 74) + ' ; hors mots connus et hors 34-62 : ' + n + ' fenetres, note ' + (n ? note.toFixed(3) : '-') + '\n';
}
out += '\nmeilleure note (30 fenetres ou plus) : ' + (meilleur > -99 ? meilleur.toFixed(3) : 'aucune') + ' ; anglais vers -4,2, hasard vers -8,3, alerte au-dessus de -5,2\n';
fs.writeFileSync('work/W21-V/lit_d1_g4_delta' + DELTA + '.txt', out); process.stdout.write(out);
