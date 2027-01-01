// W19-C reg_temoins_w19c.js : temoins de regression (T1 = identite, T2 dans w5c ; T1 dans w5c, T2 = identite), chiffreur Node a part.
// Usage : node reg_temoins_w19c.js -> temoins_RA.txt, temoins_RB.txt (id TAB texte) et temoins_RA_secrets.json, temoins_RB_secrets.json (format de verif_temoins.js).
const fs = require('fs'); const N = 97; const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }; const ri = (n) => Math.floor(rnd() * n);
const seen = new Set(), w5 = []; for (const ln of fs.readFileSync('../W15-R/w5c.txt', 'latin1').split('\n')) { const f = ln.replace(/\r$/, '').split('\t'); if (f.length < 3) continue; if (seen.has(f[2])) continue; seen.add(f[2]); w5.push({ name: f[0], perm: f[2].split(' ').map(Number) }); }
const BASE = 'SLOWLYDESPERATLYSLOWLYTHEREMAINSOFPASSAGEDEBRISTHATENCUMBEREDTHELOWERPARTOFTHEDOORWAYWASREMOVEDWITHTREMBLINGHANDSIMADEATINYBREACH';
const idn = [...Array(N).keys()];
function plain() { const s = ri(BASE.length - N); const p = BASE.substr(s, N).split(''); for (const [pos, w] of [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']]) for (let i = 0; i < w.length; i++) p[pos + i] = w[i]; return p.join(''); }
function enc(P, T1, T2, flux, p, key) { const A = flux >= 2 ? KA : STD, sg = flux & 1; const Q = []; for (let i = 0; i < N; i++) Q[T1[i]] = P[i]; const C = []; for (let j = 0; j < N; j++) { const a = A.indexOf(Q[j]), k = key[j % p]; C[T2[j]] = A[sg === 0 ? (a + k) % 26 : (((k - a) % 26) + 26) % 26]; } return C.join(''); }
for (const [tag, ident1] of [['RA', true], ['RB', false]]) {
  const lines = [], sec = [];
  [[0, 7], [3, 16], [1, 11]].forEach(([flux, p], n) => {
    const w = w5[1000 + ri(w5.length - 1000)]; const P = plain(); const key = []; for (let r = 0; r < p; r++) key.push(ri(26));
    const T1 = ident1 ? idn : w.perm, T2 = ident1 ? w.perm : idn; const id = 'T' + tag + '_' + (n + 1);
    lines.push(id + '\t' + enc(P, T1, T2, flux, p, key));
    sec.push({ id, note: 'regression ' + (ident1 ? 'ident x w5c' : 'w5c x ident'), T1: ident1 ? 'identite' : w.name, T2: ident1 ? w.name : 'identite', flux, p, key, plain: P });
  });
  fs.writeFileSync('temoins_' + tag + '.txt', lines.join('\n') + '\n'); fs.writeFileSync('temoins_' + tag + '_secrets.json', JSON.stringify(sec, null, 1));
}
