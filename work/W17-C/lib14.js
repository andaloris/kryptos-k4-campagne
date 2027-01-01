'use strict';
// lib14.js (copie W17-C de W14-M ; loadTexts lit textes_nul.txt)  : noyau exact "masque libre + cle periodique" sur un flux X connu.
// Ce que ca fait : donne des aretes (noeud masque m, rang de cle r, poids w) avec la relation  mu_m - kappa_r = w (mod 26),
//   fait un union-find a potentiel, compte les cycles verifies (checks), puis teste l'injectivite du masque
//   (valeurs distinctes dans chaque composante + retour arriere exact sur les decalages de composantes).
//   Fournit aussi les jeux de cribs (27 jeux de W6-F), les alphabets std/KRYPTOS, le chargement des textes.
// Utilise comme bibliotheque : require('./lib14.js'). Aucun lancement direct.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
function idxOf(alph) { const a = new Int32Array(26); for (let i = 0; i < 26; i++) a[alph.charCodeAt(i) - 65] = i; return a; }
const AIDX = [idxOf(STD), idxOf(KA)]; // lettre (0-25) -> indice dans le tableau
const codes = (s) => Int32Array.from(s, (ch) => ch.charCodeAt(0) - 65);

// ---------- donnees
const jeux = JSON.parse(fs.readFileSync(path.join(ROOT, 'work/W6-F/jeux.json'), 'utf8'));
const K4 = jeux.K4;
const CRIB_POS = jeux.pairs.map((o) => o.pos), CRIB_LET = jeux.pairs.map((o) => o.p.charCodeAt(0) - 65);
// jeu s : positions, codes claire, delta de rang pour le bloc 2 (pos >= 63)
const SETS = jeux.sets.map((st) => {
  const pos = [], pc = [], dl = [];
  for (let a = 0; a < 24; a++) {
    if (a === st.remove) continue;
    pos.push(CRIB_POS[a]); pc.push(CRIB_LET[a]); dl.push(CRIB_POS[a] >= 63 ? st.delta : 0);
  }
  return { id: st.id, desc: st.desc, n: pos.length, pos: Int32Array.from(pos), pc: Int32Array.from(pc), dl: Int32Array.from(dl) };
});
function loadTexts() { // K4 puis 20 melanges : work/W13-K/textes_nul.txt (id<TAB>texte) [W17-C : seul changement vs W14-M]
  const ls = fs.readFileSync(path.join(ROOT, 'work/W13-K/textes_nul.txt'), 'utf8').split(/\r?\n/).filter((x) => x).map((l) => l.split('\t')[1]);
  if (ls[0] !== K4) throw new Error('textes_nul.txt ligne 1 != K4');
  return ls.slice(0, 21);
}
function loadWindows() { // fenetres distinctes de 97 lettres, ordre d'apparition
  const seen = new Set(), out = [];
  for (const l of fs.readFileSync(path.join(ROOT, 'work/W6-R/textes.txt'), 'utf8').split(/\r?\n/)) {
    const f = l.split('\t'); if (f.length < 2) continue; const s = f[1];
    for (let i = 0; i + 97 <= s.length; i++) { const w = s.slice(i, i + 97); if (!seen.has(w)) { seen.add(w); out.push(w); } }
  }
  return out;
}

// ---------- noyau
const par = new Int32Array(64), off = new Int32Array(64), stamp = new Int32Array(64);
let epoch = 0;
const tl = new Int32Array(64); let nt = 0;
const cid = new Int32Array(64), bits = new Int32Array(32), cnt = new Int32Array(32), mem = new Int32Array(64);
const MASK26 = (1 << 26) - 1;
function touch(x) { if (stamp[x] !== epoch) { stamp[x] = epoch; par[x] = x; off[x] = 0; tl[nt++] = x; } }
function find(x) { // renvoie la racine ; off[x] = val[x]-val[racine]
  let r = x, acc = 0;
  while (par[r] !== r) { acc += off[r]; r = par[r]; }
  let y = x, a = acc % 26;
  while (y !== r) { const nx = par[y], oy = off[y]; par[y] = r; off[y] = a; a = ((a - oy) % 26 + 26) % 26; y = nx; }
  return r;
}
const ord = new Int32Array(32), sel = new Int32Array(32);
let NC = 0;
function place(k, used) {
  if (k === NC) return true;
  const b = bits[ord[k]];
  const t1 = k === 0 ? 1 : 26;
  for (let t = 0; t < t1; t++) {
    const rot = t === 0 ? b : (((b << t) | (b >>> (26 - t))) & MASK26);
    if ((rot & used) === 0) { sel[k] = t; if (place(k + 1, used | rot)) return true; }
  }
  return false;
}
// aretes : tableaux M (noeud masque 0-25), R (rang 0..p-1), W ; n aretes. Renvoie checks (>=0) ou -1.
// Si detail != null : remplit detail.mask[26] (valeur ou -1), detail.key[p] (kappa ou -1) pour une affectation valide.
function evalEdges(n, M, R, W, detail) {
  epoch++; nt = 0; let checks = 0;
  for (let e = 0; e < n; e++) {
    const m = M[e], r = 26 + R[e], w = W[e];
    touch(m); touch(r);
    const fm = find(m), fr = find(r);
    const om = fm === m ? 0 : off[m], or_ = fr === r ? 0 : off[r];
    if (fm === fr) { if ((((om - or_ - w) % 26) + 26) % 26 !== 0) return -1; checks++; }
    else { par[fm] = fr; off[fm] = (((w + or_ - om) % 26) + 26) % 26; }
  }
  // injectivite
  NC = 0; for (let i = 0; i < nt; i++) { const x = tl[i]; if (x < 26) { const rt = find(x); cid[rt] = -1; } }
  for (let i = 0; i < nt; i++) {
    const x = tl[i]; if (x >= 26) continue;
    const rt = find(x), o = rt === x ? 0 : off[x];
    if (cid[rt] < 0) { cid[rt] = NC; bits[NC] = 0; cnt[NC] = 0; NC++; }
    const c = cid[rt], bt = 1 << o;
    if (bits[c] & bt) return -1;
    bits[c] |= bt; cnt[c]++;
  }
  if (NC > 1) {
    for (let i = 0; i < NC; i++) ord[i] = i;
    for (let i = 1; i < NC; i++) { const v = ord[i]; let j = i - 1; while (j >= 0 && cnt[ord[j]] < cnt[v]) { ord[j + 1] = ord[j]; j--; } ord[j + 1] = v; }
    if (!place(0, 0)) return -1;
  } else { ord[0] = 0; sel[0] = 0; }
  if (detail) {
    const shift = new Int32Array(NC); for (let k = 0; k < NC; k++) shift[ord[k]] = sel[k];
    detail.mask = new Array(26).fill(-1); detail.key = new Array(26).fill(-1);
    for (let i = 0; i < nt; i++) {
      const x = tl[i], rt = find(x), o = rt === x ? 0 : off[x];
      const c = cid[rt]; // cid de racine peut manquer pour composante sans noeud masque (impossible : chaque arete a un noeud masque)
      const v = (o + shift[c]) % 26;
      if (x < 26) detail.mask[x] = v; else detail.key[x - 26] = v;
    }
  }
  return checks;
}

// ---------- utilitaires de cellules
const md = (x) => ((x % 26) + 26) % 26;
// rangs precalcules pour le jeu de base et p 1..12 : RK[s][p] = Int32Array
function rankArrays(set, p) { const r = new Int32Array(set.n); for (let e = 0; e < set.n; e++) r[e] = (set.pos[e] + set.dl[e]) % p; return r; }
function idxText(s, A) { const t = new Int32Array(s.length); for (let i = 0; i < s.length; i++) t[i] = AIDX[A][s.charCodeAt(i) - 65]; return t; }
function logTool() { return 0; }

module.exports = { STD, KA, AIDX, codes, K4, CRIB_POS, CRIB_LET, SETS, loadTexts, loadWindows, evalEdges, rankArrays, idxText, md, ROOT };
