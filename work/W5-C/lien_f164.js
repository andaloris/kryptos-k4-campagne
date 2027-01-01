// W5-C : les curiosites C3 (coincidences de C+P, Beaufort standard) et F16.4 (petits ecarts C-P, akaalias / Materna)
// mesurent-elles la meme chose ? Verification demandee par la fiche W4-L. Declaration : JOURNAL.md, "W5-C".
// Usage : node lien_f164.js      Ecrit : lien_f164_out.txt
// Methode : 200 000 tirages de 24 lettres chiffrees aux positions connues, de deux facons (lettres uniformes ;
// lettres prises dans un melange de K4). Pour chaque tirage : F13 = nombre d'ecarts |C-P| <= 3 sur EASTNORTHEAST
// (la statistique d'akaalias), F24 = la meme sur les 24 lettres, CO = coincidences de C+P sur les 24 lettres (C3).
'use strict';
const fs = require('fs'), path = require('path');
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const CRIBS = [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']];
const pos = [], pl = [];
for (const [p0, w] of CRIBS) for (let j = 0; j < w.length; j++) { pos.push(p0 + j); pl.push(A.indexOf(w[j])); }
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function stats(c) { // c : 24 indices de lettres chiffrees
  let f13 = 0, f24 = 0, co = 0; const cnt = new Uint8Array(26);
  for (let j = 0; j < 24; j++) {
    let d = (c[j] - pl[j] + 26) % 26; if (d > 13) d = 26 - d;
    if (d <= 3) { f24++; if (j < 13) f13++; }
    co += cnt[(c[j] + pl[j]) % 26]++;
  }
  return [f13, f24, co];
}
const obs = stats(pos.map(p => A.indexOf(K4[p])));
const out = [];
out.push('Lien entre C3 et F16.4, ' + new Date().toLocaleString('fr-FR'));
out.push('Observe sur K4 : F13 = ' + obs[0] + '/13, F24 = ' + obs[1] + '/24, coincidences C+P = ' + obs[2]);
const NTIR = 200000;
for (const mode of ['lettres uniformes', 'melanges de K4']) {
  const rnd = mulberry32(mode.length * 1000 + 7);
  const k4 = Array.from(K4, c => A.indexOf(c));
  let n = 0, sF = 0, sC = 0, sFF = 0, sCC = 0, sFC = 0, sG = 0, sGG = 0, sGC = 0;
  let nF = 0, nC = 0, nFC = 0, nG = 0, nGC = 0;
  const c = new Array(24);
  for (let it = 0; it < NTIR; it++) {
    if (mode === 'lettres uniformes') { for (let j = 0; j < 24; j++) c[j] = Math.floor(rnd() * 26); }
    else { for (let i = 96; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = k4[i]; k4[i] = k4[j]; k4[j] = t; } for (let j = 0; j < 24; j++) c[j] = k4[pos[j]]; }
    const [f13, f24, co] = stats(c);
    n++; sF += f13; sC += co; sFF += f13 * f13; sCC += co * co; sFC += f13 * co; sG += f24; sGG += f24 * f24; sGC += f24 * co;
    const a = f13 >= obs[0], b = co >= obs[2], g = f24 >= obs[1];
    if (a) nF++; if (b) nC++; if (a && b) nFC++; if (g) nG++; if (g && b) nGC++;
  }
  const corr = (sx, sxx, sy, syy, sxy) => (sxy / n - sx / n * sy / n) / Math.sqrt((sxx / n - (sx / n) ** 2) * (syy / n - (sy / n) ** 2));
  out.push('');
  out.push('Hasard = ' + mode + ' (' + NTIR + ' tirages)');
  out.push('  correlation F13 / coincidences : ' + corr(sF, sFF, sC, sCC, sFC).toFixed(3) + ' ; F24 / coincidences : ' + corr(sG, sGG, sC, sCC, sGC).toFixed(3));
  out.push('  P(coincidences >= ' + obs[2] + ') = ' + (nC / n).toExponential(2) + ' ; P(F13 >= ' + obs[0] + ') = ' + (nF / n).toExponential(2) + ' ; P(F24 >= ' + obs[1] + ') = ' + (nG / n).toExponential(2));
  out.push('  P(coincidences >= ' + obs[2] + ' sachant F13 >= ' + obs[0] + ') = ' + (nF ? (nFC / nF).toExponential(2) : 'n/a') + '  (' + nFC + ' cas sur ' + nF + ')');
  out.push('  P(coincidences >= ' + obs[2] + ' sachant F24 >= ' + obs[1] + ') = ' + (nG ? (nGC / nG).toExponential(2) : 'n/a') + '  (' + nGC + ' cas sur ' + nG + ')');
  out.push('  P(les deux a la fois) = ' + (nFC / n).toExponential(2) + ' ; produit si independantes = ' + ((nF / n) * (nC / n)).toExponential(2));
}
// ---- bloc 3 : la meme question avec assez de tirages pour estimer les probabilites conditionnelles ----
{
  const rnd = mulberry32(424242); const NB = 20000000; const c = new Array(24);
  let nF = 0, nFC = 0, sCF = 0, nC = 0, nCF = 0, sFC = 0, sC = 0, sF = 0;
  for (let it = 0; it < NB; it++) {
    for (let j = 0; j < 24; j++) c[j] = Math.floor(rnd() * 26);
    const [f13, , co] = stats(c);
    sC += co; sF += f13;
    if (f13 >= obs[0]) { nF++; sCF += co; if (co >= obs[2]) nFC++; }
    if (co >= obs[2]) { nC++; sFC += f13; if (f13 >= obs[0]) nCF++; }
  }
  out.push('');
  out.push('Lettres uniformes, ' + NB + ' tirages (probabilites conditionnelles)');
  out.push('  coincidences moyennes : ' + (sC / NB).toFixed(2) + ' en general ; ' + (sCF / nF).toFixed(2) + ' quand F13 >= ' + obs[0] + ' (' + nF + ' cas)');
  out.push('  P(coincidences >= ' + obs[2] + ') = ' + (nC / NB).toExponential(2) + ' en general ; ' + (nFC / nF).toExponential(2) + ' quand F13 >= ' + obs[0] + ' (' + nFC + ' cas sur ' + nF + ')');
  out.push('  F13 moyen : ' + (sF / NB).toFixed(2) + ' en general ; ' + (sFC / nC).toFixed(2) + ' quand coincidences >= ' + obs[2] + ' (' + nC + ' cas)');
  out.push('  P(les deux a la fois) = ' + (nFC / NB).toExponential(2) + ' ; produit des deux = ' + ((nF / NB) * (nC / NB)).toExponential(2));
}
// ---- bloc 4 : dans K4, les deux curiosites sont-elles portees par les memes lettres ? ----
{
  const petits = []; const vals = [];
  out.push('');
  out.push('Detail sur K4 (position, clair, chiffre, ecart C-P, valeur C+P) :');
  let l = '';
  for (let j = 0; j < 24; j++) {
    const ci = A.indexOf(K4[pos[j]]); let d = (ci - pl[j] + 26) % 26; if (d > 13) d -= 26;
    const v = A[(ci + pl[j]) % 26]; vals.push(v); if (Math.abs(d) <= 3) petits.push(j);
    l += '  ' + pos[j] + ' ' + A[pl[j]] + K4[pos[j]] + ' ' + (d >= 0 ? '+' : '') + d + ' ' + v + (Math.abs(d) <= 3 ? '*' : ' ') + ((j + 1) % 6 === 0 ? '\n' : ' |');
  }
  out.push(l.replace(/\n$/, ''));
  const paires = idx => { let n = 0; for (let a = 0; a < idx.length; a++) for (let b = a + 1; b < idx.length; b++) if (vals[idx[a]] === vals[idx[b]]) n++; return n; };
  const tous = Array.from({ length: 24 }, (_, i) => i), ene = tous.slice(0, 13), bc = tous.slice(13);
  const pe = petits.filter(j => j < 13), autres = tous.filter(j => !pe.includes(j));
  out.push('Coincidences C+P : ' + paires(tous) + ' en tout ; ' + paires(ene) + ' dans EASTNORTHEAST seul ; ' + paires(bc) + ' dans BERLINCLOCK seul ; ' + (paires(tous) - paires(ene) - paires(bc)) + ' entre les deux mots.');
  out.push('Dont : ' + paires(pe) + ' entre les ' + pe.length + ' lettres a petit ecart de EASTNORTHEAST (celles de F16.4) ; ' + paires(autres) + ' entre les ' + autres.length + ' autres lettres ; ' + (paires(tous) - paires(pe) - paires(autres)) + ' mixtes.');
  out.push('Attendu au hasard entre ' + autres.length + ' lettres : ' + (autres.length * (autres.length - 1) / 2 / 26).toFixed(1) + ' ; entre ' + pe.length + ' lettres : ' + (pe.length * (pe.length - 1) / 2 / 26).toFixed(1) + '.');
}
fs.writeFileSync(path.join(__dirname, 'lien_f164_out.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
