// work/W22-C/chiffreur_pf.js : W22-C. Chiffreur a part (n'importe pas resout_pf.js) : Playfair 6x6 puis cle-mot (P3A).
// Playfair : digrammes (2m+ph, 2m+1+ph), lettre isolee (96 si ph=0, 0 si ph=1) laissee telle quelle ; meme ligne -> lettre
// a droite, meme colonne -> lettre dessous (circulaire), rectangle -> meme ligne, colonne de l'autre. Puis C = TAB[A(D) + k]
// (forme C-k, car D = C - k) ou TAB[k - A(D)] (forme k-C). Carre : descente locale pour qu'aucune sortie ne tombe sur une
// case vide. Digramme double du clair : le temoin est rejete (autre phase ou autre clair).
// Usage  : node work/W22-C/chiffreur_pf.js <graine> <prefixe>
// Sorties: <prefixe>_vrais_* (8 temoins, clairs anglais de work/W4-G/clairs.txt) et <prefixe>_bruit_* (40 cellules « fausses » :
//          mots connus en place, le reste tire lettre a lettre selon les frequences de l'anglais, donc pas de l'anglais) :
//          _textes.txt (id, chiffre), _cells.tsv (texte, nom, mot), _secrets.json.
'use strict';
const fs = require('fs');
const [GS, PRE] = process.argv.slice(2); let a0 = parseInt(GS, 10) >>> 0;
const rnd = () => { a0 = (a0 + 0x6D2B79F5) >>> 0; let t = a0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ri = n => Math.floor(rnd() * n), md = x => ((x % 26) + 26) % 26;
const STDA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const CL = fs.readFileSync('work/W4-G/clairs.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.trim());
const MOTS = fs.readFileSync('work/W9-L/mots.txt', 'utf8').split(/\r?\n/).map(l => l.split('\t')[0].trim()).filter(w => /^[A-Z]{4,15}$/.test(w));
const FREQ = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2.0, 6.1, 7.0, 0.15, 0.77, 4.0, 2.4, 6.7, 7.5, 1.9, 0.095, 6.0, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2.0, 0.074];
const FT = FREQ.reduce((s, x) => s + x, 0); const tireLettre = () => { let u = rnd() * FT; for (let l = 0; l < 26; l++) { u -= FREQ[l]; if (u <= 0) return STDA[l]; } return 'E'; };
function chiffrePF(P, ph, g) { const pos = {}; g.forEach((l, c) => { if (l >= 0) pos[l] = c; }); const out = P.slice(); let vides = 0;
  for (let s = ph; s + 1 < 97; s += 2) { const a = P[s], b = P[s + 1]; const ra = Math.floor(pos[a] / 6), ca = pos[a] % 6, rb = Math.floor(pos[b] / 6), cb = pos[b] % 6; let x, y;
    if (ra === rb) { x = ra * 6 + (ca + 1) % 6; y = rb * 6 + (cb + 1) % 6; } else if (ca === cb) { x = ((ra + 1) % 6) * 6 + ca; y = ((rb + 1) % 6) * 6 + cb; } else { x = ra * 6 + cb; y = rb * 6 + ca; }
    out[s] = g[x]; out[s + 1] = g[y]; if (g[x] < 0) vides++; if (g[y] < 0) vides++; } return { out, vides }; }
const KN = new Array(97).fill(null); 'EASTNORTHEAST'.split('').forEach((c, i) => { KN[21 + i] = c; }); 'BERLINCLOCK'.split('').forEach((c, i) => { KN[63 + i] = c; });
function fait(prefixe, nb, anglais) { let tx = '', ce = 'texte\tnom\tmot\n', sec = {}, n = 0, rej = 0;
  while (n < nb) { const ph = ri(2), tab = ri(2), TAB = tab ? KA : STDA, form = ri(2) ? 'C-k' : 'k-C', mot = anglais ? MOTS[ri(MOTS.length)] : MOTS.filter(w => w.length === 8)[ri(1000)];
    let Ps; if (anglais) Ps = CL[(n + rej) % CL.length]; else { const arr = []; for (let i = 0; i < 97; i++) arr.push(KN[i] || tireLettre()); Ps = arr.join(''); }
    const P = [...Ps].map(c => STDA.indexOf(c));
    let dbl = false; for (let s = ph; s + 1 < 97; s += 2) if (P[s] === P[s + 1]) { if (anglais || KN[s] || KN[s + 1]) dbl = true; else { while (P[s] === P[s + 1]) P[s + 1] = STDA.indexOf(tireLettre()); } }
    if (dbl) { rej++; continue; }
    const cells = Array.from({ length: 36 }, (_, i) => i); for (let i = 35; i > 0; i--) { const j = ri(i + 1); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    const g = new Array(36).fill(-1); for (let l = 0; l < 26; l++) g[cells[l]] = l; let v = chiffrePF(P, ph, g).vides;
    for (let it = 0; it < 100000 && v > 0; it++) { const x = ri(36), y = ri(36); [g[x], g[y]] = [g[y], g[x]]; const nv = chiffrePF(P, ph, g).vides; if (nv <= v) v = nv; else [g[x], g[y]] = [g[y], g[x]]; }
    if (v > 0) { rej++; continue; }
    const Dd = chiffrePF(P, ph, g).out; const k = i => TAB.indexOf(mot[i % mot.length]);
    const C = Dd.map((d, i) => { const ad = TAB.indexOf(STDA[d]); return TAB[form === 'C-k' ? md(ad + k(i)) : md(k(i) - ad)]; }).join('');
    const id = (anglais ? 'PV' : 'PB') + String(++n).padStart(2, '0'); tx += id + '\t' + C + '\n';
    ce += [id, 'P3A|T=' + (tab ? 'kry' : 'std') + '|form=' + form + '|p=' + mot.length + '|ph=' + ph + '|sq=6', mot].join('\t') + '\n';
    sec[id] = { attendu: P.map(x => STDA[x]).join(''), carre: g.map(l => l < 0 ? '.' : STDA[l]).join('') }; }
  fs.writeFileSync(prefixe + '_textes.txt', tx); fs.writeFileSync(prefixe + '_cells.tsv', ce); fs.writeFileSync(prefixe + '_secrets.json', JSON.stringify(sec, null, 1));
  return n + ' faits, ' + rej + ' rejets'; }
console.log('vrais : ' + fait(PRE + '_vrais', 8, true) + ' ; bruit : ' + fait(PRE + '_bruit', 40, false));
