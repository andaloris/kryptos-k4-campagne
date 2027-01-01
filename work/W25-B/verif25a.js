// W25-B verif25a.js : VERIFICATEUR des temoins plantes de la PARTIE 2 (code a part : n'importe ni w25b.cs ni enc25a.js ; relit temoins25a_<tag>.json et les sorties du solveur).
// Role : pour chaque temoin, recalcule INDEPENDAMMENT les positions utilisables (indices vrais, retrait a g), le nombre de verifications attendu (partie 2a : n - 1 ; partie 2b : m - max(rang mod 2, rang mod 13)),
//   la CLASSE DE CONFIGURATION du g plante (vecteur des sources gravees lues) et la compare a celle du g representatif donne par le solveur (suffixe @g<rep>) ; puis cherche le systeme plante dans la sortie.
// Usage : node work/W25-B/verif25a.js p2 <tag dp1|dm1|d0> <lot> <prefixe sortie solveur du lot (W24_LISTALL=1)> <fichier resultat>
//         node work/W25-B/verif25a.js p1 <tag dp1|dm1> <prefixe sortie solveur p1 (W24_LISTALL=1)> <fichier resultat>
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, W = path.join(D, '..');
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const mod = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync(path.join(W, 'W6-F', 'jeux.json'), 'utf8')); const pairs = J.pairs.slice().sort((a, b) => a.pos - b.pos);
const [mode, tag] = process.argv.slice(2);
const T = JSON.parse(fs.readFileSync(path.join(D, 'temoins25a_' + tag + '.json'), 'utf8'));
const xOf = (pos, delta) => (pos <= 33 ? pos : pos + delta);
// source grave du chiffre vrai d'indice z (>= 0), -1 retiree, -2 inexistante
function src(z, g, delta) { if (z < 0) return -2; let s; if (delta === 0) s = z; else if (delta === 1) { if (z < g) s = z; else if (z === g) return -1; else s = z - 1; } else s = z < g ? z : z + 1; return s >= 0 && s < 97 ? s : -2; }
function rankMod(M, p) { const A = M.map(r => r.map(x => ((x % p) + p) % p)); let r = 0; const u = A[0] ? A[0].length : 0;
  for (let c = 0; c < u && r < A.length; c++) { let piv = -1; for (let i = r; i < A.length; i++) if (A[i][c] !== 0) { piv = i; break; } if (piv < 0) continue; [A[r], A[piv]] = [A[piv], A[r]]; let inv = 1; for (let z = 1; z < p; z++) if ((A[r][c] * z) % p === 1) inv = z;
    for (let i = r + 1; i < A.length; i++) if (A[i][c] !== 0) { const f = (A[i][c] * inv) % p; for (let j = 0; j < u; j++) A[i][j] = (((A[i][j] - f * A[r][j]) % p) + p) % p; } r++; } return r; }
const res = [];
if (mode === 'p2') {
  const lot = process.argv[4], pre = process.argv[5], outf = process.argv[6];
  const lines = fs.readFileSync(pre + '_k4_v4.tsv', 'utf8').split(/\r?\n/).filter(l => l && l[0] !== '#').map(l => l.split('\t'));
  const fen = fs.readFileSync(path.join(W, 'W24-A', 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(Boolean); const fidx = new Map(); fen.forEach((w, i) => fidx.set(w, i));
  const gr = fs.readFileSync(path.join(W, 'W24-A', 'gr_flux.txt'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')); const gidx = new Map(); gr.forEach(([id, s], i) => { if (!gidx.has(s)) gidx.set(s, id); });
  let nfound = 0, ntest = 0;
  for (const w of T.filter(x => x.partie === 2 && x.lot === lot)) {
    const names = w.streams.map(s => { const sg = s.sg > 0 ? '+' : '-'; if (s.type === 'AC') return 'AC' + s.L + sg; if (s.type === 'RK') return 'RK' + fidx.get(s.win) + sg; return gidx.get(s.digits.slice(0, 97)) + sg; });
    const lags = w.streams.filter(s => s.type === 'AC').map(s => s.L).sort((a, b) => a - b); const lmax = lags.length ? lags[lags.length - 1] : 0;
    const usable = (g) => pairs.filter(p => { const x = xOf(p.pos, w.delta); return x >= lmax && lags.every(L => src(x - L, g, w.delta) >= 0); });
    const n = usable(w.g).length, vexp = n - 1;
    const sig = (g) => lags.map(L => pairs.filter(p => xOf(p.pos, w.delta) >= lmax).map(p => src(xOf(p.pos, w.delta) - L, g, w.delta)).join(',')).join('|');
    const flux = 'a' + w.a + (w.f === 0 ? 'c-p' : 'c+p'); const want = names.slice().sort().join('|');
    const mine = lines.filter(l => l[0] === w.id && l[1] === flux);
    const found = mine.find(l => l[5].replace(/@g\d+$/, '').split('|').sort().join('|') === want && (lags.length === 0 || sig(+/@g(\d+)$/.exec(l[5])[1]) === sig(w.g) || w.delta === 0));
    let verdict;
    if (vexp < 4) verdict = found ? 'ANOMALIE' : 'non testable (v attendu ' + vexp + ') ; absent de la liste, normal';
    else if (!found) verdict = 'NON RETROUVE';
    else { const cc = +found[2].slice(2), vv = +found[3].slice(2); const gm = /@g(\d+)$/.exec(found[5]); const ok = cc === w.c && vv === vexp; verdict = (ok ? 'RETROUVE' : 'ECART') + ' : c ' + cc + '/' + w.c + ' v ' + vv + '/' + vexp + (gm ? ' ; g plante ' + w.g + ' g rep ' + gm[1] + ' (meme classe)' : '') + ' ; ' + mine.length + ' coherents de ce flux pour ce texte'; if (ok) nfound++; }
    if (vexp >= 6) ntest++;
    res.push(w.id + '\t' + lot + ' ' + flux + ' c=' + w.c + ' g=' + w.g + ' ' + want + '\tv_attendu=' + vexp + ' (n=' + n + ', retraits ' + (pairs.filter(p => xOf(p.pos, w.delta) >= lmax).length - n) + ')\t' + verdict);
  }
  res.push('TOTAL lot ' + lot + ' ' + tag + ' : retrouves a v attendu ' + nfound + ' ; temoins a v attendu >= 6 : ' + ntest);
} else if (mode === 'p1') {
  const pre = process.argv[4], outf = process.argv[5];
  const hits = fs.readFileSync(pre + '_hits.tsv', 'utf8').split(/\r?\n/).filter(Boolean).slice(1).map(l => l.split('\t'));
  let nfound = 0, nexp = 0;
  for (const w of T.filter(x => x.partie === 1)) {
    const A = ALPH[w.a], pr = w.params, N = w.N, delta = w.delta, form = w.form;
    const ct = w.chiffre; const KX = new Map(); for (const p of pairs) KX.set(xOf(p.pos, delta), p);
    const isK = i => KX.has(i), Pa = i => A.indexOf(KX.get(i).p), Cg = (z, g) => { const s = src(z, g, delta); return s < 0 ? null : A.indexOf(ct[s]); };
    const kOf = i => { const p = KX.get(i); const c = A.indexOf(ct[p.pos]); return w.f === 0 ? mod(c - Pa(i)) : mod(c + Pa(i)); };
    const xok = (i, L) => i - L >= 0 && (N === 'C' || isK(i - L));
    const usesC = form === 'F4' || N === 'C'; const Lc = form === 'F4' ? pr.L1 : pr.L;
    const struct = []; // indices vrais des equations structurelles
    for (let i = 1; i < 97; i++) { if (!isK(i)) continue; let ok = false;
      switch (form) { case 'F1': case 'R0': case 'F5': ok = isK(i - 1) && xok(i, pr.L); break; case 'F2': ok = i >= 2 && isK(i - 1) && isK(i - 2) && xok(i, pr.L); break; case 'F3': ok = i - pr.m >= 0 && isK(i - pr.m) && xok(i, pr.L); break; case 'F4': ok = isK(i - 1) && i - pr.L1 >= 0 && i - pr.L2 >= 0 && isK(i - pr.L2); break; }
      if (ok) struct.push(i); }
    const sigOf = g => usesC ? struct.map(i => src(i - Lc, g, delta)).join(',') : '';
    const eqsAt = g => usesC ? struct.filter(i => src(i - Lc, g, delta) >= 0) : struct;
    const eqs = eqsAt(w.g), rows = [], rhs = [];
    for (const i of eqs) { let r; const x = (ii, L) => N === 'C' ? Cg(ii - L, w.g) : Pa(ii - L);
      switch (form) { case 'F1': r = [kOf(i - 1), x(i, pr.L), 1]; break; case 'R0': r = [x(i, pr.L), 1]; break; case 'F2': r = [kOf(i - 1), kOf(i - 2), x(i, pr.L), 1]; break; case 'F3': r = [kOf(i - pr.m), x(i, pr.L), 1]; break; case 'F4': r = [kOf(i - 1), Cg(i - pr.L1, w.g), Pa(i - pr.L2), 1]; break; case 'F5': r = [kOf(i - 1), x(i, pr.L), i % 26, 1]; break; }
      rows.push(r); rhs.push(kOf(i)); }
    const m = rows.length, r2 = m ? rankMod(rows, 2) : 0, r13 = m ? rankMod(rows, 13) : 0, vexp = m >= 4 ? m - Math.max(r2, r13) : -1;
    const base = form === 'F3' ? 'F3(m' + pr.m + ',L' + pr.L + ',' + N + ')' : form === 'F4' ? 'F4(L1=' + pr.L1 + ',L2=' + pr.L2 + ')' : (form === 'R0' ? 'F1' : form) + '(L' + pr.L + ',' + N + ')';
    const flux = 'a' + w.a + (w.f === 0 ? 'c-p' : 'c+p'); const planted = form === 'R0' ? '(' + w.coef[1] + ',' + w.coef[2] + ')' : '(' + w.coef.join(',') + ')';
    const cand = hits.filter(h => h[0] === w.id && h[1] === form && h[3] === flux && h[2].replace(/@g\d+$/, '') === base);
    const line = cand.find(h => { const gm = /@g(\d+)$/.exec(h[2]); return !usesC || (gm && sigOf(+gm[1]) === sigOf(w.g)); });
    let verdict;
    if (vexp < 4) verdict = line ? 'ANOMALIE (liste alors que v attendu < 4)' : 'non testable (m=' + m + ', v attendu ' + vexp + ') ; absent de la liste, normal';
    else if (!line) verdict = 'NON RETROUVE';
    else { nexp++; const ms = +line[4], vs = +line[7], nsol = +line[8], sols = line[11]; const okm = ms === m && vs === vexp, okp = sols.includes(planted) || nsol > 12; if (okm && okp) nfound++; const gm = /@g(\d+)$/.exec(line[2]);
      verdict = (okm && okp ? 'RETROUVE' : 'ECART') + ' : m ' + ms + '/' + m + ' v ' + vs + '/' + vexp + ' nsol ' + nsol + ' (' + line[10] + ', nondeg ' + line[9] + ') solution plantee ' + (sols.includes(planted) ? 'presente' : 'absente') + (gm ? ' ; g plante ' + w.g + ' g rep ' + gm[1] + ' (meme classe)' : ''); }
    res.push(w.id + '\t' + form + ' ' + base + ' ' + flux + ' g=' + w.g + ' coef ' + planted + '\tm=' + m + ' (struct ' + struct.length + ') r2=' + r2 + ' r13=' + r13 + ' v_attendu=' + vexp + '\t' + verdict);
  }
  res.push('TOTAL partie 1 ' + tag + ' : retrouves ' + nfound + ' sur ' + nexp + ' temoins testables (v attendu >= 4)');
}
const outf = process.argv[mode === 'p1' ? 5 : 6]; fs.writeFileSync(outf, res.join('\n') + '\n'); console.log(res.join('\n'));
