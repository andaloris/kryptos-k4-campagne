// work/W22-C/chiffreur_f2.js : W22-C. Chiffreur de TEMOINS F2 (bifide / trifide + cle-mot, E68 Q3), ecrit a part
// (n'importe pas resout_f2.js). F d'apres la definition textuelle de work/W20-B/plan.md : sur un bloc, chiffres =
// [axe 0 des lettres] puis [axe 1] (puis [axe 2]) ; sortie j = cellule (chiffres[Dj], ..., chiffres[Dj+D-1]) ; FINV = inverse.
// apresF : D = F(P) (sens enc) ou FINV(P) (sens dec : P = F(D)) ; C = TAB[A(D) + k] (forme 0) ou TAB[k - A(D)] (forme 1).
// avantF : P' = TAB[A(P) - k] (f0) ou TAB[k - A(P)] (f1) ; C = F(P') (enc) ou FINV(P') (dec).
// Le clair est ANGLAIS (work/W4-G/clairs.txt, mots connus en place) ; le carre (26 lettres dans R^D cellules) est cherche
// par descente locale pour qu'aucune sortie du chiffrement ne tombe sur une case vide ; s'il n'y parvient pas, le temoin
// est retire et remplace (le nombre d'abandons est rapporte).
// Usage  : node work/W22-C/chiffreur_f2.js <graine> <prefixe>
// Entrees: work/W4-G/clairs.txt, work/W9-L/mots.txt (mots de 4 a 15 lettres).
// Sorties: <prefixe>_textes.txt (id, chiffre), <prefixe>_cells.tsv (texte, nom, structure, famille), <prefixe>_secrets.json.
//          30 temoins : (bif6, apresF), (bif7, apresF), (bif6, avantF), (bif7, avantF), (trif, avantF) x 6.
'use strict';
const fs = require('fs');
const [GS, PRE] = process.argv.slice(2); let a0 = parseInt(GS, 10) >>> 0;
const rnd = () => { a0 = (a0 + 0x6D2B79F5) >>> 0; let t = a0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ri = n => Math.floor(rnd() * n), md = x => ((x % 26) + 26) % 26;
const STDA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const CL = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.trim());
const MOTS = fs.readFileSync('work/W9-L/mots.txt', 'utf8').split(/\r?\n/).map(l => l.split('\t')[0].trim()).filter(w => /^[A-Z]{4,15}$/.test(w));
function blocs(p, off) { const b = []; let s = 0; if (off > 0) { b.push([0, off]); s = off; } while (s < 97) { b.push([s, Math.min(p, 97 - s)]); s += p; } return b; }
// carre : co[l] = tableau de D coordonnees ; grille[cellule] = lettre ou -1
function Fapp(txt, B, sq, D, R, inverse) { const out = new Array(97); let vides = 0; const cell = co => { let c = 0, m = 1; for (let a = 0; a < D; a++) { c += co[a] * m; m *= R; } return c; };
  for (const [s, Lb] of B) { const ch = new Array(D * Lb);
    if (!inverse) { for (let a = 0; a < D; a++) for (let i = 0; i < Lb; i++) ch[a * Lb + i] = sq.co[txt[s + i]][a]; for (let j = 0; j < Lb; j++) { const l = sq.g[cell(ch.slice(D * j, D * j + D))]; if (l < 0) vides++; out[s + j] = l; } }
    else { for (let j = 0; j < Lb; j++) for (let b = 0; b < D; b++) ch[D * j + b] = sq.co[txt[s + j]][b]; for (let i = 0; i < Lb; i++) { const co = []; for (let a = 0; a < D; a++) co.push(ch[a * Lb + i]); const l = sq.g[cell(co)]; if (l < 0) vides++; out[s + i] = l; } } }
  return { out, vides }; }
function carreAleatoire(D, R) { const n = R ** D, cells = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = ri(i + 1); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  const g = new Array(n).fill(-1), co = []; for (let l = 0; l < 26; l++) { g[cells[l]] = l; const c = []; let t = cells[l]; for (let a = 0; a < D; a++) { c.push(t % R); t = Math.floor(t / R); } co.push(c); } return { g, co, n }; }
function bouge(sq, D, R, l, cel) { const old = sq.co[l].reduce((s, v, a) => s + v * R ** a, 0); const other = sq.g[cel]; sq.g[old] = other; sq.g[cel] = l;
  const toCo = t => { const c = []; for (let a = 0; a < D; a++) { c.push(t % R); t = Math.floor(t / R); } return c; }; sq.co[l] = toCo(cel); if (other >= 0) sq.co[other] = toCo(old); return old; }
const secrets = {}; let tx = '', ce = 'texte\tnom\tstructure\tfamille\n', num = 0, abandons = 0;
const groupes = [['bif6', 'apresF'], ['bif7', 'apresF'], ['bif6', 'avantF'], ['bif7', 'avantF'], ['trif', 'avantF']];
for (const [fam, stage] of groupes) { let faits = 0;
  while (faits < 6) {
    const D = fam === 'trif' ? 3 : 2, R = fam === 'trif' ? 3 : +fam.slice(3); const word = MOTS[ri(MOTS.length)], tab = ri(2), TAB = tab ? KA : STDA, form = ri(2);
    const p = 2 + ri(19), off = ri(p), dir = ri(2) ? 'enc' : 'dec', B = blocs(p, off); const P = CL[(num + faits) % CL.length];
    const k = i => TAB.indexOf(word[i % word.length]), A = c => TAB.indexOf(c);
    const X = stage === 'apresF' ? [...P].map(c => STDA.indexOf(c)) : [...P].map((c, i) => STDA.indexOf(TAB[form === 0 ? md(A(c) - k(i)) : md(k(i) - A(c))]));
    const inv = dir === 'dec'; // apresF : D = F(P) si enc, FINV(P) si dec ; avantF : C = F(P') si enc, FINV(P') si dec
    let sq = carreAleatoire(D, R), cur = Fapp(X, B, sq, D, R, inv).vides;
    for (let it = 0; it < 200000 && cur > 0; it++) { const l = ri(26), cel = ri(sq.n), old = bouge(sq, D, R, l, cel); const v = Fapp(X, B, sq, D, R, inv).vides;
      if (v <= cur) cur = v; else bouge(sq, D, R, l, old); }
    if (cur > 0) { abandons++; continue; }
    const Y = Fapp(X, B, sq, D, R, inv).out; let C;
    if (stage === 'apresF') C = Y.map((d, j) => TAB[form === 0 ? md(A(STDA[d]) + k(j)) : md(k(j) - A(STDA[d]))]).join(''); else C = Y.map(d => STDA[d]).join('');
    const id = 'F' + String(++num).padStart(2, '0') + fam + stage[1];
    tx += id + '\t' + C + '\n'; ce += [id, [word, tab ? 'KA' : 'STD', 'f' + form, stage].join('|'), [p, off, dir].join('|'), fam].join('\t') + '\n';
    secrets[id] = { attendu: P, carre: sq.co.map((c, l) => STDA[l] + '=' + c.join('')).join(' ') }; faits++; } }
fs.writeFileSync(PRE + '_textes.txt', tx); fs.writeFileSync(PRE + '_cells.tsv', ce); fs.writeFileSync(PRE + '_secrets.json', JSON.stringify(secrets, null, 1));
console.log('temoins F2 : ' + num + ' ; abandons (carre sans case vide non trouve) : ' + abandons);
