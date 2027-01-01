// W9-E, marche 1 : deux cles periodiques superposees, cles LIBRES, toutes les paires de periodes (p1, p2 <= 52).
// Test exact de coherence aux lettres connues, par propagation (voir plan.md). SOLVEUR, separe du chiffreur.
// Usage : node work/W9-E/paires.js temoins   -> temoins_resultat.txt
//         node work/W9-E/paires.js k4        -> paires_k4.tsv, paires_resume.txt, paires_clairs.txt, paires_fait.txt
const fs = require('fs'), path = require('path');
const dir = __dirname, racine = path.resolve(dir, '..', '..');
const ALPH = { STD: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
const PMAX = 52;
const mod = x => ((x % 26) + 26) % 26;
const rang = (A, ch) => ALPH[A].indexOf(ch);
const jeux = JSON.parse(fs.readFileSync(path.join(racine, 'work', 'W6-F', 'jeux.json'), 'utf8'));
const CONNUS = jeux.pairs, JEUX = jeux.sets;

// variantes : meme tableau (2 flux), tableaux differents (2 ordres x 4 formes)
const VARIANTES = [];
for (const A of ['STD', 'KRY']) for (const e2 of [1, -1]) VARIANTES.push({ nom: A + '=' + A + (e2 > 0 ? ' difference' : ' somme'), A1: A, e1: 1, A2: A, e2, meme: true });
for (const [A1, A2] of [['STD', 'KRY'], ['KRY', 'STD']]) for (const e1 of [1, -1]) for (const e2 of [1, -1])
  VARIANTES.push({ nom: A1 + (e1 > 0 ? '+' : '-') + ' puis ' + A2 + (e2 > 0 ? '+' : '-'), A1, e1, A2, e2, meme: false });
for (const v of VARIANTES) { // T12[j] = rang dans A2 de la lettre de rang j dans A1 ; T21 = l'inverse
  v.T12 = new Int8Array(26); v.T21 = new Int8Array(26);
  for (let j = 0; j < 26; j++) { v.T12[j] = rang(v.A2, ALPH[v.A1][j]); v.T21[j] = rang(v.A1, ALPH[v.A2][j]); }
}
function couplesDuJeu(jeu) { return CONNUS.filter((c, k) => k !== jeu.remove); }
// graphe des contraintes d'une case (independant du texte et de la variante)
function preparer(couples, p1, p2, delta) {
  const n = couples.length, rA = new Int32Array(n), rB = new Int32Array(n), adj = new Map();
  for (let k = 0; k < n; k++) {
    const t = couples[k].pos + (couples[k].pos >= 63 ? delta : 0);
    rA[k] = t % p1; rB[k] = p1 + (t % p2);
    for (const nd of [rA[k], rB[k]]) { if (!adj.has(nd)) adj.set(nd, []); adj.get(nd).push(k); }
  }
  const vu = new Set(), comps = [];
  for (const nd of adj.keys()) {
    if (vu.has(nd)) continue;
    const file = [nd], noeuds = []; vu.add(nd);
    while (file.length) {
      const u = file.pop(); noeuds.push(u);
      for (const k of adj.get(u)) { const w = (u === rA[k]) ? rB[k] : rA[k]; if (!vu.has(w)) { vu.add(w); file.push(w); } }
    }
    comps.push({ racine: noeuds.find(x => x < p1), noeuds });
  }
  return { n, p1, p2, rA, rB, adj, comps, N: adj.size, val: new Int8Array(p1 + p2) };
}
function verifs(prep, v) { return v.meme ? prep.n - prep.N + prep.comps.length : prep.n - prep.N; }
// nombre de solutions (produit sur les composantes) ; garder = renvoyer aussi les affectations
function resoudre(prep, v, pr1, cr2, garder) {
  const { rA, rB, adj, comps, val } = prep;
  let total = 1; const sols = [];
  for (const c of comps) {
    let nb = 0; const solsC = [];
    for (let g = 0; g < 26; g++) {
      for (const u of c.noeuds) val[u] = -1;
      val[c.racine] = g;
      const file = [c.racine]; let ok = true;
      while (file.length && ok) {
        const u = file.pop(), liste = adj.get(u);
        for (let q = 0; q < liste.length; q++) {
          const k = liste[q];
          if (u === rA[k]) { // cle a connue -> cle b
            const b = mod(cr2[k] - v.e2 * v.T12[mod(v.e1 * pr1[k] + val[u])]), w = rB[k];
            if (val[w] < 0) { val[w] = b; file.push(w); } else if (val[w] !== b) { ok = false; break; }
          } else { // cle b connue -> cle a
            const a = mod(v.T21[mod(v.e2 * (cr2[k] - val[u]))] - v.e1 * pr1[k]), w = rA[k];
            if (val[w] < 0) { val[w] = a; file.push(w); } else if (val[w] !== a) { ok = false; break; }
          }
        }
      }
      if (ok) { nb++; if (garder) solsC.push(c.noeuds.map(u => [u, val[u]])); }
    }
    if (nb === 0) return garder ? { nsol: 0, sols: [] } : 0;
    total *= nb; sols.push(solsC);
  }
  return garder ? { nsol: total, sols } : total;
}
// clair fixe par une solution (une affectation par composante) ; '?' ailleurs
function clairFixe(texte, prep, v, choix, delta) {
  const val = new Map();
  for (const sc of choix) for (const [u, x] of sc) val.set(u, x);
  let out = '';
  for (let i = 0; i < texte.length; i++) {
    if (delta !== 0 && i > 33 && i < 63) { out += '?'; continue; } // place du saut inconnue
    const t = i + (i >= 63 ? delta : 0), na = t % prep.p1, nb = prep.p1 + (t % prep.p2);
    if (!val.has(na) || !val.has(nb)) { out += '?'; continue; }
    const xr1 = v.T21[mod(v.e2 * (rang(v.A2, texte[i]) - val.get(nb)))];
    out += ALPH[v.A1][mod(v.e1 * (xr1 - val.get(na)))];
  }
  return out;
}
function rangsClair(couples, v) { return Int8Array.from(couples.map(c => rang(v.A1, c.p))); }
function rangsChiffre(texte, couples, v) { return Int8Array.from(couples.map(c => rang(v.A2, texte[c.pos]))); }

const mode = process.argv[2];
if (mode === 'temoins') {
  const out = [];
  let bons = 0, total = 0;
  for (const ligne of fs.readFileSync(path.join(dir, 'temoins.txt'), 'utf8').split(/\r?\n/).filter(Boolean)) {
    const [nom, A1, e1, p1, A2, e2, p2, erreur, decalage, chiffre, clair] = ligne.split(';');
    const v = VARIANTES.find(x => x.A1 === A1 && x.A2 === A2 && x.e2 === +e2 && (x.meme || x.e1 === +e1));
    const faisables = [];
    let ecartClair = -1;
    for (const jeu of JEUX) {
      const couples = couplesDuJeu(jeu), prep = preparer(couples, +p1, +p2, jeu.delta);
      const r = resoudre(prep, v, rangsClair(couples, v), rangsChiffre(chiffre, couples, v), true);
      if (r.nsol > 0) {
        faisables.push(jeu.id);
        const attendu = (+erreur >= 0) ? +erreur + 1 : (+decalage ? 26 : 0);
        if (jeu.id === attendu) { // le clair fixe doit coller au vrai clair
          const cf = clairFixe(chiffre, prep, v, r.sols.map(s => s[0]), jeu.delta);
          ecartClair = 0; for (let i = 0; i < cf.length; i++) if (cf[i] !== '?' && cf[i] !== clair[i]) ecartClair++;
        }
      }
    }
    // specificite : combien de cases discriminantes (3 verifications ou plus) sont coherentes au jeu de base
    let autres = 0; const couples0 = couplesDuJeu(JEUX[0]);
    for (let q1 = 1; q1 <= PMAX; q1++) for (let q2 = 1; q2 <= PMAX; q2++) {
      if (v.meme && q1 > q2) continue;
      const prep = preparer(couples0, q1, q2, 0);
      if (verifs(prep, v) < 3) continue;
      if (resoudre(prep, v, rangsClair(couples0, v), rangsChiffre(chiffre, couples0, v), false) > 0) autres++;
    }
    const attendu = (+erreur >= 0) ? +erreur + 1 : (+decalage ? 26 : 0);
    const baseOk = (attendu === 0) ? faisables.includes(0) : !faisables.includes(0);
    const ok = faisables.includes(attendu) && baseOk && ecartClair === 0;
    total++; if (ok) bons++;
    out.push(nom + ' ' + v.nom + ' (' + p1 + ',' + p2 + ') : jeu attendu ' + attendu + ' ; jeux coherents [' + faisables.join(',') + '] ; ecarts du clair fixe ' + ecartClair +
      ' ; cases discriminantes coherentes au jeu de base ' + autres + ' ; ' + (ok ? 'RETROUVE' : 'MANQUE'));
  }
  out.push('Temoins retrouves : ' + bons + ' sur ' + total);
  fs.writeFileSync(path.join(dir, 'temoins_resultat.txt'), out.join('\n') + '\n');
  console.log(out.join('\n'));
} else if (mode === 'k4') {
  const textes = fs.readFileSync(path.join(racine, 'work', 'W6-F', 'melanges.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
  if (textes[0] !== jeux.K4) throw new Error('la ligne 1 de melanges.txt n est pas K4');
  const DECLAREES = ['7,19', '7,38', '7,20', '7,21', '14,19', '19,20', '19,21'];
  const fFait = path.join(dir, 'paires_fait.txt'); fs.writeFileSync(fFait, '');
  const lignesK4 = ['jeu\tvariante\tp1\tp2\tverifications\tsolutions_K4\tmelanges_coherents\tmelanges_testes'];
  const clairsK4 = [], declarees = [];
  // bilan[groupe][verifs plafonnees a 6] = { cases, k4, melanges, nmel }
  const bilan = { base: {}, autres: {} };
  let nonTestables = 0, casesTestees = 0;
  for (const jeu of JEUX) {
    const couples = couplesDuJeu(jeu), groupe = jeu.id === 0 ? 'base' : 'autres';
    const nTextes = jeu.id === 0 ? textes.length : 21;
    const crParAlph = {};
    for (const A of ['STD', 'KRY']) crParAlph[A] = textes.slice(0, nTextes).map(t => Int8Array.from(couples.map(c => rang(A, t[c.pos]))));
    for (let p1 = 1; p1 <= PMAX; p1++) for (let p2 = 1; p2 <= PMAX; p2++) {
      const prep = preparer(couples, p1, p2, jeu.delta);
      for (const v of VARIANTES) {
        if (v.meme && p1 > p2) continue;
        const nv = verifs(prep, v);
        if (nv < 1) { nonTestables++; continue; }
        casesTestees++;
        const pr1 = rangsClair(couples, v), cr = crParAlph[v.A2];
        const k4 = resoudre(prep, v, pr1, cr[0], false);
        let mel = 0;
        for (let t = 1; t < nTextes; t++) if (resoudre(prep, v, pr1, cr[t], false) > 0) mel++;
        const b = bilan[groupe][Math.min(nv, 6)] || (bilan[groupe][Math.min(nv, 6)] = { cases: 0, k4: 0, melanges: 0, nmel: nTextes - 1 });
        b.cases++; if (k4 > 0) b.k4++; b.melanges += mel;
        const cle = Math.min(p1, p2) + ',' + Math.max(p1, p2);
        if (jeu.id === 0 && DECLAREES.includes(cle)) declarees.push(v.nom + ' (' + p1 + ',' + p2 + ') : ' + nv + ' verifications ; K4 ' + (k4 > 0 ? 'COHERENT' : 'incoherent') + ' ; melanges coherents ' + mel + '/' + (nTextes - 1));
        if (k4 > 0) {
          lignesK4.push([jeu.id, v.nom, p1, p2, nv, k4, mel, nTextes - 1].join('\t'));
          if (nv >= 3) {
            const r = resoudre(prep, v, pr1, cr[0], true);
            const cf = clairFixe(textes[0], prep, v, r.sols.map(s => s[0]), jeu.delta);
            clairsK4.push('jeu ' + jeu.id + ' ; ' + v.nom + ' (' + p1 + ',' + p2 + ') ; ' + nv + ' verifications ; melanges ' + mel + '/' + (nTextes - 1) + ' ; solutions ' + k4 + '\n  ' + cf);
          }
        }
      }
    }
    fs.appendFileSync(fFait, 'jeu ' + jeu.id + '\n');
  }
  fs.writeFileSync(path.join(dir, 'paires_k4.tsv'), lignesK4.join('\n') + '\n');
  fs.writeFileSync(path.join(dir, 'paires_clairs.txt'), (clairsK4.length ? clairsK4.join('\n') : '(aucune case a 3 verifications ou plus coherente pour K4)') + '\n');
  const res = ['W9-E marche 1 : deux cles periodiques libres, periodes 1 a ' + PMAX + ' (' + new Date().toISOString() + ' UTC)',
    'Cases testees (au moins 1 verification) : ' + casesTestees + ' ; cases non testables ecartees : ' + nonTestables, ''];
  for (const g of ['base', 'autres']) {
    res.push(g === 'base' ? 'Jeu de base, K4 contre 200 melanges' : '26 autres jeux (une lettre retiree, bloc 2 decale), K4 contre 20 melanges');
    res.push('verifications\tcases\tK4 coherent\tmelanges : moyenne de cases coherentes par melange');
    for (const nv of Object.keys(bilan[g]).map(Number).sort((x, y) => x - y)) {
      const b = bilan[g][nv];
      res.push((nv === 6 ? '6 et plus' : nv) + '\t' + b.cases + '\t' + b.k4 + '\t' + (b.melanges / b.nmel).toFixed(2));
    }
    res.push('');
  }
  res.push('Paires declarees avant calcul (jeu de base) :'); for (const d of declarees) res.push('  ' + d);
  fs.writeFileSync(path.join(dir, 'paires_resume.txt'), res.join('\n') + '\n');
  console.log(res.join('\n'));
} else { console.log('usage : node paires.js temoins | k4'); }
