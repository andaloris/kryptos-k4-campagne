// W8-A / A4 {AP, AC} : autocle par le clair (retard L1, tableau P) + autocle par le chiffre (retard L2, tableau A), 1-96 chacun.
// Ordre AP>AC (P -> AP -> y -> AC -> C) : y = AC^-1(C) connu partout (j >= L2) ; le clair se propage le long des classes mod L1
//   (P_j = SX(y_j, P_{j-L1})) entre connus ; chaque connu atteint par propagation apres le premier est une verification exacte.
// Ordre AC>AP (P -> AC -> y -> AP -> C) : y_j = AP^-1(C_j, y_{j-L1}) ; amorces inconnues (une par classe mod L1, scindee au
//   connu retire) ; chaque connu P_a (a >= L2) relie deux classes par une bijection ; coherence = existence d'une valeur de
//   depart par composante (enumeration des 26 valeurs). Verifications independantes = somme sur composantes de (rang - 1)+.
// Jeux : 0-24 (base + un connu retire : equations en a et a+L2 annulees ; en AC>AP la classe de a est scindee en a).
// Seuls les retards (L1, L2) avec au moins 3 verifications independantes sont balayes (lfp >= 4 ; sinon NON TESTABLE).
// Usage : node a4.js <ct de> <ct a> <prefixe> [fichier temoin].  Sorties : <prefixe>_hits.tsv, _cnt.tsv, _essais.txt, _avance.txt.
// Date : 14/12/2026.
'use strict';
const L8 = require('./lib8.js');
const { E, C, AIDX, ALET, FWD, SK, SX, NK, KPOS, KPIDX, isKnownPos, lfpEq, Cnt, ctIdx, AL, FORMS } = L8;
const S = L8.setup(process.argv.slice(2));
let trials = 0;
// ---------- AP>AC : plans (segments de propagation)
function planAP(L1, L2, a) {
  const pa = a >= 0 ? KPOS[a] : -999;
  const vis = new Uint8Array(NK), segs = []; let checks = 0;
  for (let r = 0; r < NK; r++) {
    if (r === a || vis[r]) continue; vis[r] = 1;
    const st = []; let j = KPOS[r] + L1;
    while (j < 97 && j >= L2 && j !== pa && j !== pa + L2) { let rk = isKnownPos[j]; if (rk === a) rk = -1; st.push(j, rk); if (rk >= 0) { vis[rk] = 1; checks++; } j += L1; }
    if (st.length) segs.push({ r, st });
  }
  return { segs, checks };
}
// ---------- AC>AP : graphe
function planAC(L1, L2, a) {
  const pa = a >= 0 ? KPOS[a] : -999;
  const root = (j) => (a >= 0 && j >= pa && j % L1 === pa % L1) ? pa : j % L1;
  const edges = [];
  for (let r = 0; r < NK; r++) { if (r === a) continue; const p = KPOS[r]; if (p < L2) continue; edges.push({ r, p, n1: root(p), n2: root(p - L2) }); }
  // rang par composante (union-find sur racines)
  const par = new Int32Array(97).map((_, i) => i); const f = (x) => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  const nodes = new Set(); for (const e of edges) { nodes.add(e.n1); nodes.add(e.n2); }
  for (const e of edges) { const x = f(e.n1), y = f(e.n2); if (x !== y) par[x] = y; }
  const comps = new Map(); for (const n of nodes) { const c = f(n); if (!comps.has(c)) comps.set(c, { N: 0, E: 0 }); comps.get(c).N++; }
  for (const e of edges) comps.get(f(e.n1)).E++;
  let checks = 0; for (const c of comps.values()) checks += Math.max(0, c.E - c.N);
  return { edges, checks, root };
}
function evalAC(plan, a, Y, L1, L2, fA, aA, aP, PA, cvPA, cvAP) {
  const edges = plan.edges, ne = edges.length;
  // relations
  const rel = [], inv = [];
  for (let i = 0; i < ne; i++) {
    const e = edges[i], r = new Uint8Array(26), iv = new Uint8Array(26);
    const row2 = (e.p - L2) * 26;
    const invY = new Uint8Array(26); // y (alphabet P) -> u2 pour la position p-L2 dans son noeud
    for (let u = 0; u < 26; u++) invY[Y[row2 + u]] = u;
    for (let u = 0; u < 26; u++) { const y1A = cvPA[Y[e.p * 26 + u]]; const key = SK[fA][PA[e.r] * 26 + y1A]; const u2 = invY[cvAP[key]]; r[u] = u2; iv[u2] = u; }
    rel.push(r); inv.push(iv);
  }
  // composantes : adjacence
  const adj = new Map(); for (let i = 0; i < ne; i++) { const e = edges[i]; if (!adj.has(e.n1)) adj.set(e.n1, []); if (!adj.has(e.n2)) adj.set(e.n2, []); adj.get(e.n1).push(i); adj.get(e.n2).push(i); }
  const seen = new Set(); const val = new Int32Array(97);
  for (const n0 of adj.keys()) {
    if (seen.has(n0)) continue;
    // arbre couvrant (BFS)
    const tree = [], used = new Uint8Array(ne), nodesC = [n0]; seen.add(n0);
    for (let q = 0; q < nodesC.length; q++) { const n = nodesC[q]; for (const i of adj.get(n)) { if (used[i]) continue; const e = edges[i]; const other = e.n1 === n ? e.n2 : e.n1;
      if (!seen.has(other)) { seen.add(other); nodesC.push(other); used[i] = 1; tree.push([i, n, other]); } } }
    const non = []; for (const n of nodesC) for (const i of adj.get(n)) if (!used[i] && !non.includes(i)) non.push(i);
    if (non.length === 0) continue; // arbre : aucune contrainte
    let any = false;
    for (let u0 = 0; u0 < 26 && !any; u0++) {
      val[n0] = u0; let ok = true;
      for (const [i, from, to] of tree) { const e = edges[i]; val[to] = e.n1 === from ? rel[i][val[from]] : inv[i][val[from]]; }
      for (const i of non) { const e = edges[i]; if (rel[i][val[e.n1]] !== val[e.n2]) { ok = false; break; } }
      if (ok) any = true;
    }
    if (!any) return false;
  }
  return true;
}
for (const ct of S.cts) {
  const t0 = Date.now(), cI = ctIdx(ct.c);
  const cn = [new Cnt('A4 AP>AC'), new Cnt('A4 AC>AP')];
  // y de l'autocle chiffre pour AP>AC : YA[aA][fA][L2] (indices dans aA)
  const YA = [0, 1].map(aA => [0, 1, 2].map(fA => { const t = []; for (let L2 = 0; L2 <= 96; L2++) { const y = new Uint8Array(97); if (L2 >= 1) for (let j = L2; j < 97; j++) y[j] = SX[fA][cI[aA][j] * 26 + cI[aA][j - L2]]; t.push(y); } return t; }));
  const rec = (cnt, par, cls, checks, tag) => {
    const lfp = lfpEq(checks); cnt.add(cls, lfp);
    if (lfp >= 4 || S.WIT) S.hits.write([ct.name, cnt.name, par, ['base', 'retrait', 'delta'][cls], tag, 'verifs=' + checks, lfp.toFixed(1)].join('\t') + '\n');
  };
  for (let L1 = 1; L1 <= 96; L1++) for (let L2 = 1; L2 <= 96; L2++) {
    // ---- AP>AC
    {
      const plans = []; let mx = 0; for (let a = -1; a < NK; a++) { const p = planAP(L1, L2, a); plans.push(p); if (p.checks > mx) mx = p.checks; }
      if (mx >= 3) for (let aP = 0; aP < 2; aP++) for (let fP = 0; fP < 3; fP++) for (let aA = 0; aA < 2; aA++) for (let fA = 0; fA < 3; fA++) {
        const cnt = cn[0]; cnt.sys++; trials++;
        const ya = YA[aA][fA][L2], cv = Uint8Array.from({ length: 26 }, (_, i) => AIDX[AL[aP]][ALET[AL[aA]][i]]), PP = KPIDX[aP];
        const run = (p) => { for (const sg of p.segs) { let cur = PP[sg.r]; const st = sg.st;
            for (let i = 0; i < st.length; i += 2) { cur = SX[fP][cv[ya[st[i]]] * 26 + cur]; const rk = st[i + 1]; if (rk >= 0 && cur !== PP[rk]) return false; } } return true; };
        const par = ['AP:' + AL[aP], FORMS[fP], 'L1=' + L1, 'AC:' + AL[aA], FORMS[fA], 'L2=' + L2].join(' ');
        if (plans[0].checks >= 3 && run(plans[0])) { rec(cnt, par, 0, plans[0].checks, 'base'); continue; }
        let bn = -1; const lst = []; for (let a = 0; a < NK; a++) { const p = plans[a + 1]; if (p.checks >= 3 && run(p)) { lst.push(a); if (p.checks > bn) bn = p.checks; } }
        if (lst.length) rec(cnt, par, 1, bn, 'retrait:' + lst.join(','));
      }
    }
    // ---- AC>AP
    {
      const plans = []; let mx = 0; for (let a = -1; a < NK; a++) { const p = planAC(L1, L2, a); plans.push(p); if (p.checks > mx) mx = p.checks; }
      if (mx >= 3) for (let aP = 0; aP < 2; aP++) for (let fP = 0; fP < 3; fP++) for (let aA = 0; aA < 2; aA++) for (let fA = 0; fA < 3; fA++) {
        const cnt = cn[1]; cnt.sys++; trials++;
        const cP = cI[aP], PA = KPIDX[aA];
        const cvPA = Uint8Array.from({ length: 26 }, (_, i) => AIDX[AL[aA]][ALET[AL[aP]][i]]), cvAP = Uint8Array.from({ length: 26 }, (_, i) => AIDX[AL[aP]][ALET[AL[aA]][i]]);
        // tables Y de base : Y[j*26+u] = y_j (alphabet P) si la valeur de depart de la classe vaut u
        const Y = new Uint8Array(97 * 26);
        for (let j = 0; j < 97; j++) for (let u = 0; u < 26; u++) Y[j * 26 + u] = j < L1 ? u : SX[fP][cP[j] * 26 + Y[(j - L1) * 26 + u]];
        const par = ['AC:' + AL[aA], FORMS[fA], 'L2=' + L2, 'AP:' + AL[aP], FORMS[fP], 'L1=' + L1].join(' ');
        if (plans[0].checks >= 3 && evalAC(plans[0], -1, Y, L1, L2, fA, aA, aP, PA, cvPA, cvAP)) { rec(cnt, par, 0, plans[0].checks, 'base'); continue; }
        let bn = -1; const lst = [];
        for (let a = 0; a < NK; a++) {
          const p = plans[a + 1]; if (p.checks < 3) continue;
          const pa = KPOS[a], Y2 = Y.slice();
          for (let j = pa; j < 97; j += L1) for (let u = 0; u < 26; u++) Y2[j * 26 + u] = j === pa ? u : SX[fP][cP[j] * 26 + Y2[(j - L1) * 26 + u]];
          if (evalAC(p, a, Y2, L1, L2, fA, aA, aP, PA, cvPA, cvAP)) { lst.push(a); if (p.checks > bn) bn = p.checks; }
        }
        if (lst.length) rec(cnt, par, 1, bn, 'retrait:' + lst.join(','));
      }
    }
  }
  L8.finish(S, 'A4', ct, cn, t0);
}
S.hits.end(); S.cnt.end();
L8.essais(S, 'A4', 'chiffres ' + S.cts.length + ' systemes balayes ' + trials + ' (x 25 jeux ; retards avec >= 3 verifications)');
