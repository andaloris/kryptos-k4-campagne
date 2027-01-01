// W17-C : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent ni de lib14.js).
// Usage : node verif_principale.js > verif_principale.txt   (un fil, quelques minutes)
// Hypothese rejouee : masque monoalphabetique LIBRE + deux autres etages alignes, tableau std ou KRYPTOS, jeu de base
//   (24 lettres), K4 et les 20 melanges de ../W13-K/textes_nul.txt. Cellule TESTABLE = au plus 1 melange coherent.
//   C1 : mu(noeud_i) = w_i + k1[i mod p1] + k2[i mod p2], cote clair (noeud = lettre claire, w = rang du chiffre) ou cote
//        chiffre (noeud = lettre chiffree, w = rang du clair), 9 couples de periodes. Solveur ecrit ici : k1 enumere (k1[0] = 0)
//        avec elagage par rang ; pour k1 fixe, graphe (lettres du masque / rangs de k2) avec potentiels, coherence des
//        cycles, valeurs distinctes dans chaque composante, puis recherche exacte de decalages des composantes qui
//        rendent le masque injectif. Deux temoins plantes ici avant K4.
//   C2 : D_i = A(C_i) + s1 A(C_{i-L1}) + s2 A(C_{i-L2}), i >= L2 (mode 0) ; composition exacte de deux autocles
//        D_i = A(C_i) - s2 A(C_{i-L2}) - s1 A(C_{i-L1}) + s1 s2 A(C_{i-L1-L2}), i >= L1+L2 (mode 1) ; L1 < L2.
//   C3 : D_i = A(C_i) + s1 A(C_{i-L}) + s2 A(t_i), i >= L, t = une des 17 430 fenetres distinctes de ../W6-R/textes.txt.
//   C5 : D_i = A(C_i) + s1 A(t1_i) + s2 A(t2_i), t1 != t2 parmi les fenetres distinctes des clairs et chiffres de K1-K3 seuls.
//   C2, C3, C5 : coherent si lettre claire -> D est une fonction injective sur les positions utilisables.
//   C4 n'est pas recompte ici (lu seulement).
// Sortie : comptes par lot, a comparer aux fichiers res/c1_cellules.tsv, res/c2_resume.txt, res/c3_resume.txt, res/c5_resume.txt.
'use strict';
const fs = require('fs'), path = require('path');
const DIR = __dirname, t0 = Date.now(), N = 97;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], TAB = ['std', 'KRYPTOS'];
const out = s => console.log(s), m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'W6-F', 'jeux.json'), 'utf8'));
const KNOWN = new Array(N).fill(null); J.pairs.forEach(p => { KNOWN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
const PL = POS.map(i => KNOWN[i].charCodeAt(0) - 65); // identite de la lettre claire
const TX = fs.readFileSync(path.join(DIR, '..', 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')[1].trim());
if (POS.length !== 24 || TX.length !== 21 || TX[0] !== J.K4) throw new Error('donnees');
const NT = TX.length, RC = TX.map(tx => AL.map(a => Int8Array.from(tx, ch => a.indexOf(ch))));
out('Recomptage W17-C par la session principale -- ' + new Date().toLocaleString('fr-FR')); out('');

// ================= C1 =================
const par = new Int8Array(40), pot = new Int8Array(40); let PX = 0;
function find(x) { let acc = 0; while (par[x] !== x) { acc += pot[x]; x = par[x]; } PX = acc % 26; return x; }
const rot = (m, s) => s === 0 ? m : (((m << s) | (m >>> (26 - s))) & 0x3FFFFFF);
function place(masks, c, occ) { if (c === masks.length) return true; for (let s = 0; s < 26; s++) { const r = rot(masks[c], s); if ((r & occ) === 0 && place(masks, c + 1, occ | r)) return true; if (c === 0) break; } return false; }
// obs : { n (0-25), w, r1, r2 } ; idx : indices des observations a prendre ; k1 : cle 1 courante
function noyau(obs, idx, p2, k1) {
  for (let x = 0; x < 26 + p2; x++) { par[x] = x; pot[x] = 0; }
  for (const q of idx) { const o = obs[q], w = o.w + k1[o.r1]; const ra = find(o.n), pa = PX, rb = find(26 + o.r2), pb = PX;
    if (ra === rb) { if ((pa - pb - w) % 26 !== 0) return false; } else { par[rb] = ra; pot[rb] = m26(pa - pb - w); } }
  const vu = new Int8Array(26), mk = new Map();
  for (const q of idx) { const n = obs[q].n; if (vu[n]) continue; vu[n] = 1; const r = find(n), bit = 1 << m26(PX), m = mk.get(r) || 0; if (m & bit) return false; mk.set(r, m | bit); }
  return place([...mk.values()], 0, 0);
}
function coherentC1(obs, p1, p2) { const k1 = new Int8Array(p1), cum = []; for (let j = 0; j < p1; j++) cum.push(obs.map((o, q) => q).filter(q => obs[q].r1 <= j));
  const rec = j => { for (let x = 0; x < (j === 0 ? 1 : 26); x++) { k1[j] = x; if (!noyau(obs, cum[j], p2, k1)) continue; if (j === p1 - 1 || rec(j + 1)) return true; } return false; };
  return rec(0); }
function obsC1(rcTab, a, cote, p1, p2) { return POS.map((i, k) => cote === 0 ? { n: PL[k], w: rcTab[i], r1: i % p1, r2: i % p2 } : { n: AL[0].indexOf(AL[a][rcTab[i]]), w: AL[a].indexOf(KNOWN[i]), r1: i % p1, r2: i % p2 }); }
// temoins plantes ici (generateur a part) : masque et cles tires au sort, chiffre fabrique aux 24 positions
{ let g = 20261218; const rnd = n => { g = (g * 1103515245 + 12345) & 0x7fffffff; return g % n; }; let ok = 0, tot = 0, faux = 0;
  for (const [p1, p2] of [[2, 7], [3, 8], [5, 7], [4, 5]]) for (let a = 0; a < 2; a++) for (let cote = 0; cote < 2; cote++) { tot++;
    const mu = [...Array(26).keys()]; for (let x = 25; x > 0; x--) { const y = rnd(x + 1); [mu[x], mu[y]] = [mu[y], mu[x]]; } const inv = []; mu.forEach((v, x) => { inv[v] = x; });
    const k1 = Array.from({ length: p1 }, () => rnd(26)), k2 = Array.from({ length: p2 }, () => rnd(26)), rc = new Int8Array(N).fill(0);
    for (const i of POS) { const pa = AL[a].indexOf(KNOWN[i]), s = k1[i % p1] + k2[i % p2];
      rc[i] = cote === 0 ? m26(mu[KNOWN[i].charCodeAt(0) - 65] - s) : AL[a].indexOf(AL[0][inv[m26(pa + s)]]); } // cote chiffre : mu(lettre chiffree) = A(P) + k1 + k2
    if (coherentC1(obsC1(rc, a, cote, p1, p2), p1, p2)) ok++;
    const rc2 = Int8Array.from(rc); rc2[POS[3]] = (rc2[POS[3]] + 1 + rnd(25)) % 26; rc2[POS[17]] = (rc2[POS[17]] + 1 + rnd(25)) % 26; if (coherentC1(obsC1(rc2, a, cote, p1, p2), p1, p2)) faux++; }
  out('C1, temoins plantes par ce programme : ' + ok + ' coherents sur ' + tot + ' (attendu ' + tot + ') ; les memes avec deux lettres chiffrees changees : ' + faux + ' coherents (attendu peu ou zero)'); }
{ const ag = new Map(); for (const ln of fs.readFileSync(path.join(DIR, 'res', 'c1_cellules.tsv'), 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f[0] === 'B') ag.set(f[1] + '|' + f[2] + '|' + f[3], { k4: +f[4] >= 0, sh: +f[6], tst: f[7] === 'testable' }); }
  const COUPLES = [[2, 7], [2, 9], [3, 5], [3, 7], [3, 8], [4, 5], [4, 7], [5, 6], [5, 7]]; let cells = 0, tst = 0, k4c = 0, same = 0, diff = 0; const ex = [], parCouple = [];
  for (const [p1, p2] of COUPLES) { let shC = 0, tC = 0; for (let a = 0; a < 2; a++) for (let cote = 0; cote < 2; cote++) { cells++; let sh = 0, k4 = false;
      for (let t = 0; t < NT; t++) { const c = coherentC1(obsC1(RC[t][a], a, cote, p1, p2), p1, p2); if (t === 0) k4 = c; else if (c) sh++; }
      if (sh <= 1) { tst++; tC++; } if (k4) k4c++; shC += sh; const g = ag.get(p1 + ',' + p2 + '|' + TAB[a] + '|' + (cote === 0 ? 'clair' : 'chiffre'));
      if (g && g.k4 === k4 && g.sh === sh && g.tst === (sh <= 1)) same++; else { diff++; ex.push(p1 + ',' + p2 + ' ' + TAB[a] + ' cote ' + cote + ' : ici K4 ' + k4 + ', melanges ' + sh + ' ; sous-agent ' + JSON.stringify(g)); } }
    parCouple.push('(' + p1 + ',' + p2 + ') ' + tC + '/4 testables, melanges ' + shC); }
  out('C1 : cellules ' + cells + ', testables ' + tst + ' (sous-agent 28), K4 coherent dans ' + k4c + ' (sous-agent 0) ; cellules identiques a c1_cellules.tsv (K4, nombre de melanges, testable) : ' + same + ', ecarts ' + diff);
  out('    ' + parCouple.join(' ; ')); for (const e of ex.slice(0, 6)) out('    ECART ' + e); }
out('    (C1 : ' + Math.round((Date.now() - t0) / 1000) + ' s)'); out('');

// ================= test « fonction injective » =================
const img = new Int8Array(26);
function fonction(ks, D) { // ks : indices dans POS ; D[k] valeur 0-25
  img.fill(-1); let pris = 0; for (const k of ks) { const l = PL[k], d = D[k], x = img[l]; if (x === -1) { const b = 1 << d; if (pris & b) return false; pris |= b; img[l] = d; } else if (x !== d) return false; } return true; }
const bilan = (nom, cells, sh, k4, attendu) => { let tst = 0, k4c = 0, k4t = 0; const parT = new Array(NT).fill(0);
  for (let c = 0; c < cells; c++) { const s = sh[c], k = k4[c]; if (s <= 1) tst++; if (k) { k4c++; if (s <= 1) k4t++; } }
  out(nom + ' : cellules ' + cells + ', testables ' + tst + ', K4 coherent ' + k4c + ' (dont testables ' + k4t + ')'); out('    sous-agent : ' + attendu); };

// ================= C2 =================
for (let mode = 0; mode < 2; mode++) { const cells = 36480, sh = new Uint8Array(cells), k4 = new Uint8Array(cells), parT = new Array(NT).fill(0), D = new Int8Array(24); let c = 0;
  for (let a = 0; a < 2; a++) for (let L1 = 1; L1 < 96; L1++) for (let L2 = L1 + 1; L2 <= 96; L2++) { const lim = mode === 0 ? L2 : L1 + L2, ks = []; POS.forEach((i, k) => { if (i >= lim) ks.push(k); });
    for (const s1 of [1, -1]) for (const s2 of [1, -1]) { for (let t = 0; t < NT; t++) { const r = RC[t][a];
        for (const k of ks) { const i = POS[k]; D[k] = mode === 0 ? m26(r[i] + s1 * r[i - L1] + s2 * r[i - L2]) : m26(r[i] - s2 * r[i - L2] - s1 * r[i - L1] + s1 * s2 * r[i - L1 - L2]); }
        if (fonction(ks, D)) { parT[t]++; if (t === 0) k4[c] = 1; else sh[c]++; } } c++; } }
  bilan('C2 mode ' + mode, cells, sh, k4, mode === 0 ? 'testables 18636, K4 coherent 17565 (testables 46), melanges 17533 a 17568' : 'testables 9172, K4 coherent 27166 (testables 17), melanges 27143 a 27184');
  out('    cellules coherentes par melange : ' + Math.min(...parT.slice(1)) + ' a ' + Math.max(...parT.slice(1))); }
out('    (C2 : ' + Math.round((Date.now() - t0) / 1000) + ' s)'); out('');

// ================= fenetres =================
const FEN = []; { const vues = new Set();
  for (const ln of fs.readFileSync(path.join(DIR, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = f[1].toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (vues.has(sub)) continue; vues.add(sub); FEN.push({ id: f[0], r: AL.map(a => Int8Array.from(POS, i => a.indexOf(sub[i]))) }); } } }
out('Fenetres distinctes : ' + FEN.length + ' (attendu 17430)');

// ================= C3 =================
{ const NW = FEN.length, cells = NW * 96 * 4 * 2, sh = new Uint8Array(cells), k4 = new Uint8Array(cells), parT = new Array(NT).fill(0), B = new Int8Array(24), D = new Int8Array(24);
  for (let t = 0; t < NT; t++) { let c = 0;
    for (let a = 0; a < 2; a++) { const r = RC[t][a]; for (let L = 1; L <= 96; L++) { const ks = []; POS.forEach((i, k) => { if (i >= L) ks.push(k); }); const nk = ks.length;
        for (const s1 of [1, -1]) { for (const k of ks) B[k] = m26(r[POS[k]] + s1 * r[POS[k] - L]);
          for (const s2 of [1, -1]) for (let w = 0; w < NW; w++) { const tw = FEN[w].r[a]; let ok = true;
              if (nk > 1) { img.fill(-1); let pris = 0; for (let q = 0; q < nk; q++) { const k = ks[q], d = (B[k] + (s2 === 1 ? tw[k] : 26 - tw[k])) % 26, l = PL[k], x = img[l]; if (x === -1) { const b = 1 << d; if (pris & b) { ok = false; break; } pris |= b; img[l] = d; } else if (x !== d) { ok = false; break; } } }
              if (ok) { parT[t]++; if (t === 0) k4[c] = 1; else sh[c]++; } c++; } } } } }
  bilan('C3', cells, sh, k4, 'cellules 13386240, testables 9568203, K4 coherent 3725091 (testables 12182), melanges 3695619 a 3755901');
  out('    cellules coherentes par melange : ' + Math.min(...parT.slice(1)) + ' a ' + Math.max(...parT.slice(1))); }
out('    (C3 : ' + Math.round((Date.now() - t0) / 1000) + ' s)'); out('');

// ================= C5 =================
{ const OK = /^(pt:K1|pt:K2eng|pt:K2cor|pt:K3|ct:K1|ct:K2|ct:K3)(\|rev)?$/, vues = new Set(), F = [[], []];
  for (const ln of fs.readFileSync(path.join(DIR, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'); if (!OK.test(f[0])) continue; const tx = f[1].toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (vues.has(sub)) continue; vues.add(sub); for (let a = 0; a < 2; a++) F[a].push(Int8Array.from(POS, i => AL[a].indexOf(sub[i]))); } }
  const NW = F[0].length, parT = new Array(NT).fill(0); let cells = 0; const B = new Int8Array(24);
  for (let a = 0; a < 2; a++) for (let w1 = 0; w1 < NW; w1++) for (const s1 of [1, -1]) for (let t = 0; t < NT; t++) { const r = RC[t][a], x1 = F[a][w1]; for (let k = 0; k < 24; k++) B[k] = m26(r[POS[k]] + s1 * x1[k]);
        for (let w2 = w1 + 1; w2 < NW; w2++) { const x2 = F[a][w2]; for (let sg = 0; sg < 2; sg++) { if (t === 0) cells++; img.fill(-1); let pris = 0, ok = true;
            for (let k = 0; k < 24; k++) { const d = (B[k] + (sg === 0 ? x2[k] : 26 - x2[k])) % 26, l = PL[k], x = img[l]; if (x === -1) { const b = 1 << d; if (pris & b) { ok = false; break; } pris |= b; img[l] = d; } else if (x !== d) { ok = false; break; } }
            if (ok) parT[t]++; } } }
  out('C5 : fenetres ' + NW + ' (sous-agent 2070), cellules ' + cells + ' (sous-agent 17131320) ; cellules coherentes : K4 ' + parT[0] + ', melanges ' + Math.min(...parT.slice(1)) + ' a ' + Math.max(...parT.slice(1)) + ' (sous-agent : 0 partout)'); }
out(''); out('Duree : ' + Math.round((Date.now() - t0) / 1000) + ' s');
