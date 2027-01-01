// verif_p2.js : session principale, vague 27 (19/12). Recomptage A PART de la partie 2 de W27-B : trois etages alignes
// a TABLEAUX DIFFERENTS (classe D7), UNE cle periodique libre (periode 1 a 20) + DEUX flux enumeres, jeu de base.
// Ecrit d'apres les definitions de work/W27-B/plan.md (partie 2), sans reprendre le code du sous-agent.
// Hypothese : etages s = 0, 1, 2 (0 applique au clair, sortie de 2 = chiffre) ; tableau de l'etage s : std (S) ou
//   KRYPTOS (K), triple t de 1 a 6 (pas tous egaux), T_s = bit (t >> (2-s)) & 1. Un etage : sortie = lettre de rang
//   (e*A(entree) + add) mod 26 dans SON tableau ; la LETTRE passe a l'etage suivant.
//   Etage a cle (place kp = 0, 1, 2) : e = ek (+1 ou -1), add = k[i mod p]. Les deux autres etages portent les flux
//   A (le plus bas) puis B (le plus haut) : formes V (e, sw) = (+1,+1), W (+1,-1), B (-1,+1), add = sw * x_i.
//   x_i : AC(L) rang dans le tableau de l'etage de la lettre chiffree C[i-L] (i >= L) ; AP(L) rang de la lettre claire
//   connue p[i-L] (i et i-L connues) ; RK(w) rang de la lettre i de la fenetre w ; GR(n) chiffre du flux Gromark n.
//   Lots : B1 {AC,AC} ; B3 {AC,AP} et {AP,AC} ; B4 {AP,AP} ; B5 {AP,RK} et {RK,AP} ; G1 {AC,GR} et {GR,AC} ;
//   G2 {AP,GR} et {GR,AP} (type de A, type de B) ; decalages 1 a 96, toutes les paires ordonnees ; 324 variantes
//   (t, kp, forme de A, forme de B, ek) par arrangement.
// Test exact : a chaque lettre connue utilisable, la cle impliquee k = A_kp(sortie de l'etage a cle) - ek * A_kp(entree) ;
//   coherent si k est constant sur chaque classe (i mod p) ; verifications v = lettres utilisables - classes touchees.
//   Un systeme = (arrangement, variante, flux A, flux B, p) ; comptes par texte et par v, pour v >= W27_VMIN (defaut 4).
// Ordre des fenetres : premiere apparition dans work/W6-R/textes.txt (17 430). Ordre des flux Gromark, pour avoir les
//   memes numeros que le sous-agent : regle 1 puis 2, amorces de 2 a 5 chiffres, valeur croissante, doublons retires ;
//   regle 1 k[n] = k[n-L] + k[n-L+1], regle 2 k[n] = k[n-1] + k[n-L] (mod 10).
// Lecture (textes listes, v >= W27_VLISTE, defaut 6) : cle des classes touchees, puis dechiffrement de proche en proche
//   (une lettre est lue si sa classe de cle est connue et si les flux sont disponibles ; AP demande le clair en i-L),
//   par essai des 26 lettres dans le chiffreur direct ; note = moyenne des log10 de work/W2-P4/quadgrams.txt sur les
//   fenetres de 4 lettres lues consecutives dont une au moins hors des mots connus (anglais vers -4,2, hasard -8,3).
// Usage   : node work/W27-V/verif_p2.js <lot> <texte debut> <texte fin> <prefixe> [fichier de textes|-]
//           variables d'environnement : W27_VMIN (4), W27_VLISTE (6), W27_LAGS (liste « 1,6,40 » : ne garde que ces
//           decalages pour les flux AC et AP ; sert aux temoins). Un fichier de textes donne = tous les textes listes.
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt (defaut), work/W6-R/textes.txt, work/W2-P4/quadgrams.txt.
// Sorties : <prefixe>_cnt.tsv (texte, verifs, coherents), <prefixe>_sys.tsv (texte, variante, arrangement, flux_A,
//           flux_B, p, verifs, lettres lues, fenetres notees, note, clair ; K4 ou temoins), <prefixe>_log.txt.
'use strict';
const fs = require('fs');
const LOT = process.argv[2], T0 = parseInt(process.argv[3], 10), T1 = parseInt(process.argv[4], 10), PRE = process.argv[5];
const FT0 = (process.argv[6] && process.argv[6] !== '-') ? process.argv[6] : null, FT = FT0 || 'work/W13-K/textes_nul.txt', t0 = Date.now();
const VMIN = parseInt(process.env.W27_VMIN || '4', 10), VLISTE = parseInt(process.env.W27_VLISTE || '6', 10);
const LAGS = process.env.W27_LAGS ? process.env.W27_LAGS.split(',').map(Number) : Array.from({ length: 96 }, (_, i) => i + 1);
const ARR = { B1: [['AC', 'AC']], B3: [['AC', 'AP'], ['AP', 'AC']], B4: [['AP', 'AP']], B5: [['AP', 'RK'], ['RK', 'AP']], G1: [['AC', 'GR'], ['GR', 'AC']], G2: [['AP', 'GR'], ['GR', 'AP']] }[LOT];
if (!ARR || !PRE || isNaN(T0) || isNaN(T1)) { console.error('usage : node verif_p2.js <B1|B3|B4|B5|G1|G2> <t0> <t1> <prefixe> [textes|-]'); process.exit(2); }
const N = 97, m26 = x => ((x % 26) + 26) % 26, EW = [1, 1, -1], SW = [1, -1, 1];
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const R = AL.map(a => Int8Array.from({ length: 26 }, (_, id) => a.indexOf(String.fromCharCode(65 + id)))), Lt = AL.map(a => Int8Array.from(a, ch => ch.charCodeAt(0) - 65));
const J0 = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const pairs = J0.pairs.slice().sort((a, b) => a.pos - b.pos), POS = pairs.map(p => p.pos), PL = Int8Array.from(pairs, p => p.p.charCodeAt(0) - 65);
const QDE = new Int8Array(N).fill(-1); POS.forEach((i, q) => { QDE[i] = q; }); if (POS.length !== 24) throw new Error('jeu');
const TX = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (!FT0 && (TX.length !== 21 || TX[0].t !== J0.K4)) throw new Error('textes');
// ---------------------------------------------------------------- grands flux
const besoin = ty => ARR.some(a => a.includes(ty)); let RKc = null, RKt = [], GRc = null, GRt = null, NGR = 0;
if (besoin('RK')) { const vus = new Set();
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); RKt.push(s); } }
  RKc = new Uint8Array(RKt.length * 24); RKt.forEach((s, w) => { for (let q = 0; q < 24; q++) RKc[w * 24 + q] = s.charCodeAt(POS[q]) - 65; }); }
if (besoin('GR')) { const vus = new Set(), rows = [];
  for (let regle = 1; regle <= 2; regle++) for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) { const k = new Uint8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
    for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.join(''); if (vus.has(s)) continue; vus.add(s); rows.push(k); }
  NGR = rows.length; GRt = new Uint8Array(NGR * N); GRc = new Uint8Array(NGR * 24); rows.forEach((k, n) => { GRt.set(k, n * N); for (let q = 0; q < 24; q++) GRc[n * 24 + q] = k[POS[q]]; }); }
const DOM = ty => ty === 'GR' ? 10 : 26, NB = ty => ty === 'RK' ? RKt.length : ty === 'GR' ? NGR : 0;
// ---------------------------------------------------------------- etages
const avant = (T, fo, l, x) => Lt[T][m26(EW[fo] * R[T][l] + SW[fo] * x)], arriere = (T, fo, l, x) => Lt[T][m26(EW[fo] * (R[T][l] - SW[fo] * x))];
function cleEn(P, C, Ts, kp, fA, fB, ek, tyA, tyB, a, b) { const sA = kp === 0 ? 1 : 0, sB = kp === 2 ? 1 : 2, xA = tyA === 'GR' ? a : R[Ts[sA]][a], xB = tyB === 'GR' ? b : R[Ts[sB]][b]; let e, s;
  if (kp === 0) { e = P; s = arriere(Ts[1], fA, arriere(Ts[2], fB, C, xB), xA); } else if (kp === 1) { e = avant(Ts[0], fA, P, xA); s = arriere(Ts[2], fB, C, xB); } else { e = avant(Ts[1], fB, avant(Ts[0], fA, P, xA), xB); s = C; }
  return m26(R[Ts[kp]][s] - ek * R[Ts[kp]][e]); }
// chiffreur direct d'une lettre (pour la lecture) : ca, cb = valeurs de flux (identifiant de lettre, ou chiffre pour GR)
function chiffre(l, Ts, kp, fA, fB, ek, tyA, tyB, a, b, k) { let viaA = false;
  for (let s = 0; s < 3; s++) { const T = Ts[s];
    if (s === kp) l = Lt[T][m26(ek * R[T][l] + k)];
    else if (!viaA) { l = avant(T, fA, l, tyA === 'GR' ? a : R[T][a]); viaA = true; } else l = avant(T, fB, l, tyB === 'GR' ? b : R[T][b]); }
  return l; }
// ---------------------------------------------------------------- structures par ensemble de lettres utilisables
const SC = new Map();
function struct(mask) { let s = SC.get(mask); if (s) return s; const U = []; for (let q = 0; q < 24; q++) if ((mask >> q) & 1) U.push(q); const ps = [];
  for (let p = 1; p <= 20; p++) { const last = new Map(), A = [], B = []; U.forEach((q, j) => { const r = POS[q] % p; if (last.has(r)) { A.push(last.get(r)); B.push(j); } last.set(r, j); }); if (A.length >= VMIN) ps.push({ p, v: A.length, A: Int8Array.from(A), B: Int8Array.from(B) }); }
  s = { U: Int8Array.from(U), ps }; SC.set(mask, s); return s; }
// flux a decalage : masque des lettres utilisables et valeur (identifiant de lettre) a chaque lettre connue
function lagDe(ty, L, C) { let mask = 0; const val = new Int8Array(24);
  for (let q = 0; q < 24; q++) { const z = POS[q] - L; if (z < 0) continue; if (ty === 'AC') { mask |= 1 << q; val[q] = C.charCodeAt(z) - 65; } else if (QDE[z] >= 0) { mask |= 1 << q; val[q] = PL[QDE[z]]; } }
  return { mask, val }; }
const NOMF = 'VWB', nomFlux = (ty, n) => ty === 'RK' ? 'fen#' + n : ty === 'GR' ? 'gr#' + n : ty + n;
// ---------------------------------------------------------------- lecture
const QG = new Map(); let qtot = 0; for (const l of fs.readFileSync('work/W2-P4/quadgrams.txt', 'utf8').split(/\r?\n/)) { const f = l.trim().split(/\s+/); if (f.length === 2) { QG.set(f[0], +f[1]); qtot += +f[1]; } }
const plancher = Math.log10(0.01 / qtot), connu = i => QDE[i] >= 0;
function lecture(C, Ts, kp, fA, fB, ek, tyA, tyB, nA, nB, p) { const plain = new Int8Array(N).fill(-1), kc = new Int8Array(p).fill(-1); POS.forEach((i, q) => { plain[i] = PL[q]; });
  const val = (ty, n, i) => ty === 'AC' ? (i >= n ? C.charCodeAt(i - n) - 65 : -1) : ty === 'AP' ? (i >= n ? plain[i - n] : -1) : ty === 'RK' ? RKt[n].charCodeAt(i) - 65 : GRt[n * N + i];
  for (let q = 0; q < 24; q++) { const i = POS[q], a = val(tyA, nA, i), b = val(tyB, nB, i); if (a < 0 || b < 0) continue; kc[i % p] = cleEn(PL[q], C.charCodeAt(i) - 65, Ts, kp, fA, fB, ek, tyA, tyB, a, b); }
  let bouge = true; while (bouge) { bouge = false;
    for (let i = 0; i < N; i++) { if (plain[i] >= 0 || kc[i % p] < 0) continue; const a = val(tyA, nA, i), b = val(tyB, nB, i); if (a < 0 || b < 0) continue;
      for (let l = 0; l < 26; l++) if (chiffre(l, Ts, kp, fA, fB, ek, tyA, tyB, a, b, kc[i % p]) === C.charCodeAt(i) - 65) { plain[i] = l; bouge = true; break; } } }
  let txt = '', lues = 0; for (let i = 0; i < N; i++) { if (plain[i] >= 0) { txt += String.fromCharCode(65 + plain[i]); lues++; } else txt += '.'; }
  let s = 0, n = 0; for (let i = 0; i + 4 <= N; i++) { const q = txt.substr(i, 4); if (q.includes('.')) continue; if (connu(i) && connu(i + 1) && connu(i + 2) && connu(i + 3)) continue; const c = QG.get(q); s += c ? Math.log10(c / qtot) : plancher; n++; }
  return [lues, n, n ? (s / n).toFixed(3) : '', txt]; }
// ---------------------------------------------------------------- passage
let cntOut = 'texte\tverifs\tcoherents\n', sysOut = 'texte\tvariante\tarrangement\tflux_A\tflux_B\tp\tverifs\tlues\tnq\tnote\tclair\n';
let log = 'verif_p2.js lot ' + LOT + ' ; textes ' + T0 + '-' + T1 + ' de ' + FT + ' ; v >= ' + VMIN + ' ; liste v >= ' + VLISTE + ' ; decalages ' + (LAGS.length === 96 ? '1-96' : LAGS.join(',')) + (NGR ? ' ; flux Gromark ' + NGR : '') + (RKt.length ? ' ; fenetres ' + RKt.length : '') + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
const kk = new Int8Array(24);
for (let t = T0; t <= T1 && t < TX.length; t++) { const C = TX[t].t, cid = Int8Array.from(POS, i => C.charCodeAt(i) - 65), cnt = {}, liste = !!FT0 || t === 0; let evalues = 0;
  for (const [tyA, tyB] of ARR) { const DA = DOM(tyA), DB = DOM(tyB), F = new Int8Array(24 * DA * DB), lagA = tyA === 'AC' || tyA === 'AP', lagB = tyB === 'AC' || tyB === 'AP';
    const LA = lagA ? LAGS.map(L => ({ L, ...lagDe(tyA, L, C) })) : null, LB = lagB ? LAGS.map(L => ({ L, ...lagDe(tyB, L, C) })) : null;
    for (let tt = 1; tt <= 6; tt++) for (let kp = 0; kp < 3; kp++) for (let fA = 0; fA < 3; fA++) for (let fB = 0; fB < 3; fB++) for (let ei = 0; ei < 2; ei++) { const ek = ei ? -1 : 1, Ts = [(tt >> 2) & 1, (tt >> 1) & 1, tt & 1];
      for (let q = 0; q < 24; q++) for (let a = 0; a < DA; a++) for (let b = 0; b < DB; b++) F[(q * DA + a) * DB + b] = cleEn(PL[q], cid[q], Ts, kp, fA, fB, ek, tyA, tyB, a, b);
      const nom = Ts.map(x => 'SK'[x]).join('') + ' cle@' + (kp + 1) + ' A=' + NOMF[fA] + ' B=' + NOMF[fB] + ' ek' + (ek > 0 ? '+' : '-');
      const trouve = (v, p, nA, nB) => { cnt[v] = (cnt[v] || 0) + 1; if (liste && v >= VLISTE) sysOut += [TX[t].id, nom, tyA + ',' + tyB, nomFlux(tyA, nA), nomFlux(tyB, nB), p, v].concat(lecture(C, Ts, kp, fA, fB, ek, tyA, tyB, nA, nB, p)).join('\t') + '\n'; };
      if (lagA && lagB) { for (const a of LA) for (const b of LB) { const S = struct(a.mask & b.mask); if (!S.ps.length) continue; const U = S.U; evalues += S.ps.length;
          for (let j = 0; j < U.length; j++) { const q = U[j]; kk[j] = F[(q * DA + a.val[q]) * DB + b.val[q]]; }
          for (const pp of S.ps) { let ok = true; for (let y = 0; y < pp.v; y++) if (kk[pp.A[y]] !== kk[pp.B[y]]) { ok = false; break; } if (ok) trouve(pp.v, pp.p, a.L, b.L); } } }
      else { const lags = lagA ? LA : LB, tyG = lagA ? tyB : tyA, D = DOM(tyG), big = tyG === 'RK' ? RKc : GRc, nb = NB(tyG);
        for (const lg of lags) { const S = struct(lg.mask); if (!S.ps.length) continue; const U = S.U, u = U.length, G = new Int8Array(u * D), ps = S.ps, nps = ps.length; evalues += nps * nb;
          for (let j = 0; j < u; j++) { const q = U[j]; for (let x = 0; x < D; x++) G[j * D + x] = lagA ? F[(q * DA + lg.val[q]) * DB + x] : F[(q * DA + x) * DB + lg.val[q]]; }
          for (let n = 0; n < nb; n++) { const base = n * 24; for (let j = 0; j < u; j++) kk[j] = G[j * D + big[base + U[j]]];
            for (let x = 0; x < nps; x++) { const pp = ps[x], A = pp.A, B = pp.B, v = pp.v; let ok = true; for (let y = 0; y < v; y++) if (kk[A[y]] !== kk[B[y]]) { ok = false; break; } if (ok) { if (lagA) trouve(v, pp.p, lg.L, n); else trouve(v, pp.p, n, lg.L); } } } } } } }
  for (const v of Object.keys(cnt).sort((x, y) => x - y)) cntOut += [TX[t].id, v, cnt[v]].join('\t') + '\n';
  log += TX[t].id + ' : systemes evalues ' + evalues + ' ; coherents ' + JSON.stringify(cnt) + ' (' + Math.round((Date.now() - t0) / 1000) + ' s)\n';
  fs.writeFileSync(PRE + '_cnt.tsv', cntOut); fs.writeFileSync(PRE + '_sys.tsv', sysOut); fs.writeFileSync(PRE + '_log.txt', log); }
log += 'duree ' + Math.round((Date.now() - t0) / 1000) + ' s\n'; fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log);
