'use strict';
// lin26.js (W17-C) : moteur exact "systeme lineaire mod 26 avec inconnues nu (masque, doit etre INJECTIF) + inconnues libres (cles)".
// Ce que ca fait : decide s'il existe une solution du systeme  sum coef*x = rhs (mod 26)  dont les nnu premieres inconnues sont deux a deux
//   distinctes (masque injectif ; les inconnues suivantes, les cles, sont libres). Methode : CRT, Gauss-Jordan sur GF(13) et GF(2).
//   On enumere les solutions mod 13 (13^d13 <= budget) ; pour chaque une, les nu egaux mod 13 doivent etre par paires et de parite
//   differente : ce sont des equations lineaires sur GF(2) ajoutees au systeme mod 2 (coherence testee par elimination).
//   Jauge optionnelle : nu_0 = 0 (le systeme est invariant par decalage de tous les nu, cles ajustees).
//   Si 13^d13 > budget : renvoie {cons:true, resolved:false} (coherence lineaire seule : test necessaire, signale).
// Usage : bibliotheque. decide(nv, nnu, eqs, gauge, budget) ; eqs = [{c:[[var,coef],...], r:rhs}] ; renvoie {cons, resolved, rank13, d13}.
const INV = { 13: [0, 1, 7, 9, 10, 8, 11, 2, 5, 3, 4, 6, 12], 2: [0, 1] };
function rref(q, rows, nv) { // rows : tableaux Int32Array(nv+1) deja reduits mod q ; modifie sur place ; renvoie {ok, rank, piv}
  const inv = INV[q]; let rk = 0; const piv = [];
  for (let c = 0; c < nv && rk < rows.length; c++) {
    let p = -1; for (let r = rk; r < rows.length; r++) if (rows[r][c]) { p = r; break; }
    if (p < 0) continue; const t = rows[p]; rows[p] = rows[rk]; rows[rk] = t;
    const iv = inv[rows[rk][c]]; for (let j = c; j <= nv; j++) rows[rk][j] = (rows[rk][j] * iv) % q;
    for (let r = 0; r < rows.length; r++) if (r !== rk && rows[r][c]) { const f = rows[r][c]; for (let j = c; j <= nv; j++) rows[r][j] = ((rows[r][j] - f * rows[rk][j]) % q + q) % q; }
    piv.push(c); rk++;
  }
  let ok = true; for (let r = rk; r < rows.length; r++) if (rows[r][nv] % q) ok = false;
  return { ok, rank: rk, piv };
}
const mk = (q, nv, eqs, gauge) => { const rows = []; for (const e of eqs) { const r = new Int32Array(nv + 1); for (const [v, c] of e.c) r[v] = (((r[v] + c) % q) + q) % q; r[nv] = ((e.r % q) + q) % q; rows.push(r); }
  if (gauge) { const r = new Int32Array(nv + 1); r[0] = 1; rows.push(r); } return rows; };
function decide(nv, nnu, eqs, gauge, budget) {
  const rank13 = (() => { const R = mk(13, nv, eqs, false); return rref(13, R, nv).rank; })();
  const R13 = mk(13, nv, eqs, gauge), R2 = mk(2, nv, eqs, gauge);
  const a13 = rref(13, R13, nv), a2 = rref(2, R2, nv);
  if (!a13.ok || !a2.ok) return { cons: false, resolved: true, rank13, d13: nv - a13.rank };
  const pivSet = new Set(a13.piv); const free13 = []; for (let c = 0; c < nv; c++) if (!pivSet.has(c)) free13.push(c);
  const d13 = free13.length; let total = 1; for (let i = 0; i < d13; i++) { total *= 13; if (total > budget) return { cons: true, resolved: false, rank13, d13 }; }
  // GF(2) : x_v = const + somme (bits des colonnes libres) ; BigInt
  const pivSet2 = new Set(a2.piv); const free2 = []; for (let c = 0; c < nv; c++) if (!pivSet2.has(c)) free2.push(c);
  const fidx2 = new Map(free2.map((c, i) => [c, i]));
  const m2 = new Array(nv), k2 = new Array(nv);
  for (let c = 0; c < nv; c++) { if (!pivSet2.has(c)) { m2[c] = 1n << BigInt(fidx2.get(c)); k2[c] = 0; } }
  for (let r = 0; r < a2.rank; r++) { const pc = a2.piv[r]; let m = 0n; for (const f of free2) if (R2[r][f]) m |= 1n << BigInt(fidx2.get(f)); m2[pc] = m; k2[pc] = R2[r][nv]; }
  const val = new Int32Array(nv); const fv = new Int32Array(d13);
  for (let it = 0; it < total; it++) {
    let x = it; for (let j = 0; j < d13; j++) { fv[j] = x % 13; x = (x / 13) | 0; val[free13[j]] = fv[j]; }
    for (let r = 0; r < a13.rank; r++) { let s = R13[r][nv]; for (let j = 0; j < d13; j++) s -= R13[r][free13[j]] * fv[j]; val[a13.piv[r]] = ((s % 13) + 13) % 13; }
    // classes de nu egaux mod 13
    const byVal = new Array(13); let bad = false;
    for (let v = 0; v < nnu; v++) { const g = byVal[val[v]] || (byVal[val[v]] = []); g.push(v); if (g.length > 2) { bad = true; break; } }
    if (bad) continue;
    const basis = new Map(); let ok = true;
    for (let z = 0; z < 13 && ok; z++) { const g = byVal[z]; if (!g || g.length < 2) continue;
      let m = m2[g[0]] ^ m2[g[1]], rhs = 1 ^ k2[g[0]] ^ k2[g[1]];
      while (m !== 0n) { const hb = m.toString(2).length - 1; const b = basis.get(hb); if (!b) { basis.set(hb, [m, rhs]); break; } m ^= b[0]; rhs ^= b[1]; }
      if (m === 0n && rhs === 1) ok = false; }
    if (ok) return { cons: true, resolved: true, rank13, d13 };
  }
  return { cons: false, resolved: true, rank13, d13 };
}
module.exports = { decide };
