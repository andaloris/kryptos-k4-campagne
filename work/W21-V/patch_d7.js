// work/W21-V/patch_d7.js : session principale, vague 21. Etend verif_d7.js (copie d'origine gardee sous
// verif_d7_v1_fenetres_seules.js) : le flux devient un couple de 24 valeurs (sous tableau std, sous tableau KRYPTOS),
// ce qui permet un flux Gromark (chiffre 0-9 ajoute comme rang, meme valeur sous les deux tableaux) en plus des fenetres.
// Nouveaux arguments du mode run : [textes ou -] [RK|GR] [flux debut] [flux fin]. Usage : node work/W21-V/patch_d7.js
'use strict';
const fs = require('fs'), f = 'work/W21-V/verif_d7.js'; let s = fs.readFileSync(f, 'utf8'); let n = 0;
const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('motif absent ou multiple : ' + a.slice(0, 60)); s = s.replace(a, b); n++; };
rep("function tables(v, cid, wid, F, Fi) {", "function tables(v, cid, xs, F, Fi) {");
rep("const P = PLid[q], C = cid[q], Wl = wid[q], o = q * 26;", "const P = PLid[q], C = cid[q], o = q * 26;");
rep("m26(ew * R[A1][P] + sw * R[A1][Wl])]", "m26(ew * R[A1][P] + sw * xs[A1][q])]");
rep("x = sw * R[A2][Wl], c = R[A3][C];", "x = sw * xs[A2][q], c = R[A3][C];");
rep("m26(ew * (R[A3][C] - sw * R[A3][Wl]))]", "m26(ew * (R[A3][C] - sw * xs[A3][q]))]");
// mode naif : fenetre au hasard -> couple de rangs
rep("cid = new Int8Array(24), wid = new Int8Array(24); let des = 0", "cid = new Int8Array(24), wid = new Int8Array(24), xs = [new Int8Array(24), new Int8Array(24)]; let des = 0");
rep("for (let q = 0; q < 24; q++) { wid[q] = rnd(26); cid[q] = rnd(26); }", "for (let q = 0; q < 24; q++) { wid[q] = rnd(26); cid[q] = rnd(26); xs[0][q] = R[0][wid[q]]; xs[1][q] = R[1][wid[q]]; }");
rep("cid[q] = c; tables(v, cid, wid, F, Fi); if", "cid[q] = c; tables(v, cid, xs, F, Fi); if");
rep("tables(v, cid, wid, F, Fi); const r = coherent(S, F, Fi);", "tables(v, cid, xs, F, Fi); const r = coherent(S, F, Fi);");
// mode run : catalogue RK ou GR, plage de flux
rep("PRE = process.argv[5], FT0 = process.argv[6], FT = FT0 || 'work/W13-K/textes_nul.txt', t0 = Date.now();", "PRE = process.argv[5], FT0 = (process.argv[6] && process.argv[6] !== '-') ? process.argv[6] : null, FT = FT0 || 'work/W13-K/textes_nul.txt', FAM = process.argv[7] || 'RK', t0 = Date.now();");
rep("vus.add(s); WID.push(Int8Array.from(POS, i => s.charCodeAt(i) - 65)); } } }", "vus.add(s); const w = Int8Array.from(POS, i => s.charCodeAt(i) - 65); if (FAM === 'RK') WID.push([Int8Array.from(w, x => R[0][x]), Int8Array.from(w, x => R[1][x])]); } } }\nif (FAM === 'GR') { const vus = new Set(); for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }\n  for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.join(''); if (vus.has(s)) continue; vus.add(s); const d = Int8Array.from(POS, i => k[i]); WID.push([d, d]); } }");
rep("const NW = WID.length, ST =", "const NW = WID.length, W0 = process.argv[8] ? parseInt(process.argv[8], 10) : 0, W1 = process.argv[9] ? Math.min(NW, parseInt(process.argv[9], 10)) : NW, ST =");
rep("' de ' + FT + ' ; fenetres ' + NW + ' ;", "' de ' + FT + ' ; flux ' + FAM + ' ' + NW + ' (plage ' + W0 + '-' + W1 + ') ;");
rep("for (let v = 36; v < 252; v++) for (let w = 0; w < NW; w++) {", "for (let v = 36; v < 252; v++) for (let w = W0; w < W1; w++) {");
fs.writeFileSync(f, s); console.log(n + ' remplacements faits dans ' + f);
