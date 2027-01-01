// work/W24-V/w24a2_tem_verdict.js : session principale, vague 24. Passe chaque temoin de w24a2_temoins.js dans
// verif_w24a2.js (son lot, seuil 4) et cherche le systeme plante (flux d, constante, trois termes) dans la liste.
// L'indice d'un flux Gromark est retrouve par son contenu (catalogue refait ici, meme ordre : longueur, amorce, regle).
// Usage : node work/W24-V/w24a2_tem_verdict.js   Sortie : work/W24-V/w24a2_tem_verdict.txt
'use strict';
const fs = require('fs'), cp = require('child_process'), N = 97, W = JSON.parse(fs.readFileSync('work/W24-V/w24a2_tem_secrets.json', 'utf8')), NOM = ['std c-p', 'std c+p', 'kry c-p', 'kry c+p'];
const idxG = new Map(); { let n = 0; for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; } for (let i = L; i < N; i++) k[i] = (regle === 1 ? k[i - L] + k[i - L + 1] : k[i - 1] + k[i - L]) % 10; const s = k.join(''); if (!idxG.has(s)) idxG.set(s, n++); } }
let out = 'temoin\tlot\tverdict\tligne\n';
for (const w of W) { const pre = 'work/W24-V/w24a2_tem_' + w.id; cp.execFileSync('node', ['work/W24-V/verif_w24a2.js', w.lot, pre, pre + '.txt'], { env: Object.assign({}, process.env, { W24A_SEUIL: '4' }), stdio: 'ignore', maxBuffer: 1 << 28 });
  const sg = s => s > 0 ? '+' : '-', T = w.termes.map(t => t[0] === 'AC' ? { o: 0, i: t[1], re: 'AC' + t[1] + sg(t[2]) } : t[0] === 'RK' ? { o: 1, i: t[1], re: 'RK' + t[1] + sg(t[2]) } : { o: 2, i: idxG.get(t[4]), re: 'GR' + idxG.get(t[4]) + '[', s: sg(t[3]) }).sort((a, b) => a.o - b.o || a.i - b.i);
  const flux = NOM[2 * w.tab + (w.forme === 'c+p' ? 1 : 0)], hit = fs.readFileSync(pre + '_' + w.lot + '_liste.tsv', 'utf8').split(/\r?\n/).map(l => l.split('\t')).find(f => f[2] === flux && +f[3] === w.c && f[6] && f[6].split('|').every((x, k) => T[k] && x.startsWith(T[k].re) && (!T[k].s || x.endsWith(T[k].s))));
  out += [w.id, w.lot, hit ? 'RETROUVE a ' + hit[4] + ' verifications' : 'ABSENT', hit ? hit.join(' ') : ''].join('\t') + '\n'; }
fs.writeFileSync('work/W24-V/w24a2_tem_verdict.txt', out); process.stdout.write(out);
