// But : familles de tests de coherence exacte sur UN bloc de lettres connues de K4 (W7-H).
// Entrees : un chiffre de 97 lettres, un bloc {start,len,plain}. Sorties : liste d'etiquettes {g,d,nc}.
// Date : 14/12/2026. Voir plan.md.
'use strict';
const fs = require('fs');
const path = require('path');
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const KR = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const AL = { S: STD, K: KR };
const IDX = {};
for (const k of ['S', 'K']) { IDX[k] = {}; for (let i = 0; i < 26; i++) IDX[k][AL[k][i]] = i; }
const BLOCKS = [
  { name: 'B1', start: 21, plain: 'EASTNORTHEAST' },
  { name: 'B2', start: 63, plain: 'BERLINCLOCK' },
];
for (const b of BLOCKS) b.n = b.plain.length;
const FLUX = [];
for (const aP of 'SK') for (const aC of 'SK') for (const f of '-+') FLUX.push(aP + aC + f);
const mod = (x, m) => ((x % m) + m) % m;

function knownPlain() { // 97 cases, null si inconnu
  const P = new Array(97).fill(null);
  for (const b of BLOCKS) for (let i = 0; i < b.n; i++) P[b.start + i] = b.plain[i];
  return P;
}
// decalages s_i pour un flux
function shifts(C, blk, fx) {
  const s = new Array(blk.n);
  for (let i = 0; i < blk.n; i++) {
    const ip = IDX[fx[0]][blk.plain[i]], ic = IDX[fx[1]][C[blk.start + i]];
    s[i] = fx[2] === '-' ? mod(ic - ip, 26) : mod(ic + ip, 26);
  }
  return s;
}

function famA(C, blk, out) {
  for (const fx of FLUX) {
    const s = shifts(C, blk, fx);
    for (let p = 1; p <= blk.n - 2; p++) {
      let ok = true;
      for (let i = p; i < blk.n; i++) if (s[i] !== s[i - p]) { ok = false; break; }
      if (ok) out.push({ g: `a|${fx}|p${p}`, d: '', nc: blk.n - p });
    }
  }
}
function famB(C, blk, out) {
  for (let p = 1; p <= 6; p++) {
    const f = [], r = [];
    for (let c = 0; c < p; c++) { f.push(new Array(26).fill(-1)); r.push(new Array(26).fill(-1)); }
    let ok = true;
    for (let i = 0; i < blk.n && ok; i++) {
      const c = i % p, a = IDX.S[blk.plain[i]], b = IDX.S[C[blk.start + i]];
      if (f[c][a] === -1) f[c][a] = b; else if (f[c][a] !== b) ok = false;
      if (r[c][b] === -1) r[c][b] = a; else if (r[c][b] !== a) ok = false;
    }
    if (ok) out.push({ g: `b|p${p}`, d: '', nc: 99 });
  }
}
function famC(C, blk, out) {
  const P = knownPlain();
  for (const fx of FLUX) {
    const s = shifts(C, blk, fx);
    // par le chiffre : voisin = lettre chiffree i-L (indexee dans l'alphabet chiffre), L 1..96
    for (let L = 1; L <= 96; L++) {
      let cnt = 0, same0 = true, cst = null, same = true;
      for (let i = 0; i < blk.n; i++) {
        const gi = blk.start + i - L; if (gi < 0) continue;
        const dlt = mod(s[i] - IDX[fx[1]][C[gi]], 26);
        cnt++; if (dlt !== 0) same0 = false;
        if (cst === null) cst = dlt; else if (dlt !== cst) same = false;
      }
      if (cnt >= 4 && same0) out.push({ g: `c-ct|${fx}|L${L}|c0`, d: '', nc: cnt });
      if (cnt >= 5 && same) out.push({ g: `c-ct|${fx}|L${L}|cfree`, d: 'c=' + cst, nc: cnt - 1 });
    }
    // par le clair, dans le bloc seulement, L 1..n-2
    for (let L = 1; L <= blk.n - 2; L++) {
      let cnt = 0, same0 = true, cst = null, same = true;
      for (let i = L; i < blk.n; i++) {
        const dlt = mod(s[i] - IDX[fx[0]][blk.plain[i - L]], 26);
        cnt++; if (dlt !== 0) same0 = false;
        if (cst === null) cst = dlt; else if (dlt !== cst) same = false;
      }
      if (cnt >= 4 && same0) out.push({ g: `c-pt|${fx}|L${L}|c0`, d: '', nc: cnt });
      if (cnt >= 5 && same) out.push({ g: `c-pt|${fx}|L${L}|cfree`, d: 'c=' + cst, nc: cnt - 1 });
    }
  }
}
function famD(C, blk, out) {
  for (const fx of FLUX) {
    const s = shifts(C, blk, fx);
    for (let p = 1; p <= 6; p++) {
      for (let d = 1; d <= 25; d++) {
        // forme 1 : lignes de p, phase ph
        for (let ph = 0; ph < p; ph++) {
          const v = new Array(p).fill(-1); let ok = true, used = 0;
          for (let i = 0; i < blk.n && ok; i++) {
            const j = i + ph, c = j % p, row = Math.floor(j / p);
            const t = mod(s[i] - d * row, 26);
            if (v[c] === -1) { v[c] = t; used++; } else if (v[c] !== t) ok = false;
          }
          if (ok) out.push({ g: `d1|${fx}|p${p}|ph${ph}|d${d}`, d: '', nc: blk.n - used });
        }
        // forme 2 : d*i
        const v = new Array(p).fill(-1); let ok = true, used = 0;
        for (let i = 0; i < blk.n && ok; i++) {
          const c = i % p, t = mod(s[i] - d * i, 26);
          if (v[c] === -1) { v[c] = t; used++; } else if (v[c] !== t) ok = false;
        }
        if (ok) out.push({ g: `d2|${fx}|p${p}|d${d}`, d: '', nc: blk.n - used });
      }
    }
  }
}
// fenetre cyclique minimale + nb de valeurs distinctes
function windowOf(s) {
  const set = [...new Set(s)].sort((a, b) => a - b);
  if (set.length === 1) return { w: 1, dist: 1 };
  let maxgap = 0;
  for (let i = 0; i < set.length; i++) {
    const nxt = i + 1 < set.length ? set[i + 1] : set[0] + 26;
    maxgap = Math.max(maxgap, nxt - set[i]);
  }
  return { w: 26 - maxgap + 1, dist: set.length };
}
function famE(C, blk, out, info) {
  for (const fx of FLUX) {
    const s = shifts(C, blk, fx);
    const { w, dist } = windowOf(s);
    if (info) info[fx] = { w, dist };
    if (w <= 10) out.push({ g: `e|${fx}`, d: `w=${w},dist=${dist}`, nc: 99 });
  }
}
function famF(C, blk, out) {
  for (const fx of FLUX) {
    const s = shifts(C, blk, fx);
    if (!s.every(x => x <= 9)) continue;
    for (let rule = 1; rule <= 2; rule++) {
      for (let L = 2; L <= 6; L++) {
        let ok = true;
        for (let i = L; i < blk.n && ok; i++) {
          const e = rule === 1 ? (s[i - L] + s[i - L + 1]) % 10 : (s[i - 1] + s[i - L]) % 10;
          if (e !== s[i]) ok = false;
        }
        if (ok) out.push({ g: `f|${fx}|r${rule}|L${L}`, d: '', nc: blk.n - L });
      }
    }
  }
}
let ALPHS = null;
function loadAlph() {
  if (ALPHS) return ALPHS;
  const t = fs.readFileSync(path.join(__dirname, '..', 'W3-P7', 'alphabets.txt'), 'utf8').split(/\r?\n/).filter(x => x);
  ALPHS = t.map(l => { const [kw, al] = l.split(/\s+/); const ix = new Uint8Array(128); for (let i = 0; i < 26; i++) ix[al.charCodeAt(i)] = i; return { kw, al, ix }; });
  return ALPHS;
}
const STDIX = new Uint8Array(128); for (let i = 0; i < 26; i++) STDIX[65 + i] = i;
function famG(C, blk, out) {
  const A = loadAlph(), n = blk.n;
  const pc = new Uint8Array(n), cc = new Uint8Array(n);
  for (let i = 0; i < n; i++) { pc[i] = blk.plain.charCodeAt(i); cc[i] = C.charCodeAt(blk.start + i); }
  const s = new Int8Array(n);
  for (let ai = 0; ai < A.length; ai++) {
    const ix = A[ai].ix;
    for (let m = 1; m <= 3; m++) {
      const xp = m === 3 ? STDIX : ix, xc = m === 2 ? STDIX : ix;
      for (const form of '-+') {
        for (let i = 0; i < n; i++) {
          const a = xp[pc[i]], b = xc[cc[i]];
          s[i] = form === '-' ? (b - a + 26) % 26 : (a + b) % 26;
        }
        for (let p = 1; p <= 5; p++) {
          let ok = true;
          for (let i = p; i < n; i++) if (s[i] !== s[i - p]) { ok = false; break; }
          if (ok) out.push({ g: `g|M${m}|${form}|p${p}`, d: A[ai].kw, nc: n - p });
        }
      }
    }
  }
}
const FAMS = { a: famA, b: famB, c: famC, d: famD, e: famE, f: famF, g: famG };
module.exports = { STD, KR, AL, IDX, BLOCKS, FLUX, FAMS, knownPlain, shifts, windowOf, loadAlph, mod };
