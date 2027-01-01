// work/W24-V/verif_w24a2.js : session principale, vague 24. RECOMPTAGE A PART de la partie 2 de la piste W24-A (trois
// flux connus, sans cle libre, constante libre) ; aucun code du sous-agent ; definitions prises dans work/W24-A/plan.md.
// Hypothese : d_i = c + s1*t1_i + s2*t2_i + s3*t3_i (mod 26) aux lettres connues utilisables, c constante libre,
//   d = un des 4 flux (std c-p, std c+p, KRYPTOS c-p, KRYPTOS c+p), s = +1/-1, flux pris parmi :
//   AC(L) : t_i = rang de C[i-L] (tableau de d), L 1-96, defini pour i >= L ;
//   RK(w) : rang de la lettre i de la fenetre w (17 430 fenetres distinctes de work/W6-R/textes.txt) ;
//   GR(g) : chiffre i du flux Gromark g (221 082 flux distincts ; le flux nul n'a pas de signe -).
//   Systeme = ensemble NON ORDONNE de trois flux distincts avec leurs signes. Positions utilisables U = lettres connues
//   d'indice >= Lmax (plus grand L des autocles) ; n = |U| ; verifications v = n - 1 ; compte a v >= 4 (Lmax <= 69).
// Methode : jointure exacte. Les 5 dernieres lettres connues (69-73) sont dans tous les U : les objets (flux, signe)
//   sont ranges par leurs 4 differences sur ces positions (26^4 cases) ; chaque candidat est reverifie sur tout U.
// Lots : AAA, AAR, AAG, ARR, ARG, AGG.
// Usage   : node work/W24-V/verif_w24a2.js <lot> <prefixe> [textes id<TAB>texte, ou -] [premier texte] [nombre]
//           W24A_SEUIL (defaut 6) : seuil de v pour lister les systemes du texte 0.
// Sorties : <prefixe>_<lot>[_t<premier>]_cnt.tsv (texte, v, systemes coherents), ..._liste.tsv (texte 0), ..._log.txt.
'use strict';
const fs = require('fs'), arg = process.argv.slice(2), LOT = arg[0], PRE = arg[1], FTX = arg[2] && arg[2] !== '-' ? arg[2] : 'work/W13-K/textes_nul.txt', T0 = +(arg[3] || 0), TN = +(arg[4] || 999);
if (!['AAA', 'AAR', 'AAG', 'ARR', 'ARG', 'AGG'].includes(LOT) || !PRE) { console.error('usage : node verif_w24a2.js <AAA|AAR|AAG|ARR|ARG|AGG> <prefixe> [textes] [premier] [nombre]'); process.exit(2); }
const SEUIL = +(process.env.W24A_SEUIL || 6), t00 = Date.now(), N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], NOM = ['std c-p', 'std c+p', 'kry c-p', 'kry c+p'], m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), KN = new Array(N).fill(null); J.pairs.forEach(p => { KN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KN[i]) POS.push(i); if (POS.length !== 24 || POS[19] !== 69) throw new Error('mots connus');
const TX = fs.readFileSync(FTX, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')).slice(T0, T0 + TN);
const U0 = L => { let j = 0; while (j < 24 && POS[j] < L) j++; return j; }, LMAX = 69, sg = s => s > 0 ? '+' : '-';
// ---- catalogues (valeurs aux 24 lettres connues, a plat)
let RKV = [null, null], NW = 0, GRV = null, NG = 0, GLAB = [], NUL = -1;
if (LOT.includes('R')) { const WS = [], vus = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); WS.push(s); } }
  if (WS.length !== 17430) throw new Error('fenetres ' + WS.length); NW = WS.length; RKV = AL.map(a => { const y = new Int8Array(24 * NW); WS.forEach((w, k) => { for (let j = 0; j < 24; j++) y[24 * k + j] = a.indexOf(w[POS[j]]); }); return y; }); }
if (LOT.includes('G')) { const vus = new Set(), G = []; for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
      for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.join(''); if (vus.has(s)) continue; vus.add(s); if (!/[1-9]/.test(s)) NUL = G.length; G.push(k); GLAB.push(String(a).padStart(L, '0') + '/' + regle); }
  if (G.length !== 221082) throw new Error('gromark ' + G.length); NG = G.length; GRV = new Int8Array(24 * NG); G.forEach((k, w) => { for (let j = 0; j < 24; j++) GRV[24 * w + j] = k[POS[j]]; }); }
function index(V, nflux, saute) { const NK = 456976, start = new Int32Array(NK + 1), keys = new Int32Array(2 * nflux).fill(-1);
  for (let o = 0; o < 2 * nflux; o++) { if (o === saute) continue; const s = (o & 1) ? -1 : 1, b = 24 * (o >> 1), a = V[b + 23]; let k = 0, mul = 1; for (let m = 19; m < 23; m++) { k += m26(s * (V[b + m] - a)) * mul; mul *= 26; } keys[o] = k; start[k + 1]++; }
  for (let k = 0; k < NK; k++) start[k + 1] += start[k]; const pos = start.slice(0, NK), items = new Int32Array(start[NK]); for (let o = 0; o < 2 * nflux; o++) if (keys[o] >= 0) items[pos[keys[o]]++] = o; return { start, items }; }
const IRK = LOT.includes('R') ? RKV.map(v => index(v, NW, -1)) : null, IGR = LOT.includes('G') ? index(GRV, NG, NUL >= 0 ? 2 * NUL + 1 : -1) : null, ZERO = new Int8Array(24);
const labR = o => 'RK' + (o >> 1) + sg((o & 1) ? -1 : 1), labG = o => 'GR' + (o >> 1) + '[' + GLAB[o >> 1] + ']' + sg((o & 1) ? -1 : 1);
let cnt = 'texte\tv\tsystemes_coherents\n', liste = 'texte\tlot\tflux\tc\tv\tn\tsysteme\n', log = 'verif_w24a2.js ' + LOT + ' -- ' + new Date().toLocaleString('fr-FR') + (NUL >= 0 ? ' ; flux Gromark nul : indice ' + NUL : '') + '\n';
for (let t = 0; t < TX.length; t++) { const id = TX[t][0], tx = TX[t][1].trim(), hist = new Array(25).fill(0), lister = T0 + t === 0; let requetes = 0;
  for (let dv = 0; dv < 4; dv++) { const tab = dv >> 1, a = AL[tab], sd = (dv & 1) ? 1 : -1, RC = Array.from(tx, ch => a.indexOf(ch)), D = POS.map(p => m26(RC[p] + sd * a.indexOf(KN[p])));
    const AC = []; for (let L = 1; L <= LMAX; L++) AC[L] = POS.map(p => p >= L ? RC[p - L] : 0);
    const r = new Int32Array(24);
    // jointure : r (residu de base), flux A eventuel (VA, bA, sA), objets B dans (VB, IDX), d'indice de flux > wmin
    const joint = (VA, bA, sA, VB, IDX, u0, wmin, v, etiq) => { requetes++; const a0 = r[23] - sA * VA[bA + 23]; let k = 0, mul = 1; for (let m = 19; m < 23; m++) { let x = (r[m] - sA * VA[bA + m] - a0) % 26; if (x < 0) x += 26; k += x * mul; mul *= 26; }
      for (let p = IDX.start[k], e = IDX.start[k + 1]; p < e; p++) { const o = IDX.items[p], w = o >> 1; if (w <= wmin) continue; const s = (o & 1) ? -1 : 1, b = 24 * w, vb = VB[b + 23]; let ok = true;
        for (let j = u0; j < 19; j++) if ((r[j] - sA * VA[bA + j] - a0 - s * (VB[b + j] - vb)) % 26 !== 0) { ok = false; break; }
        if (ok) { hist[v]++; if (lister && v >= SEUIL) liste += [id, LOT, NOM[dv], m26(a0 - s * vb), v, v + 1, etiq(o)].join('\t') + '\n'; } } };
    if (LOT === 'AAA') { for (let L1 = 1; L1 <= LMAX - 2; L1++) for (let L2 = L1 + 1; L2 <= LMAX - 1; L2++) for (let L3 = L2 + 1; L3 <= LMAX; L3++) { const u0 = U0(L3), v = 23 - u0;
          for (let sm = 0; sm < 8; sm++) { const s1 = (sm & 1) ? -1 : 1, s2 = (sm & 2) ? -1 : 1, s3 = (sm & 4) ? -1 : 1; requetes++; const c0 = m26(D[23] - s1 * AC[L1][23] - s2 * AC[L2][23] - s3 * AC[L3][23]); let ok = true;
            for (let j = u0; j < 23; j++) if (m26(D[j] - s1 * AC[L1][j] - s2 * AC[L2][j] - s3 * AC[L3][j]) !== c0) { ok = false; break; }
            if (ok) { hist[v]++; if (lister && v >= SEUIL) liste += [id, LOT, NOM[dv], c0, v, v + 1, 'AC' + L1 + sg(s1) + '|AC' + L2 + sg(s2) + '|AC' + L3 + sg(s3)].join('\t') + '\n'; } } } }
    else if (LOT === 'AAR' || LOT === 'AAG') { const VB = LOT === 'AAR' ? RKV[tab] : GRV, IDX = LOT === 'AAR' ? IRK[tab] : IGR, lab = LOT === 'AAR' ? labR : labG;
      for (let L1 = 1; L1 < LMAX; L1++) for (let L2 = L1 + 1; L2 <= LMAX; L2++) { const u0 = U0(L2), v = 23 - u0; for (let sm = 0; sm < 4; sm++) { const s1 = (sm & 1) ? -1 : 1, s2 = (sm & 2) ? -1 : 1;
            for (let j = u0; j < 24; j++) r[j] = D[j] - s1 * AC[L1][j] - s2 * AC[L2][j]; joint(ZERO, 0, 0, VB, IDX, u0, -1, v, o => 'AC' + L1 + sg(s1) + '|AC' + L2 + sg(s2) + '|' + lab(o)); } } }
    else { const VA = LOT === 'AGG' ? GRV : RKV[tab], NA = LOT === 'AGG' ? NG : NW, VB = LOT === 'ARR' ? RKV[tab] : GRV, IDX = LOT === 'ARR' ? IRK[tab] : IGR, labA = LOT === 'AGG' ? labG : labR, labB = LOT === 'ARR' ? labR : labG, meme = LOT !== 'ARG';
      for (let L = 1; L <= LMAX; L++) { const u0 = U0(L), v = 23 - u0; for (const s1 of [1, -1]) { for (let j = u0; j < 24; j++) r[j] = D[j] - s1 * AC[L][j];
          for (let w = 0; w < NA; w++) for (const sA of [1, -1]) { if (LOT === 'AGG' && w === NUL && sA < 0) continue; joint(VA, 24 * w, sA, VB, IDX, u0, meme ? w : -1, v, o => 'AC' + L + sg(s1) + '|' + labA(2 * w + (sA < 0 ? 1 : 0)) + '|' + labB(o)); } } } } }
  let tot = 0; for (let v = 4; v < 25; v++) if (hist[v]) { cnt += [id, v, hist[v]].join('\t') + '\n'; tot += hist[v]; }
  log += id + ' : requetes ' + requetes + ', systemes coherents a 4 verifications ou plus ' + tot + ' [' + hist.map((x, v) => x && v >= 4 ? v + ':' + x : '').filter(x => x).join(' ') + '] (' + Math.round((Date.now() - t00) / 1000) + ' s)\n'; }
const base = PRE + '_' + LOT + (T0 ? '_t' + T0 : ''); fs.writeFileSync(base + '_cnt.tsv', cnt); fs.writeFileSync(base + '_liste.tsv', liste); fs.writeFileSync(base + '_log.txt', log); process.stdout.write(log);
