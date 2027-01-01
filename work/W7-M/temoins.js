// But : fabriquer 3 faux chiffrés de 97 lettres avec une règle écrite séparément (accès direct aux rangées de grille.txt),
//       même clair connu aux 24 positions, reste du clair = lettres tirées au hasard (graine fixe).
// Entrées : grille.txt. Sorties : temoins.txt (chiffré + paramètres) et temoins_chiffres.txt.
// Date : 2026-12-14
const fs = require('fs'), path = require('path');
const lines = fs.readFileSync(path.join(__dirname, 'grille.txt'), 'utf8').split('\n').filter(l => /^\s?\d+ \[/.test(l));
const rows = lines.map(l => l.replace(/^\s*\d+ \[\s*\d+\] /, '').replace(/\r/g, ''));
const cip = rows.slice(0, 28), tab = rows.slice(28, 56);
if (cip.length !== 28 || tab.length !== 28) throw new Error('grille');
let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const known = {}; for (const [s, w] of [[22, 'EAST'], [26, 'NORTHEAST'], [64, 'BERLIN'], [70, 'CLOCK']]) for (let i = 0; i < w.length; i++) known[s - 1 + i] = w[i];
// emplacement de K4 : suite des lettres après le '?' de la rangée 25 puis rangées 26-28
const pos = []; { const q = cip[24].indexOf('?'); for (let r = 24; r < 28; r++) for (let i = (r === 24 ? q + 1 : 0); i < cip[r].length; i++) pos.push([r, i, cip[r].length]); }
function cell(rowsArr, r, c, just, rlo, rhi) { if (r < rlo || r > rhi || r >= rowsArr.length || r < 0) return null; const s = rowsArr[r]; const i = just === 'L' ? c : c - (32 - s.length); if (i < 0 || i >= s.length) return null; const ch = s[i]; return /[A-Z]/.test(ch) ? ch : null; }
function make(name, src, just, mirror, dr, dc, ap, ac, form, ka) {
  const A = [STD, KRY]; const rowsArr = src.rows; let ct = ''; let cov = 0; const keyl = [];
  for (let k = 0; k < 97; k++) { const [r, i, len] = pos[k]; const c = just === 'L' ? i : i + (32 - len);
    const cc = mirror ? 31 - c + dc : c + dc; const kl = cell(rowsArr, r + dr, cc, just, src.lo, src.hi); if (!kl) throw new Error('non couvert ' + k); keyl.push(kl);
    const kv = A[ka].indexOf(kl); const pl = known[k] || STD[Math.floor(rnd() * 26)]; const pi = A[ap].indexOf(pl);
    let ci = form === 0 ? pi + kv : form === 1 ? kv - pi : pi - kv; ci = ((ci % 26) + 26) % 26; ct += A[ac][ci]; }
  return { name, ct, src: src.name, just, mirror, dr, dc, ap, ac, form, ka, keyl: keyl.join('') };
}
// formes : 0 C=P+k ; 1 C=k-P ; 2 C=P-k
const S = { Ttop: { name: 'Ttop', rows: tab, lo: 0, hi: 13 }, Tbot: { name: 'Tbot', rows: tab, lo: 14, hi: 27 }, B: { name: 'B', rows: cip, lo: 14, hi: 27 }, T28: { name: 'T28', rows: tab, lo: 0, hi: 27 } };
const W3 = [
  make('T1 sans miroir', S.T28, 'L', 0, -20, 0, 0, 0, 0, 0),
  make('T2 miroir', S.T28, 'L', 1, -22, -1, 0, 0, 0, 0),
  make('T3 autre panneau (Tbot, miroir, KRYPTOS)', S.Tbot, 'R', 1, -10, 1, 1, 1, 1, 1),
];
fs.writeFileSync(path.join(__dirname, 'temoins.txt'), W3.map(w => JSON.stringify(w)).join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'temoins_chiffres.txt'), W3.map(w => w.ct).join('\n') + '\n');
console.log(W3.map(w => w.name + ' ' + w.ct.slice(0, 30)).join('\n'));
