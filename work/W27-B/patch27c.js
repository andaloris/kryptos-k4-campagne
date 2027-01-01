// W27-B patch27c.js : fabrique w27c.cs et w27c3.cs a partir de COPIES de work/W21-C/w21c.cs et w21c3.cs (w21c_orig.cs, w21c3_orig.cs dans ce dossier) :
// le rang de cle, la lecture de fenetre et les equations T3a sont lus a l'INDICE VRAI IDX[j] = POS[j] + (POS[j] >= 63 ? delta : 0) ; les lettres (CK = chiffre, PL = clair) restent a la position gravee ;
// lecture directe (Readout, T3Read) aux indices vrais lisibles seulement (EP) ; modes AC (ac, t3ac) refuses si delta != 0 (hors portee). Argument delta=-1|0|1 (defaut 0).
// Usage : node patch27c.js   Sorties : w27c.cs, w27c3.cs. Echoue si un motif n'est pas trouve le nombre de fois attendu.
'use strict';
const fs = require('fs');
function patch(src, dst, reps, head) {
  let s = fs.readFileSync(src, 'utf8');
  for (const [a, b, n] of reps) { const k = s.split(a).length - 1; if (k !== n) throw new Error(src + ' : motif "' + a.slice(0, 60) + '" trouve ' + k + ' fois, attendu ' + n); s = s.split(a).join(b); }
  fs.writeFileSync(dst, head + s); console.log(dst + ' ecrit');
}
const HEAD = '// COPIE MODIFIEE par work/W27-B/patch27c.js (19/12) : indices de position lus a l\'indice VRAI (argument delta=-1|0|1) ; voir plan.md de W27-B. Original : work/W21-C/%F%.\n';
patch('w21c_orig.cs', 'w27c.cs', [
  ['static int[] POS = new int[NK], PL = new int[NK]; static bool[] ISK = new bool[N];', 'static int[] POS = new int[NK], PL = new int[NK], IDX = new int[NK]; static bool[] ISK = new bool[N]; static int DELTA = 0;\n  static int EP(int i) { if (DELTA == 0) return i < N ? i : -1; if (i <= 33) return i; if (i >= 63 + DELTA && i - DELTA < N) return i - DELTA; return -1; }', 1],
  ['PL[j] = cr[j] - \'A\'; ISK[POS[j]] = true; }', 'PL[j] = cr[j] - \'A\'; IDX[j] = POS[j] + (POS[j] >= 63 ? DELTA : 0); ISK[IDX[j]] = true; }', 1],
  ['eu[e] = POS[used[e]] % pa; ev[e] = pa + POS[used[e]] % pb;', 'eu[e] = IDX[used[e]] % pa; ev[e] = pa + IDX[used[e]] % pb;', 1],
  ['x24[a][w * NK + j] = x97[a][w * N + POS[j]];', 'x24[a][w * NK + j] = x97[a][w * N + IDX[j]];', 1],
  ['for (int i = 0; i < N; i++) { pl[i] = -1; int na = i % S.pa,', 'for (int i = 0; i < N; i++) { pl[i] = -1; int ep = EP(i); if (ep < 0) continue; int na = i % S.pa,', 1],
  ['int p = Dec(v, CT[ti][i], sv[', 'int p = Dec(v, CT[ti][ep], sv[', 1],
  ['int p = Dec(v, CT[ti][i], s1[', 'int p = Dec(v, CT[ti][ep], s1[', 1],
  ['NT = ArgI("nt", 3); Init();', 'NT = ArgI("nt", 3); DELTA = ArgI("delta", 0); Init();', 1],
  ['static void ModeAc() {', 'static void ModeAc() { if (DELTA != 0) throw new Exception("mode ac : delta != 0 hors portee");', 1],
], HEAD.replace('%F%', 'w21c.cs'));
patch('w21c3_orig.cs', 'w27c3.cs', [
  ['int r = POS[j] % p; int pj;', 'int r = IDX[j] % p; int pj;', 1],
  ['wlet[w][j] = wl[w][POS[j]] - \'A\';', 'wlet[w][j] = wl[w][IDX[j]] - \'A\';', 3],
  ['int r = POS[j] % p; if (!kn[r]) { kn[r] = true; kc[r] = KeyJ(V, PL[j], CK[ti][j], wl[w1][POS[j]] - \'A\', wl[w2][POS[j]] - \'A\'); }', 'int r = IDX[j] % p; if (!kn[r]) { kn[r] = true; kc[r] = KeyJ(V, PL[j], CK[ti][j], wl[w1][IDX[j]] - \'A\', wl[w2][IDX[j]] - \'A\'); }', 1],
  ['for (int i = 0; i < N; i++) { pl[i] = -1; int r = i % p; if (!kn[r]) continue; pl[i] = DecKey(V, CT[ti][i],', 'for (int i = 0; i < N; i++) { pl[i] = -1; int r = i % p; int ep = EP(i); if (!kn[r] || ep < 0) continue; pl[i] = DecKey(V, CT[ti][ep],', 1],
  ['static void T3ac() {', 'static void T3ac() { if (DELTA != 0) throw new Exception("t3ac : delta != 0 hors portee");', 1],
  ['static void T3k() {', 'static void T3k() { if (DELTA != 0) throw new Exception("t3k : delta != 0 hors portee");', 1],
], HEAD.replace('%F%', 'w21c3.cs'));
