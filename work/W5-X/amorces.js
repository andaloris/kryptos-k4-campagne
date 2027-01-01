// Recalcul des amorces Gromark base 10 (5 chiffres) compatibles avec les 24 lettres connues, deux alphabets libres.
// k_0..k_4 = amorce, k_n = k_{n-5}+k_{n-4} mod 10. Arete : Cpot[c] - Ppot[p] = k_i mod 26 (alphabets = permutations inconnues).
const fs = require('fs');
const K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
const PT = []; // position 0-indexed -> lettre claire connue
"EASTNORTHEAST".split('').forEach((c, j) => PT.push([21 + j, c.charCodeAt(0) - 65]));
"BERLINCLOCK".split('').forEach((c, j) => PT.push([63 + j, c.charCodeAt(0) - 65]));
function expand(pr, n, base) { const k = pr.slice(); for (let i = 5; i < n; i++) k.push((k[i - 5] + k[i - 4]) % base); return k; }
const mod = (x, m) => ((x % m) + m) % m;
// retourne {ok1: coherence cycles+injectivite par composante, ok2: + placement des composantes}
function analyse(ct, k, base) {
  // noeuds : 0..25 clair, 26..51 chiffre
  const adj = Array.from({ length: 52 }, () => []);
  for (const [pos, p] of PT) { const c = ct.charCodeAt(pos) - 65; const d = k[pos]; adj[p].push([26 + c, d]); adj[26 + c].push([p, -d]); }
  const comp = new Array(52).fill(-1), pot = new Array(52).fill(0); let nc = 0; const comps = [];
  for (let s = 0; s < 52; s++) {
    if (comp[s] >= 0 || adj[s].length === 0) continue;
    const stack = [s]; comp[s] = nc; pot[s] = 0; const nodes = [s];
    while (stack.length) { const u = stack.pop(); for (const [v, d] of adj[u]) { const pv = mod(pot[u] + d, 26); if (comp[v] < 0) { comp[v] = nc; pot[v] = pv; stack.push(v); nodes.push(v); } else if (pot[v] !== pv) return { ok1: false, ok2: false }; } }
    comps.push(nodes); nc++;
  }
  // injectivite dans chaque composante
  for (const nodes of comps) { const sp = new Set(), sc = new Set(); for (const u of nodes) { if (u < 26) { if (sp.has(pot[u])) return { ok1: false, ok2: false }; sp.add(pot[u]); } else { if (sc.has(pot[u])) return { ok1: false, ok2: false }; sc.add(pot[u]); } } }
  // placement : decalage o_c par composante ; potentiels clair/chiffre disjoints entre composantes
  const ms = comps.map(nodes => { let mp = 0, mc = 0; for (const u of nodes) { if (u < 26) mp |= 1 << pot[u]; else mc |= 1 << pot[u]; } return [mp, mc]; });
  const rot = (m, o) => ((m << o) | (m >>> (26 - o))) & 0x3FFFFFF;
  function place(i, usedP, usedC) { if (i === ms.length) return true; for (let o = 0; o < 26; o++) { const rp = rot(ms[i][0], o), rc = rot(ms[i][1], o); if ((rp & usedP) || (rc & usedC)) continue; if (place(i + 1, usedP | rp, usedC | rc)) return true; } return false; }
  // note : un meme decalage o s'applique aux deux cotes (C - P est fixe) : pot clair -> pot+o, pot chiffre -> pot+o
  return { ok1: true, ok2: place(0, 0, 0), nc: nc };
}
module.exports = { expand, analyse, PT, K4 };
if (require.main === module) {
  const base = 10; const res1 = [], res2 = []; let nz = 0;
  for (let n = 1; n < 100000; n++) {
    const pr = String(n).padStart(5, '0').split('').map(Number); const k = expand(pr, 97, base);
    const r = analyse(K4, k, base); if (r.ok1) res1.push(pr.join('')); if (r.ok2) res2.push(pr.join(''));
  }
  console.log('coherents (cycles + injectivite par composante) : ' + res1.length);
  console.log('coherents + placement des composantes : ' + res2.length);
  console.log(res2.join(' '));
  console.log('26717 ' + res2.includes('26717') + ' 84393 ' + res2.includes('84393') + ' ; hors placement : ' + res1.includes('26717') + ' ' + res1.includes('84393'));
  fs.writeFileSync('amorces39.txt', res2.join('\n') + '\n'); fs.writeFileSync('amorces_sansplacement.txt', res1.join('\n') + '\n');
}
