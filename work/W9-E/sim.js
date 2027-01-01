// W9-E marche 2, partie A et B : statistiques des curiosités (S1..S6) et simulation de 88 sous-familles
// d'empilement. Définitions figées dans plan2.md (12:03, 17/12/2026).
// Lancer :  node sim.js <debut> <fin> [N]      (sous-familles debut..fin-1 ; N chiffrés par sous-famille, défaut 200000)
//           node sim.js null [N]               (hasard uniforme, défaut 1e7, et mélanges de K4, 2e6)
//           node sim.js stats                  (statistiques de K4 seulement -> stats_k4.txt)
// Sorties : res/fam_<i>.json (comptes d'événements extrêmes par observation), res/null.json ;
//           avancement_sim.txt (compteur) ; fait_sim.txt (une ligne par sous-famille finie).
// Observations : K4 (indice 0) + 80 chiffrés-témoins plantés (4 familles x 20), régénérés à l'identique (graine fixe).
'use strict';
const fs = require('fs'), path = require('path');
const DIR = __dirname;
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const KRYS = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const KRY = Uint8Array.from(KRYS, ch => ch.charCodeAt(0) - 65);       // KRY[j] = lettre std en rang j
const KRYI = new Uint8Array(26); for (let j = 0; j < 26; j++) KRYI[KRY[j]] = j; // rang KRY d'une lettre std
const STD = Uint8Array.from({ length: 26 }, (_, i) => i);
const KPOS = [], KPL = [];
{ const a = 'EASTNORTHEAST', b = 'BERLINCLOCK';
  for (let i = 0; i < 13; i++) { KPOS.push(21 + i); KPL.push(a.charCodeAt(i) - 65); }
  for (let i = 0; i < 11; i++) { KPOS.push(63 + i); KPL.push(b.charCodeAt(i) - 65); } }
const NK = 24;

// ---------- PRNG sfc32 ----------
function makeRng(seed) {
  let a = 0x9E3779B9 ^ seed, b = 0x243F6A88 + seed * 7, c = 0xB7E15162 ^ (seed * 13), d = 1;
  const f = () => { a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0; let t = (a + b) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11); d = (d + 1) | 0; t = (t + d) | 0; c = (c + t) | 0; return (t >>> 0) / 4294967296; };
  for (let i = 0; i < 20; i++) f();
  return f;
}
let R = makeRng(1);
const ri = n => (R() * n) | 0;

// ---------- corpus ----------
let CORP = null, WST = null;
function loadCorpus() {
  const dl = path.join(DIR, '..', 'W2-P4', 'dl');
  const L = [], W = [];
  for (const f of fs.readdirSync(dl).filter(x => x.endsWith('.txt')).sort()) {
    let t = fs.readFileSync(path.join(dl, f), 'latin1');
    const s = t.indexOf('*** START'), e = t.indexOf('*** END');
    if (s >= 0) t = t.slice(t.indexOf('\n', s) + 1, e > s ? e : undefined);
    let prevLetter = false;
    for (let i = 0; i < t.length; i++) {
      let c = t.charCodeAt(i);
      if (c >= 97 && c <= 122) c -= 32;
      if (c >= 65 && c <= 90) { L.push(c - 65); W.push(prevLetter ? 0 : 1); prevLetter = true; }
      else if (c === 39) { /* apostrophe : dans le mot */ }
      else prevLetter = false;
    }
  }
  CORP = Uint8Array.from(L); WST = Uint8Array.from(W);
}
const P = new Uint8Array(97), PW = new Uint8Array(97), KT = new Uint8Array(97);
function plain() { // fenêtre au hasard + lettres connues
  const s = ri(CORP.length - 200);
  for (let i = 0; i < 97; i++) { P[i] = CORP[s + i]; PW[i] = WST[s + i]; }
  for (let j = 0; j < NK; j++) { P[KPOS[j]] = KPL[j]; PW[KPOS[j]] = 0; }
  for (const w of [21, 25, 30, 34, 63, 69, 74]) PW[w] = 1; PW[0] = 1;
}
function runkey() { const s = ri(CORP.length - 200); for (let i = 0; i < 97; i++) KT[i] = CORP[s + i]; }
function perm(out) { for (let i = 0; i < 26; i++) out[i] = i; for (let i = 25; i > 0; i--) { const j = ri(i + 1); const t = out[i]; out[i] = out[j]; out[j] = t; } }
function inv(p, out) { for (let i = 0; i < 26; i++) out[p[i]] = i; }
const M = new Uint8Array(26), MI = new Uint8Array(26), SG = new Uint8Array(26), KEY = new Uint8Array(100), KEY2 = new Uint8Array(100);
// étage : tableau T (STD ou KRY), forme f 0=Vig 1=Beau 2=Var ; x lettre std, k décalage 0..25
function stage(T, TI, f, x, k) { const a = TI[x]; return T[f === 0 ? (a + k) % 26 : f === 1 ? (k - a + 26) % 26 : (a - k + 26) % 26]; }
const TAB = { std: [STD, STD], kry: [KRY, KRYI] };

// ---------- familles ----------
const FAM = [];
const pers = [7, 19, 20, 21, 38];
for (const p of pers) for (const t of ['std', 'kry']) for (const f of [0, 1, 2])
  FAM.push({ name: `G1 p${p} ${t} ${['Vig', 'Beau', 'Var'][f]}`, excl: 'E2', gen: C => { plain(); const [T, TI] = TAB[t];
    for (let j = 0; j < p; j++) KEY[j] = ri(26); for (let i = 0; i < 97; i++) C[i] = stage(T, TI, f, P[i], KEY[i % p]); } });
for (const [p1, p2] of [[7, 19], [7, 38], [7, 20], [19, 21]]) for (const [t1, t2] of [['std', 'std'], ['kry', 'kry'], ['std', 'kry']])
  FAM.push({ name: `G2 {${p1},${p2}} ${t1}/${t2}`, excl: p2 === 21 ? 'non testable (E39)' : 'E39', gen: C => { plain();
    const [A, AI] = TAB[t1], [B, BI] = TAB[t2]; const f1 = ri(2), f2 = ri(2);
    for (let j = 0; j < p1; j++) KEY[j] = ri(26); for (let j = 0; j < p2; j++) KEY2[j] = ri(26);
    for (let i = 0; i < 97; i++) C[i] = stage(B, BI, f2, stage(A, AI, f1, P[i], KEY[i % p1]), KEY2[i % p2]); } });
FAM.push({ name: 'G3a Beau std, cle anglaise', excl: 'brief (cle lue non anglaise)', gen: C => { plain(); runkey(); for (let i = 0; i < 97; i++) C[i] = (KT[i] - P[i] + 26) % 26; } });
FAM.push({ name: 'G3b Beau std, cle anglaise substituee', excl: 'non', gen: C => { plain(); runkey(); perm(SG); for (let i = 0; i < 97; i++) C[i] = (SG[KT[i]] - P[i] + 26) % 26; } });
for (const k of [4, 6, 8, 10, 12])
  FAM.push({ name: `G3c Beau std, cle iid sur ${k} lettres`, excl: 'non (W2-P2 : versions exactes)', gen: C => { plain(); perm(SG);
    for (let i = 0; i < 97; i++) C[i] = (SG[ri(k)] - P[i] + 26) % 26; } });
FAM.push({ name: 'G3d Beau std, mot-cle anglais L20-40', excl: 'E2 (sauf L 27-29)', gen: C => { plain(); runkey(); const L = 20 + ri(21);
  for (let i = 0; i < 97; i++) C[i] = (KT[i % L] - P[i] + 26) % 26; } });
for (const p of [19, 20, 38]) for (const q of ['QI', 'QII', 'QIII'])
  FAM.push({ name: `G4 ${q} p${p}`, excl: 'non (W9-Q bruit)', gen: C => { plain(); perm(M); inv(M, MI); for (let j = 0; j < p; j++) KEY[j] = ri(26);
    for (let i = 0; i < 97; i++) { const k = KEY[i % p], x = P[i];
      C[i] = q === 'QI' ? (MI[x] + k) % 26 : q === 'QII' ? M[(x + k) % 26] : M[(MI[x] + k) % 26]; } } });
for (const p of [7, 19, 20, 38]) for (const ord of ['avant', 'apres']) for (const t of ['std', 'kry'])
  FAM.push({ name: `G5 masque ${ord} p${p} ${t}`, excl: ord === 'avant' && p === 7 ? 'E20' : (ord === 'avant' ? 'non teste (E20 : p non testable)' : 'non'),
    gen: C => { plain(); perm(SG); const [T, TI] = TAB[t]; for (let j = 0; j < p; j++) KEY[j] = ri(26);
      for (let i = 0; i < 97; i++) C[i] = ord === 'avant' ? stage(T, TI, 0, SG[P[i]], KEY[i % p]) : SG[stage(T, TI, 0, P[i], KEY[i % p])]; } });
for (const w of [7, 21]) for (const t of ['std', 'kry']) for (const f of [0, 1])
  FAM.push({ name: `G6 progressive w${w} ${t} ${['Vig', 'Beau'][f]}`, excl: w === 7 ? 'E5' : 'E20 (avec masque)', gen: C => { plain(); const [T, TI] = TAB[t];
    for (let j = 0; j < w; j++) KEY[j] = ri(26); const s = 1 + ri(25);
    for (let i = 0; i < 97; i++) C[i] = stage(T, TI, f, P[i], (KEY[i % w] + s * ((i / w) | 0)) % 26); } });
for (const f of [0, 1])
  FAM.push({ name: `G6 cle interrompue par mot std ${['Vig', 'Beau'][f]}`, excl: 'E31 A (L<=12)', gen: C => { plain(); const L = 3 + ri(10);
    for (let j = 0; j < L; j++) KEY[j] = ri(26); let j = 0;
    for (let i = 0; i < 97; i++) { if (PW[i]) j = 0; C[i] = stage(STD, STD, f, P[i], KEY[j % L]); j++; } } });
FAM.push({ name: 'G7a masque puis cle anglaise std Vig', excl: 'non', gen: C => { plain(); runkey(); perm(SG); for (let i = 0; i < 97; i++) C[i] = (SG[P[i]] + KT[i]) % 26; } });
FAM.push({ name: 'G7b masque puis Beau std cle anglaise', excl: 'non', gen: C => { plain(); runkey(); perm(SG); for (let i = 0; i < 97; i++) C[i] = (KT[i] - SG[P[i]] + 26) % 26; } });
FAM.push({ name: 'G7c cle anglaise + periodique 7, std Vig', excl: 'non', gen: C => { plain(); runkey(); for (let j = 0; j < 7; j++) KEY[j] = ri(26);
  for (let i = 0; i < 97; i++) C[i] = (P[i] + KT[i] + KEY[i % 7]) % 26; } });

// ---------- table S1 ----------
const QMAX = 26, DMAX = 30;
let TABLE = null; // TABLE[q][d][m] = P(max classe >= m | d)
function buildTable() {
  const f = path.join(DIR, 'res', 's1_table.json');
  if (fs.existsSync(f)) { TABLE = JSON.parse(fs.readFileSync(f)); return; }
  const rng = makeRng(777); TABLE = [];
  const cnt = []; for (let q = 0; q <= QMAX; q++) { cnt.push([]); for (let d = 0; d <= DMAX; d++) cnt[q].push(new Float64Array(d + 2)); }
  const pos = new Int32Array(96), h = new Int32Array(27);
  for (let d = 1; d <= DMAX; d++) {
    const n = d <= 15 ? 200000 : 50000;
    for (let it = 0; it < n; it++) {
      for (let i = 0; i < 96; i++) pos[i] = i;
      for (let i = 0; i < d; i++) { const j = i + ((rng() * (96 - i)) | 0); const t = pos[i]; pos[i] = pos[j]; pos[j] = t; }
      for (let q = 2; q <= QMAX; q++) { h.fill(0, 0, q); let m = 0; for (let i = 0; i < d; i++) { const r = pos[i] % q; if (++h[r] > m) m = h[r]; } cnt[q][d][m]++; }
    }
    for (let q = 2; q <= QMAX; q++) { const a = cnt[q][d]; for (let m = d; m >= 0; m--) a[m] = a[m] + (m < d + 1 ? a[m + 1] || 0 : 0); for (let m = 0; m <= d + 1; m++) a[m] /= n; }
  }
  for (let q = 0; q <= QMAX; q++) { TABLE.push([]); for (let d = 0; d <= DMAX; d++) TABLE[q].push(Array.from(cnt[q][d])); }
  for (let q = 2; q <= QMAX; q++) TABLE[q][0] = [1, 0];
  fs.mkdirSync(path.join(DIR, 'res'), { recursive: true }); fs.writeFileSync(f, JSON.stringify(TABLE));
}

// ---------- statistiques ----------
// st[0]=S1 st[1]=S1tous st[2]=S2 st[3]=S3 st[4]=S3max st[5]=S4 st[6]=S4b st[7]=S5 st[8]=S6 st[9]=d st[10]=m7
const NS = 11;
const h676 = new Int32Array(676), h26 = new Int32Array(26), hq = new Int32Array(27), dl = new Int32Array(96);
const IDX = [[STD, STD], [KRYI, KRYI], [STD, KRYI], [KRYI, STD]]; // [index clair, index chiffré]
function stats(C, st) {
  let d = 0; for (let i = 0; i < 96; i++) if (C[i] === C[i + 1]) dl[d++] = i;
  let s1 = 1, s1t = 1, m7 = 0;
  if (d > 0) {
    for (let q = 2; q <= QMAX; q++) {
      hq.fill(0, 0, q); let m = 0; for (let i = 0; i < d; i++) { const r = dl[i] % q; if (++hq[r] > m) m = hq[r]; }
      const v = d <= DMAX ? TABLE[q][d][m] : 1;
      if (q === 7) { s1 = v; m7 = m; }
      if (v < s1t) s1t = v;
    }
  }
  h676.fill(0); let s2 = 0; for (let j = 0; j < 76; j++) { const b = C[j] * 26 + C[j + 21]; s2 += h676[b]++; }
  let s3 = 0, s3m = 0;
  for (let x = 0; x < 4; x++) { const [ip, ic] = IDX[x];
    for (let sgn = 0; sgn < 2; sgn++) { h26.fill(0); let s = 0;
      for (let j = 0; j < NK; j++) { const c = ic[C[KPOS[j]]], p = ip[KPL[j]]; const v = sgn ? (c + p) % 26 : (c - p + 26) % 26; s += h26[v]++; }
      if (x === 0 && sgn === 1) s3 = s; if (s > s3m) s3m = s; } }
  let s4 = 0; for (let i = 25; i <= 33; i++) { if ((C[i] - P0[i] + 26) % 26 === (C[i + 38] - P0[i + 38] + 26) % 26) s4++; }
  const s4b = C[27] === C[65] ? 1 : 0;
  let s5 = 0; for (let j = 0; j < NK; j++) if (C[KPOS[j]] === KPL[j]) s5++;
  const b = i => (C[i] + P0[i]) % 26; const s6 = (b(28) === b(30) && b(30) === b(31) && b(31) === b(32)) ? 1 : 0;
  st[0] = s1; st[1] = s1t; st[2] = s2; st[3] = s3; st[4] = s3m; st[5] = s4; st[6] = s4b; st[7] = s5; st[8] = s6; st[9] = d; st[10] = m7;
}
const P0 = new Uint8Array(97); for (let j = 0; j < NK; j++) P0[KPOS[j]] = KPL[j];
// événements : 0 S1,1 S1tous,2 S2,3 S3,4 S3max,5 S4,6 S4b,7 S5,8 S6,9 JA,10 JB,11 J,12 S1&S3&S4
const EV = ['S1', 'S1tous', 'S2', 'S3', 'S3max', 'S4', 'S4b', 'S5', 'S6', 'JA', 'JB', 'J', 'S1S3S4'];
const NE = EV.length;

// ---------- observations ----------
const CTRL = [['G1 p7 kry Vig', 20], ['G3c Beau std, cle iid sur 6 lettres', 20], ['G4 QIII p19', 20], ['G2 {7,19} std/std', 20]];
function observations() {
  const obs = [{ name: 'K4', c: Uint8Array.from(K4, ch => ch.charCodeAt(0) - 65) }];
  R = makeRng(424242);
  for (const [nm, n] of CTRL) { const F = FAM.find(f => f.name === nm); if (!F) throw new Error('famille ' + nm);
    for (let k = 0; k < n; k++) { const C = new Uint8Array(97); F.gen(C); obs.push({ name: 'temoin ' + nm + ' #' + k, fam: nm, c: C }); } }
  for (const o of obs) { o.st = new Float64Array(NS); stats(o.c, o.st); }
  return obs;
}
function extreme(st, o, e) {
  const t = o.st, eps = 1e-12;
  e[0] = st[0] <= t[0] + eps; e[1] = st[1] <= t[1] + eps; e[2] = st[2] >= t[2]; e[3] = st[3] >= t[3]; e[4] = st[4] >= t[4];
  e[5] = st[5] >= t[5]; e[6] = st[6] >= t[6]; e[7] = st[7] >= t[7]; e[8] = st[8] >= t[8];
  e[9] = e[0] && e[2]; e[10] = e[3] && e[5] && e[7]; e[11] = e[9] && e[10]; e[12] = e[0] && e[3] && e[5];
}
function runGen(gen, N, obs, counts) {
  const C = new Uint8Array(97), st = new Float64Array(NS), e = new Array(NE);
  for (let it = 0; it < N; it++) { gen(C); stats(C, st);
    for (let o = 0; o < obs.length; o++) { extreme(st, obs[o], e); const base = o * NE; for (let k = 0; k < NE; k++) if (e[k]) counts[base + k]++; } }
}

// ---------- main ----------
function main() {
  const a = process.argv.slice(2);
  buildTable();
  if (a[0] === 'stats') {
    const C = Uint8Array.from(K4, ch => ch.charCodeAt(0) - 65), st = new Float64Array(NS); stats(C, st);
    const qv = []; { let d = 0; for (let i = 0; i < 96; i++) if (C[i] === C[i + 1]) dl[d++] = i;
      for (let q = 2; q <= QMAX; q++) { hq.fill(0, 0, q); let m = 0; for (let i = 0; i < d; i++) { const r = dl[i] % q; if (++hq[r] > m) m = hq[r]; } qv.push(`q=${q} m=${m} P=${TABLE[q][d][m].toFixed(5)}`); } }
    const out = `K4 : d=${st[9]} m7=${st[10]} S1=${st[0]} S1tous=${st[1]} S2=${st[2]} S3=${st[3]} S3max=${st[4]} S4=${st[5]} S4b=${st[6]} S5=${st[7]} S6=${st[8]}\n` + qv.join('\n') + '\n';
    fs.writeFileSync(path.join(DIR, 'stats_k4.txt'), out); process.stdout.write(out); return;
  }
  loadCorpus();
  const obs = observations();
  fs.writeFileSync(path.join(DIR, 'res', 'obs.json'), JSON.stringify(obs.map(o => ({ name: o.name, fam: o.fam || null, st: Array.from(o.st), c: String.fromCharCode(...Array.from(o.c, x => x + 65)) }))));
  if (a[0] === 'null') {
    const N = +(a[1] || 1e7), res = {};
    R = makeRng(99);
    let counts = new Float64Array(obs.length * NE);
    runGen(C => { for (let i = 0; i < 97; i++) C[i] = ri(26); }, N, obs, counts); res.uniforme = { N, counts: Array.from(counts) };
    const k4 = obs[0].c; counts = new Float64Array(NE); const NS2 = Math.min(N, 2e6);
    runGen(C => { C.set(k4); for (let i = 96; i > 0; i--) { const j = ri(i + 1); const t = C[i]; C[i] = C[j]; C[j] = t; } }, NS2, [obs[0]], counts);
    res.melanges = { N: NS2, counts: Array.from(counts) };
    fs.writeFileSync(path.join(DIR, 'res', 'null.json'), JSON.stringify(res));
    fs.appendFileSync(path.join(DIR, 'fait_sim.txt'), 'null\n'); return;
  }
  const lo = +a[0], hi = +a[1], N = +(a[2] || 200000);
  for (let f = lo; f < hi && f < FAM.length; f++) {
    R = makeRng(1000 + f);
    const counts = new Float64Array(obs.length * NE);
    runGen(FAM[f].gen, N, obs, counts);
    fs.writeFileSync(path.join(DIR, 'res', `fam_${f}.json`), JSON.stringify({ f, name: FAM[f].name, excl: FAM[f].excl, N, counts: Array.from(counts) }));
    fs.appendFileSync(path.join(DIR, 'fait_sim.txt'), `${f} ${FAM[f].name}\n`);
  }
}
module.exports = { FAM, EV, NE, CTRL };
if (require.main === module) main();
