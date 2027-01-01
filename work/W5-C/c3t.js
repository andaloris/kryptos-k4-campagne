// W5-C : la curiosite C3 (Beaufort standard, coincidences de C+P aux 24 positions connues) apres transposition.
// Declaration : JOURNAL.md, "W5-C" (14/12/2026), amendee apres les temoins.
// Usage : node c3t.js [nombre de melanges de K4, defaut 200] [force]   (un coeur, ~4 min avec 1000 melanges)
//   "force" : evalue K4 meme si les temoins forts sont detectes moins de 8 fois sur 10 (declaration amendee).
// Lit   : rien (K4 et les lettres connues sont dans le programme).
// Ecrit : c3t_temoins.txt (30 temoins plantes), c3t_nul.txt (200 melanges de K4), c3t_top.txt (20 meilleurs
//         couples transposition/flux sur K4), c3t_out.txt (resume), avancement.txt (compteur pour charges.ps1).
// Convention : T[i] = position dans le chiffre de la lettre claire i. Valeur d'un flux en i : C[T[i]] +/- P[i] mod 26.
'use strict';
const fs = require('fs'), path = require('path');
const here = __dirname;
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const CTRL = 'INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE';
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const N = 97;
const CRIBS = [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']];
const pos = [], plet = [];
for (const [p0, w] of CRIBS) for (let j = 0; j < w.length; j++) { pos.push(p0 + j); plet.push(w[j]); }
const NC = pos.length; // 24
if (K4.length !== N || CTRL.length !== N || NC !== 24) throw new Error('longueurs');
for (let j = 0; j < NC; j++) if (CTRL[pos[j]] !== plet[j]) throw new Error('le clair de controle ne porte pas les lettres connues');
const ps = Uint8Array.from(plet, c => STD.indexOf(c)), pk = Uint8Array.from(plet, c => KRY.indexOf(c));
const FLUX = ['standard C+P', 'standard C-P', 'KRYPTOS C+P', 'KRYPTOS C-P'];

// generateur pseudo-aleatoire a graine (resultats reproductibles)
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- famille de transpositions ----------
const rows = [];      // Uint8Array(24) : T restreinte aux 24 positions connues
const descs = [];     // description lisible
const fulls = [];     // T complete (pour planter les temoins), seulement pour un sous-ensemble
const seen = new Map();
let engendrees = 0;
function ajoute(T, d) {
  engendrees++;
  const r = new Uint8Array(NC);
  for (let j = 0; j < NC; j++) r[j] = T[pos[j]];
  const k = String.fromCharCode.apply(null, r);
  if (seen.has(k)) return seen.get(k);
  seen.set(k, rows.length); rows.push(r); descs.push(d); fulls.push(null);
  return rows.length - 1;
}
function colonnes(w, ord, dir) { // T pour une transposition par colonnes : ecrire le clair en lignes de largeur w, lire les colonnes
  const T = new Uint8Array(N); let k = 0;
  const nr = Math.ceil(N / w);
  for (let r = 0; r < w; r++) {
    const c = ord[r];
    if (dir === 0) { for (let l = 0; l < nr; l++) { const p = l * w + c; if (p < N) T[p] = k++; } }
    else { for (let l = nr - 1; l >= 0; l--) { const p = l * w + c; if (p < N) T[p] = k++; } }
  }
  return T;
}
function inverse(T) { const U = new Uint8Array(N); for (let i = 0; i < N; i++) U[T[i]] = i; return U; }
function permutations(n, f) { const a = Array.from({ length: n }, (_, i) => i); const c = new Array(n).fill(0); f(a); let i = 0; while (i < n) { if (c[i] < i) { const j = i % 2 === 0 ? 0 : c[i]; const t = a[j]; a[j] = a[i]; a[i] = t; f(a); c[i]++; i = 0; } else { c[i] = 0; i++; } } }
for (let a = 1; a < N; a++) for (let b = 0; b < N; b++) { const T = new Uint8Array(N); for (let i = 0; i < N; i++) T[i] = (a * i + b) % N; ajoute(T, 'decimation a=' + a + ' b=' + b); }
for (let w = 2; w <= 8; w++) permutations(w, ord => { for (let dir = 0; dir < 2; dir++) { const T = colonnes(w, ord, dir); const d = 'colonnes w=' + w + ' ordre=' + ord.join('') + ' sens=' + dir; ajoute(T, d + ' direct'); ajoute(inverse(T), d + ' inverse'); } });
const NT = rows.length;
const flat = new Uint8Array(NT * NC);
for (let t = 0; t < NT; t++) flat.set(rows[t], t * NC);

// ---------- evaluation d'un chiffre sur toute la famille ----------
const cnt = new Uint8Array(104);
function evalue(ct, garde) { // ct : chaine de 97 lettres ; garde : nombre de meilleurs couples a conserver (0 = aucun)
  const cs = Uint8Array.from(ct, c => STD.indexOf(c)), ck = Uint8Array.from(ct, c => KRY.indexOf(c));
  let S1 = 0, S2 = 0, S3 = 0, a1 = -1, f1 = -1;
  const top = [];
  for (let t = 0, o = 0; t < NT; t++, o += NC) {
    cnt.fill(0);
    let c0 = 0, c1 = 0, c2 = 0, c3 = 0;
    for (let j = 0; j < NC; j++) {
      const q = flat[o + j]; const a = cs[q], b = ck[q], p = ps[j], r = pk[j];
      let v = a + p; if (v >= 26) v -= 26; c0 += cnt[v]++;
      v = a - p; if (v < 0) v += 26; c1 += cnt[26 + v]++;
      v = b + r; if (v >= 26) v -= 26; c2 += cnt[52 + v]++;
      v = b - r; if (v < 0) v += 26; c3 += cnt[78 + v]++;
    }
    let m = 0; for (let i = 0; i < 104; i++) if (cnt[i] > m) m = cnt[i];
    if (m > S2) S2 = m;
    const cc = [c0, c1, c2, c3];
    for (let f = 0; f < 4; f++) {
      const c = cc[f];
      if (c >= 22) S3++;
      if (c > S1) { S1 = c; a1 = t; f1 = f; }
      if (garde && (top.length < garde || c > top[top.length - 1][0])) { top.push([c, t, f]); top.sort((x, y) => y[0] - x[0]); if (top.length > garde) top.pop(); }
    }
  }
  return { S1, S2, S3, a1, f1, top };
}
function melange(ct, rnd) { const a = ct.split(''); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a.join(''); }
function valeursIdentite(ct) { let s = ''; for (let j = 0; j < NC; j++) s += STD[(STD.indexOf(ct[pos[j]]) + ps[j]) % 26]; return s; }

const log = [];
function dit(s) { console.log(s); log.push(s); }
const NM = parseInt(process.argv[2] || '200', 10), FORCE = process.argv[3] === 'force';
const TOTAL = 40 * 21 + 1 + NM; let faits = 0;
function avance() { faits++; if (faits % 5 === 0 || faits === TOTAL) fs.writeFileSync(path.join(here, 'avancement.txt'), faits + ' ' + TOTAL + ' chiffres evalues (C3 sous transposition)\r\n'); }
const t0 = Date.now();

dit('W5-C : C3 apres transposition, ' + new Date().toLocaleString('fr-FR'));
dit('Famille : ' + engendrees + ' transpositions engendrees, ' + NT + ' distinctes sur les 24 positions connues ; 4 flux ; ' + (NT * 4) + ' couples par chiffre.');
// controle interne : sans transposition, K4 doit redonner la valeur du brief
const idT = seen.get(String.fromCharCode.apply(null, Uint8Array.from(pos)));
const vid = valeursIdentite(K4);
dit('Controle : sans transposition, C+P standard = ' + vid.slice(0, 13) + ' | ' + vid.slice(13) + (vid === 'JLJODEGKUKKKLOCGGBGOKTRU' ? '  (conforme au brief)' : '  ECART AVEC LE BRIEF'));
if (vid !== 'JLJODEGKUKKKLOCGGBGOKTRU') throw new Error('controle identite');

// ---------- temoins plantes ----------
const NIV = [['fort', 0.40, 0.10], ['moyen', 0.28, 0.08], ['faible', 0.18, 0.07], ['cinq', 0.20, 0.20]]; // [nom, P(cle = K), P(chacune de J, L, G, O)] ; le reste uniforme
const rnd = mulberry32(20261214);
function tireT() { // transposition de la famille, T complete
  if (rnd() < 0.2) { const a = 2 + Math.floor(rnd() * 95), b = Math.floor(rnd() * N); const T = new Uint8Array(N); for (let i = 0; i < N; i++) T[i] = (a * i + b) % N; return [T, 'decimation a=' + a + ' b=' + b]; }
  const w = 5 + Math.floor(rnd() * 4); const ord = Array.from({ length: w }, (_, i) => i);
  for (let i = w - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
  const dir = rnd() < 0.5 ? 0 : 1, inv = rnd() < 0.5;
  let T = colonnes(w, ord, dir); if (inv) T = inverse(T);
  return [T, 'colonnes w=' + w + ' ordre=' + ord.join('') + ' sens=' + dir + (inv ? ' inverse' : ' direct')];
}
const lt = ['niveau\tno\ttransposition plantee\tcoincidences plantees\tS1 trouve\ten tete\tmax de ses 20 melanges\tverdict'];
const det = {};
for (const [nom, pK, pA] of NIV) {
  det[nom] = 0;
  for (let k = 0; k < 10; k++) {
    const [T, d] = tireT();
    const C = new Array(N);
    for (let i = 0; i < N; i++) {
      const u = rnd(); let key;
      if (u < pK) key = 10; else if (u < pK + 4 * pA) key = [9, 11, 6, 14][Math.floor((u - pK) / pA)]; else key = Math.floor(rnd() * 26);
      C[T[i]] = STD[(key - STD.indexOf(CTRL[i]) + 26) % 26]; // Beaufort standard : C = cle - P
    }
    const ct = C.join('');
    const r = new Uint8Array(NC); for (let j = 0; j < NC; j++) r[j] = T[pos[j]];
    const it = seen.get(String.fromCharCode.apply(null, r));
    if (it === undefined) throw new Error('transposition plantee hors famille');
    // coincidences du flux plante sous la transposition plantee
    const c = new Uint8Array(26); let cop = 0; for (let j = 0; j < NC; j++) cop += c[(STD.indexOf(ct[r[j]]) + ps[j]) % 26]++;
    const e = evalue(ct, 0); avance();
    let mx = 0; for (let s = 0; s < 20; s++) { const m = evalue(melange(ct, rnd), 0); avance(); if (m.S1 > mx) mx = m.S1; }
    const tete = (e.a1 === it) || (e.S1 === cop);
    const ok = tete && e.S1 > mx;
    if (ok) det[nom]++;
    lt.push([nom, k, d, cop, e.S1, tete ? 'oui' : 'non', mx, ok ? 'DETECTE' : 'MANQUE'].join('\t'));
  }
  dit('Temoins ' + nom + ' : ' + det[nom] + '/10 detectes');
}
fs.writeFileSync(path.join(here, 'c3t_temoins.txt'), lt.join('\n') + '\n');
if (det.fort < 8 && FORCE) dit('Temoins forts insuffisants : regle d\'arret levee par la declaration amendee ; test valide mais peu puissant.');
if (det.fort < 8 && !FORCE) { dit('ARRET : temoins forts insuffisants, K4 non lance.'); fs.writeFileSync(path.join(here, 'c3t_out.txt'), log.join('\n') + '\n'); process.exit(2); }

// ---------- K4 et ses 200 melanges ----------
const eK = evalue(K4, 20); avance();
const rnd2 = mulberry32(97);
const nul = ['no\tS1\tS2\tS3'];
let g1 = 0, g2 = 0, g3 = 0, m1 = 0, m2 = 0, m3 = 0, s1 = 0, s2 = 0, s3 = 0;
for (let s = 0; s < NM; s++) {
  const m = evalue(melange(K4, rnd2), 0); avance();
  nul.push([s, m.S1, m.S2, m.S3].join('\t'));
  if (m.S1 >= eK.S1) g1++; if (m.S2 >= eK.S2) g2++; if (m.S3 >= eK.S3) g3++;
  if (m.S1 > m1) m1 = m.S1; if (m.S2 > m2) m2 = m.S2; if (m.S3 > m3) m3 = m.S3;
  s1 += m.S1; s2 += m.S2; s3 += m.S3;
}
fs.writeFileSync(path.join(here, 'c3t_nul.txt'), nul.join('\n') + '\n');
fs.writeFileSync(path.join(here, 'c3t_top.txt'), ['coincidences\tflux\ttransposition'].concat(eK.top.map(x => x[0] + '\t' + FLUX[x[2]] + '\t' + descs[x[1]])).join('\n') + '\n');
const p = g => (1 + g) / (NM + 1);
dit('');
dit('K4 :        S1 = ' + eK.S1 + ' (' + FLUX[eK.f1] + ', ' + descs[eK.a1] + ')   S2 = ' + eK.S2 + '   S3 = ' + eK.S3);
dit('Melanges (' + NM + ') :  S1 moyenne ' + (s1 / NM).toFixed(1) + ', max ' + m1 + ' ; S2 moyenne ' + (s2 / NM).toFixed(2) + ', max ' + m2 + ' ; S3 moyenne ' + (s3 / NM).toFixed(0) + ', max ' + m3);
dit('p (une statistique) : S1 ' + p(g1).toFixed(3) + ' ; S2 ' + p(g2).toFixed(3) + ' ; S3 ' + p(g3).toFixed(3) + '   (x3 pour corriger)');
const pmin = Math.min(p(g1), p(g2), p(g3)) * 3;
dit('p corrige minimal : ' + Math.min(1, pmin).toFixed(3) + (pmin < 0.01 ? '  -> SIGNALE' : '  -> rien de signale'));
dit('Duree : ' + Math.round((Date.now() - t0) / 1000) + ' s');
fs.writeFileSync(path.join(here, 'c3t_out.txt'), log.join('\n') + '\n');
