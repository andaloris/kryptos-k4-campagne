// W9-D : chiffreur de temoins, ecrit a part des solveurs C# (operations sur des chaines de caracteres, pas sur des indices).
// Fournit encD1 (deux cles superposees, mot + cle libre) et encD2 (alphabet mot-cle, autocle clair / chiffre, cle progressive).
'use strict';
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const m26 = (x) => ((x % 26) + 26) % 26;
// o : {word, f, A1, A2 (chaines), order (0 : clair -> mot -> libre ; 1 : clair -> libre -> mot), s1, e1, s2, b (lettres), delta}
function encD1(P, o) {
  const p1 = o.word.length, p2 = o.b.length; let out = '';
  for (let i = 0; i < P.length; i++) {
    const t = i >= 63 ? i + (o.delta || 0) : i;
    const a1 = o.A1.indexOf(o.word[(t + o.f) % p1]), kb = o.A2.indexOf(o.b[t % p2]);
    let y;
    if (o.order === 0) { const x1 = o.A1[m26(o.s1 * o.A1.indexOf(P[i]) + o.e1 * a1)]; y = o.A2[m26(o.s2 * o.A2.indexOf(x1) + kb)]; }
    else { const x1 = o.A2[m26(o.s2 * o.A2.indexOf(P[i]) + kb)]; y = o.A1[m26(o.s1 * o.A1.indexOf(x1) + o.e1 * a1)]; }
    out += y;
  }
  return out;
}
// o : {fam 'a'|'b'|'c', PA, CA (chaines : alphabet des rangs du clair / du chiffre), e (a,b) ou s (c), L ou p, c ou d, primer[] (rangs), key[] (rangs, c)}
function encD2(P, o) {
  let out = '';
  for (let i = 0; i < P.length; i++) {
    const rp = o.PA.indexOf(P[i]); let y;
    if (o.fam === 'a') { const kp = i >= o.L ? o.PA.indexOf(P[i - o.L]) : o.primer[i]; y = o.CA[m26(rp + o.e * kp + o.c)]; }
    else if (o.fam === 'b') { const kc = i >= o.L ? o.CA.indexOf(out[i - o.L]) : o.primer[i]; y = o.CA[m26(rp + o.e * kc + o.c)]; }
    else y = o.CA[m26(o.s * rp + o.key[i % o.p] + o.d * Math.floor(i / o.p))];
    out += y;
  }
  return out;
}
module.exports = { STD, KA, encD1, encD2 };
