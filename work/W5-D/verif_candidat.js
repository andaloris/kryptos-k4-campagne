// W5-D : verification independante des lignes CANDIDAT de la passe K4 (session principale, 18/12).
// Usage : node verif_candidat.js [fichier_resultats]   (defaut : runK4/double_results_a.txt)
// Sortie : texte sur la console (a rediriger dans verif_candidat.txt). Lecture seule, un seul fil, pas de GPU.
//
// Ce que fait ce programme, pour chaque ligne marquee CANDIDAT :
//  1. refait la double transposition par colonnes a partir de sa definition (ecrit en lignes, lit par colonnes),
//     sans reprendre le code de gpudouble.cs, rededuit la cle des 24 lettres connues, recompte les incoherences
//     et compare le clair obtenu avec celui du journal ;
//  2. separe la note de quadgrammes en trois : toutes les fenetres fixees (celle du programme), les fenetres
//     interieures aux mots connus, les fenetres hors mots connus (les seules qui disent quelque chose) ;
//  3. complete les rangs de cle non fixes : toutes les completions si <= 5 rangs (26^5), sinon montee par
//     coordonnees avec 300 departs ; garde la meilleure moyenne sur les 94 fenetres et affiche le clair ;
//  4. temoin plante : chiffre un clair anglais (chiffreur separe, par grille de lettres) avec la MEME configuration
//     et les MEMES ordres, cache les memes rangs de cle, et verifie que l'etape 3 retrouve le clair.
// Regle de la campagne : un hit = 24 lettres connues justes ET le reste lisible en anglais (vers -4,2 ; hasard -8,3).
'use strict';
const fs = require('fs');
const path = require('path');
const DIR = __dirname;
const RES = process.argv[2] || path.join(DIR, 'runK4', 'double_results_a.txt');
const QUAD = path.join(DIR, '..', 'W2-P4', 'quadgrams.txt');
const K4 = 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR';
const N = 97;
const ALPH = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const IDX = ALPH.map(a => { const t = new Array(26); for (let i = 0; i < 26; i++) t[a.charCodeAt(i) - 65] = i; return t; });
const CRIBS = [[21, 'EASTNORTHEAST'], [63, 'BERLINCLOCK']];
const KNOWN = []; for (const [s, w] of CRIBS) for (let i = 0; i < w.length; i++) KNOWN.push([s + i, w[i]]);
const TEMOIN = 'INTHECENTEROFTHISCITYEASTNORTHEASTFROMROTESRATHAUSCHIMESFROMTHEBERLINCLOCKAREHEARDACROSSTHESQUARE';

// ---- quadgrammes : log10(compte/total), plancher log10(0,01/total), comme le programme de calcul ----
const quad = new Float64Array(26 ** 4);
(function () {
  const L = []; let total = 0;
  for (const line of fs.readFileSync(QUAD, 'utf8').split(/\r?\n/)) {
    const f = line.split(/[ \t]/); if (f.length < 2 || f[0].length !== 4 || !/^[A-Z]{4}$/.test(f[0])) continue;
    const c = parseFloat(f[1]); if (!(c > 0)) continue;
    let id = 0; for (let i = 0; i < 4; i++) id = id * 26 + f[0].charCodeAt(i) - 65;
    L.push([id, c]); total += c;
  }
  quad.fill(Math.log10(0.01 / total));
  for (const [id, c] of L) quad[id] = Math.log10(c / total);
})();
const q4 = (a, b, c, d) => quad[((a * 26 + b) * 26 + c) * 26 + d];

// ---- transposition par colonnes, a partir de la definition ----
// lecture[n] = position (dans le texte ecrit en lignes de largeur w) de la n-ieme lettre lue par colonnes.
function lecture(w, ord, dir) {
  const rows = Math.ceil(N / w), out = [];
  for (const c of ord) {
    const col = []; for (let r = 0; r < rows; r++) { const i = r * w + c; if (i < N) col.push(i); }
    if (dir === 1) col.reverse();
    for (const i of col) out.push(i);
  }
  return out;
}
// etage direct : sortie[n] = entree[lecture[n]] ; etage inverse : sortie[lecture[n]] = entree[n].
function etage(s, w, ord, dir, inv) {
  const L = lecture(w, ord, dir), o = new Array(N);
  for (let n = 0; n < N; n++) { if (inv === 0) o[n] = s[L[n]]; else o[L[n]] = s[n]; }
  return o;
}
// M[i] = position du chiffre ou atterrit la lettre i du clair (clair -> etage 1 -> etage 2 -> chiffre)
function carte(c, o1, o2) {
  const id = Array.from({ length: N }, (_, i) => i);
  const e = etage(etage(id, c.w1, o1, c.d1, c.i1), c.w2, o2, c.d2, c.i2);
  const M = new Array(N); for (let j = 0; j < N; j++) M[e[j]] = j; return M;
}
function lireId(id) {
  const m = /^t(\d+)_(\d+)_d(\d)(\d)_i(\d)(\d)_c(\d)_m(\d)_p(\d+)$/.exec(id); if (!m) return null;
  const v = m.slice(1).map(Number);
  return { w1: v[0], w2: v[1], d1: v[2], d2: v[3], i1: v[4], i2: v[5], c4: v[6], model: v[7], p: v[8] };
}
// ---- dechiffrement : cle deduite des lettres connues ----
function analyser(ct, c, o1, o2) {
  const a = c.c4 >> 1, f = c.c4 & 1, M = carte(c, o1, o2);
  const rang = i => (c.model === 0 ? i : M[i]) % c.p;
  const key = new Array(c.p).fill(-1); let incoh = 0;
  for (const [i, ch] of KNOWN) {
    const cc = IDX[a][ct.charCodeAt(M[i]) - 65], pp = IDX[a][ch.charCodeAt(0) - 65];
    const ks = f === 0 ? (cc - pp + 26) % 26 : (cc + pp) % 26, r = rang(i);
    if (key[r] < 0) key[r] = ks; else if (key[r] !== ks) incoh++;
  }
  const clair = k => { // k = cle complete ou partielle ; rend un tableau de lettres standard (-1 si inconnue)
    const s = new Int8Array(N);
    for (let i = 0; i < N; i++) {
      const kk = k[rang(i)]; if (kk < 0) { s[i] = -1; continue; }
      const cc = IDX[a][ct.charCodeAt(M[i]) - 65], pt = f === 0 ? (cc - kk + 26) % 26 : (kk - cc + 26) % 26;
      s[i] = ALPH[a].charCodeAt(pt) - 65;
    }
    return s;
  };
  return { a, f, M, rang, key, incoh, clair };
}
const texte = s => Array.from(s, v => v < 0 ? '?' : String.fromCharCode(65 + v)).join('');
const dansCrib = i => CRIBS.some(([s, w]) => i - 3 >= s && i < s + w.length); // fenetre i-3..i entierement dans un mot connu
function notes(s) {
  let tot = 0, nt = 0, cr = 0, nc = 0, ho = 0, nh = 0;
  for (let i = 3; i < N; i++) {
    if (s[i] < 0 || s[i - 1] < 0 || s[i - 2] < 0 || s[i - 3] < 0) continue;
    const v = q4(s[i - 3], s[i - 2], s[i - 1], s[i]); tot += v; nt++;
    if (dansCrib(i)) { cr += v; nc++; } else { ho += v; nh++; }
  }
  return { nt, moy: nt ? tot / nt : NaN, nc, moyCrib: nc ? cr / nc : NaN, nh, moyHors: nh ? ho / nh : NaN };
}
const moyenneComplete = s => { let t = 0; for (let i = 3; i < N; i++) t += q4(s[i - 3], s[i - 2], s[i - 1], s[i]); return t / (N - 3); };

// ---- completion des rangs de cle non fixes ----
function completer(A, c, ct) {
  const U = []; for (let r = 0; r < c.p; r++) if (A.key[r] < 0) U.push(r);
  if (U.length === 0) { const s = A.clair(A.key); return { U, essais: 1, mode: 'rien a completer', top: [[moyenneComplete(s), texte(s), A.key.slice()]] }; }
  // table : lettre du clair en position i pour chaque valeur de cle 0..25
  const pos = U.map(r => { const L = []; for (let i = 0; i < N; i++) if (A.rang(i) === r) L.push(i); return L; });
  const let_ = (i, kk) => { const cc = IDX[A.a][ct.charCodeAt(A.M[i]) - 65], pt = A.f === 0 ? (cc - kk + 26) % 26 : (kk - cc + 26) % 26; return ALPH[A.a].charCodeAt(pt) - 65; };
  const s = A.clair(A.key); const top = []; let essais = 0;
  const pousser = (v, k) => { if (top.length < 5 || v > top[top.length - 1][0]) { top.push([v, texte(s), k.slice()]); top.sort((x, y) => y[0] - x[0]); if (top.length > 5) top.pop(); } };
  const poser = (u, kk) => { for (const i of pos[u]) s[i] = let_(i, kk); };
  const k = A.key.slice();
  if (U.length <= 5) {
    const rec = u => {
      if (u === U.length) { essais++; pousser(moyenneComplete(s), k); return; }
      for (let kk = 0; kk < 26; kk++) { k[U[u]] = kk; poser(u, kk); rec(u + 1); }
    };
    rec(0);
    return { U, essais, mode: 'toutes les completions', top };
  }
  let graine = 12345; const alea = n => { graine = (graine * 1103515245 + 12345) & 0x7fffffff; return graine % n; };
  for (let dep = 0; dep < 300; dep++) {
    for (let u = 0; u < U.length; u++) { k[U[u]] = alea(26); poser(u, k[U[u]]); }
    let best = moyenneComplete(s), bouge = true;
    while (bouge) {
      bouge = false;
      for (let u = 0; u < U.length; u++) {
        let bk = k[U[u]];
        for (let kk = 0; kk < 26; kk++) { poser(u, kk); essais++; const v = moyenneComplete(s); if (v > best + 1e-12) { best = v; bk = kk; bouge = true; } }
        k[U[u]] = bk; poser(u, bk);
      }
    }
    pousser(best, k);
  }
  return { U, essais, mode: 'montee par coordonnees, 300 departs (pas exhaustif)', top };
}

// ---- chiffreur separe pour le temoin : grille de lettres, sens direct et inverse ecrits a part ----
function chiffrerEtage(t, w, ord, dir, inv) {
  const rows = Math.ceil(N / w);
  if (inv === 0) {
    const g = []; for (let r = 0; r < rows; r++) g.push(t.slice(r * w, r * w + w));
    let o = '';
    for (const c of ord) { let col = ''; for (let r = 0; r < rows; r++) if (c < g[r].length) col += g[r][c]; o += dir === 1 ? col.split('').reverse().join('') : col; }
    return o;
  }
  const g = Array.from({ length: rows }, (_, r) => new Array(Math.min(w, N - r * w)).fill('.')); let n = 0;
  for (const c of ord) { const rs = []; for (let r = 0; r < rows; r++) if (c < g[r].length) rs.push(r); if (dir === 1) rs.reverse(); for (const r of rs) g[r][c] = t[n++]; }
  return g.map(x => x.join('')).join('');
}
function chiffrer(plain, c, o1, o2, key) {
  const a = c.c4 >> 1, f = c.c4 & 1;
  const sub = (ch, kk) => { const pp = IDX[a][ch.charCodeAt(0) - 65]; return ALPH[a][f === 0 ? (pp + kk) % 26 : (kk - pp + 26) % 26]; };
  let t = plain;
  if (c.model === 0) t = Array.from(t, (ch, i) => sub(ch, key[i % c.p])).join('');
  t = chiffrerEtage(chiffrerEtage(t, c.w1, o1, c.d1, c.i1), c.w2, o2, c.d2, c.i2);
  if (c.model === 1) t = Array.from(t, (ch, j) => sub(ch, key[j % c.p])).join('');
  return t;
}

// ---- programme ----
const out = s => console.log(s);
const f3 = v => (Number.isNaN(v) ? 'n/a' : v.toFixed(3));
out('Verification des lignes CANDIDAT de ' + path.relative(DIR, RES) + ' -- ' + new Date().toLocaleString('fr-FR'));
if (TEMOIN.length !== N || !KNOWN.every(([i, ch]) => TEMOIN[i] === ch)) { out('ERREUR : clair temoin mal place'); process.exit(1); }
const lignes = fs.readFileSync(RES, 'utf8').split(/\r?\n/).filter(l => l.split("\t").length >= 8);
const zero = lignes.filter(l => l.split('\t')[2] === '0');
out('Lignes de resultats : ' + lignes.length + ' ; a zero incoherence : ' + zero.length + ' ; marquees CANDIDAT : ' + lignes.filter(l => l.split('\t')[4] === 'CANDIDAT').length);
out('');
out('Les lignes a zero incoherence, note separee (calculee sur le clair du journal) :');
out('configuration\tfenetres fixees\tmoyenne programme\tdans les mots connus\thors mots connus\tlettres non fixees');
for (const l of zero) {
  const f = l.split('\t'); const s = Int8Array.from(f[7], ch => ch === '?' ? -1 : ch.charCodeAt(0) - 65); const n = notes(s);
  out([f[0], n.nt, f3(n.moy), n.nc + ' : ' + f3(n.moyCrib), n.nh + ' : ' + f3(n.moyHors), (f[7].match(/\?/g) || []).length].join('\t'));
}
let alerte = 0;
for (const l of lignes) {
  const f = l.split('\t'); if (f[4] !== 'CANDIDAT') continue;
  const c = lireId(f[0]); const [o1, o2] = f[6].split('|').map(x => x.split(',').map(Number));
  out(''); out('================ ' + f[0] + ' ================');
  out('journal : note=' + f[1] + ' incoherents=' + f[2] + ' quad=' + f[3] + ' cle=' + f[5]);
  out('ordres  : ' + o1.join(',') + ' | ' + o2.join(','));
  // 4. temoin d'abord
  let g = 2024; const al = n => { g = (g * 1103515245 + 12345) & 0x7fffffff; return (g >> 8) % n; };
  const cleT = Array.from({ length: c.p }, () => al(26));
  const ctT = chiffrer(TEMOIN, c, o1, o2, cleT);
  const AT = analyser(ctT, c, o1, o2), RT = completer(AT, c, ctT);
  const okT = AT.incoh === 0 && RT.top[0][1] === TEMOIN;
  out('TEMOIN  : chiffre plante ' + ctT);
  out('          incoherents=' + AT.incoh + ' rangs non fixes=' + RT.U.length + ' essais=' + RT.essais + ' meilleure=' + f3(RT.top[0][0]) + ' -> ' + (okT ? 'CLAIR RETROUVE' : 'ECHEC'));
  if (!okT) out('          obtenu : ' + RT.top[0][1]);
  // 1. K4
  const A = analyser(K4, c, o1, o2), s = A.clair(A.key), t = texte(s);
  const cle = A.key.map(v => v < 0 ? '?' : ALPH[A.a][v]).join('');
  out('K4      : incoherents=' + A.incoh + ' cle=' + cle + ' (' + A.key.filter(v => v >= 0).length + ' rangs fixes sur ' + c.p + ')');
  out('          clair refait   ' + t);
  out('          clair journal  ' + f[7]);
  out('          identiques : ' + (t === f[7] && cle === f[5] ? 'OUI' : 'NON'));
  const n = notes(s);
  out('          fenetres fixees ' + n.nt + ', moyenne ' + f3(n.moy) + ' ; dont dans les mots connus ' + n.nc + ' a ' + f3(n.moyCrib) + ' ; hors mots connus ' + n.nh + ' a ' + f3(n.moyHors));
  const R = completer(A, c, K4);
  out('          completion des ' + R.U.length + ' rangs non fixes : ' + R.mode + ', ' + R.essais + ' essais');
  for (const [v, tx, k] of R.top) out('            ' + f3(v) + '  ' + tx + '  cle ' + k.map(x => ALPH[A.a][x]).join(''));
  // 5. hasard : memes ordres, meme cle, memes 24 lettres connues ; les 73 autres lettres du chiffre sont melangees
  //    entre elles (40 melanges a graine fixe) et la meme completion est refaite. Dit ce que vaut la meilleure
  //    completion quand il n'y a rien a trouver.
  {
    const fixe = new Set(KNOWN.map(([i]) => A.M[i])); const libres = []; for (let j = 0; j < N; j++) if (!fixe.has(j)) libres.push(j);
    let g2 = 777; const al2 = n => { g2 = (g2 * 1103515245 + 12345) & 0x7fffffff; return (g2 >> 8) % n; };
    const nul = [];
    for (let m = 0; m < 40; m++) {
      const L = libres.map(j => K4[j]); for (let i = L.length - 1; i > 0; i--) { const j = al2(i + 1); const x = L[i]; L[i] = L[j]; L[j] = x; }
      const ctm = K4.split(''); libres.forEach((j, q) => { ctm[j] = L[q]; }); const cm = ctm.join('');
      const Am = analyser(cm, c, o1, o2); if (Am.incoh !== 0) { out('          ERREUR : melange incoherent'); break; }
      nul.push(completer(Am, c, cm).top[0][0]);
    }
    nul.sort((x, y) => y - x);
    const rg = 1 + nul.filter(v => v > R.top[0][0]).length;
    out('          hasard (40 melanges des 73 autres lettres) : meilleure completion de ' + f3(nul[nul.length - 1]) + ' a ' + f3(nul[0]) + ', mediane ' + f3(nul[20]) + ' ; K4 = ' + f3(R.top[0][0]) + ', rang ' + rg + ' sur 41');
  }
  const anglais = R.top[0][0] > -5.2;
  out('          VERDICT : 24/24 ' + (A.incoh === 0 ? 'oui' : 'NON') + ' ; meilleure completion ' + f3(R.top[0][0]) + ' (anglais vers -4,2 ; hasard vers -8,3) -> ' + (anglais && A.incoh === 0 && okT ? 'A REGARDER DE PRES' : (okT ? 'PAS DE L\'ANGLAIS : curiosite' : 'TEMOIN EN ECHEC, verdict non valable')));
  if (anglais && A.incoh === 0) alerte++;
}
out(''); out('Lignes a regarder de pres : ' + alerte);
