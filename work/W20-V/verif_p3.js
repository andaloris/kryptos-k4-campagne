// verif_p3.js -- session principale, 19/12. Recomptage PARTIEL du lot cle-mot de W20-A (P3), programme ecrit a part.
// Hypothese rejouee (celle de W20-A, aucune nouvelle) : Playfair + cle periodique donnee par un MOT.
//   k[i mod p] = rang de la lettre du mot dans le tableau (std ou KRYPTOS).
//   P3A (cle APRES Playfair) : D = C - k (form C-k) ou k - C, carre 6x6, et 5x5 si l'ensemble des lettres de D
//        (hors lettre isolee : 96 en phase 0, 0 en phase 1) et du clair connu tient en 25 lettres.
//   P3B (cle AVANT Playfair) : P' = P + k ou k - P, carre 6x6.
//   Digrammes (2k+o, 2k+1+o) entierement connus : 11 par phase. Lettre doublee ou lettre chiffree en elle-meme : rejet.
// Solveur : le mien, de work/W19-B/verif_principale.js (autre methode que celle du sous-agent), budget 3 M noeuds,
//   appels non resolus comptes a part.
// Usage : node work/W20-V/verif_p3.js THEM|a-b <ids de textes, ex. K4,M01> <prefixe de sortie>
//   THEM = les 132 mots de work/W4-K/mots.txt ; a-b = mots du dictionnaire work/W9-L/mots.txt de longueur a a b,
//   sans les mots thematiques. Sorties : <prefixe>_cnt.tsv (cellule x texte : coherents, "uN" si non resolus),
//   <prefixe>_liste.tsv (texte, cellule, mot), <prefixe>_log.txt. 3 fils.
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path');
const B = require(path.join(__dirname, '..', 'W19-B', 'verif_principale.js'));
const N = 97, STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function cellules(p) {
  const l = [];
  for (let tab = 0; tab < 2; tab++) for (let f = 0; f < 2; f++) for (let o = 0; o < 2; o++) for (const sq of [6, 5])
    l.push('P3A|T=' + B.TNOM[tab] + '|form=' + (f === 0 ? 'C-k' : 'k-C') + '|p=' + p + '|ph=' + o + '|sq=' + sq);
  for (let tab = 0; tab < 2; tab++) for (let f = 0; f < 2; f++) for (let o = 0; o < 2; o++)
    l.push('P3B|T=' + B.TNOM[tab] + '|form=' + (f === 0 ? 'P+k' : 'k-P') + '|p=' + p + '|ph=' + o + '|sq=6');
  return l;
}
if (!isMainThread) {
  const { KN, TX } = B.charge(), resoudre = B.creeSolveur(), { mots, textes } = workerData;
  const coh = {}, nr = {}, liste = []; let appels = 0;
  const inc = (o, k) => { o[k] = (o[k] || 0) + 1; };
  for (const w of mots) {
    const p = w.length;
    for (let tab = 0; tab < 2; tab++) {
      const T = B.TABS[tab], key = Array.from(w, ch => T.indexOf(ch)), lettre = k => T.charCodeAt(B.m26(k)) - 65;
      for (const t of textes) {
        const txt = TX[t].t, R = Int8Array.from(txt, ch => T.indexOf(ch));
        for (let f = 0; f < 2; f++) for (let o = 0; o < 2; o++) {
          const pos = B.digr(KN, o), iso = o === 0 ? 96 : 0;
          const dl = i => lettre(f === 0 ? R[i] - key[i % p] : key[i % p] - R[i]);
          const l2 = pos.map(i => [KN[i], KN[i + 1], dl(i), dl(i + 1)]);
          let rejet = false; for (const q of l2) if (q[2] === q[3] || q[0] === q[2] || q[1] === q[3]) { rejet = true; break; }
          const base = 'P3A|T=' + B.TNOM[tab] + '|form=' + (f === 0 ? 'C-k' : 'k-C') + '|p=' + p + '|ph=' + o + '|sq=';
          if (!rejet) {
            appels++; const v6 = resoudre(l2, 6), k6 = base + '6\t' + t;
            if (v6 > 0) { inc(coh, k6); liste.push(TX[t].id + '\t' + base + '6\t' + w); } else if (v6 < 0) inc(nr, k6);
            const set = new Set(); for (let i = 0; i < N; i++) if (i !== iso) set.add(dl(i)); for (const q of l2) { set.add(q[0]); set.add(q[1]); }
            if (set.size <= 25) { appels++; const v5 = resoudre(l2, 5), k5 = base + '5\t' + t;
              if (v5 > 0) { inc(coh, k5); liste.push(TX[t].id + '\t' + base + '5\t' + w); } else if (v5 < 0) inc(nr, k5); }
          }
          const pl = i => lettre(f === 0 ? T.indexOf(STD[KN[i]]) + key[i % p] : key[i % p] - T.indexOf(STD[KN[i]]));
          const l3 = pos.map(i => [pl(i), pl(i + 1), txt.charCodeAt(i) - 65, txt.charCodeAt(i + 1) - 65]);
          let rej3 = false; for (const q of l3) if (q[0] === q[1] || q[2] === q[3] || q[0] === q[2] || q[1] === q[3]) { rej3 = true; break; }
          if (!rej3) { appels++; const v = resoudre(l3, 6), id = 'P3B|T=' + B.TNOM[tab] + '|form=' + (f === 0 ? 'P+k' : 'k-P') + '|p=' + p + '|ph=' + o + '|sq=6', k3 = id + '\t' + t;
            if (v > 0) { inc(coh, k3); liste.push(TX[t].id + '\t' + id + '\t' + w); } else if (v < 0) inc(nr, k3); }
        }
      }
    }
  }
  parentPort.postMessage({ coh, nr, liste, appels });
} else {
  const [src, idsArg, prefixe] = process.argv.slice(2);
  if (!src || !idsArg || !prefixe) { console.error('usage : node verif_p3.js THEM|a-b ids prefixe'); process.exit(1); }
  const t0 = Date.now(), { TX } = B.charge();
  const textes = idsArg.split(',').map(id => { const i = TX.findIndex(x => x.id === id); if (i < 0) throw new Error('texte ' + id); return i; });
  const them = fs.readFileSync(path.join(__dirname, '..', 'W4-K', 'mots.txt'), 'utf8').split(/\r?\n/).map(x => x.trim().split(/\s/)[0].toUpperCase()).filter(x => /^[A-Z]+$/.test(x));
  let mots;
  if (src === 'THEM') mots = them;
  else { const [a, b] = src.split('-').map(Number), ex = new Set(them), vus = new Set(); mots = [];
    for (const l of fs.readFileSync(path.join(__dirname, '..', 'W9-L', 'mots.txt'), 'utf8').split(/\r?\n/)) { const w = l.split('\t')[0].trim().toUpperCase();
      if (!/^[A-Z]+$/.test(w) || w.length < a || w.length > b || ex.has(w) || vus.has(w)) continue; vus.add(w); mots.push(w); } }
  const lots = [[], [], []]; mots.forEach((w, i) => lots[i % 3].push(w));
  Promise.all(lots.map(l => new Promise((ok, ko) => { const w = new Worker(__filename, { workerData: { mots: l, textes } }); w.on('message', ok); w.on('error', ko); }))).then(R => {
    const coh = {}, nr = {}; let appels = 0, liste = [];
    for (const r of R) { appels += r.appels; liste = liste.concat(r.liste); for (const k in r.coh) coh[k] = (coh[k] || 0) + r.coh[k]; for (const k in r.nr) nr[k] = (nr[k] || 0) + r.nr[k]; }
    const longueurs = [...new Set(mots.map(w => w.length))].sort((x, y) => x - y), L = ['id\t' + textes.map(t => TX[t].id).join('\t')];
    let totNr = 0; for (const k in nr) totNr += nr[k];
    for (const p of longueurs) for (const id of cellules(p)) L.push(id + '\t' + textes.map(t => { const k = id + '\t' + t; return (coh[k] || 0) + (nr[k] ? 'u' + nr[k] : ''); }).join('\t'));
    fs.writeFileSync(prefixe + '_cnt.tsv', L.join('\n') + '\n'); fs.writeFileSync(prefixe + '_liste.tsv', liste.sort().join('\n') + (liste.length ? '\n' : ''));
    const parL = longueurs.map(p => p + ':' + mots.filter(w => w.length === p).length).join(' ');
    const log = 'source=' + src + ' mots=' + mots.length + ' par_longueur=' + parL + ' textes=' + textes.map(t => TX[t].id).join(',') + ' appels_solveur=' + appels + ' non_resolus=' + totNr + ' coherents=' + liste.length + ' temps_s=' + ((Date.now() - t0) / 1000).toFixed(1) + ' fils=3 fin=' + new Date().toLocaleString('fr-FR');
    fs.writeFileSync(prefixe + '_log.txt', log + '\n'); console.log(log);
  }).catch(e => { console.error(e); process.exit(1); });
}
