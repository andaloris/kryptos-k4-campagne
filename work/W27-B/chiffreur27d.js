// W27-B chiffreur27d.js : CHIFFREUR de temoins de la partie 2 (D7 : une cle libre + deux flux, trois etages sur tableaux differents), ECRIT A PART du solveur (n'importe pas w27d.cs, ne lit aucun de ses fichiers).
// Hypothese chiffree (plan.md, partie 2) : etage s = 0,1,2 : sortie = T_s[ e*rang(entree) + add ] ; cle : e = ek, add = key[i mod p] ; flux : forme V (e,sw)=(+1,+1), W (+1,-1), B (-1,+1), add = sw*x_i ;
//   x_i : AC(L) rang dans T_s de C_{i-L} (i < L : amorce quelconque) ; AP(L) rang de p_{i-L} ; RK(win) rang de win[i] ; GR chiffre g_i. Le flux A est a l'etage non-cle le plus bas, B au plus haut. Tableau 'S' = std, 'K' = KRYPTOS.
// Fournit : encrypt(spec) -> chiffre de 97 lettres ; expectedV(spec) : verifications attendues (equations utilisables - classes touchees, calcul a part) ; gromarkList() : la liste des 221 082 flux (meme ordre que le plan).
// Usage : module. Sorties : aucune. (Le fichier temoins27d.js l'utilise pour ecrire les temoins.)
'use strict';
const AL = { S: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', K: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
const FORMS = { V: [1, 1], W: [1, -1], B: [-1, 1] };
const mod = (x, m) => ((x % m) + m) % m;
const KNOWNPOS = []; for (let i = 21; i <= 33; i++) KNOWNPOS.push(i); for (let i = 63; i <= 73; i++) KNOWNPOS.push(i);
function gromark(rule, primer, n) { const g = primer.slice(), Lp = primer.length; while (g.length < n) { const m = g.length; g.push(rule === 1 ? (g[m - Lp] + g[m - Lp + 1]) % 10 : (g[m - 1] + g[m - Lp]) % 10); } return g; }
function gromarkList() { const seen = new Set(), rows = []; for (const rule of [1, 2]) for (let Lp = 2; Lp <= 5; Lp++) for (let z = 0; z < Math.pow(10, Lp); z++) { const pr = []; let q = z; for (let i = 0; i < Lp; i++) { pr.unshift(q % 10); q = Math.floor(q / 10); } const g = gromark(rule, pr, 97), k = g.join(''); if (seen.has(k)) continue; seen.add(k); rows.push({ rule, primer: pr, g }); } return rows; }
function stageKinds(kp) { return kp === 0 ? ['key', 'A', 'B'] : kp === 1 ? ['A', 'key', 'B'] : ['A', 'B', 'key']; }
function encrypt(spec) {
  const kinds = stageKinds(spec.kp), n = 97, P = spec.plain, C = new Array(n);
  const strm = { A: spec.A, B: spec.B }, form = { A: spec.fA, B: spec.fB };
  for (let i = 0; i < n; i++) {
    let L = P[i];
    for (let s = 0; s < 3; s++) {
      const al = AL[spec.tabs[s]], r = al.indexOf(L); let e, add;
      if (kinds[s] === 'key') { e = spec.ek; add = spec.key[i % spec.p]; }
      else {
        const st = strm[kinds[s]], [ew, sw] = FORMS[form[kinds[s]]]; let x;
        if (st.type === 'AC') x = i >= st.L ? al.indexOf(C[i - st.L]) : st.amorce[i];
        else if (st.type === 'AP') x = i >= st.L ? al.indexOf(P[i - st.L]) : st.amorce[i];
        else if (st.type === 'RK') x = al.indexOf(st.win[i]);
        else x = st.g[i];
        e = ew; add = sw * x;
      }
      L = al[mod(e * r + add, 26)];
    }
    C[i] = L;
  }
  return C.join('');
}
// verifications attendues : equations utilisables (positions connues dont les sources AC/AP existent) - classes (i mod p) touchees
function expectedV(spec) {
  const ok = pos => [spec.A, spec.B].every(st => st.type === 'AC' ? pos >= st.L : st.type === 'AP' ? (pos - st.L >= 0 && KNOWNPOS.includes(pos - st.L)) : true);
  const eqs = KNOWNPOS.filter(ok), classes = new Set(eqs.map(x => x % spec.p));
  return eqs.length - classes.size;
}
function variantName(spec) { return spec.tabs.split('').join('') + ' cle@' + (spec.kp + 1) + ' A=' + spec.fA + ' B=' + spec.fB + ' ek' + (spec.ek < 0 ? '-' : '+'); }
module.exports = { AL, encrypt, expectedV, variantName, gromarkList, gromark, KNOWNPOS };
