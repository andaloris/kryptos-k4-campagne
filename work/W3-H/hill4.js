// W3-H : Hill 4x4 (affine ou lineaire) resolu dans le sens du dechiffrement, avec les 24 lettres connues.
// X_bloc = D . Y_bloc + b (mod 26). Chaque lettre claire connue donne une equation sur UNE ligne de D,
// car le bloc chiffre est connu en entier. Resolution exacte mod 2 et mod 13, recollage par restes chinois.
// Couches K1/K2 optionnelles (Vigenere / Beaufort / Variante, cles PALIMPSEST / ABSCISSA / KRYPTOS,
// alphabet std ou KRYPTOS, toutes phases), appliquees apres Hill (externe) ou avant (interne).
const fs = require('fs');
const STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
const K4 = "OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR";
const CTRL = "INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE";
const CRIBS = [[21, "EASTNORTHEAST"], [63, "BERLINCLOCK"]];
const KEYS = ["PALIMPSEST", "ABSCISSA", "KRYPTOS"], ALPH = [STD, KA], FORMS = ["Vig", "Beau", "Var"];
const LIMIT = 200000;

// ---- quadgrammes
const Q = new Map(); let QT = 0;
for (const l of fs.readFileSync(process.argv[2] || "../W2-P4/quadgrams.txt", "utf8").split(/\r?\n/)) {
  const m = l.split(/\s+/); if (m.length >= 2 && m[0].length === 4) { const c = +m[1]; Q.set(m[0], c); QT += c; }
}
const QFLOOR = Math.log10(0.01 / QT);
function quad(s) { let t = 0, n = 0; for (let i = 0; i + 4 <= s.length; i++) { const c = Q.get(s.substr(i, 4)); t += c ? Math.log10(c / QT) : QFLOOR; n++; } return t / n; }

// ---- couches
function layerEnc(ch, i, L) { const a = L.al.indexOf(ch), k = L.al.indexOf(L.key[(i + L.ph) % L.key.length]); const y = L.f === 0 ? (a + k) % 26 : L.f === 1 ? (k - a + 26) % 26 : (a - k + 26) % 26; return L.al[y]; }
function layerDec(ch, i, L) { const y = L.al.indexOf(ch), k = L.al.indexOf(L.key[(i + L.ph) % L.key.length]); const a = L.f === 0 ? (y - k + 26) % 26 : L.f === 1 ? (k - y + 26) % 26 : (y + k) % 26; return L.al[a]; }
function layers() { const out = [{ ord: "aucune" }]; for (const ord of ["externe", "interne"]) for (let f = 0; f < 3; f++) for (const al of ALPH) for (const key of KEYS) for (let ph = 0; ph < key.length; ph++) out.push({ ord, f, al, key, ph }); return out; }
function layerName(L) { return L.ord === "aucune" ? "aucune" : L.ord + "/" + FORMS[L.f] + "/" + (L.al === STD ? "std" : "KRY") + "/" + L.key + "+" + L.ph; }

// ---- algebre
function modinv(a, q) { for (let x = 1; x < q; x++) if ((a * x) % q === 1) return x; return 0; }
function solveMod(rows, n, q) {
  const M = rows.map(r => r.map(v => ((v % q) + q) % q)); const piv = []; let rk = 0;
  for (let c = 0; c < n && rk < M.length; c++) {
    let p = -1; for (let i = rk; i < M.length; i++) if (M[i][c]) { p = i; break; }
    if (p < 0) continue;
    const t = M[rk]; M[rk] = M[p]; M[p] = t;
    const inv = modinv(M[rk][c], q); for (let j = 0; j <= n; j++) M[rk][j] = (M[rk][j] * inv) % q;
    for (let i = 0; i < M.length; i++) if (i !== rk && M[i][c]) { const f = M[i][c]; for (let j = 0; j <= n; j++) M[i][j] = (((M[i][j] - f * M[rk][j]) % q) + q) % q; }
    piv.push(c); rk++;
  }
  for (let i = rk; i < M.length; i++) if (M[i][n]) return null;
  const part = new Array(n).fill(0); piv.forEach((c, i) => { part[c] = M[i][n]; });
  const basis = []; for (let f = 0; f < n; f++) if (piv.indexOf(f) < 0) { const v = new Array(n).fill(0); v[f] = 1; piv.forEach((c, i) => { v[c] = (q - M[i][f]) % q; }); basis.push(v); }
  return { part, basis };
}
function allSol(s, q) { let L = [s.part]; for (const b of s.basis) { const N = []; for (const v of L) for (let t = 0; t < q; t++) N.push(v.map((x, j) => (x + t * b[j]) % q)); L = N; } return L; }
function det(M) { const n = M.length; if (n === 1) return M[0][0] % 26; let d = 0; for (let c = 0; c < n; c++) { const sub = M.slice(1).map(r => r.filter((_, j) => j !== c)); d += (c % 2 ? -1 : 1) * M[0][c] * det(sub); } return ((d % 26) + 26) % 26; }
function invertible(D) { const d = det(D); return d % 2 === 1 && d % 13 !== 0; }

// ---- test d'un systeme : Y = chiffre (apres retrait eventuel de la couche externe), KX = intermediaire connu
function hillTest(Y, KX, phi, Ap, Ac, affine) {
  const n = affine ? 5 : 4, nb = Math.floor((97 - phi) / 4), sols = [];
  for (let r = 0; r < 4; r++) {
    const eq = [];
    for (let i = phi + r; i < phi + 4 * nb; i += 4) if (KX[i]) { const s = i - r, row = []; for (let j = 0; j < 4; j++) row.push(Ac.indexOf(Y[s + j])); if (affine) row.push(1); row.push(Ap.indexOf(KX[i])); eq.push(row); }
    const s2 = solveMod(eq, n, 2); if (!s2) return null;
    const s13 = solveMod(eq, n, 13); if (!s13) return null;
    sols.push({ s2, s13, cnt: Math.pow(2, s2.basis.length) * Math.pow(13, s13.basis.length), f2: s2.basis.length, f13: s13.basis.length });
  }
  return { sols, nb, total: sols.reduce((a, s) => a * s.cnt, 1) };
}
// enumere les solutions, rend le meilleur clair de la zone des blocs
function best(res, Y, phi, Ap, Ac, affine, L) {
  if (res.total > LIMIT) return null;
  const nb = res.nb, rowsL = [], rowsD = [];
  for (let r = 0; r < 4; r++) {
    const a2 = allSol(res.sols[r].s2, 2), a13 = allSol(res.sols[r].s13, 13), letters = [], Ds = [];
    for (const u of a2) for (const v of a13) {
      const d = u.map((x, j) => (13 * x + 14 * v[j]) % 26), ls = [];
      for (let b = 0; b < nb; b++) { const s = phi + 4 * b; let t = affine ? d[4] : 0; for (let j = 0; j < 4; j++) t += d[j] * Ac.indexOf(Y[s + j]); ls.push(Ap[t % 26]); }
      letters.push(ls); Ds.push(d);
    }
    rowsL.push(letters); rowsD.push(Ds);
  }
  let bs = -99, bp = "", binv = false;
  for (let a = 0; a < rowsL[0].length; a++) for (let b = 0; b < rowsL[1].length; b++) for (let c = 0; c < rowsL[2].length; c++) for (let d = 0; d < rowsL[3].length; d++) {
    const pick = [rowsL[0][a], rowsL[1][b], rowsL[2][c], rowsL[3][d]]; let s = "";
    for (let k = 0; k < nb; k++) for (let r = 0; r < 4; r++) { let ch = pick[r][k]; if (L.ord === "interne") ch = layerDec(ch, phi + 4 * k + r, L); s += ch; }
    const sc = quad(s);
    if (sc > bs) { bs = sc; bp = s; binv = invertible([rowsD[0][a].slice(0, 4), rowsD[1][b].slice(0, 4), rowsD[2][c].slice(0, 4), rowsD[3][d].slice(0, 4)]); }
  }
  return { score: bs, plain: bp, inv: binv };
}
// balayage complet d'un chiffre ; rend {n, coh:[...]}
function sweep(ct, detail) {
  const KP = new Array(97).fill(null); for (const [p, w] of CRIBS) for (let j = 0; j < w.length; j++) KP[p + j] = w[j];
  let n = 0; const coh = [];
  for (const L of layers()) {
    let Y = ct, KX = KP;
    if (L.ord === "externe") Y = ct.split("").map((ch, i) => layerDec(ch, i, L)).join("");
    if (L.ord === "interne") KX = KP.map((ch, i) => ch ? layerEnc(ch, i, L) : null);
    for (let phi = 0; phi < 4; phi++) for (const Ap of ALPH) for (const Ac of ALPH) for (const affine of [true, false]) {
      n++; const res = hillTest(Y, KX, phi, Ap, Ac, affine); if (!res) continue;
      const e = { layer: layerName(L), phi, ap: Ap === STD ? "std" : "KRY", ac: Ac === STD ? "std" : "KRY", affine, total: res.total, free: res.sols.map(s => s.f2 + "/" + s.f13).join(" ") };
      if (detail) { const b = best(res, Y, phi, Ap, Ac, affine, L); if (b) { e.score = b.score; e.plain = b.plain; e.inv = b.inv; } }
      coh.push(e);
    }
  }
  return { n, coh };
}

// ---- temoins plantes
let seed = 20261213; function rnd(k) { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return Math.floor(((seed >>> 0) / 4294967296) * k); }
function plant(L, phi, Ap, Ac, affine) {
  let E; do { E = [0, 1, 2, 3].map(() => [0, 1, 2, 3].map(() => rnd(26))); } while (!invertible(E));
  const b = [0, 1, 2, 3].map(() => affine ? rnd(26) : 0), nb = Math.floor((97 - phi) / 4);
  let X = CTRL.split(""); if (L.ord === "interne") X = X.map((ch, i) => layerEnc(ch, i, L));
  const C = X.slice();
  for (let k = 0; k < nb; k++) { const s = phi + 4 * k; for (let r = 0; r < 4; r++) { let t = b[r]; for (let j = 0; j < 4; j++) t += E[r][j] * Ap.indexOf(X[s + j]); C[s + r] = Ac[t % 26]; } }
  let out = C; if (L.ord === "externe") out = C.map((ch, i) => layerEnc(ch, i, L));
  return out.join("");
}
const W = [
  { L: { ord: "aucune" }, phi: 1, Ap: STD, Ac: KA, affine: true },
  { L: { ord: "externe", f: 1, al: KA, key: "ABSCISSA", ph: 3 }, phi: 2, Ap: KA, Ac: STD, affine: true },
  { L: { ord: "interne", f: 0, al: STD, key: "PALIMPSEST", ph: 5 }, phi: 0, Ap: STD, Ac: STD, affine: false },
];
let okAll = true;
W.forEach((w, k) => {
  const ct = plant(w.L, w.phi, w.Ap, w.Ac, w.affine), r = sweep(ct, true), nb = Math.floor((97 - w.phi) / 4), want = CTRL.substr(w.phi, 4 * nb);
  const hit = r.coh.filter(e => e.plain === want);
  const exact = hit.filter(e => e.layer === layerName(w.L) && e.phi === w.phi && e.affine === w.affine);
  console.log("TEMOIN " + (k + 1) + " [" + layerName(w.L) + " phi=" + w.phi + (w.affine ? " affine" : " lineaire") + "] : " + r.n + " systemes, " + r.coh.length + " coherents, clair exact retrouve par " + hit.length + " (dont configuration plantee : " + exact.length + ")" + (exact.length ? ", note " + exact[0].score.toFixed(3) + ", solutions " + exact[0].total + ", inversible " + exact[0].inv : ""));
  if (!exact.length) okAll = false;
});
console.log(okAll ? "TEMOINS : tous retrouves" : "TEMOINS : ECHEC, ne pas lire la suite");

// ---- K4
const r = sweep(K4, true);
console.log("K4 : " + r.n + " systemes testes, " + r.coh.length + " coherents (affines : " + r.coh.filter(e => e.affine).length + ", lineaires : " + r.coh.filter(e => !e.affine).length + ")");
for (const e of r.coh) console.log("  COHERENT couche=" + e.layer + " phi=" + e.phi + " clair=" + e.ap + " chiffre=" + e.ac + (e.affine ? " affine" : " lineaire") + " libres(2/13 par ligne)=" + e.free + " solutions=" + e.total + (e.plain ? " note=" + e.score.toFixed(3) + " inversible=" + e.inv + " clair=" + e.plain : " (trop de solutions, non enumere)"));

// ---- hasard
const N = 300; let ca = 0, cl = 0;
for (let t = 0; t < N; t++) { const a = K4.split(""); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); const x = a[i]; a[i] = a[j]; a[j] = x; } const s = sweep(a.join(""), false); ca += s.coh.filter(e => e.affine).length; cl += s.coh.filter(e => !e.affine).length; }
console.log("HASARD : " + N + " chiffres melanges, coherents par chiffre en moyenne : affines " + (ca / N).toFixed(3) + ", lineaires " + (cl / N).toFixed(3));
