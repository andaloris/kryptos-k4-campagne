// lit_w25b_p2.js : session principale (19/12). LECTURE DIRECTE des systemes coherents de K4 trouves par mon recomptage
// de la partie 2 de W25-B (listes work/W25-V/w25b_p2_<lot>_d<delta>_liste.tsv, lots a une autocle : ARR, ARG, AGG).
// Pour chaque systeme de K4 a V verifications ou plus : dechiffre les lettres GRAVEES 63 a 96 (indice vrai pos + delta ;
// la source de l'autocle y depend de g, on prend le g representant ecrit dans la liste), verifie que 63-73 redonne
// BERLINCLOCK moins la lettre eventuellement retiree, et donne les 23 lettres 74-96 avec leur note de quadgrammes
// (moyenne log10 par fenetre de 4 lettres, table work/W2-P4/quadgrams.txt, plancher log10(0,01/total)).
// Rien n'est un candidat ici : une lecture n'a de sens que si elle est lisible ; reperes : anglais vers -4,2, hasard -6,5.
// Une fenetre RK n'a que 97 lettres : sous delta +1 la lettre gravee 96 (indice vrai 97) n'est pas lue (?).
// Usage  : node work/W25-V/lit_w25b_p2.js <delta 1|-1|0> <lot ARR|ARG|AGG> [V, defaut 8] > work/W25-V/lit_w25b_p2_<lot>_d<delta>.txt
'use strict';
const fs = require('fs'), DELTA = +process.argv[2], LOT = process.argv[3], V = +(process.argv[4] || 8), N = 97;
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), K4 = J.K4, KN = new Array(N).fill(null); J.pairs.forEach(p => { KN[p.pos] = p.p; });
// quadgrammes
const QG = new Map(); let tot = 0; for (const l of fs.readFileSync('work/W2-P4/quadgrams.txt', 'utf8').split(/\r?\n/)) { const f = l.trim().split(/\s+/); if (f.length === 2) { QG.set(f[0], +f[1]); tot += +f[1]; } }
const PL = Math.log10(0.01 / tot), note = s => { let x = 0, n = 0; for (let i = 0; i + 4 <= s.length; i++) { const q = QG.get(s.substr(i, 4)); x += q ? Math.log10(q / tot) : PL; n++; } return x / n; };
// catalogues (meme construction et meme ordre que verif_w25b_p2.js)
let WS = []; if (LOT.includes('R')) { const vus = new Set(); for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); WS.push(s); } } }
const grom = lab => { const [a, r] = lab.split('/'), L = a.length, k = new Array(N + 2).fill(0); for (let j = 0; j < L; j++) k[j] = +a[j]; for (let n = L; n < N + 2; n++) k[n] = (r === '1' ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; return k; };
const srcDe = (L, x, g) => { const z = x - L; return z < 0 ? -2 : DELTA === 0 ? z : DELTA === 1 ? (z < g ? z : z === g ? -1 : z - 1) : (z < g ? z : z + 1); };
const f = 'work/W25-V/w25b_p2_' + LOT + '_d' + DELTA + '_liste.tsv', L = fs.readFileSync(f, 'utf8').split(/\r?\n/).slice(1).filter(l => l.trim()).map(l => l.split('\t')).filter(x => x[0] === 'K4' && +x[4] >= V);
console.log('lit_w25b_p2.js -- ' + new Date().toLocaleString('fr-FR') + ' ; ' + f + ' ; systemes de K4 a ' + V + ' verifications ou plus : ' + L.length);
console.log('v\tflux\tc\tsysteme\tlettres_63-73\tconnues_justes\tlettres_74-96\tnote_74-96');
const out = [];
for (const [, , flux, c, v, , sys] of L) { const tab = flux.startsWith('kry') ? 1 : 0, a = AL[tab], plus = flux.endsWith('c+p'), [corps, gs] = sys.split('@g'), g = gs === undefined ? 0 : +gs; let lu = '', justes = 0, connues = 0;
  const T = corps.split('|').map(t => { const s = t.endsWith('-') ? -1 : 1, b = t.slice(0, -1); if (b.startsWith('AC')) return { s, k: 'A', L: +b.slice(2) }; if (b.startsWith('RK')) return { s, k: 'R', w: WS[+b.slice(2)] }; return { s, k: 'G', st: grom(b.slice(b.indexOf('[') + 1, b.indexOf(']'))) }; });
  for (let pos = 63; pos < N; pos++) { const x = pos + DELTA; let d = +c, ok = true;
    for (const t of T) { let val; if (t.k === 'A') { const s = srcDe(t.L, x, g); if (s < 0) { ok = false; break; } val = a.indexOf(K4[s]); } else if (t.k === 'R') { if (x >= t.w.length) { ok = false; break; } val = a.indexOf(t.w[x]); } else val = t.st[x]; d += t.s * val; }
    if (!ok) { lu += '?'; continue; } const rc = a.indexOf(K4[pos]), p = a[plus ? m26(d - rc) : m26(rc - d)]; lu += p; if (KN[pos]) { connues++; if (p === KN[pos]) justes++; } }
  out.push([+v, flux, c, sys, lu.slice(0, 11), justes + '/' + connues, lu.slice(11), note(lu.slice(11).replace(/\?/g, 'X')).toFixed(2)]); }
out.sort((x, y) => y[0] - x[0] || +y[7] - +x[7]); for (const o of out) console.log(o.join('\t'));
if (out.length) console.log('meilleure note 74-96 : ' + Math.max(...out.map(o => +o[7])).toFixed(2) + ' ; systemes dont les lettres connues lisibles ne sont pas toutes justes : ' + out.filter(o => { const [a, b] = o[5].split('/'); return +a < +b; }).length);
