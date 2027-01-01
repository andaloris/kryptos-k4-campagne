// W9-C : modele B5 {GR,GR} : deux flux Gromark superposes (rencontre au milieu par table de hachage).
// Equation : C = S*x + a*g1 + b*g2 (indices ; S, a, b = +-1 ; les 3 types utiles : somme r = g1+g2, difference r = g1-g2, somme opposee r = -g1-g2,
//   avec r = C - S*P aux 24 lettres connues). g1, g2 : les 221 082 flux Gromark distincts (amorces 2-5 chiffres, deux regles ; ext.js).
// Ce que fait ce programme : pour chaque flux g1 on calcule le vecteur de g2 exige aux 24 positions connues ; il doit etre fait de chiffres 0-9 et
//   egal au vecteur d'un flux g2 : table de hachage sur 12 positions (moitie A = rangs 0-11, moitie B = rangs 12-23). Une erreur toleree (une
//   lettre connue fausse) : la moitie sans erreur est exacte. Decalage +-1 de l'indice de cle du bloc 2 : sans erreur. Paires non ordonnees pour
//   somme et somme opposee. Le clair est entierement fixe par tout couple coherent : note en quadgrammes.
// Usage : node w9c_gg.js <prefixe sortie> [ct <de> <a> | wit <f1,f2,...>]    Sorties : _hits.tsv _cnt.tsv _info.txt _avance.txt   Date : 16/12/2026.
'use strict';
const fs = require('fs'), path = require('path');
const C = require('./common.js'); const X = require('./ext.js');
const [PRE, MODE, A, B] = process.argv.slice(2);
const AL = ['std', 'KA'], md = C.md;
const KPOS = C.PAIRS.map(q => q.pos), KPL = C.PAIRS.map(q => q.p.charCodeAt(0) - 65);
const ST = X.loadGR(), N = ST.n, DELT = [0, -1, 1];
let cts;
if (MODE === 'wit') cts = A.split(',').map(f => ({ name: path.basename(f, '.txt'), c: Array.from(fs.readFileSync(f, 'utf8').trim(), ch => ch.charCodeAt(0) - 65) }));
else cts = C.loadCts(20).slice(MODE === 'ct' ? +A : 0, MODE === 'ct' ? +B + 1 : 21);
const NC = cts.length;
// vecteurs des flux aux 24 positions connues, par decalage
const G = DELT.map(d => { const g = new Uint8Array(N * 24); for (let s = 0; s < N; s++) for (let k = 0; k < 24; k++) { const t = KPOS[k] >= 63 ? KPOS[k] + d : KPOS[k]; g[s * 24 + k] = ST.arr[s * 100 + t]; } return g; });
const P10 = []; for (let i = 0; i < 12; i++) P10.push(Math.pow(10, i));
const keyOf = (g, s, k0) => { let v = 0; for (let k = 0; k < 12; k++) v += g[s * 24 + k0 + k] * P10[k]; return v; };
function table(g, k0) { const m = new Map(); for (let s = 0; s < N; s++) { const key = keyOf(g, s, k0); const l = m.get(key); if (l) l.push(s); else m.set(key, [s]); } return m; }
const TA = table(G[0], 0), TB = table(G[0], 12);   // moitie A : identique pour tous les decalages
const t0 = Date.now();
const hits = fs.createWriteStream(PRE + '_hits.tsv', { flags: 'a' });
const avFile = process.env.AVANCE || (PRE + '_avance.txt');
const cnt = cts.map(() => ({ base: 0, retrait: 0, delta: 0, best: -99, bestK: '', lines: 0 }));
const need = new Int32Array(24);
// type : 0 somme (g2 = r - g1), 1 difference (g2 = g1 - r), 2 somme opposee (g2 = -r - g1)
function needVec(r, g, s, type, di) { const gg = G[di]; for (let k = 0; k < 24; k++) { const g1 = gg[s * 24 + k]; need[k] = md(type === 0 ? r[k] - g1 : type === 1 ? g1 - r[k] : -r[k] - g1); } }
function plainOf(ci, aP, aC, Sg, type, s1, s2, di) {
  const t = (j) => (j >= 63 ? j + DELT[di] : j), out = new Array(97);
  const Cx = cts[ci].c.map(x => C.AIDX[AL[aC]][x]);
  for (let j = 0; j < 97; j++) { const a = ST.arr[s1 * 100 + t(j)], b = ST.arr[s2 * 100 + t(j)]; const key = type === 0 ? a + b : type === 1 ? a - b : -a - b; out[j] = C.ALET[AL[aP]][md(Sg * (Cx[j] - key))]; }
  return out;
}
function record(ci, aP, aC, Sg, type, s1, s2, cl, ks, di) {
  const c = cnt[ci]; c[cl]++;
  const pl = plainOf(ci, aP, aC, Sg, type, s1, s2, di); const q = C.quad(pl);
  let m = 0; for (let k = 0; k < 24; k++) if (pl[KPOS[k]] === KPL[k]) m++;
  if (q > c.best) { c.best = q; c.bestK = ST.id(s1) + (type === 1 ? ' - ' : type === 0 ? ' + ' : ' -+ ') + ST.id(s2) + ' S' + Sg + ' ' + AL[aP] + '/' + AL[aC] + ' ' + cl; }
  if (cts[ci].name === 'K4' && MODE !== 'wit' && m >= 23 && q > -5.2 && cl !== 'delta') fs.appendFileSync(path.join(path.dirname(PRE), 'ALERTE.txt'), ['B5', ST.id(s1), ST.id(s2), Sg, type, cl, q.toFixed(3), C.toStr(pl)].join('\t') + '\n');
  if (MODE === 'wit' || cts[ci].name === 'K4' || c.lines < 300) { c.lines++; hits.write([cts[ci].name, 'B5', ST.id(s1) + ' ' + ['+', '-', '-+'][type] + ' ' + ST.id(s2) + ' S' + (Sg > 0 ? '+' : '-'), AL[aP] + '/' + AL[aC], '', cl + (cl === 'retrait' ? ':' + ks : cl === 'delta' ? ':' + DELT[di] : ''), '', m, q.toFixed(3), C.toStr(pl)].join('\t') + '\n'); }
}
// compte des desaccords sur [k0, k1) entre le vecteur exige (need) et g2 ; renvoie {n, k} (k : dernier rang en desaccord)
let mmK = -1;
function mism(gdi, s2, k0, k1, limit) { let n = 0; mmK = -1; for (let k = k0; k < k1; k++) if (need[k] !== gdi[s2 * 24 + k]) { n++; mmK = k; if (n > limit) return n; } return n; }
const done = new Set();
for (let ci = 0; ci < NC; ci++) for (let aP = 0; aP < 2; aP++) for (let aC = 0; aC < 2; aC++) {
  const Cx = cts[ci].c.map(x => C.AIDX[AL[aC]][x]), Pk = KPL.map(l => C.AIDX[AL[aP]][l]);
  for (const Sg of [1, -1]) {
    const r = Int32Array.from(Cx.length ? KPOS.map((p, k) => md(Cx[p] - Sg * Pk[k])) : []);
    for (let type = 0; type < 3; type++) {
      for (let s1 = 0; s1 < N; s1++) {
        // moitie A (rangs 0-11), commune aux 3 decalages
        needVec(r, G[0], s1, type, 0);
        let okA = true, keyA = 0; for (let k = 0; k < 12; k++) { if (need[k] > 9) { okA = false; break; } keyA += need[k] * P10[k]; }
        const found = new Set();   // s2 deja trouves pour ce s1 (base/retrait au decalage 0)
        if (okA) {
          const l = TA.get(keyA);
          if (l) for (const s2 of l) {
            if (type !== 1 && s2 < s1) continue;
            // decalage 0 : moitie B de need (decalage 0)
            const n0 = mism(G[0], s2, 12, 24, 1);
            if (n0 === 0) { found.add(s2); record(ci, aP, aC, Sg, type, s1, s2, 'base', '', 0); continue; }
            if (n0 === 1) { found.add(s2); record(ci, aP, aC, Sg, type, s1, s2, 'retrait', mmK, 0); continue; }
            // decalages +-1 : sans erreur
            for (let di = 1; di < 3; di++) { needVec(r, G[di], s1, type, di); let ok = true; for (let k = 12; k < 24; k++) if (need[k] !== G[di][s2 * 24 + k]) { ok = false; break; } if (ok) { for (let k = 0; k < 12; k++) if (need[k] !== G[di][s2 * 24 + k]) { ok = false; break; } } if (ok) { record(ci, aP, aC, Sg, type, s1, s2, 'delta', '', di); break; } }
            needVec(r, G[0], s1, type, 0);
          }
        }
        // moitie B exacte au decalage 0 avec une erreur dans la moitie A
        let okB = true, keyB = 0; for (let k = 0; k < 12; k++) { const v = need[12 + k]; if (v > 9) { okB = false; break; } keyB += v * P10[k]; }
        if (okB) {
          const l = TB.get(keyB);
          if (l) for (const s2 of l) {
            if (type !== 1 && s2 < s1) continue;
            if (found.has(s2)) continue;
            const n1 = mism(G[0], s2, 0, 12, 1);
            if (n1 === 1) record(ci, aP, aC, Sg, type, s1, s2, 'retrait', mmK, 0);
          }
        }
      }
    }
  }
  fs.appendFileSync(avFile, 'chiffre ' + cts[ci].name + ' alphabets ' + AL[aP] + '/' + AL[aC] + ' fait\n');
}
hits.end();
const out = fs.createWriteStream(PRE + '_cnt.tsv', { flags: 'a' });
cts.forEach((ct, i) => out.write([ct.name, 'B5', 0, cnt[i].base, cnt[i].retrait, cnt[i].delta, 0, 0, cnt[i].base + cnt[i].retrait + cnt[i].delta, cnt[i].best.toFixed(3), cnt[i].bestK].join('\t') + '\n'));
out.end();
fs.appendFileSync(PRE + '_info.txt', ['B5 {GR,GR}', 'flux ' + N + ' (avant fusion ' + ST.total + ')', 'chiffres ' + NC, 'alphabets 4', 'S 2', 'types 3', 'paires ordonnees par type et S : ' + N + '^2 = ' + (N * N).toExponential(2), 'duree_s ' + ((Date.now() - t0) / 1000).toFixed(0)].join(' | ') + '\n');
