// W7-Q : chiffreur independant (Node) et temoins plantes AVEC erreur pour H2 (Gromark generalisee) et H3 (Quagmire non periodique).
// Lit : ../W3-P7/alphabets.txt (liste de mots-cles).  Ecrit : temoins.json (metadonnees), temoins_h2.txt, temoins_h3.txt (un chiffre par ligne).
// Lancer : node temoins.js
// Erreurs (convention de W6-F) : 'faux' = une lettre chiffree connue changee -> bon jeu = 1+k ;
//   'omise' = chiffre logique de 98 lettres dont la lettre logique 45 est supprimee -> bon jeu 26 ;
//   'ajoutee' = chiffre logique de 96 lettres + une lettre inseree en position physique 50 -> bon jeu 25.
'use strict';
const fs = require('fs'), path = require('path');
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const rev = s => s.split('').reverse().join('');
const ALPH = { STD, STDi: rev(STD), KRY, KRYi: rev(KRY) };
const PLAIN = 'INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE';
if (PLAIN.length !== 97 || PLAIN.substr(21, 13) !== 'EASTNORTHEAST' || PLAIN.substr(63, 11) !== 'BERLINCLOCK') throw new Error('clair invalide');
const mod = (a, n) => ((a % n) + n) % n;
let seed = 424242017;
function rnd(n) { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed % n; }
function perm26() { const a = STD.split(''); for (let i = 25; i > 0; i--) { const j = rnd(i + 1); const t = a[i]; a[i] = a[j]; a[j] = t; } return a.join(''); }
const KNOWN = []; for (const [p0, w] of [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']]) for (let j = 0; j < w.length; j++) KNOWN.push(p0 + j); // positions physiques 0-indexees des 24 lettres

function plainFor(err) { return err === 'omise' ? PLAIN.slice(0, 40) + 'Q' + PLAIN.slice(40) : err === 'ajoutee' ? PLAIN.slice(0, 40) + PLAIN.slice(41) : PLAIN; }
// pour 'faux' : indice logique du couple k = position physique KNOWN[k]. Pour omise/ajoutee : positions physiques, voir ci-dessus.
function physical(ctlog, err) {
  if (err === 'omise') return ctlog.slice(0, 45) + ctlog.slice(46);
  if (err === 'ajoutee') return ctlog.slice(0, 50) + 'Z' + ctlog.slice(50);
  return ctlog;
}
const jeuOf = (err, k) => err === 'faux' ? 1 + k : err === 'omise' ? 26 : 25;

const T = [];
// ---------------- H2 : Gromark generalisee
function stream(rule, b, L, primer, n) { const k = primer.slice(); for (let i = L; i < n; i++) k.push(rule === 'R1' ? (k[i - L] + k[i - L + 1]) % b : (k[i - 1] + k[i - L]) % b); return k; }
function addH2(id, b, L, rule, alph, err, k) {
  const P = plainFor(err), A = ALPH[alph], AC = perm26(), primer = []; for (let i = 0; i < L; i++) primer.push(rnd(b));
  const key = stream(rule, b, L, primer, P.length);
  let C = ''; for (let i = 0; i < P.length; i++) C += AC[(A.indexOf(P[i]) + key[i]) % 26];
  let ct = physical(C, err);
  if (err === 'faux') {
    const pos = KNOWN[k], tk = (A.indexOf(P[pos]) + key[pos]) % 26;
    // lettre chiffree fausse = la lettre d'un AUTRE couple connu dont l'indice differe (conflit garanti dans la base)
    const cand = []; for (const q of KNOWN) { const tq = (A.indexOf(P[q]) + key[q]) % 26; if (tq !== tk) cand.push(AC[tq]); }
    const wrong = cand[rnd(cand.length)];
    ct = ct.slice(0, pos) + wrong + ct.slice(pos + 1);
  }
  if (ct.length !== 97) throw new Error('longueur ' + ct.length);
  T.push({ id, famille: 'H2', b, L, rule, alph, err, k, jeu: jeuOf(err, k), primer: primer.join(','), AC, ct });
}
addH2('H2-1', 13, 5, 'R1', 'KRY', 'faux', 7);
addH2('H2-2', 17, 4, 'R2', 'STDi', 'omise', 0);
addH2('H2-3', 26, 3, 'R1', 'STD', 'ajoutee', 0);
addH2('H2-4', 7, 7, 'R2', 'KRYi', 'faux', 18);
addH2('H2-5', 10, 6, 'R1', 'STD', 'faux', 3);
addH2('H2-6', 3, 13, 'R2', 'KRY', 'omise', 0);
addH2('H2-7', 21, 4, 'R1', 'STDi', 'faux', 23);

// ---------------- H3 : Quagmire non periodique
const words = fs.readFileSync(path.join(__dirname, '..', 'W3-P7', 'alphabets.txt'), 'utf8').split('\n').filter(x => x).map(l => l.split(' '));
function minWindow(shifts) { // plus petite fenetre cyclique de valeurs consecutives contenant toutes les valeurs
  const s = new Set(shifts); let best = 26;
  for (let st = 0; st < 26; st++) { let m = 0; for (const v of s) m = Math.max(m, mod(v - st, 26) + 1); best = Math.min(best, m); }
  return best;
}
function shiftsOf(ctphys, AP, AC, delta) { return KNOWN.map(q => mod(AC.indexOf(ctphys[q]) - AP.indexOf(PLAIN[q]), 26)); }
function addH3(id, type, err, k) {
  for (let tries = 0; tries < 100000; tries++) {
    const wp = words[rnd(words.length)], wc = words[rnd(words.length)];
    const AP = wp[1], dirc = rnd(2), AC = dirc ? rev(wc[1]) : wc[1];
    const P = plainFor(err);
    // cle : valeurs possibles
    let vals;
    if (type === 'W') { const off = rnd(26); vals = []; for (let i = 0; i < 9; i++) vals.push((off + i) % 26); }
    else { const s = new Set(); while (s.size < 7) s.add(rnd(26)); vals = [...s]; }
    const key = []; for (let i = 0; i < P.length; i++) key.push(vals[rnd(vals.length)]);
    let C = ''; for (let i = 0; i < P.length; i++) C += AC[mod(AP.indexOf(P[i]) + key[i], 26)];
    let ct = physical(C, err);
    // decalages observes aux 24 positions physiques, avec le clair PLAIN (positions physiques des cribs)
    if (err === 'faux') {
      const q = KNOWN[k], sh0 = mod(AC.indexOf(ct[q]) - AP.indexOf(PLAIN[q]), 26);
      // lettre fausse : choisir la lettre chiffree dont le decalage sort de l'ensemble (fenetre / valeurs)
      const used = new Set(KNOWN.map(x => mod(AC.indexOf(ct[x]) - AP.indexOf(PLAIN[x]), 26)));
      let pick = null;
      for (let t = 0; t < 26 && !pick; t++) { const cl = STD[rnd(26)]; const s2 = mod(AC.indexOf(cl) - AP.indexOf(PLAIN[q]), 26); const sh = KNOWN.map(x => x === q ? s2 : mod(AC.indexOf(ct[x]) - AP.indexOf(PLAIN[x]), 26)); const without = KNOWN.map(x => mod(AC.indexOf(ct[x]) - AP.indexOf(PLAIN[x]), 26)).filter((_, i) => KNOWN[i] !== q);
        if (type === 'W' ? (minWindow(sh) > 10 && minWindow(without) <= 10) : (new Set(sh).size > 7 && new Set(without).size <= 7 && minWindow(sh) > 10)) pick = cl; }
      if (!pick) continue; ct = ct.slice(0, q) + pick + ct.slice(q + 1);
    }
    const shAll = shiftsOf(ct, AP, AC);
    if (err === 'faux') { /* base doit echouer */ const sh = shAll; if (minWindow(sh) <= 10 || new Set(sh).size <= 7) continue; }
    else { if (type === 'W' && minWindow(shAll) > 10) continue; if (type === 'D' && new Set(shAll).size > 7) continue; }
    T.push({ id, famille: 'H3', type, wp: wp[0], wc: wc[0], dirc, AP, AC, err, k, jeu: jeuOf(err, k), ct });
    return;
  }
  throw new Error('temoin ' + id + ' non genere');
}
addH3('H3-1', 'W', 'faux', 7);
addH3('H3-2', 'D', 'faux', 18);
addH3('H3-3', 'W', 'omise', 0);
addH3('H3-4', 'D', 'ajoutee', 0);
addH3('H3-5', 'W', 'faux', 0);

fs.writeFileSync(path.join(__dirname, 'temoins.json'), JSON.stringify(T, null, 1));
fs.writeFileSync(path.join(__dirname, 'temoins_h2.txt'), T.filter(t => t.famille === 'H2').map(t => t.ct).join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'temoins_h3.txt'), T.filter(t => t.famille === 'H3').map(t => t.ct).join('\n') + '\n');
console.log(T.length + ' temoins : ' + T.map(t => t.id + '(' + t.err + ')').join(' '));
