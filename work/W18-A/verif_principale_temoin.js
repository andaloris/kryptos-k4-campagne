// W18-A : temoins plantes pour les JOINTURES de verif_principale.js (session principale, 18/12).
// Usage : node verif_principale_temoin.js > verif_principale_temoin.txt   (quelques secondes ; AUCUN calcul sur K4)
// Pourquoi : verif_principale.js trouve 0 cellule coherente en (P) et en (C) pour tous les textes ; il faut montrer que ses
//   jointures retrouvent une cellule quand il y en a une. Pour chaque lot, on fabrique les 24 lettres chiffrees aux positions
//   connues a partir d'un masque tire au hasard et de deux flux choisis, puis on cherche avec les memes fonctions (recopiees
//   de verif_principale.js : aretes, table, sonde, sig). Attendu : la cellule plantee est retrouvee dans chaque lot.
'use strict';
const fs = require('fs'), path = require('path');
const DIR = __dirname, N = 97, AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], m26 = x => ((x % 26) + 26) % 26;
let seed = 20261218; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 9) % n; }; // bits hauts : le bit bas de ce generateur alterne (premier essai : que std et signes +)
const J = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'W6-F', 'jeux.json'), 'utf8'));
const pairs = J.pairs.slice().sort((a, b) => a.pos - b.pos), POS = pairs.map(p => p.pos), CL = pairs.map(p => p.p);
const WS = [], vus = new Set();
for (const ln of fs.readFileSync(path.join(DIR, '..', 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), tx = (f.length > 1 ? f[1] : f[0]).toUpperCase().replace(/[^A-Z]/g, ''); for (let o = 0; o + N <= tx.length; o++) { const s = tx.substr(o, N); if (vus.has(s)) continue; vus.add(s); WS.push(s); } }
const NW = WS.length, RK = AL.map(a => { const fl = new Int8Array(NW * 24); WS.forEach((s, w) => { for (let q = 0; q < 24; q++) fl[w * 24 + q] = a.indexOf(s[POS[q]]); }); return fl; });
const GL = [], vg = new Set();
for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let regle = 1; regle <= 2; regle++) { const k = new Int8Array(N); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = (x - k[j]) / 10; }
    for (let n = L; n < N; n++) k[n] = (regle === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.join(''); if (vg.has(s)) continue; vg.add(s); GL.push(Int8Array.from(POS, i => k[i])); }
const NG = GL.length, GR = new Int8Array(NG * 24); GL.forEach((v, g) => GR.set(v, g * 24));
const PLid = Int8Array.from(CL, ch => ch.charCodeAt(0) - 65), AP = AL.map(a => Int8Array.from(CL, ch => a.indexOf(ch)));
const mA = new Int8Array(26), sA = new Int32Array(26), sB = new Int32Array(26); let stamp = 0;
function bij(a, b) { stamp++; for (let q = 0; q < 24; q++) { const x = a[q], y = b[q]; if (sA[x] === stamp) { if (mA[x] !== y) return false; } else { if (sB[y] === stamp) return false; sA[x] = stamp; mA[x] = y; sB[y] = stamp; } } return true; }
function aretes(ids) { const last = new Map(), E = []; for (let q = 0; q < 24; q++) { if (last.has(ids[q])) E.push([last.get(ids[q]), q]); last.set(ids[q], q); } return E; }
function table(fl, n, E) { const m = new Map(), buf = new Array(E.length); for (let y = 0; y < n; y++) for (let s = 0; s < 2; s++) { for (let e = 0; e < E.length; e++) { const dv = fl[y * 24 + E[e][0]] - fl[y * 24 + E[e][1]]; buf[e] = m26(s ? -dv : dv); } const k = String.fromCharCode.apply(null, buf), v = m.get(k); if (v === undefined) m.set(k, [y * 2 + s]); else v.push(y * 2 + s); } return m; }
const val = new Int8Array(24);
function sonde(flX, nX, E, bvec, tbl, flY, memeFamille, socle, a, b, trouve) { let c = 0; const buf = new Array(E.length);
  for (let x = 0; x < nX; x++) for (let s1 = 0; s1 < 2; s1++) { for (let e = 0; e < E.length; e++) { const dx = flX[x * 24 + E[e][0]] - flX[x * 24 + E[e][1]]; buf[e] = m26(-bvec[e] - (s1 ? -dx : dx)); }
      const hits = tbl.get(String.fromCharCode.apply(null, buf)); if (hits === undefined) continue;
      for (const h of hits) { const y = h >> 1, s2 = h & 1; if (memeFamille && !(x < y)) continue;
        for (let q = 0; q < 24; q++) val[q] = m26(socle[q] + (s1 ? -1 : 1) * flX[x * 24 + q] + (s2 ? -1 : 1) * flY[y * 24 + q]);
        if (a === null ? bij(val, b) : bij(a, val)) { c++; trouve.push(x + (s1 ? '-' : '+') + ' ' + y + (s2 ? '-' : '+')); } } } return c; }
const lab = new Int8Array(26), sl = new Int32Array(26), code = new Array(24); let st = 0;
function sig(socle, fl, off, s) { st++; let n = 0; for (let q = 0; q < 24; q++) { const v = m26(socle[q] + (s ? -1 : 1) * fl[off + q]); if (sl[v] !== st) { sl[v] = st; lab[v] = n++; } code[q] = lab[v]; } return String.fromCharCode.apply(null, code); }
function masque() { const m = Array.from({ length: 26 }, (_, i) => i); for (let i = 25; i > 0; i--) { const j = rnd(i + 1), t = m[i]; m[i] = m[j]; m[j] = t; } return m; }
const out = s => console.log(s); let ok = 0, total = 0;
out('Temoins plantes des jointures de verif_principale.js -- ' + new Date().toLocaleString('fr-FR')); out('');
const FAM = { RK: tab => [RK[tab], NW], GR: () => [GR, NG] };
for (const place of ['P', 'C', 'M']) for (const [fx, fy] of [['RK', 'RK'], ['GR', 'RK'], ['RK', 'GR'], ['GR', 'GR']]) { if (place !== 'M' && fx === 'RK' && fy === 'GR') continue; // en (P) et (C) la paire {GR,RK} n'est pas ordonnee
    for (let rep = 0; rep < 2; rep++) { total++; const tab = rnd(2), [flX, nX] = FAM[fx](tab), [flY, nY] = FAM[fy](tab), mu = masque(), s1 = rnd(2), s2 = rnd(2); let x = rnd(nX), y = rnd(nY); if (fx === fy && x === y) y = (y + 1) % nY; if (fx === fy && place !== 'M' && x > y) { const t = x; x = y; y = t; }
      const sx = s1 ? -1 : 1, sy = s2 ? -1 : 1, rc = new Int8Array(24), cid = new Int8Array(24); // rangs et lettres du chiffre plante aux 24 positions
      for (let q = 0; q < 24; q++) { let r; if (place === 'P') r = m26(mu[PLid[q]] - sx * flX[x * 24 + q] - sy * flY[y * 24 + q]); else if (place === 'C') r = mu[m26(AP[tab][q] + sx * flX[x * 24 + q] + sy * flY[y * 24 + q])]; else r = m26(mu[m26(AP[tab][q] + sx * flX[x * 24 + q])] - sy * flY[y * 24 + q]); rc[q] = r; cid[q] = AL[tab].charCodeAt(r) - 65; }
      const trouve = []; let n = 0, plante;
      if (place === 'P') { const E = aretes(PLid), bv = E.map(e => rc[e[0]] - rc[e[1]]); // meme sens de sonde que le programme : RK sonde la table GR pour {GR,RK}
        if (fx === 'GR' && fy === 'RK') { n = sonde(flY, nY, E, bv, table(flX, nX, E), flX, false, rc, PLid, null, trouve); plante = y + (s2 ? '-' : '+') + ' ' + x + (s1 ? '-' : '+'); } else { n = sonde(flX, nX, E, bv, table(flY, nY, E), flY, fx === fy, rc, PLid, null, trouve); plante = x + (s1 ? '-' : '+') + ' ' + y + (s2 ? '-' : '+'); } }
      else if (place === 'C') { const E = aretes(cid), ap = AP[tab], bv = E.map(e => ap[e[0]] - ap[e[1]]);
        if (fx === 'GR' && fy === 'RK') { n = sonde(flY, nY, E, bv, table(flX, nX, E), flX, false, ap, null, cid, trouve); plante = y + (s2 ? '-' : '+') + ' ' + x + (s1 ? '-' : '+'); } else { n = sonde(flX, nX, E, bv, table(flY, nY, E), flY, fx === fy, ap, null, cid, trouve); plante = x + (s1 ? '-' : '+') + ' ' + y + (s2 ? '-' : '+'); } }
      else { const M = new Map(); for (let a = 0; a < nX; a++) for (let s = 0; s < 2; s++) { const k = sig(AP[tab], flX, a * 24, s); if (!M.has(k)) M.set(k, []); M.get(k).push(a + (s ? '-' : '+')); }
        for (let b = 0; b < nY; b++) for (let s = 0; s < 2; s++) { const k = sig(rc, flY, b * 24, s), l = M.get(k); if (!l) continue; for (const a of l) { if (fx === fy && parseInt(a) === b) continue; n++; trouve.push(a + ' ' + b + (s ? '-' : '+')); } } plante = x + (s1 ? '-' : '+') + ' ' + y + (s2 ? '-' : '+'); }
      const vu = trouve.includes(plante); if (vu) ok++;
      out('(' + place + ') {' + fx + ',' + fy + '} tableau ' + (tab ? 'KRYPTOS' : 'std') + ', cellule plantee ' + plante + ' : ' + n + ' cellule(s) coherente(s) trouvee(s), plantee ' + (vu ? 'RETROUVEE' : 'MANQUEE')); } }
out(''); out('Bilan : ' + ok + ' temoins retrouves sur ' + total);
