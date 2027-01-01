// W18-C, lot C2 : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent).
// Usage : node verif_principale_c2.js > verif_principale_c2.txt   (un fil, quelques minutes)
// Hypothese rejouee : masque monoalphabetique LIBRE + cle periodique libre (p 1-10) + une transposition T (T[i] = position
//   dans le chiffre de la lettre claire i). Il doit exister une cle k telle que mu(noeud) = valeur + k[rang] soit une fonction
//   injective. Cote clair : noeud = lettre claire P_i, valeur = A(C[T[i]]). Cote chiffre : noeud = lettre chiffree C[T[i]],
//   valeur = A(P_i). Rang = i mod p ou T[i] mod p. Tableau std ou KRYPTOS. Jeu de base, K4 et les 20 melanges.
// Noyau ecrit ici : graphe (lettres du masque / rangs de cle) a potentiels, coherence des cycles, valeurs distinctes dans
//   chaque composante, puis recherche exacte de decalages des composantes qui rendent le masque injectif.
// Sections : 1. routes, rail, rotations de ../W15-R (permutations dedoublonnees sur les 24 positions, dans l'ordre de lecture),
//   compare a c2_main_parTexte.tsv ; 2. colonnes de largeur 2 a 7 de w5c.txt, compare a reg_c2b_parTexte.tsv (c'est la portee
//   de E27 pour les colonnes) ; 3. decimations de w5c.txt (complement, pas de fichier du sous-agent) ; 4. la cellule de K4
//   coherente a p = 10 cote clair sur les colonnes : solution explicite (cle, masque) verifiee equation par equation.
'use strict';
const fs = require('fs'), path = require('path');
const DIR = __dirname, t0 = Date.now(), N = 97;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], TAB = ['std', 'KRYPTOS'];
const out = s => console.log(s), m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'W6-F', 'jeux.json'), 'utf8'));
const KNOWN = new Array(N).fill(null); J.pairs.forEach(p => { KNOWN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
const PLid = POS.map(i => KNOWN[i].charCodeAt(0) - 65), PLr = AL.map(a => POS.map(i => a.indexOf(KNOWN[i])));
const TX = fs.readFileSync(path.join(DIR, '..', 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (POS.length !== 24 || TX.length !== 21 || TX[0].t !== J.K4) throw new Error('donnees');
const NT = TX.length, RC = TX.map(x => AL.map(a => Int8Array.from(x.t, ch => a.indexOf(ch)))), CID = TX.map(x => Int8Array.from(x.t, ch => ch.charCodeAt(0) - 65));

// ---------- noyau ----------
const par = new Int8Array(40), pot = new Int8Array(40), cm = new Int32Array(40), masks = new Int32Array(40), shifts = new Int8Array(40), rootsOf = new Int8Array(40); let PX = 0, NM = 0;
function find(x) { let acc = 0; while (par[x] !== x) { acc += pot[x]; x = par[x]; } PX = acc % 26; return x; }
const rot = (m, s) => s === 0 ? m : (((m << s) | (m >>> (26 - s))) & 0x3FFFFFF);
function place(c, occ) { if (c === NM) return true; for (let s = 0; s < 26; s++) { const r = rot(masks[c], s); if ((r & occ) === 0) { shifts[c] = s; if (place(c + 1, occ | r)) return true; } if (c === 0) break; } return false; }
// nd[q] : noeud 0-25 ; va[q] : valeur ; rg[q] : rang ; equation mu(noeud) = valeur + k[rang]
function coherent(nd, va, rg, p) { const n = 26 + p; for (let x = 0; x < n; x++) { par[x] = x; pot[x] = 0; cm[x] = 0; }
  for (let q = 0; q < 24; q++) { const ra = find(nd[q]), pa = PX, rb = find(26 + rg[q]), pb = PX, w = va[q];
    if (ra === rb) { if ((pa - pb - w) % 26 !== 0) return false; } else { par[rb] = ra; pot[rb] = m26(pa - pb - w); } }
  let vu = 0; NM = 0;
  for (let q = 0; q < 24; q++) { const nn = nd[q]; if (vu & (1 << nn)) continue; vu |= 1 << nn; const r = find(nn), bit = 1 << ((PX + 26) % 26); if (cm[r] & bit) return false; if (cm[r] === 0) rootsOf[NM++] = r; cm[r] |= bit; }
  for (let c = 0; c < NM; c++) masks[c] = cm[rootsOf[c]];
  return place(0, 0); }

// ---------- lecture des permutations ----------
function lire(fichier, filtre) { const res = []; for (const ln of fs.readFileSync(path.join(DIR, '..', 'W15-R', fichier), 'utf8').split(/\r?\n/)) { if (!ln) continue; const a = ln.indexOf('\t'), b = ln.indexOf('\t', a + 1), nom = ln.slice(0, a); if (filtre && !filtre.test(nom)) continue; res.push({ nom, T: Int16Array.from(ln.slice(b + 1).split(' '), Number) }); } return res; }
function groupes(listes) { const vus = new Set(), fam = []; for (const [nomFam, perms] of listes) { const g = []; let lues = 0; for (const x of perms) { lues++; let key = ''; for (const i of POS) key += x.T[i] + ','; if (vus.has(key)) continue; vus.add(key); g.push(x); } fam.push({ nom: nomFam, lues, g }); } return fam; }
const nd = new Int8Array(24), va = new Int8Array(24), rg = new Int8Array(24), COTE = ['clair', 'chiffre'];
function balaye(fam, fichierAgent, titre) { // comptes[famille|cote|p][texte]
  const cpt = new Map(); let appels = 0;
  for (const f of fam) for (const x of f.g) { const T = x.T; for (let t = 0; t < NT; t++) for (let a = 0; a < 2; a++) for (let cote = 0; cote < 2; cote++) {
        for (let q = 0; q < 24; q++) { const j = T[POS[q]]; if (cote === 0) { nd[q] = PLid[q]; va[q] = RC[t][a][j]; } else { nd[q] = CID[t][j]; va[q] = PLr[a][q]; } }
        for (let ix = 0; ix < 2; ix++) for (let p = 1; p <= 10; p++) { for (let q = 0; q < 24; q++) rg[q] = (ix === 0 ? POS[q] : T[POS[q]]) % p; appels++;
          if (coherent(nd, va, rg, p)) { const key = f.nom + '|' + COTE[cote] + '|' + p; let c = cpt.get(key); if (!c) { c = new Int32Array(NT); cpt.set(key, c); } c[t]++; } } } }
  out(titre + ' : ' + fam.map(f => f.nom + ' ' + f.lues + ' lues, ' + f.g.length + ' groupes').join(' ; ') + ' ; appels du noyau ' + appels);
  let k4 = 0; const sh = new Array(NT).fill(0); for (const c of cpt.values()) { k4 += c[0]; for (let t = 1; t < NT; t++) sh[t] += c[t]; }
  out('    cellules coherentes : K4 ' + k4 + ', melanges ' + Math.min(...sh.slice(1)) + ' a ' + Math.max(...sh.slice(1)));
  for (const cote of COTE) { const l = []; for (let p = 1; p <= 10; p++) { let a = 0, lo = 1e9, hi = 0; const s = new Array(NT).fill(0); for (const f of fam) { const c = cpt.get(f.nom + '|' + cote + '|' + p); if (c) { a += c[0]; for (let t = 1; t < NT; t++) s[t] += c[t]; } } for (let t = 1; t < NT; t++) { lo = Math.min(lo, s[t]); hi = Math.max(hi, s[t]); } l.push('p' + p + ' ' + a + ' (' + lo + '-' + hi + ')'); } out('    cote ' + cote + ', K4 (melanges min-max) par periode : ' + l.join(' ; ')); }
  if (fichierAgent) { const ag = new Map(); for (const ln of fs.readFileSync(path.join(DIR, fichierAgent), 'utf8').split(/\r?\n/).slice(1)) { const f = ln.split('\t'); if (f.length < 5) continue; ag.set(f[0] + '|' + f[1] + '|' + f[2] + '|' + f[3], +f[4]); }
    let same = 0, diff = 0; const ex = [], vus = new Set();
    for (const f of fam) for (const cote of COTE) for (let p = 1; p <= 10; p++) for (let t = 0; t < NT; t++) { const key = f.nom + '|' + cote + '|' + p + '|' + TX[t].id, c = cpt.get(f.nom + '|' + cote + '|' + p), moi = c ? c[t] : 0, lui = ag.has(key) ? ag.get(key) : null; vus.add(key);
      if (lui === moi || (lui === null && moi === 0)) same++; else { diff++; if (ex.length < 5) ex.push(key + ' : ici ' + moi + ', sous-agent ' + lui); } }
    let hors = 0; for (const [k, v] of ag) if (!vus.has(k) && v) hors++;
    out('    comparaison a ' + fichierAgent + ' (famille, cote, periode, texte) : ' + same + ' lignes identiques, ' + diff + ' ecart(s), ' + hors + ' ligne(s) du sous-agent hors portee'); for (const e of ex) out('      ECART ' + e); }
  out('    (' + Math.round((Date.now() - t0) / 1000) + ' s)'); return cpt; }
out('Recomptage W18-C lot C2 par la session principale -- ' + new Date().toLocaleString('fr-FR')); out('');
balaye(groupes([['route', lire('route.txt')], ['rail', lire('rail.txt')], ['rot', lire('rot.txt')]]), 'c2_main_parTexte.tsv', '1. routes, rail, rotations');
const cols = lire('w5c.txt', /^colonnes_w=[2-7]_/);
balaye(groupes([['w5c', cols]]), 'reg_c2b_parTexte.tsv', '2. colonnes de largeur 2 a 7 (portee de E27 pour les colonnes)');
balaye(groupes([['decimations', lire('w5c.txt', /^decimation/)]]), null, '3. decimations a*i+b mod 97 (complement)');

// ---------- 4. la cellule de K4 a p = 10, cote clair ----------
out(''); out('4. Colonnes 2 a 7, cote clair, p = 10, K4 : cellules coherentes et solution explicite');
{ const vus = new Set(); let n = 0;
  for (const x of cols) { let key = ''; for (const i of POS) key += x.T[i] + ','; if (vus.has(key)) continue; vus.add(key);
    for (let a = 0; a < 2; a++) for (let ix = 0; ix < 2; ix++) { for (let q = 0; q < 24; q++) { nd[q] = PLid[q]; va[q] = RC[0][a][x.T[POS[q]]]; rg[q] = (ix === 0 ? POS[q] : x.T[POS[q]]) % 10; }
      if (!coherent(nd, va, rg, 10)) continue; n++;
      // solution : valeurs = potentiel + decalage de la composante
      const dec = new Map(); for (let c = 0; c < NM; c++) dec.set(rootsOf[c], shifts[c]); const mu = new Array(26).fill(-1), k = new Array(10).fill(null);
      for (let q = 0; q < 24; q++) { let r = find(nd[q]); mu[nd[q]] = m26(PX + dec.get(r)); r = find(26 + rg[q]); k[rg[q]] = m26(PX + dec.get(r)); }
      let ok = true; const imgs = new Set(); for (let q = 0; q < 24; q++) if (m26(va[q] + k[rg[q]]) !== mu[nd[q]]) ok = false; for (let l = 0; l < 26; l++) if (mu[l] >= 0) { if (imgs.has(mu[l])) ok = false; imgs.add(mu[l]); }
      const inv = new Map(); for (let l = 0; l < 26; l++) if (mu[l] >= 0) inv.set(mu[l], String.fromCharCode(65 + l));
      let clair = ''; for (let i = 0; i < N; i++) { const r = (ix === 0 ? i : x.T[i]) % 10; if (k[r] === null) { clair += '.'; continue; } const v = m26(RC[0][a][x.T[i]] + k[r]); clair += inv.has(v) ? inv.get(v) : '.'; }
      const touches = new Set(Array.from(rg)).size, lettres = new Set(Array.from(nd)).size;
      out('  ' + x.nom + ' ; tableau ' + TAB[a] + ' ; cle indexee par ' + (ix === 0 ? 'i' : 'T[i]') + ' ; composantes ' + NM + ' ; rangs touches ' + touches + ', lettres claires ' + lettres + ', verifications ' + (24 - touches - lettres + NM));
      out('    cle (rang 0 a 9) : ' + k.map(v => v === null ? '?' : v).join(' ') + ' ; masque : ' + [...inv].map(([v, l]) => l + '>' + v).join(' ') + ' ; 24 equations et injectivite verifiees : ' + (ok ? 'oui' : 'NON'));
      out('    clair partiel : ' + clair); } }
  out('  total : ' + n + ' cellule(s) coherente(s) pour K4 (sous-agent : 1 ; E27 : 0)'); }
out(''); out('Duree : ' + Math.round((Date.now() - t0) / 1000) + ' s');
