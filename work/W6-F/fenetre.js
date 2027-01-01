// W6-F F4 : cles de chiffres non periodiques (W1-B H1) rejouees sur les jeux 0-24 (retraits). Programme NEUF (le code de W1-B n'existe plus).
// Modele : C = AC[(AP^-1(P) + k) mod 26], k dans une fenetre de w valeurs consecutives {0..w-1} (chiffres decimaux : w = 10 ; Gromark ACA base 10 en est
// un cas particulier, quel que soit l'amorce). Un des deux alphabets est connu parmi {std, std inverse, KRYPTOS, KRYPTOS inverse}, l'autre est une
// permutation quelconque. Beaufort / Variante s'y ramenent (inversion de l'alphabet inconnu et constante absorbee).
// Test exact : w minimal pour lequel il existe une permutation inconnue compatible avec les couples connus (appariement biparti).
//   cote clair connu : a_i = AP^-1(P_i) connu ; pour chaque lettre chiffree c il faut x_c (distincts) avec (x_c - a_i) mod 26 dans [0,w-1] pour ses couples.
//   cote chiffre connu : x_i = AC^-1(C_i) connu ; pour chaque lettre claire p il faut y_p (distincts) avec (x_i - y_p) mod 26 dans [0,w-1].
// Pas de jeux 25/26 : le test ne depend d'aucune position (dit dans la fiche).
// Lit : jeux.json, melanges.txt, temoins.json.  Ecrit : f4_out.txt, f4_data.json.   Lancer : node fenetre.js [nmelanges=200]
'use strict';
const fs = require('fs'), path = require('path');
const J = JSON.parse(fs.readFileSync(path.join(__dirname, 'jeux.json'), 'utf8'));
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const rev = s => s.split('').reverse().join('');
const KNOWN = [['std', STD], ['std-inv', rev(STD)], ['KRY', KRY], ['KRY-inv', rev(KRY)]];
function match(allowed) { // allowed : tableau (par groupe) de tableaux de valeurs permises ; appariement maximum de groupes -> valeurs distinctes
  const owner = new Array(26).fill(-1);
  function tr(g, seen) { for (const x of allowed[g]) { if (seen[x]) continue; seen[x] = true; if (owner[x] < 0 || tr(owner[x], seen)) { owner[x] = g; return true; } } return false; }
  for (let g = 0; g < allowed.length; g++) if (!tr(g, new Array(26).fill(false))) return false;
  return true;
}
function feasible(prs, A, side, w) { // prs : [{P, C}]
  const groups = new Map();
  for (const pr of prs) { const key = side === 'clair' ? pr.C : pr.P; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(pr); }
  const allowed = [];
  for (const [, g] of groups) {
    const ok = [];
    for (let x = 0; x < 26; x++) {
      let good = true;
      for (const pr of g) {
        const d = side === 'clair' ? ((x - A.indexOf(pr.P)) % 26 + 26) % 26 : ((A.indexOf(pr.C) - x) % 26 + 26) % 26;
        if (d >= w) { good = false; break; }
      }
      if (good) ok.push(x);
    }
    if (!ok.length) return false;
    allowed.push(ok);
  }
  return match(allowed);
}
function minw(prs, A, side) { for (let w = 1; w <= 26; w++) if (feasible(prs, A, side, w)) return w; return 27; }
function jeuPairs(ct, set) { const o = []; J.pairs.forEach((pr, k) => { if (k !== set.remove) o.push({ P: pr.p, C: ct[pr.pos] }); }); return o; }
// renvoie {w: minimum global, cfg: [min par configuration]}
function analyse(ct, set) {
  const prs = jeuPairs(ct, set), cfg = [];
  for (const [, A] of KNOWN) for (const side of ['clair', 'chiffre']) cfg.push(minw(prs, A, side));
  return { w: Math.min.apply(null, cfg), cfg };
}
const CFGN = []; for (const [n] of KNOWN) for (const s of ['clair', 'chiffre']) CFGN.push(n + '/' + s);
const out = []; const log = s => { out.push(s); console.log(s); };
// ---- temoins : 24 chiffres plantes a cle decimale (0..9) avec UNE lettre chiffree faussee (couple k = 0..23), 1 avec lettre omise
// (test independant de la position : les 24 couples restent justes, la base doit reussir). Le retrait de la bonne lettre doit toujours redonner w <= 10.
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'temoins.json'), 'utf8')).filter(t => t.famille === 'F4');
let okRet = 0, nFaux = 0, nVisible = 0, okBase = 0, nOm = 0;
for (const t of T) {
  const pl = t.params, A = pl.ap === 'STD' ? STD : KRY;
  const w0 = minw(jeuPairs(t.ct, J.sets[0]), A, pl.side);
  if (t.erreur === 'faux') {
    nFaux++; const wB = minw(jeuPairs(t.ct, J.sets[t.vrai.jeu]), A, pl.side);
    if (wB <= pl.base) okRet++;
    if (w0 > pl.base) nVisible++;
    log('TEMOIN ' + t.id + ' (faux, couple ' + t.k + ', alphabet ' + pl.ap + ' cote ' + pl.side + ') : base ' + w0 + (w0 > pl.base ? ' (> 10 : la base tue le systeme)' : ' (<= 10 : erreur invisible)') + ', bon jeu ' + wB + (wB <= pl.base ? ' RETROUVE' : ' MANQUE'));
  } else { nOm++; if (w0 <= pl.base) okBase++; log('TEMOIN ' + t.id + ' (omise ; test independant de la position) : base ' + w0 + (w0 <= pl.base ? ' RETROUVE' : ' MANQUE')); }
}
log('TEMOINS F4 : bon jeu retrouve ' + okRet + '/' + nFaux + ' (faux) ; erreurs visibles (base > 10) : ' + nVisible + '/' + nFaux + ' ; omise : ' + okBase + '/' + nOm);
if (okRet < nFaux || okBase < nOm || nVisible < 2) { log('ECHEC : arret'); fs.writeFileSync(path.join(__dirname, 'f4_out.txt'), out.join('\n') + '\n'); process.exit(1); }
// ---- K4 et melanges
const nm = +(process.argv[2] || 200);
const L = fs.readFileSync(path.join(__dirname, 'melanges.txt'), 'utf8').split('\n').filter(x => x).slice(0, 1 + nm);
const sets = J.sets.slice(0, 25);
const data = L.map(ct => sets.map(s => analyse(ct, s)));
const b = data[0][0];
log('K4 base : fenetre minimale par configuration (' + CFGN.join(', ') + ') = ' + b.cfg.join(', ') + ' ; minimum ' + b.w + '  [brief : 12 ; 14 pour KRYPTOS cote clair]');
log('K4 par jeu : ' + data[0].map((a, j) => j + ':' + a.w).join(' '));
const wmin = d => Math.min.apply(null, d.map(a => a.w));
function rank(f, nom) { const k = f(data[0]), sm = data.slice(1).map(f); return nom + ' K4=' + k + ' ; melanges moy ' + (sm.reduce((a, x) => a + x, 0) / sm.length).toFixed(2) + ', min ' + Math.min.apply(null, sm) + ', max ' + Math.max.apply(null, sm) + ' ; melanges <= K4 : ' + sm.filter(x => x <= k).length + '/' + nm; }
log(rank(d => d[0].w, '[base] fenetre minimale'));
log(rank(d => wmin(d), '[min sur les 25 jeux (base + retraits)] fenetre minimale'));
log(rank(d => d.filter(a => a.w <= 10).length, '[nombre de jeux avec fenetre <= 10 (chiffres decimaux)]'));
log(rank(d => d.filter(a => a.w <= 11).length, '[nombre de jeux avec fenetre <= 11]'));
log('K4, jeux ou une cle decimale (w <= 10) est encore coherente : ' + (data[0].map((a, j) => a.w <= 10 ? j : null).filter(x => x !== null).join(', ') || 'AUCUN'));
fs.writeFileSync(path.join(__dirname, 'f4_out.txt'), out.join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'f4_data.json'), JSON.stringify(data.map(d => d.map(a => a.w))));
