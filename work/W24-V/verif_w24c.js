// work/W24-V/verif_w24c.js : session principale, vague 24. RECOMPTAGE A PART de la piste W24-C (une lettre perdue ou
// ajoutee, appliquee aux systemes a masque de E62) ; aucun code du sous-agent ; definitions prises dans
// work/W24-C/plan.md (indice vrai, delta, g, configurations, comptage des verifications).
// Hypothese : le texte grave e differe du vrai chiffre c par UNE lettre entre les mots connus. Indice vrai x = pos
//   (21-33), pos + delta (63-73). delta +1 : lettre omise a l'indice vrai g (34-63) ; delta -1 : lettre en trop a
//   l'indice grave g (34-62) ; delta 0 : regression. Masque monoalphabetique LIBRE mu + flux, tableau std ou KRYPTOS :
//   place P : mu(P_i) = A(C_i) + s1*x_i + s2*y_i   (test : lettre claire -> valeur, fonction injective)
//   place M : mu(A(P_i) + s1*x_i) = A(C_i) + s2*y_i (test : valeur f -> valeur g, fonction injective)
//   place C : C_i = mu(A(P_i) + s*y_i)              (test : valeur -> lettre chiffree, fonction injective)
//   AC(L) = rang de la lettre du vrai chiffre a x - L, lue dans le texte grave : z = x - L ; z < 0 : equation retiree ;
//     delta +1 : z < g -> e[z], z = g -> retiree, z > g -> e[z-1] ; delta -1 : z < g -> e[z], z >= g -> e[z+1].
//     Configuration = vecteur des 24 indices graves lus, dedoublonne sur g (representant : plus petit g).
//   RK = 17 430 fenetres distinctes de work/W6-R/textes.txt (rang de la lettre x) ; GR = 221 082 flux Gromark (amorces
//     2-5 chiffres, regles 1 et 2, 97 termes, doublons retires) ; PG = d*floor(x/q), q 2-26, d 1-25, dedoublonne sur
//     les 24 valeurs aux indices vrais.
//   Verifications v = positions utilisables - valeurs distinctes du cote depart (P : lettres claires ; M, C : valeurs).
// Lots : P_AC, P_ACAC, P_ACPG, P_ACRK, P_ACGR (masque en premier) ; M_PGAC, M_RKAC, M_GRAC (flux, masque, autocle) ;
//        sans autocle : P_PG, P_RK, P_GR, C_PG, C_RK, C_GR.
// Usage   : node work/W24-V/verif_w24c.js <delta 1|-1|0> <lot> <prefixe> [textes id<TAB>texte, ou -] [premier texte] [nombre]
//           W24C_SEUIL (defaut 4) : seuil de v pour lister les cellules du texte 0 ; W24C_CLASSES=1 : ecrit les classes.
// Sorties : <prefixe>_<lot>_d<delta>[_t<premier>]_cnt.tsv (texte, verifications, cellules coherentes),
//           ..._k4v4.tsv (cellules coherentes du texte 0 au seuil), ..._log.txt ; <prefixe>_classes_d<delta>.tsv.
'use strict';
const fs = require('fs'), arg = process.argv.slice(2), DELTA = +arg[0], LOT = arg[1], PRE = arg[2], FTX = arg[3] && arg[3] !== '-' ? arg[3] : 'work/W13-K/textes_nul.txt', T0 = +(arg[4] || 0), TN = +(arg[5] || 999);
const SEUIL = +(process.env.W24C_SEUIL || 4), t00 = Date.now(), N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const LOTS = { P_AC: ['P', 'AC', ''], P_ACAC: ['P', 'ACAC', ''], P_ACPG: ['P', 'AC', 'PG'], P_ACRK: ['P', 'AC', 'RK'], P_ACGR: ['P', 'AC', 'GR'], M_PGAC: ['M', 'AC', 'PG'], M_RKAC: ['M', 'AC', 'RK'], M_GRAC: ['M', 'AC', 'GR'],
  P_PG: ['P', '', 'PG'], P_RK: ['P', '', 'RK'], P_GR: ['P', '', 'GR'], C_PG: ['M', '', 'PG'], C_RK: ['M', '', 'RK'], C_GR: ['M', '', 'GR'] };
if (![1, -1, 0].includes(DELTA) || !LOTS[LOT] || !PRE) { console.error('usage : node verif_w24c.js <delta> <lot> <prefixe> [textes] [premier] [nombre]'); process.exit(2); }
const [PLACE, FAC, FST] = LOTS[LOT];
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), KN = new Array(N).fill(null); J.pairs.forEach(p => { KN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KN[i]) POS.push(i); if (POS.length !== 24) throw new Error('mots connus');
const XV = POS.map(p => p <= 33 ? p : p + DELTA), LET = POS.map(p => AL[0].indexOf(KN[p])), RP = AL.map(a => POS.map(p => a.indexOf(KN[p])));
const TXT = fs.readFileSync(FTX, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')), TX = TXT.slice(T0, T0 + TN);
// ---- configurations d'autocle
const GS = DELTA === 1 ? Array.from({ length: 30 }, (_, k) => 34 + k) : DELTA === -1 ? Array.from({ length: 29 }, (_, k) => 34 + k) : [0];
const src = (L, g) => Int16Array.from(XV, x => { const z = x - L; if (z < 0) return -1; if (DELTA === 1) return z < g ? z : z === g ? -1 : z - 1; if (DELTA === -1) return z < g ? z : z + 1; return z; });
const CONF = []; let classes = 'famille\tlags\tg\tg_representant\n';
if (FAC === 'AC') for (let L = 1; L <= 96; L++) { const vus = new Map(); for (const g of GS) { const v = src(L, g), k = v.join(','); if (!vus.has(k)) { vus.set(k, g); CONF.push({ lab: L + ':' + g, v1: v, v2: null }); } classes += 'AC\t' + L + '\t' + g + '\t' + vus.get(k) + '\n'; } }
else if (FAC === 'ACAC') for (let L1 = 1; L1 <= 95; L1++) for (let L2 = L1 + 1; L2 <= 96; L2++) { const vus = new Map(); for (const g of GS) { const v1 = src(L1, g), v2 = src(L2, g), k = v1.join(',') + '|' + v2.join(','); if (!vus.has(k)) { vus.set(k, g); CONF.push({ lab: L1 + ':' + L2 + ':' + g, v1, v2 }); } classes += 'ACAC\t' + L1 + ':' + L2 + '\t' + g + '\t' + vus.get(k) + '\n'; } }
else CONF.push({ lab: '-', v1: null, v2: null });
if (process.env.W24C_CLASSES === '1') fs.writeFileSync(PRE + '_classes_' + (FAC || 'sans') + '_d' + DELTA + '.tsv', classes);
// ---- catalogues de flux : valeurs aux 24 indices vrais, a plat (24 par flux) ; YT[tableau]
let NS = 0, YT = [null, null], SLAB = [];
if (FST === 'RK') { const WS = [], vus = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); WS.push(s); } }
  if (WS.length !== 17430) throw new Error('fenetres ' + WS.length); NS = WS.length; YT = AL.map(a => { const y = new Int8Array(24 * NS); WS.forEach((w, k) => { for (let j = 0; j < 24; j++) y[24 * k + j] = a.indexOf(w[XV[j]]); }); return y; }); SLAB = WS.map((_, k) => String(k)); }
else if (FST === 'GR') { const vus = new Set(), G = []; for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
      for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.join(''); if (vus.has(s)) continue; vus.add(s); G.push(k); SLAB.push(G.length - 1 + '|' + String(a).padStart(L, '0') + '/' + regle); }
  if (G.length !== 221082) throw new Error('gromark ' + G.length); NS = G.length; const y = new Int8Array(24 * NS); G.forEach((k, w) => { for (let j = 0; j < 24; j++) y[24 * w + j] = k[XV[j]]; }); YT = [y, y]; }
else if (FST === 'PG') { const vus = new Set(), G = []; for (let q = 2; q <= 26; q++) for (let d = 1; d <= 25; d++) { const v = XV.map(x => (d * Math.floor(x / q)) % 26), s = v.join(','); if (vus.has(s)) continue; vus.add(s); G.push(v); SLAB.push(G.length - 1 + '|' + q + ':' + d); }
  NS = G.length; const y = new Int8Array(24 * NS); G.forEach((v, w) => { for (let j = 0; j < 24; j++) y[24 * w + j] = v[j]; }); YT = [y, y]; }
// ---- ordre des positions pour la place P : lettres repetees d'abord, memes lettres cote a cote (sortie rapide)
const nbL = new Array(26).fill(0); LET.forEach(l => nbL[l]++); const ORDP = LET.map((_, j) => j).sort((a, b) => nbL[LET[b]] - nbL[LET[a]] || LET[a] - LET[b] || a - b), ORDN = LET.map((_, j) => j);
const ms = new Int32Array(26), mv = new Int32Array(26), us = new Int32Array(26); let stamp = 0; const U = new Int32Array(24), B = new Int32Array(24);
let cnt = 'texte\tverifications\tcellules_coherentes\n', k4 = 'texte\tlot\tdelta\tx\ty\ts1\ts2\ttab\tv\n', log = 'verif_w24c.js ' + LOT + ' delta ' + DELTA + ' -- ' + new Date().toLocaleString('fr-FR') + ' ; configurations ' + CONF.length + ', flux ' + NS + '\n';
const ncell = CONF.length * 2 * (FAC ? 2 : 1) * (FAC === 'ACAC' ? 2 : 1) * (FST ? 2 * NS : 1);
for (let t = 0; t < TX.length; t++) { const id = TX[t][0], tx = TX[t][1].trim(), hist = new Array(25).fill(0), liste = T0 + t === 0;
  for (let tab = 0; tab < 2; tab++) { const RCf = Array.from(tx, ch => AL[tab].indexOf(ch)), Y = YT[tab], RPt = RP[tab];
    for (const c of CONF) { let nU = 0; for (const j of (PLACE === 'P' ? ORDP : ORDN)) if ((!c.v1 || c.v1[j] >= 0) && (!c.v2 || c.v2[j] >= 0)) U[nU++] = j;
      let dl = 0, vuL = 0; for (let u = 0; u < nU; u++) { const b = 1 << LET[U[u]]; if (!(vuL & b)) { vuL |= b; dl++; } } const vP = nU - dl;
      for (const sa of (c.v1 ? [1, -1] : [1])) for (const sb of (c.v2 ? [1, -1] : [1])) { for (let u = 0; u < nU; u++) { const j = U[u]; B[j] = m26(RCf[POS[j]] + (c.v1 ? sa * RCf[c.v1[j]] : 0) + (c.v2 ? sb * RCf[c.v2[j]] : 0)); }
        if (stamp > 2000000000) { ms.fill(0); us.fill(0); stamp = 0; }
        if (!FST) { stamp++; let ok = true; for (let u = 0; u < nU; u++) { const j = U[u], D = B[j], l = LET[j]; if (ms[l] === stamp) { if (mv[l] !== D) { ok = false; break; } } else { if (us[D] === stamp) { ok = false; break; } ms[l] = stamp; mv[l] = D; us[D] = stamp; } }
          if (ok) { hist[vP]++; if (liste && vP >= SEUIL) k4 += [id, LOT, DELTA, c.lab, '-', c.v2 ? sa + '/' + sb : sa, '-', tab, vP].join('\t') + '\n'; } continue; }
        for (const ss of [1, -1]) { if (stamp > 2000000000) { ms.fill(0); us.fill(0); stamp = 0; }
          if (PLACE === 'P') { for (let w = 0, o = 0; w < NS; w++, o += 24) { stamp++; let ok = true;
              for (let u = 0; u < nU; u++) { const j = U[u], D = ss > 0 ? (B[j] + Y[o + j]) % 26 : (B[j] - Y[o + j] + 26) % 26, l = LET[j]; if (ms[l] === stamp) { if (mv[l] !== D) { ok = false; break; } } else { if (us[D] === stamp) { ok = false; break; } ms[l] = stamp; mv[l] = D; us[D] = stamp; } }
              if (ok) { hist[vP]++; if (liste && vP >= SEUIL) k4 += [id, LOT, DELTA, c.lab, SLAB[w], sa, ss, tab, vP].join('\t') + '\n'; } } }
          else { for (let w = 0, o = 0; w < NS; w++, o += 24) { stamp++; let ok = true, nd = 0;
              for (let u = 0; u < nU; u++) { const j = U[u], f = ss > 0 ? (RPt[j] + Y[o + j]) % 26 : (RPt[j] - Y[o + j] + 26) % 26, g = B[j]; if (ms[f] === stamp) { if (mv[f] !== g) { ok = false; break; } } else { if (us[g] === stamp) { ok = false; break; } ms[f] = stamp; mv[f] = g; us[g] = stamp; nd++; } }
              if (ok) { const v = nU - nd; hist[v]++; if (liste && v >= SEUIL) k4 += [id, LOT, DELTA, SLAB[w], c.lab, ss, sa, tab, v].join('\t') + '\n'; } } } } } } }
  let tot = 0; for (let v = 0; v < 25; v++) if (hist[v]) { cnt += [id, v, hist[v]].join('\t') + '\n'; tot += hist[v]; }
  log += id + ' : cellules ' + ncell + ', coherentes ' + tot + ' [' + hist.map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') + '] (' + Math.round((Date.now() - t00) / 1000) + ' s)\n'; }
const base = PRE + '_' + LOT + '_d' + DELTA + (T0 ? '_t' + T0 : ''); fs.writeFileSync(base + '_cnt.tsv', cnt); fs.writeFileSync(base + '_k4v4.tsv', k4); fs.writeFileSync(base + '_log.txt', log); process.stdout.write(log);
