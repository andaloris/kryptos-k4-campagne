// verif_w25a.js : session principale, recomptage A PART de la piste W25-A (cle periodique libre ENTRE deux transpositions,
//   lots L1 = routes x rotations doubles et l'inverse, L2 = rotations doubles entre elles ; modele de E65 inchange).
// Role    : meme test que mon programme de la vague 19 (work/W19-C/verif_principale.js, dont je reprends seulement le
//           chargement des familles), reecrit ici pour les lots L1 et L2 avec des tranches. Aucun code du sous-agent.
//           Modele : Q[T1[i]] = P[i] ; cle libre de periode 1 a 16 sur Q (rang T1[i] mod p) ; C[T2[j]] = S(Q[j]) ;
//           flux f = 2 x tableau + signe (tableau 0 std, 1 KRYPTOS ; signe 0 : A(C) - A(P) constant par rang, signe 1 :
//           A(C) + A(P)) ; v = 24 - nombre de rangs touches.
// Usage   : node work/W25-V/verif_w25a.js struct          tableau SANS texte, compare a work/W25-A/str_L*_struct.tsv
//           node work/W25-V/verif_w25a.js test            jeu de test du sous-agent (lettres A/B, textes X1-X4), ses trois
//                                                         tranches (40 T1 x 600 T2), compare a work/W25-A/vf_*_cnt.tsv
//           node work/W25-V/verif_w25a.js temoins         ecrit MES temoins (chiffreur ci-dessous) : verif_w25a_temoins_L1.txt,
//                                                         _L2.txt (id TAB texte) et verif_w25a_temoins_secrets.json
//           node work/W25-V/verif_w25a.js k4 <L1|L2> [n]  lot ENTIER pour K4, les n premiers melanges (defaut 5) et mes
//                                                         temoins du lot ; 3 fils ; avancement_verif_w25a_<lot>.txt
//           node work/W25-V/verif_w25a.js exe             relit work/W25-Va/verifp_<lot>_hits.tsv (programme du sous-agent
//                                                         lance sur MES temoins) et dit s'il les retrouve
// Entrees : work/W15-R/route.txt, rot.txt (familles) ; work/W6-F/jeux.json ; work/W13-K/textes_nul.txt ;
//           work/W25-A/jeux_test.json, testfast.txt, str_*_struct.tsv, vf_*_cnt.tsv (lecture seule).
// Sorties : texte sur la sortie standard (a rediriger dans work/W25-V/verif_w25a_<mode>.txt) ; fichiers de temoins.
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path');
const DIR = __dirname, W = path.join(DIR, '..'), N = 97, STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const { familles, cle, TABS } = require(path.join(W, 'W19-C', 'verif_principale.js'));

function jobs(lot, F) {
  if (lot === 'L1') return [['route x rot2', F.ROUTE, F.ROT2], ['rot2 x route', F.ROT2, F.ROUTE]];
  if (lot === 'L2') return [['rot2 x rot2', F.ROT2, F.ROT2]];
  throw new Error('lot ' + lot);
}
function jeu(nom) {
  const J = JSON.parse(fs.readFileSync(nom === 'test' ? path.join(W, 'W25-A', 'jeux_test.json') : path.join(W, 'W6-F', 'jeux.json'), 'utf8'));
  if (J.pairs.length !== 24) throw new Error('jeu');
  return { POS: J.pairs.map(x => x.pos), PL: J.pairs.map(x => x.p.charCodeAt(0) - 65), K4: J.K4 };
}
// OK[(i*24+j)*676 + ci*26 + cj] : masque des flux pour lesquels les lettres connues i et j, de lettres chiffrees ci et cj,
// peuvent partager la meme lettre de cle
function tableOK(PL) {
  const OK = new Uint8Array(576 * 676), R = TABS.map(T => Int8Array.from(STD, ch => T.indexOf(ch)));
  for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) for (let ci = 0; ci < 26; ci++) for (let cj = 0; cj < 26; cj++) {
    let m = 0;
    for (let tab = 0; tab < 2; tab++) {
      const a = R[tab], d = ((a[ci] - a[cj]) % 26 + 26) % 26, dp = ((a[PL[i]] - a[PL[j]]) % 26 + 26) % 26;
      if (d === dp) m |= 1 << (2 * tab); if ((d + dp) % 26 === 0) m |= 1 << (2 * tab + 1);
    }
    OK[(i * 24 + j) * 676 + ci * 26 + cj] = m;
  }
  return OK;
}
function vDe(T1, POS, p) { const s = new Set(); for (const x of POS) s.add(T1[x] % p); return 24 - s.size; }

if (!isMainThread) {
  // ---------- fil de calcul ----------
  const { lot, part, textes, nomJeu, job, from, to, bfrom, bto, avance } = workerData, F = familles(false), J = jeu(nomJeu), OK = tableOK(J.PL), POS = J.POS;
  const TX = textes.map(s => Uint8Array.from(s, ch => ch.charCodeAt(0) - 65)), nt = TX.length, hits = []; let paires = 0;
  const a = new Uint8Array(24), q = new Uint8Array(24), deb = new Int32Array(18), kb = new Int32Array(400), ci = new Uint8Array(400), cj = new Uint8Array(400), last = new Int8Array(16);
  jobs(lot, F).forEach(([nom, A, B], jb) => {
    if (job >= 0 && jb !== job) return;
    const PA = A.perms, PB = B.perms, a1 = Math.min(to, PA.length), b1 = Math.min(bto, PB.length);
    for (let ai = from; ai < a1; ai++) {
      if (ai % 3 !== part) continue;
      const T1 = PA[ai]; for (let i = 0; i < 24; i++) a[i] = T1[POS[i]];
      let off = 0;
      for (let p = 1; p <= 16; p++) { deb[p] = off; last.fill(-1); for (let i = 0; i < 24; i++) { const r = a[i] % p; if (last[r] >= 0) { ci[off] = i; cj[off] = last[r]; kb[off] = (i * 24 + last[r]) * 676; off++; } last[r] = i; } }
      deb[17] = off;
      for (let bi = bfrom; bi < b1; bi++) {
        const T2 = PB[bi]; for (let i = 0; i < 24; i++) q[i] = T2[a[i]];
        for (let t = 0; t < nt; t++) {
          const X = TX[t];
          for (let p = 1; p <= 16; p++) {
            let s = deb[p], m = OK[kb[s] + X[q[ci[s]]] * 26 + X[q[cj[s]]]]; if (m === 0) continue; const e = deb[p + 1];
            for (s++; s < e; s++) { m &= OK[kb[s] + X[q[ci[s]]] * 26 + X[q[cj[s]]]]; if (m === 0) break; }
            if (m !== 0) hits.push([t, jb, ai, bi, p, m, e - deb[p]]);
          }
        }
      }
      paires += b1 - bfrom;
      if (avance && part === 0 && ai % 300 === 0) fs.writeFileSync(avance, lot + ' ' + nom + ' : T1 ' + ai + ' sur ' + a1 + ' ; ' + new Date().toLocaleTimeString('fr-FR') + '\n');
    }
  });
  parentPort.postMessage({ hits, paires });
} else {
  const mode = process.argv[2] || '', out = s => console.log(s), t0 = Date.now(), sec = () => Math.round((Date.now() - t0) / 1000) + ' s';
  const lance = (lot, textes, nomJeu, o) => Promise.all([0, 1, 2].map(part => new Promise((ok, ko) => {
    const w = new Worker(__filename, { workerData: Object.assign({ lot, part, textes, nomJeu, job: -1, from: 0, to: 1e9, bfrom: 0, bto: 1e9, avance: null }, o || {}) }); w.on('message', ok); w.on('error', ko);
  }))).then(R => ({ hits: [].concat(...R.map(r => r.hits)), paires: R.reduce((s, r) => s + r.paires, 0) }));
  const fT = lot => path.join(DIR, 'verif_w25a_temoins_' + lot + '.txt'), fS = path.join(DIR, 'verif_w25a_temoins_secrets.json');
  // chiffreur de mes temoins : construit le chiffre lettre a lettre a partir de la cle (n'utilise pas le test)
  function chiffre(P, T1, T2, tab, signe, p, key) {
    const A = TABS[tab], Q = new Array(N), C = new Array(N); for (let i = 0; i < N; i++) Q[T1[i]] = P[i];
    for (let j = 0; j < N; j++) { const x = A.indexOf(Q[j]), k = key[j % p]; C[T2[j]] = A[signe === 0 ? (x + k) % 26 : ((k - x) % 26 + 26) % 26]; }
    return C.join('');
  }

  (async () => {
    if (mode === 'struct') {
      const F = familles(false), Jb = jeu('base');
      out('Tableau sans texte, session principale contre work/W25-A/str_<lot>_struct.tsv -- ' + new Date().toLocaleString('fr-FR'));
      out('familles : routes ' + F.ROUTE.perms.length + ', rotations doubles ' + F.ROT2.perms.length);
      for (const lot of ['L1', 'L2']) {
        const moi = new Map(); let couples = 0;
        jobs(lot, F).forEach(([, A, B], jb) => { couples += A.perms.length * B.perms.length; for (const T1 of A.perms) for (let p = 1; p <= 16; p++) { const k = jb + '\t' + p + '\t' + vDe(T1, Jb.POS, p); moi.set(k, (moi.get(k) || 0) + 4 * B.perms.length); } });
        const lui = new Map();
        for (const l of fs.readFileSync(path.join(W, 'W25-A', 'str_' + lot + '_struct.tsv'), 'utf8').split(/\r?\n/).slice(1)) { const c = l.split('\t'); if (c.length < 5 || !/^\d+$/.test(c[1]) || !/^\d+$/.test(c[4])) continue; const k = c[1] + '\t' + c[2] + '\t' + c[3]; lui.set(k, (lui.get(k) || 0) + Number(c[4])); }
        let same = 0, diff = 0, tot = 0, vmin = 99; for (const k of new Set([...moi.keys(), ...lui.keys()])) { if (moi.get(k) === lui.get(k)) same++; else diff++; }
        for (const [k, v] of moi) { tot += v; vmin = Math.min(vmin, +k.split('\t')[2]); }
        out(lot + ' : ' + couples + ' couples, ' + tot + ' systemes, v minimum ' + vmin + ' ; lignes (job, periode, v) identiques ' + same + ', ecarts ' + diff);
      }
    } else if (mode === 'test') {
      const X = fs.readFileSync(path.join(W, 'W25-A', 'testfast.txt'), 'utf8').split(/\r?\n/).filter(l => l.includes('\t')).map(l => l.split('\t'));
      out('Jeu de test du sous-agent (lettres A/B, textes X1-X4), ses trois tranches de 40 T1 x 600 T2 -- ' + new Date().toLocaleString('fr-FR'));
      for (const [nom, lot, job] of [['vf_L1a', 'L1', 0], ['vf_L1b', 'L1', 1], ['vf_L2n', 'L2', 0]]) {
        const r = await lance(lot, X.map(x => x[1].trim()), 'test', { job, from: 0, to: 40, bfrom: 0, bto: 600 }), moi = new Map(); let tot = 0;
        for (const [t, , , , p, m, v] of r.hits) for (let f = 0; f < 4; f++) if (m >> f & 1) { const k = [X[t][0], f, p, v].join('\t'); moi.set(k, (moi.get(k) || 0) + 1); tot++; }
        const lui = new Map(); let totLui = 0;
        for (const l of fs.readFileSync(path.join(W, 'W25-A', nom + '_cnt.tsv'), 'utf8').split(/\r?\n/).slice(1)) { if (!l.trim()) continue; const c = l.split('\t'); lui.set([c[0], c[2], c[3], c[4]].join('\t'), Number(c[5])); totLui += Number(c[5]); }
        let same = 0, diff = 0; for (const k of new Set([...moi.keys(), ...lui.keys()])) { if (moi.get(k) === lui.get(k)) same++; else diff++; }
        out(nom + ' (' + lot + ' job ' + job + ', ' + r.paires + ' couples) : systemes coherents moi ' + tot + ', sous-agent ' + totLui + ' ; lignes (texte, flux, periode, v) identiques ' + same + ', ecarts ' + diff);
      }
    } else if (mode === 'temoins') {
      const F = familles(false), J = jeu('base'); let seed = 20261219; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 9) % n; }; const secrets = [];
      // 4 temoins par lot ; bords : periodes 16 et 1, premiere et derniere permutation, les 4 flux
      const plans = { L1: [[0, 16, 3, 'dernier', 'premier'], [1, 1, 0, 'premier', 'dernier'], [0, 11, 1, 'hasard', 'hasard'], [1, 8, 2, 'hasard', 'hasard']],
        L2: [[0, 16, 2, 'premier', 'dernier'], [0, 1, 3, 'dernier', 'premier'], [0, 5, 0, 'hasard', 'hasard'], [0, 13, 1, 'hasard', 'hasard']] };
      for (const lot of ['L1', 'L2']) {
        const js = jobs(lot, F), lignes = [];
        plans[lot].forEach(([jb, p, flux, ca, cb], n) => {
          const [nom, A, B] = js[jb], idx = (c, len) => c === 'premier' ? 0 : c === 'dernier' ? len - 1 : rnd(len), ai = idx(ca, A.perms.length), bi = idx(cb, B.perms.length), key = Array.from({ length: p }, () => rnd(26));
          const P = Array.from({ length: N }, () => STD[rnd(26)]); J.POS.forEach((x, i) => { P[x] = STD[J.PL[i]]; });
          const plain = P.join(''), C = chiffre(plain, A.perms[ai], B.perms[bi], flux >> 1, flux & 1, p, key), id = 'VP_' + lot + '_' + (n + 1);
          lignes.push(id + '\t' + C); secrets.push({ id, lot, job: jb, nomJob: nom, ai, bi, T1: A.noms[ai], T2: B.noms[bi], flux, p, key, plain });
        });
        fs.writeFileSync(fT(lot), lignes.join('\n') + '\n');
      }
      fs.writeFileSync(fS, JSON.stringify(secrets, null, 1));
      out('Temoins ecrits : ' + secrets.length + ' (4 par lot) ; ' + secrets.map(s => s.id + ' ' + s.nomJob + ' p=' + s.p + ' flux ' + s.flux + ' ai=' + s.ai + ' bi=' + s.bi).join(' | '));
    } else if (mode === 'k4') {
      const lot = process.argv[3], nm = process.argv[4] === undefined ? 5 : +process.argv[4], F = familles(false), Jb = jeu('base');
      const TX = fs.readFileSync(path.join(W, 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')); if (TX.length !== 21 || TX[0][1].trim() !== Jb.K4) throw new Error('textes');
      const TM = fs.readFileSync(fT(lot), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')), tous = TX.slice(0, 1 + nm).concat(TM), secrets = JSON.parse(fs.readFileSync(fS, 'utf8'));
      out('Lot ' + lot + ' ENTIER, session principale : K4, ' + nm + ' melanges (M01-M' + String(nm).padStart(2, '0') + ') et mes ' + TM.length + ' temoins -- ' + new Date().toLocaleString('fr-FR'));
      const r = await lance(lot, tous.map(x => x[1].trim()), 'base', { avance: path.join(DIR, 'avancement_verif_w25a_' + lot + '.txt') }), par = new Array(tous.length).fill(0); for (const h of r.hits) par[h[0]]++;
      out(r.paires + ' couples ; couples-periodes coherents par texte (' + tous.map(x => x[0]).join(' ') + ') : ' + par.join(' ') + ' ; ' + sec());
      let retrouves = 0;
      TM.forEach((x, k) => { const s = secrets.find(z => z.id === x[0]), mien = r.hits.filter(h => h[0] === 1 + nm + k), bon = mien.some(h => h[1] === s.job && h[2] === s.ai && h[3] === s.bi && h[4] === s.p && (h[5] >> s.flux & 1)); if (bon) retrouves++;
        out('  temoin ' + s.id + ' (' + s.nomJob + ', p=' + s.p + ', flux ' + s.flux + ', ai=' + s.ai + ', bi=' + s.bi + ') : ' + (bon ? 'retrouve' : 'NON RETROUVE') + ' ; couples-periodes coherents pour ce texte : ' + mien.length); });
      for (const h of r.hits) if (h[0] <= nm) { const [nom, A, B] = jobs(lot, F)[h[1]]; out('  SYSTEME COHERENT ' + tous[h[0]][0] + ' : ' + nom + ' ; ' + A.noms[h[2]] + ' ; ' + B.noms[h[3]] + ' ; p=' + h[4] + ' ; flux (masque) ' + h[5] + ' ; v=' + h[6]); }
      out('Bilan ' + lot + ' : K4 ' + par[0] + ' ; melanges ' + par.slice(1, 1 + nm).reduce((s, x) => s + x, 0) + ' ; temoins retrouves ' + retrouves + ' sur ' + TM.length + ' ; duree ' + sec());
      fs.writeFileSync(path.join(DIR, 'avancement_verif_w25a_' + lot + '.txt'), lot + ' : fini ; ' + new Date().toLocaleTimeString('fr-FR') + '\n');
    } else if (mode === 'exe') {
      const secrets = JSON.parse(fs.readFileSync(fS, 'utf8')), parNom = new Map(); let ok = 0;
      out('Programme du sous-agent (copie de w25a.exe dans work/W25-Va) lance sur MES temoins, lots entiers -- ' + new Date().toLocaleString('fr-FR'));
      for (const f of ['route.txt', 'rot.txt']) for (const l of fs.readFileSync(path.join(W, 'W15-R', f), 'utf8').split(/\r?\n/)) { if (!l) continue; const c = l.split('\t'); parNom.set(c[0], cle(Uint8Array.from(c[2].trim().split(/\s+/), Number))); }
      for (const s of secrets) {
        const f = path.join(W, 'W25-Va', 'verifp_' + s.lot + '_hits.tsv'); if (!fs.existsSync(f)) { out(s.id + ' : fichier absent'); continue; }
        const L = fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(x => x.startsWith(s.id + '\t')).map(x => x.split('\t'));
        const k1 = parNom.get(s.T1), k2 = parNom.get(s.T2), exact = L.filter(c => parNom.get(c[2]) === k1 && parNom.get(c[3]) === k2 && +c[4] === s.flux && +c[5] === s.p);
        if (exact.length) ok++;
        out(s.id + ' (' + s.nomJob + ', p=' + s.p + ', flux ' + s.flux + ') : ' + (exact.length ? 'RETROUVE' : 'NON RETROUVE') + ' ; lignes pour ce texte : ' + L.length + (exact.length ? ' ; lecture exacte sur les lettres fixees : ' + ([...exact[0][9]].every((ch, i) => ch === '.' || ch === s.plain[i]) ? 'oui' : 'NON') : ''));
      }
      out('Bilan : ' + ok + ' temoins retrouves sur ' + secrets.length + ' par le programme du sous-agent.');
    } else out('modes : struct | test | temoins | k4 <L1|L2> [n] | exe');
  })().catch(e => { console.error(e); process.exit(1); });
}
