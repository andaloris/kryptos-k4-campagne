// work/W22-C/resout_f2.js : W22-C, famille F2 (bifide / trifide + cle periodique donnee par un mot, E68 Q3).
// Definitions (work/W20-B/plan.md, reecrites ici) : blocs de periode p, decalage off ; F sur un bloc [s, s+Lb) : chiffres
// = [axe 0 des Lb lettres] puis [axe 1] (puis [axe 2]) ; la lettre de sortie j est la cellule (chiffres[Dj..Dj+D-1]).
// Sens enc : Y = F(X) ; sens dec : X = F(Y). Etage apresF : Y[j] = TAB[A(C[j]) - k[j]] (forme 0) ou TAB[k[j] - A(C[j])]
// (forme 1), X = P. Etage avantF : Y = C, X = P' avec P'[i] = TAB[A(P[i]) - k[i]] (f0) ou TAB[k[i] - A(P[i])] (f1).
// k[i] = rang dans TAB de la lettre (i mod longueur) du mot ; i absolu.
// Role   : pour chaque cellule, (1) source de chaque coordonnee de X : (position de Y, axe) ; les lettres connues de X
//          donnent les egalites de coordonnees (48 en bifide, 72 en trifide) -> classes (union-find) ; (2) controle
//          d'entree : recherche exacte (retour arriere, ordre aleatoire) d'un carre ou les 26 lettres ont des cellules
//          distinctes ; (3) recuit simule sur les valeurs des classes (changer une classe, echanger deux classes, deplacer
//          une lettre libre vers une case vide), toutes les egalites restant vraies par construction ; dechiffrement
//          complet ; une sortie sur une case VIDE du carre = '?' ; note = moyenne log10 quadgrammes (work/W2-P4) sur les 64
//          fenetres de 4 lettres hors 21-33 et 63-73, une fenetre contenant '?' valant le plancher log10(0,01/total).
// Usage  : node work/W22-C/resout_f2.js <cellules.tsv> <textes.txt> <budget> <graine> <sortie.tsv>
//          cellules : texte, nom (MOT|STD/KA|f0/f1|apresF/avantF), structure (p|off|enc/dec), famille (bif5/bif6/bif7/trif)
//          [, statut, carre W20-B : si present, verifie contre mes egalites] ; budget = evaluations par cellule.
// Entrees: work/W6-F/jeux.json, work/W2-P4/quadgrams.txt. Sortie : TSV (texte, nom, structure, famille, egalites, classes,
//          carre_W20B_ok, coherent, note, vides, clair) et <sortie>_log.txt.
'use strict';
const fs = require('fs'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) {}
const m26 = x => ((x % 26) + 26) % 26, N = 97, STDA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const [FCELL, FTX, BS, GS, FOUT] = process.argv.slice(2); const BUDGET = parseInt(BS, 10), SEED0 = parseInt(GS, 10);
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')); const KNOWN = new Array(N).fill(null); J.pairs.forEach(q => { KNOWN[q.pos] = q.p; });
const QG = new Float64Array(26 ** 4); let FLOOR; { let tot = 0; const L = fs.readFileSync('work/W2-P4/quadgrams.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.trim().split(/\s+/));
  for (const [, c] of L) tot += +c; FLOOR = Math.log10(0.01 / tot); QG.fill(FLOOR); for (const [g, c] of L) { const a = [...g].map(ch => ch.charCodeAt(0) - 65); QG[((a[0] * 26 + a[1]) * 26 + a[2]) * 26 + a[3]] = Math.log10(+c / tot); } }
const WIN = []; for (let i = 0; i + 3 < N; i++) { let ok = true; for (let j = i; j < i + 4; j++) if (KNOWN[j]) ok = false; if (ok) WIN.push(i); }
const TX = {}; for (const l of fs.readFileSync(FTX, 'utf8').split(/\r?\n/)) { if (!l.trim()) continue; const f = l.split('\t'); TX[f[0]] = f[1].trim(); }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function blocksOf(p, off) { const b = []; let s = 0; if (off > 0) { b.push([0, Math.min(off, N)]); s = off; } while (s < N) { b.push([s, Math.min(p, N - s)]); s += p; } return b; }
const L2I = c => c.charCodeAt(0) - 65;

function traite(f, seed) {
  const [id, nom, struc, famille, , carre] = f; const C = TX[id]; if (!C) throw new Error('texte ' + id);
  const [word, tabn, fs_, stage] = nom.split('|'); const TAB = tabn === 'KA' ? KA : STDA, form = +fs_.slice(1), A = c => TAB.indexOf(c);
  let [ps, offs, dir] = struc.split('|'); let p = ps === 'entier' ? N : +ps, off = ps === 'entier' ? 0 : +offs;
  const D = famille === 'trif' ? 3 : 2, R = famille === 'trif' ? 3 : +famille.slice(3), NC = R ** D;
  const k = i => A(word[i % word.length]);
  // Y (lettres, indice standard) et X connu
  const Y = new Int32Array(N), XK = new Array(N).fill(-1);
  for (let j = 0; j < N; j++) Y[j] = stage === 'apresF' ? L2I(TAB[form === 0 ? m26(A(C[j]) - k(j)) : m26(k(j) - A(C[j]))]) : L2I(C[j]);
  for (let i = 0; i < N; i++) if (KNOWN[i]) XK[i] = stage === 'apresF' ? L2I(KNOWN[i]) : L2I(TAB[form === 0 ? m26(A(KNOWN[i]) - k(i)) : m26(k(i) - A(KNOWN[i]))]);
  // sources : coordonnee (x, axe) de X <- (position de Y, axe)
  const srcP = new Int32Array(N * D), srcA = new Int32Array(N * D);
  for (const [s, Lb] of blocksOf(p, off)) for (let kk = 0; kk < D * Lb; kk++) {
    if (dir === 'enc') { const i = kk % Lb, a = Math.floor(kk / Lb), j = Math.floor(kk / D), b = kk % D; srcP[(s + i) * D + a] = s + j; srcA[(s + i) * D + a] = b; }
    else { const i = kk % Lb, a = Math.floor(kk / Lb), j = Math.floor(kk / D), b = kk % D; srcP[(s + j) * D + b] = s + i; srcA[(s + j) * D + b] = a; } }
  // egalites -> classes sur les variables (lettre, axe)
  const NV = 26 * D, par = Int32Array.from({ length: NV }, (_, i) => i); const fd = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  let neg = 0; for (let x = 0; x < N; x++) if (XK[x] >= 0) for (let a = 0; a < D; a++) { neg++; const u = fd(XK[x] * D + a), v = fd(Y[srcP[x * D + a]] * D + srcA[x * D + a]); if (u !== v) par[u] = v; }
  const root2c = new Map(), cls = new Int32Array(NV); for (let v = 0; v < NV; v++) { const r = fd(v); if (!root2c.has(r)) root2c.set(r, root2c.size); cls[v] = root2c.get(r); }
  const ncl = root2c.size, membres = Array.from({ length: ncl }, () => []); for (let v = 0; v < NV; v++) membres[cls[v]].push(v);
  const lettresDe = membres.map(ms => [...new Set(ms.map(v => Math.floor(v / D)))]);
  const res = { neg, ncl, w20: '-', coherent: 0, note: -99, vides: -1, clair: '' };
  // controle du carre W20-B (s'il est donne) contre mes egalites
  if (carre && carre.includes('=')) { const pos = {}; for (const t of carre.split(' ')) { const m = t.match(/^([A-Z])=(\d+)$/); if (m) pos[L2I(m[1])] = [...m[2]].map(Number); }
    let ok = true; for (let x = 0; x < N; x++) if (XK[x] >= 0) for (let a = 0; a < D; a++) { const yl = Y[srcP[x * D + a]]; if (!pos[XK[x]] || !pos[yl] || pos[XK[x]][a] !== pos[yl][srcA[x * D + a]]) ok = false; }
    res.w20 = ok ? 'ok' : 'ECART'; }
  const rnd = rng(seed);
  // recherche exacte d'un carre (valeurs des classes, cellules distinctes)
  const val = new Int32Array(ncl).fill(-1), RP = []; for (let a = 0; a < D; a++) RP.push(R ** a);
  const ordre = Array.from({ length: ncl }, (_, c) => c).sort((x, y) => membres[y].length - membres[x].length);
  const occ = new Int32Array(NC).fill(-1), cellOf = new Int32Array(26).fill(-1);
  const cellLettre = l => { let c = 0; for (let a = 0; a < D; a++) { const v = val[cls[l * D + a]]; if (v < 0) return -1; c += v * RP[a]; } return c; };
  let noeuds = 0;
  function dfs(t) { if (t === ncl) return true; if (++noeuds > 5e6) return false; const c = ordre[t]; const vs = Array.from({ length: R }, (_, i) => i); for (let i = R - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [vs[i], vs[j]] = [vs[j], vs[i]]; }
    for (const v of vs) { val[c] = v; const poses = []; let ok = true;
      for (const l of lettresDe[c]) { const ce = cellLettre(l); if (ce < 0) continue; if (occ[ce] >= 0) { ok = false; break; } occ[ce] = l; poses.push(ce); }
      if (ok && dfs(t + 1)) return true; for (const ce of poses) occ[ce] = -1; }
    val[c] = -1; return false; }
  if (!dfs(0)) { res.coherent = noeuds > 5e6 ? -1 : 0; return res; }
  res.coherent = 1; for (let l = 0; l < 26; l++) cellOf[l] = cellLettre(l);
  // dechiffrement
  const STD_OF = Int32Array.from({ length: 26 }, (_, x) => x); const Pd = new Int32Array(N);
  const TABI = Int32Array.from(STDA, ch => A(ch)), TABL = Int32Array.from(TAB, ch => L2I(ch));
  function dechiffre(out) { for (let x = 0; x < N; x++) { let ce = 0; for (let a = 0; a < D; a++) { const yl = Y[srcP[x * D + a]]; ce += val[cls[yl * D + srcA[x * D + a]]] * RP[a]; } const xl = occ[ce];
      if (xl < 0) { out[x] = -1; continue; } out[x] = stage === 'apresF' ? xl : TABL[form === 0 ? m26(TABI[xl] + k(x)) : m26(k(x) - TABI[xl])]; } return out; }
  function note() { dechiffre(Pd); let s = 0; for (const i of WIN) { const a = Pd[i], b = Pd[i + 1], c = Pd[i + 2], d = Pd[i + 3]; s += (a < 0 || b < 0 || c < 0 || d < 0) ? FLOOR : QG[((a * 26 + b) * 26 + c) * 26 + d]; } return s / WIN.length; }
  // mouvements : nouvelles valeurs pour un ensemble de classes ; verification des collisions
  const touche = new Int32Array(26), nouv = new Int32Array(26); let epo = 0;
  function essaie(cs, vs) { // renvoie la liste des lettres deplacees [l, ancienne, nouvelle] ou null
    epo++; const old = cs.map(c => val[c]); cs.forEach((c, i) => { val[c] = vs[i]; }); const ls = []; for (const c of cs) for (const l of lettresDe[c]) if (touche[l] !== epo) { touche[l] = epo; ls.push(l); }
    const mv = []; const prises = new Set(); let ok = true;
    for (const l of ls) { const ce = cellLettre(l); if (prises.has(ce)) { ok = false; break; } prises.add(ce); if (occ[ce] >= 0 && touche[occ[ce]] !== epo) { ok = false; break; } mv.push([l, cellOf[l], ce]); }
    if (!ok) { cs.forEach((c, i) => { val[c] = old[i]; }); return null; }
    for (const [l, a] of mv) if (occ[a] === l) occ[a] = -1; for (const [l, , b] of mv) { occ[b] = l; cellOf[l] = b; } return { cs, old, mv }; }
  function annule(m) { for (const [l, , b] of m.mv) if (occ[b] === l) occ[b] = -1; for (const [l, a] of m.mv) { occ[a] = l; cellOf[l] = a; } m.cs.forEach((c, i) => { val[c] = m.old[i]; }); }
  const libres = []; for (let l = 0; l < 26; l++) { let ok = true; for (let a = 0; a < D; a++) if (membres[cls[l * D + a]].length !== 1) ok = false; if (ok) libres.push(l); }
  const STEPS = 20000, NDEP = Math.max(1, Math.floor(BUDGET / STEPS)); let best = -99, bestP = null;
  const base = Int32Array.from(val);
  for (let dep = 0; dep < NDEP; dep++) {
    // depart : nouveau carre exact aleatoire
    val.fill(-1); occ.fill(-1); noeuds = 0; if (!dfs(0)) { val.set(base); occ.fill(-1); for (let l = 0; l < 26; l++) { cellOf[l] = cellLettre(l); occ[cellOf[l]] = l; } } else for (let l = 0; l < 26; l++) cellOf[l] = cellLettre(l);
    let sc = note();
    for (let it = 0; it < STEPS; it++) { const temp = 0.6 * Math.pow(0.01 / 0.6, it / STEPS), u = rnd(); let m = null;
      if (u < 0.45) { const c = Math.floor(rnd() * ncl); m = essaie([c], [Math.floor(rnd() * R)]); }
      else if (u < 0.85) { const c1 = Math.floor(rnd() * ncl), c2 = Math.floor(rnd() * ncl); if (c1 !== c2 && val[c1] !== val[c2]) m = essaie([c1, c2], [val[c2], val[c1]]); }
      else if (libres.length) { const l = libres[Math.floor(rnd() * libres.length)], ce = Math.floor(rnd() * NC); if (occ[ce] < 0) { const cs = [], vs = []; for (let a = 0; a < D; a++) { cs.push(cls[l * D + a]); vs.push(Math.floor(ce / RP[a]) % R); } m = essaie(cs, vs); } }
      if (!m) continue; const ns = note();
      if (ns >= sc || rnd() < Math.exp((ns - sc) * WIN.length / temp / 10)) sc = ns; else annule(m);
      if (sc > best) { best = sc; bestP = dechiffre(new Int32Array(N)); for (let i = 0; i < N; i++) if (KNOWN[i] && STDA[bestP[i]] !== KNOWN[i]) throw new Error('lettre connue fausse ' + id + ' ' + nom + ' ' + i); } } }
  res.note = best; res.vides = bestP.filter(x => x < 0).length; res.clair = Array.from(bestP, x => x < 0 ? '?' : STDA[x]).join(''); return res;
}
const lignes = fs.readFileSync(FCELL, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')).filter(f => f[0] !== 'texte');
let out = 'texte\tnom\tstructure\tfamille\tegalites\tclasses\tcarre_W20B\tcoherent\tnote\tvides\tclair\n'; const t0 = Date.now();
lignes.forEach((f, li) => { const r = traite(f, (SEED0 * 1000003 + li * 7919) >>> 0); out += [f[0], f[1], f[2], f[3], r.neg, r.ncl, r.w20, r.coherent, r.note.toFixed(3), r.vides, r.clair].join('\t') + '\n'; fs.writeFileSync(FOUT, out); });
fs.appendFileSync(FOUT.replace(/\.tsv$/, '') + '_log.txt', 'resout_f2.js ' + process.argv.slice(2).join(' ') + ' : ' + lignes.length + ' cellules, ' + Math.round((Date.now() - t0) / 1000) + ' s, ' + new Date().toLocaleString('fr-FR') + '\n');
