// verif_w27a_naif.js : session principale, vague 27 (19/12). Controle A PART du lot A de W27-A : masque libre (26!) +
// cle periodique libre + autocle par le chiffre (modele de E50 lot 1) SOUS UNE LETTRE PERDUE OU AJOUTEE, place g
// enumeree. Reprend la methode de mon controle de la vague 14 (work/W14-M/verif_principale.js) : ENUMERATION NAIVE de
// toutes les cles (26^p), periodes 1 a 3 ; n'utilise aucune bibliotheque du sous-agent.
// Definitions : A = rang dans le tableau (std ou KRYPTOS) ; lettre connue a la position gravee pos, indice vrai
//   x = pos (21-33), pos + delta (63-73) ; source de l'autocle a l'indice vrai z = x - L, lue dans la gravure e :
//   delta +1 (lettre omise a l'indice vrai g, 34-63) : z < g -> e[z] ; z = g -> equation retiree ; z > g -> e[z-1] ;
//   delta -1 (lettre en trop a l'indice grave g, 34-62) : z < g -> e[z] ; z >= g -> e[z+1] ; z < 0 -> equation retiree.
//   X = A(e[pos]) -/+ A(source) ; rang de cle r = x mod p.
//   cote clair   : il existe une cle telle que X + k[r] soit une fonction injective de la lettre claire ;
//   cote chiffre : il existe une cle telle que A(P) + k[r] soit une fonction injective de la valeur X.
//   Les valeurs de g qui donnent les memes sources forment UNE classe (representant : le plus petit g).
//   Cellule = (L 1-96, classe de g, p 1-3, tableau, signe, cote).
// Comparaison (sans fichier de textes) : cellule par cellule au fichier binaire du sous-agent
//   work/W27-A/res/lotA_d<delta>.bin (Int8, 21 textes x cellules ; -1 = incoherent ; cellule c : cote = c & 1,
//   signe = (c >> 1) & 1, tableau = (c >> 2) & 1, p = ((c >> 3) % 12) + 1, classe = (c >> 3) / 12, classes dans l'ordre
//   des L puis des g ; description lue dans l'en-tete de work/W27-A/lot1_27.js).
// Usage   : node work/W27-V/verif_w27a_naif.js <delta -1|0|1> <texte debut> <texte fin> <prefixe> [fichier de textes]
// Sorties : <prefixe>_coh.tsv (texte, p, L, g0, tableau, signe, cote, places g de la classe, pour chaque cellule coherente), <prefixe>_log.txt.
'use strict';
const fs = require('fs');
const DELTA = parseInt(process.argv[2], 10), T0 = parseInt(process.argv[3], 10), T1 = parseInt(process.argv[4], 10), PRE = process.argv[5], FT0 = process.argv[6] || null;
if (![-1, 0, 1].includes(DELTA) || !PRE) { console.error('usage : node verif_w27a_naif.js <delta> <t0> <t1> <prefixe> [textes]'); process.exit(2); }
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], NOMT = ['std', 'KRYPTOS'], t0 = Date.now();
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), KNOWN = J.pairs.slice().sort((a, b) => a.pos - b.pos).map(p => [p.pos, p.p]);
const TX = fs.readFileSync(FT0 || 'work/W13-K/textes_nul.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (!FT0 && (TX.length !== 21 || TX[0].t !== J.K4)) throw new Error('textes');
// indice grave de la source, ou -1 si l'equation est retiree
function source(x, L, g) { const z = x - L; if (z < 0) return -1; if (DELTA === 0) return z; if (DELTA === 1) return z < g ? z : z === g ? -1 : z - 1; return z < g ? z : z + 1; }
const GS = DELTA === 0 ? [0] : DELTA === 1 ? Array.from({ length: 30 }, (_, i) => 34 + i) : Array.from({ length: 29 }, (_, i) => 34 + i);
const CLASSES = []; // { L, g0, gs, src[24] }
for (let L = 1; L <= 96; L++) { const vus = new Map(); for (const g of GS) { const src = KNOWN.map(([pos]) => source(pos + (pos >= 63 ? DELTA : 0), L, g)), k = src.join(','); if (vus.has(k)) vus.get(k).gs.push(g); else vus.set(k, { L, g0: g, gs: [g], src }); } for (const c of vus.values()) CLASSES.push(c); }
function existe(obs, p) { if (!obs.length) return true; const k = new Array(p).fill(0), img = new Int8Array(64), pris = new Int8Array(26);
  const essai = () => { img.fill(-1); pris.fill(0); for (const o of obs) { const g = (o.v + k[o.r]) % 26; if (img[o.cle] === -1) { if (pris[g]) return false; img[o.cle] = g; pris[g] = 1; } else if (img[o.cle] !== g) return false; } return true; };
  const rec = d => { if (d === p) return essai(); for (let x = 0; x < 26; x++) { k[d] = x; if (rec(d + 1)) return true; } return false; }; return rec(0); }
function cellule(E, cl, tab, sg, cote, p) { const A = ch => ALPH[tab].indexOf(ch), obs = [];
  KNOWN.forEach(([pos, pl], q) => { const s = cl.src[q]; if (s < 0) return; const x = pos + (pos >= 63 ? DELTA : 0), X = ((A(E[pos]) + (sg ? 1 : -1) * A(E[s])) % 26 + 26) % 26;
    if (cote === 0) obs.push({ r: x % p, cle: pl.charCodeAt(0) - 65, v: X }); else obs.push({ r: x % p, cle: 30 + X, v: A(pl) }); });
  return existe(obs, p); }
let out = 'texte\tp\tL\tg0\ttableau\tsigne\tcote\tplaces_g\n', log = 'verif_w27a_naif.js delta ' + DELTA + ' ; classes ' + CLASSES.length + ' ; cellules par texte (p 1-3) ' + CLASSES.length * 24 + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
const BIN = (!FT0 && fs.existsSync('work/W27-A/res/lotA_d' + DELTA + '.bin')) ? fs.readFileSync('work/W27-A/res/lotA_d' + DELTA + '.bin') : null, NC = CLASSES.length * 96;
if (BIN && BIN.length !== 21 * NC) { log += 'ATTENTION : taille du fichier binaire ' + BIN.length + ' au lieu de ' + 21 * NC + ' : pas de comparaison\n'; }
for (let t = T0; t <= T1 && t < TX.length; t++) { let coh = 0, same = 0, diff = 0; const ex = [];
  CLASSES.forEach((cl, ci) => { for (let p = 1; p <= 3; p++) for (let tab = 0; tab < 2; tab++) for (let sg = 0; sg < 2; sg++) for (let cote = 0; cote < 2; cote++) { const moi = cellule(TX[t].t, cl, tab, sg, cote, p);
      if (moi) { coh++; out += [TX[t].id, p, cl.L, cl.g0, NOMT[tab], sg ? '+' : '-', cote ? 'chiffre' : 'clair', cl.gs.join(',')].join('\t') + '\n'; }
      if (BIN && BIN.length === 21 * NC) { const c = ((ci * 12 + (p - 1)) << 3) | (tab << 2) | (sg << 1) | cote, ag = BIN.readInt8(t * NC + c) >= 0; if (ag === moi) same++; else { diff++; if (ex.length < 5) ex.push([p, cl.L, cl.g0, NOMT[tab], sg ? '+' : '-', cote ? 'chiffre' : 'clair', 'moi ' + moi, 'agent ' + ag].join(' ')); } } } });
  log += TX[t].id + ' : cellules coherentes (p 1-3) ' + coh + (BIN ? ' ; comparaison au sous-agent : ' + same + ' identiques, ' + diff + ' ecarts' + (ex.length ? ' ; ' + ex.join(' | ') : '') : '') + ' (' + Math.round((Date.now() - t0) / 1000) + ' s)\n';
  fs.writeFileSync(PRE + '_coh.tsv', out); fs.writeFileSync(PRE + '_log.txt', log); }
log += 'duree ' + Math.round((Date.now() - t0) / 1000) + ' s\n'; fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log);
