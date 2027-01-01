// W10-V chiffre_E43.js -- chiffreur de la partie D2 de E43 (tableau à alphabet mot-clé + clé non périodique), écrit
// d'après le TEXTE du brief (E43) et de results/W9-D.md seulement.
// Dispositions (5) : QIII (A des deux côtés), QI-std / QI-KRY (clair dans A, chiffre dans s), QII-std / QII-KRY
//   (clair dans s, chiffre dans A). Chiffrement : c = Cside[ idx_Pside(P) + k_i ].
// Clés : (a) autoclé claire, retard L : k_i = idx_Cside(P_{i-L}) ; (b) autoclé chiffrée : k_i = idx_Cside(C_{i-L}) ;
//   les L premières lettres utilisent une amorce libre. (c) progressive : k_i = base[i mod p] + d * floor(i / p).
// Constante d'indicateur (option) : k_i += ind (lecture ACA : lettre de clé placée sous l'indicateur du clair).
// Lancer : node chiffre_E43.js -> temoins_E43.txt, secrets_E43.txt.  Lit : ../W4-G/clairs.txt, ../W9-L/mots.txt.
'use strict';
const fs = require('fs');
const L = require('./lib.js');
function sides(lay, A) {
  if (lay === 'QIII') return [A, A];
  if (lay === 'QI-std') return [A, L.STD]; if (lay === 'QI-KRY') return [A, L.KRY];
  if (lay === 'QII-std') return [L.STD, A]; return [L.KRY, A];
}
function enc(pt, lay, A, keyMode, par) {
  const [P, C] = sides(lay, A); let ct = '';
  for (let i = 0; i < pt.length; i++) {
    let k;
    if (keyMode === 'progressive') k = par.base[i % par.p] + par.d * Math.floor(i / par.p);
    else if (i < par.lag) k = par.primer[i];
    else k = C.indexOf(keyMode === 'autoclair' ? pt[i - par.lag] : ct[i - par.lag]);
    k += par.ind || 0;
    ct += C[L.mod(P.indexOf(pt[i]) + k, 26)];
  }
  return ct;
}
function dec(ct, lay, A, keyMode, par) {
  const [P, C] = sides(lay, A); let pt = '';
  for (let i = 0; i < ct.length; i++) {
    let k;
    if (keyMode === 'progressive') k = par.base[i % par.p] + par.d * Math.floor(i / par.p);
    else if (i < par.lag) k = par.primer[i];
    else k = C.indexOf(keyMode === 'autoclair' ? pt[i - par.lag] : ct[i - par.lag]);
    k += par.ind || 0;
    pt += P[L.mod(C.indexOf(ct[i]) - k, 26)];
  }
  return pt;
}
module.exports = { enc, dec };
if (require.main === module) {
  const r = L.rng(4301);
  const mots = fs.readFileSync(__dirname + '/../W9-L/mots.txt', 'utf8').split(/\r?\n/).map(l => l.split('\t')[0]).filter(w => /^[A-Z]{6,11}$/.test(w));
  const pick = () => mots[Math.floor(r() * mots.length)];
  const rk = n => { const k = []; for (let j = 0; j < n; j++) k.push(Math.floor(r() * 26)); return k; };
  const cl = L.clairs(); const out = [], sec = [];
  const tests = [
    // T1 : (b) autoclé chiffrée, retard 69 (bord), QII-KRY, construction 2, indicateur = KRY('A') = 7
    { nom: 'T1', lay: 'QII-KRY', cons: 2, mode: 'autochiffre', par: { lag: 69, primer: rk(69), ind: 7 }, clair: 0 },
    // T2 : (c) progressive p = 24 (bord), pas d = 25 (bord), QI-std, construction 1, sans indicateur
    { nom: 'T2', lay: 'QI-std', cons: 1, mode: 'progressive', par: { p: 24, d: 25, base: rk(24) }, clair: 3 },
    // T3 (supplémentaire, hors compte) : (a) autoclé claire, retard 7, QIII, construction 1, sans indicateur
    { nom: 'T3sup', lay: 'QIII', cons: 1, mode: 'autoclair', par: { lag: 7, primer: rk(7) }, clair: 4 },
  ];
  for (const t of tests) {
    const w = pick(); const A = t.cons === 1 ? L.kwAlpha1(w) : L.kwAlpha2(w); const pt = cl[t.clair];
    const ct = enc(pt, t.lay, A, t.mode, t.par);
    if (dec(ct, t.lay, A, t.mode, t.par) !== pt) throw 'aller-retour ' + t.nom;
    out.push(ct);
    sec.push(`${t.nom} ${t.lay} ${t.mode} mot=${w} construction${t.cons} A=${A} ${JSON.stringify(t.par)} clair#${t.clair + 1}`);
  }
  fs.writeFileSync(__dirname + '/temoins_E43.txt', out.join('\n') + '\n');
  fs.writeFileSync(__dirname + '/secrets_E43.txt', `ecrit ${new Date().toString()}\n` + sec.join('\n') + '\n');
  console.log(sec.join('\n'));
}
