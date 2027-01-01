// lit_d7_d.js : session principale, vague 27 (19/12). LECTURE DIRECTE d'un systeme du lot T1 de E71 (deux cles
// periodiques libres + une fenetre de la sculpture, tableaux differents par etage), avec ou sans lettre perdue.
// Ecrit a part : ne reprend ni les tables du solveur verif_d7_d.js ni le code du sous-agent ; il chiffre lettre par
// lettre, etage par etage, et retrouve les cles par essai des 26 valeurs de depart de chaque composante.
// Role    : (1) cles : chaque lettre connue (clair p a la position gravee pos, indice vrai x = pos, ou pos + delta a
//           partir de 63) impose chiffre(p, x, ka[x mod pa], kb[x mod pb]) = lettre gravee ; par composante du graphe
//           des rangs, les valeurs de depart qui survivent ; un rang est FIXE si toutes les survivantes s'accordent.
//           (2) lecture : lettre gravee i -> indice vrai x ; lue si les deux rangs sont fixes et x <= 96 (fenetre de
//           97 lettres). Positions 0-33 et 63-96 : independantes de la place g de la lettre. Zone 34-62 : lue pour
//           chaque g (delta +1 : x = i si i < g, i + 1 sinon, g 34-63 ; delta -1 : la lettre gravee g est en trop,
//           x = i si i < g, i - 1 si i > g, g 34-62 ; delta 0 : x = i).
//           (3) note : moyenne des log10 des quadgrammes (work/W2-P4/quadgrams.txt, plancher log10(0,01/total)) sur
//           les fenetres de 4 indices vrais consecutifs tous lus, dont un au moins hors des mots connus.
//           Reperes : anglais vers -4,2 ; hasard vers -8,3.
// Usage   : node work/W27-V/lit_d7_d.js <delta> <id de texte> <fenetre> <v> <pa> <pb> [fichier de textes|-] [clair vrai attendu]
//           v = ((t*3 + pos)*3 + forme)*4 + ee (en-tete de work/W21-V/verif_d7.js). Le clair attendu (temoin) est
//           compare lettre a lettre a la lecture, a l'indice vrai.
// Sortie  : texte sur la sortie standard (a rediriger dans un fichier a cote).
'use strict';
const fs = require('fs');
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
const a = process.argv.slice(2), delta = +a[0], id = a[1], fen = +a[2], v = +a[3], pa = +a[4], pb = +a[5], FT = (a[6] && a[6] !== '-') ? a[6] : 'work/W13-K/textes_nul.txt', attendu = a[7] || null;
if (a.length < 6 || ![-1, 0, 1].includes(delta)) { console.error('usage : node lit_d7_d.js <delta> <id> <fenetre> <v> <pa> <pb> [textes|-] [clair attendu]'); process.exit(2); }
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), pairs = J.pairs.slice().sort((x, y) => x.pos - y.pos);
const ligne = fs.readFileSync(FT, 'utf8').split(/\r?\n/).map(l => l.split('\t')).find(f => f[0] === id); if (!ligne) throw new Error('texte ' + id);
const E = ligne[1].trim(); if (E.length !== 97) throw new Error('longueur');
let WIN = null; { const vus = new Set(); let n = 0;
  boucle: for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + 97 <= tx.length; o++) { const s = tx.substr(o, 97); if (vus.has(s)) continue; vus.add(s); if (n === fen) { WIN = s; break boucle; } n++; } } }
if (!WIN) throw new Error('fenetre');
const ee = v & 3, forme = (v >> 2) % 3, pos = Math.floor(v / 12) % 3, t = Math.floor(v / 36), tab = [(t >> 2) & 1, (t >> 1) & 1, t & 1], ea = (ee & 2) ? -1 : 1, eb = (ee & 1) ? -1 : 1, ew = forme === 2 ? -1 : 1, sw = forme === 1 ? -1 : 1;
function chiffre(ch, x, kav, kbv) { let cle = 0;
  for (let st = 0; st < 3; st++) { const al = AL[tab[st]];
    if (st === pos) ch = al[m26(ew * al.indexOf(ch) + sw * al.indexOf(WIN[x]))];
    else { ch = al[m26((cle === 0 ? ea : eb) * al.indexOf(ch) + (cle === 0 ? kav : kbv))]; cle++; } }
  return ch; }
// ---- (1) cles
const eq = pairs.map(p => { const x = p.pos + (p.pos >= 63 ? delta : 0); return { x, ra: x % pa, rb: x % pb, p: p.p, c: E[p.pos] }; });
const par = Array.from({ length: pa + pb }, (_, i) => i), find = x => { while (par[x] !== x) x = par[x]; return x; };
for (const e of eq) par[find(e.ra)] = find(pa + e.rb);
const KA = new Array(pa).fill(-1), KB = new Array(pb).fill(-1), comps = new Map(); let coherent = true, resume = [];
for (const e of eq) { const r = find(e.ra); if (!comps.has(r)) comps.set(r, []); comps.get(r).push(e); }
for (const es of comps.values()) { const surv = [];
  for (let s = 0; s < 26; s++) { const ka = new Map([[es[0].ra, s]]), kb = new Map(); let ok = true, bouge = true;
    while (ok && bouge) { bouge = false;
      for (const e of es) { const ha = ka.has(e.ra), hb = kb.has(e.rb);
        if (ha && hb) { if (chiffre(e.p, e.x, ka.get(e.ra), kb.get(e.rb)) !== e.c) { ok = false; break; } }
        else if (ha) { for (let k = 0; k < 26; k++) if (chiffre(e.p, e.x, ka.get(e.ra), k) === e.c) { kb.set(e.rb, k); break; } bouge = true; }
        else if (hb) { for (let k = 0; k < 26; k++) if (chiffre(e.p, e.x, k, kb.get(e.rb)) === e.c) { ka.set(e.ra, k); break; } bouge = true; } } }
    if (ok) surv.push({ ka, kb }); }
  const na = new Set(es.map(e => e.ra)), nb = new Set(es.map(e => e.rb));
  resume.push(es.length + ' lettres, ' + (na.size + nb.size) + ' rangs, ' + (es.length - na.size - nb.size + 1) + ' cycles, ' + surv.length + ' depart(s) survivant(s)');
  if (!surv.length) { coherent = false; continue; }
  for (const r of na) { const vals = new Set(surv.map(s => s.ka.get(r))); if (vals.size === 1) KA[r] = [...vals][0]; }
  for (const r of nb) { const vals = new Set(surv.map(s => s.kb.get(r))); if (vals.size === 1) KB[r] = [...vals][0]; } }
// ---- (2) lecture
const lis = (i, x) => (x <= 96 && KA[x % pa] >= 0 && KB[x % pb] >= 0) ? AL[0].split('').find(p => chiffre(p, x, KA[x % pa], KB[x % pb]) === E[i]) : '.';
const QG = new Map(); let tot = 0; for (const l of fs.readFileSync('work/W2-P4/quadgrams.txt', 'utf8').split(/\r?\n/)) { const f = l.trim().split(/\s+/); if (f.length === 2) { QG.set(f[0], +f[1]); tot += +f[1]; } }
const plancher = Math.log10(0.01 / tot), connu = x => (x >= 21 && x <= 33) || (x >= 63 + delta && x <= 73 + delta);
function note(T) { let s = 0, n = 0; for (let x = 0; x + 4 <= T.length; x++) { const q = T.substr(x, 4); if (q.includes('.') || q.includes('_')) continue; if (connu(x) && connu(x + 1) && connu(x + 2) && connu(x + 3)) continue; const c = QG.get(q); s += c ? Math.log10(c / tot) : plancher; n++; } return { n, moy: n ? s / n : NaN }; }
// texte vrai T[x] : longueur 97 + delta ; la lettre omise (delta +1) est '_' ; la lettre en trop (delta -1) n'y figure pas
function vrai(g) { const T = new Array(97 + delta).fill('.');
  for (let i = 0; i < 97; i++) { let x;
    if (i <= 33) x = i; else if (i >= 63) x = i + delta;
    else if (g === null) continue; else if (delta === 1) x = i < g ? i : i + 1; else if (delta === -1) { if (i === g) continue; x = i < g ? i : i - 1; } else x = i;
    T[x] = lis(i, x); }
  if (delta === 1 && g !== null) T[g] = '_'; return T.join(''); }
const fixA = KA.filter(k => k >= 0).length, fixB = KB.filter(k => k >= 0).length;
let out = 'lit_d7_d.js : delta ' + delta + ' ; texte ' + id + ' ; fenetre ' + fen + ' ; v ' + v + ' (tableaux ' + tab.map(x => 'SK'[x]).join('') + ', flux a l etage ' + (pos + 1) + ', forme ' + ['Vigenere', 'Variante', 'Beaufort'][forme] + ', ea ' + ea + ', eb ' + eb + ') ; periodes ' + pa + ' et ' + pb + '\n';
out += 'composantes : ' + resume.join(' | ') + ' ; systeme ' + (coherent ? 'COHERENT' : 'INCOHERENT') + ' ; rangs fixes : ' + fixA + ' sur ' + pa + ' et ' + fixB + ' sur ' + pb + '\n';
const T0 = vrai(delta === 0 ? 0 : null), n0 = note(T0), lues = T0.split('').filter(c => c !== '.' && c !== '_').length;
out += 'lecture hors zone 34-62 (indices vrais) : ' + T0 + '\n  lettres lues ' + lues + ' ; fenetres notees ' + n0.n + ' ; note ' + (n0.n ? n0.moy.toFixed(2) : 'aucune') + '\n';
if (delta !== 0) { const res = []; for (let g = 34; g <= (delta === 1 ? 63 : 62); g++) { const T = vrai(g), n = note(T); res.push({ g, T, n }); }
  res.sort((x, y) => y.n.moy - x.n.moy); out += 'zone 34-62 lue pour chaque place g de la lettre (' + res.length + ' places), de la meilleure note a la moins bonne :\n';
  for (const r of res.slice(0, 5)) out += '  g ' + r.g + ' ; fenetres ' + r.n.n + ' ; note ' + r.n.moy.toFixed(2) + ' ; ' + r.T + '\n';
  out += '  ... moins bonne : g ' + res[res.length - 1].g + ' note ' + res[res.length - 1].n.moy.toFixed(2) + '\n'; }
if (attendu) { let bon = 0, faux = 0; for (let x = 0; x < T0.length; x++) if (T0[x] !== '.' && T0[x] !== '_') { if (T0[x] === attendu[x]) bon++; else faux++; } out += 'comparaison au clair attendu : ' + bon + ' lettres justes, ' + faux + ' fausses\n'; }
process.stdout.write(out);
