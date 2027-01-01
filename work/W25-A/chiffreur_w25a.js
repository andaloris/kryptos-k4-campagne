// W25-A chiffreur_w25a.js : CHIFFREUR de temoins plantes pour les lots L1 (route x rot2, rot2 x route) et L2 (rot2 x rot2). Ecrit a part (Node) ; ne lit ni w25a.cs ni w19c.cs.
// Role    : applique vraiment T1, la cle periodique libre, T2 : Q[T1[i]] = P[i] ; Q2[j] = S(Q[j]) avec cle k[j mod p] ; C[T2[j]] = Q2[j].
//           flux 0 : A(C)-A(P)=k (std) ; 1 : A(C)+A(P)=k (std) ; 2, 3 : idem en alphabet KRYPTOS.
// Usage   : node chiffreur_w25a.js <graine>  -> temoins_L1.txt, temoins_L2.txt (id TAB texte) et temoins_L1_secrets.json, temoins_L2_secrets.json.
//           (job 0 de L1 = temoins TL1a_*, job 1 de L1 = TL1b_*, L2 = TL2_*)
// Entrees : ../W15-R/route.txt, ../W15-R/rot.txt (reconstruit ROUTE et ROT2 lui-meme : lignes lues dans l'ordre, permutation entiere dedoublonnee).
const fs = require('fs');
const N = 97; const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
function rng(seed) { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const seed = parseInt(process.argv[2] || '25', 10); const R = rng(seed); const ri = (n) => Math.floor(R() * n);
function readFile(fn, filt) {
  const out = []; const seen = new Set();
  for (const ln of fs.readFileSync(fn, 'latin1').split('\n')) {
    const f = ln.replace(/\r$/, '').split('\t'); if (f.length < 3) continue; if (filt && !f[0].startsWith(filt)) continue;
    if (!seen.has(f[2])) { seen.add(f[2]); out.push({ name: f[0], perm: f[2].split(' ').map(Number) }); }
  }
  return out;
}
const route = readFile('../W15-R/route.txt'), rot2 = readFile('../W15-R/rot.txt', 'rot2_');
const KNOWN = [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']];
const BASE = 'SLOWLYDESPERATLYSLOWLYTHEREMAINSOFPASSAGEDEBRISTHATENCUMBEREDTHELOWERPARTOFTHEDOORWAYWASREMOVEDWITHTREMBLINGHANDSIMADEATINYBREACH';
function plain() { const start = ri(BASE.length - N); const p = (BASE + BASE).substr(start, N).split(''); for (const [pos, w] of KNOWN) for (let i = 0; i < w.length; i++) p[pos + i] = w[i]; return p.join(''); }
function encrypt(P, T1, T2, flux, p, key) {
  const A = flux >= 2 ? KA : STD, sg = flux & 1; const Q = new Array(N);
  for (let i = 0; i < N; i++) Q[T1[i]] = P[i];
  const C = new Array(N);
  for (let j = 0; j < N; j++) { const a = A.indexOf(Q[j]), k = key[j % p]; C[T2[j]] = A[sg === 0 ? (a + k) % 26 : (((k - a) % 26) + 26) % 26]; }
  return C.join('');
}
const pick = (a) => a[ri(a.length)]; const first = (a) => a[0]; const last = (a) => a[a.length - 1];
const specs = {
  L1a: [[pick(route), pick(rot2), 0, 7, 'route x rot2 milieu'], [first(route), last(rot2), 3, 16, 'BORD : premiere route x derniere rot2, p = 16, flux 3 (KRYPTOS, c+p)'], [last(route), first(rot2), 1, 1, 'BORD : derniere route x premiere rot2, p = 1, flux 1 (c+p)']],
  L1b: [[pick(rot2), pick(route), 2, 11, 'rot2 x route, flux 2 (KRYPTOS, c-p)'], [last(rot2), first(route), 3, 16, 'BORD : derniere rot2 x premiere route, p = 16, flux 3'], [first(rot2), last(route), 1, 1, 'BORD : premiere rot2 x derniere route, p = 1, flux 1']],
  L2: [[pick(rot2), pick(rot2), 0, 5, 'rot2 x rot2 milieu'], [first(rot2), last(rot2), 3, 16, 'BORD : premiere x derniere rot2, p = 16, flux 3'], [last(rot2), first(rot2), 1, 1, 'BORD : derniere x premiere rot2, p = 1, flux 1'], [pick(rot2), pick(rot2), 2, 13, 'rot2 x rot2 flux 2']],
};
const outs = { L1: [], L2: [] }, secs = { L1: [], L2: [] };
for (const lot of Object.keys(specs)) {
  const grp = lot.startsWith('L1') ? 'L1' : 'L2';
  specs[lot].forEach((s, n) => {
    const [t1, t2, flux, p, note] = s; const P = plain(); const key = []; for (let r = 0; r < p; r++) key.push(ri(26));
    const id = 'T' + lot + '_' + (n + 1);
    outs[grp].push(id + '\t' + encrypt(P, t1.perm, t2.perm, flux, p, key));
    secs[grp].push({ id, note, T1: t1.name, T2: t2.name, flux, p, key, plain: P });
  });
}
for (const g of ['L1', 'L2']) { fs.writeFileSync('temoins_' + g + '.txt', outs[g].join('\n') + '\n'); fs.writeFileSync('temoins_' + g + '_secrets.json', JSON.stringify(secs[g], null, 1)); }
console.log('temoins ecrits (graine ' + seed + ')');
