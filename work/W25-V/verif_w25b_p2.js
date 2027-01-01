// verif_w25b_p2.js : session principale (19/12). RECOMPTAGE A PART de la partie 2 de la piste W25-B : trois flux connus,
// sans cle libre, constante libre, avec UNE LETTRE PERDUE OU AJOUTEE entre les mots connus. Reprend la methode de mon
// programme de la vague 24 (work/W24-V/verif_w24a2.js, jointure exacte par cases) et y ajoute l'indice vrai et la lettre
// perdue ; aucun code du sous-agent ; definitions prises dans work/W25-B/plan.md (partie 2, lignes 23-27).
// Hypothese : d_j = c + s1*t1 + s2*t2 + s3*t3 (mod 26) aux lettres connues utilisables, c libre, d = un des 4 flux
//   (std c-p, std c+p, KRYPTOS c-p, KRYPTOS c+p), s = +1/-1. INDICE VRAI x_j = pos (21-33), pos + delta (63-73).
//   AC(L) : t = rang de la lettre chiffree VRAIE d'indice z = x_j - L, lue dans la gravure selon g :
//           delta +1 (lettre omise, g 34-63) : z < g -> e[z] ; z = g -> lettre j RETIREE ; z > g -> e[z-1] ;
//           delta -1 (lettre en trop, g 34-62) : z < g -> e[z] ; z >= g -> e[z+1] ; delta 0 : e[z].
//   RK(w) : lettre x_j de la fenetre w (17 430 fenetres) ; GR(g') : chiffre x_j du flux Gromark (221 082 flux ; le flux
//           nul n'a pas de signe -). Systeme = ensemble non ordonne de trois flux distincts.
//   U = lettres connues d'indice vrai >= Lmax, moins les lettres retirees ; n = |U| ; v = n - 1 ; compte a v >= 4.
//   Configurations d'autocle : pour un jeu de lags, les g qui donnent le meme vecteur de sources sur U(Lmax) sont UN
//   seul systeme (representant : le plus petit g).
// Methode : cases sur les 4 differences des lettres 69-73 (gravees) ; si l'une d'elles est retiree, le chiffre de case
//   correspondant est enumere (26 valeurs) ; chaque candidat est reverifie sur tout U.
// Usage   : node work/W25-V/verif_w25b_p2.js <delta 1|-1|0> <lot> <prefixe> [textes id<TAB>texte, ou -] [premier] [nombre]
//           lots : AAA AAR AAG ARR ARG AGG. W25B_SEUIL (defaut 6) : seuil de v pour lister les systemes du texte 0.
// Sorties : <prefixe>_<lot>_d<delta>[_t<premier>]_cnt.tsv (texte, v, systemes coherents), ..._liste.tsv, ..._log.txt.
'use strict';
const fs = require('fs'), arg = process.argv.slice(2), DELTA = +arg[0], LOT = arg[1], PRE = arg[2], FTX = arg[3] && arg[3] !== '-' ? arg[3] : 'work/W13-K/textes_nul.txt', T0 = +(arg[4] || 0), TN = +(arg[5] || 999);
if (![1, -1, 0].includes(DELTA) || !['AAA', 'AAR', 'AAG', 'ARR', 'ARG', 'AGG'].includes(LOT) || !PRE) { console.error('usage : node verif_w25b_p2.js <1|-1|0> <AAA|AAR|AAG|ARR|ARG|AGG> <prefixe> [textes] [premier] [nombre]'); process.exit(2); }
const SEUIL = +(process.env.W25B_SEUIL || 6), t00 = Date.now(), N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], NOM = ['std c-p', 'std c+p', 'kry c-p', 'kry c+p'], m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), KN = new Array(N).fill(null); J.pairs.forEach(p => { KN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KN[i]) POS.push(i); if (POS.length !== 24 || POS[13] !== 63 || POS[19] !== 69) throw new Error('mots connus');
const X = POS.map((p, j) => p + (j >= 13 ? DELTA : 0)), rng = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const GS = DELTA === 1 ? rng(34, 63) : DELTA === -1 ? rng(34, 62) : [0], LMAX = X[19], sg = s => s > 0 ? '+' : '-';
const TX = fs.readFileSync(FTX, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')).slice(T0, T0 + TN);
const U0 = L => { let j = 0; while (j < 24 && X[j] < L) j++; return j; };
// source gravee de la lecture AC(L) a la lettre connue j quand la lettre perdue ou ajoutee est g ; -1 = lettre retiree
const srcDe = (L, j, g) => { const z = X[j] - L; return DELTA === 0 ? z : DELTA === 1 ? (z < g ? z : z === g ? -1 : z - 1) : (z < g ? z : z + 1); };
// representants g des classes de configuration d'un jeu de lags croissants
function classes(Ls) { const u0 = U0(Ls[Ls.length - 1]), vus = new Set(), out = []; for (const g of GS) { let sig = ''; for (const L of Ls) for (let j = u0; j < 24; j++) sig += srcDe(L, j, g) + ','; if (!vus.has(sig)) { vus.add(sig); out.push(g); } } return out; }
// ---- catalogues (valeurs aux 24 lettres connues, lues a l'indice vrai)
let RKV = [null, null], NW = 0, GRV = null, NG = 0, GLAB = [], NUL = -1;
if (LOT.includes('R')) { const WS = [], vus = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); WS.push(s); } }
  if (WS.length !== 17430) throw new Error('fenetres ' + WS.length); NW = WS.length; RKV = AL.map(a => { const y = new Int8Array(24 * NW); WS.forEach((w, k) => { for (let j = 0; j < 24; j++) y[24 * k + j] = a.indexOf(w[X[j]]); }); return y; }); }
if (LOT.includes('G')) { const vus = new Set(), G = []; for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
      for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.join(''); if (vus.has(s)) continue; vus.add(s); if (!/[1-9]/.test(s)) NUL = G.length; G.push(k); GLAB.push(String(a).padStart(L, '0') + '/' + regle); }
  if (G.length !== 221082) throw new Error('gromark ' + G.length); NG = G.length; GRV = new Int8Array(24 * NG); G.forEach((k, w) => { for (let j = 0; j < 24; j++) GRV[24 * w + j] = k[X[j]]; }); }
// deux index par catalogue : cases sur les lettres connues 19-23 (gravees 69-73) et, en secours, sur 13-17 (63-67),
// pour les configurations ou une lettre de 19-23 est retiree (delta +1) : evite d'enumerer 26 cases par requete.
function index1(V, nflux, saute, b0) { const NK = 456976, start = new Int32Array(NK + 1), keys = new Int32Array(2 * nflux).fill(-1);
  for (let o = 0; o < 2 * nflux; o++) { if (o === saute) continue; const s = (o & 1) ? -1 : 1, b = 24 * (o >> 1), a = V[b + b0 + 4]; let k = 0, mul = 1; for (let m = b0; m < b0 + 4; m++) { k += m26(s * (V[b + m] - a)) * mul; mul *= 26; } keys[o] = k; start[k + 1]++; }
  for (let k = 0; k < NK; k++) start[k + 1] += start[k]; const pos = start.slice(0, NK), items = new Int32Array(start[NK]); for (let o = 0; o < 2 * nflux; o++) if (keys[o] >= 0) items[pos[keys[o]]++] = o; return { start, items }; }
const index = (V, nflux, saute) => [index1(V, nflux, saute, 19), index1(V, nflux, saute, 13)];
const IRK = LOT.includes('R') ? RKV.map(v => index(v, NW, -1)) : null, IGR = LOT.includes('G') ? index(GRV, NG, NUL >= 0 ? 2 * NUL + 1 : -1) : null, ZERO = new Int8Array(24);
const labR = o => 'RK' + (o >> 1) + sg((o & 1) ? -1 : 1), labG = o => 'GR' + (o >> 1) + '[' + GLAB[o >> 1] + ']' + sg((o & 1) ? -1 : 1);
// ---- jeux de lags et leurs classes (independants du texte)
const TUPLES = [], nA = LOT === 'AAA' ? 3 : LOT.startsWith('AA') ? 2 : 1;
if (nA === 3) { for (let L1 = 1; L1 <= LMAX - 2; L1++) for (let L2 = L1 + 1; L2 <= LMAX - 1; L2++) for (let L3 = L2 + 1; L3 <= LMAX; L3++) TUPLES.push([L1, L2, L3]); }
else if (nA === 2) { for (let L1 = 1; L1 < LMAX; L1++) for (let L2 = L1 + 1; L2 <= LMAX; L2++) TUPLES.push([L1, L2]); }
else for (let L = 1; L <= LMAX; L++) TUPLES.push([L]);
const CL = TUPLES.map(classes), NCONF = CL.reduce((s, c) => s + c.length, 0);
let cnt = 'texte\tv\tsystemes_coherents\n', liste = 'texte\tlot\tflux\tc\tv\tn\tsysteme\n', log = 'verif_w25b_p2.js delta ' + DELTA + ' lot ' + LOT + ' -- ' + new Date().toLocaleString('fr-FR') + ' ; jeux de lags ' + TUPLES.length + ', configurations (jeux de lags x classes de g) ' + NCONF + (NUL >= 0 ? ' ; flux Gromark nul : indice ' + NUL : '') + '\n';
for (let t = 0; t < TX.length; t++) { const id = TX[t][0], tx = TX[t][1].trim(), hist = new Array(25).fill(0), lister = T0 + t === 0; let requetes = 0, systemes = 0;
  for (let dv = 0; dv < 4; dv++) { const tab = dv >> 1, a = AL[tab], sd = (dv & 1) ? 1 : -1, RC = Array.from(tx, ch => a.indexOf(ch)), D = POS.map(p => m26(RC[p] + sd * a.indexOf(KN[p])));
    const acv = [new Int32Array(24), new Int32Array(24), new Int32Array(24)], use = new Uint8Array(24), r = new Int32Array(24), dg = new Int32Array(4), fr = new Int32Array(4), q = new Int32Array(24);
    // lit les autocles d'une configuration : valeurs acv[k][j], lettres utilisables use[j] ; renvoie n
    const charge = (Ls, g, u0) => { let n = 0; for (let j = u0; j < 24; j++) { let ok = 1; for (let k = 0; k < Ls.length; k++) { const s = srcDe(Ls[k], j, g); if (s < 0) ok = 0; else acv[k][j] = RC[s]; } use[j] = ok; n += ok; } return n; };
    // jointure : r (residu sur les lettres utilisables), flux A eventuel (VA, bA, sA), objets B (VB, IDX) d'indice > wmin
    const joint = (VA, bA, sA, VB, IDXS, u0, wmin, v, etiq) => { let IDX = IDXS[0], jr = 23, qr = 0;
      const scan = k => { requetes++; for (let p = IDX.start[k], e = IDX.start[k + 1]; p < e; p++) { const o = IDX.items[p], w = o >> 1; if (w <= wmin) continue; const s = (o & 1) ? -1 : 1, b = 24 * w, c = qr - s * VB[b + jr]; let ok = true;
          for (let j = u0; j < 24; j++) if (use[j] && j !== jr && (r[j] - sA * VA[bA + j] - s * VB[b + j] - c) % 26 !== 0) { ok = false; break; }
          if (ok) { hist[v]++; if (lister && v >= SEUIL) liste += [id, LOT, NOM[dv], m26(c), v, v + 1, etiq(o)].join('\t') + '\n'; } } };
      // case directe : les cinq lettres 19-23 utilisables, sinon les cinq lettres 13-17 (index de secours)
      const b0 = (use[19] && use[20] && use[21] && use[22] && use[23]) ? 19 : (u0 <= 13 && use[13] && use[14] && use[15] && use[16] && use[17]) ? 13 : -1;
      if (b0 >= 0) { IDX = IDXS[b0 === 19 ? 0 : 1]; jr = b0 + 4; qr = r[jr] - sA * VA[bA + jr]; let k = 0, mul = 1; for (let m = b0; m < b0 + 4; m++) { let x = (r[m] - sA * VA[bA + m] - qr) % 26; if (x < 0) x += 26; k += x * mul; mul *= 26; } scan(k); return; }
      // sinon : enumeration des chiffres de case manquants sur l'index 19-23
      while (!use[jr]) jr--; qr = r[jr] - sA * VA[bA + jr]; for (let m = 19; m < 24; m++) if (use[m]) q[m] = r[m] - sA * VA[bA + m];
      let nf = 0, m0 = -1;
      if (use[23]) { for (let m = 19; m < 23; m++) { if (use[m]) dg[m - 19] = m26(q[m] - q[23]); else fr[nf++] = m - 19; } }
      else { m0 = 22; while (!use[m0]) m0--; for (let m = 19; m < 23; m++) if (!use[m]) fr[nf++] = m - 19; }
      const enumer = fi => { if (fi === nf) { scan(dg[0] + 26 * dg[1] + 676 * dg[2] + 17576 * dg[3]); return; } for (let x = 0; x < 26; x++) { dg[fr[fi]] = x; enumer(fi + 1); } };
      if (m0 < 0) { if (nf === 0) scan(dg[0] + 26 * dg[1] + 676 * dg[2] + 17576 * dg[3]); else enumer(0); }
      else for (let tt = 0; tt < 26; tt++) { dg[m0 - 19] = tt; for (let m = 19; m < 23; m++) if (use[m] && m !== m0) dg[m - 19] = m26(tt + q[m] - q[m0]); enumer(0); } };
    for (let ti = 0; ti < TUPLES.length; ti++) { const Ls = TUPLES[ti], u0 = U0(Ls[Ls.length - 1]);
      for (const g of CL[ti]) { const n = charge(Ls, g, u0), v = n - 1; if (v < 4) continue; const eg = DELTA === 0 ? '' : '@g' + g;
        if (LOT === 'AAA') { let jr = 23; while (!use[jr]) jr--;
          for (let sm = 0; sm < 8; sm++) { const s1 = (sm & 1) ? -1 : 1, s2 = (sm & 2) ? -1 : 1, s3 = (sm & 4) ? -1 : 1; systemes++; const c0 = m26(D[jr] - s1 * acv[0][jr] - s2 * acv[1][jr] - s3 * acv[2][jr]); let ok = true;
            for (let j = u0; j < jr; j++) if (use[j] && m26(D[j] - s1 * acv[0][j] - s2 * acv[1][j] - s3 * acv[2][j]) !== c0) { ok = false; break; }
            if (ok) { hist[v]++; if (lister && v >= SEUIL) liste += [id, LOT, NOM[dv], c0, v, v + 1, 'AC' + Ls[0] + sg(s1) + '|AC' + Ls[1] + sg(s2) + '|AC' + Ls[2] + sg(s3) + eg].join('\t') + '\n'; } } }
        else if (nA === 2) { const VB = LOT === 'AAR' ? RKV[tab] : GRV, IDX = LOT === 'AAR' ? IRK[tab] : IGR, lab = LOT === 'AAR' ? labR : labG;
          for (let sm = 0; sm < 4; sm++) { const s1 = (sm & 1) ? -1 : 1, s2 = (sm & 2) ? -1 : 1; for (let j = u0; j < 24; j++) if (use[j]) r[j] = D[j] - s1 * acv[0][j] - s2 * acv[1][j];
            joint(ZERO, 0, 0, VB, IDX, u0, -1, v, o => 'AC' + Ls[0] + sg(s1) + '|AC' + Ls[1] + sg(s2) + '|' + lab(o) + eg); } }
        else { const VA = LOT === 'AGG' ? GRV : RKV[tab], NA = LOT === 'AGG' ? NG : NW, VB = LOT === 'ARR' ? RKV[tab] : GRV, IDX = LOT === 'ARR' ? IRK[tab] : IGR, labA = LOT === 'AGG' ? labG : labR, labB = LOT === 'ARR' ? labR : labG, meme = LOT !== 'ARG';
          for (const s1 of [1, -1]) { for (let j = u0; j < 24; j++) if (use[j]) r[j] = D[j] - s1 * acv[0][j];
            for (let w = 0; w < NA; w++) for (const sA of [1, -1]) { if (LOT === 'AGG' && w === NUL && sA < 0) continue; joint(VA, 24 * w, sA, VB, IDX, u0, meme ? w : -1, v, o => 'AC' + Ls[0] + sg(s1) + '|' + labA(2 * w + (sA < 0 ? 1 : 0)) + '|' + labB(o) + eg); } } } } } }
  let tot = 0; for (let v = 4; v < 25; v++) if (hist[v]) { cnt += [id, v, hist[v]].join('\t') + '\n'; tot += hist[v]; }
  log += id + ' : ' + (LOT === 'AAA' ? 'systemes ' + systemes : 'requetes ' + requetes) + ', systemes coherents a 4 verifications ou plus ' + tot + ' [' + hist.map((x, v) => x && v >= 4 ? v + ':' + x : '').filter(x => x).join(' ') + '] (' + Math.round((Date.now() - t00) / 1000) + ' s)\n'; }
const base = PRE + '_' + LOT + '_d' + DELTA + (T0 ? '_t' + T0 : ''); fs.writeFileSync(base + '_cnt.tsv', cnt); fs.writeFileSync(base + '_liste.tsv', liste); fs.writeFileSync(base + '_log.txt', log); process.stdout.write(log);
