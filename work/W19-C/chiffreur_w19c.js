// W19-C chiffreur_w19c.js : CHIFFREUR de temoins plantes (ecrit a part, Node ; ne lit ni w19c.cs ni son generateur).
// Role    : applique vraiment T1, la cle periodique libre, T2 : Q[T1[i]] = P[i] ; Q2[j] = S(Q[j]) avec cle k[j mod p] ; C[T2[j]] = Q2[j].
//           flux 0 : A(C)-A(P)=k (std) ; 1 : A(C)+A(P)=k (std) ; 2, 3 : idem en alphabet KRYPTOS.
// Usage   : node chiffreur_w19c.js <graine> -> ecrit temoins_<lot>.txt (id TAB texte) et temoins_<lot>_secrets.json pour K1 K2 K3 K4a K4b.
// Entrees : ../W15-R/{route,rail,rot}.txt, ../W4-K/mots.txt (reconstruit les ensembles lui-meme), plaintext ecrit en dur ci-dessous.
// Sorties : temoins_K1.txt ... temoins_K4b.txt, temoins_Kx_secrets.json.
const fs = require('fs');
const N = 97;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(parseInt(process.argv[2] || '19', 10));
const ri = (n) => Math.floor(R() * n);
// ---- ensembles (reconstruits ici) ----
const pool = new Map(); // cle (perm jointe) -> nom premier
function readFile(fn, filt) {
  const out = []; const seen = new Set();
  for (const ln of fs.readFileSync(fn, 'latin1').split('\n')) {
    const f = ln.replace(/\r$/, '').split('\t'); if (f.length < 3) continue;
    const key = f[2]; if (!pool.has(key)) pool.set(key, f[0]);
    if (filt && !f[0].startsWith(filt)) continue;
    if (!seen.has(key)) { seen.add(key); out.push({ name: f[0], perm: f[2].split(' ').map(Number) }); }
  }
  return out;
}
const route = readFile('../W15-R/route.txt'), rail = readFile('../W15-R/rail.txt'), rot = readFile('../W15-R/rot.txt');
const rot1 = rot.filter(x => x.name.startsWith('rot1_')), rot2 = rot.filter(x => x.name.startsWith('rot2_'));
function columnar(word, sens) {
  const w = word.length; const idx = [...Array(w).keys()];
  idx.sort((a, b) => word[a] < word[b] ? -1 : word[a] > word[b] ? 1 : a - b);
  const len = [], start = [];
  for (let c = 0; c < w; c++) len[c] = Math.floor(N / w) + (c < N % w ? 1 : 0);
  let s = 0; for (const c of idx) { start[c] = s; s += len[c]; }
  const T = []; for (let i = 0; i < N; i++) { const c = i % w, row = Math.floor(i / w); T[i] = start[c] + (sens === 0 ? row : len[c] - 1 - row); }
  return T;
}
function inv(T) { const r = []; for (let i = 0; i < N; i++) r[T[i]] = i; return r; }
const words = [...new Set(fs.readFileSync('../W4-K/mots.txt', 'latin1').split('\n').map(x => x.trim().toUpperCase()).filter(x => x))];
const mcAll = [];
for (const w of words) for (const sens of [0, 1]) { const T = columnar(w, sens); mcAll.push({ name: 'mc:' + w + '_sens=' + sens + '_direct', perm: T, word: w }); mcAll.push({ name: 'mc:' + w + '_sens=' + sens + '_inverse', perm: inv(T), word: w }); }
// noms canoniques (premier nom dans l'ordre route, rail, rot, mc) : pour les MC, premier mc rencontre
const canon = new Map(); for (const [k, v] of pool) canon.set(k, v);
for (const m of mcAll) { const k = m.perm.join(' '); if (!canon.has(k)) canon.set(k, m.name); }
const cname = (perm) => canon.get(perm.join(' '));
// ---- clair ----
const KNOWN = [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']];
const BASE = 'SLOWLYDESPERATLYSLOWLYTHEREMAINSOFPASSAGEDEBRISTHATENCUMBEREDTHELOWERPARTOFTHEDOORWAYWASREMOVEDWITHTREMBLINGHANDSIMADEATINYBREACH';
function plain() {
  const start = ri(BASE.length - N); let p = (BASE + BASE).substr(start, N).split('');
  for (const [pos, w] of KNOWN) for (let i = 0; i < w.length; i++) p[pos + i] = w[i];
  return p.join('');
}
function encrypt(P, T1, T2, flux, p, key) {
  const A = flux >= 2 ? KA : STD, sg = flux & 1; const Q = new Array(N);
  for (let i = 0; i < N; i++) Q[T1[i]] = P[i];
  const C = new Array(N);
  for (let j = 0; j < N; j++) {
    const a = A.indexOf(Q[j]), k = key[j % p]; const c = sg === 0 ? (a + k) % 26 : (((k - a) % 26) + 26) % 26;
    C[T2[j]] = A[c];
  }
  return C.join('');
}
// ---- temoins ----
const big = mcAll.filter(m => m.word.length >= 9), small = mcAll.filter(m => m.word.length < 9);
const w14 = mcAll.filter(m => m.word.length === 14);
const pick = (a) => a[ri(a.length)];
const rest = (a, b) => { const s = new Set(b.map(x => x.perm.join(' '))); return a.filter(x => !s.has(x.perm.join(' '))); };
const rall = []; { const s = new Set(); for (const l of [route, rail, rot]) for (const x of l) { const k = x.perm.join(' '); if (!s.has(k)) { s.add(k); rall.push(x); } } }
const specs = {
  K1: [[pick(big), pick(small), 0, 7, 'grand x petit'], [pick(small), pick(big), 2, 12, 'petit x grand'], [pick(w14), pick(w14), 3, 16, 'BORD : 14 lettres x 14 lettres, p = 16'], [pick(big), pick(big), 1, 5, 'grand x grand']],
  K2: [[pick(mcAll), pick(route), 1, 5, 'mc x route'], [pick(rot), pick(mcAll), 2, 11, 'rot x mc'], [pick(w14), pick(rail), 3, 16, 'BORD : mc 14 lettres x rail, p = 16']],
  K3: [[pick(rail), pick(rail), 0, 9, 'rail x rail'], [pick(rail), pick(route), 3, 16, 'BORD : rail x route p = 16'], [pick(route), pick(rail), 1, 3, 'route x rail'], [pick(route), pick(route), 2, 13, 'route x route']],
  K4a: [[pick(rot1), pick(route), 3, 16, 'BORD : rot1 x route p = 16'], [pick(rest(rall, rot1)), pick(rot1), 0, 8, 'tout x rot1'], [pick(rot1), pick(rail), 1, 12, 'rot1 x rail']],
  K4b: [[pick(rail), pick(rot2), 2, 16, 'BORD : rail x rot2 p = 16'], [pick(rot2), pick(rail), 3, 6, 'rot2 x rail'], [pick(rail), pick(rot2), 0, 10, 'rail x rot2']],
};
for (const lot of Object.keys(specs)) {
  const lines = [], secrets = [];
  specs[lot].forEach((s, n) => {
    const [t1, t2, flux, p, note] = s; const P = plain(); const key = []; for (let r = 0; r < p; r++) key.push(ri(26));
    const C = encrypt(P, t1.perm, t2.perm, flux, p, key); const id = 'T' + lot + '_' + (n + 1);
    lines.push(id + '\t' + C);
    secrets.push({ id, note, T1: cname(t1.perm), T2: cname(t2.perm), flux, p, key, plain: P });
  });
  fs.writeFileSync('temoins_' + lot + '.txt', lines.join('\n') + '\n'); fs.writeFileSync('temoins_' + lot + '_secrets.json', JSON.stringify(secrets, null, 1));
}
console.log('temoins ecrits (graine ' + (process.argv[2] || '19') + ')');
