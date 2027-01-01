// work/W21-V/verif_d7_t3b.js : session principale, vague 21. Recomptage A PART du lot T3b de W21-C : trois etages alignes
// a TABLEAUX DIFFERENTS, une cle periodique libre en PREMIER ou en DERNIER etage (periode 1 a 20) et deux fenetres de
// K1 a K3 (2 070 fenetres) sur les deux autres etages. Ecrit d'apres work/W21-C/plan.md, sans lire le code du sous-agent.
// Hypothese : un etage : sortie = lettre de rang (e*A(entree) + kappa_i) mod 26 dans SON tableau (std ou KRYPTOS).
//   Etage a fenetre : e = ew, kappa_i = sw * rang de la lettre i de la fenetre ; formes V (+1,+1), W (+1,-1), B (-1,+1).
//   cle@1 : etages (cle, fenetre A, fenetre B) : on defait B puis A depuis le chiffre : lettre L = sortie de la cle ;
//           k = A1(L) - e*A1(clair).   cle@3 : etages (fenetre A, fenetre B, cle) : L = sortie de B depuis le clair ;
//           k = A3(chiffre) - e*A3(L).   Coherent = k constante sur chaque classe (i mod p) ; v = 24 - classes touchees.
//   216 variantes (2 places de la cle x 6 triples de tableaux non tous egaux x 3 formes x 3 formes x e), toutes les
//   paires ORDONNEES de fenetres (2 070 x 2 070), p 1 a 20 (toutes ont v >= 6) : 1,85e10 systemes par texte.
// Methode : enumeration directe (les deux etages a fenetre ne se composent pas par addition quand leurs tableaux different).
// Fenetres : fenetres de 97 lettres distinctes des lignes pt: et ct: K1, K2, K3 (et leurs retournees) de
//   work/W6-R/textes.txt, dans l'ordre du fichier (2 070 ; meme liste que work/W21-C/fenetres_k123.txt, controle par fen_k123.js).
// Usage   : node work/W21-V/verif_d7_t3b.js <prefixe> <texte debut> <texte fin> [fichier de textes]
// Entrees : work/W6-F/jeux.json, work/W13-K/textes_nul.txt (defaut), work/W6-R/textes.txt.
// Sorties : <prefixe>_comptes.tsv (texte, variante, v, systemes coherents), <prefixe>_systemes.tsv (texte, variante, p, v,
//           fenetre A, fenetre B), <prefixe>_log.txt.   Nom de variante, comme le sous-agent : « SSK cle@1 A=V B=V ek+ ».
'use strict';
const fs = require('fs');
const PRE = process.argv[2], T0 = parseInt(process.argv[3], 10), T1 = parseInt(process.argv[4], 10), FT = process.argv[5] || 'work/W13-K/textes_nul.txt', N = 97, t0 = Date.now(), m26 = x => ((x % 26) + 26) % 26;
if (!PRE || !(T0 >= 0) || !(T1 >= T0)) { console.error('usage : node verif_d7_t3b.js <prefixe> <t0> <t1> [textes]'); process.exit(2); }
const AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const R = AL.map(a => Int8Array.from({ length: 26 }, (_, id) => a.indexOf(String.fromCharCode(65 + id)))), Lt = AL.map(a => Int8Array.from(a, ch => ch.charCodeAt(0) - 65));
const J0 = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8'));
const pairs = J0.pairs.slice().sort((a, b) => a.pos - b.pos), POS = pairs.map(p => p.pos), PLid = Int8Array.from(pairs, p => p.p.charCodeAt(0) - 65);
const TX = fs.readFileSync(FT, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (POS.length !== 24) throw new Error('donnees');
const WID = []; { const vus = new Set();
  for (const ln of fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'); if (!/^(pt|ct):K[123](eng|cor)?(\|rev)?$/.test(f[0])) continue; const tx = f[1].toUpperCase().replace(/[^A-Z]/g, '');
    for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); WID.push(Int8Array.from(POS, i => s.charCodeAt(i) - 65)); } } }
const NW = WID.length; if (NW !== 2070) throw new Error('fenetres ' + NW);
const WF = new Int8Array(NW * 24); for (let w = 0; w < NW; w++) WF.set(WID[w], w * 24);
const EW = [1, 1, -1], SW = [1, -1, 1], NOMF = 'VWB', NOMT = 'SK';
// paires de positions voisines d'une meme classe, par periode, a plat : PA[p][k], PB[p][k], NV[p]
const PA = [], PB = [], NV = []; for (let p = 1; p <= 20; p++) { const last = new Map(), A = [], B = []; for (let k = 0; k < 24; k++) { const r = POS[k] % p; if (last.has(r)) { A.push(last.get(r)); B.push(k); } last.set(r, k); } PA.push(Int32Array.from(A)); PB.push(Int32Array.from(B)); NV.push(A.length); }
let comptes = 'texte\tvariante\tv\tsystemes_coherents\n', sys = 'texte\tvariante\tp\tv\tfenetre_A\tfenetre_B\n';
let log = 'verif_d7_t3b.js textes ' + T0 + '-' + T1 + ' de ' + FT + ' ; fenetres ' + NW + ' ; verifications par periode : ' + NV.map((v, i) => (i + 1) + ':' + v).join(' ') + ' ; systemes par texte ' + (NW * NW * 216 * 20) + ' -- ' + new Date().toLocaleString('fr-FR') + '\n';
const Lq = new Int8Array(24), kq = new Int8Array(24), Mx = new Int8Array(NW * 24), TB = new Int8Array(26 * 26), g = [new Int8Array(24), new Int8Array(24)];
for (let t = T0; t <= T1 && t < TX.length; t++) { const cid = Int8Array.from(POS, i => TX[t].t.charCodeAt(i) - 65), cnt = new Map(); let tot = 0;
  for (let place = 0; place < 2; place++) {   // 0 : cle@1 ; 1 : cle@3
    for (let A = 0; A < 2; A++) for (let q = 0; q < 24; q++) g[A][q] = R[A][place === 0 ? PLid[q] : cid[q]];
    for (let Ta = 0; Ta < 2; Ta++) for (let Tb = 0; Tb < 2; Tb++) for (let fa = 0; fa < 3; fa++) for (let fb = 0; fb < 3; fb++) {
      // place 0 : Ta, Tb = tableaux des etages 2 et 3 ; Mx par fenetre B (defaire l'etage 3), TB defait l'etage 2 (fenetre A)
      // place 1 : Ta, Tb = tableaux des etages 1 et 2 ; Mx par fenetre A (etage 1 sur le clair), TB fait l'etage 2 (fenetre B)
      if (place === 0) { for (let w = 0; w < NW; w++) for (let q = 0; q < 24; q++) Mx[w * 24 + q] = Lt[Tb][m26(EW[fb] * (R[Tb][cid[q]] - SW[fb] * R[Tb][WF[w * 24 + q]]))];
        for (let m = 0; m < 26; m++) for (let x = 0; x < 26; x++) TB[m * 26 + x] = Lt[Ta][m26(EW[fa] * (R[Ta][m] - SW[fa] * R[Ta][x]))]; }
      else { for (let w = 0; w < NW; w++) for (let q = 0; q < 24; q++) Mx[w * 24 + q] = Lt[Ta][m26(EW[fa] * R[Ta][PLid[q]] + SW[fa] * R[Ta][WF[w * 24 + q]])];
        for (let m = 0; m < 26; m++) for (let x = 0; x < 26; x++) TB[m * 26 + x] = Lt[Tb][m26(EW[fb] * R[Tb][m] + SW[fb] * R[Tb][x])]; }
      for (let w1 = 0; w1 < NW; w1++) { const o1 = w1 * 24;   // fenetre portee par Mx
        for (let w2 = 0; w2 < NW; w2++) { const o2 = w2 * 24;   // fenetre portee par TB
          for (let q = 0; q < 24; q++) Lq[q] = TB[Mx[o1 + q] * 26 + WF[o2 + q]];
          for (let Tk = 0; Tk < 2; Tk++) { if (Tk === Ta && Ta === Tb) continue; const RK = R[Tk], gk = g[Tk];
            for (let ei = 0; ei < 2; ei++) {
              if (place === 0) { if (ei === 0) for (let q = 0; q < 24; q++) kq[q] = (RK[Lq[q]] - gk[q] + 26) % 26; else for (let q = 0; q < 24; q++) kq[q] = (RK[Lq[q]] + gk[q]) % 26; }
              else { if (ei === 0) for (let q = 0; q < 24; q++) kq[q] = (gk[q] - RK[Lq[q]] + 26) % 26; else for (let q = 0; q < 24; q++) kq[q] = (gk[q] + RK[Lq[q]]) % 26; }
              for (let pi = 0; pi < 20; pi++) { const a = PA[pi], b = PB[pi], v = NV[pi]; let k = 0; while (k < v && kq[a[k]] === kq[b[k]]) k++;
                if (k === v) { const wa = place === 0 ? w2 : w1, wb = place === 0 ? w1 : w2;
                  const nom = (place === 0 ? NOMT[Tk] + NOMT[Ta] + NOMT[Tb] + ' cle@1' : NOMT[Ta] + NOMT[Tb] + NOMT[Tk] + ' cle@3') + ' A=' + NOMF[fa] + ' B=' + NOMF[fb] + ' ek' + (ei === 0 ? '+' : '-');
                  const kk = nom + '\t' + v; cnt.set(kk, (cnt.get(kk) || 0) + 1); tot++; if (tot <= 5000) sys += [TX[t].id, nom, pi + 1, v, wa, wb].join('\t') + '\n'; } } } } } } } }
  for (const [k, n] of [...cnt.entries()].sort()) comptes += TX[t].id + '\t' + k + '\t' + n + '\n';
  log += TX[t].id + ' : ' + tot + ' systemes coherents (' + Math.round((Date.now() - t0) / 1000) + ' s)\n';
  fs.writeFileSync(PRE + '_comptes.tsv', comptes); fs.writeFileSync(PRE + '_systemes.tsv', sys); fs.writeFileSync(PRE + '_log.txt', log); }
log += 'duree ' + Math.round((Date.now() - t0) / 1000) + ' s\n'; fs.writeFileSync(PRE + '_log.txt', log); process.stdout.write(log);
