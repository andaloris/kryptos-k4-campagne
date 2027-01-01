// W18-B test_mitm18.js : VALIDATION de solveur18 (brute G1/G2, rencontre au milieu G3/G4) contre une enumeration NAIVE ecrite ici (code a part, flux Gromark regeneres ici).
// But : sur un sous-ensemble (N premiers flux GR / fenetres), 8 textes (chiffres plantes + aleatoires, AUCUNE lecture de K4), enumerer naivement tous les systemes
//   (alphabet, forme, p, flux, signes) et comparer, par texte, les comptes par v (G1, G2 : v >= 1 ; G3, G4 : v >= 6) et les listes de systemes a v >= 6 avec la sortie du solveur.
// Usage : node work/W18-B/test_mitm18.js <lot G1|G2|G3|G4> <NG> <NW>   (depuis la racine)   Sortie : work/W18-B/test_<lot>_out.txt et ecran.
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const D = __dirname; const [LOT, NGs, NWs] = process.argv.slice(2); const NG = +NGs, NW = +NWs;
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const mod = x => ((x % 26) + 26) % 26;
// flux Gromark regeneres ici (meme ordre, fusion sur 97 termes)
const GR = []; { const seen = new Set();
  outer: for (const rule of [1, 2]) for (let L = 2; L <= 5; L++) for (let z = 0; z < Math.pow(10, L); z++) {
    const k = String(z).padStart(L, '0').split('').map(Number); while (k.length < 97) { const m = k.length; k.push(rule === 1 ? (k[m - L] + k[m - L + 1]) % 10 : (k[m - 1] + k[m - L]) % 10); }
    const s = k.join(''); if (seen.has(s)) continue; seen.add(s); GR.push(k); if (GR.length >= NG) break outer; } }
const F = fs.readFileSync(path.join(D, 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(Boolean).slice(0, NW);
const J = fs.readFileSync(path.join(D, 'jeux.tsv'), 'utf8').split(/\r?\n/).filter(Boolean)[0].split('\t')[2].split(',').map(x => x.split(':')).map(([p, l]) => [+p, l]);
const known = new Map(J);
const clairs = fs.readFileSync(path.join(D, '..', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
let seed = 31415926; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; const ri = n => Math.floor(rnd() * n);
// valeurs d'un flux a la position pos (null si inutilisable)
function val(kind, par, sg, a, c, pos) { const A = ALPH[a];
  if (kind === 'AC') return pos >= par ? sg * A.indexOf(c[pos - par]) : null;
  if (kind === 'AP') return (pos - par >= 0 && known.has(pos - par)) ? sg * A.indexOf(known.get(pos - par)) : null;
  if (kind === 'RK') return sg * A.indexOf(F[par][pos]);
  return sg * GR[par][pos]; }
// textes : 4 plantes + 4 aleatoires
const texts = [], plant = [];
for (let k = 0; k < 8; k++) {
  const a = ri(2), f = ri(2), p = 1 + ri(20), P = clairs[ri(5)], A = ALPH[a], key = Array.from({ length: p }, () => ri(26)); let c = '';
  const sp = (kind) => ({ kind, par: kind === 'AC' || kind === 'AP' ? 1 + ri(k % 2 ? 60 : 4) : kind === 'RK' ? ri(NW) : ri(NG), sg: ri(2) ? 1 : -1 });
  const spec = LOT === 'G1' ? [sp('AC'), sp('GR')] : LOT === 'G2' ? [sp('AP'), sp('GR')] : LOT === 'G3' ? [sp('GR'), sp('RK')] : [sp('GR'), sp('GR')];
  if (LOT === 'G4' && spec[0].par === spec[1].par) spec[1].par = (spec[1].par + 1) % NG;
  if (k < 4) { const cc = []; for (let i = 0; i < 97; i++) {
      const pc = i; const sv = s => { if (s.kind === 'AC') return i >= s.par ? s.sg * A.indexOf(cc[i - s.par]) : 0; if (s.kind === 'AP') return i >= s.par ? s.sg * A.indexOf(P[i - s.par]) : 0; return val(s.kind, s.par, s.sg, a, null, i); };
      const d = mod(key[i % p] + sv(spec[0]) + sv(spec[1])), pi = A.indexOf(P[i]); cc.push(A[f === 0 ? mod(d + pi) : mod(d - pi)]); }
    c = cc.join(''); plant.push({ k, a, f, p, spec }); }
  else for (let i = 0; i < 97; i++) c += A[ri(26)];
  texts.push('V' + k + '\t' + c);
}
fs.writeFileSync(path.join(D, 'test_' + LOT + '_textes.txt'), texts.join('\n') + '\n');
// naif
const cnt = {}, sys = {}; const kinds = LOT === 'G1' ? ['AC', 'GR'] : LOT === 'G2' ? ['AP', 'GR'] : LOT === 'G3' ? ['GR', 'RK'] : ['GR', 'GR'];
const nameOf = (kind, par, sg) => kind + (sg > 0 ? '+' : '-') + par;
texts.forEach(l => {
  const [id, c] = l.split('\t'); cnt[id] = new Array(25).fill(0); sys[id] = [];
  for (let a = 0; a < 2; a++) { const A = ALPH[a];
    for (let f = 0; f < 2; f++) {
      const d = J.map(([pos, l2]) => mod(f === 0 ? A.indexOf(c[pos]) - A.indexOf(l2) : A.indexOf(c[pos]) + A.indexOf(l2)));
      const check = (e1, e2, desc) => { // e1, e2 : fonctions j -> valeur ou null
        const ok = []; for (let j = 0; j < J.length; j++) { const x = e1(j), y = e2(j); if (x === null || y === null) continue; ok.push([j, mod(d[j] - x - y)]); }
        for (let p = 1; p <= 20; p++) { const cls = new Map(); let good = true; for (const [j, e] of ok) { const r = J[j][0] % p; if (cls.has(r)) { if (cls.get(r) !== e) { good = false; break; } } else cls.set(r, e); } if (!good) continue;
          const v = ok.length - cls.size; if (v < 1) continue; if ((LOT === 'G3' || LOT === 'G4') && v < 6) continue; cnt[id][v]++; if (v >= 6) sys[id].push([id, a, f, p, v, desc()].join('|')); } };
      if (LOT === 'G1' || LOT === 'G2') {
        for (let L = 1; L <= 96; L++) for (const s1 of [1, -1]) for (let g = 0; g < NG; g++) for (const s2 of [1, -1])
          check(j => val(kinds[0], L, s1, a, c, J[j][0]), j => val('GR', g, s2, a, c, J[j][0]), () => nameOf(kinds[0], L, s1) + '|' + nameOf('GR', g, s2));
      } else if (LOT === 'G3') {
        for (let g = 0; g < NG; g++) for (const s1 of [1, -1]) for (let w = 0; w < NW; w++) for (const s2 of [1, -1])
          check(j => val('GR', g, s1, a, c, J[j][0]), j => val('RK', w, s2, a, c, J[j][0]), () => nameOf('GR', g, s1) + '|' + nameOf('RK', w, s2));
      } else {
        for (let g = 0; g < NG; g++) for (let h = 0; h < NG; h++) { if (g === h) continue;
          for (const [s1, s2] of [[1, 1], [-1, -1], [1, -1]]) { if (s1 === s2 && h < g) continue;
            const nm = [nameOf('GR', g, s1), nameOf('GR', h, s2)].sort().join('|');
            check(j => val('GR', g, s1, a, c, J[j][0]), j => val('GR', h, s2, a, c, J[j][0]), () => nm); } }
      }
    } }
});
const P = path.join(D, 'test_' + LOT); for (const e of ['_cnt.tsv', '_hits.tsv']) fs.writeFileSync(P + e, '');
cp.execFileSync(path.join(D, 'solveur18.exe'), ['run', LOT, '0', P, P + '_textes.txt', '20', '3'], { env: Object.assign({}, process.env, { W18_NGMAX: String(NG), W18_NWMAX: String(NW) }), cwd: path.join(D, '..', '..') });
const out = []; let ecart = 0;
const scnt = {}; for (const l of fs.readFileSync(P + '_cnt.tsv', 'utf8').split(/\r?\n/).filter(Boolean)) { const f = l.split('\t'); scnt[f[0]] = [0, ...f.slice(4).map(Number)]; }
for (const id of Object.keys(cnt)) { const same = cnt[id].every((x, v) => x === (scnt[id][v] || 0)); if (!same) { ecart++; out.push('ECART comptes ' + id + ' naif ' + cnt[id].join(',') + ' solveur ' + scnt[id].join(',')); } }
const hs = {}; for (const l of fs.readFileSync(P + '_hits.tsv', 'utf8').split(/\r?\n/).filter(Boolean)) { const h = l.split('\t'); const nm = LOT === 'G4' ? [h[5], h[6]].sort().join('|') : h[5] + '|' + h[6]; (hs[h[0]] = hs[h[0]] || []).push([h[0], h[3] === 'std' ? 0 : 1, h[4] === 'c-p' ? 0 : 1, h[7], h[8], nm].join('|')); }
let tn = 0, ts = 0;
for (const id of Object.keys(sys)) { const A = new Set(sys[id]), B = new Set(hs[id] || []); tn += A.size; ts += B.size; const m = [...A].filter(x => !B.has(x)), s = [...B].filter(x => !A.has(x)); if (m.length || s.length) { ecart++; out.push('ECART systemes ' + id + ' manquants ' + m.length + ' en trop ' + s.length + ' ' + m.slice(0, 2).join(' ; ') + ' / ' + s.slice(0, 2).join(' ; ')); } }
out.unshift('lot ' + LOT + ' NG ' + NG + ' NW ' + NW + ' : systemes a v>=6 naif ' + tn + ' solveur ' + ts + ' ; comptes par v identiques sur ' + (8 - out.filter(x => x.startsWith('ECART comptes')).length) + ' textes sur 8 ; ecarts ' + ecart);
out.push('totaux par v (naif, textes cumules) : ' + Array.from({ length: 25 }, (_, v) => Object.keys(cnt).reduce((s, id) => s + cnt[id][v], 0)).map((x, v) => x ? v + ':' + x : '').filter(Boolean).join(' '));
out.push('plantes testables retrouves par le naif : ' + plant.filter(pl => (sys['V' + pl.k] || []).some(s => s.includes(nameOf(pl.spec[0].kind, pl.spec[0].par, pl.spec[0].sg)) && s.includes(nameOf(pl.spec[1].kind, pl.spec[1].par, pl.spec[1].sg)))).length + ' sur ' + plant.length + ' (certains ont v < 6 : non testables)');
fs.writeFileSync(path.join(D, 'test_' + LOT + '_out.txt'), out.join('\n') + '\n'); console.log(out.join('\n'));
