// But : balayage de la superposition physique (F5/W7-M). Pour chaque (source, calage, miroir, dr, dc) et 24 flux,
//       compte les lettres connues justes (sur les positions couvertes). Entrée : fichier de chiffrés (1 par ligne, 97 lettres)
//       et indices de lignes. Sortie : fichier JSON lignes (un objet par chiffré) + liste des meilleurs.
// Usage : node balayage.js <fichier_chiffres> <sortie.jsonl> [debut fin]   (lignes numérotées de 0)
// Entrées : grille.json. Date : 2026-12-14
const fs = require('fs'), path = require('path');
const D = __dirname;
const G = JSON.parse(fs.readFileSync(path.join(D, 'grille.json'), 'utf8'));
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const ALPH = [STD, KRY];
const KNOWN = []; // [pos0, lettre clair]
for (const [s, w] of [[22, 'EAST'], [26, 'NORTHEAST'], [64, 'BERLIN'], [70, 'CLOCK']]) for (let i = 0; i < w.length; i++) KNOWN.push([s - 1 + i, w[i]]);
const W = 32, NR = 28;
// grilles justifiées : renvoie tableau [row][col] de lettres ou ''
function build(rows, just) {
  return rows.map(s => { const a = new Array(W).fill(''); const off = just === 'L' ? 0 : W - s.length; for (let i = 0; i < s.length; i++) if (/[A-Z]/.test(s[i])) a[off + i] = s[i]; return a; });
}
// positions de K4 dans la grille chiffrée justifiée : [r,c] pour i=0..96
function k4pos(rows, just) {
  const out = []; const q = rows[24].indexOf('?');
  for (let r = 24; r < 28; r++) { const s = rows[r]; const off = just === 'L' ? 0 : W - s.length; const st = r === 24 ? q + 1 : 0; for (let i = st; i < s.length; i++) out.push([r, off + i]); }
  if (out.length !== 97) throw new Error('K4 pos ' + out.length);
  return out;
}
const SOURCES = ['Ttop', 'Tbot', 'A', 'B', 'C28', 'T28'];
function srcGrid(name, just) {
  const C = build(G.cipher, just), T = build(G.tableau, just);
  const keep = (g, a, b) => g.map((row, r) => (r >= a && r <= b) ? row : new Array(W).fill(''));
  switch (name) { case 'Ttop': return keep(T, 0, 13); case 'Tbot': return keep(T, 14, 27); case 'A': return keep(C, 0, 13); case 'B': return keep(C, 14, 27); case 'C28': return C; case 'T28': return T; }
}
function keyVec(grid, pos, mirror, dr, dc) { // indice std (0-25) de la lettre de clé ou -1, pour 97 positions
  const v = new Int8Array(97);
  for (let i = 0; i < 97; i++) {
    const [r, c] = pos[i]; const rr = r + dr, cc = mirror ? (W - 1 - c) + dc : c + dc;
    if (rr < 0 || rr >= NR || cc < 0 || cc >= W) { v[i] = -1; continue; }
    const ch = grid[rr][cc]; v[i] = ch ? ch.charCodeAt(0) - 65 : -1;
  }
  return v;
}
const FORMS = ['C-P', 'C+P', 'P-C'];
function fluxList() { const L = []; for (let ap = 0; ap < 2; ap++) for (let ac = 0; ac < 2; ac++) for (let f = 0; f < 3; f++) for (let ka = 0; ka < 2; ka++) L.push({ ap, ac, f, ka }); return L; }
const FLUX = fluxList();
// letter(std idx) -> idx in alphabet a
const TOIDX = ALPH.map(a => { const t = new Int8Array(26); for (let i = 0; i < 26; i++) t[i] = a.indexOf(STD[i]); return t; });
function need(ct, fl) { // pour chaque connu : indice de clé requis dans l'alphabet ka
  return KNOWN.map(([p, pl]) => { const pi = ALPH[fl.ap].indexOf(pl), ci = ALPH[fl.ac].indexOf(ct[p]); let s = fl.f === 0 ? ci - pi : fl.f === 1 ? ci + pi : pi - ci; return ((s % 26) + 26) % 26; });
}
function decrypt(ct, fl, keyv) { // renvoie texte clair (lettres de clé manquantes -> '?')
  let o = '';
  for (let i = 0; i < 97; i++) { if (keyv[i] < 0) { o += '?'; continue; } const k = TOIDX[fl.ka][keyv[i]]; const ci = ALPH[fl.ac].indexOf(ct[i]);
    let pi = fl.f === 0 ? ci - k : fl.f === 1 ? k - ci : ci + k; // C=P+k ; C=k-P => P=k-C ; C=P-k => P=C+k
    pi = ((pi % 26) + 26) % 26; o += ALPH[fl.ap][pi]; }
  return o;
}
function sweep(ct, wantAll) {
  const needs = FLUX.map(fl => need(ct, fl));
  let best = { hits: -1 }; const top = []; let nCfg = 0; const perFlux = FLUX.map(() => 0);
  const maxByCov = new Int16Array(25).fill(0); // meilleur nb de hits pour chaque couverture
  for (const just of ['L', 'R']) {
    const pos = k4pos(G.cipher, just);
    for (const sn of SOURCES) {
      const grid = srcGrid(sn, just);
      for (let mirror = 0; mirror < 2; mirror++) for (let dr = -27; dr <= 27; dr++) for (let dc = -31; dc <= 31; dc++) {
        const kv = keyVec(grid, pos, mirror, dr, dc); nCfg++;
        const kidx = KNOWN.map(([p]) => kv[p]);
        let cov = 0; for (const x of kidx) if (x >= 0) cov++;
        if (!cov) continue;
        for (let f = 0; f < FLUX.length; f++) {
          const fl = FLUX[f]; const nd = needs[f]; let h = 0;
          for (let j = 0; j < 24; j++) { const x = kidx[j]; if (x >= 0 && TOIDX[fl.ka][x] === nd[j]) h++; }
          if (h > perFlux[f]) perFlux[f] = h;
          if (h > maxByCov[cov]) maxByCov[cov] = h;
          if (h > best.hits || (h === best.hits && cov > best.cov)) best = { hits: h, cov, just, src: sn, mirror, dr, dc, flux: f };
          if (h >= 8) top.push({ hits: h, cov, just, src: sn, mirror, dr, dc, flux: f });
        }
      }
    }
  }
  top.sort((a, b) => b.hits - a.hits || b.cov - a.cov);
  return { nCfg, best, top: top.slice(0, 30), nTop8: top.length, perFlux, maxByCov: Array.from(maxByCov) };
}
module.exports = { sweep, decrypt, keyVec, k4pos, srcGrid, FLUX, KNOWN, ALPH, G, SOURCES, W };
if (require.main === module) {
  const lines = fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(x => x.trim()).map(x => x.trim());
  const a = +(process.argv[4] || 0), b = +(process.argv[5] || lines.length - 1);
  const out = process.argv[3];
  for (let i = a; i <= b; i++) {
    const t0 = Date.now(); const r = sweep(lines[i]); r.idx = i; r.ms = Date.now() - t0;
    fs.appendFileSync(out, JSON.stringify(r) + '\n');
    console.log(i, r.best.hits, r.best.cov, r.ms);
  }
}
