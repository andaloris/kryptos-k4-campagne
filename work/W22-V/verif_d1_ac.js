// work/W22-V/verif_d1_ac.js : session principale, vague 22. Recomptage A PART du lot L1 de W22-B : une cle periodique
// libre + deux flux pris parmi autocle par le chiffre (AC), autocle par le clair (AP), fenetre de la sculpture (RK),
// avec UNE LETTRE PERDUE OU AJOUTEE dans la gravure (classe D1). Adapte de mon recomptage work/W17-B/verif_principale.js
// (aucun code du sous-agent) ; definitions prises dans work/W22-V/consigne_W22-B.txt et work/W22-B/plan.md.
// Hypothese : d[i] = k[x mod p] + s1 + s2 (mod 26), p 1-20, 4 flux d (std/KRYPTOS, c-p / c+p), x = indice VRAI :
//   x = i (mots connus 21-33), x = i + delta (63-73). delta = +1 : lettre omise a l'indice vrai g (34-63), vrai chiffre
//   c[z] = e[z] (z < g), inconnue (z = g), e[z-1] (z > g) ; delta = -1 : lettre en trop a l'indice grave g (34-62),
//   c[z] = e[z] (z < g), e[z+1] (z >= g) ; delta = 0 : regression (c = e).
//   AC(L, s) = s * rang de c[x-L], utilisable si x-L >= 0 et c[x-L] connue ; depend de g : pour chaque texte on ne garde
//     que les configurations DISTINCTES (lettres lues aux positions utilisables du systeme + ces positions).
//   AP(L, s) = s * rang du clair a l'indice vrai x-L, utilisable si cet indice porte une lettre connue ; sans g.
//   RK(w, s) = s * rang de la lettre x de la fenetre w (17 430 fenetres distinctes de work/W6-R/textes.txt).
//   Lots : B1 {AC,AC} L1 < L2 ; B2 {AC,RK} ; B3 {AC,AP} ; B4 {AP,AP} L1 < L2 ; B5 {AP,RK} ; L de 1 a 96, deux signes par flux.
//   Coherent si e = d - s1 - s2 est constant sur chaque rang de cle (x mod p) ; verifications v = equations utilisables
//   - rangs touches. Un systeme n'est compte que s'il a au moins 1 verification.
// Usage   : node work/W22-V/verif_d1_ac.js <delta 0|1|-1> <lots, ex. B1,B3,B4> [textes ou -] [prefixe] [dossier des comptes a comparer]
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt (defaut), work/W6-R/textes.txt ; comparaison (si le fichier
//           existe) : <dossier>/k4_<lot>_cnt.tsv, lignes « texte, jeu, lot, colonnes par nombre de verifications »,
//           jeu 0 (delta 0, dossier par defaut work/W17-B), 25 (delta -1) ou 26 (delta +1, defaut work/W22-B).
// Sorties : <prefixe>_delta<d>_<lots>_cnt.tsv (lot, delta, texte, verifications, systemes coherents),
//           <prefixe>_delta<d>_<lots>_sys.tsv (systemes coherents a 6 verifications ou plus, 7 ou plus pour B2 et B5, du premier texte ou des
//           temoins), <prefixe>_delta<d>_<lots>_log.txt. Prefixe par defaut : work/W22-V/d1ac.
'use strict';
const fs = require('fs');
const DELTA = parseInt(process.argv[2], 10), LOTS = (process.argv[3] || '').split(',').filter(x => x);
if (![0, 1, -1].includes(DELTA) || !LOTS.length) { console.error('usage : node verif_d1_ac.js <0|1|-1> <lots> [textes|-] [prefixe] [dossier]'); process.exit(2); }
const FT = process.argv[4] && process.argv[4] !== '-' ? process.argv[4] : 'work/W13-K/textes_nul.txt', TEM = FT !== 'work/W13-K/textes_nul.txt';
const PRE = (process.argv[5] || 'work/W22-V/d1ac') + '_delta' + DELTA + '_' + LOTS.join(''), DIRAG = process.argv[6] || (DELTA === 0 ? 'work/W17-B' : 'work/W22-B'), JEU = DELTA === 0 ? '0' : DELTA === 1 ? '26' : '25';
const N = 97, t0 = Date.now(), AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const RG = AL.map(a => Int8Array.from({ length: 26 }, (_, id) => a.indexOf(String.fromCharCode(65 + id))));
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const prs = J.pairs.slice().sort((a, b) => a.pos - b.pos), POS = prs.map(p => p.pos), PLid = prs.map(p => p.p.charCodeAt(0) - 65), IDX = POS.map(i => i >= 63 ? i + DELTA : i);
const TX = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (POS.length !== 24 || (!TEM && (TX.length !== 21 || TX[0].t !== J.K4))) throw new Error('donnees');
const NT = TX.length, LC = TX.map(x => Int8Array.from(x.t, ch => ch.charCodeAt(0) - 65)), KV = new Map(IDX.map((x, k) => [x, k]));   // indice vrai -> numero de lettre connue
const dval = (t, dv, k) => RG[dv >> 1][LC[t][POS[k]]] + ((dv & 1) ? 1 : -1) * RG[dv >> 1][PLid[k]];
const GS = DELTA === 0 ? [0] : DELTA === 1 ? Array.from({ length: 30 }, (_, j) => 34 + j) : Array.from({ length: 29 }, (_, j) => 34 + j);
function cz(t, z, g) { if (z < 0) return -1; if (DELTA === 0) return z < N ? LC[t][z] : -1; if (z < g) return LC[t][z]; if (DELTA === 1) return z === g ? -1 : LC[t][z - 1]; return z + 1 < N ? LC[t][z + 1] : -1; }
const STRUCT = process.argv[7] === 'struct';
function ci(z, g) { if (z < 0) return -1; if (DELTA === 0) return z < N ? z : -1; if (z < g) return z; if (DELTA === 1) return z === g ? -1 : z - 1; return z + 1 < N ? z + 1 : -1; }   // indice GRAVE lu
const acIdx = (L, g) => IDX.map(x => ci(x - L, g)).join(',');
const acVec = (t, L, g) => IDX.map(x => cz(t, x - L, g));                        // lettre lue par AC a chaque lettre connue, -1 si inutilisable
const apSrc = L => IDX.map(x => KV.has(x - L) ? KV.get(x - L) : -1);             // numero de la lettre connue lue par AP, -1 sinon
const WR = [[], []]; { const vues = new Set();
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + N <= tx.length; o++) { const sub = tx.substr(o, N); if (vues.has(sub)) continue; vues.add(sub); for (let a = 0; a < 2; a++) WR[a].push(Int8Array.from(IDX, x => AL[a].indexOf(sub[x]))); } } }
const NW = WR[0].length; if (NW !== 17430) throw new Error('fenetres ' + NW);
// paires de positions voisines d'un meme rang de cle, par ensemble de positions utilisables (masque de 24 bits) et periode
const cachePaires = new Map();
function paires(mask) { let r = cachePaires.get(mask); if (r) return r; r = [];
  for (let p = 1; p <= 20; p++) { const last = new Map(), A = [], B = []; for (let k = 0; k < 24; k++) { if (!(mask >> k & 1)) continue; const rg = IDX[k] % p; if (last.has(rg)) { A.push(last.get(rg)); B.push(k); } last.set(rg, k); } r.push({ p, v: A.length, A, B }); }
  r = r.filter(x => x.v > 0); cachePaires.set(mask, r); return r; }
const nouveau = () => TX.map(() => new Array(25).fill(0));
let tsv = 'lot\tdelta\ttexte\tverifications\tsystemes_coherents\n', sys = 'lot\ttexte\tdetail\tp\tv\n', log = 'verif_d1_ac.js delta ' + DELTA + ' lots ' + LOTS.join(',') + ' textes ' + FT + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
const note = s => { log += s + '\n'; console.log(s); };
function rend(lot, cnt, nsys, n6) {
  for (let t = 0; t < NT; t++) for (let v = 1; v < 25; v++) if (cnt[t][v]) tsv += [lot, DELTA, TX[t].id, v, cnt[t][v]].join('\t') + '\n';
  const haut = t => cnt[t].slice(6).reduce((x, y) => x + y, 0), mel = []; for (let t = 1; t < NT; t++) mel.push(haut(t));
  note(lot + ' delta ' + DELTA + ' : systemes (1 verification ou plus) ' + TX[0].id + ' ' + nsys[0] + (NT > 1 ? ', autres ' + Math.min(...nsys.slice(1)) + ' a ' + Math.max(...nsys.slice(1)) : '') + ' ; a 6 ou plus ' + TX[0].id + ' ' + n6[0] + ' (' + Math.round((Date.now() - t0) / 1000) + ' s)');
  for (let t = 0; t < (TEM ? NT : 1); t++) note('    ' + TX[t].id + ' par nombre de verifications : ' + (cnt[t].map((x, v) => x ? v + ':' + x : '').filter(x => x).join(' ') || 'aucun systeme coherent') + ' ; coherents a 6 ou plus : ' + haut(t));
  if (!TEM && NT > 1) note('    melanges, coherents a 6 ou plus : ' + Math.min(...mel) + ' a ' + Math.max(...mel) + ' (somme ' + mel.reduce((x, y) => x + y, 0) + ') ; ' + mel.join(' '));
  const f = DIRAG + '/k4_' + lot + '_cnt.tsv'; if (TEM || !fs.existsSync(f)) { fs.writeFileSync(PRE + '_cnt.tsv', tsv); fs.writeFileSync(PRE + '_sys.tsv', sys); fs.writeFileSync(PRE + '_log.txt', log); return; }
  const ag = new Map(); for (const ln of fs.readFileSync(f, 'utf8').split(/\r?\n/)) { const q = ln.split('\t'); if (q.length > 5 && q[1] === JEU && q[2] === lot) ag.set(q[0], q.slice(3).map(Number)); }
  let same = 0, diff = 0; const ex = [];
  for (let t = 0; t < NT; t++) { const a = ag.get(TX[t].id); let ok = !!a; if (a) for (let v = 1; v < 25; v++) if ((a[v] || 0) !== cnt[t][v]) ok = false; if (ok) same++; else { diff++; if (ex.length < 4) ex.push(TX[t].id + ' ici ' + cnt[t].slice(1, 10).join(',') + ' ; fichier ' + (a ? a.slice(1, 10).join(',') : 'absent')); } }
  note('    comparaison a ' + f + ' (jeu ' + JEU + ') : histogrammes identiques ' + same + ' textes sur ' + NT + ', ecarts ' + diff + (ag.size ? ' ; premiere colonne du fichier pour ' + TX[0].id + ' : ' + (ag.get(TX[0].id) || ['?'])[0] : ' ; aucune ligne de ce jeu')); for (const e of ex) note('    ECART ' + e);
  fs.writeFileSync(PRE + '_cnt.tsv', tsv); fs.writeFileSync(PRE + '_sys.tsv', sys); fs.writeFileSync(PRE + '_log.txt', log); }
const maskDe = ok => { let m = 0; for (let k = 0; k < 24; k++) if (ok(k)) m |= 1 << k; return m; };
const liste = t => TEM || t === 0;

// ---------- B1, B3, B4 : essai direct ----------
for (const lot of ['B1', 'B3', 'B4']) { if (!LOTS.includes(lot)) continue; const cnt = nouveau(), nsys = new Array(NT).fill(0), n6 = new Array(NT).fill(0), e = new Int32Array(24), LL = [];
  if (lot === 'B3') { for (let L1 = 1; L1 <= 96; L1++) for (let L2 = 1; L2 <= 96; L2++) LL.push([L1, L2]); } else for (let L2 = 2; L2 <= 96; L2++) for (let L1 = 1; L1 < L2; L1++) LL.push([L1, L2]);
  for (const [L1, L2] of LL) { const a1 = lot === 'B4' ? apSrc(L1) : null, a2 = lot === 'B1' ? null : apSrc(L2); if ((a1 && a1.filter(x => x >= 0).length < 2) || (a2 && a2.filter(x => x >= 0).length < 2)) continue;
    for (let t = 0; t < NT; t++) { const cfg = new Map();   // configurations distinctes sur g
      for (const g of (lot === 'B4' ? [0] : GS)) { const v1 = a1 ? null : acVec(t, L1, g), v2 = lot === 'B1' ? acVec(t, L2, g) : null;
        const mask = maskDe(k => (a1 ? a1[k] >= 0 : v1[k] >= 0) && (a2 ? a2[k] >= 0 : v2[k] >= 0)); let key = mask + '|'; if (STRUCT) key = (a1 ? '' : acIdx(L1, g)) + '|' + (lot === 'B1' ? acIdx(L2, g) : ''); else for (let k = 0; k < 24; k++) if (mask >> k & 1) key += (v1 ? v1[k] : '') + '.' + (v2 ? v2[k] : '') + ',';
        if (!cfg.has(key)) cfg.set(key, { mask, v1, v2, g }); }
      for (const c of cfg.values()) { const PP = paires(c.mask); if (!PP.length) continue; const h = PP.filter(x => x.v >= 6).length;
        for (const s1 of [1, -1]) for (const s2 of [1, -1]) for (let dv = 0; dv < 4; dv++) { nsys[t] += PP.length; n6[t] += h; const a = dv >> 1;
          for (let k = 0; k < 24; k++) if (c.mask >> k & 1) e[k] = dval(t, dv, k) - s1 * (a1 ? RG[a][PLid[a1[k]]] : RG[a][c.v1[k]]) - s2 * (a2 ? RG[a][PLid[a2[k]]] : RG[a][c.v2[k]]);
          for (const pr of PP) { let ok = true; for (let k = 0; k < pr.v; k++) if ((e[pr.A[k]] - e[pr.B[k]]) % 26 !== 0) { ok = false; break; }
            if (ok) { cnt[t][pr.v]++; if (pr.v >= 6 && liste(t)) sys += [lot, TX[t].id, 'L1=' + L1 + ' L2=' + L2 + ' s1=' + s1 + ' s2=' + s2 + ' flux=' + dv + ' g=' + c.g, pr.p, pr.v].join('\t') + '\n'; } } } } } }
  rend(lot, cnt, nsys, n6); }

// ---------- table des fenetres ----------
function construit(pr, a) { const v = pr.v, kk = Math.min(v, 6), m = new Map(), Wa = WR[a];
  for (let w = 0; w < NW; w++) { const x = Wa[w]; let key = 0, mul = 1; for (let k = 0; k < kk; k++) { key += ((x[pr.A[k]] - x[pr.B[k]] + 26) % 26) * mul; mul *= 26; }
    if (v <= 6) m.set(key, (m.get(key) || 0) + 1); else { const l = m.get(key); if (l) l.push(w); else m.set(key, [w]); } } return m; }
function cherche(pr, a, map, tr, rec) { const v = pr.v, kk = Math.min(v, 6); let key = 0, mul = 1; for (let k = 0; k < kk; k++) { key += tr[k] * mul; mul *= 26; }
  const r = map.get(key); if (!r) return 0; if (v <= 6) return r; let n = 0; const Wa = WR[a];
  for (const w of r) { const x = Wa[w]; let ok = true; for (let k = 6; k < v; k++) if ((x[pr.A[k]] - x[pr.B[k]] + 26) % 26 !== tr[k]) { ok = false; break; } if (ok) { n++; if (rec) rec(w); } } return n; }

// ---------- B2 et B5 : un flux calcule + une fenetre ----------
for (const lot of ['B2', 'B5']) { if (!LOTS.includes(lot)) continue; const cnt = nouveau(), nsys = new Array(NT).fill(0), n6 = new Array(NT).fill(0), e = new Int32Array(24), tr = new Int32Array(24), b = new Int32Array(24);
  const groupes = new Map();   // masque -> taches { t, L, g, lettres (AC) ou sources (AP) }
  const pousse = (mask, x) => { if (!groupes.has(mask)) groupes.set(mask, []); groupes.get(mask).push(x); };
  for (let L = 1; L <= 96; L++) {
    if (lot === 'B5') { const src = apSrc(L), mask = maskDe(k => src[k] >= 0); if (src.filter(x => x >= 0).length < 2) continue; for (let t = 0; t < NT; t++) pousse(mask, { t, L, g: 0, src }); continue; }
    for (let t = 0; t < NT; t++) { const vus = new Set(); for (const g of GS) { const v1 = acVec(t, L, g), mask = maskDe(k => v1[k] >= 0); let key = mask + '|'; if (STRUCT) key = acIdx(L, g); else for (let k = 0; k < 24; k++) if (mask >> k & 1) key += v1[k] + ','; if (vus.has(key)) continue; vus.add(key); pousse(mask, { t, L, g, v1 }); } } }
  for (const [mask, taches] of groupes) for (const pr of paires(mask)) { const v = pr.v; for (const x of taches) { nsys[x.t] += NW * 16; if (v >= 6) n6[x.t] += NW * 16; }
    for (let a = 0; a < 2; a++) { const map = construit(pr, a);
      for (const x of taches) for (let dl = 0; dl < 2; dl++) for (const s1 of [1, -1]) { const dv = 2 * a + dl, t = x.t;
        for (let k = 0; k < 24; k++) if (mask >> k & 1) e[k] = dval(t, dv, k) - s1 * (lot === 'B2' ? RG[a][x.v1[k]] : RG[a][PLid[x.src[k]]]);
        for (let k = 0; k < v; k++) b[k] = m26(e[pr.A[k]] - e[pr.B[k]]);
        for (const s2 of [1, -1]) { for (let k = 0; k < v; k++) tr[k] = s2 === 1 ? b[k] : (26 - b[k]) % 26;
          cnt[t][v] += cherche(pr, a, map, tr, v >= 7 && liste(t) ? w => { sys += [lot, TX[t].id, 'L=' + x.L + ' s1=' + s1 + ' s2=' + s2 + ' flux=' + dv + ' g=' + x.g + ' fenetre=' + w, pr.p, v].join('\t') + '\n'; } : null); } } } }
  rend(lot, cnt, nsys, n6); }
note('Duree : ' + Math.round((Date.now() - t0) / 1000) + ' s'); fs.writeFileSync(PRE + '_log.txt', log);
