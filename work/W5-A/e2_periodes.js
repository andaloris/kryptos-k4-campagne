// W5-A, complement de la session principale : verification de l'exclusion E2 du brief pour TOUTES les periodes 1 a 52.
// (Le sous-agent W5-A n'a trouve aucun programme conserve pour E2 au-dela de la periode 16.)
// E2 : cle periodique simple (Vigenere C-P, Beaufort C+P, Variante P-C), alphabet standard ou KRYPTOS, lettre claire i
// en face de la lettre chiffree i. Test exact : deux positions connues de meme residu modulo p doivent donner la meme
// lettre de cle. La Variante P-C est coherente exactement quand C-P l'est (cle opposee) : 4 flux couvrent les 6 formes.
// Usage : node e2_periodes.js      Lit : rien.      Ecrit : e2_periodes_out.txt
'use strict';
const fs = require('fs'), path = require('path');
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const CTRL = 'INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE';
const ALPH = { standard: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRYPTOS: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
const CRIBS = [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']];
const pos = [], pl = [];
for (const [p0, w] of CRIBS) for (let j = 0; j < w.length; j++) { pos.push(p0 + j); pl.push(w[j]); }
const FLUX = [['standard', -1, 'standard C-P'], ['standard', 1, 'standard C+P'], ['KRYPTOS', -1, 'KRYPTOS C-P'], ['KRYPTOS', 1, 'KRYPTOS C+P']];

// Rend, pour un chiffre, la liste des (periode, flux) coherents et le nombre de contraintes par periode.
function analyse(ct) {
  const res = [];
  for (let p = 1; p <= 52; p++) {
    const classes = new Set(pos.map(x => x % p)).size;
    const contraintes = 24 - classes; // nombre d'egalites independantes imposees par la periode
    const ok = [];
    for (const [an, sg, nom] of FLUX) {
      const A = ALPH[an]; const cle = new Map(); let bon = true;
      for (let j = 0; j < 24 && bon; j++) {
        const v = ((A.indexOf(ct[pos[j]]) + sg * A.indexOf(pl[j])) % 26 + 26) % 26;
        const r = pos[j] % p;
        if (cle.has(r)) { if (cle.get(r) !== v) bon = false; } else cle.set(r, v);
      }
      if (bon) ok.push(nom);
    }
    res.push({ p, contraintes, ok });
  }
  return res;
}
function chiffre(clair, p, an, forme, graine) { // forme : 'C-P' (Vigenere), 'C+P' (Beaufort), 'P-C' (Variante)
  const A = ALPH[an]; let s = graine; const cle = [];
  for (let i = 0; i < p; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; cle.push(s % 26); }
  let out = '';
  for (let i = 0; i < clair.length; i++) {
    const P = A.indexOf(clair[i]), k = cle[i % p];
    const c = forme === 'C-P' ? (P + k) % 26 : forme === 'C+P' ? ((k - P) % 26 + 26) % 26 : ((P - k) % 26 + 26) % 26;
    out += A[c];
  }
  return out;
}
const out = [];
out.push('E2 : cle periodique simple, periodes 1 a 52, releve du ' + new Date().toLocaleString('fr-FR'));
out.push('');
out.push('Temoins plantes (la periode plantee doit sortir coherente dans le bon flux) :');
let temoinsOk = 0;
const T = [[48, 'standard', 'C-P', 'standard C-P'], [52, 'KRYPTOS', 'C+P', 'KRYPTOS C+P'], [17, 'KRYPTOS', 'P-C', 'KRYPTOS C-P'], [31, 'standard', 'C+P', 'standard C+P'], [40, 'KRYPTOS', 'C-P', 'KRYPTOS C-P']];
T.forEach(([p, an, forme, flux], n) => {
  const r = analyse(chiffre(CTRL, p, an, forme, 1000 + n));
  const trouve = r[p - 1].ok.includes(flux);
  const autres = r.filter(x => x.contraintes > 0 && x.p !== p && x.ok.length).map(x => x.p + ' (' + x.ok.join(', ') + ')');
  if (trouve) temoinsOk++;
  out.push('  p=' + p + ' ' + an + ' ' + forme + ' : ' + (trouve ? 'RETROUVE' : 'MANQUE') + ' ; autres periodes testables coherentes : ' + (autres.length ? autres.join(' ; ') : 'aucune'));
});
out.push('  -> ' + temoinsOk + '/' + T.length + ' temoins retrouves');
out.push('');
const r = analyse(K4);
out.push('K4 :');
out.push('  periodes sans aucune contrainte (non testables) : ' + (r.filter(x => x.contraintes === 0).map(x => x.p).join(', ') || 'aucune'));
const coh = r.filter(x => x.contraintes > 0 && x.ok.length);
out.push('  periodes testables coherentes avec les 24 lettres connues : ' + (coh.length ? coh.map(x => x.p + ' (' + x.ok.join(', ') + ' ; ' + x.contraintes + ' contrainte' + (x.contraintes > 1 ? 's' : '') + ')').join(' ; ') : 'AUCUNE'));
out.push('  contraintes par periode : ' + r.map(x => x.p + ':' + x.contraintes).join(' '));
out.push('');
out.push(coh.length === 0 && temoinsOk === T.length ? 'Conclusion : E2 CONFIRMEE pour toutes les periodes testables de 1 a 52.' : 'Conclusion : E2 A REVOIR (voir les lignes ci-dessus).');
fs.writeFileSync(path.join(__dirname, 'e2_periodes_out.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
