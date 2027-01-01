// work/W27-V/verif_d7_t3a_d.js : FICHIER FABRIQUE par work/W27-V/patch_verif_d7_t3a.js (vague 27) : work/W21-V/verif_d7_t3a.js
// avec rang de cle et fenetres lus a l'indice vrai (W27_DELTA = -1, 0, 1). Ne pas modifier a la main.
// Texte d'origine : session principale, vague 21. Recomptage A PART du lot T3a de W21-C : trois etages alignes
// a TABLEAUX DIFFERENTS, fenetre A (etage 1) + cle periodique libre (etage 2, periode 1 a 20) + fenetre B (etage 3).
// Ecrit d'apres les definitions de work/W21-C/plan.md, sans lire le code du sous-agent.
// Hypothese : un etage : sortie = lettre de rang (e*A(entree) + kappa_i) mod 26 dans SON tableau (std ou KRYPTOS).
//   Etage a flux : e = ew, kappa_i = sw * rang de la lettre i de la fenetre ; formes V (+1,+1), W (+1,-1), B (-1,+1).
//   L1 = sortie de l'etage 1 sur le clair ; L2 = entree de l'etage 3 qui donne le chiffre ; cle k = A2(L2) - e*A2(L1),
//   constante sur chaque classe (i mod p). Verifications v = 24 - classes touchees. 108 variantes (6 triples de tableaux
//   non tous egaux x forme de A x forme de B x e), toutes les paires ORDONNEES de fenetres (17 430 x 17 430), p 1 a 20.
// Methode : f_i(A) = A2(L1), g_i(B) = A2(L2) ; pour deux positions voisines d'une meme classe, g_a - g_b = e (f_a - f_b).
//   Table des fenetres A par leurs 6 premieres differences de f ; sonde par les differences de g ; controle complet.
// Usage   : node work/W21-V/verif_d7_t3a.js <prefixe> [fichier de textes]
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt (defaut), work/W6-R/textes.txt.
// Sorties : <prefixe>_comptes.tsv (texte, variante, v, systemes coherents), <prefixe>_systemes.tsv (texte, variante, p, v,
//           fenetre A, fenetre B ; K4 ou temoins seulement), <prefixe>_log.txt.
//   Nom de variante, comme le sous-agent : « SKK cle@2 A=W B=W ek+ » (S = std, K = KRYPTOS, etages 1 2 3).
'use strict';
const fs = require('fs');
const PRE = process.argv[2], FT0 = process.argv[3], FT = FT0 || 'work/W13-K/textes_nul.txt', TEM = !!FT0, N = 97, t0 = Date.now(), m26 = x => ((x % 26) + 26) % 26;
if (!PRE) { console.error('usage : node verif_d7_t3a.js <prefixe> [textes]'); process.exit(2); }
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const R = AL.map(a => Int8Array.from({ length: 26 }, (_, id) => a.indexOf(String.fromCharCode(65 + id)))), Lt = AL.map(a => Int8Array.from(a, ch => ch.charCodeAt(0) - 65));
const J0 = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const pairs = J0.pairs.slice().sort((a, b) => a.pos - b.pos), POS = pairs.map(p => p.pos), PLid = Int8Array.from(pairs, p => p.p.charCodeAt(0) - 65);
const DELTA = parseInt(process.env.W27_DELTA || '0', 10), IDX = POS.map(i => i + (i >= 63 ? DELTA : 0)); if (![-1, 0, 1].includes(DELTA)) throw new Error('delta');
const TX = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (POS.length !== 24 || (!TEM && (TX.length !== 21 || TX[0].t !== J0.K4))) throw new Error('donnees');
const WID = []; { const vus = new Set();
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); WID.push(Int8Array.from(IDX, i => s.charCodeAt(i) - 65)); } } }
const NW = WID.length, EW = [1, 1, -1], SW = [1, -1, 1], NOMF = 'VWB', NOMT = 'SK';
function pairesDe(p) { const last = new Map(), A = [], B = []; for (let k = 0; k < 24; k++) { const r = IDX[k] % p; if (last.has(r)) { A.push(last.get(r)); B.push(k); } last.set(r, k); } return { v: A.length, A, B }; }
const PR = []; for (let p = 1; p <= 20; p++) PR.push(pairesDe(p));
// f[A1][A2][forme] : NW x 24 valeurs A2(L1), independantes du texte
const Fv = []; for (let A1 = 0; A1 < 2; A1++) { Fv.push([]); for (let A2 = 0; A2 < 2; A2++) { Fv[A1].push([]); for (let fo = 0; fo < 3; fo++) { const a = new Int8Array(NW * 24);
  for (let w = 0; w < NW; w++) { const x = WID[w]; for (let q = 0; q < 24; q++) a[w * 24 + q] = R[A2][Lt[A1][m26(EW[fo] * R[A1][PLid[q]] + SW[fo] * R[A1][x[q]])]]; } Fv[A1][A2].push(a); } } }
// tables : cle = 6 premieres differences de f (ou moins si v < 6), par (A1, A2, forme, p)
function cleDe(arr, off, pr, signe) { const kk = Math.min(pr.v, 6); let key = 0, mul = 1; for (let k = 0; k < kk; k++) { key += m26(signe * (arr[off + pr.A[k]] - arr[off + pr.B[k]])) * mul; mul *= 26; } return key; }
const TAB = new Map(); for (let A1 = 0; A1 < 2; A1++) for (let A2 = 0; A2 < 2; A2++) for (let fo = 0; fo < 3; fo++) for (let pi = 0; pi < 20; pi++) { const pr = PR[pi]; if (!pr.v) continue; const m = new Map(), a = Fv[A1][A2][fo];
  for (let w = 0; w < NW; w++) { const k = cleDe(a, w * 24, pr, 1), l = m.get(k); if (l) l.push(w); else m.set(k, [w]); } TAB.set(A1 + '|' + A2 + '|' + fo + '|' + pi, m); }
let comptes = 'texte\tvariante\tv\tsystemes_coherents\n', sys = 'texte\tvariante\tp\tv\tfenetre_A\tfenetre_B\n', log = 'verif_d7_t3a_d.js delta ' + DELTA + ' textes=' + FT + ' ; fenetres ' + NW + ' ; verifications par periode : ' + PR.map((x, i) => (i + 1) + ':' + x.v).join(' ') + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
let systemes = 0; for (const pr of PR) if (pr.v >= 6) systemes += NW * NW * 108; log += 'systemes par texte a 6 verifications ou plus : ' + systemes + '\n';
const g = new Int8Array(NW * 24);
for (let t = 0; t < TX.length; t++) { const cid = Int8Array.from(POS, i => TX[t].t.charCodeAt(i) - 65), cnt = new Map(); let tot = 0; const liste = TEM || t === 0;
  for (let A2 = 0; A2 < 2; A2++) for (let A3 = 0; A3 < 2; A3++) for (let fb = 0; fb < 3; fb++) {
    for (let w = 0; w < NW; w++) { const x = WID[w]; for (let q = 0; q < 24; q++) g[w * 24 + q] = R[A2][Lt[A3][m26(EW[fb] * (R[A3][cid[q]] - SW[fb] * R[A3][x[q]]))]]; }
    for (let pi = 0; pi < 20; pi++) { const pr = PR[pi], v = pr.v; if (v < 6) continue;
      for (let ei = 0; ei < 2; ei++) { const e = ei ? -1 : 1;
        for (let A1 = 0; A1 < 2; A1++) { if (A1 === A2 && A2 === A3) continue;
          for (let fa = 0; fa < 3; fa++) { const m = TAB.get(A1 + '|' + A2 + '|' + fa + '|' + pi), f = Fv[A1][A2][fa]; let n = 0;
            const nom = NOMT[A1] + NOMT[A2] + NOMT[A3] + ' cle@2 A=' + NOMF[fa] + ' B=' + NOMF[fb] + ' ek' + (e > 0 ? '+' : '-');
            for (let wb = 0; wb < NW; wb++) { const l = m.get(cleDe(g, wb * 24, pr, e)); if (!l) continue;
              for (const wa of l) { let ok = true; for (let k = 6; k < v; k++) if (m26(e * (g[wb * 24 + pr.A[k]] - g[wb * 24 + pr.B[k]])) !== m26(f[wa * 24 + pr.A[k]] - f[wa * 24 + pr.B[k]])) { ok = false; break; }
                if (ok) { n++; if (liste) sys += [TX[t].id, nom, pi + 1, v, wa, wb].join('\t') + '\n'; } } }
            if (n) { const k = nom + '\t' + v; cnt.set(k, (cnt.get(k) || 0) + n); tot += n; } } } } } }
  for (const [k, n] of [...cnt.entries()].sort()) comptes += TX[t].id + '\t' + k + '\t' + n + '\n';
  log += TX[t].id + ' : ' + tot + ' systemes coherents a 6 verifications ou plus (' + Math.round((Date.now() - t0) / 1000) + ' s)\n';
  fs.writeFileSync(PRE + '_comptes.tsv', comptes); fs.writeFileSync(PRE + '_systemes.tsv', sys); fs.writeFileSync(PRE + '_log.txt', log); }
log += 'duree ' + Math.round((Date.now() - t0) / 1000) + ' s\n'; fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log);
