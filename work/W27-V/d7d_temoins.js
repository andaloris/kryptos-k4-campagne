// d7d_temoins.js : session principale, vague 27 (19/12). TEMOINS PLANTES AVEC LETTRE PERDUE OU AJOUTEE pour
// work/W27-V/verif_d7_d.js (lot T1 de E71 : deux cles periodiques libres + une fenetre de la sculpture, tableaux
// differents par etage). Chiffreur ecrit a part : il chiffre lettre par lettre, etage par etage, a l'indice VRAI, puis
// retire ou ajoute une lettre du chiffre ; il n'importe ni le solveur ni le code du sous-agent.
// Role    : delta +1 (lettre omise) : clair vrai de 98 lettres (un clair de work/W4-G/clairs.txt avec une lettre
//           inseree en 45 : mots connus en 21-33 et 64-74), chiffre, puis lettre chiffree d'indice vrai g (34-63)
//           retiree -> 97 lettres gravees. delta -1 (lettre en trop) : clair vrai de 96 lettres (lettre 45 retiree :
//           mots connus en 21-33 et 62-72), chiffre, puis une lettre au hasard inseree a l'indice grave g (34-62).
//           Un etage : sortie = lettre de rang (e*A(entree) + kappa) mod 26 dans SON tableau ; etage a flux : e = ew,
//           kappa = sw * rang de la lettre x de la fenetre ; etages a cle : kappa = ka[x mod pa] ou kb[x mod pb].
//           Les couples de periodes sont pris dans la liste SANS TEXTE des structures testables du decalage
//           (work/W27-V/d7d_structures_d<delta>.txt : donnee, pas du code) : premier, median, dernier.
// Usage   : node work/W27-V/d7d_temoins.js
// Sorties : work/W27-V/d7d_temoins_d1.txt, d7d_temoins_d-1.txt (id<TAB>texte), d7d_temoins_secrets.json (fenetre,
//           v, pa, pb, g attendus) ; v = ((t*3 + pos)*3 + forme)*4 + ee comme dans l'en-tete de verif_d7.js.
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const clairs = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').trim().split(/\r?\n/);
const WIN = []; { const vus = new Set();
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + 97 <= tx.length; o++) { const s = tx.substr(o, 97); if (vus.has(s)) continue; vus.add(s); WIN.push({ s, suite: tx[o + 97] || 'A' }); } } }
function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 69069) + 1) >>> 0; return s / 4294967296; }; }
const couples = d => fs.readFileSync('work/W27-V/d7d_structures_d' + d + '.txt', 'utf8').split(/\r?\n/).map(l => l.match(/^(\d+),(\d+) effB (\d+)/)).filter(Boolean).map(m => [+m[1], +m[2], +m[3]]);
function fabrique(w) { const r = rng(w.graine), P0 = clairs[w.clair], win = WIN[w.fenetre];
  const P = w.delta === 1 ? P0.slice(0, 45) + 'Q' + P0.slice(45) : P0.slice(0, 45) + P0.slice(46);
  if (P.substr(21, 13) !== 'EASTNORTHEAST' || P.substr(63 + w.delta, 11) !== 'BERLINCLOCK') throw new Error('clair');
  const ka = Array.from({ length: w.pa }, () => Math.floor(r() * 26)), kb = Array.from({ length: w.pb }, () => Math.floor(r() * 26));
  const ew = w.forme === 2 ? -1 : 1, sw = w.forme === 1 ? -1 : 1; let C = '';
  for (let x = 0; x < P.length; x++) { let ch = P[x], cle = 0; const wl = x < 97 ? win.s[x] : win.suite;
    for (let st = 0; st < 3; st++) { const al = AL[w.tableaux[st]];
      if (st === w.pos) ch = al[m26(ew * al.indexOf(ch) + sw * al.indexOf(wl))];
      else { ch = al[m26((cle === 0 ? w.ea : w.eb) * al.indexOf(ch) + (cle === 0 ? ka[x % w.pa] : kb[x % w.pb]))]; cle++; } }
    C += ch; }
  const G = w.delta === 1 ? C.slice(0, w.g) + C.slice(w.g + 1) : C.slice(0, w.g) + String.fromCharCode(65 + Math.floor(r() * 26)) + C.slice(w.g);
  if (G.length !== 97) throw new Error('longueur'); return G; }
const plans = [ // delta, g, clair, fenetre, tableaux, pos du flux, forme, ea, eb, rang du couple (0 premier, 1 median, 2 dernier)
  [1, 34, 0, 777, [0, 0, 1], 0, 1, 1, -1, 0], [1, 63, 1, 17429, [1, 0, 1], 1, 2, -1, -1, 1], [1, 47, 2, 5078, [0, 1, 1], 2, 0, -1, 1, 2], [1, 52, 3, 9001, [1, 1, 0], 1, 1, 1, 1, 1],
  [-1, 34, 4, 0, [1, 0, 0], 2, 2, 1, -1, 0], [-1, 62, 0, 12345, [0, 1, 0], 0, 0, -1, -1, 1], [-1, 50, 1, 4786, [1, 1, 0], 1, 1, -1, 1, 2], [-1, 41, 2, 16000, [0, 0, 1], 0, 2, 1, 1, 1]];
const secrets = [], lignes = { '1': '', '-1': '' };
plans.forEach((p, n) => { const [delta, g, clair, fenetre, tableaux, pos, forme, ea, eb, rang] = p, cp = couples(delta), c = cp[rang === 0 ? 0 : rang === 2 ? cp.length - 1 : cp.length >> 1];
  const t = tableaux[0] * 4 + tableaux[1] * 2 + tableaux[2]; if (t < 1 || t > 6) throw new Error('tableaux tous egaux');
  const w = { id: 'T' + (n + 1), delta, g, clair, fenetre, tableaux, pos, forme, ea, eb, pa: c[0], pb: c[1], effB: c[2], graine: 2700 + n, v: ((t * 3 + pos) * 3 + forme) * 4 + (ea < 0 ? 2 : 0) + (eb < 0 ? 1 : 0) };
  lignes[delta] += w.id + '\t' + fabrique(w) + '\n'; secrets.push(w); });
fs.writeFileSync('work/W27-V/d7d_temoins_d1.txt', lignes['1']); fs.writeFileSync('work/W27-V/d7d_temoins_d-1.txt', lignes['-1']);
fs.writeFileSync('work/W27-V/d7d_temoins_secrets.json', JSON.stringify(secrets, null, 1));
console.log(secrets.map(w => [w.id, 'delta ' + w.delta, 'g ' + w.g, 'fenetre ' + w.fenetre, 'v ' + w.v, 'pa ' + w.pa, 'pb ' + w.pb, 'effB ' + w.effB].join(' ; ')).join('\n'));
