// W20-V : controle par la session principale (18/12) des pistes W20-A (Playfair + une transposition) et W20-B
// (bifide ou trifide + une transposition). Programme ecrit a part, aucun code des sous-agents : solveur Playfair de
// work/W19-B/verif_principale.js, solveur de fractionnement de work/W19-A/verif_principale.js, chargeur de familles
// de work/W19-C/verif_principale.js (tous trois de la session principale, valides contre la force brute en vague 19).
// Convention : T[i] = position d'arrivee de la lettre de position i. Mots connus : work/W6-F/jeux.json.
// Lots :
//   P1  clair, Playfair 6x6, transposition : D[j] = C[T[j]] ; digrammes (2k+o, 2k+1+o) du clair, 11 par phase o.
//   P2  clair, transposition, Playfair : Q[T[i]] = P[i], C = Playfair(Q) ; un digramme de Q sert si ses deux lettres
//       viennent de positions connues ; cellules (T, o) a 6 digrammes ou plus.
//   Q1  clair, F, transposition : Y[j] = C[T[j]] ; Q2 clair, transposition, F : la lettre connue P[i] est a la
//       position T[i] du texte intermediaire, Y = C. F = bifide 6x6 ou 7x7, trifide 3x3x3 ; 210 decoupages (periode
//       2 a 20 avec tous les decalages, ou message entier) x 2 sens ; toutes les egalites sont presentes (48 ou 72).
// Usage (depuis work/W20-V) :
//   node verif_w20.js temoins > temoins.txt
//        ecrit MES temoins (chiffreurs ci-dessous : chiffrePF, chiffreF, ecrits a part des solveurs) dans
//        temoins_<lot>.txt (id TAB texte) et temoins_secrets.json. Aucun calcul sur K4.
//   node verif_w20.js retrouve > retrouve.txt
//        relance chaque lot sur mes temoins (tranche de 600 permutations autour de la bonne) : la cellule plantee doit
//        sortir coherente. Aucun calcul sur K4.
//   node verif_w20.js lot <P1|P2|Q1|Q2> <FAM> <fichier textes> <prefixe> [ids] [debut-fin]
//        FAM parmi MC, RAIL, ROUTE, ROT1, ROT2, ROT, RALL, W5C, ID ; textes = lignes « id TAB texte » ; ids = liste
//        separee par des virgules ou « tous » ; debut-fin = tranche d'indices de permutations. 3 fils, pas de carte.
//        Sorties : <prefixe>_cnt.tsv (comptes par texte), <prefixe>_liste.tsv (cellules coherentes ou non resolues).
// Les appels non resolus (budget de noeuds depasse) sont comptes a part, jamais comme coherents ni comme morts.
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path');
const DIR = __dirname, W = path.join(DIR, '..'), N = 97, NFILS = 3;
const PF = require(path.join(W, 'W19-B', 'verif_principale.js'));
const FR = require(path.join(W, 'W19-A', 'verif_principale.js'));
const FA = require(path.join(W, 'W19-C', 'verif_principale.js'));
const FAMF = ['bif6', 'bif7', 'trif'];

function famille(F, nom) { const f = F[nom]; if (!f) throw new Error('famille inconnue ' + nom); return f; }
function lisTextes(fichier, ids) { const l = fs.readFileSync(fichier, 'utf8').split(/\r?\n/).filter(x => x.trim()).map(x => { const c = x.split('\t'); return { id: c[0], t: c[1].trim() }; });
  for (const x of l) if (!/^[A-Z]{97}$/.test(x.t)) throw new Error('texte ' + x.id); return ids && ids !== 'tous' ? l.filter(x => ids.split(',').includes(x.id)) : l; }
// tables de F : pour chaque (D, sens, decoupage), l'egalite de chaque (position du clair, axe) -> (position de Y, axe)
function tablesF() { const tous = new Array(N).fill(true), tab = [];
  for (const D of [2, 3]) for (let dir = 0; dir < 2; dir++) FR.STRUCTS.forEach((st, si) => { const e = FR.egalites(st, D, dir, tous); if (e.n !== D * N) throw new Error('egalites'); const yp = new Uint8Array(N * 3), ya = new Uint8Array(N * 3), vu = new Uint8Array(N * 3);
    for (let k = 0; k < e.n; k++) { const q = e.pp[k] * 3 + e.pa[k]; if (vu[q]) throw new Error('double'); vu[q] = 1; yp[q] = e.yp[k]; ya[q] = e.ya[k]; } tab.push({ D, dir, si, per: st.per, off: st.off, yp, ya }); });
  return tab; }

// ---------- fil de travail : un lot, une part des permutations ----------
if (!isMainThread) {
  const { lot, famNom, textes, w, nw, debut, fin } = workerData, { KN } = FR.donnees(), F = FA.familles(famNom === 'W5C' || famNom === 'ID'), fam = famille(F, famNom);
  const connues = []; for (let i = 0; i < N; i++) if (KN[i] >= 0) connues.push(i);
  const C = textes.map(x => Int8Array.from(x.t, ch => ch.charCodeAt(0) - 65)), res = textes.map(() => ({ cnt: {}, liste: [] }));
  const plus = (r, k, champ) => { const o = r.cnt[k] || (r.cnt[k] = { tests: 0, coh: 0, nonres: 0 }); o[champ]++; };
  const b = Math.min(fin, fam.perms.length);
  if (lot === 'P1' || lot === 'P2') { const resoudre = PF.creeSolveur(), DG = [PF.digr(Array.from(KN), 0), PF.digr(Array.from(KN), 1)], KQ = new Int8Array(N);
    for (let ti = debut; ti < b; ti++) { if (ti % nw !== w) continue; const T = fam.perms[ti]; if (lot === 'P2') { KQ.fill(-1); for (const i of connues) KQ[T[i]] = KN[i]; }
      for (let o = 0; o < 2; o++) for (let x = 0; x < C.length; x++) { const c = C[x], cons = [];
        if (lot === 'P1') for (const i of DG[o]) cons.push([KN[i], KN[i + 1], c[T[i]], c[T[i + 1]]]);
        else { for (let a = o; a + 1 < N; a += 2) if (KQ[a] >= 0 && KQ[a + 1] >= 0) cons.push([KQ[a], KQ[a + 1], c[a], c[a + 1]]); if (cons.length < 6) break; }
        const m = cons.length, r = resoudre(cons, 6), k = 'm' + m; plus(res[x], k, 'tests'); if (r === 1) plus(res[x], k, 'coh'); else if (r === -1) plus(res[x], k, 'nonres');
        if (r !== 0) res[x].liste.push([textes[x].id, lot, famNom, ti, fam.noms[ti], 'o=' + o + '|m=' + m, r === 1 ? 'coherent' : 'non resolu'].join('\t')); } } }
  else { const S = FR.creeSolveur(), TAB = tablesF(), A = new Uint8Array(80), B = new Uint8Array(80), r4 = [0, 0, 0, 0], q1 = lot === 'Q1';
    for (let ti = debut; ti < b; ti++) { if (ti % nw !== w) continue; const T = fam.perms[ti];
      for (let x = 0; x < C.length; x++) { const c = C[x], R = res[x];
        for (const t of TAB) { const D = t.D; let n = 0;
          for (const i of connues) { const q = (q1 ? i : T[i]) * 3; for (let a = 0; a < D; a++) { const y = t.yp[q + a]; A[n] = KN[i] * 3 + a; B[n] = (q1 ? c[T[y]] : c[y]) * 3 + t.ya[q + a]; n++; } }
          r4[1] = r4[2] = r4[3] = 0; if (S.prepare(n, A, B, D)) S.familles(D, 0x3ffffff, true, r4);
          for (const f of (D === 2 ? [1, 2] : [3])) { const k = FAMF[f - 1]; plus(R, k, 'tests'); if (r4[f] === 1) plus(R, k, 'coh'); else if (r4[f] === -1) plus(R, k, 'nonres');
            if (r4[f] !== 0) R.liste.push([textes[x].id, lot, famNom, ti, fam.noms[ti], k + '|per=' + t.per + '|off=' + t.off + '|sens=' + t.dir, r4[f] === 1 ? 'coherent' : 'non resolu'].join('\t')); } } } } }
  parentPort.postMessage(res);
} else if (require.main === module) {
  const mode = process.argv[2], out = s => console.log(s);
  const lanceLot = (lot, famNom, textes, debut, fin) => Promise.all(Array.from({ length: NFILS }, (_, w) => new Promise((ok, ko) => { const wk = new Worker(__filename, { workerData: { lot, famNom, textes, w, nw: NFILS, debut, fin } }); wk.on('message', ok); wk.on('error', ko); })))
    .then(parts => textes.map((x, i) => { const cnt = {}, liste = []; for (const p of parts) { for (const k in p[i].cnt) { const o = cnt[k] || (cnt[k] = { tests: 0, coh: 0, nonres: 0 }); for (const ch in o) o[ch] += p[i].cnt[k][ch]; } liste.push(...p[i].liste); }
      liste.sort((u, v) => { const a = u.split('\t'), c = v.split('\t'); return (+a[3]) - (+c[3]) || (a[5] < c[5] ? -1 : a[5] > c[5] ? 1 : 0); }); return { id: x.id, cnt, liste }; }));

  if (mode === 'lot') {
    const [lot, famNom, fichier, prefixe, ids, tranche] = process.argv.slice(3), textes = lisTextes(fichier, ids), [debut, fin] = tranche ? tranche.split('-').map(Number) : [0, 1e9], t0 = Date.now();
    lanceLot(lot, famNom, textes, debut, fin).then(res => { const lc = ['texte\tcle\ttests\tcoherents\tnon_resolus'], ll = [];
      for (const r of res) { for (const k of Object.keys(r.cnt).sort()) lc.push([r.id, k, r.cnt[k].tests, r.cnt[k].coh, r.cnt[k].nonres].join('\t')); ll.push(...r.liste); }
      fs.writeFileSync(prefixe + '_cnt.tsv', lc.join('\n') + '\n'); fs.writeFileSync(prefixe + '_liste.tsv', ll.join('\n') + (ll.length ? '\n' : ''));
      out('Lot ' + lot + ' ' + famNom + (tranche ? ' tranche ' + tranche : '') + ' -- ' + new Date().toLocaleString('fr-FR') + ' ; ' + Math.round((Date.now() - t0) / 1000) + ' s');
      for (const r of res) { const ks = Object.keys(r.cnt).sort(), tot = ks.reduce((s, k) => s + r.cnt[k].tests, 0); out('  ' + r.id + ' : ' + tot + ' tests ; ' + ks.map(k => k + ' ' + r.cnt[k].coh + '/' + r.cnt[k].tests + (r.cnt[k].nonres ? ' (non resolus ' + r.cnt[k].nonres + ')' : '')).join(' ; ')); }
    }).catch(e => { console.error(e); process.exit(1); });
  }

  else if (mode === 'temoins' || mode === 'retrouve') {
    const { KN } = FR.donnees(), F = FA.familles(true), connues = []; for (let i = 0; i < N; i++) if (KN[i] >= 0) connues.push(i);
    let graine = 20122026; const rnd = n => { graine = (graine + 0x6D2B79F5) | 0; let t = Math.imul(graine ^ (graine >>> 15), 1 | graine); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n); };
    const txt = a => String.fromCharCode(...Array.from(a, x => x + 65));
    const carre = cells => { const perm = Array.from({ length: cells }, (_, i) => i); for (let i = cells - 1; i > 0; i--) { const j = rnd(i + 1), t = perm[i]; perm[i] = perm[j]; perm[j] = t; } const en = new Int8Array(cells).fill(-1), ou = new Int16Array(26); for (let x = 0; x < 26; x++) { en[perm[x]] = x; ou[x] = perm[x]; } return { en, ou }; };
    // ----- chiffreur Playfair 6x6 (cases libres : sortie refusee) -----
    const digPF = (sq, a, b) => { if (a === b) return null; const ra = Math.floor(sq.ou[a] / 6), ca = sq.ou[a] % 6, rb = Math.floor(sq.ou[b] / 6), cb = sq.ou[b] % 6; let e, f;
      if (ra === rb) { e = sq.en[ra * 6 + (ca + 1) % 6]; f = sq.en[rb * 6 + (cb + 1) % 6]; } else if (ca === cb) { e = sq.en[((ra + 1) % 6) * 6 + ca]; f = sq.en[((rb + 1) % 6) * 6 + cb]; } else { e = sq.en[ra * 6 + cb]; f = sq.en[rb * 6 + ca]; } return e < 0 || f < 0 ? null : [e, f]; };
    // X : texte a chiffrer, fixe[i] = lettre imposee ; rend { Y, sq } (les lettres libres de X sont retirees au besoin)
    function chiffrePF(X, fixe, o) { for (let essai = 0; essai < 200000; essai++) { const sq = carre(36), Y = Int8Array.from({ length: N }, () => rnd(26)); let bon = true;
        for (let a = o; a + 1 < N && bon; a += 2) { let d = digPF(sq, X[a], X[a + 1]), g = 0; while (!d && (!fixe[a] || !fixe[a + 1]) && g++ < 300) { if (!fixe[a]) X[a] = rnd(26); if (!fixe[a + 1]) X[a + 1] = rnd(26); d = digPF(sq, X[a], X[a + 1]); } if (!d) bon = false; else { Y[a] = d[0]; Y[a + 1] = d[1]; } }
        if (bon) return { Y, sq }; } throw new Error('chiffrePF'); }
    // ----- chiffreur de fractionnement (bifide R x R, trifide 3x3x3 ; cases vides : sortie refusee) -----
    function bloc(X, s, Lb, D, R, dir, sq, Y) { const co = (x, a) => Math.floor(sq.ou[x] / Math.pow(R, D - 1 - a)) % R, digs = [];
      if (dir === 0) { for (let a = 0; a < D; a++) for (let i = 0; i < Lb; i++) digs.push(co(X[s + i], a)); for (let j = 0; j < Lb; j++) { let c = 0; for (let b2 = 0; b2 < D; b2++) c = c * R + digs[D * j + b2]; if (sq.en[c] < 0) return false; Y[s + j] = sq.en[c]; } }
      else { for (let j = 0; j < Lb; j++) for (let b2 = 0; b2 < D; b2++) digs.push(co(X[s + j], b2)); for (let i = 0; i < Lb; i++) { let c = 0; for (let a = 0; a < D; a++) c = c * R + digs[a * Lb + i]; if (sq.en[c] < 0) return false; Y[s + i] = sq.en[c]; } }
      return true; }
    function chiffreF(X, fixe, st, D, R, dir) { for (let essai = 0; essai < 3000000; essai++) { const sq = carre(Math.pow(R, D)), Y = new Int8Array(N); let bon = true;
        const nl = ([s, Lb]) => { let l = 0; for (let i = 0; i < Lb; i++) if (!fixe[s + i]) l++; return l; }, ordre = st.blocs.slice().sort((u, v) => nl(u) - nl(v));
        for (const [s, Lb] of ordre) { const libres = nl([s, Lb]), lim = libres === 1 ? 80 : libres === 2 ? 2000 : 4000; let g = 0, ok = bloc(X, s, Lb, D, R, dir, sq, Y); while (!ok && libres && g++ < lim) { for (let i = 0; i < Lb; i++) if (!fixe[s + i]) X[s + i] = rnd(26); ok = bloc(X, s, Lb, D, R, dir, sq, Y); } if (!ok) { bon = false; break; } }
        if (bon) return { Y, sq }; } throw new Error('chiffreF'); }
    const w8 = []; F.W5C.noms.forEach((n, i) => { if (n.startsWith('colonnes_w=8_')) w8.push(i); });
    const pioche = (famNom) => { const f = famille(F, famNom); if (famNom === 'W5C') return w8[rnd(w8.length)]; if (famNom === 'MC') { for (;;) { const i = rnd(f.perms.length); if (f.grand[i]) return i; } } return rnd(f.perms.length); };
    const mP2 = (T, o) => { const KQ = new Int8Array(N).fill(-1); for (const i of connues) KQ[T[i]] = KN[i]; let m = 0; for (let a = o; a + 1 < N; a += 2) if (KQ[a] >= 0 && KQ[a + 1] >= 0) m++; return m; };
    const stDe = (per, off) => FR.STRUCTS.find(s => s.per === per && s.off === off);
    const PLAN = [
      ['P1', 'MC', { o: 0 }], ['P1', 'RAIL', { o: 1 }], ['P1', 'ROT2', { o: 0 }], ['P1', 'W5C', { o: 1 }],
      ['P2', 'MC', { o: 1 }], ['P2', 'RAIL', { o: 0 }], ['P2', 'ROT2', { o: 1 }], ['P2', 'W5C', { o: 0 }],
      ['Q1', 'MC', { f: 'bif6', D: 2, R: 6, per: 7, off: 3, dir: 0 }], ['Q1', 'RAIL', { f: 'bif7', D: 2, R: 7, per: 5, off: 0, dir: 1 }], ['Q1', 'ROT2', { f: 'trif', D: 3, R: 3, per: 20, off: 11, dir: 0 }], ['Q1', 'W5C', { f: 'trif', D: 3, R: 3, per: 97, off: 0, dir: 1 }],
      ['Q2', 'MC', { f: 'bif7', D: 2, R: 7, per: 4, off: 1, dir: 0 }], ['Q2', 'RAIL', { f: 'trif', D: 3, R: 3, per: 9, off: 4, dir: 1 }], ['Q2', 'ROT2', { f: 'bif6', D: 2, R: 6, per: 12, off: 5, dir: 1 }], ['Q2', 'W5C', { f: 'bif6', D: 2, R: 6, per: 6, off: 0, dir: 0 }],
    ];
    if (mode === 'temoins') {
      out('Mes temoins pour W20-A et W20-B -- ' + new Date().toLocaleString('fr-FR') + ' (aucun calcul sur K4)'); const secrets = [], parLot = {};
      PLAN.forEach(([lot, famNom, p], k) => { const f = famille(F, famNom), id = 'VT_' + lot + '_' + (k % 4 + 1); let ti = pioche(famNom), garde = 0;
        if (lot === 'P2') { let best = ti, bm = mP2(f.perms[ti], p.o); while (bm < 8 && garde++ < 20000) { const tj = pioche(famNom), m = mP2(f.perms[tj], p.o); if (m > bm) { bm = m; best = tj; } } ti = best; }
        const T = f.perms[ti], Cc = new Int8Array(N); let r, detail;
        if (lot === 'P1' || lot === 'Q1') { const X = Int8Array.from({ length: N }, () => rnd(26)), fixe = new Uint8Array(N); for (const i of connues) { X[i] = KN[i]; fixe[i] = 1; }
          r = lot === 'P1' ? chiffrePF(X, fixe, p.o) : chiffreF(X, fixe, stDe(p.per, p.off), p.D, p.R, p.dir); for (let j = 0; j < N; j++) Cc[T[j]] = r.Y[j]; }
        else { const X = Int8Array.from({ length: N }, () => rnd(26)), fixe = new Uint8Array(N); for (const i of connues) { X[T[i]] = KN[i]; fixe[T[i]] = 1; }
          r = lot === 'P2' ? chiffrePF(X, fixe, p.o) : chiffreF(X, fixe, stDe(p.per, p.off), p.D, p.R, p.dir); Cc.set(r.Y); }
        detail = lot[0] === 'P' ? 'o=' + p.o + '|m=' + (lot === 'P1' ? 11 : mP2(T, p.o)) : p.f + '|per=' + p.per + '|off=' + p.off + '|sens=' + p.dir;
        secrets.push({ id, lot, famille: famNom, indice: ti, nom: f.noms[ti], detail, texte: txt(Cc), carre: Array.from(r.sq.en) }); (parLot[lot] = parLot[lot] || []).push(id + '\t' + txt(Cc));
        out('  ' + id + ' : ' + famNom + ' no ' + ti + ' (' + f.noms[ti].slice(0, 50) + ') ; ' + detail); });
      for (const lot in parLot) fs.writeFileSync(path.join(DIR, 'temoins_' + lot + '.txt'), parLot[lot].join('\n') + '\n'); fs.writeFileSync(path.join(DIR, 'temoins_secrets.json'), JSON.stringify(secrets, null, 1)); out('Ecrit : temoins_<lot>.txt, temoins_secrets.json');
    } else {
      const secrets = JSON.parse(fs.readFileSync(path.join(DIR, 'temoins_secrets.json'), 'utf8')), t0 = Date.now(); out('Mes temoins relus par mon programme -- ' + new Date().toLocaleString('fr-FR') + ' (aucun calcul sur K4)'); let trouves = 0;
      (async () => { for (const s of secrets) { const a = Math.max(0, s.indice - 300), b = s.indice + 300, res = await lanceLot(s.lot, s.famille, [{ id: s.id, t: s.texte }], a, b), l = res[0].liste, hit = l.some(x => { const c = x.split('\t'); return +c[3] === s.indice && c[5] === s.detail && c[6] === 'coherent'; });
          const tests = Object.values(res[0].cnt).reduce((u, v) => u + v.tests, 0), coh = Object.values(res[0].cnt).reduce((u, v) => u + v.coh, 0), nr = Object.values(res[0].cnt).reduce((u, v) => u + v.nonres, 0); if (hit) trouves++;
          out('  ' + s.id + ' (' + s.famille + ', ' + s.detail + ') : ' + (hit ? 'RETROUVE' : 'MANQUE') + ' ; ' + tests + ' tests dans la tranche, ' + coh + ' coherents, ' + nr + ' non resolus'); }
        out('Bilan : ' + trouves + ' temoins retrouves sur ' + secrets.length + ' ; ' + Math.round((Date.now() - t0) / 1000) + ' s'); })().catch(e => { console.error(e); process.exit(1); });
    }
  }
  else out('modes : temoins | retrouve | lot');
}
