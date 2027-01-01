// W14-B temoins_b.js : CHIFFREUR de temoins plantes, ecrit separement du solveur (n'importe pas moteur.js ; lit grille.json et clairs.txt).
// Ce que fait ce fichier : fabrique des chiffres de 97 lettres a partir d'un clair anglais (clairs.txt, mots connus aux bonnes positions),
//   avec une cle lue sur la sculpture (disposition : calage, source, retournement, miroir, dr, dc) plus un second etage (lots B4-B8),
//   et ecrit temoins_b.jsonl (chiffre, parametres, couverture et verifications attendues, calculees ICI).
// Lancement : node temoins_b.js            (ecrit temoins_b.jsonl)      ;     node temoins_b.js bord   (liste des dispositions de bord, sans ecrire)
// Conventions : cle de la case (r,c) de K4 = lettre de la source en (r+dr, c+dc) [miroir : c -> 31-c avant dc] ; retournement :
//   la ligne lue est a+b-(r+dr) dans le panneau source [a,b] ; lignes calees a gauche (L) ou a droite (R) sur 32 colonnes.
// Date : 2026-12-18
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname;
const G = JSON.parse(fs.readFileSync(path.join(D, 'grille.json'), 'utf8'));
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ', AL = [STD, KRY];
const clairs = fs.readFileSync(path.join(D, 'clairs.txt'), 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
const PANEL = { Ttop: ['tableau', 0, 13], Tbot: ['tableau', 14, 27], A: ['cipher', 0, 13], B: ['cipher', 14, 27], C28: ['cipher', 0, 27], T28: ['tableau', 0, 27] };
let seed = 20261218; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const rint = n => Math.floor(rnd() * n);
// cases de K4 : (ligne, indice dans la ligne, longueur de la ligne)
const cells = []; { const q = G.cipher[24].indexOf('?'); for (let r = 24; r < 28; r++) for (let i = (r === 24 ? q + 1 : 0); i < G.cipher[r].length; i++) cells.push([r, i, G.cipher[r].length]); }
if (cells.length !== 97) throw new Error('cells');
function keyLetter(P, i) { // P = {src, just('L'|'R'), flip, mir, dr, dc} ; renvoie lettre ou null
  const [name, a, b] = PANEL[P.src]; const rows = G[name]; const [r, idx, len] = cells[i];
  const col = P.just === 'L' ? idx : idx + (32 - len); let rr = r + P.dr; if (rr < a || rr > b) return null; if (P.flip) rr = a + b - rr;
  const cc = (P.mir ? 31 - col : col) + P.dc; if (cc < 0 || cc > 31) return null; const s = rows[rr]; const k = P.just === 'L' ? cc : cc - (32 - s.length);
  if (k < 0 || k >= s.length) return null; const ch = s[k]; return /[A-Z]/.test(ch) ? ch : null;
}
const KNOWN = []; for (let i = 21; i <= 33; i++) KNOWN.push(i); for (let i = 63; i <= 73; i++) KNOWN.push(i);
const covOf = P => KNOWN.filter(i => keyLetter(P, i) !== null);
function perm() { const a = [...Array(26).keys()]; for (let i = 25; i > 0; i--) { const j = rint(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const md = x => ((x % 26) + 26) % 26;
function make(w) {
  const P = w.disp, pt = clairs[w.clair], out = [], keys = []; for (let i = 0; i < 97; i++) { const k = keyLetter(P, i); keys.push(k === null ? STD[rint(26)] : k); }
  const pv = (i, A) => AL[A].indexOf(pt[i]); const kv = (i, A) => AL[A].indexOf(keys[i]);
  let M = null, table = null, kr = null, prim = null;
  if (w.lot === 'B5') M = perm();
  if (w.lot === 'B4') { table = []; if (w.inj) table = perm(); else for (let i = 0; i < 26; i++) table.push(rint(26)); }
  if (w.lot === 'B6') { kr = []; for (let i = 0; i < w.q; i++) kr.push(rint(26)); }
  const S = w.str; let cv = [];
  for (let i = 0; i < 97; i++) {
    let c;
    if (w.lot === 'E33') { const t = kv(i, S.ka), p = pv(i, S.ap); c = md(S.f === 0 ? p + t : S.f === 1 ? t - p : p - t); out.push(AL[S.ac][c]); }
    else if (w.lot === 'B4') { const d = table[STD.indexOf(keys[i])], p = pv(i, S.ap); c = md(S.f === 0 ? p + d : d - p); out.push(AL[S.ac][c]); }
    else if (w.lot === 'B5') { const t = kv(i, S.ka);
      if (S.side === 0) { c = md(M[STD.indexOf(pt[i])] + S.sg * t); out.push(AL[S.T][c]); } else { const y = md(pv(i, S.T) + S.sg * t); out.push(STD[M[y]]); } }
    else if (w.lot === 'B6') { const t = kv(i, S.ka), k = kr[i % w.q], p = pv(i, S.tab); c = md(S.f === 0 ? p + S.sg * t + k : k + S.sg * t - p); out.push(AL[S.tab][c]); }
    else if (w.lot === 'B7') { const t = kv(i, S.ka), p = pv(i, S.ap); const x = md(S.f === 0 ? p + t : S.f === 1 ? t - p : p - t); // x = D_L(i) en indices de l'alphabet chiffre
      const prev = i - w.L >= 0 ? cv[i - w.L] : rint(26); c = md(x + S.sg * prev); cv.push(c); out.push(AL[S.ac][c]); }
  }
  const covK = covOf(P); let expV = null, distinct = null;
  if (w.lot === 'E33') { expV = covK.length; distinct = 0; }
  if (w.lot === 'B4') { distinct = new Set(covK.map(i => keyLetter(P, i))).size; expV = covK.length - distinct; }
  if (w.lot === 'B5') { distinct = new Set(covK.map(i => S.side === 0 ? pt[i] : out[i])).size; expV = covK.length - distinct; }
  if (w.lot === 'B6') { distinct = new Set(covK.map(i => i % w.q)).size; expV = covK.length - distinct; }
  if (w.lot === 'B7') { const c2 = covK.filter(i => i - w.L >= 0); expV = c2.length; distinct = 0; }
  return { id: w.id, lot: w.lot, desc: w.desc, ct: out.join(''), clair: w.clair, disp: P, str: S, q: w.q || null, L: w.L || null, inj: !!w.inj, cov: covK.length, expV, plain: pt, edge: !!w.edge };
}
if (process.argv[2] === 'bord') { // dispositions de bord : |dr| ou |dc| maximal avec couverture >= 14 des 24 connues
  const res = [];
  for (const src of Object.keys(PANEL)) for (const just of ['L', 'R']) for (const flip of [0, 1]) for (const mir of [0, 1]) for (let dr = -27; dr <= 27; dr++) for (let dc = -31; dc <= 31; dc++) {
    const n = covOf({ src, just, flip, mir, dr, dc }).length; if (n >= 14 && (Math.abs(dr) >= 24 || Math.abs(dc) >= 24)) res.push({ src, just, flip, mir, dr, dc, n }); }
  res.sort((a, b) => (Math.abs(b.dr) + Math.abs(b.dc)) - (Math.abs(a.dr) + Math.abs(a.dc))); console.log(res.slice(0, 40).map(r => JSON.stringify(r)).join('\n')); process.exit(0);
}
if (process.argv[2] === 'repet') { // dispositions ou la cle repete le plus de lettres sur les connues (B4 : verifs = couverture - lettres distinctes)
  const res = [];
  for (const src of Object.keys(PANEL)) for (const just of ['L', 'R']) for (const flip of [0, 1]) for (const mir of [0, 1]) for (let dr = -27; dr <= 27; dr++) for (let dc = -31; dc <= 31; dc++) {
    const P = { src, just, flip, mir, dr, dc }, cv = covOf(P); if (cv.length < 18) continue; const v = cv.length - new Set(cv.map(i => keyLetter(P, i))).size; res.push({ ...P, cov: cv.length, v }); }
  res.sort((a, b) => b.v - a.v); console.log(res.slice(0, 15).map(r => JSON.stringify(r)).join('\n')); process.exit(0);
}
const LIST = JSON.parse(fs.readFileSync(path.join(D, 'temoins_b_liste.json'), 'utf8'));
const outW = LIST.map(make);
fs.writeFileSync(path.join(D, 'temoins_b.jsonl'), outW.map(w => JSON.stringify(w)).join('\n') + '\n');
for (const w of outW) console.log(w.id, w.lot, 'couverture', w.cov, 'verifs attendues', w.expV, w.edge ? '(bord)' : '');
