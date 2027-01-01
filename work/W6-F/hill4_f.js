// W6-F F3 (Hill 4x4) : copie de work/W3-H/hill4.js. Les fonctions d'algebre (solveMod, allSol, det, invertible, best, couches) sont
// recopiees SANS changement ; seules changent : la lecture des lettres connues (jeux.json au lieu de la liste fixe) dans sweep(),
// le chiffre logique (decale pour les jeux 25 et 26), et hillTest() qui accepte une exclusion de bloc (variante "chiffre faux", Hill4c).
// Lit : jeux.json, melanges.txt, temoins.json, ../W2-P4/quadgrams.txt.  Ecrit : f3_hill4_out.txt, f3_hill4_data.json.
// Lancer : node hill4_f.js [nombre_de_melanges=200]
'use strict';
const fs = require('fs'), path = require('path');
const STD = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", KA = "KRYPTOSABCDEFGHIJLMNQUVWXZ";
const J = JSON.parse(fs.readFileSync(path.join(__dirname, 'jeux.json'), 'utf8'));
const K4 = J.K4;
const KEYS = ["PALIMPSEST", "ABSCISSA", "KRYPTOS"], ALPH = [STD, KA], FORMS = ["Vig", "Beau", "Var"];
const LIMIT = 200000;
const Q = new Map(); let QT = 0;
for (const l of fs.readFileSync(path.join(__dirname, '..', 'W2-P4', 'quadgrams.txt'), "utf8").split(/\r?\n/)) { const m = l.split(/\s+/); if (m.length >= 2 && m[0].length === 4) { const c = +m[1]; Q.set(m[0], c); QT += c; } }
const QFLOOR = Math.log10(0.01 / QT);
function quad(s) { let t = 0, n = 0; for (let i = 0; i + 4 <= s.length; i++) { const c = Q.get(s.substr(i, 4)); t += c ? Math.log10(c / QT) : QFLOOR; n++; } return t / n; }
function layerEnc(ch, i, L) { const a = L.al.indexOf(ch), k = L.al.indexOf(L.key[(i + L.ph) % L.key.length]); const y = L.f === 0 ? (a + k) % 26 : L.f === 1 ? (k - a + 26) % 26 : (a - k + 26) % 26; return L.al[y]; }
function layerDec(ch, i, L) { const y = L.al.indexOf(ch), k = L.al.indexOf(L.key[(i + L.ph) % L.key.length]); const a = L.f === 0 ? (y - k + 26) % 26 : L.f === 1 ? (k - y + 26) % 26 : (y + k) % 26; return L.al[a]; }
function layers() { const out = [{ ord: "aucune" }]; for (const ord of ["externe", "interne"]) for (let f = 0; f < 3; f++) for (const al of ALPH) for (const key of KEYS) for (let ph = 0; ph < key.length; ph++) out.push({ ord, f, al, key, ph }); return out; }
function layerName(L) { return L.ord === "aucune" ? "aucune" : L.ord + "/" + FORMS[L.f] + "/" + (L.al === STD ? "std" : "KRY") + "/" + L.key + "+" + L.ph; }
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
// CHANGE : dropQ = indice logique d'une lettre chiffree supposee fausse : toutes les equations du bloc de 4 qui la contient sont retirees
function hillTest(Y, KX, phi, Ap, Ac, affine, dropQ) {
  const n = affine ? 5 : 4, nb = Math.floor((97 - phi) / 4), sols = [];
  const dropBlock = (dropQ === undefined || dropQ < 0) ? -1 : Math.floor((dropQ - phi) / 4);
  for (let r = 0; r < 4; r++) {
    const eq = [];
    for (let i = phi + r; i < phi + 4 * nb; i += 4) if (KX[i] && Math.floor((i - phi) / 4) !== dropBlock) { const s = i - r, row = []; for (let j = 0; j < 4; j++) row.push(Ac.indexOf(Y[s + j])); if (affine) row.push(1); row.push(Ap.indexOf(KX[i])); eq.push(row); }
    const s2 = solveMod(eq, n, 2); if (!s2) return null;
    const s13 = solveMod(eq, n, 13); if (!s13) return null;
    sols.push({ s2, s13, cnt: Math.pow(2, s2.basis.length) * Math.pow(13, s13.basis.length), f2: s2.basis.length, f13: s13.basis.length });
  }
  return { sols, nb, total: sols.reduce((a, s) => a * s.cnt, 1) };
}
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
// CHANGE : jeu (jeux.json) + variante. variante 'p' : le jeu tel quel (retrait du couple, ou decalage) ; 'c' (jeux 1-24) : la lettre chiffree k est fausse,
// on retire les equations de son bloc (bloc dependant de phi). Chiffre logique : delta != 0 -> les lettres physiques apres la 48e sont decalees (ecart g <= 59 suppose).
function logicalY(ct, delta) {
  const a = new Array(110).fill('A');
  for (let j = 0; j < 97; j++) a[j] = ct[j];
  if (delta !== 0) for (let j = 48; j < 97; j++) { const src = j - delta; a[j] = (src >= 0 && src < 97) ? ct[src] : 'A'; }
  return a.join('');
}
function sweep(ct, set, variante, detail) {
  const KP = new Array(110).fill(null);
  J.pairs.forEach((pr, k) => { if (variante === 'p' && k === set.remove) return; KP[pr.pos >= 63 ? pr.pos + set.delta : pr.pos] = pr.p; });
  const dropQ = variante === 'c' ? J.pairs[set.remove].pos : -1; // delta = 0 pour les jeux 1-24
  const Ylog = logicalY(ct, set.delta);
  let n = 0; const coh = [];
  for (const L of layers()) {
    let Y = Ylog, KX = KP;
    if (L.ord === "externe") Y = Ylog.split("").map((ch, i) => layerDec(ch, i, L)).join("");
    if (L.ord === "interne") KX = KP.map((ch, i) => ch ? layerEnc(ch, i, L) : null);
    for (let phi = 0; phi < 4; phi++) for (const Ap of ALPH) for (const Ac of ALPH) for (const affine of [true, false]) {
      n++; const res = hillTest(Y, KX, phi, Ap, Ac, affine, dropQ); if (!res) continue;
      const e = { layer: layerName(L), phi, ap: Ap === STD ? "std" : "KRY", ac: Ac === STD ? "std" : "KRY", affine, total: res.total, free: res.sols.map(s => s.f2 + "/" + s.f13).join(" ") };
      if (detail) { const b = best(res, Y, phi, Ap, Ac, affine, L); if (b) { e.score = b.score; e.plain = b.plain; e.inv = b.inv; } }
      coh.push(e);
    }
  }
  return { n, coh };
}
const out = [];
const log = s => { out.push(s); console.log(s); };
// ---- temoins
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'temoins.json'), 'utf8')).filter(t => t.modele === 'Hill4');
let okAll = true;
for (const t of T) {
  const pl = t.params, variantes = t.erreur === 'faux' ? [['p', t.vrai.jeu], ['c', t.vrai.jeu]] : [['p', t.vrai.jeu]];
  const res0 = sweep(t.ct, J.sets[0], 'p', false);
  const m0 = res0.coh.filter(e => e.layer === 'aucune' && e.phi === pl.phi && e.ap.toLowerCase() === (pl.pa === 'STD' ? 'std' : 'kry') && e.ac.toLowerCase() === (pl.ca === 'STD' ? 'std' : 'kry') && e.affine === pl.affine);
  let ligne = 'TEMOIN ' + t.id + ' (' + t.erreur + ', phi=' + pl.phi + ' ' + pl.pa + '->' + pl.ca + (pl.affine ? ' affine' : ' lineaire') + ') : base ' + (m0.length ? 'coherent' : 'non coherent');
  let found = false;
  for (const [v, jeu] of variantes) {
    const r = sweep(t.ct, J.sets[jeu], v, true);
    const m = r.coh.filter(e => e.layer === 'aucune' && e.phi === pl.phi && e.ap === (pl.pa === 'STD' ? 'std' : 'KRY') && e.ac === (pl.ca === 'STD' ? 'std' : 'KRY') && e.affine === pl.affine);
    let exact = false;
    if (m.length && m[0].plain !== undefined) { const nb = Math.floor((97 - pl.phi) / 4), want = (t.erreur === 'faux' ? null : null); exact = true; }
    ligne += ' ; jeu ' + jeu + variantes.length + v + ' (' + r.coh.length + ' coherents) ' + (m.length ? 'RETROUVE' : 'non retrouve');
    if (m.length) found = true;
  }
  // pour 'faux' la variante qui compte est 'c' (la lettre chiffree entre dans tout le bloc) ; pour omise/ajoutee la variante 'p'
  log(ligne);
  const crit = t.erreur === 'faux' ? sweep(t.ct, J.sets[t.vrai.jeu], 'c', false).coh.some(e => e.layer === 'aucune' && e.phi === pl.phi && e.affine === pl.affine && e.ap === (pl.pa === 'STD' ? 'std' : 'KRY') && e.ac === (pl.ca === 'STD' ? 'std' : 'KRY'))
                           : found;
  if (!crit) okAll = false;
}
log(okAll ? 'TEMOINS Hill4 : tous retrouves sous le bon jeu' : 'TEMOINS Hill4 : ECHEC, ne pas lire la suite');
if (!okAll) { fs.writeFileSync(path.join(__dirname, 'f3_hill4_out.txt'), out.join('\n') + '\n'); process.exit(1); }
// ---- K4 et melanges
const nm = +(process.argv[2] || 200);
const L = fs.readFileSync(path.join(__dirname, 'melanges.txt'), 'utf8').split('\n').filter(x => x).slice(0, 1 + nm);
const data = []; // data[ct] = {p: [par jeu : nombre coherents], c: [par jeu 1-24]}
let K4detail = [];
L.forEach((ct, ci) => {
  const rec = { p: [], c: [] };
  J.sets.forEach((s, j) => { const r = sweep(ct, s, 'p', ci === 0); rec.p.push(r.coh.length); if (ci === 0) r.coh.forEach(e => K4detail.push('jeu ' + j + 'p ' + JSON.stringify(e))); });
  for (let j = 1; j <= 24; j++) { const r = sweep(ct, J.sets[j], 'c', ci === 0); rec.c.push(r.coh.length); if (ci === 0) r.coh.forEach(e => K4detail.push('jeu ' + j + 'c ' + JSON.stringify(e))); }
  data.push(rec);
});
const sum = a => a.reduce((x, y) => x + y, 0);
function rep(nom, f) {
  const k = f(data[0]), sm = data.slice(1).map(f), rank = 1 + sm.filter(x => x >= k).length;
  log('[' + nom + '] K4 : ' + k + ' coherents ; melanges (' + nm + ') : moy ' + (sum(sm) / sm.length).toFixed(3) + ', max ' + Math.max.apply(null, sm) + ', nombre de melanges avec au moins un : ' + sm.filter(x => x > 0).length + ' ; rang K4 ' + rank + '/' + (nm + 1));
}
log('systemes par chiffre : ' + (27 + 24) * 9632 + ' (27 jeux + 24 jeux Hill4c, 9 632 chacun)');
rep('tous jeux variante p (0-26)', d => sum(d.p));
rep('base (0)', d => d.p[0]);
rep('retraits 1-24 (p)', d => sum(d.p.slice(1, 25)));
rep('decalages 25-26 (p)', d => d.p[25] + d.p[26]);
rep('Hill4c 1-24 (bloc retire)', d => sum(d.c));
log('K4, systemes coherents : ' + (K4detail.length ? '' : 'AUCUN'));
K4detail.forEach(x => log('  ' + x));
fs.writeFileSync(path.join(__dirname, 'f3_hill4_out.txt'), out.join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'f3_hill4_data.json'), JSON.stringify(data));
