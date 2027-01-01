// chiffreur.js -- W19-B : chiffreur de TEMOINS plantes (Playfair + un etage aligne), ecrit a part du solveur (pf.cs, C#).
// Role    : fabrique des chiffres de 97 lettres, mots connus EASTNORTHEAST en 21 et BERLINCLOCK en 63 (0-indexe),
//           chiffres par Playfair (carre 6x6 ou 5x5 aleatoire, phase 0/1) + etage B1/B2/B3/REG de parametres connus.
// Usage   : node chiffreur.js            (ecrit temoins.json, temoins_b1.txt, temoins_b2.txt, temoins_b3.txt, temoins_reg.txt)
// Entrees : aucune (graine fixe). Sorties : fichiers ci-dessus, format "id<TAB>chiffre".
const fs = require('fs');
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const TAB = { std: STD, kry: KRY };
let seed = 20261218;
function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function ri(n) { return Math.floor(rnd() * n); }
const KNOWN = {}; 'EASTNORTHEAST'.split('').forEach((c, i) => KNOWN[21 + i] = c); 'BERLINCLOCK'.split('').forEach((c, i) => KNOWN[63 + i] = c);
const known = new Set(Object.values(KNOWN));

function makeSquare(n) {
  // n = 6 : 26 lettres + 10 remplissages ('.') ; n = 5 : 25 lettres (une absente, pas une lettre connue)
  let letters = STD.split('');
  if (n === 5) { let om; do { om = STD[ri(26)]; } while (known.has(om)); letters = letters.filter(c => c !== om); }
  const cells = letters.slice(); while (cells.length < n * n) cells.push('.');
  for (let i = cells.length - 1; i > 0; i--) { const j = ri(i + 1); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  return { n, cells, letters };
}
function pos(sq, ch) { const i = sq.cells.indexOf(ch); return [Math.floor(i / sq.n), i % sq.n]; }
function pfEnc(sq, a, b) {
  const n = sq.n; const [ra, ca] = pos(sq, a), [rb, cb] = pos(sq, b);
  const g = (r, c) => sq.cells[r * n + c];
  if (ra === rb) return [g(ra, (ca + 1) % n), g(rb, (cb + 1) % n)];
  if (ca === cb) return [g((ra + 1) % n, ca), g((rb + 1) % n, cb)];
  return [g(ra, cb), g(rb, ca)];
}
function pfText(sq, text, ph) {
  const out = text.split('');
  for (let s = ph; s + 1 < text.length; s += 2) { const [c, d] = pfEnc(sq, text[s], text[s + 1]); out[s] = c; out[s + 1] = d; }
  return out.join('');
}
function randPlain(sq, ph, tab, form, p, key) {
  // clair de 97 lettres : mots connus + lettres aleatoires du carre. Entree de Playfair x_i = P_i (B1,B2,REG) ou P_i decale (B3).
  // Rejette : lettres doublees dans un digramme d'entree, sortie sur une case de remplissage. Renvoie null si les mots connus l'imposent.
  const letters = sq.letters; const T = TAB[tab];
  const inl = (i, ch) => form === undefined ? ch : (form === 'P+k' ? T[(T.indexOf(ch) + key[i % p]) % 26] : T[((key[i % p] - T.indexOf(ch)) % 26 + 26) % 26]);
  const P = []; for (let i = 0; i < 97; i++) P.push(KNOWN[i] || letters[ri(letters.length)]);
  for (let s = ph; s + 1 < 97; s += 2) {
    const kn = (KNOWN[s] !== undefined) && (KNOWN[s + 1] !== undefined);
    const full = (KNOWN[s] !== undefined) || (KNOWN[s + 1] !== undefined);
    let okd = false;
    for (let t = 0; t < 2000 && !okd; t++) {
      if (t > 0) { if (kn) return null; if (KNOWN[s] === undefined) P[s] = letters[ri(letters.length)]; if (KNOWN[s + 1] === undefined) P[s + 1] = letters[ri(letters.length)]; }
      const x = inl(s, P[s]), y = inl(s + 1, P[s + 1]);
      if (x === y) continue;
      const o = pfEnc(sq, x, y); if (o[0] === '.' || o[1] === '.') continue;
      okd = true;
    }
    if (!okd) return null;
  }
  return P.join('');
}
function randKey(p, tab, form, ph) { const k = []; for (let j = 0; j < p; j++) k.push(ri(26)); return k; }

function make(spec) {
  for (let att = 0; att < 400000; att++) { const r = make1(spec); if (r) return r; }
  throw new Error('echec ' + spec.id);
}
function make1(spec) {
  const { lot, tab, ph, n, p, form, s, L } = spec;
  const sq = makeSquare(n || 6);
  const T = TAB[tab || 'std'];
  let C, P, key = null, primer = null, cellId;
  if (lot === 'B3') {
    let tries = 0, ok = false;
    while (!ok && tries++ < 10000) { key = randKey(p); ok = true; }
    P = randPlain(sq, ph, tab, form, p, key); if (!P) return null;
    const Pp = P.split('').map((ch, i) => form === 'P+k' ? T[(T.indexOf(ch) + key[i % p]) % 26] : T[((key[i % p] - T.indexOf(ch)) % 26 + 26) % 26]).join('');
    C = pfText(sq, Pp, ph);
    cellId = `B3|T=${tab}|form=${form}|p=${p}|ph=${ph}|sq=6`;
  } else {
    P = randPlain(sq, ph, tab || 'std'); if (!P) return null;
    const D = pfText(sq, P, ph);
    if (lot === 'REG') { C = D; cellId = `REG|D=C|ph=${ph}|sq=${sq.n}`; }
    else if (lot === 'B1') {
      primer = []; for (let i = 0; i < L; i++) primer.push(ri(26));
      const Cs = [];
      for (let i = 0; i < 97; i++) {
        const prev = i >= L ? T.indexOf(Cs[i - L]) : primer[i];
        Cs.push(T[((T.indexOf(D[i]) + s * prev) % 26 + 26) % 26]);
      }
      C = Cs.join('');
      cellId = `B1|T=${tab}|s=${s > 0 ? '+1' : '-1'}|L=${L}|ph=${ph}|sq=${sq.n}`;
    } else if (lot === 'B2') {
      key = randKey(p);
      C = D.split('').map((ch, i) => form === 'C-k' ? T[(T.indexOf(ch) + key[i % p]) % 26] : T[((key[i % p] - T.indexOf(ch)) % 26 + 26) % 26]).join('');
      cellId = `B2|T=${tab}|form=${form}|p=${p}|ph=${ph}|sq=${sq.n}`;
    }
  }
  if (!/^[A-Z]{97}$/.test(C)) return null;
  const keyStr = key ? key.map(v => T[v]).join('') : '-';
  return { id: spec.id, cell: cellId, key: keyStr, C, P, square: sq.cells.join(''), n: sq.n, primer };
}

// B3 impose un carre 6x6 : un clair decale a 26 lettres possibles
const specs = [
  { id: 'WB1a', lot: 'B1', tab: 'std', s: 1, L: 5, ph: 0, n: 6 },
  { id: 'WB1b', lot: 'B1', tab: 'kry', s: -1, L: 40, ph: 1, n: 6 },
  { id: 'WB1c', lot: 'B1', tab: 'kry', s: -1, L: 64, ph: 1, n: 5 },
  { id: 'WB1d', lot: 'B1', tab: 'std', s: 1, L: 30, ph: 0, n: 5 },
  { id: 'WB2a', lot: 'B2', tab: 'std', form: 'C-k', p: 1, ph: 0, n: 6 },
  { id: 'WB2b', lot: 'B2', tab: 'kry', form: 'k-C', p: 2, ph: 1, n: 6 },
  { id: 'WB2c', lot: 'B2', tab: 'std', form: 'C-k', p: 3, ph: 1, n: 5 },
  { id: 'WB2d', lot: 'B2', tab: 'kry', form: 'k-C', p: 3, ph: 0, n: 6 },
  { id: 'WB3a', lot: 'B3', tab: 'std', form: 'P+k', p: 1, ph: 0 },
  { id: 'WB3b', lot: 'B3', tab: 'kry', form: 'k-P', p: 2, ph: 1 },
  { id: 'WB3c', lot: 'B3', tab: 'std', form: 'P+k', p: 3, ph: 1 },
  { id: 'WB3d', lot: 'B3', tab: 'kry', form: 'k-P', p: 3, ph: 0 },
  { id: 'WR0', lot: 'REG', ph: 0, n: 6 },
  { id: 'WR1', lot: 'REG', ph: 1, n: 6 },
];
const out = specs.map(make);
fs.writeFileSync('temoins.json', JSON.stringify(out, null, 1));
for (const lot of ['B1', 'B2', 'B3', 'REG']) {
  const rows = out.filter(o => o.id.startsWith('W' + lot) || (lot === 'REG' && o.id.startsWith('WR'))).map(o => o.id + '\t' + o.C);
  fs.writeFileSync('temoins_' + lot.toLowerCase() + '.txt', rows.join('\n') + '\n');
}
for (const o of out) console.log(o.id, o.cell, o.key, o.n);
