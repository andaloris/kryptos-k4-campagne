// work/W28-V/verif_mv_j.js : FABRIQUE par work/W28-V/patch_verif_mv.js (vague 28) a partir de work/W21-V/verif_mv.js,
// avec en plus les JEUX A LETTRE RETIREE : W28_JEU = 0 (base) ou 1 a 24 (couple connu d'indice jeu-1 retire, 23 lettres).
// Texte d'origine : session principale, vague 21. Recomptage A PART de W21-B : masque monoalphabetique LIBRE
// + cle periodique LIBRE (p 1-7) + un flux enumere (Gromark : partie 1 et D1a ; fenetre de la sculpture : E50 lot 2 et D1b),
// avec ou sans lettre perdue / ajoutee dans la gravure (delta). Test exact ecrit ici, sans lire lib14.js ni lib21.js.
// Hypothese (definitions de work/W21-B/plan.md, reprises de E50 lot 2) : cellule = (flux, type, p, tableau A, signe s).
//   t_i = chiffre Gromark g[x] ou rang A(R_w[x]) ; x = i (bloc 1), i + delta (bloc 2, positions 63-73) ; rang de cle r = x mod p.
//   a : noeud = lettre claire,            w = A(C_i) - s*t_i      b : noeud = valeur A(C_i) - s*t_i, w = A(P_i)
//   c : noeud = lettre chiffree,          w = A(P_i) + s*t_i      d : noeud = valeur A(P_i) + s*t_i, w = A(C_i)
//   relation m[noeud] - k[r] = w (mod 26) pour les 24 lettres connues ; m doit etre INJECTIF (noeuds distincts, valeurs distinctes).
// Test exact : (1) union avec potentiels sur les 26 noeuds masque + p rangs : tout cycle doit boucler ; verifications =
//   aretes - noeuds touches + composantes ; (2) dans chaque composante les valeurs relatives des noeuds masque sont distinctes ;
//   (3) recherche exacte (retour arriere) de decalages des composantes qui rendent tous les noeuds masque disjoints (la
//   premiere composante est fixee : le decalage global est une symetrie). Plafond de 2e6 noeuds de recherche, depassements comptes.
// Usage   : node work/W21-V/verif_mv.js <GR|RK> <delta> <texte debut> <texte fin> <prefixe> [fichier de textes]
//           node work/W21-V/verif_mv.js NAIF <nombre d'instances>      (controle du test contre l'essai de toutes les cles)
//           Avec un fichier de textes (temoins), toutes les cellules coherentes de chaque texte sont listees.
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt (defaut), work/W6-R/textes.txt (RK).
// Sorties : <prefixe>_textes.tsv (texte, cellules coherentes, v0..v12, v13+), <prefixe>_types.tsv (type, p, texte, coherentes),
//           <prefixe>_cells.tsv (cellules coherentes de K4 ou des temoins : texte, flux, type, p, tableau, signe, verifications),
//           <prefixe>_log.txt.
'use strict';
const fs = require('fs');
const m26 = x => ((x % 26) + 26) % 26;
// ----------------------------------------------------------------------------------------------------------- test exact
const par = new Int32Array(64), pot = new Int32Array(64), vu = new Int32Array(26), rootMask = new Int32Array(64), comp = new Int32Array(32);
let epoque = 0, nonResolus = 0, budget = 0;
const rot = (mk, t) => t === 0 ? mk : (((mk << t) | (mk >>> (26 - t))) & 0x3FFFFFF);
function place(j, nc, used) { if (j === nc) return true; if (--budget < 0) return false; const mk = comp[j];
  for (let t = 0; t < 26; t++) { const r = rot(mk, t); if ((r & used) === 0 && place(j + 1, nc, used | r)) return true; } return false; }
// renvoie le nombre de verifications (>= 0) si la cellule est coherente, -1 sinon
function teste(n, noeud, rang, poids, p) {
  const tot = 26 + p; for (let x = 0; x < tot; x++) { par[x] = x; pot[x] = 0; }
  let cycles = 0;
  for (let k = 0; k < n; k++) { let ra = noeud[k], pa = 0; while (par[ra] !== ra) { pa += pot[ra]; ra = par[ra]; }
    let rb = 26 + rang[k], pb = 0; while (par[rb] !== rb) { pb += pot[rb]; rb = par[rb]; }
    if (ra === rb) { if ((pa - pb - poids[k]) % 26 !== 0) return -1; cycles++; } else { par[rb] = ra; pot[rb] = m26(pa - poids[k] - pb); } }
  // injectivite : valeurs relatives distinctes dans chaque composante
  epoque++; if (epoque > 2000000000) { epoque = 1; vu.fill(0); }
  for (let x = 0; x < tot; x++) rootMask[x] = 0;
  for (let k = 0; k < n; k++) { const a = noeud[k]; if (vu[a] === epoque) continue; vu[a] = epoque; let r = a, pv = 0; while (par[r] !== r) { pv += pot[r]; r = par[r]; }
    const bit = 1 << (pv % 26); if (rootMask[r] & bit) return -1; rootMask[r] |= bit; }
  let nc = 0; for (let x = 0; x < tot; x++) if (rootMask[x]) comp[nc++] = rootMask[x];
  if (nc > 1) { // plus grandes composantes d'abord
    for (let i = 1; i < nc; i++) { const c = comp[i]; let pc = 0, y = c; while (y) { y &= y - 1; pc++; } let j = i - 1;
      while (j >= 0) { let q = 0, z = comp[j]; while (z) { z &= z - 1; q++; } if (q >= pc) break; comp[j + 1] = comp[j]; j--; } comp[j + 1] = c; }
    budget = 2000000; if (!place(1, nc, comp[0])) { if (budget < 0) { nonResolus++; return cycles; } return -1; } }
  return cycles;
}
// ----------------------------------------------------------------------------------------- controle contre l'essai naif
if (process.argv[2] === 'NAIF') {
  const NI = parseInt(process.argv[3], 10) || 20000; let s = 12345; const rnd = n => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return Math.floor(s / 4294967296 * n); };
  const noeud = new Int32Array(24), rang = new Int32Array(24), poids = new Int32Array(24); let coh = 0, des = 0; const parP = {};
  for (let it = 0; it < NI; it++) { const p = it % 10 === 0 ? 4 : 1 + rnd(3), n = 5 + rnd(12), nn = 3 + rnd(18), vrai = rnd(2) === 0;
    const perm = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = rnd(i + 1); [perm[i], perm[j]] = [perm[j], perm[i]]; }
    const key = Array.from({ length: p }, () => rnd(26)), lab = Array.from({ length: nn }, () => rnd(26));
    for (let k = 0; k < n; k++) { noeud[k] = lab[rnd(nn)]; rang[k] = rnd(p); poids[k] = vrai ? m26(perm[noeud[k]] - key[rang[k]]) : rnd(26); }
    if (vrai && rnd(3) === 0) poids[rnd(n)] = rnd(26); // une perturbation
    const r = teste(n, noeud, rang, poids, p) >= 0;
    // naif : toutes les cles
    let ok = false; const kk = new Int32Array(p), val = new Int32Array(26); const lim = Math.pow(26, p);
    for (let c = 0; c < lim && !ok; c++) { let x = c; for (let j = 0; j < p; j++) { kk[j] = x % 26; x = (x - kk[j]) / 26; } val.fill(-1); let used = 0, bon = true;
      for (let k = 0; k < n; k++) { const v = (poids[k] + kk[rang[k]]) % 26, a = noeud[k]; if (val[a] === -1) { if (used & (1 << v)) { bon = false; break; } val[a] = v; used |= 1 << v; } else if (val[a] !== v) { bon = false; break; } }
      if (bon) ok = true; }
    if (ok) coh++; if (ok !== r) des++; parP[p] = (parP[p] || 0) + 1; }
  const msg = 'controle NAIF : ' + NI + ' instances (par periode ' + JSON.stringify(parP) + '), coherentes ' + coh + ', desaccords ' + des + ', non resolus ' + nonResolus + ' ; ' + new Date().toLocaleString('fr-FR') + '\n';
  fs.writeFileSync('work/W28-V/mv_naif.txt', msg); process.stdout.write(msg); process.exit(des ? 1 : 0);
}
// ------------------------------------------------------------------------------------------------------------- passes
const [FAM, DS, T0s, T1s, PRE, FT0] = process.argv.slice(2);
const DELTA = parseInt(DS, 10), T0 = parseInt(T0s, 10), T1 = parseInt(T1s, 10);
if (!['GR', 'RK'].includes(FAM) || ![0, 1, -1].includes(DELTA) || !PRE) { console.error('usage : W28_JEU=<0-24> node work/W28-V/verif_mv_j.js <GR|RK> <delta> <t0> <t1> <prefixe> [textes]'); process.exit(2); }
const FT = FT0 || 'work/W13-K/textes_nul.txt', TEM = !!FT0, t0 = Date.now(), N = 97;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const JEU = parseInt(process.env.W28_JEU || '0', 10); if (!(JEU >= 0 && JEU <= 24) || J.sets[JEU].id !== JEU || J.sets[JEU].delta !== 0) throw new Error('jeu');
const RET = J.sets[JEU].remove; if ((JEU === 0) !== (RET === -1)) throw new Error('jeu ' + JEU);
const KNOWN = new Array(N).fill(null); J.pairs.forEach((p, q) => { if (q !== RET) KNOWN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
const IDX = POS.map(i => i >= 63 ? i + DELTA : i);
const TX = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
const NK = POS.length; if (NK !== (JEU ? 23 : 24) || (!TEM && (TX.length !== 21 || TX[0].t !== J.K4))) throw new Error('donnees');
// catalogue des flux : FL[A][w] = 24 valeurs aux indices IDX ; ID[w]
const FL = [[], []], ID = [];
if (FAM === 'GR') { const vus = new Set();
  for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N + 2); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
    for (let n = L; n < N + 2; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.subarray(0, N).join(''); if (vus.has(s)) continue; vus.add(s);
    const v = Int8Array.from(IDX, i => k[i]); FL[0].push(v); FL[1].push(v); ID.push(L + ':' + String(a).padStart(L, '0') + ':R' + regle); } }
else { const vues = new Set();
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (vues.has(sub)) continue; vues.add(sub); for (let a = 0; a < 2; a++) FL[a].push(Int8Array.from(IDX, i => AL[a].indexOf(sub[i]))); ID.push(f[0] + '@' + o); } } }
const NF = ID.length, RG = []; for (let p = 0; p <= 7; p++) RG.push(Int32Array.from(IDX, x => p ? x % p : 0));
const aP = AL.map(a => Int32Array.from(POS, i => a.indexOf(KNOWN[i])));
const noeud = new Int32Array(24), poids = new Int32Array(24), TYPES = 'abcd';
let textesTsv = 'texte\tcellules_coherentes\t' + Array.from({ length: 13 }, (_, v) => 'v' + v).join('\t') + '\tv13+\n', typesTsv = 'type\tp\ttexte\tcoherentes\n', cellsTsv = 'texte\tflux\ttype\tp\ttableau\tsigne\tverifs\n';
let log = 'verif_mv_j.js ' + FAM + ' jeu=' + JEU + ' (' + NK + ' lettres) delta=' + DELTA + ' textes ' + T0 + '-' + T1 + ' de ' + FT + ' ; flux ' + NF + ' ; cellules par texte ' + NF * 112 + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
for (let t = T0; t <= T1 && t < TX.length; t++) { const tx = TX[t].t, aC = AL.map(a => Int32Array.from(POS, i => a.indexOf(tx[i]))), hist = new Array(14).fill(0), parType = new Int32Array(28); let tot = 0; const liste = TEM || (t === 0);
  for (let A = 0; A < 2; A++) for (let si = 0; si < 2; si++) { const s = si === 0 ? 1 : -1, c = aC[A], pp = aP[A], F = FL[A];
    for (let w = 0; w < NF; w++) { const tv = F[w];
      for (let kind = 0; kind < 4; kind++) {
        if (kind === 0) for (let k = 0; k < NK; k++) { noeud[k] = pp[k]; poids[k] = c[k] - s * tv[k]; }
        else if (kind === 1) for (let k = 0; k < NK; k++) { noeud[k] = m26(c[k] - s * tv[k]); poids[k] = pp[k]; }
        else if (kind === 2) for (let k = 0; k < NK; k++) { noeud[k] = c[k]; poids[k] = pp[k] + s * tv[k]; }
        else for (let k = 0; k < NK; k++) { noeud[k] = m26(pp[k] + s * tv[k]); poids[k] = c[k]; }
        for (let p = 1; p <= 7; p++) { const v = teste(NK, noeud, RG[p], poids, p); if (v < 0) continue; tot++; hist[Math.min(v, 13)]++; parType[kind * 7 + p - 1]++;
          if (liste) cellsTsv += [TX[t].id, 'W' + w + '=' + ID[w], TYPES[kind], p, A, si, v].join('\t') + '\n'; } } } }
  textesTsv += TX[t].id + '\t' + tot + '\t' + hist.join('\t') + '\n';
  for (let kind = 0; kind < 4; kind++) for (let p = 1; p <= 7; p++) typesTsv += [TYPES[kind], p, TX[t].id, parType[kind * 7 + p - 1]].join('\t') + '\n';
  log += TX[t].id + ' : ' + tot + ' cellules coherentes ; ' + hist.map((x, v) => x ? 'v' + v + ':' + x : '').filter(x => x).join(' ') + ' (' + Math.round((Date.now() - t0) / 1000) + ' s)\n'; }
log += 'non resolus (plafond de recherche atteint, comptes coherents) : ' + nonResolus + ' ; duree ' + Math.round((Date.now() - t0) / 1000) + ' s\n';
fs.writeFileSync(PRE + '_textes.tsv', textesTsv); fs.writeFileSync(PRE + '_types.tsv', typesTsv); fs.writeFileSync(PRE + '_cells.tsv', cellsTsv); fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log);
