// W14-M : controle independant par la session principale (18/12). Usage : node verif_principale.js > verif_principale.txt
// Ne reprend rien de lib14.js. Refait le test « masque libre + cle periodique » par ENUMERATION NAIVE de toutes les cles
// (26^p), sur le jeu de base, pour K4 :
//   1. regression X = C, periodes 1 a 5 (2 tableaux x 2 cotes) : K4 doit etre incoherent partout (E20 M1) ;
//   2. lot 1 (autocle par le chiffre), periodes 1 a 3, L 1 a 96, 2 tableaux x 2 signes x 2 cotes = 2 304 cellules :
//      l'ensemble des cellules coherentes pour K4 est compare, cellule par cellule, a res/lot1_k4_coherentes_B.tsv.
// Conventions (plan.md du sous-agent) : A = indice dans l'alphabet du tableau ; X = A(C_i) -/+ A(C_{i-L}) pour i >= L ;
//   cote clair  : il existe une cle telle que X_i + k[i mod p] soit une fonction injective de la lettre claire ;
//   cote chiffre: il existe une cle telle que A(P_i) + k[i mod p] soit une fonction injective de la valeur X_i.
// Lecture seule, un fil, moins d'une minute.
'use strict';
const fs = require('fs'), path = require('path');
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const ALPH = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRYPTOS: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
const KNOWN = []; for (const [s, w] of [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']]) for (let i = 0; i < w.length; i++) KNOWN.push([s + i, w[i]]);

// obs = liste de { r: rang, cle: identifiant du noeud (lettre claire ou valeur de X), v: valeur a decaler }
// coherent s'il existe k tel que (v + k[r]) mod 26 soit le meme pour un meme noeud et different pour deux noeuds differents
function existe(obs, p) {
  if (obs.length === 0) return true;
  const k = new Array(p).fill(0), img = new Int8Array(64), pris = new Int8Array(26);
  const essai = () => {
    img.fill(-1); pris.fill(0);
    for (const o of obs) {
      const g = (o.v + k[o.r]) % 26;
      if (img[o.cle] === -1) { if (pris[g]) return false; img[o.cle] = g; pris[g] = 1; } else if (img[o.cle] !== g) return false;
    }
    return true;
  };
  const rec = d => { if (d === p) return essai(); for (let x = 0; x < 26; x++) { k[d] = x; if (rec(d + 1)) return true; } return false; };
  return rec(0);
}
function cellule(tab, L, signe, cote, p) { // L = 0 : pas d'autocle (X = C)
  const A = ch => ALPH[tab].indexOf(ch), obs = [];
  for (const [i, pl] of KNOWN) {
    if (i < L) continue;
    const X = L === 0 ? A(K4[i]) : ((A(K4[i]) + (signe === '-' ? -1 : 1) * A(K4[i - L])) % 26 + 26) % 26;
    if (cote === 'clair') obs.push({ r: i % p, cle: pl.charCodeAt(0) - 65, v: X });
    else obs.push({ r: i % p, cle: 30 + X, v: A(pl) });
  }
  return existe(obs, p);
}
console.log('Controle independant de W14-M (enumeration naive des cles), jeu de base -- ' + new Date().toLocaleString('fr-FR'));
// 1. regression
let reg = 0, regN = 0;
for (let p = 1; p <= 5; p++) for (const tab of ['std', 'KRYPTOS']) for (const cote of ['clair', 'chiffre']) { regN++; if (cellule(tab, 0, '-', cote, p)) { reg++; console.log('  REGRESSION : K4 coherent a p=' + p + ' ' + tab + ' ' + cote); } }
console.log('1. regression X = C, periodes 1 a 5 : ' + reg + ' cellule coherente pour K4 sur ' + regN + ' (attendu 0)');
// 2. lot 1, p 1 a 3
const moi = new Set(); const parP = {};
for (let p = 1; p <= 3; p++) { parP[p] = 0; for (let L = 1; L <= 96; L++) for (const tab of ['std', 'KRYPTOS']) for (const signe of ['-', '+']) for (const cote of ['clair', 'chiffre']) if (cellule(tab, L, signe, cote, p)) { moi.add([p, L, tab, signe, cote].join('\t')); parP[p]++; } }
const agent = new Set();
for (const l of fs.readFileSync(path.join(__dirname, 'res', 'lot1_k4_coherentes_B.tsv'), 'utf8').split(/\r?\n/).slice(1)) { const f = l.split('\t'); if (f.length >= 5 && +f[0] <= 3) agent.add(f.slice(0, 5).join('\t')); }
const seulMoi = [...moi].filter(x => !agent.has(x)), seulAgent = [...agent].filter(x => !moi.has(x));
console.log('2. lot 1, periodes 1 a 3 : cellules coherentes pour K4 : ici ' + moi.size + ' (p1 ' + parP[1] + ', p2 ' + parP[2] + ', p3 ' + parP[3] + ') ; sous-agent ' + agent.size + ' (fiche : 216, 232, 224)');
console.log('   seulement ici : ' + seulMoi.length + ' ; seulement chez le sous-agent : ' + seulAgent.length + (seulMoi.length + seulAgent.length ? '\n   ' + seulMoi.concat(seulAgent).slice(0, 10).join(' | ') : ''));
// 3. ou sont les cellules coherentes : par tranche de L
const tr = { 'L 1-21 (24 lettres)': 0, 'L 22-33': 0, 'L 34-63 (bloc 2 seul)': 0, 'L 64-73': 0, 'L 74-96 (aucune lettre)': 0 };
for (const x of moi) { const L = +x.split('\t')[1]; tr[L <= 21 ? 'L 1-21 (24 lettres)' : L <= 33 ? 'L 22-33' : L <= 63 ? 'L 34-63 (bloc 2 seul)' : L <= 73 ? 'L 64-73' : 'L 74-96 (aucune lettre)']++; }
console.log('3. repartition des cellules coherentes (p 1 a 3) : ' + JSON.stringify(tr));
