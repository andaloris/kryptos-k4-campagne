// verifie.js -- W19-B : revérification INDEPENDANTE (Node, code distinct du solveur C#) des carres Playfair renvoyes par pf.exe.
// Role    : pour chaque ligne "cellule<TAB>texte<TAB>cle<TAB>carre" d'un fichier _liste.txt, refait les contraintes de digramme
//           depuis le chiffre et les parametres de la cellule, et verifie que le carre les reproduit (regles droite/bas/rectangle).
//           Si un fichier temoins.json est donne : verifie aussi que la cellule vraie et la vraie cle de chaque temoin figurent dans la liste.
// Usage   : node verifie.js textes.txt liste.txt [temoins.json lot]
// Sortie  : stdout (lignes OK / ECHEC / bilan).
const fs = require('fs');
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const TAB = { std: STD, kry: KRY };
const KNOWN = {}; 'EASTNORTHEAST'.split('').forEach((c, i) => KNOWN[21 + i] = c); 'BERLINCLOCK'.split('').forEach((c, i) => KNOWN[63 + i] = c);
const texts = {}; fs.readFileSync(process.argv[2], 'utf8').split(/\r?\n/).filter(x => x.trim()).forEach(l => { const [id, t] = l.split('\t'); texts[id] = t.trim(); });
const lines = fs.readFileSync(process.argv[3], 'utf8').split(/\r?\n/).filter(x => x.trim());

function constraints(cell, C, key) {
  const f = {}; cell.split('|').slice(1).forEach(kv => { const [k, v] = kv.split('='); f[k] = v; });
  const lot = cell.split('|')[0];
  const ph = lot === 'REG' ? +f.ph : +f.ph; const out = [];
  const T = TAB[f.T || 'std'];
  const r = (ch) => T.indexOf(ch), l = (x) => T[((x % 26) + 26) % 26];
  const dg = []; for (let s = ph; s + 1 < 97; s += 2) if (KNOWN[s] && KNOWN[s + 1]) dg.push(s);
  if (lot === 'REG') for (const s of dg) out.push([KNOWN[s], KNOWN[s + 1], C[s], C[s + 1]]);
  else if (lot === 'B1') {
    const L = +f.L, sg = f.s === '+1' ? 1 : -1;
    const D = i => l(r(C[i]) - sg * r(C[i - L]));
    for (const s of dg) if (s >= L) out.push([KNOWN[s], KNOWN[s + 1], D(s), D(s + 1)]);
  } else if (lot === 'B2') {
    const p = +f.p; const k = key.split('').map(ch => r(ch));
    const D = i => f.form === 'C-k' ? l(r(C[i]) - k[i % p]) : l(k[i % p] - r(C[i]));
    for (const s of dg) out.push([KNOWN[s], KNOWN[s + 1], D(s), D(s + 1)]);
  } else if (lot === 'B3') {
    const p = +f.p; const k = key.split('').map(ch => r(ch));
    const Pp = i => f.form === 'P+k' ? l(r(KNOWN[i]) + k[i % p]) : l(k[i % p] - r(KNOWN[i]));
    for (const s of dg) out.push([Pp(s), Pp(s + 1), C[s], C[s + 1]]);
  }
  return out;
}
function checkSquare(sqs, cons) {
  const rows = sqs.split('/'); const n = rows.length; const grid = rows.join('');
  if (rows.some(r => r.length !== n)) return 'carre mal forme';
  const seen = new Set(); for (const ch of grid) if (ch !== '.') { if (seen.has(ch)) return 'lettre en double ' + ch; seen.add(ch); }
  const pos = ch => { const i = grid.indexOf(ch); if (i < 0) return null; return [Math.floor(i / n), i % n]; };
  const g = (r, c) => grid[r * n + c];
  for (const [a, b, c, d] of cons) {
    if (a === b) return 'lettres doublees'; const pa = pos(a), pb = pos(b); if (!pa || !pb) return 'lettre absente';
    let o; if (pa[0] === pb[0]) o = [g(pa[0], (pa[1] + 1) % n), g(pb[0], (pb[1] + 1) % n)];
    else if (pa[1] === pb[1]) o = [g((pa[0] + 1) % n, pa[1]), g((pb[0] + 1) % n, pb[1])];
    else o = [g(pa[0], pb[1]), g(pb[0], pa[1])];
    if (o[0] !== c || o[1] !== d) return `digramme ${a}${b}->${c}${d} donne ${o.join('')}`;
  }
  return null;
}
let ok = 0, bad = 0; const listed = {};
for (const ln of lines) {
  const [cell, id, key, sq] = ln.split('\t');
  const cons = constraints(cell, texts[id], key);
  const err = checkSquare(sq, cons);
  if (err) { bad++; console.log('ECHEC', cell, id, key, err); } else ok++;
  (listed[id] = listed[id] || []).push({ cell, key });
}
console.log(`lignes verifiees : ${ok} OK, ${bad} ECHEC`);
if (process.argv[4]) {
  const tem = JSON.parse(fs.readFileSync(process.argv[4], 'utf8')); const lot = process.argv[5];
  for (const t of tem) {
    if (!t.id.startsWith('W' + lot) && !(lot === 'REG' && t.id.startsWith('WR'))) continue;
    const L = listed[t.id] || [];
    const hit = L.some(x => x.cell === t.cell && (t.key === '-' || x.key === t.key));
    console.log('TEMOIN', t.id, t.cell, 'cle=' + t.key, hit ? 'RETROUVE' : 'NON RETROUVE', '(lignes listees pour ce temoin : ' + L.length + ')');
  }
}
