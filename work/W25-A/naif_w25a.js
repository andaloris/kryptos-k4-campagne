// W25-A naif_w25a.js : COPIE inchangee de work/W19-C/naif_w19c.js (test NAIF ecrit a part, Node) pour valider w25a.exe sur les lots L1 et L2 (A=route,B=rot2 ; A=rot2,B=route ; A=rot2,B=rot2).
// Role    : reconstruit lui-meme les ensembles (route, rail, rot, rot1, rot2, rall, mc, mcb, mcs, w5c, ident) et les lots, puis pour chaque couple (T1, T2) de la tranche
//           et chaque texte, flux 0-3, p 1-16, construit le dictionnaire rang -> valeur e et compte les systemes COHERENTS par (texte, flux, p, v), v = 24 - nombre de rangs.
// Usage   : node naif_w19c.js <prefixe> <textes> <lot|A=ens,B=ens> [job=i] [a=lo-hi] [b=lo-hi]
//           (tranche [lo,hi[ des indices des T1 puis des T2 du job ; defaut tout)
// Sorties : <prefixe>_cnt.tsv au meme format que w19c.exe (texte, lot, flux, p, v, nombre).
const fs = require('fs'); const N = 97;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const args = process.argv.slice(2); const prefix = args[0], tfile = args[1], lot = args[2];
const opt = (k) => { const a = args.find(x => x.startsWith(k + '=')); return a ? a.slice(k.length + 1) : null; };
const jeux = JSON.parse(fs.readFileSync(opt('jeux') || '../W6-F/jeux.json', 'utf8')); const KN = jeux.pairs.map(x => [x.pos, x.p]);
function readFile(fn, filt) {
  const out = []; const seen = new Set();
  for (const ln of fs.readFileSync(fn, 'latin1').split('\n')) {
    const f = ln.replace(/\r$/, '').split('\t'); if (f.length < 3) continue; if (filt && !f[0].startsWith(filt)) continue;
    if (!seen.has(f[2])) { seen.add(f[2]); out.push({ key: f[2], perm: f[2].split(' ').map(Number), big: false }); }
  }
  return out;
}
function columnar(word, sens) {
  const w = word.length; const idx = [...Array(w).keys()]; idx.sort((a, b) => word[a] < word[b] ? -1 : word[a] > word[b] ? 1 : a - b);
  const len = [], start = []; for (let c = 0; c < w; c++) len[c] = Math.floor(N / w) + (c < N % w ? 1 : 0);
  let s = 0; for (const c of idx) { start[c] = s; s += len[c]; }
  const T = []; for (let i = 0; i < N; i++) { const c = i % w, row = Math.floor(i / w); T[i] = start[c] + (sens === 0 ? row : len[c] - 1 - row); } return T;
}
const inv = (T) => { const r = []; for (let i = 0; i < N; i++) r[T[i]] = i; return r; };
const S = {};
S.route = readFile('../W15-R/route.txt'); S.rail = readFile('../W15-R/rail.txt'); S.rot = readFile('../W15-R/rot.txt');
S.rot1 = readFile('../W15-R/rot.txt', 'rot1_'); S.rot2 = readFile('../W15-R/rot.txt', 'rot2_');
S.rall = []; { const s = new Set(); for (const l of [S.route, S.rail, S.rot]) for (const x of l) if (!s.has(x.key)) { s.add(x.key); S.rall.push(x); } }
S.ident = [{ key: 'id', perm: [...Array(N).keys()], big: false }];
S.mc = []; S.mcb = []; S.mcs = []; { const seen = new Set(); const words = [...new Set(fs.readFileSync('../W4-K/mots.txt', 'latin1').split('\n').map(x => x.trim().toUpperCase()).filter(x => x))];
  for (const w of words) for (const sens of [0, 1]) { const T = columnar(w, sens); for (const P of [T, inv(T)]) { const k = P.join(' '); if (seen.has(k)) continue; seen.add(k); const o = { key: k, perm: P, big: w.length >= 9 }; S.mc.push(o); (o.big ? S.mcb : S.mcs).push(o); } } }
if (args.some(a => a.includes('w5c'))) S.w5c = readFile('../W15-R/w5c.txt');
// grand = vrai pour les permutations MC engendrees par un mot >= 9 lettres (une permutation MC d'abord vue comme petite reste petite : meme regle que le programme)
const rest = (a, b) => { const s = new Set(b.map(x => x.key)); return a.filter(x => !s.has(x.key)); };
function jobsOf(lot) {
  if (lot === 'K1') return [{ A: S.mc, B: S.mc, ss: true }];
  if (lot === 'K2') return [{ A: S.mc, B: S.rall }, { A: S.rall, B: S.mc }];
  if (lot === 'K3') return [{ A: S.rail, B: S.rail }, { A: S.rail, B: S.route }, { A: S.route, B: S.rail }, { A: S.route, B: S.route }];
  if (lot === 'K4a') return [{ A: S.rot1, B: S.rall }, { A: rest(S.rall, S.rot1), B: S.rot1 }];
  if (lot === 'K4b') return [{ A: S.rail, B: S.rot2 }, { A: S.rot2, B: S.rail }];
  const m = lot.match(/^A=(\w+),B=(\w+)$/); return [{ A: S[m[1]], B: S[m[2]] }];
}
let jobs = jobsOf(lot); const js = opt('job'); if (js !== null) jobs = [jobs[+js]];
const rg = (s, n) => { if (!s) return [0, n]; const [a, b] = s.split('-').map(Number); return [a, Math.min(b, n)]; };
const texts = fs.readFileSync(tfile, 'latin1').split('\n').map(l => l.replace(/\r$/, '')).filter(x => x).map(l => l.split('\t'));
const cnt = new Map();
for (const job of jobs) {
  const [a0, a1] = rg(opt('a'), job.A.length), [b0, b1] = rg(opt('b'), job.B.length);
  for (let x = a0; x < a1; x++) for (let y = b0; y < b1; y++) {
    const T1 = job.A[x], T2 = job.B[y]; if (job.ss && !T1.big && !T2.big) continue;
    for (const [id, tx] of texts) for (let f = 0; f < 4; f++) {
      const A = f >= 2 ? KA : STD, sg = f & 1;
      const e = KN.map(([pos, pl], k) => { const u = T1.perm[pos]; const c = A.indexOf(tx[T2.perm[u]]); const a = A.indexOf(pl); return sg === 0 ? ((c - a) % 26 + 26) % 26 : (c + a) % 26; });
      const us = KN.map(([pos]) => T1.perm[pos]);
      for (let p = 1; p <= 16; p++) {
        const m = new Map(); let ok = true;
        for (let k = 0; k < 24; k++) { const r = us[k] % p; if (m.has(r)) { if (m.get(r) !== e[k]) { ok = false; break; } } else m.set(r, e[k]); }
        if (ok) { const key = id + '\t' + lot + '\t' + f + '\t' + p + '\t' + (24 - m.size); cnt.set(key, (cnt.get(key) || 0) + 1); }
      }
    }
  }
}
const ids = texts.map(t => t[0]); const rows = [...cnt.entries()].map(([k, v]) => { const f = k.split('\t'); return { id: f[0], f: +f[2], p: +f[3], v: +f[4], line: k + '\t' + v }; });
rows.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id) || a.f - b.f || a.p - b.p || a.v - b.v);
fs.writeFileSync(prefix + '_cnt.tsv', 'texte\tlot\tflux\tp\tv\tnombre\n' + rows.map(r => r.line).join('\n') + (rows.length ? '\n' : ''));
console.log('naif : ' + rows.length + ' lignes de comptes');
