// W15-V run_k4.js : K4 et 20 melanges contre le modele a trois etages alignes d = k1[i mod p1] + k2[i mod p2] + s*R[i] (voir lib15.js, plan.md).
// Portee : couples 2 <= p1 <= p2 <= 26 avec ppcm > 24 ; 27 jeux de lettres connues (work/W6-F/jeux.json) ; R = 17 430 fenetres de W6-R ;
//   4 flux x s = +-1 = 8 variantes ; textes = lignes 1 (K4) a 21 de W6-F/melanges.txt (K4 + 20 melanges).
// Pour chaque (jeu, couple) a au moins 1 verification : comptes de systemes coherents pour les 21 textes. A 6 verifications ou plus, chaque
//   systeme coherent (de chaque texte) est lu directement (positions fixees) et note aux quadgrammes.
// Entrees : lib15.js, melanges.txt. Sorties : k4_comptes.tsv (jeu,p1,p2,verifs,K4,m1..m20), k4_lectures.tsv, k4_clairs.txt (K4), k4_fait.txt (reprise),
//   avancement_k4.txt. Reprise : relancer le meme programme (saute les jeux deja finis). Usage : node run_k4.js
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib15.js');
const d = __dirname, W = L.loadWindows();
const textes = L.lireTexte(path.join(d, '..', 'W6-F', 'melanges.txt')).slice(0, 21);
if (textes[0] !== L.J.K4 || textes.length !== 21) throw new Error('melanges.txt');
const couples = L.couples(2, 26).filter(([a, b]) => L.lcm(a, b) > 24);
const fait = fs.existsSync(path.join(d, 'k4_fait.txt')) ? new Set(fs.readFileSync(path.join(d, 'k4_fait.txt'), 'utf8').split(/\r?\n/).filter(Boolean)) : new Set();
if (!fait.size) { fs.writeFileSync(path.join(d, 'k4_comptes.tsv'), 'jeu\tp1\tp2\tverifs\tK4\t' + Array.from({ length: 20 }, (_, i) => 'm' + (i + 1)).join('\t') + '\n'); fs.writeFileSync(path.join(d, 'k4_lectures.tsv'), 'jeu\tp1\tp2\tverifs\ttexte\tfenetre\tflux\ts\tfixees\tquad_n\tquad_moy\tstrict_n\tstrict_moy\n'); fs.writeFileSync(path.join(d, 'k4_clairs.txt'), ''); }
const t0 = Date.now();
for (const set of L.J.sets) {
  if (fait.has(String(set.id))) continue;
  const cr = L.cribsDuJeu(set); let comptes = '', lect = '', clairs = '';
  for (const [p1, p2] of couples) {
    const P = L.prep(cr, p1, p2); if (P.checks === 0) continue;
    const res = L.runCell(P, textes, W, P.checks >= 6 ? 20000 : 0);
    comptes += [set.id, p1, p2, P.checks, ...res.counts].join('\t') + '\n';
    if (P.checks >= 6) for (let t = 0; t < 21; t++) for (const h of res.hits[t]) {
      const R = W.RW[h[1] >> 1].subarray(h[0] * 97, h[0] * 97 + 97), pl = L.lire(P, textes[t], h[1], h[2], R, set.delta), sc = L.score(pl);
      let fx = 0; for (const ch of pl) if (ch !== '?') fx++;
      lect += [set.id, p1, p2, P.checks, t, h[0], h[1], h[2], fx, sc.n, sc.mean === null ? '' : sc.mean.toFixed(3), sc.nStrict, sc.meanStrict === null ? '' : sc.meanStrict.toFixed(3)].join('\t') + '\n';
      if (t === 0) clairs += 'jeu ' + set.id + ' (' + p1 + ',' + p2 + ') verif ' + P.checks + ' fenetre ' + W.wins[h[0]].nom + '@' + W.wins[h[0]].off + ' ' + L.FLUXNOM[h[1]] + ' s=' + h[2] + ' fixees ' + fx + '\n  ' + pl + '\n';
    }
  }
  fs.appendFileSync(path.join(d, 'k4_comptes.tsv'), comptes); fs.appendFileSync(path.join(d, 'k4_lectures.tsv'), lect); fs.appendFileSync(path.join(d, 'k4_clairs.txt'), clairs);
  fs.appendFileSync(path.join(d, 'k4_fait.txt'), set.id + '\n');
  fs.writeFileSync(path.join(d, 'avancement_k4.txt'), (set.id + 1) + ' 27 jeux de lettres connues\n');
  console.log('jeu ' + set.id + ' fini, ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
}
fs.writeFileSync(path.join(d, 'avancement_k4.txt'), '27 27 jeux de lettres connues\n'); console.log('FINI');
