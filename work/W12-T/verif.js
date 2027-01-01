// W12-T verif.js : verifie si le solveur w12t.exe retrouve les temoins plantes (parametres dans temoins_secrets.json).
// Usage   : node verif.js A tA   |   node verif.js B tB      (prefixe des sorties du solveur lance avec "tout")
// Entrees : temoins_secrets.json, <prefixe>_cand.tsv, <prefixe>_cnt.tsv
// Sortie  : <prefixe>_verif.txt (une ligne par temoin : retrouve ou non, verifications, note, nombre de systemes
//           coherents concurrents ayant autant de verifications ou plus dans le meme jeu).
// Critere : retrouve = le systeme plante (jeu, ordre, variante/flux, periode, transposition, alphabet) figure parmi les
//           candidates coherentes a >= 3 verifications ET (verifications >= 7 : hasard < 1e-3 en tout, voir attendu_A.txt ; OU note > -5.0 avec >= 30 quadgrammes) ; la note de lecture est rapportee (peut etre -99 : moins de 30 quadgrammes).
'use strict';
const fs = require('fs'), path = require('path');
const here = __dirname;
const lot = process.argv[2], pre = process.argv[3];
const sec = JSON.parse(fs.readFileSync(path.join(here, 'temoins_secrets.json'), 'utf8'))[lot];
const rd = f => fs.readFileSync(path.join(here, f), 'utf8').split(/\r?\n/).filter(x => x).slice(1).map(x => x.split('\t'));
const cand = rd(pre + '_cand.tsv'), cnt = rd(pre + '_cnt.tsv');
const out = [];
let n = 0;
for (const s of sec) {
  let hit = null;
  if (lot === 'A') {
    const jeu = s.fausse ? String(s.fausse) : '0'; // jeu "sans couple j" = id j+1 ; s.fausse = j+1
    for (const c of cand) {
      // texte jeu ordre variante periode verifs classe nmembres note nq fixees meilleur membres
      if (c[0] !== s.id || c[1] !== jeu || c[2] !== s.ordre || c[3] !== s.variant || Number(c[4]) !== s.L) continue;
      if (c[12].split(' ; ').indexOf(s.T) < 0) continue;
      hit = { verifs: Number(c[5]), note: c[8], nq: c[9], fixees: c[10] };
    }
    let rival = 0;
    if (hit) for (const c of cnt) { if (c[0] === s.id && c[1] === jeu && Number(c[6]) >= hit.verifs) rival += Number(c[7]); }
    // le systeme plante compte pour 1 (un seul groupe) ; les groupes de la meme ligne restreinte ne sont comptes qu'une fois
    if (hit) hit.rivaux = rival - 1;
    const ok = hit && (hit.verifs >= 7 || (Number(hit.note) > -5.0 && Number(hit.nq) >= 30));
    if (ok) n++;
    out.push([s.id, ok ? 'RETROUVE' : (hit ? 'COHERENT mais ' + hit.rivaux + ' rivaux' : 'NON RETROUVE'), 'jeu ' + jeu, s.ordre, s.variant, 'L=' + s.L, s.T, hit ? 'verifs=' + hit.verifs + ' note=' + hit.note + ' nq=' + hit.nq + ' fixees=' + hit.fixees : ''].join('\t'));
  } else {
    const flux = 'Q' + s.type + (s.type === 'III' ? '' : '-' + s.s) + (s.D ? '-D' : '-S');
    for (const c of cand) {
      // texte flux ordre periode verifs alphabet note nq fixees meilleur nmembres membres
      if (c[0] !== s.id || c[1] !== flux || c[2] !== s.ordre || Number(c[3]) !== s.L || c[5] !== s.alph) continue;
      if (c[11].split(' ; ').indexOf(s.T) < 0) continue;
      hit = { verifs: Number(c[4]), note: c[6], nq: c[7], fixees: c[8] };
    }
    let rival = 0;
    if (hit) for (const c of cnt) { if (c[0] === s.id && Number(c[4]) >= hit.verifs) rival += Number(c[5]); }
    if (hit) hit.rivaux = rival - 1;
    const ok = hit && (hit.verifs >= 7 || (Number(hit.note) > -5.0 && Number(hit.nq) >= 30));
    if (ok) n++;
    out.push([s.id, ok ? 'RETROUVE' : (hit ? 'COHERENT mais ' + hit.rivaux + ' rivaux' : 'NON RETROUVE'), flux, s.ordre, 'L=' + s.L, s.alph, s.T, hit ? 'verifs=' + hit.verifs + ' note=' + hit.note + ' nq=' + hit.nq + ' fixees=' + hit.fixees + ' rivaux=' + hit.rivaux : ''].join('\t'));
  }
}
out.push('Retrouves : ' + n + ' / ' + sec.length);
fs.writeFileSync(path.join(here, pre + '_verif.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
