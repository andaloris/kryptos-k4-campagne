// W11-V chiffre_E34.js -- chiffreur à l'aveugle pour l'audit de E34 (W7-C), écrit d'après le TEXTE du brief
// et de results/W7-C.md seulement (deux étages de substitution alignés).
// Lancer : node chiffre_E34.js   (depuis work/W11-V)
// Lit : data/sources.txt (textes de la sculpture), work/W4-G/clairs.txt (via lib.js).
// Écrit : temoins_E34.txt (nom<TAB>chiffré de 97 lettres) ; affiche les paramètres (recopiés dans secrets_E34.txt).
// Convention : tableau d'alphabet A ; a(x) = rang de x dans A ; clé lue dans le même alphabet A.
//   Vig : C = A[a(P)+a(K)] ; Beau : C = A[a(K)-a(P)] ; Var : C = A[a(P)-a(K)] (mod 26).
//   Deux étages : X = E1(P, k1) puis C = E2(X, k2), lettre i en face de lettre i.
//   Clé courante : fenêtre de 97 lettres d'un texte de sources.txt, k_i = texte[s+i].
//   Masque libre : permutation M de 26 lettres appliquée côté clair (C = E(M(P))) ou côté chiffré (C = M(E(P))).
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib.js');
const ROOT = path.join(__dirname, '..', '..');
const src = {};
for (const line of fs.readFileSync(path.join(ROOT, 'data', 'sources.txt'), 'utf8').split(/\r?\n/).slice(1)) {
  const t = line.split('\t'); if (t.length >= 2) src[t[0]] = t[1];
}
function enc(form, A, p, k) {
  const a = x => A.indexOf(x);
  if (form === 'V') return A[L.mod(a(p) + a(k), 26)];
  if (form === 'B') return A[L.mod(a(k) - a(p), 26)];
  return A[L.mod(a(p) - a(k), 26)];
}
const R = L.rng(1117);
const pick = s => s[Math.floor(R() * s.length)];
const clairs = L.clairs();
const out = [];
function randKey(p) { let k = ''; for (let i = 0; i < p; i++) k += L.STD[Math.floor(R() * 26)]; return k; }
function window(name) { const t = src[name]; const s = Math.floor(R() * (t.length - 97 + 1)); return [s, t.substr(s, 97)]; }

// T1 : étage 1 = clé courante (Beaufort, KRYPTOS), étage 2 = clé périodique p = 24 (Vigenère, KRYPTOS). Même tableau.
{
  const P = clairs[0]; const [s, rk] = window('pt:K3'); const pk = randKey(24);
  let C = '';
  for (let i = 0; i < 97; i++) { const x = enc('B', L.KRY, P[i], rk[i]); C += enc('V', L.KRY, x, pk[i % 24]); }
  out.push(['E34-T1', C]);
  console.log(`E34-T1 clair=clairs[0] ; étage1 = clé courante pt:K3 début ${s} (0-indexé), Beaufort KRYPTOS ; étage2 = périodique p24 clé ${pk}, Vigenère KRYPTOS`);
}
// T1s (lecture supplémentaire) : tableaux différents d'un étage à l'autre : clé courante Variante std puis périodique p 11 Beaufort KRYPTOS.
{
  const P = clairs[2]; const [s, rk] = window('ct:K2'); const pk = randKey(11);
  let C = '';
  for (let i = 0; i < 97; i++) { const x = enc('A', L.STD, P[i], rk[i]); C += enc('B', L.KRY, x, pk[i % 11]); }
  out.push(['E34-T1s', C]);
  console.log(`E34-T1s clair=clairs[2] ; étage1 = clé courante ct:K2 début ${s}, Variante std ; étage2 = périodique p11 clé ${pk}, Beaufort KRYPTOS (tableaux mixtes)`);
}
// T2 : clé courante (Variante, KRYPTOS) sur tab:anti_body_rev, puis masque libre côté chiffré.
{
  const P = clairs[1]; const [s, rk] = window('tab:anti_body_rev');
  const perm = L.STD.split(''); for (let i = 25; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const M = perm.join('');
  let C = '';
  for (let i = 0; i < 97; i++) { const x = enc('A', L.KRY, P[i], rk[i]); C += M[L.STD.indexOf(x)]; }
  out.push(['E34-T2', C]);
  console.log(`E34-T2 clair=clairs[1] ; étage1 = clé courante tab:anti_body_rev début ${s}, Variante KRYPTOS ; étage2 = masque côté chiffré M(A..Z)=${M}`);
}
fs.writeFileSync(path.join(__dirname, 'temoins_E34.txt'), out.map(x => x.join('\t')).join('\n') + '\n');
for (const [n, c] of out) console.log(n, c);
