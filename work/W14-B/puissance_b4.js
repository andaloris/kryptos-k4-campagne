// W14-B puissance_b4.js : combien de dispositions peuvent atteindre v>=6 en B4 (v max = couverture - lettres de cle distinctes) sur le jeu de base. Lancement : node puissance_b4.js > puissance_b4.txt
const M = require('./moteur.js'); M.disp(); const KV = M.KV; const cr = M.cribSet(0).cribs; let n = [0, 0], tot = [0, 0], nb = [0, 0];
for (let d = 0; d < M.ND; d++) { const cl = d >= M.PER_CLASS ? 1 : 0; const s = new Set(); let cov = 0; for (const c of cr) { const t = KV[d * 97 + c.keyPos]; if (t >= 0) { cov++; s.add(t); } } tot[cl]++; if (cov - s.size >= 6) n[cl]++; if (cov - s.size >= 8) nb[cl]++; }
console.log('dispositions avec v max >= 6 (B4, jeu de base): classe 0 ' + n[0] + '/' + tot[0] + ', classe 1 ' + n[1] + '/' + tot[1] + ' ; v max >= 8: ' + nb[0] + ', ' + nb[1]);
