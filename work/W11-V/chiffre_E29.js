// W11-V chiffre_E29.js -- chiffreur à l'aveugle pour l'audit de E29 (W6-R), écrit d'après le TEXTE du brief et de
// results/W6-R.md seulement (clé courante lue sur la sculpture + une transposition simple).
// Lancer : node chiffre_E29.js (depuis work/W11-V). Lit data/sources.txt, work/W4-G/clairs.txt.
// Écrit temoins_E29.txt ; affiche les secrets.
// Transposition par colonnes : clair (ou texte intermédiaire) écrit en rangées de largeur w (dernière rangée incomplète),
//   colonnes lues de haut en bas dans l'ordre donné par la clé numérique (ordre[0] = première colonne lue).
// Clé indexée par le CLAIR : Y_i = E(P_i, K_i), puis C = T(Y). Clé indexée par le CHIFFRÉ : Z = T(P), puis C_j = E(Z_j, K_j).
// Formes : Vig C = A[a(P)+a(K)], Beau C = A[a(K)-a(P)], Var C = A[a(P)-a(K)], lettre de clé lue dans A.
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib.js');
const ROOT = path.join(__dirname, '..', '..');
const src = {};
for (const line of fs.readFileSync(path.join(ROOT, 'data', 'sources.txt'), 'utf8').split(/\r?\n/).slice(1)) {
  const t = line.split('\t'); if (t.length >= 2) src[t[0]] = t[1];
}
const R = L.rng(2929);
const ri = n => Math.floor(R() * n);
function enc(form, A, p, k) {
  const a = x => A.indexOf(x);
  if (form === 'Vig') return A[L.mod(a(p) + a(k), 26)];
  if (form === 'Beau') return A[L.mod(a(k) - a(p), 26)];
  return A[L.mod(a(p) - a(k), 26)];
}
function columnar(X, w, order) { let o = ''; for (const c of order) for (let i = c; i < X.length; i += w) o += X[i]; return o; }
function shuffle(n) { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const win = name => { const t = src[name]; const s = ri(t.length - 96); return [s, t.substr(s, 97)]; };
const clairs = L.clairs();
const out = [];
{ // T1 : clé indexée par le clair, Beaufort KRYPTOS, fenêtre de tab:cols_body_rev, colonnes largeur 8 (bord)
  const P = clairs[2], [s, K] = win('tab:cols_body_rev'), ord = shuffle(8);
  let Y = ''; for (let i = 0; i < 97; i++) Y += enc('Beau', L.KRY, P[i], K[i]);
  const C = columnar(Y, 8, ord);
  out.push(['E29-T1', C]);
  console.log(`E29-T1 clair=clairs[2] ; clé courante tab:cols_body_rev début ${s}, indexée par le CLAIR ; Beaufort KRYPTOS ; puis colonnes largeur 8 ordre de lecture ${ord.join(',')}`);
}
{ // T2 : clé indexée par le chiffré, Variante std, fenêtre du morse E_0123456 à l'envers, colonnes largeur 5
  const P = clairs[4], [s, K] = win('morse:E_0123456_rev'), ord = shuffle(5);
  const Z = columnar(P, 5, ord); let C = '';
  for (let j = 0; j < 97; j++) C += enc('Var', L.STD, Z[j], K[j]);
  out.push(['E29-T2', C]);
  console.log(`E29-T2 clair=clairs[4] ; colonnes largeur 5 ordre de lecture ${ord.join(',')} ; puis clé courante morse:E_0123456_rev début ${s}, indexée par le CHIFFRÉ ; Variante std`);
}
fs.writeFileSync(path.join(__dirname, 'temoins_E29.txt'), out.map(x => x.join('\t')).join('\n') + '\n');
for (const [n, c] of out) console.log(n, c);
