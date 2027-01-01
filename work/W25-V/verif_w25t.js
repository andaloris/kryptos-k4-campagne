// verif_w25t.js : session principale, recomptage A PART de la piste W25-T (curiosites comme traces).
// Role    : recompter, avec un code ecrit sans lire celui du sous-agent (sauf le tirage de la famille R14,
//           lu dans work/W25-T/w25t.cs lignes 232-239 pour tirer les memes parametres) :
//           k4  : les faits elementaires sur K4 (plan.md de W25-T, section 1) et la contradiction exacte
//                 "cle additive alignee de periode 7, 14 ou 21" tiree des doublets en zone connue ;
//           nj  : le nul NJ (permutation des 97 lettres de K4) : marges des 7 faits et dependances ;
//           nu  : le nul NU (lettres chiffrees uniformes aux 24 positions connues) : fS3, JB ;
//           r14 : la famille R14 (cle a retroaction k_i = a k_(i-1) + b x_(i-L) + e, c = p + k std) : fS3, JB,
//                 avec le DIAGNOSTIC POST HOC de la session principale (non declare par le sous-agent) :
//                 repartition des tirages selon la parite des 24 valeurs c + p (K4 : 8 impaires sur 24).
// Usage   : node work/W25-V/verif_w25t.js k4
//           node work/W25-V/verif_w25t.js nj  <N> <graine>
//           node work/W25-V/verif_w25t.js nu  <N> <graine>
//           node work/W25-V/verif_w25t.js r14 <N> <graine> <tout|clair_nt>
// Entrees : work/W2-P4/dl/pg*.txt (mode r14 : clairs anglais, mots connus ecrases aux positions 21-33 et 63-73).
// Sorties : lignes "cle=valeur" sur la sortie standard, a rediriger dans work/W25-V/verif_w25t_<mode>.txt.
'use strict';
const fs = require('fs'), path = require('path');
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const CR = [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']];
const PL = new Int8Array(97).fill(-1), KP = [];
for (const [s, w] of CR) for (let j = 0; j < w.length; j++) { PL[s + j] = w.charCodeAt(j) - 65; KP.push(s + j); }
const NK = KP.length;

function sfc32(a, b, c, d) {
  return function () {
    a |= 0; b |= 0; c |= 0; d |= 0;
    const t = (a + b | 0) + d | 0; d = d + 1 | 0; a = b ^ b >>> 9; b = c + (c << 3) | 0; c = (c << 21 | c >>> 11); c = c + t | 0;
    return t >>> 0;
  };
}
function mkrng(seed) { const r = sfc32(0x9E3779B9, 0x243F6A88, 0xB7E15162, seed >>> 0); for (let i = 0; i < 20; i++) r(); return r; }
const below = (r, n) => Math.floor(r() / 4294967296 * n);

// ---- statistiques (definitions : work/W25-T/plan.md section 1) ----
const cntA = new Int32Array(7);
function statA(C) { cntA.fill(0); for (let i = 0; i < 96; i++) if (C[i] === C[i + 1]) cntA[i % 7]++; let m = 0; for (let r = 0; r < 7; r++) if (cntA[r] > m) m = cntA[r]; return m; }
const bg = new Uint8Array(676), touched = new Int32Array(76);
function statB(C) { let nt = 0, B = 0; for (let i = 0; i < 76; i++) { const t = C[i] * 26 + C[i + 21]; if (bg[t] === 0) touched[nt++] = t; else B++; bg[t]++; } for (let j = 0; j < nt; j++) bg[touched[j]] = 0; return B; }
const c26 = new Int32Array(26);
function statS3(C) { c26.fill(0); let s = 0; for (let j = 0; j < NK; j++) { const i = KP[j], v = (C[i] + PL[i]) % 26; s += c26[v]; c26[v]++; } return s; }
function statS4(C) { let s = 0; for (let i = 25; i <= 33; i++) if ((C[i] - PL[i] + 26) % 26 === (C[i + 38] - PL[i + 38] + 26) % 26) s++; return s; }
function statS5(C) { let s = 0; for (let j = 0; j < NK; j++) if (C[KP[j]] === PL[KP[j]]) s++; return s; }
function statS6(C) { const v = i => (C[i] + PL[i]) % 26; const a = v(28); return a === v(30) && a === v(31) && a === v(32); }
const c2 = new Uint8Array(182), mx = new Int32Array(7);
function statC2(C) { c2.fill(0); mx.fill(0); for (let j = 0; j < NK; j++) { const i = KP[j], r = i % 7, v = ((C[i] - PL[i] + 26) % 26 + 3 * Math.floor(i / 7)) % 26; const c = ++c2[r * 26 + v]; if (c > mx[r]) mx[r] = c; } let s = 0; for (let r = 0; r < 7; r++) s += mx[r]; return s; }
function statPAR(C) { return (C[30] % 2 === 0) && (C[31] % 2 === 0) && (C[32] % 2 === 0) && (C[33] % 2 === 0); }
function nOdd(C) { let s = 0; for (let j = 0; j < NK; j++) s += (C[KP[j]] + PL[KP[j]]) & 1; return s; }

const mode = process.argv[2];
const out = (k, v) => console.log(k + '=' + v);

if (mode === 'k4') {
  const C = Uint8Array.from(K4, ch => ch.charCodeAt(0) - 65);
  out('A', statA(C)); out('B', statB(C)); out('S3', statS3(C)); out('S4', statS4(C)); out('S5', statS5(C));
  out('S6', statS6(C) ? 1 : 0); out('C2', statC2(C)); out('PAR', statPAR(C) ? 1 : 0); out('impaires_c_plus_p', nOdd(C));
  out('flux_c_plus_p', KP.map(i => String.fromCharCode(65 + (C[i] + PL[i]) % 26)).join(''));
  // doublets du chiffre en zone connue : c_i = c_(i+1) impose k_i - k_(i+1) = p_(i+1) - p_i (Vigenere c = p + k)
  const dbl = [];
  for (let i = 0; i < 96; i++) if (C[i] === C[i + 1]) {
    const conn = PL[i] >= 0 && PL[i + 1] >= 0;
    dbl.push({ i, lettre: K4[i], classe7: i % 7, connu: conn, d: conn ? (PL[i + 1] - PL[i] + 26) % 26 : null });
  }
  for (const d of dbl) out('doublet', `pos=${d.i} lettre=${d.lettre}${d.lettre} classe_mod7=${d.classe7} clair_connu=${d.connu ? String.fromCharCode(65 + PL[d.i]) + String.fromCharCode(65 + PL[d.i + 1]) : '-'} k_i-k_(i+1)_exige=${d.d === null ? '-' : d.d}`);
  for (const p of [7, 14, 21]) {
    const need = new Map(); let contra = false;
    for (const d of dbl) if (d.connu) { const cl = d.i % p; if (need.has(cl) && need.get(cl) !== d.d) contra = true; if (!need.has(cl)) need.set(cl, d.d); }
    out('periode_' + p + '_cle_additive_alignee', contra ? 'CONTRADICTION' : 'pas de contradiction par les doublets');
  }
} else if (mode === 'nj') {
  const N = +process.argv[3], r = mkrng(+process.argv[4]);
  const C = Uint8Array.from(K4, ch => ch.charCodeAt(0) - 65), H = new Float64Array(128);
  for (let n = 0; n < N; n++) {
    for (let i = 96; i > 0; i--) { const j = below(r, i + 1), t = C[i]; C[i] = C[j]; C[j] = t; }
    let m = 0;
    if (statA(C) >= 5) m |= 1; if (statB(C) >= 11) m |= 2; if (statS3(C) >= 22) m |= 4; if (statS4(C) >= 2) m |= 8;
    if (statS6(C)) m |= 16; if (statC2(C) >= 13) m |= 32; if (statPAR(C)) m |= 64;
    H[m]++;
  }
  const nm = ['fA', 'fB', 'fS3', 'fS4', 'fS6', 'fC2', 'fPAR'];
  out('N', N);
  const marg = nm.map((_, b) => { let s = 0; for (let m = 0; m < 128; m++) if (m >> b & 1) s += H[m]; return s; });
  nm.forEach((x, b) => out('marge_' + x, marg[b] + ' (' + (marg[b] / N).toExponential(2) + ')'));
  for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) {
    let s = 0; for (let m = 0; m < 128; m++) if ((m >> a & 1) && (m >> b & 1)) s += H[m];
    const lift = s * N / (marg[a] * marg[b]), e = s > 0 ? Math.exp(1.96 / Math.sqrt(s)) : NaN;
    out('paire_' + nm[a] + '_' + nm[b], s + ' lift=' + lift.toFixed(2) + (s > 0 ? ' [' + (lift / e).toFixed(2) + '-' + (lift * e).toFixed(2) + ']' : ''));
  }
} else if (mode === 'nu' || mode === 'r14') {
  const N = +process.argv[3], r = mkrng(+process.argv[4]), variante = process.argv[5] || 'tout';
  const C = new Uint8Array(97), P = new Uint8Array(97);
  let corpus = null;
  if (mode === 'r14') {
    const dl = path.join(__dirname, '..', 'W2-P4', 'dl'); const parts = [];
    for (const f of fs.readdirSync(dl).filter(x => /^pg.*\.txt$/.test(x)).sort()) {
      let t = fs.readFileSync(path.join(dl, f), 'latin1'); const s = t.indexOf('*** START'), e = t.indexOf('*** END');
      if (s >= 0) t = t.slice(t.indexOf('\n', s) + 1, e > s ? e : undefined);
      parts.push(t.toUpperCase().replace(/[^A-Z]/g, ''));
    }
    const all = parts.join(''); corpus = Uint8Array.from(all, ch => ch.charCodeAt(0) - 65);
    out('corpus_lettres', corpus.length);
  }
  // compteurs : [tous, une seule parite (0 ou 24 impaires), melange (minorite >= 8, comme K4 ou plus)]
  const cS3 = [0, 0, 0], cJB = [0, 0, 0], cPar = [0, 0, 0];
  const prim = new Uint8Array(97);
  for (let n = 0; n < N; n++) {
    if (mode === 'nu') { for (let j = 0; j < NK; j++) C[KP[j]] = below(r, 26); }
    else {
      const o = below(r, corpus.length - 97); for (let i = 0; i < 97; i++) P[i] = corpus[o + i];
      for (let j = 0; j < NK; j++) P[KP[j]] = PL[KP[j]];
      const a = below(r, 26), b = below(r, 26), e = below(r, 26); let L = 1 + below(r, 96), xs = below(r, 2), k = below(r, 26);
      if (variante === 'clair_nt') { xs = 1; while (L <= 12 || (L >= 30 && L <= 52)) L = 1 + below(r, 96); }
      for (let i = 0; i < 97; i++) prim[i] = below(r, 26);
      for (let i = 0; i < 97; i++) {
        if (i > 0) { const x = i - L < 0 ? prim[i] : (xs === 0 ? C[i - L] : P[i - L]); k = (a * k + b * x + e) % 26; }
        C[i] = (P[i] + k) % 26;
      }
    }
    const no = nOdd(C), mi = Math.min(no, NK - no), cls = mi === 0 ? 1 : (mi >= 8 ? 2 : 0);
    cPar[0]++; if (cls) cPar[cls]++;
    if (statS3(C) >= 22) {
      cS3[0]++; if (cls) cS3[cls]++;
      if (statS4(C) >= 2 && statS5(C) >= 2) { cJB[0]++; if (cls) cJB[cls]++; }
    }
  }
  out('mode', mode + (mode === 'r14' ? '_' + variante : '')); out('N', N);
  out('tirages_tous_uneparite_melange', cPar.join(' '));
  out('fS3_tous_uneparite_melange', cS3.join(' '));
  out('JB_tous_uneparite_melange', cJB.join(' '));
} else {
  console.log('modes : k4 | nj N graine | nu N graine | r14 N graine tout|clair_nt');
}
