// work/W21-V/mv_tem_verdict.js : session principale, vague 21. Verdict des temoins plantes par mv_temoins.js :
// pour chaque temoin, la VRAIE cellule (flux, type, p, tableau, signe) figure-t-elle parmi les cellules coherentes
// listees par un programme ? Le flux vrai est ramene a son identifiant de catalogue (premiere occurrence, doublons
// supprimes comme dans verif_mv.js : Gromark sur 97 termes, fenetres par contenu).
// Usage   : node work/W21-V/mv_tem_verdict.js <prefixe des listes> <sortie>
//           listes lues : <prefixe><GR|RK>_<delta>_cells.tsv (texte, flux, type, p, tableau, signe, verifs)
// Entrees : work/W21-V/mv_tem_secrets.json, work/W6-R/textes.txt.
'use strict';
const fs = require('fs');
const PRE = process.argv[2], OUT = process.argv[3]; if (!PRE || !OUT) { console.error('usage : node mv_tem_verdict.js <prefixe> <sortie>'); process.exit(2); }
const W = JSON.parse(fs.readFileSync('work/W21-V/mv_tem_secrets.json', 'utf8')), N = 97;
const idGR = new Map(); { for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
  for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.join(''); if (!idGR.has(s)) idGR.set(s, L + ':' + String(a).padStart(L, '0') + ':R' + regle); } }
const idRK = new Map(), lignes = new Map();
for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); lignes.set(f[0], tx);
  for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (!idRK.has(sub)) idRK.set(sub, f[0] + '@' + o); } }
let out = 'mv_tem_verdict.js prefixe=' + PRE + ' -- ' + new Date().toLocaleString('fr-FR') + '\n', ok = 0;
for (const w of W) { let id;
  if (w.fam === 'GR') { const k = Array.from(w.amorce, Number), L = k.length; for (let n = L; n < N; n++) k.push((w.regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10); id = idGR.get(k.join('')); }
  else id = idRK.get(lignes.get(w.ligne).substr(w.o, N));
  const f = PRE + w.fam + '_' + w.delta + '_cells.tsv', si = w.s === 1 ? 0 : 1; let vu = null, total = 0, auDessus = 0;
  const rows = fs.readFileSync(f, 'utf8').split(/\r?\n/).map(l => l.split('\t')).filter(r => r[0] === w.id);
  for (const r of rows) { total++; if (r[1] === id && r[2] === w.type && +r[3] === w.p && +r[4] === w.tab && +r[5] === si) vu = +r[6]; }
  if (vu !== null) { ok++; for (const r of rows) if (+r[6] > vu) auDessus++; }
  out += w.id + ' ' + w.fam + ' delta=' + w.delta + ' type ' + w.type + ' p=' + w.p + ' tableau ' + w.tab + ' signe ' + si + ' flux ' + id + ' : ' + (vu !== null ? 'RETROUVE a ' + vu + ' verifications (' + total + ' cellules coherentes en tout, ' + auDessus + ' au-dessus)' : 'ABSENT (' + total + ' cellules coherentes)') + '\n'; }
out += 'retrouves : ' + ok + ' sur ' + W.length + '\n';
fs.writeFileSync(OUT, out); process.stdout.write(out);
