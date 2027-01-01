// W22-B verif_temoins22.js : dit, pour chaque temoin plante (chiffreur22.js), si le vrai systeme figure parmi les systemes coherents rendus par w22.exe (lots B, G : <prefixe>_hits.tsv) ou a22.js (lots A : <prefixe>_lectures.tsv).
// Retrouve = meme alphabet, meme forme, memes flux (ensemble non ordonne pour les deux flux), meme periode (ou couple), meme nombre de verifications v que celui calcule par le chiffreur, et g du temoin dans l'ensemble de g de la configuration.
// Lecture : pour chaque lettre fixee par le systeme, comparee au vrai clair (indices vrais) : nombre de lettres fixees, d'erreurs (information, pas un critere).
// Usage : node verif_temoins22.js <lot> <delta +1|-1> <fichier_hits_ou_lectures> [temoins22.json] > sortie.txt
'use strict';
const fs = require('fs');
const [lot, dl, hf, tj] = process.argv.slice(2);
const delta = +dl, W = JSON.parse(fs.readFileSync(tj || 'work/W22-B/temoins/temoins22.json', 'utf8')).filter(t => t.lot === lot && t.delta === delta);
const rows = fs.readFileSync(hf, 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t'));
let GRL = null; if (lot === 'G1' || lot === 'G2') GRL = fs.readFileSync('work/W22-B/gr_flux.txt', 'utf8').split(/\r?\n/).filter(x => x.length > 97).map(l => l.split('\t')[1]);
const inG = (gs, g) => gs.split(',').some(r => { const [a, b] = r.split('-').map(Number); return b === undefined ? g === a : (g >= a && g <= b); });
const specStr = (s) => { if (s.kind === 'GR') return 'GR' + (s.sg > 0 ? '+' : '-') + GRL.indexOf(s.digits.join('')); return s.kind + (s.sg > 0 ? '+' : '-') + (s.kind === 'RK' ? s.w : s.L); };
let nok = 0, nt = 0, ntest = 0, ntestok = 0;
for (const w of W) {
  nt++; let found = null, nmis = 0, nfix = 0;
  for (const r of rows) {
    if (lot.startsWith('A')) {
      // lot jeu texte p1 p2 L g f sigma verifs fixees ... clair id
      if (r[16] !== w.id) continue;
      if (+r[3] !== w.p1 || +r[4] !== w.p2 || r[5] !== 'L' + w.s1.L || +r[7] !== 2 * w.a + w.f || +r[8] !== w.s1.sg || +r[9] !== w.expV) continue;
      if (!inG(r[6], w.g) && !(r[6] === '-' && lot === 'A2')) continue; found = r; break;
    } else {
      if (r[0] !== w.id) continue;
      if (r[3] !== (w.a === 0 ? 'std' : 'KA') || r[4] !== (w.f === 0 ? 'c-p' : 'c+p') || +r[7] !== w.p || +r[8] !== w.expV) continue;
      const a = [specStr(w.s1), specStr(w.s2)].sort().join('|'), b = [r[5], r[6]].sort().join('|'); if (a !== b) continue;
      if (!(r[17] === 'sans effet' || inG(r[17], w.g))) continue; found = r; break;
    }
  }
  let rd = '';
  if (found) { const pl = lot.startsWith('A') ? found[15] : found[16]; for (let i = 0; i < pl.length; i++) if (pl[i] !== '?') { nfix++; if (pl[i] !== w.plain[i]) nmis++; } rd = ' ; lettres fixees ' + nfix + ', erreurs de lecture ' + nmis; }
  if (found) nok++; if (w.expV >= 6) { ntest++; if (found) ntestok++; }
  console.log(w.id + '\t' + (found ? 'RETROUVE' : 'NON RETROUVE') + '\tdelta ' + w.delta + ' g ' + w.g + ' v attendu ' + w.expV + (w.expV >= 6 ? ' (testable)' : ' (non testable)') + rd);
}
console.log('BILAN ' + lot + ' delta ' + delta + ' : retrouves ' + nok + '/' + nt + ' ; testables ' + ntestok + '/' + ntest);
