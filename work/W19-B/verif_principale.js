// W19-B : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent).
// Usage : node verif_principale.js > verif_principale.txt   (3 fils, quelques minutes, pas de carte)
// Hypothese rejouee : Playfair (carre 6x6 a cases libres, ou 5x5 quand il n'est pas le dernier etage ; digrammes
//   (2k+o, 2k+1+o), o = 0 ou 1 ; meme ligne : case a droite ; meme colonne : case en dessous ; rectangle : ligne de la
//   premiere, colonne de l'autre) + UN etage : B1 autocle par le chiffre apres (A(D_i) = A(C_i) - s.A(C_{i-L})) ;
//   B2 cle periodique p 1-3 apres (D = C - k ou k - C) ; B3 cle periodique p 1-3 avant (P' = P + k ou k - P), 6x6.
// Solveur ecrit ici, autre methode que celle du sous-agent (lui : placement des lettres par retour arriere) :
//   chaque digramme est dans l'un de trois cas (meme ligne, meme colonne, rectangle), qui sont exclusifs et couvrent
//   tout ; on branche sur le cas, on tient pour chaque lettre une classe de ligne et une classe de colonne avec un
//   ecart modulo n (fusion par renumerotation), on coupe des qu'un ecart se contredit, que deux lettres tombent dans
//   la meme case, qu'une inegalite de rectangle est violee ou qu'une ligne depasse n lettres ; a la feuille on place
//   les classes par retour arriere. Tout verdict COHERENT rend un carre, reverifie ici en chiffrant les digrammes.
// Validation du solveur avant K4 : (1) carres 3x3 contre la force brute (tous les placements), verdicts identiques
//   exiges ; (2) temoins plantes 5x5 et 6x6 (11 digrammes chiffres avec un carre tire au hasard) : coherent exige.
// Recomptage : B1 les 1 536 cellules, B2 les 48, B3 les 24, pour K4 ET les 20 melanges ; compare valeur par valeur a
//   run_b1.tsv, run_b2.tsv, run_b3.tsv (B1 : 0 ou 1 ; B2/B3 : nombre de cles coherentes). Budget par appel : 3 000 000
//   noeuds ; un appel non resolu est compte a part et n'entre pas dans la comparaison.
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path');
const DIR = __dirname, N = 97, STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', TABS = [STD, 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], TNOM = ['std', 'kry'];
const m26 = x => ((x % 26) + 26) % 26, BUDGET = 3000000;

// ---------- solveur ----------
function creeSolveur() {
  const rc = new Int8Array(26), ro = new Int8Array(26), cc = new Int8Array(26), co = new Int8Array(26), cnt = new Int8Array(26 * 7);
  const SV = []; for (let k = 0; k < 40; k++) SV.push([new Int8Array(26), new Int8Array(26), new Int8Array(26), new Int8Array(26)]);
  let n = 6, nodes = 0, over = false, play = [], cons = [], dR = [], dC = [], grille = null;
  const mod = x => ((x % n) + n) % n;
  function uR(x, y, d) { if (rc[x] === rc[y]) return mod(ro[x] - ro[y] - d) === 0; const cy = rc[y], cx = rc[x], base = ro[x] - d - ro[y]; for (let z = 0; z < 26; z++) if (rc[z] === cy) { rc[z] = cx; ro[z] = mod(ro[z] + base); } return true; }
  function uC(x, y, d) { if (cc[x] === cc[y]) return mod(co[x] - co[y] - d) === 0; const cy = cc[y], cx = cc[x], base = co[x] - d - co[y]; for (let z = 0; z < 26; z++) if (cc[z] === cy) { cc[z] = cx; co[z] = mod(co[z] + base); } return true; }
  function ok() { for (const [x, y] of dR) if (rc[x] === rc[y] && ro[x] === ro[y]) return false; for (const [x, y] of dC) if (cc[x] === cc[y] && co[x] === co[y]) return false;
    const np = play.length; for (let i = 1; i < np; i++) { const x = play[i]; for (let j = 0; j < i; j++) { const y = play[j]; if (rc[x] === rc[y] && ro[x] === ro[y] && cc[x] === cc[y] && co[x] === co[y]) return false; } }
    cnt.fill(0); for (let i = 0; i < np; i++) if (++cnt[rc[play[i]] * 7 + ro[play[i]]] > n) return false; cnt.fill(0); for (let i = 0; i < np; i++) if (++cnt[cc[play[i]] * 7 + co[play[i]]] > n) return false; return true; }
  function feuille() { const taille = (arr, c) => play.filter(x => arr[x] === c).length, rcs = [...new Set(play.map(x => rc[x]))].sort((a, b) => taille(rc, b) - taille(rc, a)), ccs = [...new Set(play.map(x => cc[x]))].sort((a, b) => taille(cc, b) - taille(cc, a));
    const sr = new Int8Array(26).fill(-1), sc = new Int8Array(26).fill(-1), vars = []; for (let i = 0; i < Math.max(rcs.length, ccs.length); i++) { if (i < rcs.length) vars.push([0, rcs[i]]); if (i < ccs.length) vars.push([1, ccs[i]]); }
    const np = play.length;
    function verif() { for (const [x, y] of dR) if (sr[rc[x]] >= 0 && sr[rc[y]] >= 0 && mod(sr[rc[x]] + ro[x]) === mod(sr[rc[y]] + ro[y])) return false; for (const [x, y] of dC) if (sc[cc[x]] >= 0 && sc[cc[y]] >= 0 && mod(sc[cc[x]] + co[x]) === mod(sc[cc[y]] + co[y])) return false;
      for (let i = 1; i < np; i++) { const x = play[i]; if (sr[rc[x]] < 0 || sc[cc[x]] < 0) continue; const rx = mod(sr[rc[x]] + ro[x]), cx = mod(sc[cc[x]] + co[x]); for (let j = 0; j < i; j++) { const y = play[j]; if (sr[rc[y]] < 0 || sc[cc[y]] < 0) continue; if (rx === mod(sr[rc[y]] + ro[y]) && cx === mod(sc[cc[y]] + co[y])) return false; } } return true; }
    function place(v) { if (++nodes > BUDGET) { over = true; return false; } if (v === vars.length) return true; const [t, c] = vars[v], arr = t ? sc : sr, lim = v < 2 ? 1 : n; for (let val = 0; val < lim; val++) { arr[c] = val; if (verif() && place(v + 1)) return true; if (over) break; } arr[c] = -1; return false; }
    if (!place(0)) return false; grille = play.map(x => [x, mod(sr[rc[x]] + ro[x]), mod(sc[cc[x]] + co[x])]); return true; }
  function rec(k) { if (++nodes > BUDGET) { over = true; return false; } if (k === cons.length) return feuille(); const [a, b, c, d] = cons[k], s = SV[k], lr = dR.length, lc = dC.length;
    for (let cas = 0; cas < 3; cas++) { s[0].set(rc); s[1].set(ro); s[2].set(cc); s[3].set(co); let good;
      if (cas === 0) good = uR(a, b, 0) && uR(a, c, 0) && uR(a, d, 0) && uC(c, a, 1) && uC(d, b, 1);
      else if (cas === 1) good = uC(a, b, 0) && uC(a, c, 0) && uC(a, d, 0) && uR(c, a, 1) && uR(d, b, 1);
      else { good = uR(c, a, 0) && uC(c, b, 0) && uR(d, b, 0) && uC(d, a, 0); if (good) { dR.push([a, b]); dC.push([a, b]); } }
      if (good && ok() && rec(k + 1)) return true; rc.set(s[0]); ro.set(s[1]); cc.set(s[2]); co.set(s[3]); dR.length = lr; dC.length = lc; if (over) return false; } return false; }
  // cons : liste [a,b,c,d] (a,b) -> (c,d) ; rend 1 coherent (carre reverifie), 0 incoherent, -1 non resolu
  return function resoudre(liste, cote) { n = cote; nodes = 0; over = false; dR = []; dC = []; grille = null;
    for (const [a, b, c, d] of liste) if (a === b || c === d || a === c || b === d) return 0;
    const set = new Set(); for (const q of liste) for (const x of q) set.add(x); if (set.size > n * n) return 0; play = [...set];
    const reste = liste.slice(), vus = new Set(); cons = []; while (reste.length) { let bi = 0, bs = -1; for (let i = 0; i < reste.length; i++) { let sc2 = 0; for (const x of reste[i]) if (vus.has(x)) sc2++; if (sc2 > bs) { bs = sc2; bi = i; } } const q = reste.splice(bi, 1)[0]; cons.push(q); for (const x of q) vus.add(x); }
    for (let z = 0; z < 26; z++) { rc[z] = z; ro[z] = 0; cc[z] = z; co[z] = 0; }
    const r = rec(0); if (over) return -1; if (!r) return 0;
    const g = new Map(), pos = new Map(); for (const [x, rr, c2] of grille) { const key = rr * n + c2; if (g.has(key)) throw new Error('case occupee deux fois'); g.set(key, x); pos.set(x, [rr, c2]); }
    for (const [a, b, c, d] of liste) { const [ra, ca] = pos.get(a), [rb, cb] = pos.get(b); let e, f; if (ra === rb) { e = g.get(ra * n + (ca + 1) % n); f = g.get(rb * n + (cb + 1) % n); } else if (ca === cb) { e = g.get(((ra + 1) % n) * n + ca); f = g.get(((rb + 1) % n) * n + cb); } else { e = g.get(ra * n + cb); f = g.get(rb * n + ca); } if (e !== c || f !== d) throw new Error('carre rendu faux'); }
    return 1; };
}

function charge() { const J = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'W6-F', 'jeux.json'), 'utf8')), KN = new Array(N).fill(-1); J.pairs.forEach(p => { KN[p.pos] = p.p.charCodeAt(0) - 65; });
  const TX = fs.readFileSync(path.join(DIR, '..', 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
  if (TX.length !== 21 || TX[0].t !== J.K4) throw new Error('donnees'); return { KN, TX }; }
const digr = (KN, o) => { const l = []; for (let i = o; i + 1 < N; i += 2) if (KN[i] >= 0 && KN[i + 1] >= 0) l.push(i); return l; };

if (!isMainThread && require.main === module) {
  const { KN, TX } = charge(), resoudre = creeSolveur(), res = {};
  for (const t of workerData.textes) { const txt = TX[t].t, r = { b1: {}, b2: {}, b3: {}, nonres: 0, appels: 0 };
    for (let tab = 0; tab < 2; tab++) { const T = TABS[tab], R = Int8Array.from(txt, ch => T.indexOf(ch)), lettre = k => T.charCodeAt(m26(k)) - 65;
      // ----- B1 -----
      for (const s of [1, -1]) for (let L = 1; L <= 96; L++) for (let o = 0; o < 2; o++) { const pos = digr(KN, o).filter(i => i >= L), D = new Int8Array(N).fill(-1); for (let i = L; i < N; i++) D[i] = lettre(R[i] - s * R[i - L]);
          const liste = pos.map(i => [KN[i], KN[i + 1], D[i], D[i + 1]]);
          for (const sq of [6, 5]) { let v; if (sq === 5) { const set = new Set(); for (const q of liste) for (const x of q) set.add(x); const iso = o === 0 ? 96 : 0; for (let i = L; i < N; i++) if (i !== iso) set.add(D[i]); v = set.size > 25 ? 0 : (r.appels++, resoudre(liste, 5)); } else { r.appels++; v = resoudre(liste, 6); }
            if (v < 0) r.nonres++; r.b1['B1|T=' + TNOM[tab] + '|s=' + (s > 0 ? '+1' : '-1') + '|L=' + L + '|ph=' + o + '|sq=' + sq] = v; } }
      // ----- B2 et B3 -----
      for (let p = 1; p <= 3; p++) { const nk = Math.pow(26, p), key = new Int8Array(3);
        for (let f = 0; f < 2; f++) for (let o = 0; o < 2; o++) { const pos = digr(KN, o), iso = o === 0 ? 96 : 0, c2 = [0, 0], u2 = [0, 0]; let c3 = 0, u3 = 0;
            for (let kk = 0; kk < nk; kk++) { let x = kk; for (let j = p - 1; j >= 0; j--) { key[j] = x % 26; x = (x - key[j]) / 26; }
              // B2 : D = C - k (f = 0) ou k - C (f = 1)
              const dl = i => lettre(f === 0 ? R[i] - key[i % p] : key[i % p] - R[i]), liste = pos.map(i => [KN[i], KN[i + 1], dl(i), dl(i + 1)]); let rejet = false; for (const q of liste) if (q[2] === q[3] || q[0] === q[2] || q[1] === q[3]) { rejet = true; break; }
              if (!rejet) { r.appels++; const v6 = resoudre(liste, 6); if (v6 > 0) c2[0]++; else if (v6 < 0) { u2[0]++; r.nonres++; }
                const set = new Set(); for (let i = 0; i < N; i++) if (i !== iso) set.add(dl(i)); for (const q of liste) { set.add(q[0]); set.add(q[1]); } if (set.size <= 25) { r.appels++; const v5 = resoudre(liste, 5); if (v5 > 0) c2[1]++; else if (v5 < 0) { u2[1]++; r.nonres++; } } }
              // B3 : P' = P + k (f = 0) ou k - P (f = 1), puis Playfair(P') = C
              const pl = i => lettre(f === 0 ? T.indexOf(STD[KN[i]]) + key[i % p] : key[i % p] - T.indexOf(STD[KN[i]])), l3 = pos.map(i => [pl(i), pl(i + 1), txt.charCodeAt(i) - 65, txt.charCodeAt(i + 1) - 65]); let rej3 = false; for (const q of l3) if (q[0] === q[1] || q[2] === q[3] || q[0] === q[2] || q[1] === q[3]) { rej3 = true; break; }
              if (!rej3) { r.appels++; const v = resoudre(l3, 6); if (v > 0) c3++; else if (v < 0) { u3++; r.nonres++; } } }
            const fn2 = f === 0 ? 'C-k' : 'k-C', fn3 = f === 0 ? 'P+k' : 'k-P';
            r.b2['B2|T=' + TNOM[tab] + '|form=' + fn2 + '|p=' + p + '|ph=' + o + '|sq=6'] = [c2[0], u2[0]]; r.b2['B2|T=' + TNOM[tab] + '|form=' + fn2 + '|p=' + p + '|ph=' + o + '|sq=5'] = [c2[1], u2[1]]; r.b3['B3|T=' + TNOM[tab] + '|form=' + fn3 + '|p=' + p + '|ph=' + o + '|sq=6'] = [c3, u3]; } } }
    res[t] = r; }
  parentPort.postMessage(res);
} else if (require.main === module) {
  const t0 = Date.now(), out = s => console.log(s), sec = () => Math.round((Date.now() - t0) / 1000) + ' s';
  out('Recomptage W19-B par la session principale -- ' + new Date().toLocaleString('fr-FR')); out('');
  // ---------- validation du solveur (aucun calcul sur K4) ----------
  let seed = 987654321; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return (seed >>> 9) % n; };
  const resoudre = creeSolveur();
  { let same = 0, diff = 0, sat = 0; const perm = (arr, k, f, cur = [], used = new Set()) => { if (cur.length === k) return f(cur); for (const x of arr) { if (used.has(x)) continue; used.add(x); cur.push(x); if (perm(arr, k, f, cur, used)) { cur.pop(); used.delete(x); return true; } cur.pop(); used.delete(x); } return false; };
    for (let it = 0; it < 400; it++) { const m = 6 + rnd(4), nd = 2 + rnd(3), liste = []; // m lettres dans un carre 3x3, nd digrammes
      const vrai = it % 2 === 0, cells = [0, 1, 2, 3, 4, 5, 6, 7, 8]; for (let i = 8; i > 0; i--) { const j = rnd(i + 1), t = cells[i]; cells[i] = cells[j]; cells[j] = t; } const at = new Map(); for (let x = 0; x < m; x++) at.set(cells[x], x);
      for (let k = 0; k < nd; k++) { const a = rnd(m); let b = rnd(m); if (b === a) b = (a + 1) % m; if (vrai) { const ra = Math.floor(cells[a] / 3), ca = cells[a] % 3, rb = Math.floor(cells[b] / 3), cb = cells[b] % 3; let e, f; if (ra === rb) { e = at.get(ra * 3 + (ca + 1) % 3); f = at.get(rb * 3 + (cb + 1) % 3); } else if (ca === cb) { e = at.get(((ra + 1) % 3) * 3 + ca); f = at.get(((rb + 1) % 3) * 3 + cb); } else { e = at.get(ra * 3 + cb); f = at.get(rb * 3 + ca); } if (e === undefined || f === undefined) { k--; if (rnd(50) === 0) break; continue; } liste.push([a, b, e, f]); } else liste.push([a, b, rnd(m), rnd(m)]); }
      if (!liste.length) continue; const lettres = [...new Set(liste.flat())];
      const brut = perm([0, 1, 2, 3, 4, 5, 6, 7, 8], lettres.length, cur => { const pos = new Map(), g = new Map(); lettres.forEach((x, i) => { pos.set(x, cur[i]); g.set(cur[i], x); }); for (const [a, b, c, d] of liste) { if (a === b) return false; const pa = pos.get(a), pb = pos.get(b), ra = Math.floor(pa / 3), ca = pa % 3, rb = Math.floor(pb / 3), cb = pb % 3; let e, f; if (ra === rb) { e = g.get(ra * 3 + (ca + 1) % 3); f = g.get(rb * 3 + (cb + 1) % 3); } else if (ca === cb) { e = g.get(((ra + 1) % 3) * 3 + ca); f = g.get(((rb + 1) % 3) * 3 + cb); } else { e = g.get(ra * 3 + cb); f = g.get(rb * 3 + ca); } if (e !== c || f !== d) return false; } return true; });
      const v = resoudre(liste, 3); if ((v === 1) === brut && v >= 0) same++; else diff++; if (brut) sat++; }
    out('Validation 1, carres 3x3 contre la force brute : ' + same + ' verdicts identiques, ' + diff + ' ecart(s) ; instances coherentes ' + sat + ' sur ' + (same + diff)); }
  { let ok = 0, tot = 0; for (const n of [5, 6]) for (let it = 0; it < 300; it++) { const cells = Array.from({ length: n * n }, (_, i) => i); for (let i = cells.length - 1; i > 0; i--) { const j = rnd(i + 1), t = cells[i]; cells[i] = cells[j]; cells[j] = t; } const nl = n === 5 ? 25 : 26, at = new Map(); for (let x = 0; x < nl; x++) at.set(cells[x], x); const liste = []; let garde = 0;
      while (liste.length < 11 && garde++ < 2000) { const a = rnd(nl); let b = rnd(nl); if (a === b) continue; const ra = Math.floor(cells[a] / n), ca = cells[a] % n, rb = Math.floor(cells[b] / n), cb = cells[b] % n; let e, f; if (ra === rb) { e = at.get(ra * n + (ca + 1) % n); f = at.get(rb * n + (cb + 1) % n); } else if (ca === cb) { e = at.get(((ra + 1) % n) * n + ca); f = at.get(((rb + 1) % n) * n + cb); } else { e = at.get(ra * n + cb); f = at.get(rb * n + ca); } if (e === undefined || f === undefined) continue; liste.push([a, b, e, f]); }
      tot++; if (resoudre(liste, n) === 1) ok++; }
    out('Validation 2, temoins plantes 5x5 et 6x6 (11 digrammes, carre au hasard) : ' + ok + ' coherents sur ' + tot + ' ; ' + sec()); out(''); }
  // ---------- recomptage ----------
  const { TX } = charge(), lots = [[], [], []]; for (let t = 0; t < 21; t++) lots[t % 3].push(t);
  Promise.all(lots.map(tl => new Promise((ok, ko) => { const w = new Worker(__filename, { workerData: { textes: tl } }); w.on('message', ok); w.on('error', ko); }))).then(R => { const parT = {}; for (const r of R) for (const t in r) parT[t] = r[t];
    let appels = 0, nonres = 0; for (let t = 0; t < 21; t++) { appels += parT[t].appels; nonres += parT[t].nonres; }
    out('Appels du solveur : ' + appels + ' ; non resolus (budget ' + BUDGET + ' noeuds) : ' + nonres + ' ; ' + sec()); out('');
    for (const [lot, fichier] of [['b1', 'run_b1.tsv'], ['b2', 'run_b2.tsv'], ['b3', 'run_b3.tsv']]) { const L = fs.readFileSync(path.join(DIR, fichier), 'utf8').split(/\r?\n/).filter(x => x.trim()).map(x => x.split('\t')), ent = L[0]; let same = 0, diff = 0, saute = 0, absent = 0; const ex = [], k4 = [], parTexte = new Array(21).fill(0);
      for (const ln of L.slice(1)) { const id = ln[0]; for (let t = 0; t < 21; t++) { if (ent[2 + t] !== TX[t].id) throw new Error('entete'); const brutA = ln[2 + t], ca = parseInt(brutA, 10), ua = brutA.includes('u') ? parseInt(brutA.split('u')[1], 10) : 0, m = parT[t][lot][id]; if (m === undefined) { absent++; continue; }
          const cm = lot === 'b1' ? (m > 0 ? 1 : 0) : m[0], um = lot === 'b1' ? (m < 0 ? 1 : 0) : m[1]; if (cm > 0) parTexte[t]++; if (t === 0 && cm > 0) k4.push(id);
          if (um > 0 || ua > 0) { saute++; continue; } if (cm === ca) same++; else { diff++; if (ex.length < 6) ex.push(id + ' ' + TX[t].id + ' : ici ' + cm + ', sous-agent ' + brutA); } } }
      out(fichier + ' : ' + (L.length - 1) + ' cellules x 21 textes ; valeurs identiques ' + same + ', ecarts ' + diff + ', non comparees (non resolu d\'un cote) ' + saute + ', cellules absentes ici ' + absent);
      for (const e of ex) out('  ECART ' + e);
      out('  cellules coherentes par texte (K4 puis M01-M20) : ' + parTexte.join(' '));
      if (lot !== 'b1') out('  cellules ou K4 a au moins une cle coherente : ' + (k4.length ? k4.join(' ; ') : 'aucune'));
      else { const avec = k4.filter(id => { const l = +id.match(/L=(\d+)/)[1]; return l <= 72; }); out('  K4 coherent : ' + k4.length + ' cellules, dont ' + avec.length + ' avec L <= 72'); } }
    out(''); out('Duree : ' + sec());
  }).catch(e => { console.error(e); process.exit(1); });
}

// 18/12 : gardes require.main et exports ajoutes pour work/W20-*/verif_principale.js ; lancement direct inchange.
module.exports = { creeSolveur, charge, digr, TABS, TNOM, m26 };
