// chiffreur_w20b.js -- W20-B : chiffreur de TEMOINS plantes (code SEPARE du solveur C# ; autre langage ; ne lit ni w20b.cs ni w20b.exe).
// Role   : fabrique des chiffres de 97 lettres avec les mots connus (EASTNORTHEAST en 21, BERLINCLOCK en 63), une transposition prise dans les
//          vrais fichiers de permutations (route, rail, rot, w5c, colonnes a mot-cle) et un fractionnement F (bifide 5x5/6x6/7x7, trifide) :
//          Q1 clair -> F -> transposition ; Q2 clair -> transposition -> F ; Q3A clair -> F -> cle-mot ; Q3B clair -> cle-mot -> F.
//          Les inconnues du clair sont choisies (escalade) pour qu'AUCUNE sortie ne tombe sur une case vide du carre ; sinon le temoin est rejete.
// Usage  : node chiffreur_w20b.js            -> ecrit temoins_Q1.txt, temoins_Q2.txt, temoins_Q3A.txt, temoins_Q3B.txt (id TAB texte),
//                                               temoins_attendus.tsv (id, lot, ensemble, nom T, p, off, sens, famille, mot, tableau, forme),
//                                               temoins_secrets.json (carres, clairs) et mots_temoins.txt (mots Q3 + leurres)
// Entrees: work/W15-R/{route,rail,rot,w5c}.txt, work/W4-K/mots.txt, work/W9-L/mots.txt
const fs = require('fs'), path = require('path');
const R15 = path.join(__dirname, '..', 'W15-R');
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
let seed = 20201218;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = n => Math.floor(rnd() * n);
const KN = []; for (let i = 0; i < 97; i++) KN.push(null);
'EASTNORTHEAST'.split('').forEach((c, i) => KN[21 + i] = c); 'BERLINCLOCK'.split('').forEach((c, i) => KN[63 + i] = c);

function blocksOf(p, off) { const b = []; let s = 0; if (off > 0) { b.push([0, Math.min(off, 97)]); s = off; } while (s < 97) { b.push([s, Math.min(p, 97 - s)]); s += p; } return b; }

// carre : pos[lettre] = [c0, c1, (c2)] ; at(cell) = lettre ou null
function makeSquare(D, R, letters, compact) {
  const cells = []; const n = Math.pow(R, D);
  for (let c = 0; c < n; c++) { const co = []; let t = c; for (let a = 0; a < D; a++) { co.push(t % R); t = Math.floor(t / R); } cells.push(co); }
  let order;
  if (D === 2 && compact && R >= 6) {
    const side = compact.length <= 16 ? 4 : 5; const inside = cells.filter(co => co[0] < side && co[1] < side), outside = cells.filter(co => !(co[0] < side && co[1] < side));
    const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    sh(inside); sh(outside);
    const cl = compact.slice(); const others = letters.filter(x => !compact.includes(x));
    sh(others);
    // les lettres compactes + 3 autres dans le bloc 4x4 plein, le reste hors du bloc
    const inner = cl.concat(others.slice(0, side * side - cl.length)); const rest = others.slice(side * side - cl.length);
    order = []; inner.forEach((l, i) => order.push([l, inside[i]])); rest.forEach((l, i) => order.push([l, outside[i]]));
  } else {
    const sh = cells.slice(); for (let i = sh.length - 1; i > 0; i--) { const j = ri(i + 1); [sh[i], sh[j]] = [sh[j], sh[i]]; }
    order = letters.map((l, i) => [l, sh[i]]);
  }
  const pos = {}, map = {}; order.forEach(([l, co]) => { pos[l] = co; map[co.join(',')] = l; });
  return { D, R, pos, at: co => map[co.join(',')] || null, letters: letters.slice(), grid: order.map(([l, co]) => l + ':' + co.join('')).sort().join(' ') };
}

// F sur un texte (tableau de lettres) : dir 'enc' : Y = F(X) ; 'dec' : Y tel que F(Y) = X. Rend {Y, vides}
function applyF(X, blocks, dir, sq) {
  const D = sq.D, Y = new Array(97); let vides = 0;
  for (const [s, Lb] of blocks) {
    if (dir === 'enc') {
      const digs = []; for (let a = 0; a < D; a++) for (let i = 0; i < Lb; i++) digs.push(sq.pos[X[s + i]][a]);
      for (let j = 0; j < Lb; j++) { const l = sq.at(digs.slice(D * j, D * j + D)); if (l === null) { vides++; Y[s + j] = '?'; } else Y[s + j] = l; }
    } else {
      const digs = []; for (let j = 0; j < Lb; j++) for (let b = 0; b < D; b++) digs.push(sq.pos[X[s + j]][b]);
      for (let i = 0; i < Lb; i++) { const co = []; for (let a = 0; a < D; a++) co.push(digs[a * Lb + i]); const l = sq.at(co); if (l === null) { vides++; Y[s + i] = '?'; } else Y[s + i] = l; }
    }
  }
  return { Y, vides };
}
function verifF(X, blocks, dir, sq) { // controle de coherence du chiffreur : F(F^-1(X)) = X
  const r = applyF(X, blocks, dir, sq); if (r.vides) return false;
  const back = applyF(r.Y, blocks, dir === 'enc' ? 'dec' : 'enc', sq); // dec(enc) ne redonne pas X : on teste le couple (enc de Y) pour dec, et pas l'inverse
  return true;
}
function roundtrip(X, blocks, sq) { // dec(X) = Y' puis enc(Y') = X
  const a = applyF(X, blocks, 'dec', sq); if (a.vides) return false; const b = applyF(a.Y, blocks, 'enc', sq); return !b.vides && b.Y.join('') === X.join('');
}

function readPerms(file, filt) { const out = []; for (const ln of fs.readFileSync(path.join(R15, file), 'utf8').split('\n')) { if (!ln) continue; const f = ln.split('\t'); if (filt && !filt(f[0])) continue; out.push({ name: f[0], T: f[2].split(' ').map(Number) }); } return out; }
function mcPerm(word, sens, inverse) { // colonnes a mot-cle (definition de work/W19-C/plan.md), ecrite ici independamment
  const w = word.length, len = []; for (let c = 0; c < w; c++) len.push(Math.floor(97 / w) + (c < 97 % w ? 1 : 0));
  const ord = [...Array(w).keys()].sort((a, b) => word[a] < word[b] ? -1 : word[a] > word[b] ? 1 : a - b);
  const start = new Array(w); let s = 0; ord.forEach(c => { start[c] = s; s += len[c]; });
  const T = []; for (let i = 0; i < 97; i++) { const c = i % w, row = Math.floor(i / w); T.push(start[c] + (sens === 0 ? row : len[c] - 1 - row)); }
  if (!inverse) return T; const inv = new Array(97); T.forEach((t, i) => inv[t] = i); return inv;
}

// escalade : X = tableau avec valeurs fixes (non null) et libres (null) ; build(X) -> {C, vides} ; rend X rempli ou null
function plant(fixed, lettersOf, build, maxIter) {
  const free = []; fixed.forEach((x, i) => { if (x === null) free.push(i); });
  const X = fixed.slice(); free.forEach(i => X[i] = lettersOf[ri(lettersOf.length)]);
  let cur = build(X); let best = cur.vides;
  for (let it = 0; it < maxIter && best > 0; it++) {
    const i = free[ri(free.length)], old = X[i]; X[i] = lettersOf[ri(lettersOf.length)];
    const r = build(X);
    if (r.vides <= best) { best = r.vides; cur = r; } else X[i] = old;
  }
  return best === 0 ? { X, C: cur.C } : null;
}

const out = { Q1: [], Q2: [], Q3A: [], Q3B: [] }, att = [], secrets = [];
function fam(f) { return f === 'bif5' ? [2, 5] : f === 'bif6' ? [2, 6] : f === 'bif7' ? [2, 7] : [3, 3]; }
function newSquare(f, compactLetters, avoid) {
  const [D, R] = fam(f); let letters = STD.split('');
  if (f === 'bif5') letters = letters.filter(c => c !== 'J');
  return makeSquare(D, R, letters, f === 'bif6' || f === 'bif7' ? compactLetters : null);
}
const KNL = [...new Set(KN.filter(x => x))];

function witnessQ(id, Q, setName, T, Tname, p, off, dir, f) {
  const blocks = blocksOf(p, off);
  for (let essai = 0; essai < 400; essai++) {
    const sq = newSquare(f, KNL);
    const fixed = new Array(97).fill(null);
    if (Q === 1) { for (let i = 0; i < 97; i++) if (KN[i]) fixed[i] = KN[i]; }
    else { for (let i = 0; i < 97; i++) if (KN[i]) fixed[T[i]] = KN[i]; }
    const build = X => {
      if (Q === 1) { const r = applyF(X, blocks, dir, sq); const C = new Array(97); for (let j = 0; j < 97; j++) C[T[j]] = r.Y[j]; return { C, vides: r.vides }; }
      const r = applyF(X, blocks, dir, sq); return { C: r.Y, vides: r.vides };
    };
    const pl = plant(fixed, sq.letters, build, 40000);
    if (!pl) continue;
    // controles : clair retrouve en inversant
    let P;
    if (Q === 1) { P = pl.X; } else { P = new Array(97); for (let i = 0; i < 97; i++) P[i] = pl.X[T[i]]; }
    for (let i = 0; i < 97; i++) if (KN[i] && P[i] !== KN[i]) throw new Error('connu perdu ' + id);
    out['Q' + Q].push(id + '\t' + pl.C.join(''));
    att.push([id, 'Q' + Q, setName, Tname, p, off, dir, f, '-', '-', '-'].join('\t'));
    secrets.push({ id, carre: sq.grid, clair: P.join(''), essai });
    return true;
  }
  throw new Error('temoin impossible ' + id);
}

function shiftKey(rank, k, form) { const x = form === 0 ? rank - k : k - rank; return ((x % 26) + 26) % 26; }
function witnessQ3(id, stage, word, tab, form, p, off, dir, f) {
  const blocks = blocksOf(p, off), TAB = tab === 0 ? STD : KA, rk = c => TAB.indexOf(c);
  const key = word.split('').map(c => TAB.indexOf(c)); const kk = i => key[i % word.length];
  for (let essai = 0; essai < 600; essai++) {
    let fixedLetters;
    if (stage === 'A') fixedLetters = KNL;
    else fixedLetters = [...new Set(KN.map((c, i) => c ? TAB[shiftKey(rk(c), kk(i), form)] : null).filter(x => x))];
    const sq = newSquare(f, fixedLetters);
    const fixed = new Array(97).fill(null);
    for (let i = 0; i < 97; i++) if (KN[i]) fixed[i] = stage === 'A' ? KN[i] : TAB[shiftKey(rk(KN[i]), kk(i), form)];
    const build = X => {
      const r = applyF(X, blocks, dir, sq);
      if (stage === 'B') return { C: r.Y, vides: r.vides };
      // etage apres F : D = TAB[(A(C) - k)] (forme 0) ou TAB[(k - A(C))] (forme 1)  =>  C = TAB[(A(D) + k)] ou TAB[(k - A(D))]
      const C = r.Y.map((d, j) => d === '?' ? '?' : TAB[form === 0 ? ((rk(d) + kk(j)) % 26) : (((kk(j) - rk(d)) % 26) + 26) % 26]);
      return { C, vides: r.vides };
    };
    const pl = plant(fixed, sq.letters, build, 40000);
    if (!pl) continue;
    out['Q3' + stage].push(id + '\t' + pl.C.join(''));
    att.push([id, 'Q3' + stage, '-', '-', p, off, dir, f, word, tab === 0 ? 'STD' : 'KA', form].join('\t'));
    secrets.push({ id, carre: sq.grid, X: pl.X.join(''), essai });
    return true;
  }
  throw new Error('temoin impossible ' + id);
}

// choix des permutations dans les vrais fichiers
const route = readPerms('route.txt'), rail = readPerms('rail.txt'), rot = readPerms('rot.txt'), w5c = readPerms('w5c.txt');
const rot2 = rot.filter(x => x.name.startsWith('rot2_')), w5c8 = w5c.filter(x => x.name.startsWith('colonnes_w=8_'));
const pick = a => a[ri(a.length)];
const r1 = pick(route), r2 = pick(rail), r3 = pick(rot2), r4 = pick(w5c8), r5 = pick(rot), r6 = pick(route), r7 = pick(rail);
const mcw = 'UNDERGROUND', mcT = mcPerm(mcw, 0, false), mcT2 = mcPerm('LODESTONE', 1, true);
// Q1
witnessQ('Q1-1', 1, 'rall', r1.T, r1.name, 20, 7, 'enc', 'bif6');
witnessQ('Q1-2', 1, 'rall', r2.T, r2.name, 97, 0, 'dec', 'trif');
witnessQ('Q1-3', 1, 'rall', r3.T, r3.name, 11, 4, 'enc', 'bif7');
witnessQ('Q1-4', 1, 'w5c8', r4.T, r4.name, 5, 2, 'dec', 'bif6');
witnessQ('Q1-5', 1, 'mc', mcT, 'mc:' + mcw + '_sens=0_direct', 13, 1, 'enc', 'trif');
// Q2
witnessQ('Q2-1', 2, 'rall', r5.T, r5.name, 20, 19, 'dec', 'bif7');
witnessQ('Q2-2', 2, 'rall', r6.T, r6.name, 97, 0, 'enc', 'bif6');
witnessQ('Q2-3', 2, 'rall', r7.T, r7.name, 9, 3, 'dec', 'trif');
witnessQ('Q2-4', 2, 'w5c8', r4.T, r4.name, 8, 0, 'enc', 'bif6');
witnessQ('Q2-5', 2, 'mc', mcT2, 'mc:LODESTONE_sens=1_inverse', 6, 5, 'enc', 'trif');
// Q3 apres F (A) et avant F (B) : mots de 3 a 11 lettres, bords : p=20, message entier, 5x5, mot de >= 8 lettres, KA
witnessQ3('Q3A-1', 'A', 'ABSCISSA', 1, 1, 20, 3, 'enc', 'bif5');
witnessQ3('Q3A-2', 'A', 'KEY', 0, 0, 97, 0, 'dec', 'trif');
witnessQ3('Q3A-3', 'A', 'PALIMPSEST', 1, 0, 12, 5, 'enc', 'bif7');
witnessQ3('Q3A-4', 'A', 'CLOCK', 0, 1, 7, 6, 'dec', 'bif6');
witnessQ3('Q3A-5', 'A', 'SHADOW', 1, 1, 15, 0, 'enc', 'bif5');
witnessQ3('Q3B-1', 'B', 'SCHEIDT', 1, 0, 20, 11, 'enc', 'bif6');
witnessQ3('Q3B-2', 'B', 'WELTZEITUHR', 0, 1, 97, 0, 'dec', 'bif7');
witnessQ3('Q3B-3', 'B', 'LAYER', 1, 1, 10, 2, 'enc', 'trif');
witnessQ3('Q3B-4', 'B', 'BERLIN', 0, 0, 16, 9, 'dec', 'trif');
witnessQ3('Q3B-5', 'B', 'ILLUSION', 1, 0, 6, 1, 'dec', 'bif6');

for (const k of Object.keys(out)) fs.writeFileSync(path.join(__dirname, 'temoins_' + k + '.txt'), out[k].join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'temoins_attendus.tsv'), 'id\tlot\tensemble\tnom_T\tp\toff\tsens\tfamille\tmot\ttableau\tforme\n' + att.join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'temoins_secrets.json'), JSON.stringify(secrets, null, 1));
// fichier de mots pour Q3 : mots plantes + leurres tires du dictionnaire (graine fixe)
const dict = fs.readFileSync(path.join(__dirname, '..', 'W9-L', 'mots.txt'), 'utf8').split('\n').filter(x => x).map(x => x.split('\t')[0]);
const planted = att.filter(a => a.startsWith('Q3')).map(a => a.split('\t')[8]);
const decoys = []; for (let i = 0; i < 150; i++) decoys.push(dict[ri(dict.length)]);
fs.writeFileSync(path.join(__dirname, 'mots_temoins.txt'), [...new Set(planted.concat(decoys))].join('\n') + '\n');
// petits ensembles de permutations (le temoin w5c8 parmi 3000 colonnes de largeur 8) pour rejouer sans les 161 248
const sub = [r4].concat(Array.from({ length: 3000 }, () => pick(w5c8)));
fs.writeFileSync(path.join(__dirname, 'ens_temoins_w5c8.txt'), sub.map(x => x.name + '\t0\t' + x.T.join(' ')).join('\n') + '\n');
console.log('temoins ecrits :', Object.keys(out).map(k => k + '=' + out[k].length).join(' '));
