// W21-A retro21.js : SECONDE PARTIE (classe D2) : cle a RETROACTION sur les 24 valeurs de cle connues, jeu de base, lettre i en face de lettre i.
// Hypothese : kappa_i = A(C_i) + sg*A(P_i) (sg = -1 : C-P ; +1 : C+P), A = std ou KRYPTOS : 4 flux v = 2*alphabet + (sg = +1). Positions connues 21-33 et 63-73 (0-indexees) ; P = clair connu (work/W6-F/jeux.json).
//   R1 : kappa_i = a*kappa_(i-1) + b*x_(i-L) + e, L 1-96, x = A(C) (defini si i >= L) ou A(P) (defini si i-L est une position connue) ; a, b, e = 0..25 (mod 26) ; b = 0 : compte UNE fois par (flux, a, e), sans L ni x ("R1b0").
//        Transition utilisable : i et i-1 connus (22 au plus : 12 + 10) et x_(i-L) defini. b != 0 : 25 valeurs de b.
//   R2 : kappa_i = a*kappa_(i-1) + b*kappa_(i-2) + e (20 transitions : i, i-1, i-2 connus). R3 : kappa_i = a*kappa_(i-L) + e, L = 2..12 et 30..52 (i et i-L connus).
//   Coherent = toutes les transitions utilisables sont justes. TESTABLE = transitions - 3 >= 6 (R1, R2, R1b0) ; transitions - 2 >= 6 (R3).
// Usage : node retro21.js comptes <fichier textes "id<TAB>texte"> <prefixe>        -> <prefixe>_comptes.tsv (modele, texte, transitions, testable, reglages coherents, attendu hasard) et <prefixe>_testables.tsv (reglages coherents testables)
//         node retro21.js test <fichier textes> <modele> <flux v> <x C|P|-> <L> <a> <b> <e>   -> dit si CE reglage est coherent pour chaque texte (pour les temoins) et le nombre de transitions
//         node retro21.js reg <fichier textes> <prefixe>   -> regression : R1 avec a = 0, b = 1 ou 25 (autocle simple), comptes par texte ; ecrit <prefixe>_reg.tsv
// Entrees : textes (K4 en premiere ligne pour comptes et reg), work/W6-F/jeux.json. Sorties : voir ci-dessus. Priorite basse. Duree : quelques dizaines de secondes.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
try { os.setPriority(0, os.constants.priority.PRIORITY_LOW); } catch (e) {}
const J = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'W6-F', 'jeux.json'), 'utf8'));
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const KNOWN = new Array(97).fill(false), PL = new Array(97).fill(-1); J.pairs.forEach(p => { KNOWN[p.pos] = true; PL[p.pos] = p.p.charCodeAt(0) - 65; });
const m = x => ((x % 26) + 26) % 26;
function loadTexts(f) { return fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map(l => { const [id, t] = l.split('\t'); return { id, t }; }); }
// pour un texte : kap[v][i], cA[v][i] = A(C_i), pA[v][i] = A(P_i) (i connu seulement)
function prepText(t) {
  const kap = [], cA = [], pA = [];
  for (let v = 0; v < 4; v++) {
    const A = ALPH[v >> 1], sg = (v & 1) ? 1 : -1, k = new Array(97).fill(0), c = new Array(97).fill(0), p = new Array(97).fill(-1);
    for (let i = 0; i < 97; i++) { c[i] = A.indexOf(t[i]); if (KNOWN[i]) { p[i] = A.indexOf(String.fromCharCode(65 + PL[i])); k[i] = m(c[i] + sg * p[i]); } }
    kap.push(k); cA.push(c); pA.push(p);
  }
  return { kap, cA, pA };
}
const TR1 = [], TR2 = []; for (let i = 1; i < 97; i++) { if (KNOWN[i] && KNOWN[i - 1]) TR1.push(i); if (i >= 2 && KNOWN[i] && KNOWN[i - 1] && KNOWN[i - 2]) TR2.push(i); }
const LS3 = []; for (let L = 2; L <= 12; L++) LS3.push(L); for (let L = 30; L <= 52; L++) LS3.push(L);
function tr3(L) { const o = []; for (let i = L; i < 97; i++) if (KNOWN[i] && KNOWN[i - L]) o.push(i); return o; }
// transitions utilisables R1 pour (x, L) : x 'C' ou 'P'
function tr1x(x, L) { return TR1.filter(i => i - L >= 0 && (x === 'C' || KNOWN[i - L])); }
const att = (nSet, n) => nSet * Math.pow(26, -n);
// coherence d'un reglage : fonctions sur listes de transitions
function cohR1(P, v, x, L, a, b, e, tr) { const k = P.kap[v], X = x === 'C' ? P.cA[v] : P.pA[v]; for (const i of tr) if (k[i] !== m(a * k[i - 1] + b * X[i - L] + e)) return false; return true; }
function cohR2(P, v, a, b, e) { const k = P.kap[v]; for (const i of TR2) if (k[i] !== m(a * k[i - 1] + b * k[i - 2] + e)) return false; return true; }
function cohR3(P, v, L, a, e, tr) { const k = P.kap[v]; for (const i of tr) if (k[i] !== m(a * k[i - L] + e)) return false; return true; }
function countAll(P, listTest) {
  // renvoie {modele: {n_trans: nb coherents}} ; listTest : tableau ou ranger les reglages coherents testables
  const R = { R1: {}, R1b0: {}, R2: {}, R3: {} }; const add = (mod, n) => { R[mod][n] = (R[mod][n] || 0) + 1; };
  for (let v = 0; v < 4; v++) {
    // R1b0 : kappa_i = a kappa_(i-1) + e, 22 transitions
    for (let a = 0; a < 26; a++) for (let e = 0; e < 26; e++) { const k = P.kap[v]; let ok = true; for (const i of TR1) if (k[i] !== m(a * k[i - 1] + e)) { ok = false; break; } if (ok) { add('R1b0', TR1.length); if (TR1.length - 3 >= 6 && listTest) listTest.push('R1b0\tv' + v + '\t-\t-\ta' + a + '\tb0\te' + e + '\t' + TR1.length); } }
    for (const x of ['C', 'P']) for (let L = 1; L <= 96; L++) {
      const tr = tr1x(x, L), n = tr.length;
      for (let a = 0; a < 26; a++) for (let b = 1; b < 26; b++) for (let e = 0; e < 26; e++) if (cohR1(P, v, x, L, a, b, e, tr)) { add('R1', n); if (n - 3 >= 6 && listTest) listTest.push('R1\tv' + v + '\t' + x + '\tL' + L + '\ta' + a + '\tb' + b + '\te' + e + '\t' + n); }
    }
    for (let a = 0; a < 26; a++) for (let b = 0; b < 26; b++) for (let e = 0; e < 26; e++) if (cohR2(P, v, a, b, e)) { add('R2', TR2.length); if (TR2.length - 3 >= 6 && listTest) listTest.push('R2\tv' + v + '\t-\t-\ta' + a + '\tb' + b + '\te' + e + '\t' + TR2.length); }
    for (const L of LS3) { const tr = tr3(L), n = tr.length; for (let a = 0; a < 26; a++) for (let e = 0; e < 26; e++) if (cohR3(P, v, L, a, e, tr)) { add('R3', n); if (n - 2 >= 6 && listTest) listTest.push('R3\tv' + v + '\t-\tL' + L + '\ta' + a + '\t-\te' + e + '\t' + n); } }
  }
  return R;
}
function nSettings() { // nombre de reglages par modele et par n_trans (pour l'attendu), 4 flux
  const S = { R1: {}, R1b0: {}, R2: {}, R3: {} };
  S.R1b0[TR1.length] = 4 * 26 * 26; S.R2[TR2.length] = 4 * 26 * 26 * 26;
  for (const x of ['C', 'P']) for (let L = 1; L <= 96; L++) { const n = tr1x(x, L).length; S.R1[n] = (S.R1[n] || 0) + 4 * 26 * 25 * 26; }
  for (const L of LS3) { const n = tr3(L).length; S.R3[n] = (S.R3[n] || 0) + 4 * 26 * 26; }
  return S;
}
const mode = process.argv[2];
if (mode === 'comptes') {
  const [, , , tf, PRE] = process.argv; const T = loadTexts(tf), S = nSettings();
  let out = 'modele\ttexte\ttransitions\ttestable\tcoherents\tattendu_hasard_par_texte\n', tt = 'modele\tflux\tx\tL\ta\tb\te\ttransitions\ttexte\n';
  T.forEach((t, ti) => {
    const lst = []; const R = countAll(prepText(t.t), lst);
    for (const mod of Object.keys(S)) for (const n of Object.keys(S[mod]).map(Number).sort((a, b) => a - b)) {
      const test = mod === 'R3' ? n - 2 >= 6 : n - 3 >= 6;
      out += [mod, t.id, n, test ? 'oui' : 'non', R[mod][n] || 0, att(S[mod][n], n).toExponential(2)].join('\t') + '\n';
    }
    for (const l of lst) tt += l + '\t' + t.id + '\n';
  });
  fs.writeFileSync(PRE + '_comptes.tsv', out); fs.writeFileSync(PRE + '_testables.tsv', tt); console.log('FINI comptes ' + PRE);
} else if (mode === 'test') {
  const [, , , tf, mod, vs, x, Ls, as, bs, es] = process.argv; const T = loadTexts(tf), v = +vs, L = +Ls, a = +as, b = +bs, e = +es; const lines = [];
  for (const t of T) {
    const P = prepText(t.t); let tr, ok, n;
    if (mod === 'R1') { tr = tr1x(x, L); ok = b === 0 ? (() => { const k = P.kap[v]; for (const i of TR1) if (k[i] !== m(a * k[i - 1] + e)) return false; return true; })() : cohR1(P, v, x, L, a, b, e, tr); n = b === 0 ? TR1.length : tr.length; }
    else if (mod === 'R2') { ok = cohR2(P, v, a, b, e); n = TR2.length; } else { tr = tr3(L); ok = cohR3(P, v, L, a, e, tr); n = tr.length; }
    lines.push(t.id + '\t' + mod + '\tv' + v + '\t' + x + '\tL' + L + '\ta' + a + '\tb' + b + '\te' + e + '\ttransitions ' + n + '\t' + (ok ? 'COHERENT' : 'incoherent'));
  }
  console.log(lines.join('\n'));
} else if (mode === 'reg') {
  const [, , , tf, PRE] = process.argv; const T = loadTexts(tf); let out = 'texte\ttransitions\tcoherents (a=0, b=1 ou 25, e libre, L 1-96, x C ou P, 4 flux)\n'; const H = {};
  T.forEach(t => { const P = prepText(t.t); const h = {}; for (let v = 0; v < 4; v++) for (const x of ['C', 'P']) for (let L = 1; L <= 96; L++) { const tr = tr1x(x, L); for (const b of [1, 25]) for (let e = 0; e < 26; e++) if (cohR1(P, v, x, L, 0, b, e, tr)) h[tr.length] = (h[tr.length] || 0) + 1; }
    for (const n of Object.keys(h).map(Number).sort((a, b) => a - b)) out += t.id + '\t' + n + '\t' + h[n] + '\n'; });
  fs.writeFileSync(PRE + '_reg.tsv', out); console.log('FINI reg ' + PRE);
} else console.log('mode inconnu');
