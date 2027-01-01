// work/W22-V/x1_temoins.js : session principale, vague 22. TEMOINS PLANTES pour verif_x1.js (masque libre puis autocle
// sur le texte masque). Chiffreur a part : y_i = mu[lettre claire i] (mu = permutation au hasard), rang chiffre
// A(C_i) = y_i + s*y_(i-L) pour i >= L, y_i + amorce au hasard sinon ; lettre = tableau[rang].
// Usage : node work/W22-V/x1_temoins.js     Sorties : work/W22-V/x1_temoins.txt (id<TAB>texte), x1_temoins_secrets.json.
'use strict';
const fs = require('fs'), AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const W = [{ id: 'X1T1', tab: 0, L: 9, s: 1, clair: 0, graine: 401 }, { id: 'X1T2', tab: 1, L: 43, s: -1, clair: 1, graine: 402 }, { id: 'X1T3', tab: 1, L: 20, s: 1, clair: 2, graine: 403 }, { id: 'X1T4', tab: 0, L: 1, s: -1, clair: 3, graine: 404 }, { id: 'X1T5', tab: 0, L: 60, s: 1, clair: 4, graine: 405 }];
const lignes = W.map(w => { const r = rng(w.graine), P = clairs[w.clair], mu = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mu[i], mu[j]] = [mu[j], mu[i]]; }
  const y = Array.from(P, ch => mu[ch.charCodeAt(0) - 65]); let C = ''; for (let i = 0; i < 97; i++) C += AL[w.tab][m26(y[i] + (i >= w.L ? w.s * y[i - w.L] : Math.floor(r() * 26)))]; return w.id + '\t' + C; });
fs.writeFileSync('work/W22-V/x1_temoins.txt', lignes.join('\n') + '\n'); fs.writeFileSync('work/W22-V/x1_temoins_secrets.json', JSON.stringify(W, null, 1));
console.log(W.map(w => w.id + ' tableau ' + w.tab + ' L=' + w.L + ' s=' + w.s).join(' ; '));
