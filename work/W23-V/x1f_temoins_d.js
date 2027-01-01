// work/W23-V/x1f_temoins_d.js : session principale, vague 23. TEMOINS PLANTES pour les lots Gromark (Da, Db, Dc) de
// verif_x1f.js. Chiffreur a part (n'importe pas le solveur). Memes conventions que x1f_temoins.js :
//   Da : C_i = y_i + s*y_(i-L) + e*t_i.      Db : w_i = y_i + e*t_i ; C_i = w_i + s*w_(i-L).
//   Dc : y_i = mu[(A(P_i) + e*t_i) mod 26] ; C_i = y_i + s*y_(i-L).   y_i = mu[A(P_i)] pour Da, Db ; amorces au hasard
//   pour i < L ; t = flux Gromark (regle 1 : k[n] = k[n-m] + k[n-m+1] ; regle 2 : k[n] = k[n-1] + k[n-m] ; mod 10).
// Usage : node work/W23-V/x1f_temoins_d.js   Sorties : work/W23-V/x1f_tem_<id>.txt (id<TAB>texte, un fichier par
//         temoin), work/W23-V/x1f_tem_d_secrets.json.
'use strict';
const fs = require('fs'), AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const W = [
  { id: 'XD1', lot: 'Dc', tab: 0, L: 9, s: 1, e: 1, regle: 2, amorce: '31415', clair: 0, graine: 601 }, { id: 'XD2', lot: 'Dc', tab: 1, L: 4, s: -1, e: -1, regle: 1, amorce: '27', clair: 1, graine: 602 },
  { id: 'XD3', lot: 'Da', tab: 0, L: 6, s: 1, e: 1, regle: 1, amorce: '808', clair: 2, graine: 603 }, { id: 'XD4', lot: 'Db', tab: 1, L: 3, s: -1, e: 1, regle: 2, amorce: '5091', clair: 3, graine: 604 }];
for (const w of W) { const r = rng(w.graine), P = clairs[w.clair], al = AL[w.tab], mu = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mu[i], mu[j]] = [mu[j], mu[i]]; }
  const m = w.amorce.length, t = Array.from(w.amorce, Number); for (let n = m; n < 97; n++) t[n] = (w.regle === 1 ? t[n - m] + t[n - m + 1] : t[n - 1] + t[n - m]) % 10; w.flux = t.join('');
  const a = Array.from(P, ch => al.indexOf(ch)), y = a.map((x, i) => w.lot === 'Dc' ? mu[m26(x + w.e * t[i])] : mu[x]), z = w.lot === 'Db' ? y.map((v, i) => m26(v + w.e * t[i])) : y, c = [];
  for (let i = 0; i < 97; i++) { let v = z[i] + (i >= w.L ? w.s * z[i - w.L] : Math.floor(r() * 26)); if (w.lot === 'Da') v += w.e * t[i]; c.push(m26(v)); }
  fs.writeFileSync('work/W23-V/x1f_tem_' + w.id + '.txt', w.id + '\t' + c.map(v => al[v]).join('') + '\n'); }
fs.writeFileSync('work/W23-V/x1f_tem_d_secrets.json', JSON.stringify(W, null, 1)); console.log(W.map(w => w.id + ':' + w.lot + ' L=' + w.L).join(' '));
