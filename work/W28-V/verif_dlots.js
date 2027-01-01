// verif_dlots.js : session principale, vague 28 (26/12). Recomptage A PART de trois lots de W28-A a masque libre,
// sur les 25 jeux (0 = base, 1 a 24 = le couple connu d'indice jeu-1 retire), ecrit d'apres les definitions de
// work/W28-A/plan.md (section 1) et de mon controle de la vague 17 (work/W17-C/verif_principale.js), sans code du
// sous-agent.
//   C3  (E59 C3, ordre masque, fenetre, autocle) : D_i = A(C_i) + s1 A(C_{i-L}) + s2 A(t_i), i >= L.
//   P2A (ordre masque, autocle, fenetre)         : D_i = A(C_i) + s1 A(C_{i-L}) + s2 A(t_i) + s1 s2 A(t_{i-L}), i >= L.
//        t = une des 17 430 fenetres distinctes de work/W6-R/textes.txt ; L 1 a 96 ; s1, s2 = +-1 ; 2 tableaux :
//        13 386 240 cellules par texte.
//   C5  (E59 C5, masque + deux fenetres) : D_i = A(C_i) + s1 A(t1_i) + s2 A(t2_i), t1 != t2 (paires non ordonnees)
//        parmi les fenetres distinctes des clairs et chiffres de K1 a K3 seuls (2 070) : 17 131 320 cellules par texte.
// Test : sur les positions connues utilisables du jeu (i >= L), « lettre claire -> D » est une fonction INJECTIVE
//   (meme lettre : meme D ; lettres differentes : D differents). Verifications v = positions utilisees - lettres
//   claires distinctes parmi elles.
// Methode : test au jeu de base ; s'il passe, la cellule est coherente dans les 25 jeux ; sinon le premier conflit
//   trouve oppose deux positions, et seuls les jeux qui retirent l'une d'elles peuvent le lever : ces deux jeux sont
//   testes en entier.
// Usage   : node work/W28-V/verif_dlots.js <C3|P2A|C5> <texte debut> <texte fin> <prefixe> [fichier de textes|-]
//           variable d'environnement W28_VLISTE (defaut 4) : les cellules coherentes a v >= ce seuil sont listees.
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt (defaut), work/W6-R/textes.txt.
// Sorties : <prefixe>_cnt.tsv (jeu, texte, verifications, coherents), <prefixe>_liste.tsv (texte, jeu, fenetre(s), L,
//           s1, s2, tableau, v), <prefixe>_log.txt (par texte : cellules coherentes au jeu 0, cellules DISTINCTES
//           coherentes sur un jeu au moins, dont nouvelles hors jeu 0).
'use strict';
const fs = require('fs');
const [LOT, T0s, T1s, PRE, FT0] = process.argv.slice(2), T0 = parseInt(T0s, 10), T1 = parseInt(T1s, 10);
if (!['C3', 'P2A', 'C5'].includes(LOT) || !PRE) { console.error('usage : node verif_dlots.js <C3|P2A|C5> <t0> <t1> <prefixe> [textes]'); process.exit(2); }
const VL = parseInt(process.env.W28_VLISTE || '4', 10), N = 97, t0 = Date.now();
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const POS = J.pairs.map(p => p.pos), PL = J.pairs.map(p => p.p.charCodeAt(0) - 65);
for (let j = 1; j <= 24; j++) if (J.sets[j].remove !== j - 1 || J.sets[j].delta !== 0) throw new Error('jeux');
const FT = FT0 && FT0 !== '-' ? FT0 : 'work/W13-K/textes_nul.txt';
const TX = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (POS.length !== 24 || (FT === 'work/W13-K/textes_nul.txt' && (TX.length !== 21 || TX[0].t !== J.K4))) throw new Error('donnees');
// fenetres (ordre de premiere apparition) ; C5 : seulement les textes K1-K3, dedoublonnes entre eux
const OK5 = /^(pt:K1|pt:K2eng|pt:K2cor|pt:K3|ct:K1|ct:K2|ct:K3)(\|rev)?$/, FEN = [[], []], vues = new Set();
for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'); if (LOT === 'C5' && !OK5.test(f[0])) continue;
  const tx = f[1].toUpperCase().replace(/[^A-Z]/g, '');
  for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (vues.has(sub)) continue; vues.add(sub); for (let a = 0; a < 2; a++) FEN[a].push(Int8Array.from(sub, ch => AL[a].indexOf(ch))); } }
const NW = FEN[0].length; if (NW !== (LOT === 'C5' ? 2070 : 17430)) throw new Error('fenetres ' + NW);
// positions utilisables et verifications par (L, jeu) ; L = 0 pour C5 (toutes les positions)
const KS = [], VT = [];
for (let L = 0; L <= 96; L++) { const ks = []; POS.forEach((i, k) => { if (i >= L) ks.push(k); }); KS.push(Int32Array.from(ks));
  const v = new Int32Array(25); for (let j = 0; j <= 24; j++) { const u = ks.filter(k => k !== j - 1); v[j] = u.length - new Set(u.map(k => PL[k])).size; } VT.push(v); }
const img = new Int32Array(26), own = new Int32Array(26), first = new Int32Array(26), d = new Int32Array(24);
function teste(ks, skip) { // -1 si coherent, sinon p * 32 + q (les deux positions du premier conflit)
  img.fill(-1); own.fill(-1);
  for (let q = 0; q < ks.length; q++) { const k = ks[q]; if (k === skip) continue; const l = PL[k], dv = d[k], x = img[l];
    if (x === -1) { const o = own[dv]; if (o !== -1) return o * 32 + k; own[dv] = k; img[l] = dv; first[l] = k; } else if (x !== dv) return first[l] * 32 + k; }
  return -1; }
let cnt, base, dist, nouv, liste = 'texte\tjeu\tfenetres\tL\ts1\ts2\ttableau\tv\n';
function cellule(tid, L, desc) { const ks = KS[L], vt = VT[L], r = teste(ks, -1);
  if (r === -1) { base++; dist++; for (let j = 0; j <= 24; j++) { cnt[j * 32 + vt[j]]++; if (vt[j] >= VL) liste += [tid, j, desc(), vt[j]].join('\t') + '\n'; } return; }
  let un = false; const p = r >> 5, q = r & 31;
  if (teste(ks, p) === -1) { un = true; cnt[(p + 1) * 32 + vt[p + 1]]++; if (vt[p + 1] >= VL) liste += [tid, p + 1, desc(), vt[p + 1]].join('\t') + '\n'; }
  if (teste(ks, q) === -1) { un = true; cnt[(q + 1) * 32 + vt[q + 1]]++; if (vt[q + 1] >= VL) liste += [tid, q + 1, desc(), vt[q + 1]].join('\t') + '\n'; }
  if (un) { dist++; nouv++; } }
let out = 'jeu\ttexte\tverifications\tcoherents\n', log = 'verif_dlots.js ' + LOT + ' textes ' + T0 + '-' + T1 + ' de ' + FT + ' ; fenetres ' + NW + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
const lignes = [];
for (let t = T0; t <= T1 && t < TX.length; t++) { const tid = TX[t].id, R = AL.map(a => Int8Array.from(TX[t].t, ch => a.indexOf(ch))); cnt = new Int32Array(25 * 32); base = 0; dist = 0; nouv = 0; let cells = 0;
  if (LOT !== 'C5') { const B = new Int32Array(24);
    for (let a = 0; a < 2; a++) { const r = R[a]; for (let L = 1; L <= 96; L++) { const ks = KS[L];
      for (const s1 of [1, -1]) { for (const k of ks) B[k] = r[POS[k]] + s1 * r[POS[k] - L] + 52;
        for (const s2 of [1, -1]) for (let w = 0; w < NW; w++) { const tw = FEN[a][w];
          if (LOT === 'C3') for (const k of ks) d[k] = (B[k] + s2 * tw[POS[k]]) % 26; else for (const k of ks) d[k] = (B[k] + s2 * tw[POS[k]] + s1 * s2 * tw[POS[k] - L] + 52) % 26;
          cells++; cellule(tid, L, () => [w, L, s1, s2, a].join('\t')); } } } } }
  else { const B = new Int32Array(24), ks = KS[0];
    for (let a = 0; a < 2; a++) { const r = R[a]; for (let w1 = 0; w1 < NW; w1++) { const x1 = FEN[a][w1]; for (const s1 of [1, -1]) { for (let k = 0; k < 24; k++) B[k] = r[POS[k]] + s1 * x1[POS[k]] + 52;
      for (let w2 = w1 + 1; w2 < NW; w2++) { const x2 = FEN[a][w2]; for (const s2 of [1, -1]) { for (let k = 0; k < 24; k++) d[k] = (B[k] + s2 * x2[POS[k]]) % 26; cells++; cellule(tid, 0, () => [w1 + '+' + w2, 0, s1, s2, a].join('\t')); } } } } } }
  for (let j = 0; j <= 24; j++) for (let v = 0; v < 32; v++) if (cnt[j * 32 + v]) lignes.push([j, tid, v, cnt[j * 32 + v]]);
  log += tid + ' : cellules ' + cells + ' ; coherentes au jeu 0 : ' + base + ' ; distinctes coherentes sur un jeu au moins : ' + dist + ' (nouvelles hors jeu 0 : ' + nouv + ') (' + Math.round((Date.now() - t0) / 1000) + ' s)\n';
  fs.writeFileSync(PRE + '_log.txt', log); }
lignes.sort((x, y) => x[0] - y[0]); for (const l of lignes) out += l.join('\t') + '\n';
log += 'duree ' + Math.round((Date.now() - t0) / 1000) + ' s\n';
fs.writeFileSync(PRE + '_cnt.tsv', out); fs.writeFileSync(PRE + '_liste.tsv', liste); fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log);
