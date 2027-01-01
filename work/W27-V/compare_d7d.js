// compare_d7d.js : session principale, vague 27 (19/12). Compare mes recomptages des lots T1 et T3a de E71 sous lettre
// perdue (verif_d7_d.js, verif_d7_t3a_d.js) aux comptes du sous-agent W27-B (work/W27-B/r71k4_<lot>_d<delta>_cnt.tsv :
// texte, variante, niveau, nombre).
// T1  : mes systemes (texte, fenetre, v, pa, pb, effB) regroupes par (texte, variante, effB), le nom de variante etant
//       reconstruit depuis v (« SSK flux@1 W ea+ eb- ») ; compares a ceux de l'agent pour les textes que j'ai faits.
// T3a : mes comptes (texte, variante, v, nombre) compares ligne a ligne.
// Usage  : node work/W27-V/compare_d7d.js       Sortie : texte (a rediriger dans work/W27-V/compare_d7d.txt).
'use strict';
const fs = require('fs'), lit = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t')) : null;
const nomV = v => { const ee = v & 3, fo = (v >> 2) % 3, pos = Math.floor(v / 12) % 3, t = Math.floor(v / 36); return 'SK'[(t >> 2) & 1] + 'SK'[(t >> 1) & 1] + 'SK'[t & 1] + ' flux@' + (pos + 1) + ' ' + 'VWB'[fo] + ' ea' + ((ee & 2) ? '-' : '+') + ' eb' + ((ee & 1) ? '-' : '+'); };
let out = 'compare_d7d.js -- ' + new Date().toLocaleString('fr-FR') + '\n';
function compare(titre, moi, ag, textes) { const cles = new Set([...moi.keys(), ...[...ag.keys()].filter(k => textes.has(k.split('\t')[0]))]); let id = 0, ec = 0;
  for (const k of [...cles].sort()) { const a = ag.get(k) || 0, m = moi.get(k) || 0; if (a === m) id++; else { ec++; out += '  ECART ' + k.replace(/\t/g, ' | ') + ' : agent ' + a + ' ; moi ' + m + '\n'; } }
  const tot = t => [...moi.entries()].filter(([k]) => k.startsWith(t + '\t')).reduce((s, [, n]) => s + n, 0);
  out += titre + ' : textes ' + textes.size + ' ; valeurs non nulles ' + id + ' identiques, ' + ec + ' ecarts ; K4 ' + tot('K4') + ' systemes ; melanges ' + [...textes].filter(t => t !== 'K4').map(t => tot(t)).join(',') + '\n'; }
for (const d of ['1', '-1']) { // T1
  const moi = new Map(), textes = new Set(); let fait = false;
  for (const s of ['a', 'b', 'c']) { const pre = 'work/W27-V/d7d_k4_d' + d + '_' + s, L = lit(pre + '_systemes.tsv'); if (!L) continue; fait = true;
    for (const f of L) { const k = f[0] + '\t' + nomV(+f[2]) + '\t' + f[5]; moi.set(k, (moi.get(k) || 0) + 1); }
    for (const l of fs.readFileSync(pre + '_log.txt', 'utf8').split('\n')) { const m = l.match(/^(\S+) : \d+ systemes/); if (m) textes.add(m[1]); } }
  if (!fait) continue; const ag = new Map(lit('work/W27-B/r71k4_T1_d' + d + '_cnt.tsv').map(f => [f[0] + '\t' + f[1] + '\t' + f[2], +f[3]]));
  compare('T1 delta ' + d, moi, ag, textes); }
for (const d of ['1', '-1']) { // T3a
  const L = lit('work/W27-V/d7d_t3a_k4_d' + d + '_comptes.tsv'); if (!L) continue; const moi = new Map(L.map(f => [f[0] + '\t' + f[1] + '\t' + f[2], +f[3]])), textes = new Set();
  for (const l of fs.readFileSync('work/W27-V/d7d_t3a_k4_d' + d + '_log.txt', 'utf8').split('\n')) { const m = l.match(/^(\S+) : \d+ systemes/); if (m) textes.add(m[1]); }
  const ag = new Map(lit('work/W27-B/r71k4_T3a_d' + d + '_cnt.tsv').map(f => [f[0] + '\t' + f[1] + '\t' + f[2], +f[3]]));
  compare('T3a delta ' + d, moi, ag, textes); }
process.stdout.write(out);
