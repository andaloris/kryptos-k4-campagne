// Controle independant (session principale) du modele M1 de W3-M :
// masque monoalphabetique arbitraire puis cle periodique, tableau standard ou KRYPTOS.
// idx(C_i) = m(P_i) + k(i mod p) mod 26 ; coherence par union-find pondere sur Z26.
const CT = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
const CRIBS = [[21, "EASTNORTHEAST"], [63, "BERLINCLOCK"]];
const STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
function coherent(ct, p, alpha) {
  const n = 26 + p, par = [], w = [];
  for (let i = 0; i < n; i++) { par.push(i); w.push(0); }
  function find(x) { if (par[x] === x) return x; const q = par[x]; const r = find(q); w[x] = (w[x] + w[q]) % 26; par[x] = r; return r; }
  for (const [pos, word] of CRIBS) for (let j = 0; j < word.length; j++) {
    const i = pos + j, a = STD.indexOf(word[j]), b = 26 + (i % p), d = alpha.indexOf(ct[i]);
    const ra = find(a), rb = find(b);
    if (ra === rb) { if ((((w[a] - w[b] - d) % 26) + 26) % 26 !== 0) return false; }
    else { par[ra] = rb; w[ra] = (((d - w[a] + w[b]) % 26) + 26) % 26; }
  }
  return true;
}
const morts = [], vivants = [];
for (let p = 1; p <= 48; p++) {
  const s = coherent(CT, p, STD), k = coherent(CT, p, KA);
  if (!s && !k) morts.push(p); else vivants.push(p + (s ? "s" : "") + (k ? "k" : ""));
}
console.log("periodes mortes (std ET KRYPTOS incoherents) : " + morts.join(","));
console.log("periodes coherentes (s = std, k = KRYPTOS)    : " + vivants.join(","));
// hasard : meme test sur 2000 chiffres melanges, nombre moyen de periodes mortes
let tot = 0; const N = 2000; let seed = 12345;
function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x80000000; }
for (let t = 0; t < N; t++) {
  const a = CT.split(""); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const x = a[i]; a[i] = a[j]; a[j] = x; }
  const c = a.join(""); for (let p = 1; p <= 48; p++) if (!coherent(c, p, STD) && !coherent(c, p, KA)) tot++;
}
console.log("chiffres melanges : " + (tot / N).toFixed(1) + " periodes mortes sur 48 en moyenne (K4 : " + morts.length + ")");
