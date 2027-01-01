// W9-W famille W4 : CLE INTERROMPUE PAR UNE LETTRE. Mot-cle de longueur L (1..16), indice de cle repart a 0 juste APRES ('after') ou SUR ('on')
// chaque occurrence de la lettre X dans le CHIFFRE (cote C, indice determine partout) ou dans le CLAIR (cote P, indice au debut de chaque bloc
// connu = inconnue s1, s2 dans [0,L)). Flux : rang std/KRYPTOS de chaque cote x forme Vig (c-p), Beau (c+p), Var (p-c) = 12 flux.
// Test exact : meme indice => meme lettre de cle. Les delta +-1 ne changent rien ici : seuls 25 jeux (base + 24 retraits).
// Retrait d'une lettre : une classe d'indice redevient coherente si on retire la lettre minoritaire.
// Systemes DISTINCTS = (partition des 24 lettres par indice, flux, cote) ; X, variante, s1, s2 donnant la meme partition comptent une fois.
// FP analytique (texte K4 seulement) : pour un hasard uniforme, P(coherent) = 26^-(24 - nb de classes) (base) ; erreur : somme sur la lettre retiree.
// Lancer : node w4.js <k4 | fichier_temoins> <sortie.tsv> [nbtextes]
'use strict';
const L = require('./lib.js'); const fs = require('fs');
const [,, arg, outf, nmax] = process.argv; let texts = L.getTexts(arg); if (nmax) texts = texts.slice(0, +nmax);
const ALPH = ['std', 'KA'], FORMS = ['Vig', 'Beau', 'Var'];
const POS = L.PAIRS.map(p => p.pos), PL = L.PAIRS.map(p => p.p);
const blockOf = POS.map(p => p >= 63 ? 1 : 0);
const ALL = L.ALL24;
const kA = new Int32Array(16), kB = new Int32Array(16), cA = new Int32Array(16), cB = new Int32Array(16), jA = new Int32Array(16), jB = new Int32Array(16), bad = new Uint8Array(16);
function classMask(idx, kv, Lw) {
  for (let v = 0; v < Lw; v++) { cA[v] = 0; cB[v] = 0; bad[v] = 0; }
  for (let j = 0; j < 24; j++) { const v = idx[j], k = kv[j];
    if (cA[v] === 0) { kA[v] = k; cA[v] = 1; jA[v] = j; }
    else if (kA[v] === k) cA[v]++;
    else if (cB[v] === 0) { kB[v] = k; cB[v] = 1; jB[v] = j; }
    else if (kB[v] === k) cB[v]++;
    else bad[v] = 1; }
  let cand = ALL;
  for (let v = 0; v < Lw; v++) {
    if (bad[v]) return 0;
    if (cB[v] === 0) continue;
    if (cA[v] > 1 && cB[v] > 1) return 0;
    let m = 0; if (cA[v] === 1) m |= 1 << jA[v]; if (cB[v] === 1) m |= 1 << jB[v];
    cand &= m; if (cand === 0) return 0;
  }
  return cand;
}
const P26 = [1]; for (let i = 1; i <= 30; i++) P26.push(P26[i - 1] / 26);
function nclasses(idx, skip) { const seen = new Uint8Array(16); let n = 0; for (let j = 0; j < 24; j++) if (j !== skip && !seen[idx[j]]) { seen[idx[j]] = 1; n++; } return n; }
const outRows = []; let tested = 0; const fpRows = {};
for (const T of texts) {
  const kvs = [];
  for (const ap of ALPH) for (const ac of ALPH) for (const f of FORMS) {
    const kv = new Int32Array(24);
    for (let j = 0; j < 24; j++) { const p = L.AIDX[ap][PL[j]], c = L.AIDX[ac][T.c[POS[j]]]; kv[j] = f === 'Vig' ? L.md(c - p) : f === 'Beau' ? L.md(c + p) : L.md(p - c); }
    kvs.push({ name: ap + '/' + ac + '/' + f, kv });
  }
  const bucket = {}; // cle "C|L" -> {base:Set, any:Set, fp0, fp1, tot:Set, rem:[Set x24]}
  const get = (side, Lw) => { const k = side + '|' + Lw; return bucket[k] || (bucket[k] = { base: new Set(), any: new Set(), all: new Set(), rem: Array.from({ length: 24 }, () => new Set()), fp0: 0, fp1: 0 }); };
  const doSys = (side, Lw, idx, desc) => {
    const B = get(side, Lw); let ncl = -1; const sigIdx = Array.from(idx).join(',');
    for (const s of kvs) {
      tested++;
      const sig = sigIdx + '|' + s.name;
      const isNew = !B.all.has(sig);
      if (isNew) { B.all.add(sig);
        if (T.name === 'K4') { if (ncl < 0) ncl = nclasses(idx, -1); B.fp0 += P26[24 - ncl]; for (let j = 0; j < 24; j++) B.fp1 += P26[23 - nclasses(idx, j)]; } }
      const cand = classMask(idx, s.kv, Lw);
      if (cand) { B.any.add(sig); if (cand === ALL) B.base.add(sig); for (let j = 0; j < 24; j++) if ((cand >> j) & 1) B.rem[j].add(sig); if (T.name === 'K4' || /^t/.test(T.name)) (B.ex = B.ex || []).push(desc + '|' + s.name + (cand === ALL ? '' : '|cand=' + cand.toString(16))); }
    }
  };
  // ---- cote C
  for (let X = 0; X < 26; X++) for (const variant of ['after', 'on']) {
    const run = new Int32Array(97); let cur = 0;
    for (let i = 0; i < 97; i++) { cur = (i === 0) ? 0 : (variant === 'after' ? (T.c[i - 1] === X ? 0 : cur + 1) : (T.c[i] === X ? 0 : cur + 1)); run[i] = cur; }
    for (let Lw = 1; Lw <= 16; Lw++) { const idx = new Int32Array(24); for (let j = 0; j < 24; j++) idx[j] = run[POS[j]] % Lw; doSys('C', Lw, idx, 'X=' + String.fromCharCode(65 + X) + '|' + variant + '|L=' + Lw); }
  }
  // ---- cote P
  for (let X = 0; X < 26; X++) for (const variant of ['after', 'on']) for (let Lw = 1; Lw <= 16; Lw++) for (let s1 = 0; s1 < Lw; s1++) for (let s2 = 0; s2 < Lw; s2++) {
    const idx = new Int32Array(24); let cur = 0, prevb = -1;
    for (let j = 0; j < 24; j++) { const b = blockOf[j];
      if (b !== prevb) { cur = (b === 0 ? s1 : s2); prevb = b; if (variant === 'on' && PL[j] === X) cur = 0; }
      else if (variant === 'after') cur = (PL[j - 1] === X) ? 0 : (cur + 1) % Lw;
      else cur = (PL[j] === X) ? 0 : (cur + 1) % Lw;
      idx[j] = cur; }
    doSys('P', Lw, idx, 'X=' + String.fromCharCode(65 + X) + '|' + variant + '|L=' + Lw + '|s=' + s1 + ',' + s2);
  }
  for (const key of Object.keys(bucket).sort()) {
    const B = bucket[key]; const [side, Lw] = key.split('|');
    const anyRem = new Set(); for (let j = 0; j < 24; j++) for (const x of B.rem[j]) anyRem.add(x);
    outRows.push([T.name, side, Lw, B.all.size, B.base.size, anyRem.size, B.fp0.toExponential(3), B.fp1.toExponential(3), B.rem.map(s => s.size).join(',')].join('\t'));
    if (B.ex && (T.name === 'K4' || /^t/.test(T.name)) && B.ex.length < 300) for (const e of B.ex) outRows.push('  #' + T.name + ' ' + side + ' ' + e);
  }
}
fs.writeFileSync(outf, 'texte\tcote\tL\tsystemes_distincts\tcoherents_base\tcoherents_au_moins_un_retrait\tFP0(K4 seul)\tFP1(K4 seul)\tcoherents_par_retrait(24)\n' + outRows.join('\n') + '\n');
console.log('systemes testes (somme sur textes)', tested);
