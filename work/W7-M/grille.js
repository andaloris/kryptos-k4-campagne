// But : extraire les rangées exactes des panneaux gravés depuis 2 sources web (Wikipedia raw, Elonka transcript)
//       les comparer entre elles et à data/sources.txt ; écrire grille.txt, grille.json, grille_verif.txt
// Entrées : dl/wiki_raw.txt, dl/elonka_transcript.html, ../../data/sources.txt
// Sorties : grille.txt (lisible), grille.json (rangées), grille_verif.txt (comparaisons)
// Date : 2026-12-14
const fs = require('fs');
const path = require('path');
const D = __dirname;
const wiki = fs.readFileSync(path.join(D, 'dl/wiki_raw.txt'), 'utf8').split('\n');
// Wikipedia : bloc <pre> "Right side" (chiffré, 28 rangées), puis <pre> du tableau (28 rangées)
function preBlocks(lines) {
  const out = []; let cur = null;
  for (const l of lines) {
    let m;
    if (l.includes('<pre>')) { cur = []; const t = l.split('<pre>')[1]; if (t.includes('</pre>')) { cur.push(t.split('</pre>')[0]); out.push(cur); cur = null; } else cur.push(t); }
    else if (cur) { if (l.includes('</pre>')) { cur.push(l.split('</pre>')[0]); out.push(cur); cur = null; } else cur.push(l); }
  }
  return out;
}
const wb = preBlocks(wiki).map(b => b.map(x => x.replace(/&nbsp;/g, ' ')));
const wCipher = wb[0], wTab = wb[1];
// Elonka : lignes de la page, hors balises
let el = fs.readFileSync(path.join(D, 'dl/elonka_transcript.html'), 'utf8').replace(/<[^>]*>/g, '\n').split('\n').map(s => s.replace(/&nbsp;/g, ' ').replace(/\r/g, ''));
const i0 = el.findIndex(s => s.trim() === 'Kryptos Transcript');
const eRows = []; for (let i = i0 + 1; i < el.length; i++) { if (/^\s?[A-Z?]{20,}$/.test(el[i])) eRows.push(el[i]); else if (eRows.length >= 56) break; }
// Elonka : 14 rangées chiffré (K1K2) + 13 tableau haut (en-tête + A..M), puis 14 chiffré (K3K4), puis 13 tableau bas + pied
const eC1 = eRows.slice(0, 14), eT1 = eRows.slice(14, 28), eC2 = eRows.slice(28, 42), eT2 = eRows.slice(42, 56);
const eCipher = eC1.concat(eC2), eTab = eT1.concat(eT2);
const rep = [];
rep.push(`Wikipedia: ${wCipher.length} rangées chiffré, ${wTab.length} rangées tableau`);
rep.push(`Elonka: ${eCipher.length} rangées chiffré, ${eTab.length} rangées tableau`);
let dis = 0;
function cmp(name, a, b) { for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) { dis++; rep.push(`DESACCORD ${name} rangée ${i + 1}: [${a[i]}] vs [${b[i]}]`); } }
cmp('chiffré', wCipher, eCipher); cmp('tableau', wTab, eTab);
rep.push(`Désaccords Wikipedia/Elonka: ${dis}`);
// sources.txt
const src = {}; for (const l of fs.readFileSync(path.join(D, '../../data/sources.txt'), 'utf8').split('\n')) { const t = l.indexOf('\t'); if (t > 0) { const k = l.slice(0, t); if (['ct:FULL', 'tab:rows_full'].includes(k)) src[k] = l.slice(t + 1).trim(); } }
const cj = wCipher.join('').replace(/\?/g, '').replace(/ /g, ''), tj = wTab.join('').replace(/ /g, '');
rep.push(`ct:FULL == rangées chiffré sans '?': ${cj === src['ct:FULL']} (long ${cj.length} vs ${src['ct:FULL'].length})`);
rep.push(`tab:rows_full == rangées tableau (sans espaces): ${tj === src['tab:rows_full']} (long ${tj.length} vs ${src['tab:rows_full'].length})`);
const nq = (wCipher.join('').match(/\?/g) || []).length; rep.push(`'?' dans chiffré: ${nq}; total caractères chiffré: ${wCipher.join('').length}`);
rep.push('Longueurs chiffré: ' + wCipher.map(s => s.length).join(','));
rep.push('Longueurs tableau (avec blanc d\'en-tête): ' + wTab.map(s => s.length).join(','));
const k4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const tail = wCipher.slice(24).join('').replace(/\?/g, ''); rep.push(`K4 = fin des rangées 25-28 après le '?': ${wCipher[24].split('?')[1] + wCipher.slice(25).join('') === k4}`);
fs.writeFileSync(path.join(D, 'grille_verif.txt'), rep.join('\n') + '\n');
fs.writeFileSync(path.join(D, 'grille.json'), JSON.stringify({ cipher: wCipher, tableau: wTab }));
let g = '# Grille gravée (rangées exactes, Wikipedia == Elonka si aucun désaccord ci-dessous)\n# CHIFFRÉ (28 rangées; 1-14 panneau K1+K2, 15-28 panneau K3+K4 ; ? = lettre illisible gravée)\n';
wCipher.forEach((s, i) => g += String(i + 1).padStart(2) + ' [' + String(s.length).padStart(2) + '] ' + s + '\n');
g += '# TABLEAU (28 rangées; 1-14 moitié haute: en-tête + A..M ; 15-28 moitié basse: N..Z + pied ; blanc initial = case vide sous la colonne des étiquettes)\n';
wTab.forEach((s, i) => g += String(i + 1).padStart(2) + ' [' + String(s.length).padStart(2) + '] ' + s + '\n');
g += '# Anomalies: rangées de longueurs inégales (29 à 32) ; K2 contient 3 "?" (rangées 4, 8, 10) ; K3 finit par "?" (rangée 25) avant K4 ; rangée tableau N a un L en trop (32 lettres) ; en-tête et pied commencent par un blanc.\n';
fs.writeFileSync(path.join(D, 'grille.txt'), g);
console.log(rep.join('\n'));
