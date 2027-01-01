// W19-A : detail d'une cellule en ecart (session principale, 18/12) : classes de coordonnees, pour lire a la main
// pourquoi elle est morte. Usage : node verif_principale_ecart_detail.js > verif_principale_ecart_detail.txt
'use strict';
const V = require('./verif_principale.js'), { KN, TX, cribMask } = V.donnees(), connu = Array.from(KN, x => x >= 0), N = 97;
const lab = 'A1|trif|9|4|dec|L41|s+|STD', f = lab.split('|'), st = V.STRUCTS.find(x => x.per === +f[2] && x.off === +f[3]), L = 41, C = TX[0].c, rk = V.RK[0], lt = V.LET[0], Y = new Int8Array(N).fill(-1);
for (let i = L; i < N; i++) Y[i] = lt[V.m26(rk[C[i]] - rk[C[i - L]])];
const eq = V.egalites(st, 3, 1, connu), par = Array.from({ length: 78 }, (_, i) => i), find = x => { while (par[x] !== x) x = par[x]; return x; }, nom = n => String.fromCharCode(65 + ((n / 3) | 0)) + (n % 3);
console.log('K4, ' + lab + ' ; blocs : ' + st.blocs.map(b => b[0] + '+' + b[1]).join(' '));
console.log('D (i >= 41) aux positions 63-73 : ' + [...Array(11).keys()].map(k => String.fromCharCode(65 + Y[63 + k])).join('') + ' ; clair BERLINCLOCK');
const lignes = []; for (let e = 0; e < eq.n; e++) if (eq.yp[e] >= L) { const a = KN[eq.pp[e]] * 3 + eq.pa[e], b = Y[eq.yp[e]] * 3 + eq.ya[e]; lignes.push('clair[' + eq.pp[e] + ']=' + nom(a) + ' = D[' + eq.yp[e] + ']=' + nom(b)); const ra = find(a), rb = find(b); if (ra !== rb) par[ra] = rb; }
console.log(lignes.length + ' egalites (lettre+axe) : ' + lignes.join(' ; '));
const cl = new Map(); for (let n = 0; n < 78; n++) if (n % 3 < 3) { const r = find(n); if (!cl.has(r)) cl.set(r, []); cl.get(r).push(nom(n)); }
console.log('classes a plusieurs membres : ' + [...cl.values()].filter(c => c.length > 1).map(c => '{' + c.join(',') + '}').join(' '));
