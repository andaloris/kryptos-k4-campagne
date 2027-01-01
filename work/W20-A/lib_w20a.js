// lib_w20a.js -- W20-A : bibliotheque Node (INDEPENDANTE du solveur C# w20a.cs) : familles de permutations, Playfair, constantes.
// Role    : sert au chiffreur de temoins (chiffreur_w20a.js), au verificateur (verifie_w20a.js) et au test naif (naif_w20a.js).
// Usage   : require('./lib_w20a.js')
// Entrees : work/W15-R/{w5c,route,rail,rot}.txt, work/W4-K/mots.txt, work/W9-L/mots.txt.
// Sorties : aucune (fonctions).
const fs = require('fs');
const W = 'C:/Users/utilisateur/Desktop/k4-campagne/work/';
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const TAB = { std: STD, kry: KRY };
const KNOWN = {};
'EASTNORTHEAST'.split('').forEach((c, i) => KNOWN[21 + i] = c);
'BERLINCLOCK'.split('').forEach((c, i) => KNOWN[63 + i] = c);

function readPerms(file) {
  return fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(x => x.length).map(l => {
    const f = l.split('\t'); return { name: f[0], perm: f[2].split(' ').map(Number) };
  });
}
function dedupe(list) {
  const seen = new Set(), out = [];
  for (const e of list) { const k = e.perm.join(','); if (!seen.has(k)) { seen.add(k); out.push(e); } }
  return out;
}
function inv(t) { const r = new Array(t.length); t.forEach((v, i) => r[v] = i); return r; }
function thematicWords() { return fs.readFileSync(W + 'W4-K/mots.txt', 'utf8').split(/\r?\n/).map(x => x.trim().toUpperCase()).filter(x => x); }
function columnar(w, sens) {
  const wd = w.length, n = 97;
  const idx = [...Array(wd).keys()].sort((x, y) => (w[x] < w[y] ? -1 : w[x] > w[y] ? 1 : x - y));
  const len = []; for (let c = 0; c < wd; c++) len.push(Math.floor(n / wd) + (c < n % wd ? 1 : 0));
  const start = new Array(wd); let acc = 0; for (const c of idx) { start[c] = acc; acc += len[c]; }
  const t = []; for (let i = 0; i < n; i++) { const c = i % wd, r = Math.floor(i / wd); t.push(start[c] + (sens === 0 ? r : len[c] - 1 - r)); }
  return t;
}
function mcFamily() {
  const out = [];
  for (const w of thematicWords()) for (const s of [0, 1]) {
    const t = columnar(w, s);
    out.push({ name: 'mc:' + w + '_sens=' + s + '_direct', perm: t, word: w });
    out.push({ name: 'mc:' + w + '_sens=' + s + '_inverse', perm: inv(t), word: w });
  }
  return dedupe(out);
}
function family(fam) {
  if (fam === 'W5C') return dedupe(readPerms(W + 'W15-R/w5c.txt'));
  if (fam === 'RALL') return dedupe([].concat(readPerms(W + 'W15-R/route.txt'), readPerms(W + 'W15-R/rail.txt'), readPerms(W + 'W15-R/rot.txt')));
  if (fam === 'MC') return mcFamily();
  if (fam === 'ID') return [{ name: 'identite', perm: [...Array(97).keys()] }];
  throw new Error('famille ' + fam);
}

// ---- Playfair (droite / bas / rectangle) ; carre = { n, cells[] } avec '.' pour case libre
function mkSq(n, cells) { return { n, cells, idx: Object.fromEntries(cells.map((c, i) => [c, i]).filter(x => x[0] !== '.')) }; }
function pfEnc(sq, a, b) {
  const n = sq.n, ia = sq.idx[a], ib = sq.idx[b];
  const ra = Math.floor(ia / n), ca = ia % n, rb = Math.floor(ib / n), cb = ib % n;
  const g = (r, c) => sq.cells[r * n + c];
  if (ra === rb) return [g(ra, (ca + 1) % n), g(rb, (cb + 1) % n)];
  if (ca === cb) return [g((ra + 1) % n, ca), g((rb + 1) % n, cb)];
  return [g(ra, cb), g(rb, ca)];
}
// chaine "ABC.../..." -> carre
function parseSq(s) { const rows = s.split('/'); return mkSq(rows.length, rows.join('').split('')); }
// digrammes (s, s+1) de phase ph, s = ph, ph+2, ...
function digrams(ph) { const r = []; for (let s = ph; s + 1 < 97; s += 2) r.push(s); return r; }

// PRNG a graine
function rng(seed) { let st = seed >>> 0; return () => { st = (Math.imul(st, 1664525) + 1013904223) >>> 0; return st / 4294967296; }; }

module.exports = { fs, W, STD, KRY, TAB, KNOWN, readPerms, dedupe, inv, thematicWords, columnar, family, mkSq, pfEnc, parseSq, digrams, rng };
