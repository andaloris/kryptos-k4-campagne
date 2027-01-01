'use strict';
// wit21.js (W21-B) : REJOUE les temoins plantes de enc21.js (partie 1, D1a, D1b) avec le solveur FINAL (lib21.js + cells21.js, memes fonctions que lot21.js).
// Pour chaque temoin : le texte du temoin remplace K4 (texte 0), les 20 melanges de work/W13-K/textes_nul.txt restent ; jeu de cribs 0 / 25 (delta -1) / 26 (delta +1) ;
//   balayage de TOUS les flux du catalogue du temoin (option full) ou de n flux tires au hasard + le vrai (defaut 3000) ; retrouve = la vraie cellule (flux, type, p, tableau, signe)
//   figure parmi les cellules coherentes du texte 0. Rapporte aussi : verifications de la vraie cellule, nombre de melanges coherents dans cette cellule (testable si <= 1),
//   nombre de cellules coherentes du texte 0 dans le balayage, lecture directe (lettres lues, fausses ; la completion est UNE des valides si le systeme est sous-determine).
// Usage  : node wit21.js <temoins21.json> [full] [only=<regex sur l'id>] > wit21_out.txt
const fs = require('fs'), path = require('path');
const X = require('./lib21.js'), C = require('./cells21.js');
const ONLY = (process.argv.find((a) => a.startsWith('only=')) || '').slice(5); const W = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter((w) => !ONLY || new RegExp(ONLY).test(w.id)); const FULL = process.argv.includes('full');
const T0 = X.loadTextsFile(path.join(X.ROOT, 'work/W13-K/textes_nul.txt'));
const gr = X.loadGromark(), grMap = new Map(); gr.rows.forEach((r, i) => grMap.set(Buffer.from(r).toString('latin1'), i));
const wins = X.loadWindows(), winMap = new Map(); wins.forEach((w, i) => winMap.set(w, i));
let seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
let found = 0, tot = 0, testable = 0, testFound = 0;
console.log('id\tlot\tjeu\tcellule vraie (flux,type,p,A,si)\tflux dans catalogue\tverifs vraie cellule\tmelanges coherents dans la cellule\ttestable\tcellules coherentes du temoin (balayage)\tretrouve\tlecture: lues/fausses');
for (const w of W) {
  tot++; const setId = w.delta === 0 ? 0 : (w.delta === 1 ? 26 : 25), ctx = C.mkCtx(setId);
  const texts = T0.txt.slice(); texts[0] = w.text; const td = C.prep(ctx, texts);
  let sid; if (w.src === 'gr') { const k = Buffer.from(Uint8Array.from(w.stream, (c) => +c)).toString('latin1'); sid = grMap.has(k) ? grMap.get(k) : -1; } else sid = winMap.has(w.stream) ? winMap.get(w.stream) : -1;
  if (sid < 0) { console.log(w.id + '\tFLUX INTROUVABLE'); continue; }
  const nStr = w.src === 'gr' ? gr.n : wins.length; const list = new Set([sid]); if (FULL) for (let i = 0; i < nStr; i++) list.add(i); else while (list.size < 3000) list.add(rnd(nStr));
  const kind = 'abcd'.indexOf(w.kind), p = w.p, A = w.A, si = w.si, NT = 21, res = new Int8Array(4 * 7 * 4 * NT); let ncoh = 0, trueChecks = -2, shc = -1;
  const getTv = (i) => w.src === 'gr' ? (() => { const v = Int32Array.from(gr.rows[i]); return [v, v]; })() : [X.idxText(wins[i], 0), X.idxText(wins[i], 1)];
  for (const i of list) { C.streamCells(ctx, td, getTv(i), res);
    for (let kd = 0; kd < 4; kd++) for (let pp = 1; pp <= 7; pp++) for (let q = 0; q < 4; q++) { const base = (((kd * 7 + (pp - 1)) * 4) + q) * NT; if (res[base] >= 0) ncoh++;
      if (i === sid && kd === kind && pp === p && q === A * 2 + si) { trueChecks = res[base]; shc = 0; for (let t = 1; t < NT; t++) if (res[base + t] >= 0) shc++; } } }
  const ok = trueChecks >= 0, tst = shc >= 0 && shc <= 1; if (ok) found++; if (tst) testable++; if (ok && tst) testFound++;
  let lec = '-'; if (ok) { const det = {}, tv = getTv(sid); C.oneCell(ctx, td[0], tv, kind, p, A, si, det); const rd = C.readCell(ctx, w.text, tv[A], kind, p, A, si, det); let n = 0, bad = 0;
    for (let i = 0; i < 97; i++) { if (rd[i] === '.') continue; if (i >= 34 && i <= 62) continue; const j = i + (i >= 63 ? w.delta : 0); if (j < 0 || j >= w.plain.length) continue; n++; if (w.plain[j] !== rd[i]) bad++; } lec = n + '/' + bad; }
  console.log([w.id, w.lot, setId, [sid, w.kind, p, A, si].join(','), 'oui', trueChecks, shc, tst, ncoh, ok, lec].join('\t'));
}
console.log('TOTAL temoins ' + tot + ' retrouves ' + found + ' ; testables ' + testable + ' dont retrouves ' + testFound + (FULL ? ' (balayage complet)' : ' (balayage 3000 flux + le vrai)'));
