// W28-A : COPIE NON MODIFIEE de work/W21-B/cells21.js (md5 c3865ba5d73a45da542d2d0091976114 avant l'ajout de cette ligne d'en-tete). Utilisation W28-A : jeux 1..24 (SETS de lib21.js) en plus du jeu 0.
'use strict';
// cells21.js (W21-B) : cellules "masque libre + cle periodique p 1..7 + un flux" (types a-d de E50 lot 2), pour un JEU de cribs quelconque
//   (jeu 0 = base, jeux 25/26 = decalage d'indice delta = -1/+1 du bloc 2). Generalise work/W14-M/cells2.js (meme noyau evalEdges, copie lib21.js).
// Flux : vecteur tv[A][0..96] (A = 0 std, 1 KRYPTOS) ; fenetre RK : tv[A][j] = A(win[j]) ; Gromark : tv[0] = tv[1] = g (chiffre 0-9).
// Le flux et le rang de cle sont lus a l'indice i + dl (dl = delta pour les positions gravees >= 63, 0 sinon) : SET.dl, deja applique a rankArrays.
// Types : a masque cote clair (noeud = lettre claire, w = A(C) - s*t) ; b (noeud = A(C) - s*t, w = A(P)) ; c masque en dernier (noeud = lettre chiffree,
//   w = A(P) + s*t) ; d (noeud = A(P) + s*t, w = A(C)).   Indice de resultat : ((kind*7 + (p-1))*4 + A*2 + si)*NT + t   (si = 0 pour s=+1, 1 pour s=-1).
// Fournit : mkCtx, prep, streamCells, oneCell, readCell (lecture directe), scoreRead. Bibliotheque : require('./cells21.js').
const fs = require('fs'), path = require('path');
const X = require('./lib21.js');
const { AIDX, evalEdges, md } = X;
const AL = [X.STD, X.KA];
function mkCtx(setId) {
  const SET = X.SETS[setId]; if (SET.id !== setId) throw new Error('jeu'); const n = SET.n;
  const RKs = []; for (let p = 1; p <= 7; p++) RKs[p] = X.rankArrays(SET, p);
  const fl = new Int32Array(n); for (let e = 0; e < n; e++) fl[e] = SET.pos[e] + SET.dl[e];
  const aPs = [new Int32Array(n), new Int32Array(n)]; for (let A = 0; A < 2; A++) for (let e = 0; e < n; e++) aPs[A][e] = AIDX[A][SET.pc[e]];
  let delta = 0; for (let e = 0; e < n; e++) if (SET.dl[e] !== 0) delta = SET.dl[e];
  return { SET, n, RKs, fl, aPs, pcA: Int32Array.from(SET.pc), delta, M: [0, 1, 2, 3].map(() => new Int32Array(n)), W: [0, 1, 2, 3].map(() => new Int32Array(n)) };
}
function prep(ctx, texts) { // par texte : codes des lettres et indices (2 tableaux) aux positions du jeu
  const SET = ctx.SET, n = ctx.n;
  return texts.map((s) => { const d = { idx: [X.idxText(s, 0), X.idxText(s, 1)], cc: new Int32Array(n), ci: [new Int32Array(n), new Int32Array(n)] };
    for (let e = 0; e < n; e++) { d.cc[e] = s.charCodeAt(SET.pos[e]) - 65; d.ci[0][e] = d.idx[0][SET.pos[e]]; d.ci[1][e] = d.idx[1][SET.pos[e]]; } return d; });
}
// remplit res (Int8Array de taille 4*7*4*NT) pour un flux tv = [Int32Array(97) std, Int32Array(97) KRYPTOS]
function streamCells(ctx, tdata, tv, res) {
  const NT = tdata.length, n = ctx.n, fl = ctx.fl, pcA = ctx.pcA, RKs = ctx.RKs;
  const [Ma, Mb, Mc, Md] = ctx.M, [Wa, Wb, Wc, Wd] = ctx.W;
  for (let A = 0; A < 2; A++) {
    const ti = tv[A], aP = ctx.aPs[A];
    for (let si = 0; si < 2; si++) {
      const s = si === 0 ? 1 : -1;
      for (let t = 0; t < NT; t++) {
        const d = tdata[t], ci = d.ci[A];
        for (let e = 0; e < n; e++) {
          const tvv = ti[fl[e]] * s;
          Ma[e] = pcA[e]; Wa[e] = md(ci[e] - tvv);
          Mb[e] = Wa[e]; Wb[e] = aP[e];
          Mc[e] = d.cc[e]; Wc[e] = md(aP[e] + tvv);
          Md[e] = Wc[e]; Wd[e] = ci[e];
        }
        for (let p = 1; p <= 7; p++) {
          const R = RKs[p], base = (((p - 1) * 4 + A * 2 + si) * NT + t), step = 7 * 4 * NT;
          res[0 * step + base] = evalEdges(n, Ma, R, Wa, null);
          res[1 * step + base] = evalEdges(n, Mb, R, Wb, null);
          res[2 * step + base] = evalEdges(n, Mc, R, Wc, null);
          res[3 * step + base] = evalEdges(n, Md, R, Wd, null);
        }
      }
    }
  }
}
// une cellule isolee avec detail ; renvoie checks ou -1
function oneCell(ctx, d, tv, kind, p, A, si, detail) {
  const n = ctx.n, ti = tv[A], aP = ctx.aPs[A], s = si === 0 ? 1 : -1, ci = d.ci[A];
  const M = new Int32Array(n), W = new Int32Array(n);
  for (let e = 0; e < n; e++) { const tvv = ti[ctx.fl[e]] * s, x = md(ci[e] - tvv), v = md(aP[e] + tvv);
    if (kind === 0) { M[e] = ctx.pcA[e]; W[e] = x; } else if (kind === 1) { M[e] = x; W[e] = aP[e]; } else if (kind === 2) { M[e] = d.cc[e]; W[e] = v; } else { M[e] = v; W[e] = ci[e]; } }
  return evalEdges(n, M, ctx.RKs[p], W, detail);
}
// lecture directe : clair relu sur les 97 positions gravees avec la completion trouvee par le noyau (une valide parmi les possibles quand le systeme est sous-determine)
// positions i >= 63 : indice de flux et rang i + delta ; positions < 63 : i. '.' = non lisible.
function readCell(ctx, text, tvA, kind, p, A, si, detail) {
  const s = si === 0 ? 1 : -1, idxA = X.idxText(text, A), out = new Array(97).fill('.');
  const inv = new Array(26).fill(-1); for (let v = 0; v < 26; v++) if (detail.mask[v] >= 0) inv[detail.mask[v]] = v;
  for (let i = 0; i < 97; i++) {
    const fi = i + (i >= 63 ? ctx.delta : 0); if (fi < 0 || fi > 96) continue; const r = fi % p, kap = detail.key[r]; if (kap < 0) continue;
    const t = s * tvA[fi], c = idxA[i]; let pa = -1;
    if (kind === 0) { const x = md(c - t), l = inv[md(x + kap)]; if (l >= 0) { out[i] = String.fromCharCode(65 + l); } continue; }
    if (kind === 1) { const x = md(c - t); if (detail.mask[x] >= 0) pa = md(detail.mask[x] - kap); }
    else if (kind === 2) { const m = detail.mask[text.charCodeAt(i) - 65]; if (m >= 0) pa = md(m - kap - t); }
    else { const v = inv[md(c + kap)]; if (v >= 0) pa = md(v - t); }
    if (pa >= 0) out[i] = AL[A][pa];
  }
  return out.join('');
}
// notes quadgrammes (work/W2-P4/quadgrams.txt) ; fenetres de 4 lettres toutes lues dont une au moins hors lettres connues (positions du jeu de base 21-33, 63-73)
let QG = null, QF = 0;
function loadQuad() { if (QG) return; const ln = fs.readFileSync(path.join(X.ROOT, 'work/W2-P4/quadgrams.txt'), 'utf8').split(/\r?\n/); let tot = 0; const ks = [], cs = [];
  for (const l of ln) { const f = l.trim().split(/\s+/); if (f.length < 2 || f[0].length !== 4) continue; const c = parseFloat(f[1]); ks.push(f[0]); cs.push(c); tot += c; }
  QF = Math.log10(0.01 / tot); QG = new Float32Array(26 * 26 * 26 * 26).fill(QF);
  for (let i = 0; i < ks.length; i++) { const s = ks[i]; QG[(((s.charCodeAt(0) - 65) * 26 + s.charCodeAt(1) - 65) * 26 + s.charCodeAt(2) - 65) * 26 + s.charCodeAt(3) - 65] = Math.log10(cs[i] / tot); } }
const KNOWN = new Uint8Array(97); for (const q of X.CRIB_POS) KNOWN[q] = 1;
function scoreRead(rd) { loadQuad(); let n = 0, sum = 0;
  for (let q = 0; q + 4 <= 97; q++) { let ok = true, unk = false, ix = 0; for (let j = 0; j < 4; j++) { const c = rd.charCodeAt(q + j); if (c === 46) { ok = false; break; } if (!KNOWN[q + j]) unk = true; ix = ix * 26 + c - 65; }
    if (ok && unk) { n++; sum += QG[ix]; } }
  return { n, mean: n > 0 ? sum / n : -99 }; }
module.exports = { mkCtx, prep, streamCells, oneCell, readCell, scoreRead };
