// W24-A verif24.js : VERIFICATEUR des temoins plantes (code a part : n'importe ni w24a.cs ni chiffreur24.js ; relit temoins_p1.json / temoins_p2.json et les sorties du solveur).
// Role : pour chaque temoin, recalcule INDEPENDAMMENT le nombre d'equations m, le rang (mod 2 et mod 13) et v attendus, puis cherche le systeme plante dans la sortie du solveur.
// Usage : node work/W24-A/verif24.js p1 <prefixe sortie solveur p1> <fichier resultat>
//         node work/W24-A/verif24.js p2 <lot> <prefixe sortie solveur du lot> <fichier resultat>      (lit <prefixe>_k4_v4.tsv, produit avec W24_LISTALL=1)
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname, W = path.join(D, '..');
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const mod = x => ((x % 26) + 26) % 26;
const J = JSON.parse(fs.readFileSync(path.join(W, 'W6-F', 'jeux.json'), 'utf8')); const Kp = J.pairs.map(q => q.pos).sort((a, b) => a - b); const isK = new Array(97).fill(false); for (const p of Kp) isK[p] = true;
const mode = process.argv[2];
function rankMod(M, p) { // M : tableau de lignes ; elimination de Gauss dans Z_p (p premier)
  const A = M.map(r => r.map(x => ((x % p) + p) % p)); let r = 0; const u = A[0] ? A[0].length : 0;
  for (let c = 0; c < u && r < A.length; c++) {
    let piv = -1; for (let i = r; i < A.length; i++) if (A[i][c] !== 0) { piv = i; break; } if (piv < 0) continue;
    [A[r], A[piv]] = [A[piv], A[r]]; let inv = 1; for (let z = 1; z < p; z++) if ((A[r][c] * z) % p === 1) inv = z;
    for (let i = r + 1; i < A.length; i++) if (A[i][c] !== 0) { const f = (A[i][c] * inv) % p; for (let j = 0; j < u; j++) A[i][j] = (((A[i][j] - f * A[r][j]) % p) + p) % p; }
    r++;
  }
  return r;
}
const res = [];
if (mode === 'p1') {
  const T = JSON.parse(fs.readFileSync(path.join(D, 'temoins_p1.json'), 'utf8'));
  const hits = fs.readFileSync(process.argv[3] + '_hits.tsv', 'utf8').split(/\r?\n/).filter(Boolean).slice(1).map(l => l.split('\t'));
  for (const w of T) {
    const A = ALPH[w.a], P = clairs(w.clair), Pa = [...P].map(ch => A.indexOf(ch)), Ca = [...w.chiffre].map(ch => A.indexOf(ch)), k = w.k;
    const pr = w.params, N = w.N; const xv = (i, L) => N === 'C' ? Ca[i - L] : Pa[i - L]; const xok = (i, L) => i - L >= 0 && (N === 'C' || isK[i - L]);
    const rows = [], rhs = []; let name;
    for (let i = 1; i < 97; i++) {
      if (!isK[i]) continue; let r = null;
      switch (w.form) {
        case 'F1': case 'R0': if (isK[i - 1] && xok(i, pr.L)) r = w.form === 'R0' ? [xv(i, pr.L), 1] : [k[i - 1], xv(i, pr.L), 1]; break;
        case 'F2': if (i >= 2 && isK[i - 1] && isK[i - 2] && xok(i, pr.L)) r = [k[i - 1], k[i - 2], xv(i, pr.L), 1]; break;
        case 'F3': if (i - pr.m >= 0 && isK[i - pr.m] && xok(i, pr.L)) r = [k[i - pr.m], xv(i, pr.L), 1]; break;
        case 'F4': if (isK[i - 1] && i - pr.L1 >= 0 && i - pr.L2 >= 0 && isK[i - pr.L2]) r = [k[i - 1], Ca[i - pr.L1], Pa[i - pr.L2], 1]; break;
        case 'F5': if (isK[i - 1] && xok(i, pr.L)) r = [k[i - 1], xv(i, pr.L), i % 26, 1]; break;
      }
      if (r) { rows.push(r); rhs.push(k[i]); }
    }
    const m = rows.length, r2 = m ? rankMod(rows, 2) : 0, r13 = m ? rankMod(rows, 13) : 0, vexp = m - Math.max(r2, r13);
    const cn = w.form === 'F3' ? 'F3(m' + pr.m + ',L' + pr.L + ',' + N + ')' : w.form === 'F4' ? 'F4(L1=' + pr.L1 + ',L2=' + pr.L2 + ')' : (w.form === 'R0' ? 'F1' : w.form) + '(L' + pr.L + ',' + N + ')';
    const flux = 'a' + w.a + (w.f === 0 ? 'c-p' : 'c+p'); const planted = w.form === 'R0' ? '(' + w.coef[1] + ',' + w.coef[2] + ')' : '(' + w.coef.join(',') + ')'; const fm = w.form;
    const line = hits.find(h => h[0] === w.id && h[1] === fm && h[2] === cn && h[3] === flux);
    let verdict;
    if (vexp < 4) verdict = line ? 'ANOMALIE (liste alors que v attendu < 4)' : 'non testable (v attendu ' + vexp + ') ; absent de la liste, normal';
    else if (!line) verdict = 'NON RETROUVE';
    else { const ms = +line[4], vs = +line[7], nsol = +line[8], sols = line[11]; const okm = ms === m && vs === vexp, okp = sols.includes(planted) || nsol > 12; verdict = (okm && okp ? 'RETROUVE' : 'ECART') + ' : m ' + ms + '/' + m + ' v ' + vs + '/' + vexp + ' nsol ' + nsol + ' (' + line[10] + ', nondeg ' + line[9] + ') solution plantee ' + (sols.includes(planted) ? 'presente' : 'absente'); }
    res.push(w.id + '\t' + fm + ' ' + cn + ' ' + flux + ' coef ' + planted + '\tm=' + m + ' r2=' + r2 + ' r13=' + r13 + ' v_attendu=' + vexp + '\t' + verdict);
  }
} else if (mode === 'p2') {
  const lot = process.argv[3], T = JSON.parse(fs.readFileSync(path.join(D, 'temoins_p2.json'), 'utf8')).filter(w => w.lot === lot);
  const lines = fs.readFileSync(process.argv[4] + '_k4_v4.tsv', 'utf8').split(/\r?\n/).filter(l => l && l[0] !== '#').map(l => l.split('\t'));
  const fen = fs.readFileSync(path.join(D, 'fenetres.txt'), 'utf8').split(/\r?\n/).filter(Boolean); const fidx = new Map(); fen.forEach((w, i) => fidx.set(w, i));
  const gr = fs.readFileSync(path.join(D, 'gr_flux.txt'), 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('\t')); const gidx = new Map(); gr.forEach(([id, s], i) => { if (!gidx.has(s)) gidx.set(s, id); });
  for (const w of T) {
    const names = w.streams.map(s => { const sg = s.sg > 0 ? '+' : '-'; if (s.type === 'AC') return 'AC' + s.L + sg; if (s.type === 'RK') return 'RK' + fidx.get(s.win) + sg; return gidx.get(s.digits) + sg; });
    const lmax = Math.max(0, ...w.streams.filter(s => s.type === 'AC').map(s => s.L)); const n = Kp.filter(p => p >= lmax).length, vexp = n - 1;
    const flux = 'a' + w.a + (w.f === 0 ? 'c-p' : 'c+p'); const want = names.slice().sort().join('|');
    const mine = lines.filter(l => l[0] === w.id && l[1] === flux);
    const found = mine.find(l => l[5].split('|').sort().join('|') === want);
    let verdict;
    if (vexp < 4) verdict = found ? 'ANOMALIE' : 'non testable (v attendu ' + vexp + ') ; absent de la liste, normal';
    else if (!found) verdict = 'NON RETROUVE';
    else { const cc = +found[2].slice(2), vv = +found[3].slice(2); verdict = (cc === w.c && vv === vexp ? 'RETROUVE' : 'ECART') + ' : c ' + cc + '/' + w.c + ' v ' + vv + '/' + vexp + ' ; ' + mine.length + ' coherents de ce flux pour ce texte'; }
    res.push(w.id + '\t' + lot + ' ' + flux + ' c=' + w.c + ' ' + want + '\tv_attendu=' + vexp + ' (n=' + n + ')\t' + verdict);
  }
}
function clairs(ic) { const c = fs.readFileSync(path.join(W, 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean); c.push('THEMESSAGEISHIDDENFAR' + 'EASTNORTHEAST' + 'OFTHEOLDTOWERWHEREWEMETATNOON' + 'BERLINCLOCK' + 'STRUCKMIDNIGHTONTHEWALL'); return c[ic]; }
const outf = process.argv[mode === 'p1' ? 4 : 5]; fs.writeFileSync(outf, res.join('\n') + '\n'); console.log(res.join('\n'));
