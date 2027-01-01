// W18-B analyse18.js : depouille <prefixe>_cnt.tsv et <prefixe>_hits.tsv (solveur.exe run) selon les criteres du plan.
// But : par lot, tableau par nombre de verifications v : K4, melanges (min/moy/max), rang de K4 (1 = le plus de systemes, ex aequo indiques),
//   attendu hasard par texte (somme N_v * 26^-v lue dans le tableau sans texte) ; systemes de K4 a v >= 8 avec leur clair fixe ; criteres d'ALERTE ;
//   "jeux" = base (jeu 0) puis jeux retires (1-24) cumules si presents.
// Usage : node work/W18-B/analyse18.js <lot> <prefixe solveur> <tableau (_tableau.txt de tous les jeux utilises)>   Sortie : <prefixe>_analyse.txt et ecran.
'use strict';
const fs = require('fs');
const [LOT, PRE, TAB] = process.argv.slice(2);
const lire = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')) : [];
const cnt = lire(PRE + '_cnt.tsv').map(r => ({ t: r[0], jeu: +r[1], tested: +r[3], c: r.slice(4).map(Number) }));
const hits = lire(PRE + '_hits.tsv').map(r => ({ t: r[0], jeu: +r[1], a: r[3], f: r[4], s1: r[5], s2: r[6], p: +r[7], v: +r[8], nfix: +r[9], nkf: +r[10], nko: +r[11], n: +r[12], m: r[13] === '' ? NaN : +r[13], ns: +r[14], ms: r[15] === '' ? NaN : +r[15], pl: r[16] }));
const tab = {}; for (const l of fs.readFileSync(TAB, 'utf8').split(/\r?\n/)) { const m = /^jeu (\d+)\t.*histogramme v:nb (.*)$/.exec(l); if (m) { const h = {}; for (const x of m[2].trim().split(' ')) { const [v, nb] = x.split(':'); h[+v] = parseFloat(nb.replace(',', '.')); } tab[+m[1]] = h; } }
const out = []; const rang = (k, mel) => { const sup = mel.filter(x => x > k).length, eg = mel.filter(x => x === k).length; return (sup + 1) + (eg ? '-' + (sup + 1 + eg) + ' (ex aequo ' + eg + ')' : '') + ' sur 21'; };
function bilan(titre, filtre) {
  const rows = cnt.filter(filtre); const jeux = [...new Set(rows.map(r => r.jeu))];
  if (!rows.length) return;
  const texts = [...new Set(rows.map(r => r.t))]; const tot = {}; for (const t of texts) { tot[t] = new Array(25).fill(0); for (const r of rows.filter(r => r.t === t)) for (let v = 1; v <= 24; v++) tot[t][v] += r.c[v - 1]; }
  const mel = texts.filter(t => t !== 'K4');
  out.push(titre + ' (jeux ' + jeux.length + ', textes ' + texts.length + ', K4 ' + (texts.includes('K4') ? 'oui' : 'non') + ')');
  out.push('v\tK4\tmelanges min/moy/max\tattendu hasard par texte\trang K4');
  const E = v => jeux.reduce((s, j) => s + ((tab[j] && tab[j][v]) || 0) * Math.pow(26, -v), 0);
  let e6 = 0; for (let v = 1; v <= 24; v++) { const k = tot['K4'] ? tot['K4'][v] : NaN, ms = mel.map(t => tot[t][v]); if (k === 0 && ms.every(x => x === 0) && E(v) < 1e-9) continue; if (v >= 6) e6 += E(v);
    out.push(v + '\t' + k + '\t' + Math.min(...ms) + '/' + (ms.reduce((a, b) => a + b, 0) / ms.length).toFixed(2) + '/' + Math.max(...ms) + '\t' + E(v).toExponential(2) + '\t' + rang(k, ms)); }
  const s6 = t => tot[t].slice(6).reduce((a, b) => a + b, 0), s8 = t => tot[t].slice(8).reduce((a, b) => a + b, 0);
  out.push('v >= 6 (testables) : K4 ' + s6('K4') + ' ; melanges ' + Math.min(...mel.map(s6)) + '/' + (mel.map(s6).reduce((a, b) => a + b, 0) / mel.length).toFixed(2) + '/' + Math.max(...mel.map(s6)) + ' ; attendu hasard par texte ' + e6.toExponential(2) + ' ; rang ' + rang(s6('K4'), mel.map(s6)));
  out.push('v >= 8 : K4 ' + s8('K4') + ' ; melanges ' + mel.map(s8).join(','));
  return { k6: s6('K4'), k8: s8('K4'), m8: mel.map(s8).reduce((a, b) => a + b, 0) };
}
// niveau par niveau (G3, G4) : K4 compte plus que le maximum des melanges ?
function niveaux() { const rows = cnt.filter(r => r.jeu === 0); const texts = [...new Set(rows.map(r => r.t))]; const tot = {}; for (const t of texts) tot[t] = rows.filter(r => r.t === t)[0].c; const mel = texts.filter(t => t !== 'K4'); if (!tot['K4']) return; const res = []; for (let v = 6; v <= 24; v++) { const k = tot['K4'][v - 1], ms = mel.map(t => tot[t][v - 1]); if (k === 0 && ms.every(x => x === 0)) continue; res.push('v=' + v + ' K4 ' + k + ' vs max melange ' + Math.max(...ms) + (k > Math.max(...ms) ? ' => K4 AU-DESSUS' : ' => pas plus que les melanges')); } out.push('Niveau par niveau (jeu de base) : ' + (res.join(' ; ') || 'aucun systeme a v >= 6 nulle part')); }
const r0 = bilan('JEU DE BASE ' + LOT, r => r.jeu === 0);
const r1 = bilan('JEUX UNE LETTRE RETIREE (1-24 cumules) ' + LOT, r => r.jeu >= 1);
niveaux();
out.push('');
const k8 = hits.filter(h => h.t === 'K4' && h.v >= 8);
out.push('Systemes de K4 a v >= 8 : ' + k8.length);
for (const h of k8) out.push('  jeu ' + h.jeu + ' ' + h.a + ' ' + h.f + ' ' + h.s1 + ' ' + h.s2 + ' p=' + h.p + ' v=' + h.v + ' fixees ' + h.nfix + ' connues fixees ' + h.nkf + ' justes ' + h.nko + ' note ' + (isNaN(h.m) ? '-' : h.m.toFixed(2)) + ' (n ' + h.n + ')\n    ' + h.pl);
const k6 = hits.filter(h => h.t === 'K4' && h.v >= 6 && h.v < 8); out.push('Systemes de K4 a 6-7 verifications : ' + k6.length + (k6.length ? ' (liste : fichier hits)' : ''));
function lec(f) { const best = {}; for (const h of hits.filter(f)) if (h.n >= 30 && !isNaN(h.m)) { if (!(h.t in best) || h.m > best[h.t].m) best[h.t] = h; } return best; }
const bk = lec(h => h.jeu === 0), bkall = lec(h => true);
for (const [nom, b] of [['base', bk], ['tous jeux', bkall]]) { const mm = Object.entries(b).filter(([t]) => t !== 'K4').map(([t, h]) => h.m); const bm = mm.length ? Math.max(...mm) : -99; const k = b['K4'] ? b['K4'].m : null;
  out.push('Lecture directe ' + nom + ' (>= 30 fenetres) : meilleur K4 ' + (k === null ? 'aucun systeme lisible' : k.toFixed(2) + ' (jeu ' + b['K4'].jeu + ' ' + b['K4'].s1 + ' ' + b['K4'].s2 + ' p=' + b['K4'].p + ' n=' + b['K4'].n + ')') + ' ; meilleur melange ' + (mm.length ? bm.toFixed(2) : 'aucun') + ' ; systemes lus K4 ' + hits.filter(h => h.t === 'K4' && h.n >= 30).length + ', melanges ' + hits.filter(h => h.t !== 'K4' && h.n >= 30).length); }
const alertes = [];
if (r0 && r0.k8 > 0 && r0.m8 === 0) alertes.push('K4 a ' + r0.k8 + ' systeme(s) coherent(s) a v >= 8 (jeu de base) et aucun melange');
if (r1 && r1.k8 > 0 && r1.m8 === 0) alertes.push('K4 a ' + r1.k8 + ' systeme(s) coherent(s) a v >= 8 (jeux retires) et aucun melange');
for (const [nom, b] of [['base', bk], ['tous jeux', bkall]]) { const mm = Object.entries(b).filter(([t]) => t !== 'K4').map(([t, h]) => h.m); const bm = mm.length ? Math.max(...mm) : -99; if (b['K4'] && b['K4'].m > -5.2 && b['K4'].m >= bm + 0.3) alertes.push('Lecture directe K4 (' + nom + ') ' + b['K4'].m.toFixed(2) + ' contre meilleur melange ' + bm.toFixed(2)); }
out.push(alertes.length ? 'ALERTES : ' + alertes.join(' ; ') : 'Aucune alerte.');
fs.writeFileSync(PRE + '_analyse.txt', out.join('\n') + '\n'); console.log(out.join('\n'));
