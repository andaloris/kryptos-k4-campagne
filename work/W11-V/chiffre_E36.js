// W11-V chiffre_E36.js -- chiffreur à l'aveugle pour l'audit de E36 (W8-A), écrit d'après le TEXTE du brief et de
// results/W8-A.md seulement (deux étages alignés, deuxième rang).
// Lancer : node chiffre_E36.js (depuis work/W11-V). Lit data/sources.txt, work/W4-G/clairs.txt.
// Écrit temoins_E36.txt ; affiche les secrets (recopiés dans secrets_E36.txt).
// Conventions : tableau A, a(x) = rang dans A, lettre de clé lue dans A ; Vig/Beau/Var comme chiffre_E34.js.
//   Autoclé par le CHIFFRÉ d'un étage, retard L : clé_t = SORTIE de cet étage en t-L (t >= L), amorce libre sinon.
//   Autoclé par le CLAIR d'un étage : clé_t = ENTRÉE de cet étage en t-L.
//   Clé courante : fenêtre de 97 lettres d'un texte de la sculpture.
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
  if (form === 'Vig') return A[L.mod(a(p) + a(k), 26)];
  if (form === 'Beau') return A[L.mod(a(k) - a(p), 26)];
  return A[L.mod(a(p) - a(k), 26)];
}
const R = L.rng(3636);
const rk = n => { let s = ''; for (let i = 0; i < n; i++) s += L.STD[Math.floor(R() * 26)]; return s; };
const win = name => { const t = src[name]; const s = Math.floor(R() * (t.length - 96)); return [s, t.substr(s, 97)]; };
const clairs = L.clairs();
const out = [];
// stage generique : entree X (chaîne), renvoie sortie
function stAC(X, form, A, Lg, primer) { let Y = ''; for (let t = 0; t < 97; t++) Y += enc(form, A, X[t], t < Lg ? primer[t] : Y[t - Lg]); return Y; }
function stAP(X, form, A, Lg, primer) { let Y = ''; for (let t = 0; t < 97; t++) Y += enc(form, A, X[t], t < Lg ? primer[t] : X[t - Lg]); return Y; }
function stRK(X, form, A, key) { let Y = ''; for (let t = 0; t < 97; t++) Y += enc(form, A, X[t], key[t]); return Y; }
{ // T1 : A2 {RK,AC} : clé courante (Var std) puis autoclé chiffrée L = 68 (Vig KRYPTOS) sur le chiffré final
  const [s, key] = win('ct:K3'); const pr = rk(68);
  const C = stAC(stRK(clairs[3], 'Var', L.STD, key), 'Vig', L.KRY, 68, pr);
  out.push(['E36-T1', C]);
  console.log(`E36-T1 clair=clairs[3] ; étage1 clé courante ct:K3 début ${s} Variante std ; étage2 autoclé chiffrée L=68 Vig KRYPTOS amorce ${pr}`);
}
{ // T1s (autre lecture) : autoclé chiffrée EN PREMIER (clé = sa propre sortie, intermédiaire), puis clé courante
  const [s, key] = win('pt:K2eng'); const pr = rk(20);
  const C = stRK(stAC(clairs[0], 'Beau', L.STD, 20, pr), 'Vig', L.KRY, key);
  out.push(['E36-T1s', C]);
  console.log(`E36-T1s clair=clairs[0] ; étage1 autoclé chiffrée (sur sa propre sortie) L=20 Beaufort std amorce ${pr} ; étage2 clé courante pt:K2eng début ${s} Vig KRYPTOS`);
}
{ // T2 : A4 {AP,AC} : autoclé claire L1 = 3 (Beau KRYPTOS) puis autoclé chiffrée L2 = 40 (Beau KRYPTOS)
  const p1 = rk(3), p2 = rk(40);
  const C = stAC(stAP(clairs[2], 'Beau', L.KRY, 3, p1), 'Beau', L.KRY, 40, p2);
  out.push(['E36-T2', C]);
  console.log(`E36-T2 clair=clairs[2] ; étage1 autoclé claire L1=3 Beaufort KRYPTOS amorce ${p1} ; étage2 autoclé chiffrée L2=40 Beaufort KRYPTOS amorce ${p2}`);
}
fs.writeFileSync(path.join(__dirname, 'temoins_E36.txt'), out.map(x => x.join('\t')).join('\n') + '\n');
for (const [n, c] of out) console.log(n, c);
