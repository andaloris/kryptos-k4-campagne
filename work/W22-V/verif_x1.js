// work/W22-V/verif_x1.js : session principale, vague 22. ARBITRAGE de l'ecart signale par W22-A entre son lot D1
// (modele X1 sans troisieme etage : K4 coherent au decalage 9) et l'exclusion E20 (W3-M, lot M6 : decalages 1 a 12 et 43
// morts). Programme ecrit a part (aucun code de W22-A ni de W3-M).
// Modele X1 : y = masque libre des rangs du clair (injectif), A(C_i) = y_i + s*y_(i-L) pour i >= L (amorce libre), meme
//   tableau (std ou KRYPTOS), s = +1 ou -1.
// Deux tests exacts :
//   reduit  : seulement les equations ou les lettres claires i ET i-L sont connues (test de W22-A, 35 decalages) ;
//   complet : toutes les positions i >= L ; aux positions non connues y_i est une inconnue libre, qu'on elimine le long
//             de la chaine i, i+L, i+2L... : entre deux lettres connues a et b = a + kL d'une meme chaine,
//             y_b = K + (-s)^k * y_a avec K = somme alternee des rangs chiffres intermediaires (test de W3-M, L 1-96).
//   Dans les deux cas : aretes y_u = K + sg*y_v entre lettres claires ; par composante, 26 valeurs de depart, propagation,
//   controle de toutes les aretes et de l'injectivite ; puis choix d'une solution par composante a valeurs toutes
//   distinctes (retour arriere). Verifications v = aretes - (lettres touchees - composantes).
// Usage   : node work/W22-V/verif_x1.js <reduit|complet> <prefixe> [fichier de textes]
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt (defaut).
// Sorties : <prefixe>_cnt.tsv (texte, verifications, cellules coherentes), <prefixe>_cellules.tsv (texte, tableau, L, s, v
//           des cellules coherentes), <prefixe>_log.txt (K4 par decalage).
'use strict';
const fs = require('fs');
const MODE = process.argv[2], PRE = process.argv[3], FT = process.argv[4] || 'work/W13-K/textes_nul.txt';
if (!['reduit', 'complet'].includes(MODE) || !PRE) { console.error('usage : node verif_x1.js <reduit|complet> <prefixe> [textes]'); process.exit(2); }
const N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), KN = new Array(N).fill(-1); J.pairs.forEach(p => { KN[p.pos] = p.p.charCodeAt(0) - 65; });
const TX = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
function aretes(R, L, s) { const E = [];
  if (MODE === 'reduit') { for (let i = L; i < N; i++) if (KN[i] >= 0 && KN[i - L] >= 0) E.push({ u: KN[i], v: KN[i - L], K: R[i], sg: -s }); return E; }   // y_i = C_i - s*y_(i-L)
  for (let r = 0; r < L; r++) { let a = -1, K = 0, sg = 1;
    for (let i = r; i < N; i += L) { if (i >= L && a >= 0) { K = m26(R[i] - s * K); sg = -s * sg; }
      if (KN[i] >= 0) { if (a >= 0) E.push({ u: KN[i], v: KN[a], K, sg }); a = i; K = 0; sg = 1; } } }
  return E; }
function resout(E) {   // renvoie -1 (incoherent) ou le nombre de verifications
  if (!E.length) return 0; const adj = new Map(); for (const e of E) { for (const x of [e.u, e.v]) if (!adj.has(x)) adj.set(x, []); adj.get(e.u).push(e); if (e.v !== e.u) adj.get(e.v).push(e); }
  const comp = new Map(), comps = []; for (const x of adj.keys()) { if (comp.has(x)) continue; const c = comps.length, nodes = [x]; comp.set(x, c); for (let k = 0; k < nodes.length; k++) for (const e of adj.get(nodes[k])) for (const z of [e.u, e.v]) if (!comp.has(z)) { comp.set(z, c); nodes.push(z); } comps.push(nodes); }
  const sols = comps.map((nodes, c) => { const out = [], es = E.filter(e => comp.get(e.u) === c);
    for (let y0 = 0; y0 < 26; y0++) { const val = new Map([[nodes[0], y0]]); let ok = true, chg = true;
      while (chg && ok) { chg = false; for (const e of es) { const hu = val.has(e.u), hv = val.has(e.v);
          if (hu && hv) { if (val.get(e.u) !== m26(e.K + e.sg * val.get(e.v))) { ok = false; break; } }
          else if (hv) { val.set(e.u, m26(e.K + e.sg * val.get(e.v))); chg = true; } else if (hu) { val.set(e.v, m26(e.sg * (val.get(e.u) - e.K))); chg = true; } } }
      if (ok && new Set(val.values()).size === val.size) out.push([...val.values()]); }
    return out; });
  if (sols.some(s => !s.length)) return -1;
  const pris = new Uint8Array(26); const rec = c => { if (c === sols.length) return true; for (const s of sols[c]) { if (s.some(v => pris[v])) continue; for (const v of s) pris[v] = 1; if (rec(c + 1)) return true; for (const v of s) pris[v] = 0; } return false; };
  return rec(0) ? E.length - (adj.size - comps.length) : -1; }
const LAGS = []; for (let L = 1; L <= 96; L++) if (MODE === 'complet' || KN.some((x, i) => x >= 0 && i >= L && KN[i - L] >= 0)) LAGS.push(L);
let tsv = 'texte\tverifications\tcellules_coherentes\n', cel = 'texte\ttableau\tL\ts\tv\n', log = 'verif_x1.js ' + MODE + ' ; decalages ' + LAGS.length + ' ; cellules par texte ' + LAGS.length * 4 + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
for (const tx of TX) { const h = new Array(40).fill(0), parL = new Map(); let n = 0;
  for (let tab = 0; tab < 2; tab++) { const R = Int8Array.from(tx.t, ch => AL[tab].indexOf(ch));
    for (const L of LAGS) for (const s of [1, -1]) { const v = resout(aretes(R, L, s)); if (v < 0) continue; n++; h[v]++; cel += [tx.id, tab, L, s, v].join('\t') + '\n'; const p = parL.get(L) || [0, 0]; p[0]++; p[1] = Math.max(p[1], v); parL.set(L, p); } }
  for (let v = 0; v < 40; v++) if (h[v]) tsv += [tx.id, v, h[v]].join('\t') + '\n';
  log += tx.id + ' : coherentes ' + n + ' [' + h.map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') + ']' + (tx.id === 'K4' || FT !== 'work/W13-K/textes_nul.txt' ? ' ; par decalage (nombre/v max) : ' + [...parL.entries()].map(([L, p]) => L + ':' + p[0] + '/v' + p[1]).join(' ') : '') + '\n'; }
if (MODE === 'complet') { const R = [0, 1].map(tab => Int8Array.from(TX[0].t, ch => AL[tab].indexOf(ch))), vs = []; for (const L of LAGS) { let m = 99; for (let tab = 0; tab < 2; tab++) for (const s of [1, -1]) { const E = aretes(R[tab], L, s), adj = new Set(); E.forEach(e => { adj.add(e.u); adj.add(e.v); }); m = Math.min(m, E.length); } vs.push(L + ':' + m); }
  log += 'aretes (equations entre lettres connues) par decalage, test complet : ' + vs.join(' ') + '\n'; }
fs.writeFileSync(PRE + '_cnt.tsv', tsv); fs.writeFileSync(PRE + '_cellules.tsv', cel); fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log.split('\n').filter(l => /^verif|^K4|^X1|^aretes/.test(l)).join('\n') + '\n');
