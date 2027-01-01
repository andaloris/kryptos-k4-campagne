// work/W23-V/x1f_temoins.js : session principale, vague 23. TEMOINS PLANTES pour verif_x1f.js (masque libre, autocle sur
// le texte masque, troisieme etage a flux connu). Chiffreur a part (n'importe pas le solveur).
//   A  : C_i = y_i + s*y_(i-L) + e*A(C_(i-L2)), amorces au hasard pour i < L et i < L2 ; y_i = mu[A(P_i)].
//   Ba : C_i = y_i + s*y_(i-L) + e*t_i.      Bb : w_i = y_i + e*t_i ; C_i = w_i + s*w_(i-L).
//   Bc : y_i = mu[(A(P_i) + e*t_i) mod 26] ; C_i = y_i + s*y_(i-L).     t = fenetre de work/W6-R/textes.txt (ligne, offset).
// Usage : node work/W23-V/x1f_temoins.js   Sorties : work/W23-V/x1f_tem_<lot>.txt (id<TAB>texte), x1f_tem_secrets.json.
'use strict';
const fs = require('fs'), AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const lignes = new Map(fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return [f[0], f[1].toUpperCase().replace(/[^A-Z]/g, '')]; }));
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const W = [
  { id: 'XA1', lot: 'A', tab: 0, L: 3, s: 1, L2: 7, e: 1, clair: 0, graine: 501 }, { id: 'XA2', lot: 'A', tab: 1, L: 5, s: -1, L2: 2, e: -1, clair: 1, graine: 502 },
  { id: 'XA3', lot: 'A', tab: 1, L: 1, s: 1, L2: 3, e: 1, clair: 2, graine: 503 }, { id: 'XA4', lot: 'A', tab: 0, L: 8, s: -1, L2: 20, e: -1, clair: 3, graine: 504 },
  { id: 'XB1', lot: 'Ba', tab: 0, L: 4, s: 1, ligne: 'pt:K2eng', o: 30, e: 1, clair: 4, graine: 505 }, { id: 'XB2', lot: 'Ba', tab: 1, L: 11, s: -1, ligne: 'ct:K3', o: 120, e: -1, clair: 0, graine: 506 },
  { id: 'XB3', lot: 'Bb', tab: 1, L: 2, s: -1, ligne: 'pt:K3', o: 77, e: 1, clair: 1, graine: 507 }, { id: 'XB4', lot: 'Bb', tab: 0, L: 9, s: 1, ligne: 'ct:K2', o: 5, e: -1, clair: 2, graine: 508 },
  { id: 'XB5', lot: 'Bc', tab: 0, L: 1, s: 1, ligne: 'ct:K2', o: 200, e: -1, clair: 3, graine: 509 }, { id: 'XB6', lot: 'Bc', tab: 1, L: 5, s: -1, ligne: 'tab:rows_full', o: 0, e: 1, clair: 4, graine: 510 }];
const par = new Map();
for (const w of W) { const r = rng(w.graine), P = clairs[w.clair], al = AL[w.tab], mu = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mu[i], mu[j]] = [mu[j], mu[i]]; }
  let t = null; if (w.lot !== 'A') { const tx = lignes.get(w.ligne); if (!tx || tx.length < w.o + 97) throw new Error('fenetre ' + w.ligne + '@' + w.o); t = Array.from(tx.substr(w.o, 97), ch => al.indexOf(ch)); w.fenetre = tx.substr(w.o, 97); }
  const a = Array.from(P, ch => al.indexOf(ch)), y = a.map((x, i) => w.lot === 'Bc' ? mu[m26(x + w.e * t[i])] : mu[x]), z = w.lot === 'Bb' ? y.map((v, i) => m26(v + w.e * t[i])) : y, c = [];
  for (let i = 0; i < 97; i++) { let v = z[i] + (i >= w.L ? w.s * z[i - w.L] : Math.floor(r() * 26)); if (w.lot === 'A') v += i >= w.L2 ? w.e * c[i - w.L2] : Math.floor(r() * 26); if (w.lot === 'Ba') v += w.e * t[i]; c.push(m26(v)); }
  if (!par.has(w.lot)) par.set(w.lot, []); par.get(w.lot).push(w.id + '\t' + c.map(v => al[v]).join('')); }
for (const [lot, ls] of par) fs.writeFileSync('work/W23-V/x1f_tem_' + lot + '.txt', ls.join('\n') + '\n');
fs.writeFileSync('work/W23-V/x1f_tem_secrets.json', JSON.stringify(W, null, 1)); console.log(W.map(w => w.id + ':' + w.lot).join(' '));
