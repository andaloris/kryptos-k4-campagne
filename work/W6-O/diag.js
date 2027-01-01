// W6-O diag.js — diagnostics D1 (clé ligne + colonne) et D2 (clé périodique écrite en colonnes, « sandwich »).
// Lit : rien (K4 et les lettres connues sont en dur, K3 clair en dur pour le témoin).
// Écrit : work/W6-O/diag_out.txt (et la console).
// Lancer : node work/W6-O/diag.js   (un cœur, ~1-3 min). Plan déclaré : work/W6-O/plan.md.
'use strict';
const fs = require('fs'), path = require('path');
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const ALPH = [STD, KA];
const CRIB = [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']];
const K3PT = 'SLOWLYDESPARATLYSLOWLYTHEREMAINSOFPASSAGEDEBRISTHATENCUMBEREDTHELOWERPARTOFTHEDOORWAYWASREMOVEDWITHTREMBLINGHANDSIMADEATINYBREACHINTHEUPPERLEFTHANDCORNER';
const N = 98; // grille assez grande pour le décalage +1
let out = [];
function log(s) { out.push(s); console.log(s); }

// graine reproductible
let seed = 12345; function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x80000000; }
function ri(n) { return Math.floor(rnd() * n); }

// cribs : liste {g (position de grille), b (bloc), p (lettre claire), j (index chiffré gravé)}
function cribList() { const L = []; for (const [s, w] of CRIB) for (let t = 0; t < w.length; t++) L.push({ j: s + t, p: w[t], b: s === 63 ? 1 : 0 }); return L; }
const CR = cribList();
// variantes : base ; décalage du bloc 2 de -1 / +1 ; retrait d'une lettre (24)
const VARIANTS = [{ name: 'base', shift: 0, drop: -1 }, { name: 'bloc2-1', shift: -1, drop: -1 }, { name: 'bloc2+1', shift: 1, drop: -1 }];
for (let d = 0; d < 24; d++) VARIANTS.push({ name: 'sans' + d, shift: 0, drop: d });
function vtype(v) { return v.drop >= 0 ? 'une_fausse' : v.name; }

// 8 flux : k = (ci - pi) ou (ci + pi), indices dans ap / ac
const STREAMS = [];
for (let ap = 0; ap < 2; ap++) for (let ac = 0; ac < 2; ac++) for (let f = 0; f < 2; f++) STREAMS.push({ ap, ac, f });
function implied(ct, s) { // clés implicites aux 24 positions pour le flux s
  return CR.map(c => { const ci = ALPH[s.ac].indexOf(ct[c.j]), pi = ALPH[s.ap].indexOf(c.p); return ((s.f ? ci + pi : ci - pi) % 26 + 26) % 26; });
}

// union-find pondéré : pot[u] = x_u - x_parent
const par = new Int32Array(400), pot = new Int32Array(400);
function find(u) { let r = u, acc = 0; while (par[r] !== r) { acc += pot[r]; r = par[r]; } // compression
  let x = u, a = acc; while (par[x] !== x) { const nx = par[x], pa = pot[x]; par[x] = r; pot[x] = ((a % 26) + 26) % 26; a -= pa; x = nx; } return r; }
function potOf(u) { find(u); return par[u] === u ? 0 : pot[u]; }
// équations x_u - x_v = w ; renvoie -1 si incohérent, sinon c = nb de contraintes indépendantes vérifiées
function solve(eqs, nn) {
  for (let i = 0; i < nn; i++) { par[i] = i; pot[i] = 0; }
  let c = 0;
  for (const [u, v, w] of eqs) {
    const ru = find(u), rv = find(v), pu = potOf(u), pv = potOf(v);
    if (ru === rv) { if (((pu - pv - w) % 26 + 26) % 26 !== 0) return -1; c++; }
    else { par[ru] = rv; pot[ru] = (((w - pu + pv) % 26) + 26) % 26; }
  }
  return c;
}

// modèles : fonction (g) -> [u, v] noeuds ; nn noeuds
function modelsD1() { const M = []; for (let w = 2; w <= 48; w++) for (let o = 0; o < w; o++) M.push({ id: `w${w}o${o}`, nn: w + Math.ceil((N + o) / w) + 1, nodes: g => [(g + o) % w, w + Math.floor((g + o) / w)] }); return M; }
function keyIndex(w, route, trunc) { // ordre d'écriture de la clé dans la grille (clair écrit en lignes)
  const H = Math.ceil(N / w), idx = new Int32Array(N); let cnt = 0;
  const cols = []; for (let c = 0; c < w; c++) cols.push(route & 2 ? w - 1 - c : c);
  for (const c of cols) for (let rr = 0; rr < H; rr++) { const r = route & 1 ? H - 1 - rr : rr; const g = r * w + c;
    if (g < N) idx[g] = cnt++; else if (!trunc) cnt++; }
  return idx;
}
function modelsD2(wmin, wmax) { const M = []; for (let w = wmin; w <= wmax; w++) for (let route = 0; route < 4; route++) for (let tr = 0; tr < 2; tr++) {
  const idx = keyIndex(w, route, tr); for (let L = 1; L <= 26; L++) M.push({ id: `w${w}r${route}t${tr}L${L}`, nn: L + 1, nodes: g => [idx[g] % L, L] }); } return M; }

function evalText(ct, models, collect) {
  const res = {}; for (const v of VARIANTS) { const t = vtype(v); if (!res[t]) res[t] = { n4: 0, n6: 0, max: -1, nsys: 0 }; }
  const ks = STREAMS.map(s => implied(ct, s));
  const hits = [];
  for (const m of models) for (let si = 0; si < STREAMS.length; si++) {
    const k = ks[si]; let bestF = -1, bestV = '';
    const rec = (t, c, vn) => { const R = res[t]; if (c < 0) return; if (c >= 4) R.n4++; if (c >= 6) R.n6++; if (c > R.max) R.max = c;
      if (collect && c >= 5) hits.push(`${m.id} flux(p${STREAMS[si].ap}c${STREAMS[si].ac}${STREAMS[si].f ? '+' : '-'}) ${vn} c=${c}`); };
    for (const v of VARIANTS) {
      const eqs = [];
      for (let q = 0; q < 24; q++) { if (q === v.drop) continue; const g = CR[q].j + (CR[q].b ? v.shift : 0); const [u, x] = m.nodes(g); eqs.push([u, x, k[q]]); }
      const c = solve(eqs, m.nn); const t = vtype(v);
      if (t === 'une_fausse') { if (c > bestF) { bestF = c; bestV = v.name; } continue; }
      res[t].nsys++; rec(t, c, v.name);
    }
    res.une_fausse.nsys++; rec('une_fausse', bestF, bestV);
  }
  return { res, hits };
}

function shuffle(s) { const a = s.split(''); for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.join(''); }
function plainFiller() { const a = (K3PT + K3PT).slice(0, 97).split(''); for (const c of CR) a[c.j] = c.p; return a; }
function encrypt(pt, keyAt, s) { return pt.map((p, g) => { const pi = ALPH[s.ap].indexOf(p), k = keyAt(g); const ci = ((s.f ? k - pi : pi + k) % 26 + 26) % 26; return ALPH[s.ac][ci]; }).join(''); }

function run(name, models, nShuf) {
  log(`\n=== ${name} : ${models.length} modèles x 8 flux = ${models.length * 8} systèmes par variante ===`);
  const t0 = Date.now();
  const k4 = evalText(K4, models, true);
  const sh = []; for (let i = 0; i < nShuf; i++) sh.push(evalText(shuffle(K4), models, false).res);
  for (const t of Object.keys(k4.res)) {
    const R = k4.res[t]; const m4 = sh.map(r => r[t].n4), m6 = sh.map(r => r[t].n6), mx = sh.map(r => r[t].max);
    const mean = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
    const ge4 = m4.filter(x => x >= R.n4).length, gemax = mx.filter(x => x >= R.max).length;
    log(`${t.padEnd(10)} essais=${R.nsys}  K4: coh c>=4 ${R.n4}, c>=6 ${R.n6}, cmax ${R.max} | mélanges(${nShuf}): c>=4 moy ${mean(m4)} max ${Math.max(...m4)}, c>=6 moy ${mean(m6)}, cmax moy ${mean(mx)} max ${Math.max(...mx)} | p(c>=4)=${((ge4 + 1) / (nShuf + 1)).toFixed(2)} p(cmax)=${((gemax + 1) / (nShuf + 1)).toFixed(2)}`);
  }
  log(`K4, systèmes à c>=5 : ${k4.hits.length}`); for (const h of k4.hits.slice(0, 25)) log('  ' + h);
  log(`(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}

function control(name, models, mk) {
  const pt = plainFiller(); const s = STREAMS[ri(8)]; const { ct, id } = mk(pt, s);
  const r = evalText(ct, models, true); const base = r.hits.filter(h => h.startsWith(id + ' ') && h.includes(' base '));
  log(`Témoin ${name} : planté ${id} flux(p${s.ap}c${s.ac}${s.f ? '+' : '-'}) -> ${base.length ? 'RETROUVÉ : ' + base[0] : 'MANQUÉ'} ; systèmes c>=5 au total : ${r.hits.length}`);
  return base.length > 0;
}

log('W6-O diagnostics — ' + new Date().toISOString());
// D1
const M1 = modelsD1();
let ok1 = true;
for (const [w, o] of [[10, 3], [23, 0], [7, 5]]) ok1 = control(`D1 w${w}o${o}`, M1, (pt, s) => {
  const a = [], b = []; for (let i = 0; i < 60; i++) { a.push(ri(26)); b.push(ri(26)); }
  return { ct: encrypt(pt, g => a[(g + o) % w] + b[Math.floor((g + o) / w)], s), id: `w${w}o${o}` }; }) && ok1;
if (ok1) run('D1 clé ligne + colonne', M1, 50); else log('D1 : témoin manqué, K4 non évalué');
// D2
const M2 = modelsD2(2, 96);
let ok2 = true;
for (const [w, route, tr, L] of [[13, 1, 0, 7], [31, 2, 1, 10], [11, 0, 1, 8]]) ok2 = control(`D2 w${w}r${route}t${tr}L${L}`, M2, (pt, s) => {
  const idx = keyIndex(w, route, tr); const kw = []; for (let i = 0; i < L; i++) kw.push(ri(26));
  return { ct: encrypt(pt, g => kw[idx[g] % L], s), id: `w${w}r${route}t${tr}L${L}` }; }) && ok2;
if (ok2) run('D2 clé périodique écrite en colonnes (sandwich)', M2, 30); else log('D2 : témoin manqué, K4 non évalué');
fs.writeFileSync(path.join(__dirname, 'diag_out.txt'), out.join('\n') + '\n');
