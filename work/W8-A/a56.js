// W8-A / A5 {RK, RK} et A6 {GR, RK} : deux flux de cle connus superposes, test exact par rencontre au milieu.
// A5 : etage 1 = fenetre w1 (tableau a1, forme f1), etage 2 = fenetre w2 (a2, f2). Pour chaque w1 on calcule le residu de cle
//   attendu a l'etage 2 aux 24 connus, puis on le cherche dans une table de hachage des signatures des fenetres w2 (groupes
//   de 8 positions, rangs i mod 3 ; deux groupes suffisent pour une erreur, un groupe pour delta).
// A6 : memes principes, un des deux flux est un flux Gromark (chiffres) : on parcourt les fenetres RK et on cherche les
//   flux Gromark (111 100) dans une table ; deux ordres (GR>RK, RK>GR).
// Jeux : base, un connu retire (1 erreur, pas d'autocle donc une seule equation en moins), bloc 2 decale de +-1 (indices de cle
//   des deux flux). Clair entier fixe : decrypte et note (quadgrammes).
// Usage : node a56.js A5|A6 <ct de> <ct a> <prefixe> [fichier temoin].  Sorties : <prefixe>_hits.tsv, _cnt.tsv, _essais.txt, _avance.txt.
// Date : 14/12/2026.
'use strict';
const L8 = require('./lib8.js');
const { E, C, AIDX, ALET, FWD, SK, SX, NK, KPOS, KPL, KPIDX, kidx, DELTAS, lfpEq, Cnt, ctIdx, AL, FORMS } = L8;
const TEST = process.argv[2];
const S = L8.setup(process.argv.slice(3));
const WN = L8.loadWindows();
const GS = TEST === 'A6' ? L8.loadStreams() : null;
// table triee : cles (Float64) -> ids
class Tab {
  constructor(keys) { const n = keys.length, idx = Int32Array.from({ length: n }, (_, i) => i).sort((a, b) => keys[a] - keys[b]); this.ids = idx; this.k = Float64Array.from(idx, i => keys[i]); }
  find(key, out) { const k = this.k; let lo = 0, hi = k.length; while (lo < hi) { const m = (lo + hi) >> 1; if (k[m] < key) lo = m + 1; else hi = m; }
    for (let i = lo; i < k.length && k[i] === key; i++) out.push(this.ids[i]); }
}
const GRP = [[], [], []]; for (let r = 0; r < NK; r++) GRP[r % 3].push(r);
const tt = DELTAS.map(d => Int32Array.from(KPOS, p => kidx(p, d)));
// table pour un jeu de cles : arr (Uint8Array n*S), base b (26 ou 10), delta di, groupe g
function mkTab(arr, n, SS, b, di, g) { const keys = new Float64Array(n); for (let w = 0; w < n; w++) { let h = 0; for (const r of GRP[g]) h = h * b + arr[w * SS + tt[di][r]]; keys[w] = h; } return new Tab(keys); }
const needed = [[0, 0], [0, 1], [1, 0], [2, 0]]; // (delta idx, groupe)
const TW = AL.map((_, a) => needed.map(([di, g]) => mkTab(WN.arr[a], WN.n, WN.S, 26, di, g)));
const TG = TEST === 'A6' ? needed.map(([di, g]) => mkTab(GS.arr[0], GS.n, GS.S, 10, di, g)) : null;
const tabIdx = (di, g) => needed.findIndex(x => x[0] === di && x[1] === g);
let trials = 0;
for (const ct of S.cts) {
  const t0 = Date.now(), cI = ctIdx(ct.c);
  const cn = TEST === 'A5' ? [new Cnt('A5 RK+RK')] : [new Cnt('A6 GR>RK'), new Cnt('A6 RK>GR')];
  for (let ord = 0; ord < (TEST === 'A5' ? 1 : 2); ord++) for (let a1 = 0; a1 < 2; a1++) for (let f1 = 0; f1 < 3; f1++) for (let a2 = 0; a2 < 2; a2++) for (let f2 = 0; f2 < 3; f2++) {
    // a1,f1 : etage 1 (A5 : fenetre ; A6 : Gromark si ord 0, fenetre si ord 1) ; a2,f2 : etage 2
    const cnt = cn[ord], c2 = cI[a2];
    // tbl[r*26+k1] = residu attendu pour la cle de l'etage 2 (A5), ou chiffre Gromark (A6)
    const tbl = new Uint8Array(NK * 26);
    for (let r = 0; r < NK; r++) { const j = KPOS[r]; for (let k = 0; k < 26; k++) {
      if (TEST === 'A5') { const y = AIDX[AL[a2]][ALET[AL[a1]][FWD[f1][KPIDX[a1][r] * 26 + k]]]; tbl[r * 26 + k] = SK[f2][y * 26 + c2[j]]; }
      else if (ord === 0) { // GR (a1,f1) puis RK (a2,f2) : k = cle fenetre (indice a2)
        const yR = SX[f2][c2[j] * 26 + k]; const yG = AIDX[AL[a1]][ALET[AL[a2]][yR]]; tbl[r * 26 + k] = SK[f1][KPIDX[a1][r] * 26 + yG]; }
      else { // RK (a1,f1 ; k indice a1) puis GR (a2,f2)
        const yG = AIDX[AL[a2]][ALET[AL[a1]][FWD[f1][KPIDX[a1][r] * 26 + k]]]; tbl[r * 26 + k] = SK[f2][yG * 26 + c2[j]]; } } }
    // flux parcouru (cle k) et flux cherche (table)
    const walkArr = TEST === 'A5' ? WN.arr[a1] : (ord === 0 ? WN.arr[a2] : WN.arr[a1]);
    const walkN = WN.n, walkS = WN.S;
    const tabs = TEST === 'A5' ? TW[a2] : TG, tarr = TEST === 'A5' ? WN.arr[a2] : GS.arr[0], tS = TEST === 'A5' ? WN.S : GS.S, base = TEST === 'A5' ? 26 : 10;
    cnt.sys += walkN * (TEST === 'A5' ? WN.n : GS.n); trials += walkN * (TEST === 'A5' ? WN.n : GS.n);
    const res = new Uint8Array(NK), out = [];
    for (let w = 0; w < walkN; w++) {
      const found = new Map();
      for (let di = 0; di < 3; di++) {
        for (let r = 0; r < NK; r++) res[r] = tbl[r * 26 + walkArr[w * walkS + tt[di][r]]];
        const gl = di === 0 ? [0, 1] : [0];
        const cand = [];
        for (const g of gl) { let h = 0, ok = true; for (const r of GRP[g]) { if (base === 10 && res[r] > 9) { ok = false; break; } h = h * base + res[r]; }
          if (!ok) continue; tabs[tabIdx(di, g)].find(h, cand); }
        for (const s of cand) {
          let mm = 0, mr = -1; for (let r = 0; r < NK; r++) if (tarr[s * tS + tt[di][r]] !== res[r]) { mm++; mr = r; if (mm > 1) break; }
          if (mm > 1 || (di > 0 && mm > 0)) continue;
          const prev = found.get(s); const cls = di > 0 ? 2 : (mm === 0 ? 0 : 1);
          if (prev && prev.cls <= cls) continue;
          found.set(s, { cls, neff: mm === 0 ? NK : NK - 1, tag: cls === 0 ? 'base' : cls === 1 ? 'retrait:' + mr : 'delta:' + (di === 1 ? '-1' : '+1'), di });
        }
      }
      for (const [s, f] of found) {
        const lfp = lfpEq(f.neff); cnt.add(f.cls, lfp);
        // clair fixe : decrypter
        let st;
        if (TEST === 'A5') st = [WN.stage(w, AL[a1], FORMS[f1]), WN.stage(s, AL[a2], FORMS[f2])];
        else if (ord === 0) st = [GS.stage(s, AL[a1], FORMS[f1]), WN.stage(w, AL[a2], FORMS[f2])];
        else st = [WN.stage(w, AL[a1], FORMS[f1]), GS.stage(s, AL[a2], FORMS[f2])];
        const pl = E.decrypt(st, ct.c, DELTAS[f.di]); const sc = C.quad(pl);
        let mt = 0; for (let r = 0; r < NK; r++) if (pl[KPOS[r]] === KPL[r]) mt++;
        const par = [cnt.name, 'a1=' + AL[a1], FORMS[f1], 'a2=' + AL[a2], FORMS[f2], TEST === 'A5' ? WN.id(w) + ' | ' + WN.id(s) : (ord === 0 ? GS.id(s) + ' | ' + WN.id(w) : WN.id(w) + ' | ' + GS.id(s))].join(' ');
        L8.best(cnt, sc, par);
        S.hits.write([ct.name, cnt.name, par, ['base', 'retrait', 'delta'][f.cls], f.tag, 'neff=' + f.neff, lfp.toFixed(1), 'connus_ok=' + mt, sc.toFixed(3), C.toStr(pl)].join('\t') + '\n');
      }
    }
  }
  L8.finish(S, TEST, ct, cn, t0);
}
S.hits.end(); S.cnt.end();
L8.essais(S, TEST, 'chiffres ' + S.cts.length + ' systemes balayes ' + trials + ' (x 27 jeux, rencontre au milieu)');
