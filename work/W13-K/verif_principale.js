// W13-K : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent).
// Usage : node verif_principale.js > verif_principale.txt   (un fil, quelques minutes ; avancement dans verif_principale_avancement.txt)
// Hypothese rejouee (plan.md du sous-agent) : C[T[i]] = S2(S1(P[i])), deux cles periodiques LIBRES, p1 indexee par la position i du
//   clair, p2 par la position T[i] du chiffre, meme tableau : contrainte k1[i mod p1] + k2[T[i] mod p2] = d (mod 26), 4 flux
//   (std-D : d = c-p ; std-S : d = c+p ; kry-D, kry-S : les memes en indices KRYPTOS).
// Section 1 : jeu de base, K4 seul, TOUTE la famille (decimations a*i+b, colonnes de largeur 2 a 8, tous les ordres, 2 sens, T et
//   son inverse), periodes 2 a 26 : nombre de systemes coherents par nombre de verifications h (groupes distincts sur les 24
//   positions connues, comme le sous-agent), liste des systemes a h >= 4, meilleure lecture hors mots connus.
//   Compare a k0_cnt.tsv, k0_cand.tsv, k0_best.tsv, k0_lect.tsv.
// Section 2 : T = identite, periodes 2 a 52 (regression E39), compare a analyse_rid.txt (h=0 : 7356 ; h=1 : 12 ; h>=2 : 0).
// Section 3 : le systeme coherent isole du lot B (tableaux differents) : cles retrouvees par essai des 26 valeurs de depart,
//   clair relu, rechiffrement complet compare a K4.
// Entrees : ../W2-P4/quadgrams.txt ; k0_cnt.tsv, k0_cand.tsv, k0_best.tsv, k0_lect.tsv, kb_cand.tsv (pour comparer seulement).
'use strict';
const fs = require('fs'), path = require('path');
const DIR = __dirname, t0 = Date.now();
const N = 97;
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const KNOWN = new Array(N).fill(null);
for (let j = 0; j < 13; j++) KNOWN[21 + j] = 'EASTNORTHEAST'[j];
for (let j = 0; j < 11; j++) KNOWN[63 + j] = 'BERLINCLOCK'[j];
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
const SN = ['std-D', 'std-S', 'kry-D', 'kry-S'];
const mod26 = x => ((x % 26) + 26) % 26;
const out = s => console.log(s);

// ---------- quadgrammes ----------
const quad = new Float64Array(26 * 26 * 26 * 26);
{
  const L = []; let total = 0;
  for (const ln of fs.readFileSync(path.join(DIR, '..', 'W2-P4', 'quadgrams.txt'), 'utf8').split(/\r?\n/)) {
    const f = ln.trim().split(/\s+/); if (f.length < 2 || !/^[A-Z]{4}$/.test(f[0])) continue; total += +f[1]; L.push([f[0], +f[1]]);
  }
  quad.fill(Math.log10(0.01 / total));
  for (const [g, n] of L) { let id = 0; for (let k = 0; k < 4; k++) id = id * 26 + (g.charCodeAt(k) - 65); quad[id] = Math.log10(n / total); }
}
const allKnown = new Uint8Array(N); for (let j = 0; j + 3 < N; j++) allKnown[j] = (KNOWN[j] && KNOWN[j + 1] && KNOWN[j + 2] && KNOWN[j + 3]) ? 1 : 0;

// ---------- transpositions (definitions reecrites) ----------
function decim(a, b) { const T = new Uint8Array(N); for (let i = 0; i < N; i++) T[i] = (a * i + b) % N; return T; }
function colonnes(w, ord, sens) { // clair ecrit par rangees de largeur w ; colonnes relevees dans l'ordre ord ; sens 1 : de bas en haut
  const lu = [];
  for (const c of ord) { const col = []; for (let p = c; p < N; p += w) col.push(p); if (sens === 1) col.reverse(); for (const p of col) lu.push(p); }
  const T = new Uint8Array(N); lu.forEach((p, k) => { T[p] = k; }); return T;
}
function inverse(T) { const U = new Uint8Array(N); for (let i = 0; i < N; i++) U[T[i]] = i; return U; }
function permutations(w) { const res = [], cur = [], used = new Array(w).fill(false);
  (function rec() { if (cur.length === w) { res.push(cur.slice()); return; } for (let x = 0; x < w; x++) if (!used[x]) { used[x] = true; cur.push(x); rec(); cur.pop(); used[x] = false; } })(); return res; }
function depuisDescription(d) {
  let m = /^decimation a=(\d+) b=(\d+)$/.exec(d); if (m) return decim(+m[1], +m[2]);
  m = /^colonnes w=(\d) ordre=(\d+) sens=([01]) (direct|inverse)$/.exec(d); if (!m) throw new Error('description inconnue : ' + d);
  const T = colonnes(+m[1], m[2].split('').map(Number), +m[3]); return m[4] === 'inverse' ? inverse(T) : T;
}
const signature = T => POS.map(i => T[i]).join(',');

// ---------- chemin lent : un systeme (T, p1, p2, flux), tout recalcule ----------
function systeme(T, p1, p2, s) {
  const al = s < 2 ? STD : KRY, sgn = (s % 2 === 0) ? 'D' : 'S';
  const val = new Array(p1 + p2).fill(null), comp = new Array(p1 + p2).fill(-1); // val : valeur relative de la cle dans sa composante
  // propagation par composantes : k1[a] = r + v (signe +), k2[b] = -r + v (signe -), r libre par composante
  const E = POS.map(i => { const c = al.indexOf(K4[T[i]]), p = al.indexOf(KNOWN[i]); return { a: i % p1, b: p1 + T[i] % p2, d: sgn === 'D' ? c - p : c + p }; });
  let nc = 0, ok = true, changed = true; const used = new Array(E.length).fill(false); let h = 0;
  while (true) {
    const e0 = E.findIndex((e, k) => !used[k] && comp[e.a] < 0 && comp[e.b] < 0);
    changed = true;
    while (changed) { changed = false;
      E.forEach((e, k) => { if (used[k]) return;
        if (comp[e.a] >= 0 && comp[e.b] >= 0) { used[k] = true; changed = true; if (comp[e.a] !== comp[e.b]) throw new Error('fusion inattendue'); h++; if (mod26(val[e.a] + val[e.b] - e.d) !== 0) ok = false; }
        else if (comp[e.a] >= 0) { used[k] = true; changed = true; comp[e.b] = comp[e.a]; val[e.b] = e.d - val[e.a]; }
        else if (comp[e.b] >= 0) { used[k] = true; changed = true; comp[e.a] = comp[e.b]; val[e.a] = e.d - val[e.b]; } });
    }
    const e1 = E.findIndex((e, k) => !used[k]); if (e1 < 0) break;
    const e = E[e1]; used[e1] = true; comp[e.a] = nc; val[e.a] = 0; comp[e.b] = nc; val[e.b] = e.d; nc++;
  }
  // lecture directe
  let clair = '', nfix = 0; const fix = new Uint8Array(N), pl = new Int8Array(N);
  for (let i = 0; i < N; i++) { const a = i % p1, b = p1 + T[i] % p2;
    if (comp[a] >= 0 && comp[a] === comp[b]) { const ks = val[a] + val[b], c = al.indexOf(K4[T[i]]); const p = mod26(sgn === 'D' ? c - ks : ks - c); fix[i] = 1; nfix++; clair += al[p]; pl[i] = al.charCodeAt(p) - 65; }
    else clair += '.'; }
  let nw = 0, sum = 0;
  for (let j = 0; j + 3 < N; j++) if (fix[j] && fix[j + 1] && fix[j + 2] && fix[j + 3] && !allKnown[j]) { nw++; sum += quad[((pl[j] * 26 + pl[j + 1]) * 26 + pl[j + 2]) * 26 + pl[j + 3]]; }
  return { coherent: ok, h, nfix, clair, nw, note: nw ? sum / nw : -99 };
}

// ---------- famille et groupes ----------
const fam = [];
for (let a = 1; a < N; a++) for (let b = 0; b < N; b++) fam.push({ T: decim(a, b), d: 'decimation a=' + a + ' b=' + b, cls: (a === 19 || a === 38 || a === 59 || a === 78) ? 2 : 0 });
for (let w = 2; w <= 8; w++) for (const ord of permutations(w)) for (let sens = 0; sens < 2; sens++) {
  const T = colonnes(w, ord, sens), d = 'colonnes w=' + w + ' ordre=' + ord.join('') + ' sens=' + sens;
  fam.push({ T, d: d + ' direct', cls: w === 7 ? 1 : 0 }); fam.push({ T: inverse(T), d: d + ' inverse', cls: w === 7 ? 1 : 0 });
}
const groupes = new Map();
for (const f of fam) { const k = signature(f.T) + '|' + f.cls; let g = groupes.get(k); if (!g) { g = []; groupes.set(k, g); } g.push(f); }
out('Recomptage W13-K par la session principale -- ' + new Date().toLocaleString('fr-FR'));
out('Famille : ' + fam.length + ' transpositions engendrees (attendu 194240), ' + groupes.size + ' groupes (attendu 112624)');

// ---------- section 1 : chemin rapide ----------
const PMIN = 2, PMAX = 26;
const IM = new Uint8Array((PMAX + 1) * 24), IMF = new Uint8Array((PMAX + 1) * N);
for (let p = PMIN; p <= PMAX; p++) { for (let j = 0; j < 24; j++) IM[p * 24 + j] = POS[j] % p; for (let i = 0; i < N; i++) IMF[p * N + i] = i % p; }
const IDX = [new Int8Array(26), new Int8Array(26)]; for (let x = 0; x < 26; x++) { IDX[0][x] = x; IDX[1][x] = KRY.indexOf(STD[x]); }
const KRY2STD = new Int8Array(26); for (let x = 0; x < 26; x++) KRY2STD[x] = KRY.charCodeAt(x) - 65;
const C = new Int8Array(N); for (let i = 0; i < N; i++) C[i] = K4.charCodeAt(i) - 65;
const cnt = [0, 1, 2, 3].map(() => new Array(25).fill(0));
const par = new Int32Array(64), pot = new Int32Array(256), rt = new Int32Array(64), ptl = new Int32Array(256);
const TM = new Uint8Array((PMAX + 1) * 24), dd = new Int32Array(96), fix = new Uint8Array(N), pl = new Int8Array(N), na = new Uint8Array(N), nb = new Uint8Array(N);
const forts = []; const lus = [0, 0, 0, 0], lusG = [0, 0, 0, 0]; let best = -99, bestD = '', nStruct = 0, nH0 = 0;
let gi = 0;
for (const [, mem] of groupes) {
  const T0 = mem[0].T;
  for (let j = 0; j < 24; j++) { const t = T0[POS[j]], cs = C[t], ps = KNOWN[POS[j]].charCodeAt(0) - 65, ck = IDX[1][cs], pk = IDX[1][ps];
    dd[j * 4] = cs - ps; dd[j * 4 + 1] = cs + ps; dd[j * 4 + 2] = ck - pk; dd[j * 4 + 3] = ck + pk;
    for (let p = PMIN; p <= PMAX; p++) TM[p * 24 + j] = t % p; }
  for (let p1 = PMIN; p1 <= PMAX; p1++) for (let p2 = PMIN; p2 <= PMAX; p2++) {
    nStruct++;
    const n = p1 + p2; for (let q = 0; q < n; q++) par[q] = q;
    let alive = 15, h = 0;
    for (let j = 0; j < 24; j++) {
      let ra = IM[p1 * 24 + j], a0 = 0, a1 = 0, a2 = 0, a3 = 0;
      while (par[ra] !== ra) { const q = ra << 2; a0 += pot[q]; a1 += pot[q + 1]; a2 += pot[q + 2]; a3 += pot[q + 3]; ra = par[ra]; }
      let rb = p1 + TM[p2 * 24 + j], b0 = 0, b1 = 0, b2 = 0, b3 = 0;
      while (par[rb] !== rb) { const q = rb << 2; b0 += pot[q]; b1 += pot[q + 1]; b2 += pot[q + 2]; b3 += pot[q + 3]; rb = par[rb]; }
      const e = j << 2;
      if (ra === rb) { h++;
        if ((alive & 1) && (a0 - b0 - dd[e]) % 26 !== 0) alive &= ~1;
        if ((alive & 2) && (a1 - b1 - dd[e + 1]) % 26 !== 0) alive &= ~2;
        if ((alive & 4) && (a2 - b2 - dd[e + 2]) % 26 !== 0) alive &= ~4;
        if ((alive & 8) && (a3 - b3 - dd[e + 3]) % 26 !== 0) alive &= ~8;
        if (!alive) break;
      } else { par[rb] = ra; const q = rb << 2; pot[q] = a0 - dd[e] - b0; pot[q + 1] = a1 - dd[e + 1] - b1; pot[q + 2] = a2 - dd[e + 2] - b2; pot[q + 3] = a3 - dd[e + 3] - b3; }
    }
    if (!alive) continue;
    if (h === 0) nH0++;
    for (let s = 0; s < 4; s++) if (alive & (1 << s)) { cnt[s][h]++; if (h >= 4) forts.push({ s, p1, p2, h, sig: signature(T0), d: mem[0].d }); }
    // lecture : aplatir les composantes, puis chaque membre du groupe
    for (let q = 0; q < n; q++) { let r = q, x0 = 0, x1 = 0, x2 = 0, x3 = 0; while (par[r] !== r) { const z = r << 2; x0 += pot[z]; x1 += pot[z + 1]; x2 += pot[z + 2]; x3 += pot[z + 3]; r = par[r]; }
      rt[q] = r; const z = q << 2; ptl[z] = x0; ptl[z + 1] = x1; ptl[z + 2] = x2; ptl[z + 3] = x3; }
    let unLu = false;
    for (let m = 0; m < mem.length; m++) { const T = mem[m].T; let nf = 0;
      for (let i = 0; i < N; i++) { const a = IMF[p1 * N + i], b = p1 + T[i] % p2; if (rt[a] === rt[b]) { fix[i] = 1; na[i] = a; nb[i] = b; nf++; } else fix[i] = 0; }
      if (nf < 33) continue;
      let nw = 0; for (let j = 0; j + 3 < N; j++) if (fix[j] && fix[j + 1] && fix[j + 2] && fix[j + 3] && !allKnown[j]) nw++;
      if (nw < 30) continue;
      unLu = true;
      for (let s = 0; s < 4; s++) if (alive & (1 << s)) {
        const kr = s >> 1, S = s & 1;
        for (let i = 0; i < N; i++) if (fix[i]) { const ks = ptl[(na[i] << 2) + s] - ptl[(nb[i] << 2) + s], c = IDX[kr][C[T[i]]]; const p = mod26(S ? ks - c : c - ks); pl[i] = kr ? KRY2STD[p] : p; }
        let sum = 0; for (let j = 0; j + 3 < N; j++) if (fix[j] && fix[j + 1] && fix[j + 2] && fix[j + 3] && !allKnown[j]) sum += quad[((pl[j] * 26 + pl[j + 1]) * 26 + pl[j + 2]) * 26 + pl[j + 3]];
        const note = sum / nw; lus[s]++;
        if (note > best) { best = note; bestD = SN[s] + ' p1=' + p1 + ' p2=' + p2 + ' h=' + h + ' ' + mem[m].d; }
      }
    }
    if (unLu) for (let s = 0; s < 4; s++) if (alive & (1 << s)) lusG[s]++;
  }
  if (++gi % 5000 === 0) fs.writeFileSync(path.join(DIR, 'verif_principale_avancement.txt'), gi + ' ' + groupes.size + ' groupes, ' + Math.round((Date.now() - t0) / 1000) + ' s\n');
}
out('');
out('== Section 1 : jeu de base, K4, ' + nStruct + ' structures (attendu 70390000), ' + Math.round((Date.now() - t0) / 1000) + ' s ==');
// comparaison aux comptes du sous-agent
const ag = {}; // flux -> h -> n
for (const ln of fs.readFileSync(path.join(DIR, 'k0_cnt.tsv'), 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f[0] !== 'K4' || f[1] !== '0') continue; (ag[f[2]] = ag[f[2]] || {})[+f[3]] = (ag[f[2]][+f[3]] || 0) + (+f[4]); }
let accord = true;
for (let h = 0; h <= 24; h++) { const moi = cnt.map(c => c[h]), lui = SN.map(s => (ag[s] && ag[s][h]) || 0); if (moi.some(x => x) || lui.some(x => x)) { const ok = moi.join(',') === lui.join(','); if (!ok) accord = false;
  out('h=' + h + ' : ici ' + moi.join(' / ') + ' (total ' + moi.reduce((a, b) => a + b, 0) + ') ; sous-agent ' + lui.join(' / ') + ' (total ' + lui.reduce((a, b) => a + b, 0) + ') ' + (ok ? 'IDENTIQUE' : 'DIFFERENT')); } }
out('Comptes par h et par flux (std-D / std-S / kry-D / kry-S) : ' + (accord ? 'ACCORD COMPLET' : 'DESACCORD'));
// systemes a h >= 4
const miens = new Set(forts.map(x => SN[x.s] + ' ' + x.p1 + ' ' + x.p2 + ' ' + x.h + ' ' + x.sig));
const siens = new Set(); let relus = 0, relusOK = 0, clairsCompares = 0; const ecarts = [];
for (const ln of fs.readFileSync(path.join(DIR, 'k0_cand.tsv'), 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f[0] !== 'K4' || f[1] !== '0' || +f[5] < 4) continue;
  const T = depuisDescription(f[13]); siens.add(f[2] + ' ' + f[3] + ' ' + f[4] + ' ' + f[5] + ' ' + signature(T));
  const r = systeme(T, +f[3], +f[4], SN.indexOf(f[2])); relus++;
  const memeNote = (+f[6] < 30 && r.nw < 30) || Math.abs(r.note - (+f[7])) < 0.002;
  const memeClair = !f[14] || r.clair === f[14]; // le sous-agent n'ecrit le clair que pour les systemes lus (>= 30 fenetres)
  if (f[14]) clairsCompares++;
  if (r.coherent && r.h === +f[5] && r.nfix === +f[10] && memeClair && r.nw === +f[6] && memeNote) relusOK++; else ecarts.push(f.slice(2, 6).join(' ') + ' ' + f[13] + ' -> coherent ' + r.coherent + ' h ' + r.h + ' fixees ' + r.nfix + '/' + f[10] + ' fenetres ' + r.nw + '/' + f[6] + ' note ' + r.note.toFixed(3) + '/' + f[7] + (memeClair ? '' : ' CLAIR DIFFERENT')); }
const seul1 = [...miens].filter(x => !siens.has(x)), seul2 = [...siens].filter(x => !miens.has(x));
out('Systemes coherents a h >= 4 : ici ' + miens.size + ', sous-agent ' + siens.size + ' ; seulement ici ' + seul1.length + ', seulement chez lui ' + seul2.length);
out('Lignes du sous-agent relues par le chemin lent (coherence, h, lettres fixees, fenetres, note ; clair quand il est ecrit) : ' + relusOK + ' identiques sur ' + relus + ' (clair compare sur ' + clairsCompares + ')');
for (const e of ecarts) out('  ECART ' + e);
out('h maximal atteint par K4 : ' + Math.max(...forts.map(x => x.h), ...[0, 1, 2, 3].map(s => cnt[s].reduce((m, x, h) => x ? h : m, 0))));
// lectures
const bl = fs.readFileSync(path.join(DIR, 'k0_best.tsv'), 'utf8').split(/\r?\n/).map(l => l.split('\t')).find(f => f[0] === 'K4' && f[1] === '0');
out('Meilleure lecture hors mots connus : ici ' + best.toFixed(3) + ' [' + bestD + '] ; sous-agent ' + (bl ? bl[2] + ' [' + bl[3] + ']' : '?'));
const mb = /^(\S+) p1=(\d+) p2=(\d+) h=\d+ (.*)$/.exec(bestD); if (mb) { const r = systeme(depuisDescription(mb[4]), +mb[2], +mb[3], SN.indexOf(mb[1])); out('  relue par le chemin lent : note ' + r.note.toFixed(3) + ', ' + r.nw + ' fenetres, ' + r.nfix + ' lettres fixees, clair ' + r.clair); }
out('Systemes lus (>= 30 fenetres) par flux : ici par membre ' + lus.join(' / ') + ' ; ici par groupe ' + lusG.join(' / '));
const ll = {}; for (const ln of fs.readFileSync(path.join(DIR, 'k0_lect.tsv'), 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f[0] === 'K4' && f[1] === '0') (ll[f[2]] = ll[f[2]] || []).push(f[3]); }
out('  sous-agent (k0_lect.tsv, toutes les lignes K4) : ' + SN.map(s => s + ' ' + (ll[s] || []).join('+')).join(' ; '));

// ---------- section 2 : identite, periodes 2 a 52 ----------
{ const T = decim(1, 0), c2 = new Array(25).fill(0);
  for (let p1 = 2; p1 <= 52; p1++) for (let p2 = 2; p2 <= 52; p2++) for (let s = 0; s < 4; s++) { const r = systeme(T, p1, p2, s); if (r.coherent) c2[r.h]++; }
  out(''); out('== Section 2 : T = identite, periodes 2 a 52, K4, jeu de base (regression E39) ==');
  out('coherents par h : ' + c2.map((x, h) => x ? 'h=' + h + ':' + x : '').filter(x => x).join(' ') + ' (sous-agent : h=0:7356 h=1:12, rien a h>=2)'); }

// ---------- section 3 : le systeme isole du lot B ----------
{ out(''); out('== Section 3 : lot B, systeme coherent isole (kry>std e1+ e2+, p1=11, p2=7, colonnes w=8 ordre=23561047 sens=0 direct) ==');
  const T = depuisDescription('colonnes w=8 ordre=23561047 sens=0 direct'), A1 = KRY, A2 = STD, p1 = 11, p2 = 7;
  const sols = [];
  for (let g = 0; g < 26; g++) { const k1 = new Array(p1).fill(null), k2 = new Array(p2).fill(null); k1[POS[0] % p1] = g; let ok = true, ch = true;
    while (ch && ok) { ch = false;
      for (const i of POS) { const a = i % p1, b = T[i] % p2, u = A1.indexOf(KNOWN[i]), cx = A2.indexOf(K4[T[i]]);
        if (k1[a] !== null && k2[b] === null) { k2[b] = mod26(cx - A2.indexOf(A1[mod26(u + k1[a])])); ch = true; }
        else if (k1[a] === null && k2[b] !== null) { k1[a] = mod26(A1.indexOf(A2[mod26(cx - k2[b])]) - u); ch = true; }
        else if (k1[a] !== null && k2[b] !== null) { if (A2[mod26(A2.indexOf(A1[mod26(u + k1[a])]) + k2[b])] !== K4[T[i]]) ok = false; } } }
    if (ok) sols.push({ k1, k2 }); }
  out('valeurs de depart coherentes avec les 24 lettres connues : ' + sols.length + ' sur 26');
  const attendu = (fs.readFileSync(path.join(DIR, 'kb_cand.tsv'), 'utf8').split(/\r?\n/).map(l => l.split('\t')).find(f => f[0] === 'K4') || [])[11];
  for (const { k1, k2 } of sols) {
    const libres = k1.filter(x => x === null).length + k2.filter(x => x === null).length;
    let clair = ''; for (let i = 0; i < N; i++) { const v = mod26(A2.indexOf(K4[T[i]]) - k2[T[i] % p2]); clair += A1[mod26(A1.indexOf(A2[v]) - k1[i % p1])]; }
    const ch = new Array(N); for (let i = 0; i < N; i++) { const s = A1[mod26(A1.indexOf(clair[i]) + k1[i % p1])]; ch[T[i]] = A2[mod26(A2.indexOf(s) + k2[T[i] % p2])]; }
    let nw = 0, sum = 0; for (let j = 0; j + 3 < N; j++) if (!allKnown[j]) { nw++; let id = 0; for (let k = 0; k < 4; k++) id = id * 26 + (clair.charCodeAt(j + k) - 65); sum += quad[id]; }
    out('cle 1 (rangs KRYPTOS) ' + k1.join(',') + ' ; cle 2 ' + k2.join(',') + ' ; rangs libres ' + libres);
    out('clair relu   : ' + clair);
    out('clair agent  : ' + attendu + (clair === attendu ? '  IDENTIQUE' : '  DIFFERENT'));
    out('mots connus en place : ' + (POS.every(i => clair[i] === KNOWN[i]) ? 'oui, 24 sur 24' : 'NON') + ' ; rechiffrement complet = K4 : ' + (ch.join('') === K4 ? 'oui' : 'NON'));
    out('note hors mots connus : ' + (sum / nw).toFixed(3) + ' sur ' + nw + ' fenetres (anglais vers -4,2 ; hasard vers -8,3)');
  }
}
out(''); out('Duree totale : ' + Math.round((Date.now() - t0) / 1000) + ' s');
