// W13-C — compter_triplets.js
// Ce que fait ce programme : range les 12^3 = 1 728 triplets ordonnés d'étages ALIGNÉS (les 12 étages de
// work/W7-C/carte.md) en classes, par des règles de réduction écrites dans work/W13-C/carte.md (section A1),
// puis donne à chaque classe un état (ÉQUIVALENTE, ATTRIBUÉE, NON TESTABLE, VIDE ET TESTABLE) d'après un décompte
// d'inconnues contre les 24 lettres connues et un nombre attendu de faux positifs.
// Il NE LIT PAS le chiffré K4 et ne fait aucun calcul sur K4 : il ne manipule que des étiquettes d'étages, des
// comptes d'inconnues et la table d'états de la carte W7-C (lue dans work/W7-C/carte.md).
// Lancer (depuis le dossier de la campagne) : node work/W13-C/compter_triplets.js > work/W13-C/triplets_compte.txt
// Durée : moins d'une seconde.
'use strict';
const fs = require('fs');
const path = require('path');

const ST = ['M', 'V', 'Q', 'G', 'AP', 'AC', 'GR', 'RK', 'W', 'GRID', 'QG', 'N'];
const ADD = new Set(['V', 'G', 'GR', 'RK', 'W', 'GRID', 'N', 'N2']); // flux additifs (R2 : commutent sur un même tableau)
const PER = new Set(['M', 'V', 'Q', 'QG']);                          // substitutions périodiques (R1)

// Inconnues libres (en lettres, log26) touchées aux 24 positions connues, au plus petit paramètre réaliste.
// V : p (p >= 3) ; G : p + 1 ; QG : p ; W : L (L >= 3) ; M : 13 lettres claires distinctes (14 côté chiffré) ;
// M : 10 = valeur ÉTALONNÉE sur E20 (M→V testable jusqu à p = 12 par injectivité) ; le compte naïf serait 13.
// AP : 2L lettres claires inconnues (L >= 1) ; AC : 0 (lag énuméré, linéaire si suivi de flux additifs, R4) ;
// GR, RK : 0 (flux énumérés) ; GRID : >= 15 (W7-C) ; N : 24*log26(10) = 17 ; N2 (somme de deux N, 0-18) : 21.7.
const U = { M: 10, V: 3, Q: null, G: 4, AP: 2, AC: 0, GR: 0, RK: 0, W: 3, GRID: 15, QG: 3, N: 17, N2: 21.7 };
// log10 du nombre de configurations énumérées par texte dans la portée usuelle de la campagne.
const S = { M: 0, V: 1.4, Q: 1.4, G: 2.8, AP: 2.0, AC: 2.0, GR: 5.3, RK: 4.2, W: 2.0, GRID: 4.0, QG: 5.8, N: 0, N2: 0 };
const BASE = Math.log10(27 * 8); // 27 jeux de lettres connues x 8 flux (tableaux std/KRYPTOS x formes)
const L26 = Math.log10(26);
// Plausibilité par étage (1-3), justifiée dans carte.md (sources du dossier) ; triplet plafonné à 2.
const PL = { M: 3, V: 3, QG: 2, RK: 2, AC: 2, AP: 2, G: 2, GR: 2, N: 2, W: 1, GRID: 1, Q: 1, N2: 1 };

// --- états des paires, lus dans la carte W7-C ---
const carte = fs.readFileSync(path.join(__dirname, '..', 'W7-C', 'carte.md'), 'utf8');
const pairState = {};
for (const line of carte.split(/\r?\n/)) {
  const m = line.match(/^\|\s*([A-Z]+)→([A-Z]+)\s*\|\s*([^|]+?)\s*\|/);
  if (m) pairState[m[1] + '>' + m[2]] = m[3];
}
if (Object.keys(pairState).length !== 144) throw new Error('carte W7-C : ' + Object.keys(pairState).length + ' paires lues');
function etatPaire(a, b) {
  if (a === 'N2' || b === 'N2') return 'NON TESTABLE';
  return pairState[a + '>' + b];
}

// --- fusions EXACTES de deux étages adjacents (règles F1-F4 de carte.md) ---
function fusion(a, b) {
  if (a === 'M' && b === 'M') return 'M';                       // F1
  if ((a === 'Q' && PER.has(b)) || (b === 'Q' && PER.has(a))) return 'Q'; // F2 (= R1)
  if ((a === 'V' && b === 'QG') || (a === 'QG' && b === 'V') || (a === 'QG' && b === 'QG')) return 'Q'; // F2
  if (a === 'W' && b === 'W') return 'W';                       // F3 (W7-C : W→W)
  if (a === 'N' && b === 'N') return 'N2';                      // F4 (clé de chiffres 0-18)
  return null;
}

function classer(t) {
  const [a, b, c] = t;
  // 1. fusions exactes
  const f1 = fusion(a, b), f2 = fusion(b, c);
  if (f1 && f2) {
    const g = fusion(f1, c);
    if (g) return { etat: 'ÉQUIVALENTE', cle: 'un étage ' + g, regle: 'F (deux fusions)' };
  }
  if (f1 || f2) {
    const pr = f1 ? [f1, c] : [a, f2];
    const g = fusion(pr[0], pr[1]);
    if (g) return { etat: 'ÉQUIVALENTE', cle: 'un étage ' + g, regle: 'F' };
    return { etat: 'ÉQUIVALENTE', cle: 'paire ' + pr.join('→') + ' [' + etatPaire(pr[0], pr[1]) + ']', regle: 'F' };
  }
  // 2. trois clés périodiques libres sur un même tableau : attribuée à W13-S
  if (a === 'V' && b === 'V' && c === 'V') return { etat: 'ATTRIBUÉE W13-S', cle: 'somme {V,V,V}', regle: 'A' };
  // 3. autoclé par le chiffré en dernier (R4) : la paire (a,b) se lit sur D = C ∓ C(i-L)
  if (c === 'AC') {
    const ep = etatPaire(a, b);
    const base = { cle: 'paire ' + a + '→' + b + ' sur D (R4)', regle: 'R4' };
    if (/NON TESTABLE/.test(ep)) return Object.assign(base, { etat: 'NON TESTABLE', note: 'la paire ' + a + '→' + b + ' est déjà non testable' });
    if (/ÉQUIVALENTE/.test(ep)) return Object.assign(base, { etat: 'ÉQUIVALENTE', cle: 'paire (' + a + '∘' + b + ')→AC, voir W7-C', note: ep });
    // sinon : test de la paire rejoué sur D, 96 décalages de plus
    const r = compter([a, b], 2.0);
    return Object.assign(base, r, { etat: r.ok ? 'VIDE ET TESTABLE' : 'NON TESTABLE', note: 'rejouer le test de ' + a + '→' + b + ' (' + ep + ') sur D_L, L = 1..96' });
  }
  // 4. forme canonique : tri à l'intérieur des suites de flux additifs (R2, même tableau)
  const can = canon(t);
  const r = compter(t, 0);
  if (t.includes('Q')) return { etat: 'NON TESTABLE', cle: can, regle: 'Q', note: 'Q (alphabets libres) avec deux autres étages : aucun test du type E3 ne garde de vérification' };
  return Object.assign({ etat: r.ok ? 'VIDE ET TESTABLE' : 'NON TESTABLE', cle: can, regle: 'U' }, r);
}

function canon(t) {
  const out = []; let run = [];
  for (const x of t) {
    if (ADD.has(x)) run.push(x);
    else { if (run.length) out.push(run.sort().join('+')); run = []; out.push(x); }
  }
  if (run.length) out.push(run.sort().join('+'));
  return out.join(' → ');
}

function compter(t, sExtra) {
  // AC non final suivi d'un étage non linéaire (M, Q, QG) : compté comme AP (2 inconnues)
  let u = 0, s = BASE + sExtra;
  t.forEach((x, i) => {
    let ux = U[x];
    if (x === 'AC' && t.slice(i + 1).some(y => y === 'M' || y === 'Q' || y === 'QG')) ux = 2;
    if (ux === null) ux = 24;
    u += ux; s += S[x];
  });
  const c = 24 - u;
  const lfp = s - c * L26;           // log10 des faux positifs attendus sur la portée
  const ok = c >= 4 && lfp <= -1;
  // marge en lettres de clé : combien de rangs de période (V, G, W, QG) on peut ajouter en restant testable
  let marge = 0;
  while (24 - u - (marge + 1) >= 4 && s - (24 - u - (marge + 1)) * L26 <= -1) marge++;
  // plausibilité du triplet (règle P de carte.md) : 2 si un étage du type K1/K2 ou masque (M, V, QG) est présent ET
  // que tous les étages ont une plausibilité propre >= 2 ; sinon 1. Jamais 3 : trois étages, aucune source.
  const pl = (t.some(x => x === 'M' || x === 'V' || x === 'QG') && t.every(x => PL[x] >= 2)) ? 2 : 1;
  return { u: +u.toFixed(1), c: +c.toFixed(1), lfp: +lfp.toFixed(1), ok, marge: ok ? marge : null, pl, s: +s.toFixed(1) };
}

// --- boucle sur les 1 728 triplets ---
// Regroupement : par état et par MULTIENSEMBLE d'étages (l'ordre ne change pas le décompte d'inconnues ; un même
// programme de test couvre les ordres). Les équivalences sont regroupées par paire ou étage cible.
const classes = new Map();
const parEtat = {};
let n = 0;
for (const a of ST) for (const b of ST) for (const c of ST) {
  n++;
  const r = classer([a, b, c]);
  parEtat[r.etat] = (parEtat[r.etat] || 0) + 1;
  const ms = [a, b, c].slice().sort().join(',');
  const k = r.etat === 'ÉQUIVALENTE' ? r.etat + ' | ' + r.cle : r.etat + ' | {' + ms + '}';
  if (!classes.has(k)) classes.set(k, Object.assign({ triplets: [], ms, notes: new Set() }, r));
  const cl = classes.get(k);
  cl.triplets.push(a + '→' + b + '→' + c);
  if (r.note) cl.notes.add(r.note);
  if (r.etat === 'VIDE ET TESTABLE') { // garder le pire cas (le moins testable) et la plus forte plausibilité
    cl.lfp = Math.max(cl.lfp, r.lfp); cl.c = Math.min(cl.c, r.c); cl.u = Math.max(cl.u, r.u); cl.s = Math.max(cl.s, r.s);
    cl.marge = Math.min(cl.marge, r.marge); cl.pl = Math.max(cl.pl, r.pl);
  }
}

console.log("W13-C : décompte des triplets ordonnés d'étages alignés (" + n + ' triplets, 12 étages de W7-C)');
console.log('Paramètres : base log10(27 jeux x 8 flux) = ' + BASE.toFixed(2) + ' ; testable = au moins 4 vérifications ET faux positifs attendus <= 0,1.');
console.log('\n== Triplets par état ==');
for (const [e, k] of Object.entries(parEtat)) console.log(e.padEnd(18) + k);
const parEtatCl = {};
for (const v of classes.values()) parEtatCl[v.etat] = (parEtatCl[v.etat] || 0) + 1;
console.log('\n== Classes par état (ÉQUIVALENTE : par cible ; autres : par multiensemble) ==');
for (const [e, k] of Object.entries(parEtatCl)) console.log(e.padEnd(18) + k);

const eqp = {};
for (const v of classes.values()) if (v.etat === 'ÉQUIVALENTE') {
  const m = v.cle.match(/\[([A-ZÉ ,]+?)(,|\]| :)/);
  const k = v.cle.startsWith('un étage') ? 'un étage' : (m ? m[1].trim() : (v.cle.includes('voir W7-C') ? 'paire (fusion)→AC' : 'autre'));
  eqp[k] = (eqp[k] || 0) + v.triplets.length;
}
console.log("\n== Triplets ÉQUIVALENTS, selon l'état de la cible dans W7-C ==");
for (const [e, k] of Object.entries(eqp)) console.log(e.padEnd(24) + k);

const ntm = {};
for (const v of classes.values()) if (v.etat === 'NON TESTABLE') {
  const k = v.regle === 'Q' ? 'contient Q non fusionné' : v.regle === 'R4' ? 'AC final, paire non testable' :
    (/GRID|N2|(^|,)N(,|$)/.test(v.ms) ? 'contient GRID ou N' : (/(^|,)M(,|$)/.test(v.ms) ? 'contient M (10 inconnues) + autre' : "trop d'inconnues"));
  ntm[k] = (ntm[k] || 0) + v.triplets.length;
}
console.log('\n== Triplets NON TESTABLES, par motif ==');
for (const [e, k] of Object.entries(ntm)) console.log(e.padEnd(36) + k);

const vt = [...classes.values()].filter(v => v.etat === 'VIDE ET TESTABLE').sort((x, y) => y.pl - x.pl || x.ms.localeCompare(y.ms));
let nvt = 0, nvt2 = 0, ncl2 = 0;
for (const v of vt) { nvt += v.triplets.length; if (v.pl === 2) { nvt2 += v.triplets.length; ncl2++; } }
console.log('\n== VIDE ET TESTABLE : ' + nvt + ' triplets en ' + vt.length + ' multiensembles ; plausibilité 2 : ' + nvt2 + ' triplets en ' + ncl2 + ' multiensembles ==');
console.log('(u = inconnues au plus petit paramètre ; c = vérifications ; lfp = log10 faux positifs, pire ordre ; marge = rangs de clé ajoutables)');
for (const v of vt) {
  console.log(`[pl ${v.pl}] {${v.ms}}  u=${v.u} c=${v.c} lfp=${v.lfp} marge=${v.marge} log10(systèmes)=${v.s}  ordres (${v.triplets.length}) : ${v.triplets.join(' ')}`);
  for (const nt of v.notes) console.log('        ' + nt);
}
console.log('\n== ATTRIBUÉE ==');
for (const v of classes.values()) if (v.etat.startsWith('ATTRIB')) console.log(v.cle + ' : ' + v.triplets.join(' '));
console.log('\n== ÉQUIVALENTES (cible : triplets) ==');
for (const v of classes.values()) if (v.etat === 'ÉQUIVALENTE') console.log(v.cle + ' : ' + v.triplets.length);
