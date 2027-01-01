// work/W24-V/w24c_temoins.js : session principale, vague 24. CHIFFREUR A PART des temoins de verif_w24c.js (n'importe
// aucun solveur). Clair a mots connus en place (work/W4-G/clairs.txt) ; delta +1 : vrai texte de 98 lettres (une
// lettre X inseree a l'indice 48 du clair), chiffre, puis la lettre d'indice vrai g est OMISE de la gravure ;
// delta -1 : vrai texte de 96 lettres (lettre d'indice 48 retiree du clair), chiffre, puis une lettre au hasard est
// AJOUTEE a l'indice grave g. Masque mu au hasard (graine fixe), autocle par le vrai chiffre (amorce au hasard).
//   place P : A(C_i) = mu[A(P_i)] - sAC*A(c[i-L]) [- sAC2*A(c[i-L2])] - sS*y_i
//   place M : A(C_i) = mu[A(P_i) + sS*y_i] - sAC*A(c[i-L])
//   flux y a l'indice vrai i : RK = rang de la lettre i de la fenetre (0 au-dela de 96) ; GR = terme i du Gromark
//   (amorce, regle) ; PG = d*floor(i/q).
// Usage : node work/W24-V/w24c_temoins.js   Sorties : work/W24-V/w24c_tem_<id>.txt (un temoin par fichier),
//         work/W24-V/w24c_tem_secrets.json.
'use strict';
const fs = require('fs'), N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const CL = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').split(/\r?\n/).map(l => l.trim()).filter(l => l.length === N);
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const WS = [], vus = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (!vus.has(s)) { vus.add(s); WS.push(s); } } }
const W = [
  { id: 'C1', lot: 'P_ACRK', place: 'P', delta: 1, g: 40, tab: 0, L: 3, sAC: 1, sS: -1, flux: { RK: 1234 }, clair: 0 },
  { id: 'C2', lot: 'P_ACPG', place: 'P', delta: -1, g: 50, tab: 1, L: 1, sAC: -1, sS: 1, flux: { PG: [7, 11] }, clair: 1 },
  { id: 'C3', lot: 'M_GRAC', place: 'M', delta: 1, g: 63, tab: 1, L: 10, sAC: 1, sS: -1, flux: { GR: ['4173', 1] }, clair: 2 },
  { id: 'C4', lot: 'M_RKAC', place: 'M', delta: -1, g: 34, tab: 0, L: 2, sAC: -1, sS: 1, flux: { RK: 9000 }, clair: 3 },
  { id: 'C5', lot: 'P_ACGR', place: 'P', delta: -1, g: 45, tab: 0, L: 5, sAC: -1, sS: -1, flux: { GR: ['90211', 2] }, clair: 4 },
  { id: 'C6', lot: 'P_ACAC', place: 'P', delta: 1, g: 47, tab: 1, L: 1, L2: 4, sAC: 1, sAC2: 1, clair: 0 },
  { id: 'C7', lot: 'P_AC', place: 'P', delta: 1, g: 55, tab: 0, L: 2, sAC: -1, clair: 1 },
  { id: 'C8', lot: 'M_PGAC', place: 'M', delta: 1, g: 36, tab: 0, L: 6, sAC: 1, sS: 1, flux: { PG: [5, 3] }, clair: 2 },
  { id: 'C9', lot: 'M_GRAC', place: 'M', delta: -1, g: 62, tab: 0, L: 36, sAC: -1, sS: 1, flux: { GR: ['58', 2] }, clair: 3 } ];
for (const w of W) { const r = rng(900 + W.indexOf(w)), al = AL[w.tab], mu = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mu[i], mu[j]] = [mu[j], mu[i]]; }
  const cl = CL[w.clair], vrai = w.delta === 1 ? cl.slice(0, 48) + 'X' + cl.slice(48) : cl.slice(0, 48) + cl.slice(49), n = vrai.length;
  let y = new Array(n).fill(0); if (w.flux && w.flux.RK !== undefined) { const f = WS[w.flux.RK]; y = y.map((_, i) => i < N ? al.indexOf(f[i]) : 0); w.fenetre = f; }
  if (w.flux && w.flux.GR) { const [am, regle] = w.flux.GR, L = am.length, k = Array.from(am, Number); for (let i = L; i < n; i++) k[i] = (regle === 1 ? k[i - L] + k[i - L + 1] : k[i - 1] + k[i - L]) % 10; y = k.slice(0, n); }
  if (w.flux && w.flux.PG) { const [q, d] = w.flux.PG; y = y.map((_, i) => (d * Math.floor(i / q)) % 26); }
  const c = []; for (let i = 0; i < n; i++) { const P = al.indexOf(vrai[i]), a1 = i >= w.L ? c[i - w.L] : Math.floor(r() * 26), a2 = w.L2 ? (i >= w.L2 ? c[i - w.L2] : Math.floor(r() * 26)) : 0;
    c[i] = w.place === 'P' ? m26(mu[P] - w.sAC * a1 - (w.L2 ? w.sAC2 * a2 : 0) - (w.sS || 0) * y[i]) : m26(mu[m26(P + w.sS * y[i])] - w.sAC * a1); }
  const cc = c.map(v => al[v]).join(''), grave = w.delta === 1 ? cc.slice(0, w.g) + cc.slice(w.g + 1) : cc.slice(0, w.g) + al[Math.floor(r() * 26)] + cc.slice(w.g);
  if (grave.length !== N) throw new Error('longueur ' + w.id); w.grave = grave; fs.writeFileSync('work/W24-V/w24c_tem_' + w.id + '.txt', w.id + '\t' + grave + '\n'); }
fs.writeFileSync('work/W24-V/w24c_tem_secrets.json', JSON.stringify(W, null, 1)); console.log(W.length + ' temoins');
