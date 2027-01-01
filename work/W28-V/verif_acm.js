// verif_acm.js : session principale, vague 28 (26/12). Recomptage A PART de deux lots de la partie 2 de W28-A
// (autocle EN PREMIER, masque libre au milieu, dernier etage y), jeu de base, d'apres la definition P2-c de
// work/W28-A/plan.md, sans code du sous-agent (ni lin26 ni son union-find) :
//   z_i = A(P_i) + s1 z_{i-L1} (cle = sa propre sortie), mu(z_i) = g_i := A(C_i) + s2 y_i ; donc, avec nu = mu^-1
//   injectif, nu(g_i) - s1 nu(g_{i-L1}) = A(P_i) pour chaque position connue i >= L1 (y = AC : i >= L1 + L2).
//   Lot AC : y_i = A(C_{i-L2}), L2 1-96 : cellules (L2, L1 1-96, s1, s2, tableau) = 73 728 par texte.
//   Lot RK : y_i = A(t_i), t = une des 17 430 fenetres : cellules (fenetre, L1, s1, s2, tableau) = 13 386 240 par texte.
// Verifications v « structurelles » = equations - rang (rang compte ici par union-find a signe : s1 = +1, noeuds -
//   composantes ; s1 = -1, une composante a cycle impair a rang = noeuds), meme definition que le plan.
// Test exact (cellules de v >= W28_VMIN, defaut 4) : chaque composante s'ecrit nu(x) = signe(x) r + decalage(x) avec r la
//   valeur de sa racine ; contraintes de cycle (0 = reste, ou 2 r = reste) ; valeurs distinctes dans la composante ;
//   puis recherche exacte d'une valeur r par composante qui rend nu injectif (plafond de 2 millions d'essais, au-dela
//   « non resolu », compte coherent et signale).
//           (W28_VLISTE=<seuil> change le seuil de la liste, defaut max(VMIN, 4) ; sert au temoin N6, de v = 2.)
// Usage   : W28_VMIN=<0-24> node work/W28-V/verif_acm.js <AC|RK> <texte debut> <texte fin> <prefixe> [fichier de textes|-]
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt (defaut), work/W6-R/textes.txt (lot RK).
// Sorties : <prefixe>_textes.tsv (texte, cellules, cellules a v >= 4, v max, coherentes a v >= VMIN, non resolues,
//           histogramme v des coherentes), <prefixe>_liste.tsv (cellules coherentes a v >= max(VMIN, 4) :
//           texte, flux (L2 ou numero de fenetre), L1, s1, s2, tableau, v, etat), <prefixe>_log.txt.
'use strict';
const fs = require('fs');
const [LOT, T0s, T1s, PRE, FT0] = process.argv.slice(2), T0 = parseInt(T0s, 10), T1 = parseInt(T1s, 10);
if (!['AC', 'RK'].includes(LOT) || !PRE) { console.error('usage : node verif_acm.js <AC|RK> <t0> <t1> <prefixe> [textes]'); process.exit(2); }
const VMIN = parseInt(process.env.W28_VMIN || '4', 10), VL = parseInt(process.env.W28_VLISTE || String(Math.max(VMIN, 4)), 10), N = 97, t0 = Date.now(), BUD = 2e6;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), POS = J.pairs.map(p => p.pos);
const PA = AL.map(a => Int32Array.from(J.pairs, p => a.indexOf(p.p)));
const FT = FT0 && FT0 !== '-' ? FT0 : 'work/W13-K/textes_nul.txt';
const TX = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (POS.length !== 24 || (FT === 'work/W13-K/textes_nul.txt' && (TX.length !== 21 || TX[0].t !== J.K4))) throw new Error('donnees');
const FEN = [[], []];
if (LOT === 'RK') { const vues = new Set();
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const tx = ln.split('\t')[1].toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (vues.has(sub)) continue; vues.add(sub); for (let a = 0; a < 2; a++) FEN[a].push(Int8Array.from(sub, ch => AL[a].indexOf(ch))); } }
  if (FEN[0].length !== 17430) throw new Error('fenetres'); }
// ---- une cellule : equations nu(ea) - s1 nu(eb) = ec
const ea = new Int32Array(24), eb = new Int32Array(24), ec = new Int32Array(24); let n = 0, s1 = 1;
const par = new Int32Array(26), sgu = new Int32Array(26), odd = new Uint8Array(26); let FSG = 1;
function racine(x) { let s = 1; while (par[x] !== x) { s *= sgu[x]; x = par[x]; } FSG = s; return x; }
function vstruct() { for (let x = 0; x < 26; x++) { par[x] = x; odd[x] = 0; } let v = 0;
  for (let e = 0; e < n; e++) { const ra = racine(ea[e]), Sa = FSG, rb = racine(eb[e]), Sb = FSG;
    if (ra === rb) { if (Sa === s1 * Sb) v++; else if (odd[ra]) v++; else odd[ra] = 1; }
    else { if (odd[ra] && odd[rb]) v++; par[ra] = rb; sgu[ra] = Sa * s1 * Sb; odd[rb] |= odd[ra]; } }
  return v; }
const cid = new Int32Array(26), sg = new Int32Array(26), pt = new Int32Array(26); let essais = 0;
function cherche(cand, k, pris) { if (k === cand.length) return 1; const L = cand[k];
  for (let q = 0; q < L.length; q++) if (!(L[q] & pris)) { if (++essais > BUD) return 2; const r = cherche(cand, k + 1, pris | L[q]); if (r) return r; } return 0; }
function exact() { // 0 incoherent, 1 coherent, 2 non resolu
  cid.fill(-1); let nc = 0;
  for (let e = 0; e < n; e++) for (let h = 0; h < 2; h++) { const x0 = h ? eb[e] : ea[e]; if (cid[x0] !== -1) continue; const k = nc++; cid[x0] = k; sg[x0] = 1; pt[x0] = 0;
    for (let ch = true; ch;) { ch = false; for (let f = 0; f < n; f++) { const a = ea[f], b = eb[f], ia = cid[a] !== -1, ib = cid[b] !== -1;
        if (ia && !ib) { cid[b] = k; sg[b] = s1 * sg[a]; pt[b] = m26(s1 * (pt[a] - ec[f])); ch = true; }
        else if (ib && !ia) { cid[a] = k; sg[a] = s1 * sg[b]; pt[a] = m26(s1 * pt[b] + ec[f]); ch = true; } } } }
  const perm = new Int32Array(nc).fill((1 << 26) - 1);
  for (let e = 0; e < n; e++) { const a = ea[e], b = eb[e], coef = sg[a] - s1 * sg[b], reste = m26(s1 * pt[b] + ec[e] - pt[a]);
    if (coef === 0) { if (reste) return 0; } else { const t = coef > 0 ? reste : m26(-reste); if (t & 1) return 0; const r0 = (t >> 1) % 13; perm[cid[a]] &= (1 << r0) | (1 << (r0 + 13)); } }
  const cand = [];
  for (let k = 0; k < nc; k++) { const L = [];
    for (let r = 0; r < 26; r++) if (perm[k] & (1 << r)) { let m = 0, ok = true; for (let x = 0; x < 26; x++) if (cid[x] === k) { const b = 1 << m26(sg[x] * r + pt[x]); if (m & b) { ok = false; break; } m |= b; } if (ok) L.push(m); }
    if (!L.length) return 0; cand.push(L); }
  cand.sort((x, y) => x.length - y.length); essais = 0; return cherche(cand, 0, 0); }
// ---- boucle des textes
let out = 'texte\tcellules\tcellules_v>=4\tv_max\tcoherentes_v>=' + VMIN + '\tnon_resolues\thistogramme_v_des_coherentes\n', liste = 'texte\tflux\tL1\ts1\ts2\ttableau\tv\tetat\n';
let log = 'verif_acm.js ' + LOT + ' textes ' + T0 + '-' + T1 + ' de ' + FT + ' ; VMIN ' + VMIN + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
const g = new Int32Array(N);
for (let t = T0; t <= T1 && t < TX.length; t++) { const tid = TX[t].id, R = AL.map(a => Int8Array.from(TX[t].t, ch => a.indexOf(ch)));
  let cells = 0, n4 = 0, vmax = 0, coh = 0, nres = 0; const hist = new Int32Array(25);
  const NF = LOT === 'AC' ? 96 : 17430;
  for (let a = 0; a < 2; a++) { const r = R[a], pa = PA[a]; for (const s2 of [1, -1]) for (let f = 0; f < NF; f++) { let debut = 0;
      if (LOT === 'AC') { const L2 = f + 1; debut = L2; g.fill(0); for (let i = L2; i < N; i++) g[i] = m26(r[i] + s2 * r[i - L2]); }
      else { const tw = FEN[a][f]; for (let i = 0; i < N; i++) g[i] = m26(r[i] + s2 * tw[i]); }
      for (let L1 = 1; L1 <= 96; L1++) { n = 0; for (let k = 0; k < 24; k++) { const i = POS[k]; if (i - L1 >= debut) { ea[n] = g[i]; eb[n] = g[i - L1]; ec[n] = pa[k]; n++; } }
        for (const S of [1, -1]) { s1 = S; cells++; const v = n ? vstruct() : 0; if (v >= 4) n4++; if (v > vmax) vmax = v; if (v < VMIN) continue;
          const e = n ? exact() : 1; if (e) { coh++; hist[v]++; if (e === 2) nres++; if (v >= VL) liste += [tid, LOT === 'AC' ? 'L2=' + (f + 1) : 'W' + f, L1, s1, s2, a, v, e === 2 ? 'non resolu' : 'coherent'].join('\t') + '\n'; } } } } }
  const h = []; for (let v = 0; v < 25; v++) if (hist[v]) h.push(v + ':' + hist[v]);
  out += [tid, cells, n4, vmax, coh, nres, h.join(' ')].join('\t') + '\n';
  log += tid + ' : cellules ' + cells + ' ; a v >= 4 : ' + n4 + ' ; v max ' + vmax + ' ; coherentes a v >= ' + VMIN + ' : ' + coh + ' (non resolues ' + nres + ') ; ' + h.join(' ') + ' (' + Math.round((Date.now() - t0) / 1000) + ' s)\n';
  fs.writeFileSync(PRE + '_log.txt', log); }
fs.writeFileSync(PRE + '_textes.tsv', out); fs.writeFileSync(PRE + '_liste.tsv', liste); fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log);
