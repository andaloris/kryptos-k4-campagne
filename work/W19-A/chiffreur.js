// chiffreur.js -- W19-A : chiffreur de temoins plantes (code SEPARE du solveur C#, autre langage, ecrit independamment).
// Role   : fabrique des chiffres factices 97 lettres (mots connus EASTNORTHEAST en 21, BERLINCLOCK en 63) avec
//          fractionnement F (bifide 5x5/6x6/7x7, trifide) + un etage : L0 (rien), A1 (autocle par le chiffre), A2 (cle periodique apres), A3 (cle periodique avant).
// Usage  : node chiffreur.js            (ecrit temoins.tsv et temoins_secrets.json dans ce dossier)
// Sorties: temoins.tsv : id stage fam p off dir(0 enc,1 dec) L s tab form pk key ct   (colonnes separees par tab)
const fs = require('fs'), path = require('path');
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const TABS = [STD, KA];
const FAMR = [5, 6, 7, 3], FAMD = [2, 2, 2, 3], FAMN = ['bif5', 'bif6', 'bif7', 'trif'];
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const CRIB = {}; 'EASTNORTHEAST'.split('').forEach((c, i) => CRIB[21 + i] = c); 'BERLINCLOCK'.split('').forEach((c, i) => CRIB[63 + i] = c);
const CRIBLET = new Set(Object.values(CRIB));
function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function makeTable(fam, r) {
  const R = FAMR[fam], D = FAMD[fam]; const cell = {}, inv = new Map(); let omit = null;
  const non = STD.split('').filter(c => !CRIBLET.has(c));
  if (fam === 0) {
    omit = non[Math.floor(r() * non.length)];
    const ls = shuffle(STD.split('').filter(c => c !== omit), r); let k = 0;
    for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) { cell[ls[k]] = [a, b]; inv.set(a + ',' + b, ls[k]); k++; }
  } else if (fam === 1 || fam === 2) {
    omit = non[Math.floor(r() * non.length)];
    const ls = shuffle(STD.split('').filter(c => c !== omit), r); let k = 0;
    for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) { cell[ls[k]] = [a, b]; inv.set(a + ',' + b, ls[k]); k++; }
    const out = []; for (let a = 0; a < R; a++) for (let b = 0; b < R; b++) if (a >= 5 || b >= 5) out.push([a, b]);
    const c = out[Math.floor(r() * out.length)]; cell[omit] = c; inv.set(c.join(','), omit);
  } else {
    const cs = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) cs.push([a, b, c]);
    shuffle(cs, r); const ls = STD.split('');
    ls.forEach((l, i) => { cell[l] = cs[i]; inv.set(cs[i].join(','), l); });
  }
  return { cell, inv, omit, D, R };
}
function blocks(n, p, off) { const bl = []; let s = 0; if (off > 0) { bl.push([0, Math.min(off, n)]); s = off; } while (s < n) { bl.push([s, Math.min(p, n - s)]); s += p; } return bl; }
function Fenc(X, t, p, off) {
  const out = [];
  for (const [bs, Lb] of blocks(X.length, p, off)) {
    const digs = [];
    for (let a = 0; a < t.D; a++) for (let i = 0; i < Lb; i++) digs.push(t.cell[X[bs + i]][a]);
    for (let j = 0; j < Lb; j++) { const L = t.inv.get(digs.slice(t.D * j, t.D * j + t.D).join(',')); if (L === undefined) return null; out.push(L); }
  }
  return out;
}
function Finv(X, t, p, off) {
  const out = [];
  for (const [bs, Lb] of blocks(X.length, p, off)) {
    const digs = [];
    for (let j = 0; j < Lb; j++) for (let b = 0; b < t.D; b++) digs.push(t.cell[X[bs + j]][b]);
    for (let i = 0; i < Lb; i++) { const co = []; for (let a = 0; a < t.D; a++) co.push(digs[a * Lb + i]); const L = t.inv.get(co.join(',')); if (L === undefined) return null; out.push(L); }
  }
  return out;
}
const mod = (x) => ((x % 26) + 26) % 26;
function build(w, seedBase) {
  const r = mulberry(seedBase);
  const t = makeTable(w.fam, r);
  const tab = TABS[w.tab]; const rk = (c) => tab.indexOf(c);
  const pool = STD.split('').filter(c => c !== t.omit || w.fam === 3);
  for (let tries = 0; tries < 20000; tries++) {
    // cle
    const key = []; for (let i = 0; i < (w.pk || 0); i++) key.push(Math.floor(r() * 26));
    const shiftF = (c, k) => tab[w.form === 0 ? mod(rk(c) - k) : mod(k - rk(c))];       // clair -> clair decale (A3) / chiffre -> D (A2)
    const unshiftF = (c, k) => tab[w.form === 0 ? mod(rk(c) + k) : mod(k - rk(c))];     // D -> chiffre (A2) / clair decale -> clair (A3)
    const Fx = (X) => w.dir === 0 ? Fenc(X, t, w.p, w.off) : Finv(X, t, w.p, w.off);
    const Fx_inv = (X) => w.dir === 0 ? Finv(X, t, w.p, w.off) : Fenc(X, t, w.p, w.off);
    let P = [], Pp = null, D = null, C = null;
    if (w.stage === 'A3') {
      // P' aleatoire dans le pool, P deduit ; aux mots connus : P' = shift(P connu)
      Pp = []; P = [];
      let bad = false;
      for (let i = 0; i < 97; i++) {
        if (CRIB[i] !== undefined) { P[i] = CRIB[i]; Pp[i] = shiftF(P[i], key[i % w.pk]); if (!pool.includes(Pp[i])) { bad = true; break; } }
        else { Pp[i] = pool[Math.floor(r() * pool.length)]; P[i] = unshiftF(Pp[i], key[i % w.pk]); }
      }
      if (bad) continue;
      C = Fx(Pp); if (!C) continue;
      const back = Fx_inv(C); if (back.join('') !== Pp.join('')) throw new Error('F non inversible');
    } else {
      for (let i = 0; i < 97; i++) P[i] = CRIB[i] !== undefined ? CRIB[i] : pool[Math.floor(r() * pool.length)];
      D = (w.stage === 'L0' || true) ? Fx(P) : null; if (!D) continue;
      const back = Fx_inv(D); if (back.join('') !== P.join('')) throw new Error('F non inversible');
      if (w.stage === 'L0') C = D;
      else if (w.stage === 'A1') { C = []; for (let i = 0; i < 97; i++) { if (i < w.L) C[i] = D[i]; else C[i] = tab[mod(rk(D[i]) + w.s * rk(C[i - w.L]))]; } }
      else if (w.stage === 'A2') { C = D.map((d, i) => unshiftF(d, key[i % w.pk])); }
    }
    return { P, Pp, D, C, key, table: t.cell, omit: t.omit };
  }
  throw new Error('temoin impossible ' + w.id);
}
const W = [
  // L0 (regression : pas d'etage)
  { id: 'T-L0-1', stage: 'L0', fam: 1, p: 20, off: 7, dir: 0, tab: 0 },
  { id: 'T-L0-2', stage: 'L0', fam: 2, p: 97, off: 0, dir: 1, tab: 0 },
  { id: 'T-L0-3', stage: 'L0', fam: 3, p: 13, off: 1, dir: 0, tab: 0 },
  { id: 'T-L0-4', stage: 'L0', fam: 1, p: 2, off: 1, dir: 1, tab: 0 },
  // A1
  { id: 'T-A1-1', stage: 'A1', fam: 1, p: 8, off: 3, dir: 0, L: 7, s: 1, tab: 0 },
  { id: 'T-A1-2', stage: 'A1', fam: 0, p: 20, off: 0, dir: 0, L: 90, s: -1, tab: 1 },
  { id: 'T-A1-3', stage: 'A1', fam: 2, p: 97, off: 0, dir: 0, L: 33, s: 1, tab: 1 },
  { id: 'T-A1-4', stage: 'A1', fam: 0, p: 5, off: 2, dir: 1, L: 12, s: -1, tab: 0 },
  { id: 'T-A1-5', stage: 'A1', fam: 3, p: 20, off: 19, dir: 1, L: 60, s: 1, tab: 0 },
  // A2
  { id: 'T-A2-1', stage: 'A2', fam: 1, p: 2, off: 0, dir: 0, tab: 0, form: 0, pk: 2 },
  { id: 'T-A2-2', stage: 'A2', fam: 0, p: 20, off: 5, dir: 0, tab: 1, form: 1, pk: 3 },
  { id: 'T-A2-3', stage: 'A2', fam: 3, p: 97, off: 0, dir: 1, tab: 0, form: 0, pk: 1 },
  { id: 'T-A2-4', stage: 'A2', fam: 2, p: 11, off: 4, dir: 1, tab: 1, form: 1, pk: 3 },
  // A3
  { id: 'T-A3-1', stage: 'A3', fam: 1, p: 20, off: 6, dir: 0, tab: 0, form: 0, pk: 3 },
  { id: 'T-A3-2', stage: 'A3', fam: 3, p: 7, off: 0, dir: 1, tab: 1, form: 1, pk: 2 },
  { id: 'T-A3-3', stage: 'A3', fam: 2, p: 97, off: 0, dir: 0, tab: 0, form: 0, pk: 1 },
  { id: 'T-A3-4', stage: 'A3', fam: 1, p: 5, off: 2, dir: 0, tab: 1, form: 1, pk: 3 },
];
const rows = [], sec = [];
W.forEach((w, i) => {
  const b = build(w, 1000 + 37 * i);
  const ct = b.C.join('');
  rows.push([w.id, w.stage, w.fam, w.p, w.off, w.dir, w.L || 0, w.s || 0, w.tab, w.form || 0, w.pk || 0, b.key.length ? b.key.join(',') : '-', ct].join('\t'));
  sec.push({ id: w.id, spec: w, famnom: FAMN[w.fam], cle: b.key, clair: b.P.join(''), clairDecale: b.Pp && b.Pp.join(''), D: b.D && b.D.join(''), chiffre: ct, lettreAbsente: b.omit, table: b.table });
  if (ct.length !== 97) throw new Error('longueur');
});
fs.writeFileSync(path.join(__dirname, 'temoins.tsv'), rows.join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'temoins_secrets.json'), JSON.stringify(sec));
console.log(rows.length + ' temoins ecrits');
