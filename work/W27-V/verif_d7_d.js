// work/W27-V/verif_d7_d.js : FICHIER FABRIQUE par work/W27-V/patch_verif_d7.js (vague 27) : work/W21-V/verif_d7.js avec
// rang de cle et fenetre lus a l'indice vrai (W27_DELTA = -1, 0, 1). Ne pas modifier a la main.
// Texte d'origine : session principale, vague 21. Recomptage A PART du lot T1 de W21-C : trois etages alignes,
// DEUX cles periodiques libres + UNE fenetre de la sculpture, les TABLEAUX differant d'un etage a l'autre.
// Ecrit d'apres les definitions de work/W21-C/plan.md, sans lire le code du sous-agent.
// Hypothese : un etage transforme une LETTRE : sortie = lettre de rang (e*A(entree) + kappa_i) mod 26 dans SON tableau A
//   (std ou KRYPTOS) ; la lettre passe a l'etage suivant, ou son rang est relu dans le tableau de cet etage.
//   Etage a flux : kappa_i = sw * rang (dans le tableau de l'etage) de la lettre i de la fenetre, e = ew ;
//   formes 0 Vigenere (ew,sw) = (+1,+1), 1 Variante (+1,-1), 2 Beaufort (-1,+1).
//   Etages a cle libre : kappa_i = ka[i mod pa] (le premier dans l'ordre des etages), kb[i mod pb] ; e = ea, eb = +1 ou -1.
//   Variante v = ((t*3 + pos)*3 + forme)*4 + ee ; t = a1*4 + a2*2 + a3 (0 = std, 1 = KRYPTOS), t de 1 a 6 ;
//   pos = place de l'etage a flux (0, 1, 2) ; ee : bit 1 = ea negatif, bit 0 = eb negatif. 216 variantes par fenetre.
//   Structure = couple ordonne (pa, pb), 2 <= p <= 26, ppcm > 24, les deux ordres (498) ; gardees : effB >= 6.
// Test exact : a chaque lettre connue, kb[i mod pb] = F_i(ka[i mod pa]), F_i bijection calculee etage par etage.
//   Graphe biparti des rangs ; par composante a cycles, 26 valeurs de depart, propagation, controle des aretes qui
//   ferment un cycle ; coherent si chaque composante a cycles garde une valeur. effB = somme des (cycles - 1).
// Usage   : node work/W21-V/verif_d7.js tab                                  (structures, sans texte)
//           node work/W21-V/verif_d7.js naif <instances>                     (controle contre l'essai de toutes les cles)
//           node work/W21-V/verif_d7.js run <texte debut> <texte fin> <prefixe> [fichier de textes]
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt (defaut), work/W6-R/textes.txt.
// Sorties : <prefixe>_comptes.tsv (texte, effB, systemes coherents), <prefixe>_systemes.tsv (texte, fenetre, v, pa, pb,
//           effB), <prefixe>_log.txt ; tab : work/W21-V/d7_structures.txt ; naif : work/W21-V/d7_naif.txt.
'use strict';
const fs = require('fs');
const MODE = process.argv[2], N = 97, m26 = x => ((x % 26) + 26) % 26;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const R = AL.map(a => Int8Array.from({ length: 26 }, (_, id) => a.indexOf(String.fromCharCode(65 + id)))), Lt = AL.map(a => Int8Array.from(a, ch => ch.charCodeAt(0) - 65));
const J0 = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const pairs = J0.pairs.slice().sort((a, b) => a.pos - b.pos), POS = pairs.map(p => p.pos), PLid = Int8Array.from(pairs, p => p.p.charCodeAt(0) - 65);
if (POS.length !== 24) throw new Error('jeu');
const DELTA = parseInt(process.env.W27_DELTA || '0', 10), IDX = POS.map(i => i + (i >= 63 ? DELTA : 0)); if (![-1, 0, 1].includes(DELTA)) throw new Error('delta');
// ---------------------------------------------------------------- structures
function structure(pa, pb) { const ra = Int8Array.from(IDX, i => i % pa), rb = Int8Array.from(IDX, i => i % pb), par = Array.from({ length: pa + pb }, (_, i) => i);
  const find = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (let q = 0; q < 24; q++) par[find(ra[q])] = find(pa + rb[q]);
  const comps = new Map(); for (let q = 0; q < 24; q++) { const r = find(ra[q]); if (!comps.has(r)) comps.set(r, { edges: [], nodes: new Set() }); const c = comps.get(r); c.edges.push(q); c.nodes.add(ra[q]); c.nodes.add(pa + rb[q]); }
  let effB = 0, cyclesTot = 0; const K = [], Q = [], bornes = [], departs = [], liste = [];
  for (const c of comps.values()) { c.cycles = c.edges.length - c.nodes.size + 1; cyclesTot += c.cycles; if (c.cycles >= 1) { effB += c.cycles - 1; liste.push(c); } }
  liste.sort((x, y) => y.cycles - x.cycles);
  for (const c of liste) { let best = null;
    for (const s0 of [...c.nodes].filter(x => x < pa)) { const A = new Set([s0]), B = new Set(), reste = c.edges.slice(), steps = [];
      while (reste.length) { let fait = false;
        for (let j = 0; j < reste.length; j++) { const q = reste[j]; if (A.has(ra[q]) && B.has(rb[q])) { steps.push([2, q]); reste.splice(j, 1); j--; fait = true; } }
        if (fait || !reste.length) continue;
        let choix = -1, sc = -1; for (let j = 0; j < reste.length; j++) { const q = reste[j], ha = A.has(ra[q]), hb = B.has(rb[q]); if (ha === hb) continue;
          let n = 0; for (const q2 of reste) if (q2 !== q) { if (ha && rb[q2] === rb[q] && A.has(ra[q2])) n++; if (hb && ra[q2] === ra[q] && B.has(rb[q2])) n++; } if (n > sc) { sc = n; choix = j; } }
        const q = reste[choix]; if (A.has(ra[q])) { steps.push([0, q]); B.add(rb[q]); } else { steps.push([1, q]); A.add(ra[q]); } reste.splice(choix, 1); }
      const cle = steps.map((s, i) => s[0] === 2 ? i : -1).filter(i => i >= 0).map(i => String(i).padStart(2, '0')).join(','); if (!best || cle < best.cle) best = { cle, steps, s0 }; }
    bornes.push(K.length); departs.push(best.s0); for (const s of best.steps) { K.push(s[0]); Q.push(s[1]); } }
  bornes.push(K.length);
  return { pa, pb, ra, rb, effB, cycles: cyclesTot, nc: liste.length, K: Int8Array.from(K), Q: Int8Array.from(Q), bornes: Int32Array.from(bornes), departs: Int8Array.from(departs) }; }
const va = new Int8Array(26), vb = new Int8Array(26);
function coherent(S, F, Fi) { const K = S.K, Q = S.Q, ra = S.ra, rb = S.rb;
  for (let c = 0; c < S.nc; c++) { const from = S.bornes[c], to = S.bornes[c + 1], d = S.departs[c]; let vivant = false;
    for (let s = 0; s < 26 && !vivant; s++) { va[d] = s; let ok = true;
      for (let j = from; j < to; j++) { const q = Q[j], k = K[j];
        if (k === 0) vb[rb[q]] = F[q * 26 + va[ra[q]]]; else if (k === 1) va[ra[q]] = Fi[q * 26 + vb[rb[q]]]; else if (F[q * 26 + va[ra[q]]] !== vb[rb[q]]) { ok = false; break; } }
      if (ok) vivant = true; }
    if (!vivant) return false; }
  return true; }
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
const ORD = []; for (let p1 = 2; p1 <= 26; p1++) for (let p2 = p1; p2 <= 26; p2++) if (p1 * p2 / gcd(p1, p2) > 24) { ORD.push([p1, p2]); if (p1 !== p2) ORD.push([p2, p1]); }
// ---------------------------------------------------------------- tables F d'un systeme (texte, fenetre, variante)
// cid[q], wid[q] : identifiants (0-25, ordre A-Z) de la lettre chiffree et de la lettre de fenetre a la position connue q
function tables(v, cid, xs, F, Fi) { const ee = v & 3, forme = (v >> 2) % 3, pos = Math.floor(v / 12) % 3, t = Math.floor(v / 36);
  const A1 = (t >> 2) & 1, A2 = (t >> 1) & 1, A3 = t & 1, ea = (ee & 2) ? -1 : 1, eb = (ee & 1) ? -1 : 1, ew = forme === 2 ? -1 : 1, sw = forme === 1 ? -1 : 1;
  for (let q = 0; q < 24; q++) { const P = PLid[q], C = cid[q], o = q * 26;
    if (pos === 0) { const l1 = Lt[A1][m26(ew * R[A1][P] + sw * xs[A1][q])], base = m26(ea * R[A2][l1]), c = R[A3][C];
      for (let ka = 0; ka < 26; ka++) { const l2 = Lt[A2][(base + ka) % 26], kb = m26(c - eb * R[A3][l2]); F[o + ka] = kb; Fi[o + kb] = ka; } }
    else if (pos === 1) { const base = m26(ea * R[A1][P]), x = sw * xs[A2][q], c = R[A3][C];
      for (let ka = 0; ka < 26; ka++) { const l1 = Lt[A1][(base + ka) % 26], l2 = Lt[A2][m26(ew * R[A2][l1] + x)], kb = m26(c - eb * R[A3][l2]); F[o + ka] = kb; Fi[o + kb] = ka; } }
    else { const base = m26(ea * R[A1][P]), l2 = Lt[A3][m26(ew * (R[A3][C] - sw * xs[A3][q]))], r2 = R[A2][l2];
      for (let ka = 0; ka < 26; ka++) { const l1 = Lt[A1][(base + ka) % 26], kb = m26(r2 - eb * R[A2][l1]); F[o + ka] = kb; Fi[o + kb] = ka; } } } }
// ---------------------------------------------------------------- mode tab
if (MODE === 'tab') { const S = ORD.map(([a, b]) => structure(a, b)), g = S.filter(s => s.effB >= 6), parE = {}; for (const s of g) parE[s.effB] = (parE[s.effB] || 0) + 1;
  let out = 'verif_d7.js tab -- ' + new Date().toLocaleString('fr-FR') + '\nstructures ordonnees ' + S.length + ' (attendu 498) ; a effB >= 6 : ' + g.length + ' (attendu 70) ; par effB : ' + JSON.stringify(parE) + '\n';
  out += 'systemes par texte : 17430 x 216 x ' + g.length + ' = ' + 17430 * 216 * g.length + '\n' + g.map(s => s.pa + ',' + s.pb + ' effB ' + s.effB + ' cycles ' + s.cycles + ' composantes a cycles ' + s.nc).join('\n') + '\n';
  fs.writeFileSync('work/W27-V/d7d_structures_d' + DELTA + '.txt', out); process.stdout.write(out); process.exit(0); }
// ---------------------------------------------------------------- mode naif
if (MODE === 'naif') { const NI = parseInt(process.argv[3], 10) || 2000; let sd = 20261219; const rnd = n => { sd = (Math.imul(sd, 1103515245) + 12345) >>> 0; return Math.floor(sd / 4294967296 * n); };
  const petits = [[1, 1], [1, 2], [2, 1], [1, 3], [3, 1], [2, 2]].map(([a, b]) => structure(a, b)), F = new Int8Array(624), Fi = new Int8Array(624), cid = new Int8Array(24), wid = new Int8Array(24), xs = [new Int8Array(24), new Int8Array(24)]; let des = 0, coh = 0, plantes = 0;
  for (let it = 0; it < NI; it++) { const S = petits[rnd(petits.length)], v = 36 * (1 + rnd(6)) + rnd(36), plante = it % 2 === 0; for (let q = 0; q < 24; q++) { wid[q] = rnd(26); cid[q] = rnd(26); xs[0][q] = R[0][wid[q]]; xs[1][q] = R[1][wid[q]]; }
    if (plante) { plantes++; const ka = Array.from({ length: S.pa }, () => rnd(26)), kb = Array.from({ length: S.pb }, () => rnd(26));
      for (let q = 0; q < 24; q++) { for (let c = 0; c < 26; c++) { cid[q] = c; tables(v, cid, xs, F, Fi); if (F[q * 26 + ka[S.ra[q]]] === kb[S.rb[q]]) break; } } }
    tables(v, cid, xs, F, Fi); const r = coherent(S, F, Fi);
    let ok = false; const tot = Math.pow(26, S.pa + S.pb), ka = new Int32Array(S.pa), kb = new Int32Array(S.pb);
    for (let c = 0; c < tot && !ok; c++) { let x = c; for (let j = 0; j < S.pa; j++) { ka[j] = x % 26; x = (x - ka[j]) / 26; } for (let j = 0; j < S.pb; j++) { kb[j] = x % 26; x = (x - kb[j]) / 26; }
      let bon = true; for (let q = 0; q < 24; q++) if (F[q * 26 + ka[S.ra[q]]] !== kb[S.rb[q]]) { bon = false; break; } if (bon) ok = true; }
    if (ok) coh++; if (ok !== r) des++; }
  const msg = 'controle NAIF verif_d7.js : ' + NI + ' instances (' + plantes + ' plantees), periodes pa + pb <= 4, coherentes selon l essai de toutes les cles ' + coh + ', desaccords ' + des + ' ; ' + new Date().toLocaleString('fr-FR') + '\n';
  fs.writeFileSync('work/W27-V/d7d_naif.txt', msg); process.stdout.write(msg); process.exit(des ? 1 : 0); }
// ---------------------------------------------------------------- mode run
if (MODE !== 'run') { console.error('usage : node verif_d7.js tab | naif <n> | run <t0> <t1> <prefixe> [textes]'); process.exit(2); }
const T0 = parseInt(process.argv[3], 10), T1 = parseInt(process.argv[4], 10), PRE = process.argv[5], FT0 = (process.argv[6] && process.argv[6] !== '-') ? process.argv[6] : null, FT = FT0 || 'work/W13-K/textes_nul.txt', FAM = process.argv[7] || 'RK', t0 = Date.now();
const TX = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (!FT0 && (TX.length !== 21 || TX[0].t !== J0.K4)) throw new Error('textes');
const WID = []; { const vus = new Set();
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); const w = Int8Array.from(IDX, i => s.charCodeAt(i) - 65); if (FAM === 'RK') WID.push([Int8Array.from(w, x => R[0][x]), Int8Array.from(w, x => R[1][x])]); } } }
if (FAM === 'GR') { const vus = new Set(); for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
  for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.join(''); if (vus.has(s)) continue; vus.add(s); const d = Int8Array.from(IDX, i => k[i]); WID.push([d, d]); } }
const NW = WID.length, W0 = process.argv[8] ? parseInt(process.argv[8], 10) : 0, W1 = process.argv[9] ? Math.min(NW, parseInt(process.argv[9], 10)) : NW, ST = ORD.map(([a, b]) => structure(a, b)).filter(s => s.effB >= 6), F = new Int8Array(624), Fi = new Int8Array(624);
let comptes = 'texte\teffB\tsystemes_coherents\n', sys = 'texte\tfenetre\tv\tpa\tpb\teffB\n', log = 'verif_d7_d.js delta ' + DELTA + ' run textes ' + T0 + '-' + T1 + ' de ' + FT + ' ; flux ' + FAM + ' ' + NW + ' (plage ' + W0 + '-' + W1 + ') ; structures a effB >= 6 : ' + ST.length + ' ; systemes par texte ' + NW * 216 * ST.length + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
for (let t = T0; t <= T1 && t < TX.length; t++) { const cid = Int8Array.from(POS, i => TX[t].t.charCodeAt(i) - 65), parE = {}; let n = 0;
  for (let v = 36; v < 252; v++) for (let w = W0; w < W1; w++) { tables(v, cid, WID[w], F, Fi);
    for (const S of ST) if (coherent(S, F, Fi)) { n++; parE[S.effB] = (parE[S.effB] || 0) + 1; sys += [TX[t].id, w, v, S.pa, S.pb, S.effB].join('\t') + '\n'; } }
  for (const e of Object.keys(parE).sort((x, y) => x - y)) comptes += [TX[t].id, e, parE[e]].join('\t') + '\n'; if (!n) comptes += TX[t].id + '\t-\t0\n';
  log += TX[t].id + ' : ' + n + ' systemes coherents ' + JSON.stringify(parE) + ' (' + Math.round((Date.now() - t0) / 1000) + ' s)\n';
  fs.writeFileSync(PRE + '_comptes.tsv', comptes); fs.writeFileSync(PRE + '_systemes.tsv', sys); fs.writeFileSync(PRE + '_log.txt', log); }
log += 'duree ' + Math.round((Date.now() - t0) / 1000) + ' s\n'; fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log);
