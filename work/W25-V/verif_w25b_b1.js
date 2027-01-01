// COPIE de work/W24-V/verif_w24b1.js faite par work/W25-V/patch_w25b_p1.js (19/12) : indices de position lus a l'indice VRAI
// (W25_DELTA = -1 pour le jeu 25, +1 pour le jeu 26) ; usage inchange, prefixe de sortie a donner.
// work/W24-V/verif_w24b1.js : session principale, vague 24. RECOMPTAGE A PART de la partie 1 de la piste W24-B
// (masque monoalphabetique libre + cle periodique libre + pas progressif) ; aucun code du sous-agent.
// Hypothese (definitions du plan de W24-B, reprises de E70) : mu(noeud_i) - kappa[i mod p] = w_i (mod 26), mu = masque
//   libre injectif, kappa = cle libre de periode p, flux t_i = d*floor(i/q), q 1-26, d 1-25, signe s = +1/-1,
//   tableau std ou KRYPTOS. Quatre places du masque :
//   a : noeud = lettre claire,       w = A(C) - s*t     b : noeud = A(C) - s*t,   w = A(P)
//   c : noeud = lettre chiffree,     w = A(P) + s*t     d : noeud = A(P) + s*t,   w = A(C)
// Test : dans chaque rang de cle (i mod p), deux lettres connues donnent mu(n_i) - mu(n_j) = w_i - w_j. Union-find a
//   potentiels sur les 26 noeuds : contradiction de cycle -> incoherent ; deux noeuds differents d'une meme composante
//   au meme potentiel -> incoherent (masque non injectif). L'injectivite ENTRE composantes n'est pas testee (condition
//   necessaire seulement : ce programme peut garder des cellules que le test complet rejette, jamais l'inverse).
//   Verifications v = equations - noeuds + composantes.
// Usage   : node work/W24-V/verif_w24b1.js [prefixe, defaut work/W24-V/w24b1] [fichier de textes id<TAB>texte] [pmax, defaut 12]
// Sorties : <prefixe>_textes.tsv (texte, cellules coherentes, puis par nombre de verifications v0..v12),
//           <prefixe>_types.tsv (texte, place, p, cellules coherentes), <prefixe>_coh.tsv (cellules coherentes a 3
//           verifications ou plus, ou toutes si X1B_TOUT=1 : texte, place, p, tableau, signe, q, d, v), <prefixe>_log.txt.
'use strict';
const fs = require('fs'), PRE = process.argv[2] || 'work/W24-V/w24b1', FTX = process.argv[3] && process.argv[3] !== '-' ? process.argv[3] : 'work/W13-K/textes_nul.txt', PMAX = parseInt(process.argv[4], 10) || 12, TOUT = process.env.X1B_TOUT === '1';
const N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26, t0 = Date.now();
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), KN = new Array(N).fill(null); J.pairs.forEach(p => { KN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KN[i]) POS.push(i);
const DELTA = parseInt(process.env.W25_DELTA || '0', 10), IDX = POS.map(i => i + (i >= 63 ? DELTA : 0));   // W25 : indice vrai
const TX = fs.readFileSync(FTX, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t'));
const par = new Int32Array(26), pot = new Int32Array(26), vu = new Uint8Array(26), nd = new Int32Array(24), w = new Int32Array(24);
const INJ = process.env.X1B_INJ === '1'; let NPLAF = 0;
function trouve(x) { let r = x, s = 0; while (par[r] !== r) { s += pot[r]; r = par[r]; } return [r, m26(s)]; }   // mu(x) = mu(racine) + s
function cellule(p) {   // nd[j], w[j] par lettre connue j ; renvoie -1 (incoherent) ou v
  for (let x = 0; x < 26; x++) { par[x] = x; pot[x] = 0; vu[x] = 0; } let eq = 0, noeuds = 0, comps = 0;
  for (let j = 0; j < 24; j++) if (!vu[nd[j]]) { vu[nd[j]] = 1; noeuds++; comps++; }
  const prem = new Int32Array(p).fill(-1);
  for (let j = 0; j < 24; j++) { const r = IDX[j] % p; if (prem[r] < 0) { prem[r] = j; continue; } const k = prem[r]; eq++;   // mu(nd[j]) - mu(nd[k]) = w[j] - w[k]
    const dlt = m26(w[j] - w[k]), [ra, sa] = trouve(nd[j]), [rb, sb] = trouve(nd[k]);
    if (ra === rb) { if (m26(sa - sb) !== dlt) return -1; } else { par[ra] = rb; pot[ra] = m26(dlt + sb - sa); comps--; } }
  const occ = new Map(); for (let x = 0; x < 26; x++) { if (!vu[x]) continue; const [r, s] = trouve(x), k = r * 26 + s; if (occ.has(k)) return -1; occ.set(k, x); }
  if (INJ && comps > 1) { const cs = new Map(); for (const k of occ.keys()) { const r = (k / 26) | 0; if (!cs.has(r)) cs.set(r, []); cs.get(r).push(k % 26); } const L = [...cs.values()].sort((x, y) => y.length - x.length), pris = new Uint8Array(26); let pas = 0, plafond = false;
    const rec = c => { if (c === L.length) return true; for (let o = 0; o < (c === 0 ? 1 : 26); o++) { if (++pas > 200000) { plafond = true; return true; } let ok = true; for (const v of L[c]) if (pris[(v + o) % 26]) { ok = false; break; } if (!ok) continue; for (const v of L[c]) pris[(v + o) % 26] = 1; if (rec(c + 1)) return true; for (const v of L[c]) pris[(v + o) % 26] = 0; } return false; };
    const ok = rec(0); if (plafond) NPLAF++; if (!ok) return -1; }
  return eq - noeuds + comps; }
let tt = 'texte\tcellules_coherentes\t' + Array.from({ length: 13 }, (_, v) => 'v' + v).join('\t') + '\n', ty = 'texte\tplace\tp\tcellules_coherentes\n', coh = 'texte\tplace\tp\ttableau\tsigne\tq\td\tv\n', log = 'verif_w24b1.js -- ' + new Date().toLocaleString('fr-FR') + ' ; p 1-' + PMAX + '\n';
for (const [id, tx] of TX) { const h = new Array(13).fill(0), parType = new Map(); let ncoh = 0, ncell = 0;
  for (let tab = 0; tab < 2; tab++) { const RC = Array.from(tx, ch => AL[tab].indexOf(ch)), RP = KN.map(l => l ? AL[tab].indexOf(l) : -1);
    for (let q = 1; q <= 26; q++) for (let d = 1; d <= 25; d++) for (const s of [1, -1]) for (let ti = 0; ti < 4; ti++) {
      for (let j = 0; j < 24; j++) { const i = POS[j], t = s * d * Math.floor(IDX[j] / q);
        if (ti === 0) { nd[j] = RP[i]; w[j] = m26(RC[i] - t); } else if (ti === 1) { nd[j] = m26(RC[i] - t); w[j] = RP[i]; } else if (ti === 2) { nd[j] = RC[i]; w[j] = m26(RP[i] + t); } else { nd[j] = m26(RP[i] + t); w[j] = RC[i]; } }
      for (let p = 1; p <= PMAX; p++) { ncell++; const v = cellule(p); if (v < 0) continue; ncoh++; h[Math.min(v, 12)]++; const k = 'abcd'[ti] + '\t' + p; parType.set(k, (parType.get(k) || 0) + 1);
        if (TOUT || v >= 3) coh += [id, 'abcd'[ti], p, tab, s, q, d, v].join('\t') + '\n'; } } }
  tt += [id, ncoh].concat(h).join('\t') + '\n'; for (const [k, n] of parType) ty += id + '\t' + k + '\t' + n + '\n';
  log += id + ' : cellules ' + ncell + ', coherentes ' + ncoh + ' [' + h.map((x, v) => x ? 'v' + v + ':' + x : '').filter(x => x).join(' ') + '] (' + Math.round((Date.now() - t0) / 1000) + ' s)\n'; }
log += 'injectivite entre composantes : ' + (INJ ? 'testee ; cellules au plafond du retour arriere : ' + NPLAF : 'non testee') + '\n';
fs.writeFileSync(PRE + '_textes.tsv', tt); fs.writeFileSync(PRE + '_types.tsv', ty); fs.writeFileSync(PRE + '_coh.tsv', coh); fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log);
