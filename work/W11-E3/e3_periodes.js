// W11-E3 : recompte de la liste des périodes mortes de E3 (tout polyalphabétique périodique à alphabets libres
// par rang de clé), le programme d'origine n'étant plus sur le disque (constat de l'audit W11-V).
// Écrit par la session principale le 17/12/2026. Lancer : node work/W11-E3/e3_periodes.js
// Lit  : work/W6-F/jeux.json (K4 et les 24 lettres connues), work/W11-V/secrets_E3.txt (3 témoins de l'auditeur)
// Écrit: work/W11-E3/e3_periodes.txt
// Test : pour une période p, les couples (clair, chiffré) connus qui tombent sur le même rang i mod p doivent former
// une bijection partielle (un clair -> un seul chiffré, un chiffré <- un seul clair). Sinon la période est morte.
const fs = require('fs'), path = require('path');
const racine = path.join(__dirname, '..', '..');
const jeux = JSON.parse(fs.readFileSync(path.join(racine, 'work', 'W6-F', 'jeux.json'), 'utf8').replace(/^﻿/, ''));
const paires = jeux.pairs; // {pos, p}
function mortes(ct, pmax) {
  const m = [];
  for (let p = 1; p <= pmax; p++) {
    let ok = true;
    const versC = {}, versP = {};
    for (const q of paires) {
      const r = q.pos % p, c = ct[q.pos], a = r + ':' + q.p, b = r + ':' + c;
      if ((versC[a] && versC[a] !== c) || (versP[b] && versP[b] !== q.p)) { ok = false; break; }
      versC[a] = c; versP[b] = q.p;
    }
    if (!ok) m.push(p);
  }
  return m;
}
const out = [];
const PMAX = 96;
// témoins de l'auditeur : lignes « E3-Tx <97 lettres> » et période secrète « E3-Tx ... p=NN »
const sec = fs.readFileSync(path.join(racine, 'work', 'W11-V', 'secrets_E3.txt'), 'utf8').split(/\r?\n/);
const per = {}, cts = {};
for (const l of sec) {
  const a = l.match(/^(E3-T\w+) .*\bp=(\d+)/); if (a) per[a[1]] = +a[2];
  const b = l.match(/^(E3-T\w+) ([A-Z]{97})$/); if (b) cts[b[1]] = b[2];
}
let temoinsBons = 0, temoinsTotal = 0;
for (const nom of Object.keys(cts)) {
  const m = mortes(cts[nom], PMAX);
  const vivante = !m.includes(per[nom]);
  temoinsTotal++; if (vivante) temoinsBons++;
  out.push('temoin ' + nom + ' : periode plantee ' + per[nom] + (vivante ? ' VIVANTE (attendu)' : ' MORTE (ERREUR)') +
    ' ; periodes vivantes de 1 a 52 : ' + Array.from({ length: 52 }, (_, i) => i + 1).filter(p => !m.includes(p)).join(' '));
}
out.push('temoins : ' + temoinsBons + ' sur ' + temoinsTotal);
const mk = mortes(jeux.K4, PMAX);
const brief = [1, 2, 3, 4, 5, 6, 7, 9, 10, 14, 15, 17, 21, 25, 34, 42, 43, 45, 50];
const m52 = mk.filter(p => p <= 52);
out.push('K4, periodes mortes de 1 a 52 : ' + m52.join(' '));
out.push('K4, periodes vivantes de 1 a 52 : ' + Array.from({ length: 52 }, (_, i) => i + 1).filter(p => !mk.includes(p)).join(' '));
out.push('brief E3, periodes mortes       : ' + brief.join(' '));
const manque = brief.filter(p => !m52.includes(p)), enPlus = m52.filter(p => !brief.includes(p));
out.push('dans le brief mais pas mortes ici : ' + (manque.join(' ') || 'aucune'));
out.push('mortes ici mais absentes du brief : ' + (enPlus.join(' ') || 'aucune'));
out.push('K4, periodes mortes de 53 a 96 : ' + (mk.filter(p => p > 52).join(' ') || 'aucune'));
fs.writeFileSync(path.join(__dirname, 'e3_periodes.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
