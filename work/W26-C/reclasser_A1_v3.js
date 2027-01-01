// W26-C : reclassement des classes A1 (trois étages alignés) après E69-E83, version 3 de la carte.
// Rôle   : applique une table d'état (écrite ci-dessous, sources = K4_BRIEF.md E50-E83) aux 151 multiensembles
//          « vides et testables » de W13-C, et redonne le décompte par état. NE LIT PAS le chiffré, aucun texte.
// Usage  : node work/W26-C/reclasser_A1_v3.js > work/W26-C/reclasser_A1_v3.txt
// Entrée : work/W13-C/triplets_compte.txt (lignes « [pl n] {..} u= c= lfp= ... ordres (k) »).
// Sortie : texte sur la sortie standard (décompte, puis liste par état).
// États  : CT = couverte là où testable (COUVERTE-T de la v2) ; P = partielle (reste vide dit) ; sinon VIDE.
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'W13-C', 'triplets_compte.txt'), 'utf8');

// Plausibilité 2 : table de la v2 (reclasser_A1.js de W20-C), mise à jour.
const etat = {
  // --- inchangées depuis la v2 (couvertes là où testables) ---
  '{AC,AC,M}': ['CT', 'E59 C2 ; D1 : E79 ({AC,AC})'],
  '{AC,AC,V}': ['CT', 'E58 B1 ; D1 : E74'],
  '{AC,AP,V}': ['CT', 'E58 B3 ; D1 : E74'],
  '{AC,GR,M}': ['CT', 'E62 (v <= 4) ; D1 : E79'],
  '{AC,GR,V}': ['CT', 'E60 G1 ; D1 : E74'],
  '{AC,M,RK}': ['CT', 'E59 C3 (un ordre), E62 ; D1 : E79'],
  '{AC,M,V}': ['CT', 'E50 lot 1 + E59 C4 (AC,M,V p 1-3 seulement) ; D1 PARTIEL (voir trous T3, T4)'],
  '{AC,RK,V}': ['CT', 'E58 B2 ; D1 : E74 ; D7 : E71 T3a\' (AC en dernier)'],
  '{AC,V,V}': ['CT', 'E57 A1 ; D1 : E74 ; D7 : E71 T2b'],
  '{AP,AP,V}': ['CT', 'E58 B4 ; D1 : E74'],
  '{AP,GR,V}': ['CT', 'E60 G2 ; D1 : E74'],
  '{AP,RK,V}': ['CT', 'E58 B5 ; D1 : E74'],
  '{AP,V,V}': ['CT', 'E57 A2 (décalages 1-5) ; D1 : E74'],
  '{G,V,V}': ['CT', 'E57 A3 ; E78 P2a (troisième période) ; D1 : E69, E83 ; D7 : E71 T2a'],
  '{GR,GR,M}': ['CT', 'E62 ; D1 : E70'],
  '{GR,GR,V}': ['CT', 'E60 G4 ; D1 : E69'],
  '{GR,M,RK}': ['CT', 'E62 ; D1 : E70'],
  '{GR,RK,V}': ['CT', 'E60 G3 ; D1 : E69'],
  '{GR,V,V}': ['CT', 'E57 A4 ; D1 : E69 ; D7 : E71 T2c (K4 seul)'],
  '{M,RK,RK}': ['CT', 'E59 C5 + E62 ; D1 : E70'],
  '{M,RK,V}': ['CT', 'E50 lot 2 (p 1-7) ; D1 : E70 ; cellules p 6-7 fermées par lecture E73'],
  '{M,V,V}': ['CT', 'E20 + E59 C1 (27 jeux)'],
  '{RK,RK,V}': ['CT', 'E58 B6 ; D1 : E69 ; D7 : E71 T3a, T3b'],
  '{RK,V,V}': ['CT', 'E53 (27 jeux) ; D7 : E71 T1'],
  // --- changées par les vagues 21-25 ---
  '{GR,M,V}': ['CT', 'E70 (p 1-7 ; p 6-7 non discriminant, fermé par lecture E73)'],
  '{AP,M,V}': ['CT', 'E72 X2 avec clé libre p 1-7 (côté clair seulement) : K4 0-3 vérif., NON DISCRIMINANT ; faible'],
  '{AC,AP,M}': ['CT', 'E72 (3e étage AC, sauf X3) + E77 lot A (X1) : 0-2 vérif., NON DISCRIMINANT ; faible'],
  '{AP,AP,M}': ['CT', 'E72 (second AP) : NON DISCRIMINANT ; faible'],
  '{AP,GR,M}': ['CT', 'E72 + E77 lot D (X1 : mort décalages 1-6, places a, b)'],
  '{AP,M,RK}': ['CT', 'E72 + E77 lot B (X1 : mort décalages 1-6, places a, b)'],
  '{AP,G,M}': ['P', 'E72 (PG 575 formes) + E77 lot C (G libre, X1 seul, <= 1 vérif.) ; G libre en X2-X4 : vide'],
  '{AC,G,V}': ['CT', 'E75 C1'],
  '{AP,G,V}': ['CT', 'E75 C2'],
  '{G,GR,V}': ['CT', 'E75 C5 (NON DISCRIMINANT, ~2 systèmes attendus par texte)'],
  '{G,RK,V}': ['CT', 'E75 C4'],
  '{G,G,V}': ['P', 'E75 C3 et E78 P2b (deux clés + deux pas, ou une clé + deux pas) ; troisième clé libre : E49, rang plein'],
  '{G,M,V}': ['CT', 'E78 P1 (p 1-7 mort ; 8-12 NON DISCRIMINANT)'],
  '{AC,G,M}': ['P', 'E62 PG (575) ; E78 P1 = paire {G,M} sans flux ; G libre + masque + AC : vide'],
  '{G,GR,M}': ['P', 'E62 PG ; G libre + masque + Gromark : vide'],
  '{G,M,RK}': ['P', 'E62 PG ; G libre + masque + fenêtre : vide'],
};
// Plausibilité 1 : classes de trois flux couvertes par E80 (P2, constante libre c en plus) et E83 P3 (RGG).
const etat1 = {
  '{AC,AC,AC}': 'E80 AAA mort ; D1 E83', '{AC,AC,RK}': 'E80 AAR mort ; D1 E83', '{AC,AC,GR}': 'E80 AAG mort ; D1 E83 (ND)',
  '{AC,RK,RK}': 'E80 ARR NON DISCRIMINANT (décalages >= 65)', '{AC,GR,RK}': 'E80 ARG NON DISCRIMINANT',
  '{AC,GR,GR}': 'E80 AGG NON DISCRIMINANT', '{RK,RK,RK}': 'E80 RRR mort ; D1 E83', '{GR,RK,RK}': 'E80 RRG mort ; D1 E83',
  '{GR,GR,RK}': 'E83 P3 RGG mort (jeu de base, K4 + 5 mélanges)',
};

const lignes = src.split(/\r?\n/).filter(l => l.startsWith('[pl '));
const out = { CT: [], P: [], VQG: [], V: [], pl1C: [], pl1V: [] };
const tri = { CT: 0, P: 0, VQG: 0, V: 0, pl1C: 0, pl1V: 0 };
for (const l of lignes) {
  const m = l.match(/^\[pl (\d)\] (\{[^}]+\})\s+u=(\d+) c=(\d+) lfp=(\S+).*ordres \((\d+)\)/);
  if (!m) { console.error('ligne non lue : ' + l); continue; }
  const [, pl, ms, u, c, lfp, n] = m; const nb = +n;
  if (pl === '1') {
    if (etat1[ms]) { out.pl1C.push(`${ms} (${nb}) : ${etat1[ms]}`); tri.pl1C += nb; }
    else { out.pl1V.push(ms); tri.pl1V += nb; }
    continue;
  }
  if (etat[ms]) { const k = etat[ms][0]; out[k].push(`${ms} (${nb} ordres) : ${etat[ms][1]}`); tri[k] += nb; }
  else if (ms.includes('QG')) { out.VQG.push(`${ms} u=${u} c=${c} lfp=${lfp} (${nb})`); tri.VQG += nb; }
  else { out.V.push(`${ms} u=${u} c=${c} lfp=${lfp} (${nb})`); tri.V += nb; }
}
const p = s => console.log(s);
p('Reclassement A1, carte v3 (W26-C) ; base : W13-C/triplets_compte.txt ; table d\'état dans ce script (sources : brief E50-E83).');
p(`Lignes lues : ${lignes.length} multiensembles.`);
p(`Plausibilité 2 : couvertes là où testables ${out.CT.length} classes (${tri.CT} triplets) ; partielles ${out.P.length} (${tri.P}) ; vides avec QG ${out.VQG.length} (${tri.VQG}) ; vides sans QG ${out.V.length} (${tri.V}).`);
p(`Plausibilité 1 : couvertes là où testables ${out.pl1C.length} classes (${tri.pl1C} triplets) ; vides ${out.pl1V.length} classes (${tri.pl1V} triplets).`);
p(`Total couvertes-T (avec {V,V,V} de E49, 1 triplet) : ${tri.CT + tri.pl1C + 1} triplets ; partielles ${tri.P} ; vides ${tri.VQG + tri.V + tri.pl1V}.`);
p('\n== pl 2, couvertes là où testables =='); out.CT.forEach(x => p(x));
p('\n== pl 2, partielles =='); out.P.forEach(x => p(x));
p('\n== pl 2, vides sans QG =='); out.V.forEach(x => p(x));
p('\n== pl 2, vides avec QG =='); out.VQG.forEach(x => p(x));
p('\n== pl 1, couvertes là où testables =='); out.pl1C.forEach(x => p(x));
p('\n== pl 1, vides =='); p(out.pl1V.join(' '));
