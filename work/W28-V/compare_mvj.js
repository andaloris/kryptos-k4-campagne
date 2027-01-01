// compare_mvj.js : session principale, vague 28 (26/12). Compare mon recomptage a part (work/W28-V/mvj/, produit par
// verif_mv_j.js) aux comptes du sous-agent W28-A pour les lots « fenetre » (rk, E50 lot 2) et « Gromark » (gr, E70
// partie 1), jeu par jeu (0 a 24) et texte par texte (K4 et 20 melanges) :
//  (1) lignes « texte, cellules coherentes, v0..v12, v13+ » (16 premieres colonnes des fichiers *_textes.tsv) ;
//  (2) cellules coherentes de K4 : (type, p, tableau, signe, verifications), plus le numero de fenetre W<n> quand
//      les deux fichiers le donnent (lot rk) ; pour gr les numeros de flux ne sont pas compares (ordres differents).
//  (3) cellules de K4 DISTINCTES sur l'ensemble des jeux retires et absentes du jeu 0 (ce que la piste ajoute).
// Usage  : node work/W28-V/compare_mvj.js [dossier des resultats du sous-agent, defaut work/W28-A/res] > compare_mvj.txt
'use strict';
const fs = require('fs'), path = require('path');
const DA = process.argv[2] || 'work/W28-A/res', DM = 'work/W28-V/mvj', TY = 'abcd';
const lit = f => fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t'));
for (const fam of ['RK', 'GR']) { const lo = fam.toLowerCase(); let lig = 0, ecl = 0, jeuxFaits = 0, cel = 0, ecc = 0, manque = [];
  const base = new Set(), nouv = new Map(); let maxv = 0, maxvMel = 0; const exemples = [];
  for (let j = 0; j <= 24; j++) { const fa = path.join(DA, lo + '_j' + j + '_textes.tsv'), fm = path.join(DM, fam + '_j' + j + '_textes.tsv');
    if (!fs.existsSync(fa) || !fs.existsSync(fm)) { manque.push('j' + j + (fs.existsSync(fa) ? '' : ' (agent)') + (fs.existsSync(fm) ? '' : ' (moi)')); continue; } jeuxFaits++;
    const A = new Map(lit(fa).map(f => [f[0], f.slice(1, 16).join(' ')])), M = new Map(lit(fm).map(f => [f[0], f.slice(1, 16).join(' ')]));
    for (const [t, v] of M) { lig++; if (A.get(t) !== v) { ecl++; if (exemples.length < 6) exemples.push('j' + j + ' ' + t + ' : moi [' + v + '] agent [' + A.get(t) + ']'); }
      const h = v.split(' ').slice(1).map(Number); for (let x = h.length - 1; x >= 0; x--) if (h[x] > 0) { if (t === 'K4') maxv = Math.max(maxv, x); else maxvMel = Math.max(maxvMel, x); break; } }
    for (const t of A.keys()) if (!M.has(t)) { ecl++; if (exemples.length < 6) exemples.push('j' + j + ' ' + t + ' absent chez moi'); }
    // cellules de K4
    const fca = path.join(DA, lo + '_j' + j + '_k4cells.tsv'), fcm = path.join(DM, fam + '_j' + j + '_cells.tsv');
    if (fs.existsSync(fca) && fs.existsSync(fcm)) {
      const avecW = fam === 'RK', ka = lit(fca).map(f => (avecW ? f[0] + '|' : '') + [f[1], f[2], f[3], f[4], f[5]].join('|')).sort();
      const km = lit(fcm).filter(f => f[0] === 'K4').map(f => (avecW ? f[1].split('=')[0] + '|' : '') + [TY.indexOf(f[2]), f[3], f[4], f[5], f[6]].join('|')).sort();
      cel += km.length; const sa = ka.join('\n'), sm = km.join('\n'); if (sa !== sm) { ecc++; if (exemples.length < 6) exemples.push('j' + j + ' cellules de K4 : moi ' + km.length + ', agent ' + ka.length + ' ; ex. moi ' + km.slice(0, 2).join(' ; ') + ' / agent ' + ka.slice(0, 2).join(' ; ')); }
      for (const f of lit(fcm).filter(f => f[0] === 'K4')) { const k = [f[1], f[2], f[3], f[4], f[5]].join('|'); if (j === 0) base.add(k); else { if (!nouv.has(k)) nouv.set(k, { v: +f[6], jeux: [] }); nouv.get(k).jeux.push(j); } } } }
  const nv = [...nouv.entries()].filter(([k]) => !base.has(k)), hv = {}; for (const [, o] of nv) hv[o.v] = (hv[o.v] || 0) + 1;
  console.log('LOT ' + fam + ' : jeux compares ' + jeuxFaits + '/25' + (manque.length ? ' (manquent : ' + manque.join(', ') + ')' : ''));
  console.log('  lignes (jeu, texte) comparees : ' + lig + ' ; ecarts : ' + ecl);
  console.log('  listes de cellules de K4 comparees : ' + cel + ' cellules sur ' + jeuxFaits + ' jeux ; jeux en ecart : ' + ecc);
  console.log('  K4 : cellules coherentes au jeu 0 : ' + base.size + ' ; cellules DISTINCTES coherentes sur un jeu retire et pas au jeu 0 : ' + nv.length + ' ; par nombre de verifications ' + JSON.stringify(hv));
  console.log('  nombre maximal de verifications, tous jeux : K4 ' + maxv + ' ; melanges ' + maxvMel);
  for (const e of exemples) console.log('  ECART ' + e); }
