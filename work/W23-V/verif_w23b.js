// work/W23-V/verif_w23b.js : session principale, vague 23. RECOMPTAGE A PART de la piste W23-B (aucun code du
// sous-agent ; les listes de transpositions route.txt, rail.txt, rot.txt et *_deja.txt de work/W23-B sont lues comme
// donnees ; route, rail et rot sont identiques octet pour octet a celles de W15-R, verifiees en vague 15).
// Hypothese : Hill affine m x m (m = 2 ou 3) + UNE transposition T (T[i] = position chiffree de la lettre claire i).
//   Mode a : Hill sur le clair puis C[T[i]] = h[i].  Mode b : P'[T[i]] = P[i] puis Hill dans le repere du chiffre.
//   Blocs a partir de phase + m*j (m phases) ; rangs std ou KRYPTOS independants cote clair (pa) et cote chiffre (ac).
// Test (sens du dechiffrement) : chaque lettre connue donne p = D[r].z + e[r] (r = rang dans le bloc, z = bloc chiffre).
//   Une rangee est coherente si le systeme en (D[r], e[r]) a une solution modulo 26, c'est-a-dire modulo 2 ET modulo 13
//   (enumeration directe des 2^m et 13^m lignes D[r], differences a la premiere equation). Cellule coherente = toutes
//   les rangees. L'inversibilite de D n'est pas exigee (condition necessaire seulement, donc plus large).
// Groupes : mode a, signature = T sur les positions 20-34 et 62-74 (m = 2) ou 19-35 et 61-75 (m = 3), signatures de
//   la famille W5-C (regeneree ici : decimations, colonnes de largeur 2 a 8) ecartees ; mode b, signature = T sur les
//   24 positions connues.
// Usage   : node work/W23-V/verif_w23b.js <t2a|t2b|t3a|t3b> <prefixe> [fichier de textes id<TAB>texte ; defaut : K4]
// Sorties : <prefixe>_<lot>.txt (groupes, cellules, cellules coherentes par texte), <prefixe>_<lot>_coh.tsv (texte, lot,
//           pa, ac, phase, equations, description du groupe, signature).
'use strict';
const fs = require('fs'), N = 97, t0 = Date.now();
const [LOT, PRE, FTX] = process.argv.slice(2);
if (!/^t[23][ab]$/.test(LOT || '') || !PRE) { console.error('usage : node verif_w23b.js <t2a|t2b|t3a|t3b> <prefixe> [textes]'); process.exit(2); }
const m = +LOT[1], mode = LOT[2], AL = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'], ALN = ['std', 'kry'];
const J = JSON.parse(fs.readFileSync('work/W6-F/jeux.json', 'utf8')), KNOWN = new Array(N).fill(null); J.pairs.forEach(p => { KNOWN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i); if (POS.length !== 24) throw new Error('donnees');
const TEXTES = FTX ? fs.readFileSync(FTX, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')) : [['K4', J.K4]];
const PK = AL.map(a => POS.map(q => a.indexOf(KNOWN[q])));
const util = []; if (mode === 'b') for (const q of POS) util.push(q); else { const b = m - 1; for (let i = 21 - b; i <= 33 + b; i++) util.push(i); for (let i = 63 - b; i <= 73 + b; i++) util.push(i); }
const sig = T => { let s = ''; for (const i of util) s += String.fromCharCode(T[i]); return s; };
// ---------- famille W5-C (generateur de work/W15-H/verif_principale.js, session principale) ----------
const FAM = process.env.W23B_FAMILLE || '', excl = new Set(), W5C = [];
const garde = (T, d) => { if (FAM === 'w5c') W5C.push({ d, T }); else excl.add(sig(T)); };
if (mode === 'a' || FAM === 'w5c') { const inverse = T => { const U = new Uint8Array(N); for (let i = 0; i < N; i++) U[T[i]] = i; return U; };
  for (let a = 1; a < N; a++) for (let b = 0; b < N; b++) { const T = new Uint8Array(N); for (let i = 0; i < N; i++) T[i] = (a * i + b) % N; garde(T, 'decimation a=' + a + ' b=' + b); }
  const perms = w => { const res = [], cur = [], used = new Array(w).fill(false); (function rec() { if (cur.length === w) { res.push(cur.slice()); return; } for (let x = 0; x < w; x++) if (!used[x]) { used[x] = true; cur.push(x); rec(); cur.pop(); used[x] = false; } })(); return res; };
  for (let w = 2; w <= 8; w++) for (const ord of perms(w)) for (let sens = 0; sens < 2; sens++) { const lu = []; for (const c of ord) { const col = []; for (let p = c; p < N; p += w) col.push(p); if (sens === 1) col.reverse(); for (const p of col) lu.push(p); } const T = new Uint8Array(N); lu.forEach((p, k) => { T[p] = k; }); const d = 'colonnes w=' + w + ' ordre=' + ord.join('') + ' sens=' + sens; garde(T, d + ' direct'); garde(inverse(T), d + ' inverse'); } }
// ---------- groupes ----------
const FICH = mode === 'a' ? ['route', 'rail', 'rot', 'route_deja', 'rail_deja', 'rot_deja'] : ['route', 'rail', 'rot'];
const G = [], vus = new Set(); let lues = 0, ecartees = 0;
if (FAM === 'w5c') for (const { d, T } of W5C) { lues++; const s = sig(T); if (vus.has(s)) continue; vus.add(s); G.push({ d, T, s }); }
else for (const f of FICH) for (const ln of fs.readFileSync('work/W23-B/' + f + '.txt', 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const q = ln.split('\t'), T = Uint8Array.from(q[2].trim().split(/\s+/).map(Number)); if (T.length !== N) throw new Error('ligne ' + q[0]); lues++;
  const s = sig(T); if (excl.has(s)) { ecartees++; continue; } if (vus.has(s)) continue; vus.add(s); G.push({ d: q[0], T, s }); }
// ---------- test d'une rangee ----------
const Z2 = new Int32Array(24 * 3), P2 = new Int32Array(24), Z13 = new Int32Array(24 * 3), P13 = new Int32Array(24);
function rangee(n) {   // equations 1..n-1 en differences a l'equation 0, deja reduites dans Z2/P2 et Z13/P13
  let ok = false;
  for (let d = 0; d < (1 << m) && !ok; d++) { let k = 1; for (; k < n; k++) { let s = P2[k]; for (let c = 0; c < m; c++) if ((d >> c) & 1) s += Z2[k * 3 + c]; if (s & 1) break; } if (k === n) ok = true; }
  if (!ok) return false;
  if (m === 2) { for (let d0 = 0; d0 < 13; d0++) for (let d1 = 0; d1 < 13; d1++) { let k = 1; while (k < n && (d0 * Z13[k * 3] + d1 * Z13[k * 3 + 1] + P13[k]) % 13 === 0) k++; if (k === n) return true; } return false; }
  for (let d0 = 0; d0 < 13; d0++) for (let d1 = 0; d1 < 13; d1++) for (let d2 = 0; d2 < 13; d2++) { let k = 1; while (k < n && (d0 * Z13[k * 3] + d1 * Z13[k * 3 + 1] + d2 * Z13[k * 3 + 2] + P13[k]) % 13 === 0) k++; if (k === n) return true; }
  return false; }
// ---------- balayage ----------
let log = 'verif_w23b.js lot ' + LOT + ' (m = ' + m + ', mode ' + mode + ') -- ' + new Date().toLocaleString('fr-FR') + '\n';
const note = s => { log += s + '\n'; console.log(s); };
note('permutations lues ' + lues + ', ecartees (signature deja dans W5-C) ' + ecartees + ', groupes distincts ' + G.length + ' ; cellules par texte ' + G.length * m * 4);
let coh = 'texte\tlot\tpa\tac\tphase\tequations\tgroupe\tsignature\n';
const rj = [0, 1, 2].map(() => new Int32Array(24)), rz = [0, 1, 2].map(() => new Int32Array(24 * 3)), cnt = [0, 0, 0];
for (const [id, tx] of TEXTES) { if (tx.length !== N) throw new Error('texte ' + id); const CA = AL.map(a => Array.from(tx, ch => a.indexOf(ch))); let cellules = 0, ncoh = 0, eqMin = 99; const ex = [];
  for (const g of G) { const T = g.T;
    for (let ph = 0; ph < m; ph++) { cnt[0] = cnt[1] = cnt[2] = 0;
      for (let j = 0; j < 24; j++) { const q = POS[j]; let r, s;
        if (mode === 'a') { if (q < ph) continue; r = (q - ph) % m; s = q - r; if (s + m - 1 >= N) continue; const z = cnt[r]++; rj[r][z] = j; for (let c = 0; c < m; c++) rz[r][z * 3 + c] = T[s + c]; }
        else { const k = T[q]; if (k < ph) continue; r = (k - ph) % m; s = k - r; if (s + m - 1 >= N) continue; const z = cnt[r]++; rj[r][z] = j; for (let c = 0; c < m; c++) rz[r][z * 3 + c] = s + c; } }
      const neq = cnt[0] + cnt[1] + cnt[2]; if (neq < eqMin) eqMin = neq;
      for (let ac = 0; ac < 2; ac++) for (let pa = 0; pa < 2; pa++) { cellules++; let ok = true;
        for (let r = 0; r < m && ok; r++) { const n = cnt[r]; if (n <= 1) continue;
          for (let k = 1; k < n; k++) { const dp = PK[pa][rj[r][k]] - PK[pa][rj[r][0]]; P2[k] = dp & 1; P13[k] = ((-dp % 13) + 13) % 13;
            for (let c = 0; c < m; c++) { const dz = CA[ac][rz[r][k * 3 + c]] - CA[ac][rz[r][c]]; Z2[k * 3 + c] = dz & 1; Z13[k * 3 + c] = ((dz % 13) + 13) % 13; } }
          if (!rangee(n)) ok = false; }
        if (ok) { ncoh++; coh += [id, LOT, ALN[pa], ALN[ac], ph, neq, g.d, Array.from(g.s, ch => ch.charCodeAt(0)).join('.')].join('\t') + '\n'; if (ex.length < 3) ex.push(g.d + ' pa=' + ALN[pa] + ' ac=' + ALN[ac] + ' ph=' + ph); } } } }
  note(id + ' : cellules ' + cellules + ', coherentes ' + ncoh + ', equations par cellule au minimum ' + eqMin + (ex.length ? ' ; ' + ex.join(' | ') : '') + ' (' + Math.round((Date.now() - t0) / 1000) + ' s)'); }
fs.writeFileSync(PRE + '_' + LOT + '.txt', log.replace('-- ', (FAM ? 'famille ' + FAM + ' ' : '') + '-- ')); fs.writeFileSync(PRE + '_' + LOT + '_coh.tsv', coh);
