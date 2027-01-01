// W19-A : les 7 cellules ou mon recomptage dit « mort » et le sous-agent « coherent » (session principale, 18/12).
// Usage : node verif_principale_ecart.js > verif_principale_ecart.txt   (quelques secondes a quelques minutes, 1 fil)
// But : savoir qui a raison. Le sous-agent compte « coherent » un test qui depasse sa limite de noeuds (statut inconnu).
//   Ici chaque cellule est rejouee par une TROISIEME recherche, ecrite autrement que celle de verif_principale.js :
//   on place les lettres une a une dans les cases (27 en trifide), une classe de coordonnees prenant la valeur de la
//   premiere lettre qui la touche ; pas de reduction par symetrie, pas de borne de capacite. Si elle epuise l'arbre
//   sans solution, la cellule est bien morte. Budget 200 millions de noeuds.
'use strict';
const V = require('./verif_principale.js');
const CAS = [['K4', 'A1|trif|9|4|dec|L41|s+|STD'], ['K4', 'A1|trif|12|4|dec|L63|s-|KA'], ['K4', 'A1|trif|18|9|enc|L41|s-|STD'], ['M01', 'A1|trif|18|10|dec|L49|s+|KA'], ['M02', 'A1|trif|12|4|dec|L43|s-|KA'], ['M02', 'A1|trif|12|5|dec|L48|s-|KA'], ['M02', 'A1|trif|12|11|dec|L54|s-|STD']];
const { KN, TX, cribMask } = V.donnees(), connu = Array.from(KN, x => x >= 0), N = 97, S = V.creeSolveur();
console.log('Cellules en ecart, rejouees par une troisieme recherche -- ' + new Date().toLocaleString('fr-FR'));
for (const [tid, lab] of CAS) { const f = lab.split('|'), fam = V.FAMS.find(x => x.nom === f[1]), D = fam.D, R = fam.R, st = V.STRUCTS.find(x => x.per === +f[2] && x.off === +f[3]), dir = f[4] === 'enc' ? 0 : 1, L = +f[5].slice(1), s = f[6] === 's+' ? 1 : -1, tab = V.TNOM.indexOf(f[7]);
  const C = TX.find(x => x.id === tid).c, rk = V.RK[tab], lt = V.LET[tab], Y = new Int8Array(N).fill(-1); let ymask = cribMask; for (let i = L; i < N; i++) { Y[i] = lt[V.m26(rk[C[i]] - s * rk[C[i - L]])]; ymask |= 1 << Y[i]; }
  const eq = V.egalites(st, D, dir, connu), A = [], B = []; for (let e = 0; e < eq.n; e++) if (eq.yp[e] >= L) { A.push(KN[eq.pp[e]] * 3 + eq.pa[e]); B.push(Y[eq.yp[e]] * 3 + eq.ya[e]); }
  // union-find refait ici
  const par = Array.from({ length: 78 }, (_, i) => i), find = x => { while (par[x] !== x) x = par[x]; return x; }; for (let e = 0; e < A.length; e++) { const a = find(A[e]), b = find(B[e]); if (a !== b) par[a] = b; }
  const lettres = [...new Set(A.concat(B).map(n => (n / 3) | 0))], taille = new Map(); for (const x of lettres) for (let a = 0; a < D; a++) { const r = find(x * 3 + a); taille.set(r, (taille.get(r) || 0) + 1); }
  lettres.sort((x, y) => { let sx = 0, sy = 0; for (let a = 0; a < D; a++) { sx += taille.get(find(x * 3 + a)); sy += taille.get(find(y * 3 + a)); } return sy - sx; });
  const cells = Math.pow(R, D), occ = new Uint8Array(cells), cv = new Int8Array(78).fill(-1), BUD = 200e6; let nodes = 0, over = false;
  const rec = i => { if (++nodes > BUD) { over = true; return false; } if (i === lettres.length) return true; const x = lettres[i], rts = []; for (let a = 0; a < D; a++) rts.push(find(x * 3 + a));
    for (let c = 0; c < cells; c++) { if (occ[c]) continue; const co = []; let v = c; for (let a = D - 1; a >= 0; a--) { co[a] = v % R; v = (v - co[a]) / R; } let ok = true; const poses = [];
      for (let a = 0; a < D && ok; a++) { const r = rts[a]; if (cv[r] === -1) { cv[r] = co[a]; poses.push(r); } else if (cv[r] !== co[a]) ok = false; }
      if (ok) { occ[c] = 1; if (rec(i + 1)) return true; occ[c] = 0; } for (const r of poses) cv[r] = -1; if (over) return false; } return false; };
  const t0 = Date.now(), tiers = rec(0), nreq = [...Array(26).keys()].filter(x => ymask >> x & 1).length;
  const mien = S.prepare(A.length, Uint8Array.from(A), Uint8Array.from(B), D) ? S.cherche(R, ymask) : 0;
  console.log(tid + ' ' + lab + ' : ' + A.length + ' egalites, ' + lettres.length + ' lettres contraintes, ' + nreq + ' lettres requises ; troisieme recherche : ' + (over ? 'NON RESOLUE' : tiers ? 'COHERENTE' : 'MORTE (arbre epuise)') + ' en ' + nodes + ' noeuds, ' + Math.round((Date.now() - t0) / 1000) + ' s ; verif_principale : ' + (mien === 1 ? 'coherente' : mien === 0 ? 'morte' : 'non resolue')); }
