// work/W23-V/verif_x1f.js : session principale, vague 23. RECOMPTAGE A PART (prepare d'avance) de la piste W23-A :
// masque libre PUIS autocle sur le texte masque, PLUS un troisieme etage a flux connu partout, test complet par chaines.
// Meme principe que work/W22-V/verif_x1.js (lot sans flux), etendu ; aucun code du sous-agent.
// Modele : y_i = mu(noeud_i), A(C_i) = (texte autocle)_i ; relation chainee a travers les positions inconnues.
//   lot A  : flux AC(L2), t_i = A(C_(i-L2)) pour i >= L2, place (a) : A(C_i) = y_i + s*y_(i-L) + e*t_i ; pour i < L2
//            l'equation de i est perdue (chaine coupee). L2 1-96, e = +1/-1.
//   lot Ba : fenetre de la sculpture, place (a) (apres l'autocle)   : r_j = A(C_j) - e*t_j ; noeuds = lettres claires.
//   lot Bb : place (b) (entre masque et autocle) : w = y + e*t, A(C_i) = w_i + s*w_(i-L) ; arete entre connus a, b :
//            y_u = (K - e*t_b + sg*e*t_a) + sg*y_v, K calcule sans flux.
//   lot Bc : place (c) (avant le masque) : noeud = (A(P_i) + e*t_i) mod 26 ; chaines sans flux.
//   Arete : y_u = K + sg*y_v. Par composante : 26 valeurs de depart, propagation, controle des aretes et de
//   l'injectivite ; puis une solution par composante a valeurs toutes distinctes (retour arriere, plafonne a 200 000
//   pas : au-dela la cellule est comptee « non resolue », a part). Verifications v = aretes - (noeuds - composantes).
//   Decalages sans arete : sautes (toujours coherents, v = 0).
// Usage   : node work/W23-V/verif_x1f.js <A|Ba|Bb|Bc> <prefixe> <texte debut> <texte fin> [fichier de textes ou -] [decalage seul]
//           avec un « decalage seul » L : passage restreint a ce decalage, toutes les cellules coherentes listees.
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt (defaut), work/W6-R/textes.txt (fenetres, meme ordre que
//           work/W22-V/verif_w22a.js).
// Sorties : <prefixe>_cnt.tsv (lot, texte, verifications, cellules coherentes), <prefixe>_cellules.tsv (cellules
//           coherentes a v >= 3 : texte, tableau, L, s, flux, e, v), <prefixe>_log.txt.
'use strict';
const fs = require('fs');
const [LOT, PRE, T0s, T1s, FTa, LSa] = process.argv.slice(2), T0 = parseInt(T0s, 10), T1 = parseInt(T1s, 10), FT = FTa && FTa !== '-' ? FTa : 'work/W13-K/textes_nul.txt', LR = (LSa || '').split('-').map(x => parseInt(x, 10)), LSEUL = LR.length === 1 ? (LR[0] || 0) : 0, LMIN = LR.length === 2 ? LR[0] : (LSEUL || 1), LMAX = LR.length === 2 ? LR[1] : (LSEUL || 96), SEUIL = process.env.X1F_SEUIL !== undefined ? parseInt(process.env.X1F_SEUIL, 10) : (LSEUL ? 0 : 3);
if (!['A', 'Ba', 'Bb', 'Bc', 'Da', 'Db', 'Dc'].includes(LOT) || !PRE || !(T0 >= 0) || !(T1 >= T0)) { console.error('usage : node verif_x1f.js <A|Ba|Bb|Bc> <prefixe> <t0> <t1> [textes]'); process.exit(2); }
const N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), KNL = new Array(N).fill(null); J.pairs.forEach(p => { KNL[p.pos] = p.p; });
const TX = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; }).slice(T0, T1 + 1);
let WS = [], WID = [], GRS = [];
if (LOT[0] === 'D') { const vus = new Set(); for (let Lg = 2; Lg <= 5; Lg++) for (let a = 0; a < Math.pow(10, Lg); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(97); let x = a; for (let j = Lg - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; } for (let n = Lg; n < 97; n++) k[n] = (regle === 1 ? k[n - Lg] + k[n - Lg + 1] : k[n - 1] + k[n - Lg]) % 10; const q = k.join(''); if (vus.has(q)) continue; vus.add(q); GRS.push(k); WID.push('GR' + regle + '_' + String(a).padStart(Lg, '0')); } if (GRS.length !== 221082) throw new Error('Gromark ' + GRS.length); }
if (LOT[0] === 'B') { const vus = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); WS.push(s); WID.push(f[0] + '@' + o); } } if (WS.length !== 17430) throw new Error('fenetres ' + WS.length); }
// segments d'une cellule (L, s, coupure L2) : liste { a, b, sg, inter : [positions j avec leur coefficient dans K] }
function segments(L, s, L2) { const S = [];
  for (let r = 0; r < L; r++) { let a = -1, inter = [], sg = 1;
    for (let i = r; i < N; i += L) { if (i >= L && i < L2) { a = -1; inter = []; sg = 1; }            // equation perdue : chaine coupee
      else if (i >= L && a >= 0) { for (const q of inter) q.c = -s * q.c; inter.push({ j: i, c: 1 }); sg = -s * sg; }   // K <- r_i - s*K
      if (KNL[i]) { if (a >= 0) S.push({ a, b: i, sg, inter: inter.map(q => ({ j: q.j, c: q.c })) }); a = i; inter = []; sg = 1; } } }
  return S; }
let NONRES = 0;
function resout(E) {   // E : aretes { u, v, K, sg } sur des noeuds 0-25 ; renvoie -1 ou v
  if (!E.length) return 0; const adj = new Map(); for (const e of E) { if (!adj.has(e.u)) adj.set(e.u, []); if (!adj.has(e.v)) adj.set(e.v, []); adj.get(e.u).push(e); if (e.v !== e.u) adj.get(e.v).push(e); }
  const comp = new Map(), comps = []; for (const x of adj.keys()) { if (comp.has(x)) continue; const c = comps.length, nodes = [x]; comp.set(x, c); for (let k = 0; k < nodes.length; k++) for (const e of adj.get(nodes[k])) for (const z of [e.u, e.v]) if (!comp.has(z)) { comp.set(z, c); nodes.push(z); } comps.push(nodes); }
  const sols = []; for (let c = 0; c < comps.length; c++) { const nodes = comps[c], es = E.filter(e => comp.get(e.u) === c), out = [];
    for (let y0 = 0; y0 < 26; y0++) { const val = new Map([[nodes[0], y0]]); let ok = true, chg = true;
      while (chg && ok) { chg = false; for (const e of es) { const hu = val.has(e.u), hv = val.has(e.v);
          if (hu && hv) { if (val.get(e.u) !== m26(e.K + e.sg * val.get(e.v))) { ok = false; break; } }
          else if (hv) { val.set(e.u, m26(e.K + e.sg * val.get(e.v))); chg = true; } else if (hu) { val.set(e.v, m26(e.sg * (val.get(e.u) - e.K))); chg = true; } } }
      if (ok && new Set(val.values()).size === val.size) out.push([...val.values()]); }
    if (!out.length) return -1; sols.push(out); }
  sols.sort((x, y) => x.length - y.length); const pris = new Uint8Array(26); let pas = 0, plafond = false;
  const rec = c => { if (c === sols.length) return true; for (const s of sols[c]) { if (++pas > 200000) { plafond = true; return true; } if (s.some(v => pris[v])) continue; for (const v of s) pris[v] = 1; if (rec(c + 1)) return true; for (const v of s) pris[v] = 0; } return false; };
  const ok = rec(0); if (plafond) NONRES++; return ok ? E.length - (adj.size - comps.length) : -1; }
const t0 = Date.now(); let tsv = 'lot\ttexte\tverifications\tcellules_coherentes\n', cel = 'texte\ttableau\tL\ts\tflux\te\tv\n', log = 'verif_x1f.js lot ' + LOT + ' textes ' + T0 + '-' + T1 + ' de ' + FT + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
for (const tx of TX) { const h = new Array(40).fill(0); let ncell = 0, ncoh = 0;
  for (let tab = 0; tab < 2; tab++) { const R = Int8Array.from(tx.t, ch => AL[tab].indexOf(ch)), KN = KNL.map(l => l ? AL[tab].indexOf(l) : -1);
    const W = LOT === 'A' ? null : LOT[0] === 'D' ? GRS : WS.map(w => Int8Array.from(w, ch => AL[tab].indexOf(ch)));
    for (let L = 1; L <= 96; L++) for (const s of [1, -1]) { if (L < LMIN || L > LMAX) continue;
      if (LOT === 'A') { for (let L2 = 1; L2 <= 96; L2++) { const S = segments(L, s, L2); if (!S.length) continue;
          for (const e of [1, -1]) { const E = S.map(g => { let K = 0; for (const q of g.inter) K += q.c * (R[q.j] - e * R[q.j - L2]); return { u: KN[g.b], v: KN[g.a], K: m26(K), sg: g.sg }; });
            ncell++; const v = resout(E); if (v < 0) continue; ncoh++; h[v]++; if (v >= SEUIL) cel += [tx.id, tab, L, s, 'AC' + L2, e, v].join('\t') + '\n'; } } continue; }
      const S = segments(L, s, 0); if (!S.length) continue; const K0 = S.map(g => { let K = 0; for (const q of g.inter) K += q.c * R[q.j]; return m26(K); });
      for (let w = 0; w < W.length; w++) { const t = W[w]; for (const e of [1, -1]) { let E;
          if (LOT[1] === 'a') E = S.map((g, k) => { let F = 0; for (const q of g.inter) F += q.c * t[q.j]; return { u: KN[g.b], v: KN[g.a], K: m26(K0[k] - e * F), sg: g.sg }; });
          else if (LOT[1] === 'b') E = S.map((g, k) => ({ u: KN[g.b], v: KN[g.a], K: m26(K0[k] - e * t[g.b] + g.sg * e * t[g.a]), sg: g.sg }));
          else E = S.map((g, k) => ({ u: m26(KN[g.b] + e * t[g.b]), v: m26(KN[g.a] + e * t[g.a]), K: K0[k], sg: g.sg }));
          ncell++; const v = resout(E); if (v < 0) continue; ncoh++; h[v]++; if (v >= SEUIL) cel += [tx.id, tab, L, s, WID[w], e, v].join('\t') + '\n'; } } } }
  for (let v = 0; v < 40; v++) if (h[v]) tsv += [LOT, tx.id, v, h[v]].join('\t') + '\n';
  log += tx.id + ' (' + Math.round((Date.now() - t0) / 1000) + ' s) : cellules avec arete ' + ncell + ', coherentes ' + ncoh + ' [' + h.map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') + ']\n';
  fs.writeFileSync(PRE + '_cnt.tsv', tsv); fs.writeFileSync(PRE + '_cellules.tsv', cel); fs.writeFileSync(PRE + '_log.txt', log); }
log += 'non resolues (plafond du retour arriere) : ' + NONRES + ' ; duree ' + Math.round((Date.now() - t0) / 1000) + ' s\n'; fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log);
