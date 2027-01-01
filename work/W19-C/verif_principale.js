// W19-C : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent).
// Hypothese rejouee : une cle periodique LIBRE (periode 1 a 16) ENTRE deux transpositions : Q[T1[i]] = P[i], cle sur Q
//   indexee par la position intermediaire, C[T2[j]] = S(Q[j]). Pour chaque lettre connue i, e_i = A(C[T2[T1[i]]]) - A(P[i])
//   (signe 0) ou + A(P[i]) (signe 1) doit etre constant sur chaque rang T1[i] mod p ; flux f = 2 x tableau + signe
//   (tableau 0 = std, 1 = KRYPTOS) ; v = 24 - nombre de rangs touches.
// Usage (dans work/W19-C) :
//   node verif_principale.js temoins                      -> ecrit MES temoins (chiffreur ci-dessous, fonction chiffre) :
//        verif_principale_temoins_<lot>.txt (id TAB texte) et verif_principale_temoins_secrets.json. Aucun calcul sur K4.
//   node verif_principale.js > verif_principale.txt       -> tout le recomptage (3 fils, une dizaine de minutes, pas de carte)
//   node verif_principale.js exe > verif_principale_exe.txt -> relit verifp_<lot>_hits.tsv (programme du sous-agent lance
//        sur MES temoins : ./w19c.exe run verifp_<lot> verif_principale_temoins_<lot>.txt <lot>) et dit s'il les retrouve.
// Ce que fait le recomptage :
//   1. reconstruit ici les familles (routes, rail, rotations, mots-cles en colonnes) et compare les effectifs ;
//      controle ma construction des colonnes a mot-cle contre work/W15-R/w5c.txt (mots de 8 lettres au plus) ;
//   2. recompte le tableau SANS texte (systemes par lot, periode et v) et le compare a struct_K*_struct.tsv ;
//   3. rejoue le lot K1 entier sur le jeu « de test » du sous-agent (jeux_test.json, textes X1-X4 de testfast.txt, ou
//      beaucoup de systemes sont coherents) et compare ligne a ligne a vf_K1_cnt.tsv : comparaison sur des comptes NON nuls ;
//   4. regression : identite x colonnes de w5c.txt et l'inverse, K4 + 20 melanges (attendu : rien, E6/E48) ;
//   5. les cinq lots ENTIERS (7,6e8 couples) pour K4, les 20 melanges et mes 4 temoins par lot : compte des systemes
//      coherents par texte, et mes temoins doivent etre retrouves (meme couple, meme periode, meme flux).
// Test : pour chaque periode, les lettres connues sont chainees par rang (chaque lettre comparee a la precedente du
//   meme rang) ; une table OK[paire de lettres connues][lettre chiffree i][lettre chiffree j] donne les flux encore
//   possibles ; on s'arrete des qu'il n'en reste aucun.
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path');
const DIR = __dirname, W = path.join(DIR, '..'), N = 97, STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', TABS = [STD, 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const LOTS = ['K1', 'K2', 'K3', 'K4a', 'K4b'];
const cle = T => String.fromCharCode.apply(null, T);

// ---------- familles de permutations (T[i] = position d'arrivee de la lettre i) ----------
function familles(avecW5c) {
  const lire = (f, pref) => { const perms = [], noms = [], vus = new Set(); for (const l of fs.readFileSync(path.join(W, 'W15-R', f), 'utf8').split(/\r?\n/)) { if (!l) continue; const c = l.split('\t'); if (pref && !c[0].startsWith(pref)) continue; const T = Uint8Array.from(c[2].trim().split(/\s+/), Number); if (T.length !== N) throw new Error('longueur ' + f); const k = cle(T); if (vus.has(k)) continue; vus.add(k); perms.push(T); noms.push(c[0]); } return { perms, noms }; };
  const union = (...fs2) => { const perms = [], noms = [], vus = new Set(); for (const F of fs2) F.perms.forEach((T, i) => { const k = cle(T); if (vus.has(k)) return; vus.add(k); perms.push(T); noms.push(F.noms[i]); }); return { perms, noms }; };
  const F = { ROUTE: lire('route.txt'), RAIL: lire('rail.txt'), ROT: lire('rot.txt'), ROT1: lire('rot.txt', 'rot1_'), ROT2: lire('rot.txt', 'rot2_') };
  F.RALL = union(F.ROUTE, F.RAIL, F.ROT);
  { const k1 = new Set(F.ROT1.perms.map(cle)), perms = [], noms = []; F.RALL.perms.forEach((T, i) => { if (!k1.has(cle(T))) { perms.push(T); noms.push(F.RALL.noms[i]); } }); F.RALLM = { perms, noms }; }
  // colonnes a mot-cle : grille par rangees de largeur w, colonnes lues dans l'ordre alphabetique des lettres du mot
  // (ex aequo de gauche a droite), de haut en bas (sens 0) ou de bas en haut (sens 1) ; direct puis inverse
  const mots = fs.readFileSync(path.join(W, 'W4-K', 'mots.txt'), 'utf8').split(/\r?\n/).map(s => s.trim().toUpperCase()).filter(s => /^[A-Z]+$/.test(s));
  const MC = { perms: [], noms: [], grand: [] }, vus = new Set(); F.nmots = mots.length; F.nMCengendrees = 0; F.petitsEngendres = [];
  for (const mot of mots) { const w = mot.length, ord = Array.from({ length: w }, (_, i) => i).sort((x, y) => mot.charCodeAt(x) - mot.charCodeAt(y) || x - y), lg = c => Math.floor(N / w) + (c < N % w ? 1 : 0), debut = new Array(w); let s = 0; for (const c of ord) { debut[c] = s; s += lg(c); }
    for (const sens of [0, 1]) { const T = new Uint8Array(N), I = new Uint8Array(N); for (let i = 0; i < N; i++) { const c = i % w, r = Math.floor(i / w); T[i] = debut[c] + (sens === 0 ? r : lg(c) - 1 - r); } for (let i = 0; i < N; i++) I[T[i]] = i;
      for (const [P, mode] of [[T, 'direct'], [I, 'inverse']]) { F.nMCengendrees++; if (w <= 8) F.petitsEngendres.push(P); const k = cle(P); if (vus.has(k)) continue; vus.add(k); MC.perms.push(P); MC.noms.push('mc:' + mot + '_sens=' + sens + '_' + mode); MC.grand.push(w >= 9); } } }
  F.MC = MC; const part = g => { const perms = [], noms = []; MC.perms.forEach((T, i) => { if (MC.grand[i] === g) { perms.push(T); noms.push(MC.noms[i]); } }); return { perms, noms }; }; F.MCB = part(true); F.MCS = part(false);
  if (avecW5c) { F.W5C = lire('w5c.txt'); F.ID = { perms: [Uint8Array.from({ length: N }, (_, i) => i)], noms: ['identite'] }; }
  return F;
}
function jobs(lot, F) { switch (lot) {
  case 'K1': return [['mc grande x mc', F.MCB, F.MC], ['mc petite x mc grande', F.MCS, F.MCB]];
  case 'K2': return [['mc x rall', F.MC, F.RALL], ['rall x mc', F.RALL, F.MC]];
  case 'K3': return [['rail x rail', F.RAIL, F.RAIL], ['rail x route', F.RAIL, F.ROUTE], ['route x rail', F.ROUTE, F.RAIL], ['route x route', F.ROUTE, F.ROUTE]];
  case 'K4a': return [['rot1 x rall', F.ROT1, F.RALL], ['(rall moins rot1) x rot1', F.RALLM, F.ROT1]];
  case 'K4b': return [['rail x rot2', F.RAIL, F.ROT2], ['rot2 x rail', F.ROT2, F.RAIL]];
  case 'REG': return [['identite x w5c', F.ID, F.W5C], ['w5c x identite', F.W5C, F.ID]];
  default: throw new Error('lot ' + lot); } }
function jeu(nom) { const J = JSON.parse(fs.readFileSync(nom === 'test' ? path.join(DIR, 'jeux_test.json') : path.join(W, 'W6-F', 'jeux.json'), 'utf8')); if (J.pairs.length !== 24) throw new Error('jeu'); return { POS: J.pairs.map(x => x.pos), PL: J.pairs.map(x => x.p.charCodeAt(0) - 65), K4: J.K4 }; }
function tableOK(PL) { const OK = new Uint8Array(576 * 676), R = TABS.map(T => Int8Array.from(STD, ch => T.indexOf(ch)));
  for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) for (let ci = 0; ci < 26; ci++) for (let cj = 0; cj < 26; cj++) { let m = 0; for (let tab = 0; tab < 2; tab++) { const a = R[tab], d = ((a[ci] - a[cj]) % 26 + 26) % 26, dp = ((a[PL[i]] - a[PL[j]]) % 26 + 26) % 26; if (d === dp) m |= 1 << (2 * tab); if ((d + dp) % 26 === 0) m |= 1 << (2 * tab + 1); } OK[(i * 24 + j) * 676 + ci * 26 + cj] = m; } return OK; }
// v de chaque periode pour une premiere transposition
function vDe(T1, POS, p) { const s = new Set(); for (const x of POS) s.add(T1[x] % p); return 24 - s.size; }

// ---------- fil de calcul ----------
if (!isMainThread && require.main === module) {
  const { lot, part, textes, nomJeu } = workerData, F = familles(lot === 'REG'), J = jeu(nomJeu), OK = tableOK(J.PL), POS = J.POS;
  const TX = textes.map(s => Uint8Array.from(s, ch => ch.charCodeAt(0) - 65)), nt = TX.length, hits = []; let paires = 0;
  const a = new Uint8Array(24), q = new Uint8Array(24), deb = new Int32Array(18), kb = new Int32Array(400), ci = new Uint8Array(400), cj = new Uint8Array(400), last = new Int8Array(16);
  jobs(lot, F).forEach(([nom, A, B], jb) => { const PA = A.perms, PB = B.perms, nb = PB.length;
    for (let ai = part; ai < PA.length; ai += 3) { const T1 = PA[ai]; for (let i = 0; i < 24; i++) a[i] = T1[POS[i]];
      let off = 0; for (let p = 1; p <= 16; p++) { deb[p] = off; last.fill(-1); for (let i = 0; i < 24; i++) { const r = a[i] % p; if (last[r] >= 0) { ci[off] = i; cj[off] = last[r]; kb[off] = (i * 24 + last[r]) * 676; off++; } last[r] = i; } } deb[17] = off;
      for (let bi = 0; bi < nb; bi++) { const T2 = PB[bi]; for (let i = 0; i < 24; i++) q[i] = T2[a[i]];
        for (let t = 0; t < nt; t++) { const X = TX[t];
          for (let p = 1; p <= 16; p++) { let s = deb[p], m = OK[kb[s] + X[q[ci[s]]] * 26 + X[q[cj[s]]]]; if (m === 0) continue; const e = deb[p + 1];
            for (s++; s < e; s++) { m &= OK[kb[s] + X[q[ci[s]]] * 26 + X[q[cj[s]]]]; if (m === 0) break; }
            if (m !== 0) hits.push([t, jb, ai, bi, p, m, e - deb[p]]); } } }
      paires += nb; } });
  parentPort.postMessage({ hits, paires });
} else if (require.main === module) {
  const mode = process.argv[2] || 'tout', out = s => console.log(s), t0 = Date.now(), sec = () => Math.round((Date.now() - t0) / 1000) + ' s';
  const lance = (lot, textes, nomJeu) => Promise.all([0, 1, 2].map(part => new Promise((ok, ko) => { const w = new Worker(__filename, { workerData: { lot, part, textes, nomJeu } }); w.on('message', ok); w.on('error', ko); }))).then(R => ({ hits: [].concat(...R.map(r => r.hits)), paires: R.reduce((s, r) => s + r.paires, 0) }));
  const fT = lot => path.join(DIR, 'verif_principale_temoins_' + lot + '.txt'), fS = path.join(DIR, 'verif_principale_temoins_secrets.json');
  // chiffreur de mes temoins (ecrit a part du test : construit le chiffre lettre a lettre a partir de la cle)
  function chiffre(P, T1, T2, tab, signe, p, key) { const A = TABS[tab], Q = new Array(N), C = new Array(N); for (let i = 0; i < N; i++) Q[T1[i]] = P[i];
    for (let j = 0; j < N; j++) { const x = A.indexOf(Q[j]), k = key[j % p]; C[T2[j]] = A[signe === 0 ? (x + k) % 26 : ((k - x) % 26 + 26) % 26]; } return C.join(''); }

  if (mode === 'temoins') { const F = familles(false), J = jeu('base'); let seed = 20261218; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 9) % n; }; const secrets = [];
    LOTS.forEach((lot, li) => { const js = jobs(lot, F), lignes = []; for (let n = 0; n < 4; n++) { const jb = n % js.length, [nom, A, B] = js[jb], ai = rnd(A.perms.length), bi = rnd(B.perms.length), flux = (n + li) % 4, p = [16, 5, 11, 8][n], key = Array.from({ length: p }, () => rnd(26));
        const P = Array.from({ length: N }, () => STD[rnd(26)]); J.POS.forEach((x, i) => { P[x] = STD[J.PL[i]]; }); const plain = P.join(''), C = chiffre(plain, A.perms[ai], B.perms[bi], flux >> 1, flux & 1, p, key), id = 'VP_' + lot + '_' + (n + 1);
        lignes.push(id + '\t' + C); secrets.push({ id, lot, job: jb, nomJob: nom, ai, bi, T1: A.noms[ai], T2: B.noms[bi], flux, p, key, plain }); } fs.writeFileSync(fT(lot), lignes.join('\n') + '\n'); });
    fs.writeFileSync(fS, JSON.stringify(secrets, null, 1)); out('Temoins ecrits : ' + secrets.length + ' (4 par lot), periodes 16, 5, 11, 8 ; fichiers verif_principale_temoins_<lot>.txt et _secrets.json'); return; }

  if (mode === 'exe') { const secrets = JSON.parse(fs.readFileSync(fS, 'utf8')); let ok = 0; out('Programme du sous-agent (w19c.exe) lance sur MES temoins, lots entiers -- ' + new Date().toLocaleString('fr-FR'));
    out('(une meme permutation porte parfois deux noms, un par fichier : la comparaison se fait sur la PERMUTATION que le nom designe, pas sur le nom)');
    // nom -> permutation, tous fichiers confondus (les noms du sous-agent sont ceux de la premiere lecture)
    const F = familles(false), parNom = new Map(); for (const f of ['route.txt', 'rail.txt', 'rot.txt']) for (const l of fs.readFileSync(path.join(W, 'W15-R', f), 'utf8').split(/\r?\n/)) { if (!l) continue; const c = l.split('\t'); parNom.set(c[0], cle(Uint8Array.from(c[2].trim().split(/\s+/), Number))); } F.MC.noms.forEach((n, i) => parNom.set(n, cle(F.MC.perms[i])));
    for (const s of secrets) { const f = path.join(DIR, 'verifp_' + s.lot + '_hits.tsv'); if (!fs.existsSync(f)) { out(s.id + ' : fichier absent'); continue; } const L = fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(x => x.startsWith(s.id + '\t')).map(x => x.split('\t'));
      const k1 = parNom.get(s.T1), k2 = parNom.get(s.T2), exact = L.filter(c => parNom.get(c[2]) === k1 && parNom.get(c[3]) === k2 && +c[4] === s.flux && +c[5] === s.p), memeNom = exact.filter(c => c[2] === s.T1 && c[3] === s.T2);
      if (exact.length) ok++; out(s.id + ' (' + s.nomJob + ', p=' + s.p + ', flux ' + s.flux + ') : ' + (exact.length ? 'RETROUVE (memes permutations T1 et T2' + (memeNom.length ? ', memes noms' : ', sous un autre nom : ' + exact[0][2] + ' / ' + exact[0][3]) + ')' : 'NON RETROUVE') + ' ; lignes pour ce texte : ' + L.length + (exact.length ? ' ; lecture exacte sur les lettres fixees : ' + ([...exact[0][9]].every((ch, i) => ch === '.' || ch === s.plain[i]) ? 'oui' : 'NON') : '')); }
    out(''); out('Bilan : ' + ok + ' temoins retrouves sur ' + secrets.length + ' par le programme du sous-agent.'); return; }

  (async () => { out('Recomptage W19-C par la session principale -- ' + new Date().toLocaleString('fr-FR')); out('');
    const F = familles(true), Jb = jeu('base');
    // 1. effectifs
    out('1. Familles reconstruites ici : routes ' + F.ROUTE.perms.length + ', rail ' + F.RAIL.perms.length + ', rotations ' + F.ROT.perms.length + ' (simples ' + F.ROT1.perms.length + ', doubles ' + F.ROT2.perms.length + '), reunion ' + F.RALL.perms.length + ', reunion moins rotations simples ' + F.RALLM.perms.length);
    out('   mots ' + F.nmots + ' ; colonnes a mot-cle : ' + F.nMCengendrees + ' engendrees, ' + F.MC.perms.length + ' distinctes (grandes ' + F.MCB.perms.length + ', petites ' + F.MCS.perms.length + ') ; colonnes de w5c distinctes ' + F.W5C.perms.length);
    out('   (sous-agent : 14 760 / 4 506 / 34 002 / 280 / 33 722 / 52 988 ; 132 mots, 528 engendrees, 468 distinctes, 88 grandes, 380 petites ; w5c 194 100)');
    { const set = new Set(F.W5C.perms.map(cle)); let dans = 0; for (const P of F.petitsEngendres) if (set.has(cle(P))) dans++; out('   mes colonnes a mot-cle de 8 lettres au plus presentes telles quelles dans w5c.txt : ' + dans + ' sur ' + F.petitsEngendres.length); }
    // 2. tableau sans texte
    out(''); out('2. Tableau sans texte (systemes = couples x 4 flux, par periode et par v), compare a struct_<lot>_struct.tsv :');
    for (const lot of LOTS) { const moi = new Map(); let couples = 0; for (const [, A, B] of jobs(lot, F)) { couples += A.perms.length * B.perms.length; for (const T1 of A.perms) for (let p = 1; p <= 16; p++) { const k = p + '\t' + vDe(T1, Jb.POS, p); moi.set(k, (moi.get(k) || 0) + 4 * B.perms.length); } }
      const lui = new Map(); for (const l of fs.readFileSync(path.join(DIR, 'struct_' + lot + '_struct.tsv'), 'utf8').split(/\r?\n/).slice(1)) { if (!l.trim()) continue; const c = l.split('\t'), k = c[2] + '\t' + c[3]; lui.set(k, (lui.get(k) || 0) + Number(c[4])); }
      let same = 0, diff = 0; for (const k of new Set([...moi.keys(), ...lui.keys()])) { if (moi.get(k) === lui.get(k)) same++; else diff++; } let tot = 0; for (const v of moi.values()) tot += v;
      out('   ' + lot + ' : ' + couples + ' couples, ' + tot + ' systemes ; lignes (periode, v) identiques ' + same + ', ecarts ' + diff); }
    // 3. jeu de test du sous-agent, lot K1 entier
    { const X = fs.readFileSync(path.join(DIR, 'testfast.txt'), 'utf8').split(/\r?\n/).filter(l => l.includes('\t')).map(l => l.split('\t')), r = await lance('K1', X.map(x => x[1].trim()), 'test'), moi = new Map(); let tot = 0;
      for (const [t, , , , p, m, v] of r.hits) for (let f = 0; f < 4; f++) if (m >> f & 1) { const k = [X[t][0], f, p, v].join('\t'); moi.set(k, (moi.get(k) || 0) + 1); tot++; }
      const lui = new Map(); for (const l of fs.readFileSync(path.join(DIR, 'vf_K1_cnt.tsv'), 'utf8').split(/\r?\n/).slice(1)) { if (!l.trim()) continue; const c = l.split('\t'); lui.set([c[0], c[2], c[3], c[4]].join('\t'), Number(c[5])); }
      let same = 0, diff = 0; for (const k of new Set([...moi.keys(), ...lui.keys()])) { if (moi.get(k) === lui.get(k)) same++; else diff++; }
      out(''); out('3. Jeu de test du sous-agent (lettres A/B, textes X1-X4), lot K1 entier (' + r.paires + ' couples) : ' + tot + ' systemes coherents ici ; lignes (texte, flux, periode, v) identiques a vf_K1_cnt.tsv : ' + same + ', ecarts ' + diff + ' ; ' + sec()); }
    // 4 et 5. textes reels
    const TX = fs.readFileSync(path.join(W, 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')); if (TX.length !== 21 || TX[0][1].trim() !== Jb.K4) throw new Error('textes');
    { const r = await lance('REG', TX.map(x => x[1].trim()), 'base'), par = new Array(21).fill(0); for (const h of r.hits) par[h[0]]++; out(''); out('4. Regression, identite x w5c et w5c x identite (' + r.paires + ' couples) : systemes coherents par texte (K4 puis M01-M20) : ' + par.join(' ') + ' ; ' + sec()); }
    out(''); out('5. Les cinq lots entiers, K4 + 20 melanges + mes 4 temoins du lot :');
    const secrets = JSON.parse(fs.readFileSync(fS, 'utf8')); let retrouves = 0, totK4 = 0, totM = 0, totPaires = 0;
    for (const lot of LOTS) { const TM = fs.readFileSync(fT(lot), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')), tous = TX.concat(TM), r = await lance(lot, tous.map(x => x[1].trim()), 'base'), par = new Array(tous.length).fill(0); for (const h of r.hits) par[h[0]]++;
      totPaires += r.paires; totK4 += par[0]; for (let t = 1; t < 21; t++) totM += par[t];
      out('   ' + lot + ' : ' + r.paires + ' couples ; couples-periodes coherents par texte, K4 puis M01-M20 : ' + par.slice(0, 21).join(' ') + ' ; ' + sec());
      TM.forEach((x, k) => { const s = secrets.find(z => z.id === x[0]), mien = r.hits.filter(h => h[0] === 21 + k), bon = mien.some(h => h[1] === s.job && h[2] === s.ai && h[3] === s.bi && h[4] === s.p && (h[5] >> s.flux & 1)); if (bon) retrouves++;
        out('      temoin ' + s.id + ' (' + s.nomJob + ', p=' + s.p + ', flux ' + s.flux + ') : ' + (bon ? 'retrouve' : 'NON RETROUVE') + ' ; couples-periodes coherents pour ce texte : ' + mien.length); });
      for (const h of r.hits) if (h[0] < 21) { const [nom, A, B] = jobs(lot, F)[h[1]]; out('      SYSTEME COHERENT ' + TX[h[0]][0] + ' : ' + nom + ' ; ' + A.noms[h[2]] + ' ; ' + B.noms[h[3]] + ' ; p=' + h[4] + ' ; flux (masque) ' + h[5] + ' ; v=' + h[6]); } }
    out(''); out('Bilan : ' + totPaires + ' couples ; K4 : ' + totK4 + ' systeme(s) coherent(s) ; 20 melanges : ' + totM + ' au total ; mes temoins retrouves : ' + retrouves + ' sur ' + secrets.length + ' ; duree ' + sec());
  })().catch(e => { console.error(e); process.exit(1); });
}

// 18/12 : gardes require.main et exports ajoutes pour work/W20-*/verif_principale.js ; lancement direct inchange.
module.exports = { familles, cle, TABS };
