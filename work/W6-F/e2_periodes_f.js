// W6-F famille F2 : E2 (cle periodique simple, periodes 1-52, 4 flux) rejouee sur les 27 jeux de lettres connues.
// Adapte de work/W5-A/e2_periodes.js : meme test exact (deux positions connues de meme residu donnent la meme lettre de cle) ;
// seule change la liste des couples connus (jeux.json) et l'indice du bloc 2 (decale de delta dans les jeux 25, 26).
// Lit : jeux.json, melanges.txt, temoins.json.  Ecrit : f2_out.txt (resume), f2_data.json (detail).
// Lancer : node e2_periodes_f.js [nombre_de_melanges=200]
'use strict';
const fs = require('fs'), path = require('path');
const J = JSON.parse(fs.readFileSync(path.join(__dirname, 'jeux.json'), 'utf8'));
const ALPH = { standard: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRYPTOS: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
const FLUX = [['standard', -1, 'std C-P'], ['standard', 1, 'std C+P'], ['KRYPTOS', -1, 'KRY C-P'], ['KRYPTOS', 1, 'KRY C+P']];
// couples d'un jeu : [{idx (indice de cle), p, pos}]
function couples(set) {
  const out = [];
  J.pairs.forEach((pr, k) => { if (k === set.remove) return; out.push({ idx: pr.pos >= 63 ? pr.pos + set.delta : pr.pos, p: pr.p, pos: pr.pos }); });
  return out;
}
// rend la liste des systemes coherents : [p, flux, contraintes]
function analyse(ct, set) {
  const cs = couples(set), res = [];
  for (let p = 1; p <= 52; p++) {
    const classes = new Set(cs.map(c => c.idx % p)).size, contr = cs.length - classes;
    if (contr < 1) continue; // non testable
    FLUX.forEach(([an, sg], f) => {
      const A = ALPH[an], cle = new Map(); let bon = true;
      for (const c of cs) {
        const v = ((A.indexOf(ct[c.pos]) + sg * A.indexOf(c.p)) % 26 + 26) % 26, r = c.idx % p;
        if (cle.has(r)) { if (cle.get(r) !== v) { bon = false; break; } } else cle.set(r, v);
      }
      if (bon) res.push([p, f, contr]);
    });
  }
  return res;
}
function ntest(set) { let n = 0; const cs = couples(set); for (let p = 1; p <= 52; p++) if (cs.length - new Set(cs.map(c => c.idx % p)).size >= 1) n += 4; return n; }
const out = [];
const log = s => { out.push(s); console.log(s); };
// ---- temoins
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'temoins.json'), 'utf8')).filter(t => t.famille === 'F2');
let ok = 0;
for (const t of T) {
  const bonset = J.sets[t.vrai.jeu], hb = analyse(t.ct, bonset), h0 = analyse(t.ct, J.sets[0]);
  const fl = FLUX.findIndex(f => f[2] === (t.params.alpha === 'STD' ? 'std ' : 'KRY ') + t.params.forme);
  const want = hb.filter(h => h[0] === t.params.p && h[1] === fl), want0 = h0.filter(h => h[0] === t.params.p && h[1] === fl);
  const retrouve = want.length > 0; if (retrouve) ok++;
  log('TEMOIN ' + t.id + ' (' + t.erreur + ', p=' + t.params.p + ' ' + t.params.alpha + ' ' + t.params.forme + ') bon jeu ' + t.vrai.jeu + ' : ' + (retrouve ? 'RETROUVE' : 'MANQUE') + ' (contraintes ' + (want[0] ? want[0][2] : '-') + ') ; sous la base : ' + (want0.length ? 'trouve aussi' : 'non trouve') + ' ; autres coherents sous le bon jeu : ' + hb.filter(h => !(h[0] === t.params.p && h[1] === fl)).length);
}
log('TEMOINS : ' + ok + '/' + T.length + ' retrouves sous le bon jeu');
if (ok < T.length) { log('ECHEC des temoins : on s\'arrete.'); fs.writeFileSync(path.join(__dirname, 'f2_out.txt'), out.join('\n') + '\n'); process.exit(1); }
// ---- K4 + melanges
const nm = +(process.argv[2] || 200);
const L = fs.readFileSync(path.join(__dirname, 'melanges.txt'), 'utf8').split('\n').filter(x => x).slice(0, 1 + nm);
const data = []; // par chiffre : par jeu : liste
L.forEach(ct => data.push(J.sets.map(s => analyse(ct, s))));
// stats par chiffre : H = nombre de systemes coherents (tous jeux), H2 = contraintes>=2, H3 = >=3, Mx = contraintes max
function stat(d, jeux) { let H = 0, H2 = 0, H3 = 0, Mx = 0; d.forEach((h, j) => { if (jeux && !jeux.includes(j)) return; h.forEach(x => { H++; if (x[2] >= 2) H2++; if (x[2] >= 3) H3++; if (x[2] > Mx) Mx = x[2]; }); }); return { H, H2, H3, Mx }; }
const groups = { 'tous les jeux': null, 'base seule (0)': [0], 'retraits (1-24)': Array.from({ length: 24 }, (_, i) => i + 1), 'decalages (25-26)': [25, 26] };
log('');
log('essais par chiffre : ' + J.sets.reduce((a, s) => a + ntest(s), 0) + ' (jeu, p, flux) testables ; melanges : ' + nm);
for (const [g, js] of Object.entries(groups)) {
  const sk = stat(data[0], js), sm = data.slice(1).map(d => stat(d, js));
  const rank = key => 1 + sm.filter(x => x[key] >= sk[key]).length; // rang de K4 (1 = plus eleve ou ex aequo en tete) parmi 1+nm
  const mean = key => (sm.reduce((a, x) => a + x[key], 0) / sm.length).toFixed(2), max = key => Math.max.apply(null, sm.map(x => x[key]));
  log('[' + g + '] K4 : H=' + sk.H + ' H(c>=2)=' + sk.H2 + ' H(c>=3)=' + sk.H3 + ' cmax=' + sk.Mx + ' | melanges moy H=' + mean('H') + ' H2=' + mean('H2') + ' H3=' + mean('H3') + ' max H=' + max('H') + ' H2=' + max('H2') + ' H3=' + max('H3') + ' cmax=' + max('Mx') + ' | rang K4 (sur ' + (nm + 1) + ', 1=le plus haut) H:' + rank('H') + ' H2:' + rank('H2') + ' H3:' + rank('H3') + ' cmax:' + rank('Mx'));
}
log('');
log('K4, systemes coherents par jeu (p flux contraintes) :');
data[0].forEach((h, j) => { if (h.length) log('  jeu ' + j + ' [' + J.sets[j].desc + '] : ' + h.map(x => x[0] + ' ' + FLUX[x[1]][2] + ' c' + x[2]).join(' ; ')); });
log('K4 : jeux sans aucun systeme coherent : ' + data[0].map((h, j) => h.length ? null : j).filter(x => x !== null).length + ' sur 27');
fs.writeFileSync(path.join(__dirname, 'f2_out.txt'), out.join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'f2_data.json'), JSON.stringify(data));
