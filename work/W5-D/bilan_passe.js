// W5-D : bilan de la passe K4, tranche (a) (session principale, 18/12). Lecture seule.
// Usage : node bilan_passe.js [fichier] > bilan_passe.txt   (defaut : runK4/double_results_a.txt)
// Entree : une ligne par configuration : nom, note, lettres connues incoherentes, quadgramme moyen (fenetres fixees),
//   drapeau (CANDIDAT ou -), cle (? = rang non fixe), ordres des deux etages, clair (? = lettre non fixee).
// Sortie : nombre de lignes et de configurations distinctes, repartition par nombre de lettres incoherentes, lignes a
//   0 incoherente (rangs de cle libres, fenetres hors mots connus), meilleures notes, lignes CANDIDAT.
// Les fenetres hors mots connus sont recomptees ici sur le clair du fichier avec ../W2-P4/quadgrams.txt : une fenetre de
//   4 lettres compte si ses 4 lettres sont fixees et si elle n'est pas entierement dans 21-33 ou 63-73.
'use strict';
const fs = require('fs'), path = require('path');
const f = process.argv[2] || path.join(__dirname, 'runK4', 'double_results_a.txt');
const Q = new Map(); let tot = 0;
for (const l of fs.readFileSync(path.join(__dirname, '..', 'W2-P4', 'quadgrams.txt'), 'utf8').split(/\r?\n/)) { const p = l.split(' '); if (p.length < 2 || p[0].length !== 4) continue; Q.set(p[0], +p[1]); tot += +p[1]; }
const plancher = Math.log10(0.01 / tot), note = g => Q.has(g) ? Math.log10(Q.get(g) / tot) : plancher;
function hors(clair) { let s = 0, n = 0; for (let i = 0; i + 4 <= clair.length; i++) { if ((i >= 21 && i + 3 <= 33) || (i >= 63 && i + 3 <= 73)) continue; const g = clair.substr(i, 4); if (g.includes('?')) continue; s += note(g); n++; } return { n, m: n ? s / n : NaN }; }
const L = fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(x => x.trim()).map(x => x.split('\t'));
const noms = new Set(L.map(x => x[0])), parInc = new Map(), zero = [], cand = [];
for (const x of L) { const inc = +x[2]; parInc.set(inc, (parInc.get(inc) || 0) + 1); if (inc === 0) zero.push(x); if (x[4] === 'CANDIDAT') cand.push(x); }
const out = s => console.log(s);
out('Bilan de la passe W5-D, tranche (a) -- ' + new Date().toLocaleString('fr-FR'));
out('Lignes : ' + L.length + ' ; configurations distinctes : ' + noms.size + ' (attendu 4608)');
out('Par nombre de lettres connues incoherentes (meilleur etat de chaque configuration) : ' + [...parInc.keys()].sort((a, b) => a - b).map(k => k + ':' + parInc.get(k)).join(' '));
out('');
out('Configurations a 0 lettre incoherente : ' + zero.length);
const libres = new Map(); let complet = 0, meilleurComplet = null, meilleurHors = null;
for (const x of zero) { const nl = (x[5].match(/\?/g) || []).length; libres.set(nl, (libres.get(nl) || 0) + 1); const h = hors(x[7]); x.h = h;
  if (nl === 0) { complet++; if (!meilleurComplet || h.m > meilleurComplet.h.m) meilleurComplet = x; }
  if (h.n >= 30 && (!meilleurHors || h.m > meilleurHors.h.m)) meilleurHors = x; }
out('  rangs de cle laisses libres : ' + [...libres.keys()].sort((a, b) => a - b).map(k => k + ':' + libres.get(k)).join(' '));
out('  dont cle entierement fixee (clair complet) : ' + complet);
const fmt = x => x[0] + ' quad ' + x[3] + ' ; hors mots connus ' + x.h.n + ' fenetres a ' + (x.h.n ? x.h.m.toFixed(3) : '-') + ' ; ' + x[7];
if (meilleurComplet) out('  meilleur clair complet (hors mots connus) : ' + fmt(meilleurComplet));
if (meilleurHors) out('  meilleur hors mots connus avec au moins 30 fenetres : ' + fmt(meilleurHors));
const top = zero.slice().sort((a, b) => +b[3] - +a[3]).slice(0, 8);
out('  les 8 meilleures notes du programme (quadgramme moyen sur fenetres fixees, mots connus compris) :'); for (const x of top) out('    ' + fmt(x));
out('');
out('Lignes CANDIDAT (0 incoherente et quadgramme moyen > -5,2) : ' + cand.length); for (const x of cand) { x.h = hors(x[7]); out('  ' + fmt(x) + ' ; cle ' + x[5]); }
out('');
const parP = new Map(); for (const x of zero) { const p = x[0].match(/_p(\d+)$/)[1]; parP.set(+p, (parP.get(+p) || 0) + 1); }
out('Configurations a 0 incoherente par periode : ' + [...parP.keys()].sort((a, b) => a - b).map(k => 'p' + k + ':' + parP.get(k)).join(' '));
