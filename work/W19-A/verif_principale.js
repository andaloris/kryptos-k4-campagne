// W19-A : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent).
// Usage : node verif_principale.js > verif_principale.txt   (3 fils, une dizaine de minutes, pas de carte)
// Hypothese rejouee : fractionnement F (bifide sur carre 5x5, 6x6, 7x7 ; trifide 3x3x3 ; periode 2 a 20 avec tous les
//   decalages de bloc, ou message entier ; F ou son inverse) + UN etage : A1 autocle par le chiffre apres F
//   (D_i = TAB[A(C_i) - s.A(C_{i-L})], L 1-96, s = +-1, 2 tableaux) ; A2 cle periodique p 1-3 apres F (D = C - k ou
//   k - C) ; A3 cle periodique p 1-3 avant F (P' = P - k ou k - P, pas de 5x5). Definitions : plan.md du sous-agent.
// Test ecrit ici : chaque egalite relie une coordonnee d'une lettre du clair a une coordonnee d'une lettre de sortie ;
//   union-find sur les (lettre, axe) ; mort si deux lettres distinctes ont toutes leurs coordonnees dans les memes
//   classes, ou si plus de lettres requises que de cases ; sinon recherche exacte par retour arriere (une valeur par
//   classe, valeurs interchangeables : la nouvelle valeur ne depasse pas la plus grande utilisee + 1 ; cases
//   distinctes ; au plus R^(D-1) lettres par valeur d'un axe). Budget 300 000 noeuds, au-dela : INCONNU, compte a part.
//   Une solution 5x5 vaut en 6x6 et en 7x7 : on ne cherche le carre suivant que si le precedent echoue.
// Validation avant K4 : (1) recherche exacte contre la force brute sur des carres 3x3 ; (2) temoins plantes : carre
//   tire au hasard, clair au hasard avec les mots connus, chiffre par un chiffreur ecrit a part (fonction
//   fractionne) : les egalites doivent toutes etre vraies sur le vrai carre et le test doit dire coherent.
// Recomptage, compare cellule par cellule aux fichiers du sous-agent :
//   L0 (F seul, 1 680 cellules, 21 textes) ; A1 entier pour K4, M01 et M02 (res_A1.tsv) ; A2 et A3 aux periodes 1 et 2
//   pour les 21 textes (res_A2a.tsv, res_A3a.tsv) ; A2 et A3 a la periode 3 pour K4 seul, plus chaque cellule ou le
//   sous-agent trouve un melange coherent (res_A2b_*.tsv, res_A3b_*.tsv).
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path');
const DIR = __dirname, W = path.join(DIR, '..'), N = 97, STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', TABS = [STD, 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], TNOM = ['STD', 'KA'];
const FAMS = [{ nom: 'bif5', D: 2, R: 5 }, { nom: 'bif6', D: 2, R: 6 }, { nom: 'bif7', D: 2, R: 7 }, { nom: 'trif', D: 3, R: 3 }], BUDGET = 300000;
const RK = TABS.map(T => Int8Array.from(STD, ch => T.indexOf(ch))), LET = TABS.map(T => Int8Array.from(T, ch => ch.charCodeAt(0) - 65));
const m26 = x => ((x % 26) + 26) % 26;

// ---------- structures et egalites ----------
const STRUCTS = []; for (let per = 2; per <= 20; per++) for (let off = 0; off < per; off++) { const b = []; if (off > 0) b.push([0, off]); for (let s = off; s < N; s += per) b.push([s, Math.min(per, N - s)]); STRUCTS.push({ per, off, blocs: b }); }
STRUCTS.push({ per: 97, off: 0, blocs: [[0, N]] });
function donnees() { const J = JSON.parse(fs.readFileSync(path.join(W, 'W6-F', 'jeux.json'), 'utf8')), KN = new Int8Array(N).fill(-1); J.pairs.forEach(p => { KN[p.pos] = p.p.charCodeAt(0) - 65; });
  const TX = fs.readFileSync(path.join(W, 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], c: Int8Array.from(f[1].trim(), ch => ch.charCodeAt(0) - 65) }; });
  if (TX.length !== 21 || String.fromCharCode(...TX[0].c.map(x => x + 65)) !== J.K4) throw new Error('donnees'); let cm = 0; for (let i = 0; i < N; i++) if (KN[i] >= 0) cm |= 1 << KN[i]; return { KN, TX, cribMask: cm }; }
// egalites d'une structure : (position du clair, axe) = (position de la sortie Y, axe)
function egalites(st, D, dir, connu) { const pp = [], pa = [], yp = [], ya = []; for (const [s, Lb] of st.blocs) for (let k = 0; k < D * Lb; k++) { const i = k % Lb, a = (k / Lb) | 0, j = (k / D) | 0, b = k % D;
    if (dir === 0) { if (connu[s + i]) { pp.push(s + i); pa.push(a); yp.push(s + j); ya.push(b); } } else if (connu[s + j]) { pp.push(s + j); pa.push(b); yp.push(s + i); ya.push(a); } }
  return { n: pp.length, pp: Uint8Array.from(pp), pa: Uint8Array.from(pa), yp: Uint8Array.from(yp), ya: Uint8Array.from(ya) }; }

// ---------- solveur ----------
function creeSolveur() {
  const par = new Int8Array(78), root = new Int8Array(78), val = new Int8Array(78), nAss = new Int8Array(26), cntAx = new Int16Array(21), occ = new Int8Array(49);
  let D = 2, R = 5, cap = 5, nodes = 0, over = false, consMask = 0, consList = [], ord = [];
  const find = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  function prepare(nEq, A, B, d) { D = d; for (let i = 0; i < 78; i++) par[i] = i; consMask = 0;
    for (let e = 0; e < nEq; e++) { const a = find(A[e]), b = find(B[e]); if (a !== b) par[a] = b; consMask |= (1 << ((A[e] / 3) | 0)) | (1 << ((B[e] / 3) | 0)); }
    consList = []; for (let x = 0; x < 26; x++) if (consMask >> x & 1) { consList.push(x); for (let a = 0; a < D; a++) root[x * 3 + a] = find(x * 3 + a); }
    for (let i = 1; i < consList.length; i++) { const x = consList[i] * 3; for (let j = 0; j < i; j++) { const y = consList[j] * 3; if (root[x] === root[y] && root[x + 1] === root[y + 1] && (D === 2 || root[x + 2] === root[y + 2])) return false; } }
    return true; }
  function dfs(ci, maxv) { if (++nodes > BUDGET) { over = true; return false; } if (ci === ord.length) return true; const mem = ord[ci], lim = maxv + 1 < R ? maxv + 1 : R - 1;
    for (let v = 0; v <= lim; v++) { let bad = false;
      for (let q = 0; q < mem.length; q++) { const nd = mem[q], x = (nd / 3) | 0, a = nd - 3 * x; val[nd] = v; if (++cntAx[a * 7 + v] > cap) bad = true; if (++nAss[x] === D) { const cell = D === 2 ? val[x * 3] * R + val[x * 3 + 1] : (val[x * 3] * R + val[x * 3 + 1]) * R + val[x * 3 + 2]; if (++occ[cell] > 1) bad = true; } }
      if (!bad && dfs(ci + 1, v > maxv ? v : maxv)) return true;
      for (let q = mem.length - 1; q >= 0; q--) { const nd = mem[q], x = (nd / 3) | 0, a = nd - 3 * x; if (nAss[x] === D) { const cell = D === 2 ? val[x * 3] * R + val[x * 3 + 1] : (val[x * 3] * R + val[x * 3 + 1]) * R + val[x * 3 + 2]; occ[cell]--; } nAss[x]--; cntAx[a * 7 + v]--; }
      if (over) return false; }
    return false; }
  // 1 coherent, 0 mort, -1 inconnu ; reqMask = lettres qui doivent tenir dans le carre
  function cherche(r, reqMask) { R = r; const cells = D === 2 ? R * R : R * R * R, m = reqMask | consMask; let nreq = 0; for (let x = 0; x < 26; x++) if (m >> x & 1) nreq++; if (nreq > cells) return 0; cap = cells / R;
    const idx = new Map(), cls = []; for (const x of consList) for (let a = 0; a < D; a++) { const rt = root[x * 3 + a]; let k = idx.get(rt); if (k === undefined) { k = cls.length; idx.set(rt, k); cls.push([]); } cls[k].push(x * 3 + a); }
    const prevu = new Int8Array(26), pris = new Uint8Array(cls.length); ord = []; for (let n = 0; n < cls.length; n++) { let best = -1, bs = -1; for (let k = 0; k < cls.length; k++) { if (pris[k]) continue; let sc = cls[k].length; for (const nd of cls[k]) sc += 10 * prevu[(nd / 3) | 0]; if (sc > bs) { bs = sc; best = k; } } pris[best] = 1; ord.push(cls[best]); for (const nd of cls[best]) prevu[(nd / 3) | 0]++; }
    nAss.fill(0); cntAx.fill(0); occ.fill(0); nodes = 0; over = false; const ok = dfs(0, -1); return over ? -1 : ok ? 1 : 0; }
  // familles d'un type (D = 2 : 5, 6, 7 ; D = 3 : 3) : rend les statuts dans res (1 coherent, 0 mort, -1 inconnu)
  function familles(d, reqMask, sans5, res) { if (d === 3) { res[3] = cherche(3, reqMask); return; }
    let r5 = sans5 ? 0 : cherche(5, reqMask); if (r5 === 1) { res[0] = res[1] = res[2] = 1; return; } const r6 = cherche(6, reqMask); res[0] = r5; res[1] = r6; res[2] = r6 === 1 ? 1 : cherche(7, reqMask); }
  return { prepare, cherche, familles };
}

// ---------- A2 / A3 : nombre de cles coherentes d'une cellule ----------
// lot 2 : Y = D = C decale par la cle ; lot 3 : clair decale par la cle, Y = C. Rend [n5, n6, n7] ou [nTrif] et les inconnus.
function comptesCles(S, lot, D, eq, C, KN, cribMask, tab, form, p, A, B, Y) { const n = D === 2 ? [0, 0, 0, 0] : [0, 0, 0, 0], res = [0, 0, 0, 0], rk = RK[tab], lt = LET[tab], key = [0, 0, 0], nk = Math.pow(26, p); let unk = 0;
  for (let kk = 0; kk < nk; kk++) { let x = kk; for (let j = p - 1; j >= 0; j--) { key[j] = x % 26; x = (x - key[j]) / 26; }
    if (lot === 2) { for (let e = 0; e < eq.n; e++) { const q = eq.yp[e]; A[e] = KN[eq.pp[e]] * 3 + eq.pa[e]; B[e] = lt[m26(form === 0 ? rk[C[q]] - key[q % p] : key[q % p] - rk[C[q]])] * 3 + eq.ya[e]; } }
    else for (let e = 0; e < eq.n; e++) { const q = eq.pp[e]; A[e] = lt[m26(form === 0 ? rk[KN[q]] - key[q % p] : key[q % p] - rk[KN[q]])] * 3 + eq.pa[e]; B[e] = C[eq.yp[e]] * 3 + eq.ya[e]; }
    if (!S.prepare(eq.n, A, B, D)) continue; let req = 0x3ffffff;
    if (lot === 2) { req = cribMask; for (let i = 0; i < N; i++) req |= 1 << lt[m26(form === 0 ? rk[C[i]] - key[i % p] : key[i % p] - rk[C[i]])]; }
    res[0] = res[1] = res[2] = res[3] = 0; S.familles(D, req, lot === 3, res); for (let f = 0; f < 4; f++) { if (res[f] === 1) n[f]++; else if (res[f] === -1) unk++; } }
  return { n, unk }; }

if (!isMainThread && require.main === module) {
  const { tache, part, textes, ps } = workerData, { KN, TX, cribMask } = donnees(), connu = Array.from(KN, x => x >= 0), S = creeSolveur(), A = new Uint8Array(300), B = new Uint8Array(300), res = [0, 0, 0, 0];
  const EQ = [2, 3].map(D => STRUCTS.map(st => [0, 1].map(dir => egalites(st, D, dir, connu))));
  if (tache === 'A1') { const C = workerData.brut ? Int8Array.from(workerData.brut, ch => ch.charCodeAt(0) - 65) : TX[textes[0]].c, statut = new Uint8Array(4 * 210 * 2 * 96 * 2 * 2), Y = new Int8Array(N); let unk = 0;
    for (let L = 1; L <= 96; L++) for (let si = 0; si < 2; si++) for (let tab = 0; tab < 2; tab++) { const rk = RK[tab], lt = LET[tab], s = si === 0 ? 1 : -1; let ymask = cribMask; for (let i = L; i < N; i++) { Y[i] = lt[m26(rk[C[i]] - s * rk[C[i - L]])]; ymask |= 1 << Y[i]; }
        for (let st = 0; st < 210; st++) for (let dir = 0; dir < 2; dir++) for (let di = 0; di < 2; di++) { const D = di + 2, eq = EQ[di][st][dir]; let n = 0; for (let e = 0; e < eq.n; e++) if (eq.yp[e] >= L) { A[n] = KN[eq.pp[e]] * 3 + eq.pa[e]; B[n] = Y[eq.yp[e]] * 3 + eq.ya[e]; n++; }
            const fams = D === 2 ? [0, 1, 2] : [3]; let code; if (n === 0) code = [0, 0, 0, 0]; else if (!S.prepare(n, A, B, D)) code = [1, 1, 1, 1]; else { res[0] = res[1] = res[2] = res[3] = 0; S.familles(D, ymask, false, res); code = res.map(r => r === 1 ? 2 : r === 0 ? 1 : 3); }
            for (const f of fams) { if (code[f] === 3) unk++; statut[((((f * 210 + st) * 2 + dir) * 96 + (L - 1)) * 2 + si) * 2 + tab] = code[f]; } } }
    parentPort.postMessage({ statut, unk }); }
  else { const lot = tache === 'A2' ? 2 : 3, sortie = []; let unk = 0, essais = 0;
    for (let u = part; u < 420; u += 3) { const st = (u / 2) | 0, dir = u % 2; for (let di = 0; di < 2; di++) { const D = di + 2, eq = EQ[di][st][dir]; for (let tab = 0; tab < 2; tab++) for (let form = 0; form < 2; form++) for (const p of ps) for (const t of textes) { const r = comptesCles(S, lot, D, eq, TX[t].c, KN, cribMask, tab, form, p, A, B); unk += r.unk; essais += Math.pow(26, p); for (const f of (D === 2 ? [0, 1, 2] : [3])) if (r.n[f] > 0) sortie.push([f, st, dir, tab, form, p, t, r.n[f]]); } } }
    parentPort.postMessage({ sortie, unk, essais }); }
} else if (require.main === module) {
  const out = s => console.log(s), t0 = Date.now(), sec = () => Math.round((Date.now() - t0) / 1000) + ' s';
  const lance = (tache, parts, extra) => Promise.all(parts.map(pt => new Promise((ok, ko) => { const w = new Worker(__filename, { workerData: Object.assign({ tache, part: pt.part, textes: pt.textes }, extra || {}) }); w.on('message', ok); w.on('error', ko); })));
  (async () => { out('Recomptage W19-A par la session principale -- ' + new Date().toLocaleString('fr-FR')); out('');
    const S = creeSolveur(); let seed = 424242; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 9) % n; };
    // ----- validation 1 : force brute sur carres 3x3 (D = 2, R = 3) -----
    { let same = 0, diff = 0, sat = 0; for (let it = 0; it < 400; it++) { const m = 4 + rnd(4), ne = 2 + rnd(5), A = [], B = []; for (let e = 0; e < ne; e++) { A.push(rnd(m) * 3 + rnd(2)); B.push(rnd(m) * 3 + rnd(2)); } let req = 0; for (let x = 0; x < m; x++) req |= 1 << x;
        let brut = false; const pos = new Array(m), used = new Array(9).fill(false); (function rec(x) { if (brut) return; if (x === m) { for (let e = 0; e < ne; e++) { const la = (A[e] / 3) | 0, aa = A[e] % 3, lb = (B[e] / 3) | 0, ab = B[e] % 3, va = aa === 0 ? (pos[la] / 3) | 0 : pos[la] % 3, vb = ab === 0 ? (pos[lb] / 3) | 0 : pos[lb] % 3; if (va !== vb) return; } brut = true; return; } for (let c = 0; c < 9; c++) if (!used[c]) { used[c] = true; pos[x] = c; rec(x + 1); used[c] = false; } })(0);
        const v = S.prepare(ne, A, B, 2) ? S.cherche(3, req) : 0; if ((v === 1) === brut && v >= 0) same++; else diff++; if (brut) sat++; }
      out('Validation 1, recherche exacte contre la force brute (carres 3x3) : ' + same + ' verdicts identiques, ' + diff + ' ecart(s) ; coherentes ' + sat + ' sur ' + (same + diff)); }
    const { KN, TX, cribMask } = donnees(), connu = Array.from(KN, x => x >= 0);
    // ----- validation 2 : temoins plantes (chiffreur ecrit a part) -----
    function fractionne(X, coord, lettreEn, D, R, blocs, dir) { const Y = new Int8Array(N); for (const [s, Lb] of blocs) { const digs = []; if (dir === 0) { for (let a = 0; a < D; a++) for (let i = 0; i < Lb; i++) digs.push(coord[X[s + i]][a]); for (let j = 0; j < Lb; j++) { let c = 0; for (let b = 0; b < D; b++) c = c * R + digs[D * j + b]; if (lettreEn[c] < 0) return null; Y[s + j] = lettreEn[c]; } }
        else { for (let j = 0; j < Lb; j++) for (let b = 0; b < D; b++) digs.push(coord[X[s + j]][b]); for (let i = 0; i < Lb; i++) { let c = 0; for (let a = 0; a < D; a++) c = c * R + digs[a * Lb + i]; if (lettreEn[c] < 0) return null; Y[s + i] = lettreEn[c]; } } } return Y; }
    { let ok = 0, tot = 0, eqFausses = 0; const A = new Uint8Array(300), B = new Uint8Array(300), res = [0, 0, 0, 0]; for (const [fi, F] of FAMS.entries()) for (let it = 0; it < 150; it++) { const cells = Math.pow(F.R, F.D); let Y = null, coord, X, st, dir, garde = 0;
          while (!Y && garde++ < 500) { const lettres = fi === 0 ? 25 : 26, perm = Array.from({ length: cells }, (_, i) => i); for (let i = cells - 1; i > 0; i--) { const j = rnd(i + 1), t = perm[i]; perm[i] = perm[j]; perm[j] = t; } const lettreEn = new Int8Array(cells).fill(-1); coord = [];
            // en 5x5 : 25 lettres, la 26e (Q, absente des mots connus) n'est pas dans le carre et le clair ne l'emploie pas
            const liste = []; for (let x = 0; x < 26; x++) if (!(fi === 0 && x === 16)) liste.push(x); liste.forEach((x, k) => { lettreEn[perm[k]] = x; const c = []; let v = perm[k]; for (let a = F.D - 1; a >= 0; a--) { c[a] = v % F.R; v = (v - c[a]) / F.R; } coord[x] = c; });
            X = Int8Array.from({ length: N }, () => liste[rnd(lettres)]); for (let i = 0; i < N; i++) if (KN[i] >= 0) X[i] = KN[i]; st = STRUCTS[rnd(STRUCTS.length)]; dir = rnd(2); Y = fractionne(X, coord, lettreEn, F.D, F.R, st.blocs, dir); }
          if (!Y) continue; tot++; const eq = egalites(st, F.D, dir, connu); let ym = cribMask; for (let i = 0; i < N; i++) ym |= 1 << Y[i];
          for (let e = 0; e < eq.n; e++) { A[e] = KN[eq.pp[e]] * 3 + eq.pa[e]; B[e] = Y[eq.yp[e]] * 3 + eq.ya[e]; if (coord[KN[eq.pp[e]]][eq.pa[e]] !== coord[Y[eq.yp[e]]][eq.ya[e]]) eqFausses++; }
          let v = 0; if (S.prepare(eq.n, A, B, F.D)) { if (F.D === 3) v = S.cherche(3, ym); else v = S.cherche(F.R, ym); } if (v === 1) ok++; }
      out('Validation 2, temoins plantes (150 par famille, structure et sens au hasard) : ' + ok + ' coherents sur ' + tot + ' ; egalites fausses sur le vrai carre : ' + eqFausses + ' ; ' + sec()); out(''); }
    const lab = (lot, f, st, dir, fin) => lot + '|' + FAMS[f].nom + '|' + STRUCTS[st].per + '|' + STRUCTS[st].off + '|' + (dir === 0 ? 'enc' : 'dec') + '|' + fin;
    const lis = f => { const m = new Map(); if (!fs.existsSync(path.join(DIR, f))) return m; for (const l of fs.readFileSync(path.join(DIR, f), 'utf8').split(/\r?\n/)) { if (!/^A\d\|/.test(l)) continue; const c = l.split('\t'); m.set(c[0], c); } return m; };
    // ----- L0 : F seul (cle nulle du lot A2) -----
    { const A = new Uint8Array(300), B = new Uint8Array(300), par = new Array(21).fill(0); let unk = 0; const EQ = [2, 3].map(D => STRUCTS.map(st => [0, 1].map(dir => egalites(st, D, dir, connu))));
      for (let t = 0; t < 21; t++) for (let st = 0; st < 210; st++) for (let dir = 0; dir < 2; dir++) for (let di = 0; di < 2; di++) { const eq = EQ[di][st][dir], C = TX[t].c; for (let e = 0; e < eq.n; e++) { A[e] = KN[eq.pp[e]] * 3 + eq.pa[e]; B[e] = C[eq.yp[e]] * 3 + eq.ya[e]; } if (!S.prepare(eq.n, A, B, di + 2)) continue; const res = [0, 0, 0, 0]; S.familles(di + 2, 0x3ffffff, false, res); for (const r of res) { if (r === 1) par[t]++; else if (r === -1) unk++; } }
      out('L0, F seul (1 680 cellules par texte) : cellules coherentes par texte (K4 puis M01-M20) : ' + par.join(' ') + ' ; inconnus ' + unk + ' ; lignes du sous-agent dans res_L0.tsv (hors en-tete) : ' + fs.readFileSync(path.join(DIR, 'res_L0.tsv'), 'utf8').split(/\r?\n/).filter(l => l.trim() && !l.startsWith('label')).length + ' ; ' + sec()); }
    // ----- A1 : K4, M01, M02 -----
    { const R = await lance('A1', [0, 1, 2].map(t => ({ part: 0, textes: [t] }))), ag = lis('res_A1.tsv'), EQn = [2, 3].map(D => STRUCTS.map(st => [0, 1].map(dir => egalites(st, D, dir, connu)))); out('');
      out('A1, autocle : ' + ag.size + ' lignes du sous-agent (cellules ou au moins un texte est coherent) ; ' + sec());
      let eOk = 0, eKo = 0; for (let t = 0; t < 3; t++) { const stt = R[t].statut; let same = 0, diff = 0, inc = 0, coh = 0, e0 = 0, vues = 0; const ex = [];
        for (let f = 0; f < 4; f++) for (let st = 0; st < 210; st++) for (let dir = 0; dir < 2; dir++) for (let L = 1; L <= 96; L++) for (let si = 0; si < 2; si++) for (let tab = 0; tab < 2; tab++) { const code = stt[((((f * 210 + st) * 2 + dir) * 96 + (L - 1)) * 2 + si) * 2 + tab], l = lab('A1', f, st, dir, 'L' + L + '|' + (si === 0 ? 's+' : 's-') + '|' + TNOM[tab]), a = ag.get(l);
              if (code === 0) { e0++; if (a) diff++; continue; } vues++; if (t === 0 && a) { const eq = EQn[FAMS[f].D - 2][st][dir]; let n = 0; for (let e = 0; e < eq.n; e++) if (eq.yp[e] >= L) n++; if (n === +a[2]) eOk++; else eKo++; }
              const lui = a ? (+a[3 + t] > 0 ? 1 : 0) : 0; if (code === 3) { inc++; continue; } const moi = code === 2 ? 1 : 0; if (moi) coh++; if (moi === lui) same++; else { diff++; if (ex.length < 5) ex.push(l + ' : ici ' + moi + ', sous-agent ' + lui); } }
        out('  ' + TX[t].id + ' : cellules avec egalites ' + vues + ' (sans egalite ' + e0 + ') ; coherentes ici ' + coh + ' ; verdicts identiques ' + same + ', ecarts ' + diff + ', inconnus ici ' + inc); for (const e of ex) out('     ECART ' + e); }
      out('  nombre d\'egalites E des lignes du sous-agent (verifie sur K4) : ' + eOk + ' identiques, ' + eKo + ' ecart(s)'); }
    // ----- A2 et A3, periodes 1 et 2, 21 textes -----
    const tous = Array.from({ length: 21 }, (_, i) => i), cmp = (nom, R, fichiers, textes) => { const moi = new Map(); let unk = 0, essais = 0; for (const r of R) { unk += r.unk; essais += r.essais; for (const [f, st, dir, tab, form, p, t, n] of r.sortie) moi.set(lab(nom, f, st, dir, TNOM[tab] + '|f' + form + '|p' + p) + '\t' + t, n); }
      const lui = new Map(); for (const fi of fichiers) for (const [l, c] of lis(fi)) for (const t of textes) if (+c[3 + t] > 0) lui.set(l + '\t' + t, +c[3 + t]);
      let same = 0, diff = 0; const ex = []; for (const k of new Set([...moi.keys(), ...lui.keys()])) { if (moi.get(k) === lui.get(k)) same++; else { diff++; if (ex.length < 5) ex.push(k.replace('\t', ' ' ) + ' : ici ' + (moi.get(k) || 0) + ', sous-agent ' + (lui.get(k) || 0)); } }
      const k4 = [...moi.keys()].filter(k => k.endsWith('\t0')).length; out('  ' + nom + ' : ' + essais + ' cles essayees ; (cellule, texte) coherents ici ' + moi.size + ', chez le sous-agent ' + lui.size + ' ; identiques ' + same + ', ecarts ' + diff + ' ; cellules coherentes pour K4 ici : ' + k4 + ' ; inconnus ici ' + unk + ' ; ' + sec()); for (const e of ex) out('     ECART ' + e); for (const [k, n] of moi) out('     ' + k.split('\t')[0] + ' ' + TX[+k.split('\t')[1]].id + ' : ' + n + ' cle(s)'); };
    out(''); out('A2 et A3, periodes 1 et 2, K4 et les 20 melanges :');
    for (const lot of ['A2', 'A3']) { const R = await lance(lot, [0, 1, 2].map(part => ({ part, textes: tous })), { ps: [1, 2] }); cmp(lot, R, lot === 'A2' ? ['res_A2a.tsv'] : ['res_A3a.tsv'], tous); }
    // ----- periode 3 : K4 seul -----
    out(''); out('A2 et A3, periode 3, K4 seul :');
    for (const lot of ['A2', 'A3']) { const R = await lance(lot, [0, 1, 2].map(part => ({ part, textes: [0] })), { ps: [3] }); cmp(lot, R, lot === 'A2' ? ['res_A2b_f01.tsv', 'res_A2b_f23.tsv'] : ['res_A3b_f12.tsv', 'res_A3b_f3.tsv'], [0]); }
    // ----- periode 3 : cellules ou le sous-agent trouve un melange coherent -----
    { out(''); out('Periode 3, cellules ou le sous-agent trouve un melange coherent, rejouees ici pour ce melange :'); const A = new Uint8Array(300), B = new Uint8Array(300);
      for (const fi of ['res_A2b_f01.tsv', 'res_A2b_f23.tsv', 'res_A3b_f12.tsv', 'res_A3b_f3.tsv']) for (const [l, c] of lis(fi)) { const f = l.split('|'), fam = FAMS.findIndex(x => x.nom === f[1]), st = STRUCTS.findIndex(x => x.per === +f[2] && x.off === +f[3]), dir = f[4] === 'enc' ? 0 : 1, tab = TNOM.indexOf(f[5]), form = +f[6].slice(1), p = +f[7].slice(1), D = FAMS[fam].D, eq = egalites(STRUCTS[st], D, dir, connu);
          for (let t = 0; t < 21; t++) if (+c[3 + t] > 0) { const r = comptesCles(S, f[0] === 'A2' ? 2 : 3, D, eq, TX[t].c, KN, cribMask, tab, form, p, A, B); out('  ' + l + ' ' + TX[t].id + ' : cles coherentes ici ' + r.n[fam] + ', sous-agent ' + c[3 + t] + (r.n[fam] === +c[3 + t] ? ' (identique)' : ' (ECART)')); } } }
    out(''); out('Duree : ' + sec());
  })().catch(e => { console.error(e); process.exit(1); });
}
// exporte pour les controles annexes (verif_principale_panel.js, verif_principale_ecart.js) ; sans effet sur le recomptage
module.exports = { STRUCTS, FAMS, TNOM, RK, LET, m26, egalites, donnees, creeSolveur };

// 18/12 : gardes require.main et exports ajoutes pour work/W20-*/verif_principale.js ; lancement direct inchange.
