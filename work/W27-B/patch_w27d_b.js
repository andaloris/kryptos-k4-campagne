// W27-B patch_w27d_b.js : modification de w27d.cs AVANT le second passage K4 de la partie 2 (hitall=1 : lectures calculees pour tous les textes, lignes ecrites pour K4 seul ; hitall=2 : lignes de tous les textes). Aucune logique de test changee.
const fs = require('fs'); let s = fs.readFileSync('w27d.cs', 'utf8');
function rep(a, b) { if (!s.includes(a)) throw new Error('absent: ' + a.slice(0, 70)); s = s.replace(a, b); }
rep('static bool HITALL = false;', 'static bool HITALL = false; static int HITMODE = 0;');
rep('HITALL = ArgI("hitall", 0) != 0;', 'HITMODE = ArgI("hitall", 0); HITALL = HITMODE != 0;');
rep('if (n++ < CAP) sh.WriteLine(', 'if (n++ < CAP && (HITMODE >= 2 || ids[h.t] == "K4")) sh.WriteLine(');
fs.writeFileSync('w27d.cs', s);
