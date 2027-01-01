// W10-V reprise_E31/testA2.js -- reprise de E31 A (clé qui repart à chaque mot du clair) en ajoutant BERLINCLOCK d'un
// seul mot. Dérivé de testA_copie.js (copie de work/W6-G/testA.js) : même modèle, même portée (L 1-12, début s 1-22 du mot
// qui porte EAST, 8 flux = alphabet clair x alphabet chiffre dans {std, KRYPTOS} x {C-P, C+P}), quatre découpages :
//   E2B2 EAST|NORTHEAST + BERLIN|CLOCK   (ancien)      E1B2 EASTNORTHEAST + BERLIN|CLOCK (ancien)
//   E2B1 EAST|NORTHEAST + BERLINCLOCK    (nouveau)     E1B1 EASTNORTHEAST + BERLINCLOCK  (nouveau)
// Jeux : les 27 de work/W6-F/jeux.json ; un jeu retire un couple connu (remove) ; delta (bloc 2 décalé) est sans effet ici :
//   l'indice de clé est la place dans le mot, indépendante de la position absolue (comme W6-G) ; calculé quand même.
// Cohérent = toutes les lettres connues d'une même classe d'indice de clé donnent la même valeur (test exact, déficit 0).
// Clair fixé : seules les lettres du mot portant EAST placées avant 21 (début s) dont la classe est touchée ; les autres
//   frontières de mots sont inconnues. Note = moyenne des quadgrammes entièrement fixés contenant une lettre hors cribs.
// Lancer : node testA2.js <sortie_prefixe> <fichier1> [fichier2 ...]   (lignes « nom<TAB>chiffre97 » ou chiffre seul :
//   alors nom = ligne<n>). Écrit <prefixe>_comptes.tsv (nom, jeu, découpage, n_coherents, c_max, meilleure_note, clair)
//   et <prefixe>_detail.txt (chaque système cohérent). Lit ../../W6-F/jeux.json, ../../W2-P4/quadgrams.txt.
'use strict';
const fs = require('fs'), path = require('path');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const jeux = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'W6-F', 'jeux.json'), 'utf8'));
const PAIRS = jeux.pairs, SETS = jeux.sets;
// quadgrammes
const Q = new Map(); let tot = 0;
for (const l of fs.readFileSync(path.join(__dirname, '..', '..', 'W2-P4', 'quadgrams.txt'), 'utf8').split(/\r?\n/)) {
  const f = l.split(/\s+/); if (f.length < 2 || f[0].length !== 4) continue; const n = +f[1]; Q.set(f[0], n); tot += n;
}
const FLOOR = Math.log10(0.01 / tot); const qs = g => Q.has(g) ? Math.log10(Q.get(g) / tot) : FLOOR;
// découpage -> pour chaque position connue, indice dans le mot ; s = début (0-idx) du mot portant EAST
function wordIndex(pos, s, eastOne, berlinOne) {
  if (pos <= 24) return pos - s;                         // EAST... (mot commençant en s)
  if (pos <= 33) return eastOne ? pos - s : pos - 25;    // NORTHEAST
  if (pos <= 68) return pos - 63;                        // BERLIN
  return berlinOne ? pos - 63 : pos - 69;                // CLOCK
}
const SEGS = [['E2B2', 0, 0], ['E1B2', 1, 0], ['E2B1', 0, 1], ['E1B1', 1, 1]];
function run(name, ct, rows, det) {
  for (const set of SETS) {
    const pairs = PAIRS.filter((q, k) => k !== set.remove);
    for (const [sg, eOne, bOne] of SEGS) {
      let n = 0, cmax = -1, best = null;
      for (let s = 0; s <= 21; s++) for (let L = 1; L <= 12; L++) for (let ap = 0; ap < 2; ap++) for (let ac = 0; ac < 2; ac++) for (let fl = 0; fl < 2; fl++) {
        const key = new Map(); let ok = true;
        for (const q of pairs) {
          const pi = AL[ap].indexOf(q.p), ci = AL[ac].indexOf(ct[q.pos]);
          const k = (((fl ? ci + pi : ci - pi) % 26) + 26) % 26, cl = wordIndex(q.pos, s, eOne, bOne) % L;
          if (key.has(cl)) { if (key.get(cl) !== k) { ok = false; break; } } else key.set(cl, k);
        }
        if (!ok) continue;
        n++; const c = pairs.length - key.size; if (c > cmax) cmax = c;
        // clair fixé : lettres s..20 du mot portant EAST + les 24 connues
        let pt = '';
        for (let i = 0; i < 97; i++) {
          const known = pairs.find(q => q.pos === i);
          if (known) { pt += known.p; continue; }
          if (i >= s && i < 21 && key.has((i - s) % L)) {
            const k = key.get((i - s) % L), ci = AL[ac].indexOf(ct[i]);
            const pi = ((fl ? k - ci : ci - k) % 26 + 26) % 26; pt += AL[ap][pi];
          } else pt += '.';
        }
        let sum = 0, nq = 0;
        for (let i = 0; i + 4 <= 97; i++) { const g = pt.substr(i, 4); if (g.includes('.')) continue;
          let free = false; for (let j = i; j < i + 4; j++) if (!pairs.some(q => q.pos === j)) free = true;
          if (free) { sum += qs(g); nq++; } }
        const note = nq ? sum / nq : -99;
        const tag = `${name}\tjeu${set.id}\t${sg}\tdebut=${s + 1}(1-idx)\tL=${L}\tflux=p${ap}c${ac}${fl ? '+' : '-'}\tc=${c}\tnq=${nq}\tnote=${note.toFixed(3)}\t${pt}`;
        det.push(tag);
        if (!best || note > best.note) best = { note, pt, nq };
      }
      rows.push([name, 'jeu' + set.id, sg, n, cmax, best ? best.note.toFixed(3) + '(nq=' + best.nq + ')' : '-', best ? best.pt : ''].join('\t'));
    }
  }
}
const pre = process.argv[2]; const rows = [], det = []; let ln = 0;
for (const file of process.argv.slice(3)) for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
  const f = line.split('\t'); const ct = f.length > 1 ? f[1] : f[0]; if (!ct || ct.length !== 97) continue; ln++;
  run(f.length > 1 ? f[0] : (ln === 1 && path.basename(file) === 'melanges.txt' ? 'K4' : 'ligne' + ln), ct, rows, det);
}
fs.writeFileSync(pre + '_comptes.tsv', 'nom\tjeu\tdecoupage\tn_coherents\tc_max\tmeilleure_note\tclair\n' + rows.join('\n') + '\n');
fs.writeFileSync(pre + '_detail.txt', det.join('\n') + '\n');
console.log(`${new Date().toString()} : ${ln} textes, ${SETS.length} jeux, 4 decoupages x 4224 systemes`);
