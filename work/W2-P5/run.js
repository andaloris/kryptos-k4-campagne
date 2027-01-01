// W2-P5 : cle courante tiree de Carter. Node, stdlib seule.
const fs = require('fs');
const DIR = 'C:/Users/utilisateur/Desktop/k4-campagne/work/W2-P5/';
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const CT = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const POS = [], PT = [];
'EASTNORTHEAST'.split('').forEach((c, i) => { POS.push(21 + i); PT.push(c); });
'BERLINCLOCK'.split('').forEach((c, i) => { POS.push(63 + i); PT.push(c); });
const N = POS.length; // 24
function mkAlpha(s) { const idx = {}; for (let i = 0; i < 26; i++) idx[s[i]] = i; return { s, idx }; }
const AS = mkAlpha(STD), AK = mkAlpha(KRY);
const FORMS = ['Vig', 'Beau', 'Var'];
// variantes (a)+(b)
const V = [];
function addV(tag, aP, aC, aK) { FORMS.forEach(f => V.push({ name: tag + '/' + f, aP, aC, aK, form: f })); }
addV('std', AS, AS, AS); addV('kry', AK, AK, AK);
addV('P=std,C=kry,K=std', AS, AK, AS); addV('P=std,C=kry,K=kry', AS, AK, AK);
addV('P=kry,C=std,K=std', AK, AS, AS); addV('P=kry,C=std,K=kry', AK, AS, AK);
// variantes (c)
const VC = [];
[['std', AS], ['kry', AK]].forEach(([n, a]) => ['C-P', 'C+P'].forEach(f => VC.push({ name: n + '/' + f, a, form: f })));

function norm(raw) {
  raw = raw.replace(/T\s*H\s*E\s+T\s*O\s*M\s*B\s+O\s*F\s+T\s*U\s*T[\s\-—‑]*A\s*N\s*K\s*H[\s\-—‑]*A\s*M\s*E\s*N/gi, ' ');
  return raw.toUpperCase().replace(/[^A-Z]/g, '');
}
const toCodes = s => { const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) - 65; return a; };
const rev = a => { const b = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) b[i] = a[a.length - 1 - i]; return b; };
const mod = x => ((x % 26) + 26) % 26;

function reqKeys(ct, v) { // lettres de cle requises (codes 0..25) aux 24 positions
  const r = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const ci = v.aC.idx[ct[POS[i]]], pi = v.aP.idx[PT[i]];
    const ki = v.form === 'Vig' ? mod(ci - pi) : v.form === 'Beau' ? mod(ci + pi) : mod(pi - ci);
    r[i] = v.aK.s.charCodeAt(ki) - 65;
  }
  return r;
}
function shifts(ct, vc) {
  const r = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    const ci = vc.a.idx[ct[POS[i]]], pi = vc.a.idx[PT[i]];
    r[i] = vc.form === 'C-P' ? mod(ci - pi) : mod(ci + pi);
  }
  return r;
}
// recherche (a)/(b) sur un tableau de codes T ; retourne hist[v][score], best, hits24[v]=liste de w
function searchAB(T, ct, collectMin) {
  const L = T.length, W = L - 96;
  const reqs = V.map(v => reqKeys(ct, v));
  const hist = V.map(() => new Float64Array(N + 1));
  const best = V.map(() => ({ s: -1, w: [] }));
  const top = [];
  for (let w = 0; w < W; w++) {
    for (let k = 0; k < V.length; k++) {
      const rq = reqs[k]; let m = 0;
      for (let i = 0; i < N; i++) if (T[w + POS[i]] === rq[i]) m++;
      hist[k][m]++;
      const b = best[k];
      if (m > b.s) { b.s = m; b.w = [w]; } else if (m === b.s && b.w.length < 5) b.w.push(w);
      if (m >= collectMin) top.push([k, w, m]);
    }
  }
  return { W, hist, best, top };
}
const cntArr = new Int8Array(676), bestArr = new Int8Array(26);
function searchC(T, ct) {
  const L = T.length, W = L - 96;
  const sh = VC.map(vc => shifts(ct, vc));
  const viol = VC.map(() => new Float64Array(25));
  const compat = VC.map(() => []), compatBij = VC.map(() => []);
  const kl = new Uint8Array(N);
  for (let w = 0; w < W; w++) {
    for (let i = 0; i < N; i++) kl[i] = T[w + POS[i]];
    for (let k = 0; k < VC.length; k++) {
      const s = sh[k];
      bestArr.fill(0);
      for (let i = 0; i < N; i++) { const id = kl[i] * 26 + s[i]; const c = ++cntArr[id]; if (c > bestArr[kl[i]]) bestArr[kl[i]] = c; }
      let sum = 0; for (let l = 0; l < 26; l++) sum += bestArr[l];
      for (let i = 0; i < N; i++) cntArr[kl[i] * 26 + s[i]] = 0;
      const v = N - sum; viol[k][v]++;
      if (v === 0) {
        compat[k].push(w);
        // bijectif : lettres distinctes -> decalages distincts
        const seen = new Int16Array(26).fill(-1); let ok = true;
        for (let i = 0; i < N && ok; i++) { if (seen[s[i]] === -1) seen[s[i]] = kl[i]; else if (seen[s[i]] !== kl[i]) ok = false; }
        if (ok) compatBij[k].push(w);
      }
    }
  }
  return { W, viol, compat, compatBij };
}
function binomTail(m, n = 24, p = 1 / 26) {
  let tot = 0;
  for (let k = m; k <= n; k++) { let c = 1; for (let j = 0; j < k; j++) c = c * (n - j) / (j + 1); tot += c * Math.pow(p, k) * Math.pow(1 - p, n - k); }
  return tot;
}
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---- textes
const rawA = fs.readFileSync(DIR + 'dl/carter_A.txt', 'utf8'), rawB = fs.readFileSync(DIR + 'dl/carter_B.txt', 'utf8');
const sA = norm(rawA), sB = norm(rawB);
const A = toCodes(sA), B = toCodes(sB), Ar = rev(A), Br = rev(B);
const out = { LA: A.length, LB: B.length };
const alignA = A.length - 96, alignB = B.length - 96;
out.alignments = 2 * (alignA + alignB);
console.log('LA', A.length, 'LB', B.length, 'alignements (A,B x 2 sens)', out.alignments);

// ---- passage : comparaison A / B / K3
function around(s) { const i = s.indexOf('YESWONDERFULTHINGS'); return i < 0 ? null : s.slice(i - 900, i + 100); }
function lev(a, b) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }
const pa = around(sA), pb = around(sB);
const src = fs.readFileSync('C:/Users/utilisateur/Desktop/k4-campagne/data/sources.txt', 'utf8').split('\n');
const k3pt = src.find(l => l.startsWith('pt:K3noX\t')).split('\t')[1].trim();
if (pa && pb) {
  out.passage = { lenA: pa.length, lenB: pb.length, lev: lev(pa, pb) };
  // plus long facteur commun K3 / passage A
  let bestL = 0, bestS = '';
  const pall = sA.slice(sA.indexOf('YESWONDERFULTHINGS') - 2500, sA.indexOf('YESWONDERFULTHINGS') + 500);
  const seg = [];
  for (let i = 0; i < k3pt.length; i++) for (let l = 6; i + l <= k3pt.length; l++) { const sub = k3pt.substr(i, l); if (pall.includes(sub)) { if (l > bestL) { bestL = l; bestS = sub; } } else break; }
  // facteurs communs >= 12
  const found = []; let i = 0;
  while (i < k3pt.length) { let l = 0; while (i + l < k3pt.length && pall.includes(k3pt.substr(i, l + 1))) l++; if (l >= 10) { found.push(k3pt.substr(i, l)); i += l; } else i++; }
  out.passage.k3_common = found; out.passage.k3len = k3pt.length;
  console.log('passage A/B lev', out.passage.lev, 'sur', pa.length, pb.length, '\nfacteurs communs K3/Carter >=10:', found.join(' | '));
} else console.log('passage "yes wonderful things" absent de A ou B (OCR) :', !!pa, !!pb);

// ---- temoins plantes
function planted() {
  const res = [];
  const rnd = mulberry(12345);
  for (const dir of ['fwd', 'rev']) {
    const T = dir === 'fwd' ? A : Ar;
    const off = 40000 + Math.floor(rnd() * 100000);
    const keyL = i => String.fromCharCode(65 + T[off + i]);
    // clair : filler = autre extrait de A, cribs superposes
    const fill = sA.slice(20000, 20097).split('');
    for (let i = 0; i < N; i++) fill[POS[i]] = PT[i];
    const pt = fill.join('');
    for (const v of V) {
      let ct = '';
      for (let j = 0; j < 97; j++) {
        const pi = v.aP.idx[pt[j]], ki = v.aK.idx[keyL(j)];
        const ci = v.form === 'Vig' ? mod(pi + ki) : v.form === 'Beau' ? mod(ki - pi) : mod(pi - ki);
        ct += v.aC.s[ci];
      }
      const r = searchAB(T, ct, 24);
      const k = V.indexOf(v);
      const ok = r.top.some(t => t[0] === k && t[1] === off);
      res.push({ kind: 'AB', dir, variant: v.name, off, found: ok, hits24: r.top.length });
    }
    for (const vc of VC) {
      const perm = STD.split(''); for (let i = 25; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
      let ct = '';
      for (let j = 0; j < 97; j++) {
        const s = perm[T[off + j]].charCodeAt(0) - 65, pi = vc.a.idx[pt[j]];
        const ci = vc.form === 'C-P' ? mod(pi + s) : mod(s - pi);
        ct += vc.a.s[ci];
      }
      const r = searchC(T, ct), k = VC.indexOf(vc);
      res.push({ kind: 'C', dir, variant: vc.name, off, found: r.compat[k].includes(off), nCompat: r.compat[k].length, foundBij: r.compatBij[k].includes(off) });
    }
  }
  return res;
}
const pl = planted();
out.planted = pl;
console.log('temoins plantes retrouves :', pl.filter(x => x.found).length, '/', pl.length);
pl.filter(x => !x.found).forEach(x => console.log('  RATE', JSON.stringify(x)));

// ---- K4 reel
const arrays = [['A_fwd', A], ['A_rev', Ar], ['B_fwd', B], ['B_rev', Br]];
const agg = V.map(() => new Float64Array(N + 1)), aggV = VC.map(() => new Float64Array(25));
const bestOverall = V.map(() => ({ s: -1, where: '' }));
const compatTot = VC.map(() => 0), compatBijTot = VC.map(() => 0);
const hi = [];
for (const [nm, T] of arrays) {
  const r = searchAB(T, CT, 9);
  r.hist.forEach((h, k) => { for (let m = 0; m <= N; m++) agg[k][m] += h[m]; if (r.best[k].s > bestOverall[k].s) bestOverall[k] = { s: r.best[k].s, where: nm + '@' + r.best[k].w.join(',') }; });
  r.top.forEach(t => hi.push([nm, V[t[0]].name, t[1], t[2]]));
  const c = searchC(T, CT);
  c.viol.forEach((h, k) => { for (let m = 0; m <= 24; m++) aggV[k][m] += h[m]; compatTot[k] += c.compat[k].length; compatBijTot[k] += c.compatBij[k].length; });
}
const nAB = V.length * out.alignments, nC = VC.length * out.alignments;
out.nAB = nAB; out.nC = nC;
let maxAll = 0; bestOverall.forEach(b => { if (b.s > maxAll) maxAll = b.s; });
out.real = { bestOverall: bestOverall.map((b, k) => [V[k].name, b.s, b.where]), maxAll, hiScores: hi.sort((a, b) => b[3] - a[3]).slice(0, 15) };
out.real.pMaxAll_binom = binomTail(maxAll); out.real.bonferroni = 1 - Math.pow(1 - binomTail(maxAll), nAB);
// histogramme agrege
out.real.histAB = []; for (let m = 0; m <= N; m++) { let s = 0; agg.forEach(h => s += h[m]); out.real.histAB.push(s); }
out.real.expHist = []; for (let m = 0; m <= N; m++) out.real.expHist.push(nAB * (binomTail(m) - binomTail(m + 1)));
out.real.C = VC.map((v, k) => ({ name: v.name, compat: compatTot[k], compatBij: compatBijTot[k], minViol: aggV[k].findIndex(x => x > 0), violHist: Array.from(aggV[k]).slice(0, 14) }));
console.log('nAB', nAB, 'nC', nC, 'meilleur AB', maxAll, 'p binom', out.real.pMaxAll_binom.toExponential(2), 'bonf', out.real.bonferroni.toExponential(2));
console.log('histAB', out.real.histAB.join(' '));
console.log('expHist', out.real.expHist.map(x => x.toExponential(1)).join(' '));
console.log('meilleurs par variante', out.real.bestOverall.map(b => b.join(':')).join(' ; '));
console.log('top', JSON.stringify(out.real.hiScores));
console.log('C', JSON.stringify(out.real.C));

// ---- temoins melanges (hasard empirique), 4 melanges de A
out.shuf = [];
for (let sd = 1; sd <= 4; sd++) {
  const rnd = mulberry(1000 + sd), S = A.slice();
  for (let i = S.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = S[i]; S[i] = S[j]; S[j] = t; }
  const r = searchAB(S, CT, 99), c = searchC(S, CT);
  const bm = Math.max(...r.best.map(b => b.s));
  out.shuf.push({ seed: sd, windows: r.W, bestAB: bm, compat: c.compat.map(x => x.length), minViol: c.viol.map(h => Array.from(h).findIndex(x => x > 0)), violHist: c.viol.map(h => Array.from(h).slice(0, 12)) });
  console.log('melange', sd, 'meilleur AB', bm, 'compat', c.compat.map(x => x.length).join(','), 'minViol', out.shuf[sd - 1].minViol.join(','));
}
fs.writeFileSync(DIR + 'results.json', JSON.stringify(out, null, 1));
console.log('fini');
