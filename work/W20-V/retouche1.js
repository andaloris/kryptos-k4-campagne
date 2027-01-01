// W20-V : deux retouches de verif_w20.js avant son premier lancement (chiffreur de temoins seulement) :
// blocs traites du plus contraint au plus libre, nombre de retirages adapte ; choix du temoin P2 au plus grand m.
// Usage : node retouche1.js
'use strict';
const fs = require('fs'); let t = fs.readFileSync('verif_w20.js', 'utf8');
const R = [
 ["        for (const [s, Lb] of st.blocs) { let libres = 0; for (let i = 0; i < Lb; i++) if (!fixe[s + i]) libres++; let g = 0, ok = bloc(X, s, Lb, D, R, dir, sq, Y); while (!ok && libres && g++ < 4000) {",
  "        const nl = ([s, Lb]) => { let l = 0; for (let i = 0; i < Lb; i++) if (!fixe[s + i]) l++; return l; }, ordre = st.blocs.slice().sort((u, v) => nl(u) - nl(v));\n        for (const [s, Lb] of ordre) { const libres = nl([s, Lb]), lim = libres === 1 ? 80 : libres === 2 ? 2000 : 4000; let g = 0, ok = bloc(X, s, Lb, D, R, dir, sq, Y); while (!ok && libres && g++ < lim) {"],
 ["        if (lot === 'P2') while (mP2(f.perms[ti], p.o) < 8 && garde++ < 20000) ti = pioche(famNom);",
  "        if (lot === 'P2') { let best = ti, bm = mP2(f.perms[ti], p.o); while (bm < 8 && garde++ < 20000) { const tj = pioche(famNom), m = mP2(f.perms[tj], p.o); if (m > bm) { bm = m; best = tj; } } ti = best; }"],
];
for (const [a, b] of R) { if (t.split(a).length !== 2) { console.log('ABANDON : ' + a.slice(0, 60)); process.exit(1); } t = t.replace(a, () => b); }
fs.writeFileSync('verif_w20.js', t); console.log('2 retouches ecrites');
