// temoin_E2.js -- 3 temoins E2 (cle periodique seule, sans transposition). AUCUN programme E2 n'a ete conserve (voir fiche).
// Voie 1 (p<=16) : p1.exe de W2-P1 avec largeur 1 (= transposition identite) : E2-1, E2-2.  Voie 2 (p>16) : mask.py M1 de W3-M
// (masque arbitraire, dont l'identite) : E2-3.  Etapes : node temoin_E2.js gen | node temoin_E2.js check
// Ecrit temoins_E2.json (p1.exe), temoins_E2_M1.json (driver_E20.py wit temoins_E2_M1.json), temoins_E2.txt, p1_E2-*/ , lancer_E2.cmd
'use strict';
const L = require('./lib.js'), fs = require('fs');
let seed = 777; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed >> 8; };
const mk = (alpha, p) => Array.from({ length: p }, () => L.ALPHA[alpha][rnd() % 26]).join('');
const W = [
  { id: 'E2-1', alpha: 'KRYPTOS', form: 'C+P', p: 16, plain: L.PLAIN_A, note: 'p=16 (max du programme), KRYPTOS C+P (Beaufort)' },
  { id: 'E2-2', alpha: 'KRYPTOS', form: 'P-C', p: 14, plain: L.PLAIN_B, note: 'p=14, KRYPTOS, forme Variante P-C' },
  { id: 'E2-3', alpha: 'std', form: 'C-P', p: 48, plain: L.PLAIN_A, note: 'p=48 (hors portee de p1.exe ; via M1 de W3-M, masque = identite), std Vigenere' },
];
const idx = L.ident(97);
for (const wt of W) {
  wt.key = mk(wt.alpha, wt.p); wt.ct = L.subLayer(wt.plain, idx, wt.key, wt.alpha, wt.form);
  if (L.subLayerDec(wt.ct, idx, wt.key, wt.alpha, wt.form) !== wt.plain) throw new Error('KO'); wt.w = 1; wt.ord = [0]; wt.dir = 0; wt.mode = 'T'; wt.model = 0;
}
if (process.argv[2] === 'gen') {
  const cmds = [], lines = [];
  for (const wt of W.slice(0, 2)) { fs.mkdirSync('p1_' + wt.id, { recursive: true }); cmds.push('..\\W2-P1\\p1.exe ct=' + wt.ct + ' mode=0 run 1 1 2 p1_' + wt.id + ' > p1_' + wt.id + '\\log.txt'); }
  for (const wt of W) lines.push(wt.id + ' ' + wt.alpha + ' ' + wt.form + ' p=' + wt.p + ' cle=' + wt.key + ' | ' + wt.note + '\n   ct=' + wt.ct);
  fs.writeFileSync('lancer_E2.cmd', '@echo off\r\n' + cmds.join('\r\n') + '\r\n'); fs.writeFileSync('temoins_E2.txt', lines.join('\n') + '\n');
  fs.writeFileSync('temoins_E2.json', JSON.stringify(W.slice(0, 2)));
  // pour mask.py : model M1, indice d'alphabet STD/KRY
  fs.writeFileSync('temoins_E2_M1.json', JSON.stringify([{ id: 'E2-3', model: 'M1', alpha_tag: 'STD', p: 48, ct: W[2].ct }]));
  console.log(lines.join('\n'));
} else if (process.argv[2] === 'check') {
  let out = '';
  for (const wt of W.slice(0, 2)) {
    const c4 = (wt.alpha === 'std' ? 0 : 1) * 2 + (wt.form === 'C+P' ? 1 : 0); // la Variante P-C est coherente exactement quand C-P l'est (cle opposee)
    const bit = BigInt(c4 * 16 + wt.p - 1); let lines = 0, cover = 0;
    for (const d of [0, 1]) { const f = 'p1_' + wt.id + '/hits_w1_d' + d + '_m0.txt'; if (!fs.existsSync(f)) continue;
      for (const ln of fs.readFileSync(f, 'utf8').split('\n')) { if (!ln.startsWith('H ')) continue; lines++; const t = ln.split(' '); if ((BigInt('0x' + t[7]) >> bit) & 1n) cover++; } }
    out += wt.id + ' : lignes de compatibles=' + lines + ', dont le bit (alphabet, forme, p=' + wt.p + ')=' + cover + (cover ? ' => SIGNALE' : ' => ABSENT') + '\n';
  }
  fs.writeFileSync('verif_E2_out.txt', out); console.log(out);
}
