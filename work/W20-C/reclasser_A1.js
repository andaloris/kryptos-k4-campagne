// W20-C : reclassement des classes A1 "vides et testables" de W13-C après E49-E62.
// Ne lit PAS le chiffré. Lit work/W13-C/triplets_compte.txt, applique la table d'état ci-dessous.
// Usage : node work/W20-C/reclasser_A1.js > work/W20-C/reclasser_A1.txt
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'W13-C', 'triplets_compte.txt'), 'utf8');

// État d'aujourd'hui par multiensemble (plausibilité 2) ; source : K4_BRIEF.md E50-E62.
// C  = couverte dans sa partie testable ; P = couverte en partie (reste vide) ; sinon vide.
const etat = {
  '{AC,AC,M}': ['C', 'E59 C2'],
  '{AC,AC,V}': ['C', 'E58 B1'],
  '{AC,AP,V}': ['C', 'E58 B3'],
  '{AC,GR,M}': ['C', 'E62 (avec AC : v <= 4, peu discriminant)'],
  '{AC,GR,V}': ['C', 'E60 G1'],
  '{AC,M,RK}': ['C', 'E59 C3 (un ordre), E62 (3 places du masque ; v <= 4)'],
  '{AC,M,V}': ['C', 'E50 lot 1 + E59 C4 (ordre AC,M,V seulement p 1-3 ; faible p >= 5, L > 25)'],
  '{AC,RK,V}': ['C', 'E58 B2'],
  '{AC,V,V}': ['C', 'E57 A1'],
  '{AP,AP,V}': ['C', 'E58 B4'],
  '{AP,GR,V}': ['C', 'E60 G2'],
  '{AP,RK,V}': ['C', 'E58 B5'],
  '{AP,V,V}': ['C', 'E57 A2 (lags 1-5 seulement testables)'],
  '{G,V,V}': ['C', 'E57 A3 (q = p1 ou p2)'],
  '{GR,GR,M}': ['C', 'E62'],
  '{GR,GR,V}': ['C', 'E60 G4'],
  '{GR,M,RK}': ['C', 'E62'],
  '{GR,RK,V}': ['C', 'E60 G3'],
  '{GR,V,V}': ['C', 'E57 A4'],
  '{M,RK,RK}': ['C', 'E59 C5 + E62'],
  '{M,RK,V}': ['C', 'E50 lot 2 (p 1-7)'],
  '{M,V,V}': ['C', 'E20 (ppcm <= 12) + E59 C1 (9 couples, p1+p2 <= 12)'],
  '{RK,RK,V}': ['C', 'E58 B6'],
  '{RK,V,V}': ['C', 'E53 (55 couples testables)'],
  '{AC,G,M}': ['P', 'E62 flux progressif énuméré (575 formes) ; G à base libre : vide'],
  '{G,GR,M}': ['P', 'E62 idem'],
  '{G,M,RK}': ['P', 'E62 idem'],
};

const lignes = src.split(/\r?\n/).filter(l => l.startsWith('[pl '));
const out = { C: [], P: [], VQG: [], V: [], pl1: [] };
let tri = { C: 0, P: 0, VQG: 0, V: 0, pl1: 0 };
for (const l of lignes) {
  const m = l.match(/^\[pl (\d)\] (\{[^}]+\})\s+u=(\d+) c=(\d+) lfp=(\S+).*ordres \((\d+)\)/);
  if (!m) { console.error('ligne non lue : ' + l); continue; }
  const [, pl, ms, u, c, lfp, n] = m;
  const nb = +n;
  if (pl === '1') { out.pl1.push(ms); tri.pl1 += nb; continue; }
  if (etat[ms]) {
    const k = etat[ms][0];
    out[k].push(`${ms} (${nb} ordres) : ${etat[ms][1]}`);
    tri[k] += nb;
  } else if (ms.includes('QG')) {
    out.VQG.push(`${ms} u=${u} c=${c} lfp=${lfp} (${nb})`); tri.VQG += nb;
  } else {
    out.V.push(`${ms} u=${u} c=${c} lfp=${lfp} (${nb})`); tri.V += nb;
  }
}
const p = s => console.log(s);
p('Reclassement A1 (W20-C) ; base : W13-C/triplets_compte.txt ; table d\'état dans ce script.');
p(`Plausibilité 2 : couvertes ${out.C.length} classes (${tri.C} triplets) ; en partie ${out.P.length} (${tri.P}) ; vides avec QG ${out.VQG.length} (${tri.VQG}) ; vides sans QG ${out.V.length} (${tri.V}).`);
p(`Plausibilité 1 : ${out.pl1.length} classes (${tri.pl1} triplets), aucune couverte depuis W13-C.`);
p('\n== couvertes =='); out.C.forEach(x => p(x));
p('\n== en partie =='); out.P.forEach(x => p(x));
p('\n== vides sans QG =='); out.V.forEach(x => p(x));
p('\n== vides avec QG =='); out.VQG.forEach(x => p(x));
p('\n== plausibilité 1 (vides) =='); p(out.pl1.join(' '));
