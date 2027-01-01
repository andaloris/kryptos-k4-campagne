// W19-A : test qui tranche l'alerte du lot A1 (session principale, 18/12 ; declare au journal AVANT le calcul).
// Usage : node verif_principale_panel.js > verif_principale_panel.txt   (3 fils, une quinzaine de minutes, pas de carte)
// Question : K4 est seul coherent dans 976 cellules du lot A1 (fractionnement + autocle par le chiffre). Hasard ?
// Methode : 200 melanges NEUFS de K4 (generateur a graine fixe ci-dessous, ecrits dans verif_melanges_neufs.txt), lot A1
//   entier rejoue avec le solveur de verif_principale.js (ecrit a part du sous-agent) pour K4, le panel M01-M20 et les
//   200 neufs. S(texte) = nombre de cellules a 8 egalites ou plus ou le texte est coherent (ou non resolu) et AUCUN
//   texte du panel ne l'est ; S2 = au plus UN texte du panel. K4 et les 200 neufs sont mesures contre le meme panel,
//   qui ne contient ni l'un ni les autres : la comparaison est a traitement egal.
// Lecture fixee d'avance (journal) : 10 neufs ou plus sur 200 atteignent le S de K4 -> hasard ; aucun -> curiosite.
// Sorties : verif_melanges_neufs.txt, verif_principale_panel.tsv (une ligne par texte : id, S, S2, cellules coherentes).
'use strict';
const { Worker } = require('worker_threads');
const fs = require('fs'), path = require('path'), V = require('./verif_principale.js');
const DIR = __dirname, N = 97, NB = 200, out = s => console.log(s), t0 = Date.now(), sec = () => Math.round((Date.now() - t0) / 1000) + ' s';
const { KN, TX } = V.donnees(), connu = Array.from(KN, x => x >= 0), K4 = String.fromCharCode(...TX[0].c.map(x => x + 65));
let seed = 19121823; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 9) % n; };
const neufs = []; for (let k = 1; k <= NB; k++) { const a = [...K4]; for (let i = N - 1; i > 0; i--) { const j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } neufs.push({ id: 'N' + String(k).padStart(3, '0'), txt: a.join('') }); }
fs.writeFileSync(path.join(DIR, 'verif_melanges_neufs.txt'), neufs.map(x => x.id + '\t' + x.txt).join('\n') + '\n');
// nombre d'egalites de chaque cellule (structurel)
const NC = 4 * 210 * 2 * 96 * 2 * 2, fort = new Uint8Array(NC); { const EQ = [2, 3].map(D => V.STRUCTS.map(st => [0, 1].map(dir => V.egalites(st, D, dir, connu))));
  for (let f = 0; f < 4; f++) for (let st = 0; st < 210; st++) for (let dir = 0; dir < 2; dir++) { const eq = EQ[V.FAMS[f].D - 2][st][dir]; for (let L = 1; L <= 96; L++) { let n = 0; for (let e = 0; e < eq.n; e++) if (eq.yp[e] >= L) n++; if (n >= 8) for (let x = 0; x < 4; x++) fort[(((f * 210 + st) * 2 + dir) * 96 + (L - 1)) * 4 + x] = 1; } } }
const liste = [{ id: 'K4', txt: K4 }].concat(TX.slice(1).map(x => ({ id: x.id, txt: String.fromCharCode(...x.c.map(y => y + 65)) })), neufs);
const calcule = item => new Promise((ok, ko) => { const w = new Worker(path.join(DIR, 'verif_principale.js'), { workerData: { tache: 'A1', part: 0, textes: [0], brut: item.txt } }); w.on('message', m => ok(m)); w.on('error', ko); });
(async () => { out('Test du panel pour l\'alerte A1 de W19-A -- ' + new Date().toLocaleString('fr-FR') + ' ; ' + liste.length + ' textes (K4, 20 du panel, ' + NB + ' neufs)');
  const panel = new Uint8Array(NC), res = new Array(liste.length); let suivant = 0, inconnus = 0;
  // d'abord K4 et le panel (indices 0 a 20), puis les neufs ; les statuts de K4 et des neufs sont gardes en memoire
  const statuts = new Array(liste.length);
  await Promise.all([0, 1, 2].map(async () => { while (suivant < liste.length) { const k = suivant++, m = await calcule(liste[k]); inconnus += m.unk; statuts[k] = m.statut; } }));
  for (let k = 1; k <= 20; k++) { const s = statuts[k]; for (let c = 0; c < NC; c++) if (s[c] >= 2) panel[c]++; }
  const lignes = ['id\tS\tS2\tcoherentes']; const mesure = k => { const s = statuts[k]; let S = 0, S2 = 0, coh = 0; for (let c = 0; c < NC; c++) if (s[c] >= 2) { coh++; if (fort[c]) { if (panel[c] === 0) S++; if (panel[c] <= 1) S2++; } } return { S, S2, coh }; };
  const k4 = mesure(0); lignes.push(['K4', k4.S, k4.S2, k4.coh].join('\t')); const vals = [];
  for (let k = 21; k < liste.length; k++) { const m = mesure(k); vals.push(m); lignes.push([liste[k].id, m.S, m.S2, m.coh].join('\t')); }
  fs.writeFileSync(path.join(DIR, 'verif_principale_panel.tsv'), lignes.join('\n') + '\n');
  const resume = (cle) => { const a = vals.map(v => v[cle]).sort((x, y) => x - y), n = a.length, q = p => a[Math.min(n - 1, Math.floor(p * n))], moy = a.reduce((s, x) => s + x, 0) / n, sd = Math.sqrt(a.reduce((s, x) => s + (x - moy) * (x - moy), 0) / (n - 1)), ge = a.filter(x => x >= k4[cle]).length;
    return 'K4 ' + k4[cle] + ' ; ' + n + ' melanges neufs : min ' + a[0] + ', quart ' + q(0.25) + ', mediane ' + q(0.5) + ', trois quarts ' + q(0.75) + ', 95 % ' + q(0.95) + ', max ' + a[n - 1] + ' ; moyenne ' + moy.toFixed(1) + ', ecart-type ' + sd.toFixed(1) + ' ; neufs >= K4 : ' + ge + '/' + n; };
  out(''); out('S  (coherent, aucun texte du panel, 8 egalites ou plus) : ' + resume('S')); out('S2 (coherent, au plus un texte du panel)               : ' + resume('S2')); out('Cellules coherentes en tout                           : ' + resume('coh'));
  out(''); out('Statuts non resolus (comptes coherents), tous textes : ' + inconnus + ' ; duree ' + sec());
})().catch(e => { console.error(e); process.exit(1); });
