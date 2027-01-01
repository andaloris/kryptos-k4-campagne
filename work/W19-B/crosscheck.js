// crosscheck.js -- W19-B : controle independant du solveur (SAT ET UNSAT) par force brute sur de petits carres.
// Role    : fabrique des instances aleatoires (carre 3x3, lettres A-G, 3 a 5 digrammes), moitie plantees (SAT sure), moitie au hasard ;
//           compte la verite par enumeration de TOUS les placements injectifs ; ecrit xc_instances.txt et xc_attendu.txt.
// Usage   : node crosscheck.js gen   (puis : pf.exe dbg xc_instances.txt 100000000 > xc_sortie.txt)  puis  node crosscheck.js cmp
const fs = require('fs'); const n = 3, NL = 7, NC = n * n;
let seed = 777; function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const ri = k => Math.floor(rnd() * k);
function rule(ca, cb) {
  const ra = Math.floor(ca / n), xa = ca % n, rb = Math.floor(cb / n), xb = cb % n;
  if (ra === rb) return [ra * n + (xa + 1) % n, rb * n + (xb + 1) % n];
  if (xa === xb) return [((ra + 1) % n) * n + xa, ((rb + 1) % n) * n + xb];
  return [ra * n + xb, rb * n + xa];
}
function brute(cons) { // existe-t-il un placement injectif des lettres 0..NL-1 dans 9 cases ?
  const used = new Set(); cons.forEach(c => c.forEach(x => used.add(x))); const L = [...used];
  const cell = new Array(26).fill(-1), occ = new Array(NC).fill(-1);
  function rec(i) {
    if (i === L.length) {
      for (const [a, b, c, d] of cons) { if (cell[a] === cell[b]) return false; const [oc, od] = rule(cell[a], cell[b]); if (cell[c] !== oc || cell[d] !== od) return false; }
      return true;
    }
    for (let k = 0; k < NC; k++) { if (occ[k] >= 0) continue; occ[k] = L[i]; cell[L[i]] = k; if (rec(i + 1)) { occ[k] = -1; cell[L[i]] = -1; return true; } occ[k] = -1; cell[L[i]] = -1; }
    return false;
  }
  return rec(0);
}
if (process.argv[2] === 'gen') {
  const inst = [], exp = [];
  for (let q = 0; q < 1500; q++) {
    const m = 3 + ri(3); const cons = [];
    if (q % 2 === 0) { // plante
      const perm = [...Array(NC).keys()]; for (let i = NC - 1; i > 0; i--) { const j = ri(i + 1);[perm[i], perm[j]] = [perm[j], perm[i]]; }
      const at = {}; for (let l = 0; l < NL; l++) at[perm[l]] = l; // cellule -> lettre (les cases >= NL libres : pas de lettre)
      const cellLetter = perm.map((x, i) => i); // perm[l] = cellule de la lettre l
      for (let t = 0; t < m; t++) { let a, b; do { a = ri(NL); b = ri(NL); } while (a === b); const [oc, od] = rule(perm[a], perm[b]); const c = perm.slice(0, NL).indexOf(oc), d = perm.slice(0, NL).indexOf(od); if (c < 0 || d < 0) { t--; continue; } cons.push([a, b, c, d]); }
    } else for (let t = 0; t < m; t++) { let a, b; do { a = ri(NL); b = ri(NL); } while (a === b); cons.push([a, b, ri(NL), ri(NL)]); }
    inst.push('n=3 m=' + m + ': ' + cons.map(c => c.map(x => String.fromCharCode(65 + x)).join('')).map(s => s.slice(0, 2) + '>' + s.slice(2)).join(' '));
    exp.push(brute(cons) ? 1 : 0);
  }
  fs.writeFileSync('xc_instances.txt', inst.join('\n') + '\n'); fs.writeFileSync('xc_attendu.txt', exp.join('\n') + '\n');
  console.log('instances', inst.length, 'SAT attendues', exp.reduce((a, b) => a + b, 0));
} else {
  const exp = fs.readFileSync('xc_attendu.txt', 'utf8').trim().split('\n').map(Number);
  const out = fs.readFileSync('xc_sortie.txt', 'utf8').replace(/\r/g, '').trim().split('\n').map(l => { const r = +l.match(/r=(-?\d)/)[1]; return r === 1 ? 1 : (r === 0 || r === -1 ? 0 : 9); });
  let bad = 0; out.forEach((o, i) => { if (o !== exp[i]) bad++; });
  console.log('comparees', out.length, 'divergences', bad, 'non resolues', out.filter(x => x === 9).length);
}
