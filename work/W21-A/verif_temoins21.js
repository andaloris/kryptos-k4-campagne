// W21-A verif_temoins21.js : VERIFICATEUR des temoins plantes de B6, G3, G4 (code a part ; recalcule lui-meme v attendu via le chiffreur).
// Pour chaque temoin d'un lot de temoins21.json, cherche dans <prefixe>_hits.tsv (sortie de solveur21.exe sur temoins21_<lot>.txt, jeu 26 pour delta +1, jeu 25 pour delta -1)
// le systeme plante (alphabet, forme, p, flux compares par CONTENU : chiffres Gromark, fenetre, signe). "Retrouve" = systeme coherent present, v solveur = v attendu ET clair relu exact
// ('?' = non fixee) aux positions fixees, compare au clair VRAI a l'indice vrai (x >= 63 : x + delta). Les hits du jeu 25 et du jeu 26 sont lus dans le meme fichier, texte par jeu.
// Usage : node verif_temoins21.js <lot> <prefixe du solveur>     Sortie : <prefixe>_verif.txt et ecran.
'use strict';
const fs = require('fs'), path = require('path');
const [LOT, PRE] = process.argv.slice(2);
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'temoins21.json'), 'utf8')).filter(t => t.lot === LOT);
const F = fs.readFileSync(path.join(__dirname, 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
const G = fs.readFileSync(path.join(__dirname, 'gr_flux.txt'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')[1]);
const hits = fs.existsSync(PRE + '_hits.tsv') ? fs.readFileSync(PRE + '_hits.tsv', 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')) : [];
const sg = x => x > 0 ? '+' : '-';
const sigT = (s, R, g) => !s ? null : s.kind === 'RK' ? 'RK' + sg(s.sg) + R.slice(0, 97) : 'GR' + sg(s.sg) + g.slice(0, 97);
const parse = s => { if (s === '-') return null; const m = /^(RK|GR)([+-])(\d+)$/.exec(s); return m[1] === 'RK' ? 'RK' + m[2] + F[+m[3]] : 'GR' + m[2] + G[+m[3]]; };
const out = []; let nT = 0, nF = 0;
for (const t of T) {
  const setId = t.delta === 1 ? 26 : 25; nT++;
  const want = [sigT(t.s1, t.fenetre1, t.gr1), sigT(t.s2, t.fenetre2, t.gr2)].filter(Boolean).sort().join('|');
  const res = hits.filter(h => h[0] === t.id && +h[1] === setId && h[3] === (t.a ? 'KA' : 'std') && h[4] === (t.f ? 'c+p' : 'c-p') && +h[7] === t.p1 && [parse(h[5]), parse(h[6])].filter(Boolean).sort().join('|') === want);
  if (!res.length) { out.push(t.id + '\tMANQUE (v attendu ' + t.v_attendu + ')'); continue; }
  const h = res[0], pl = h[16]; let bad = 0, fixed = 0;
  for (let x = 0; x < 97; x++) if (pl[x] !== '?') { fixed++; const ti = x >= 63 ? x + t.delta : x; if (pl[x] !== t.clair_vrai[ti]) bad++; }
  const rel = bad === 0 && fixed > 0, vok = +h[8] === t.v_attendu;
  if (rel && vok) nF++;
  out.push(t.id + '\t' + (rel && vok ? 'RETROUVE' : 'ECHEC') + '\tdelta ' + t.delta + ' g ' + t.g + ' p ' + t.p1 + ' v attendu ' + t.v_attendu + ' v solveur ' + h[8] + ' lettres fixees ' + fixed + ' erreurs ' + bad + ' (24 connues justes : ' + h[11] + '/' + h[10] + ')');
}
out.push('BILAN ' + LOT + ' : temoins ' + nT + ', retrouves ' + nF);
fs.writeFileSync(PRE + '_verif.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
