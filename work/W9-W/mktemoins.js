// W9-W : fabrique les chiffres-temoins plantes (code de chiffrement : enc.js, separe des solveurs). Lancer : node mktemoins.js
// Sortie : temoins_w1.txt .. temoins_w4.txt (lignes "etiquette<TAB>chiffre") et temoins_desc.txt (description, cle, position de l'erreur).
// Clairs : ../W4-G/clairs.txt (97 lettres, 24 connus a leur place). Graine fixe.
'use strict';
const fs = require('fs'); const E = require('./enc.js');
const clairs = fs.readFileSync('../W4-G/clairs.txt', 'utf8').split(/\r?\n/).filter(x => x);
let seed = 20261216; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ri = (n) => Math.floor(rnd() * n);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const alph = {}; for (const l of fs.readFileSync('../W9-L/alphabets.txt', 'utf8').split(/\r?\n/)) { const t = l.split(' '); if (t.length === 2) alph[t[0]] = t[1]; }
const KNOWNPOS = [...Array(13).keys()].map(i => 21 + i).concat([...Array(11).keys()].map(i => 63 + i));
const desc = [];
const files = { w1: [], w2: [], w3: [], w4: [] };
function add(f, name, cipher, d, errPos) {
  files[f].push(name + '\t' + cipher); desc.push(name + ' : ' + d);
  // version erreur : une lettre chiffree connue changee
  if (errPos !== undefined) { const ch = cipher[errPos]; const nc = String.fromCharCode(65 + (cipher.charCodeAt(errPos) - 65 + 7) % 26);
    const c2 = cipher.slice(0, errPos) + nc + cipher.slice(errPos + 1); files[f].push(name + 'e\t' + c2); desc.push(name + 'e : idem avec la lettre chiffree en position ' + errPos + ' (' + ch + ' -> ' + nc + '), clair connu inchange'); }
}
const rperm = () => shuffle(E.STD.split('')).join('');
// ---- W1
{
  const P = clairs[0];
  let I = rperm(); const s0 = ri(26);
  add('w1', 'tw1a', E.wheatstone(P, alph['BERLIN'], I, { s0 }), 'W1 normal, sans passage, O=BERLIN, I=' + I + ' s0=' + s0, 28);
  const P2 = clairs[1]; I = rperm();
  add('w1', 'tw1b', E.wheatstone(P2, alph['EGYPT'], I, { s0: 3, pass: [25, 69] }), 'W1 normal, passage par le blanc a 25 et 69, O=EGYPT, I=' + I, 66);
  // inverse : la marche de 97 pas visite toujours les 27 cases ; le blanc est place sur une case non visitee par les 24 connus,
  // et les lettres chiffrees tombant sur le blanc (hors connus) sont remplacees par Q (hors du test).
  let c = null, R, used = '';
  { const pi = 2, s0 = 5; const ring = alph['WORLD'].split(''); let big = 0, sm = s0, vis = new Set();
    for (let i = 0; i < 97; i++) { const t = ring.indexOf(clairs[pi][i]); let st = ((t - big) % 26 + 26) % 26; if (st === 0) st = 26; sm = (sm + st) % 27; big = t; if (KNOWNPOS.includes(i)) vis.add(sm); }
    let u = 0; while (vis.has(u)) u++; const letters = shuffle(E.STD.split('')); R = []; let q = 0; for (let x = 0; x < 27; x++) R.push(x === u ? '_' : letters[q++]);
    c = E.wheatstone(clairs[pi], alph['WORLD'], R, { inverse: true, s0, onBlank: 'Q' }); used = 'clair ' + pi + ' s0=' + s0 + ' blanc en case ' + u; }
  add('w1', 'tw1c', c, 'W1 roles inverses, O=WORLD (26), couronne de 27=' + R.join('') + ' ' + used, 24);
  add('w1', 'tw1d', E.wheatstone(clairs[3], alph['KRYPTOS'], E.KA, { s0: 11 }), 'W1 normal, O=KRYPTOS, I=alphabet KRYPTOS (fixe)', 31);
}
// ---- W2
{
  const mk = (alpha, form, par, p) => Array.from({ length: p }, () => ri(26));
  let k = mk(0, 0, 0, 7); add('w2', 'tw2a', E.slidefair(clairs[0], k, E.STD, 'Vig', 0, ), 'W2 std Vig parite 0 cle periode 7 rangs ' + k.join(','), 29);
  k = mk(0, 0, 0, 5); add('w2', 'tw2b', E.slidefair(clairs[1], k, E.KA, 'Beau', 1), 'W2 KRYPTOS Beau parite 1 cle periode 5 ' + k.join(','), 66);
  k = mk(0, 0, 0, 11); add('w2', 'tw2c', E.slidefair(clairs[2], k, E.STD, 'Var', 1), 'W2 std Var parite 1 periode 11 ' + k.join(','), 30);
}
// ---- W3
{
  add('w3', 'tw3a', E.portax(clairs[0], 'KRYPTO'), 'W3 Portax p=6 cle KRYPTO', 40 > 0 ? 28 : 0);
  add('w3', 'tw3b', E.portax(clairs[1], 'BERL'), 'W3 Portax p=4 cle BERL', 65);
  add('w3', 'tw3c', E.portax(clairs[2], 'PALIMPSEST'.slice(0, 3)), 'W3 Portax p=3 cle PAL', 26);
}
// ---- W4
{
  const A = E.STD, B = E.KA;
  let w = Array.from({ length: 7 }, () => ri(26));
  add('w4', 'tw4a', E.interrupted(clairs[0], w, 'E', 'C', 'Vig', A, A), 'W4 cote chiffre X=E apres, L=7 std/std Vig mot ' + w.join(','), 30);
  w = Array.from({ length: 5 }, () => ri(26));
  add('w4', 'tw4b', E.interrupted(clairs[1], w, 'T', 'P', 'Beau', B, A), 'W4 cote clair X=T apres, L=5 clair KRYPTOS / chiffre std, Beau, mot ' + w.join(','), 66);
  w = Array.from({ length: 6 }, () => ri(26));
  add('w4', 'tw4c', E.interrupted(clairs[2], w, 'S', 'C', 'Var', A, B), 'W4 cote chiffre X=S apres, L=6 clair std / chiffre KRYPTOS, Var, mot ' + w.join(','), 27);
}
for (const f in files) fs.writeFileSync('temoins_' + f + '.txt', files[f].join('\n') + '\n');
fs.writeFileSync('temoins_desc.txt', desc.join('\n') + '\n');
console.log(desc.join('\n'));
