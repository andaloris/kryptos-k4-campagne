// W16-E : recomptage par la session principale (18/12), programme ecrit a part (aucun code du sous-agent).
// Usage : node verif_principale.js calc <premier texte> <dernier texte exclu> <fichier de sortie .json>   (un fil par appel)
//         node verif_principale.js bilan > verif_principale.txt          (lit vp_part_*.json et compare aux sorties du sous-agent)
//   Lancement : verif_principale.sh (7 appels "calc" en parallele, puis "bilan").
// Hypothese rejouee : modele de E52 lot A (deux cles periodiques libres, meme tableau, 4 flux), T dans les familles ROUTE, RAIL,
//   ROT de W15-R, periodes p1 et p2 de 2 a 52, jeu de base ; K4 et les 20 melanges de ../W13-K/textes_nul.txt.
//   Pour K4 seulement : aussi la famille W5-C (../W15-R/w5c.txt).
// Sortie de "calc" : par texte, par famille, comptes des systemes coherents par flux et par nombre de verifications h, separes en
//   couples ANCIENS (les deux periodes <= 26) et NOUVEAUX (au moins une periode > 26) ; pour K4, la liste des systemes a h >= 4.
// "bilan" : comparaison ligne a ligne avec ra_<famille>_cnt.tsv (passe 2-26) et rb_<famille>_cnt.tsv (passe 2-52) du sous-agent ;
//   tableau K4 contre melanges sur les couples nouveaux ; systemes de K4 a h >= 5 ; systemes de la route #1453.
'use strict';
const fs = require('fs'), path = require('path');
const DIR = __dirname, N = 97, PMIN = 2, PMAX = 52;
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ', SN = ['std-D', 'std-S', 'kry-D', 'kry-S'];
const FAMS = ['route', 'rail', 'rot'];
const J = JSON.parse(fs.readFileSync(path.join(DIR, '..', 'W6-F', 'jeux.json'), 'utf8'));
const KNOWN = new Array(N).fill(null); J.pairs.forEach(p => { KNOWN[p.pos] = p.p; });
const POS = []; for (let i = 0; i < N; i++) if (KNOWN[i]) POS.push(i);
const TEXTES = fs.readFileSync(path.join(DIR, '..', 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].trim() }; });
if (POS.length !== 24 || TEXTES.length !== 21 || TEXTES[0].t !== J.K4) throw new Error('donnees');
const IDXK = new Int8Array(26); for (let x = 0; x < 26; x++) IDXK[x] = KRY.indexOf(STD[x]);

function charge(fichier) { const g = new Map(); let n = 0; for (const ln of fs.readFileSync(fichier, 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'), v = f[2].trim().split(/\s+/); if (v.length !== N) throw new Error('ligne invalide ' + f[0]); n++;
    let k = ''; for (const i of POS) k += String.fromCharCode(+v[i]); k += '|' + f[1]; if (!g.has(k)) g.set(k, { d: f[0], T: POS.map(i => +v[i]) }); } return { groupes: [...g.values()], lignes: n }; }

function compte(groupes, texte, garde) { // garde : garder la liste des systemes a h >= 4
  const m = 24, C = Array.from(texte, ch => ch.charCodeAt(0) - 65);
  const IM = new Uint8Array((PMAX + 1) * m); for (let p = PMIN; p <= PMAX; p++) for (let j = 0; j < m; j++) IM[p * m + j] = POS[j] % p;
  const cnt = [0, 1].map(() => [0, 1, 2, 3].map(() => new Array(25).fill(0))), stru = [new Array(25).fill(0), new Array(25).fill(0)], forts = [];
  const par = new Int32Array(128), pot = new Int32Array(512), TM = new Uint8Array((PMAX + 1) * m), dd = new Int32Array(4 * m);
  for (const G of groupes) {
    for (let j = 0; j < m; j++) { const t = G.T[j], cs = C[t], ps = KNOWN[POS[j]].charCodeAt(0) - 65, ck = IDXK[cs], pk = IDXK[ps]; dd[j * 4] = cs - ps; dd[j * 4 + 1] = cs + ps; dd[j * 4 + 2] = ck - pk; dd[j * 4 + 3] = ck + pk; for (let p = PMIN; p <= PMAX; p++) TM[p * m + j] = t % p; }
    for (let p1 = PMIN; p1 <= PMAX; p1++) for (let p2 = PMIN; p2 <= PMAX; p2++) { const n = p1 + p2, cl = (p1 > 26 || p2 > 26) ? 1 : 0; for (let q = 0; q < n; q++) par[q] = q; let alive = 15, h = 0;
      for (let j = 0; j < m; j++) { let ra = IM[p1 * m + j], a0 = 0, a1 = 0, a2 = 0, a3 = 0; while (par[ra] !== ra) { const q = ra << 2; a0 += pot[q]; a1 += pot[q + 1]; a2 += pot[q + 2]; a3 += pot[q + 3]; ra = par[ra]; }
        let rb = p1 + TM[p2 * m + j], b0 = 0, b1 = 0, b2 = 0, b3 = 0; while (par[rb] !== rb) { const q = rb << 2; b0 += pot[q]; b1 += pot[q + 1]; b2 += pot[q + 2]; b3 += pot[q + 3]; rb = par[rb]; }
        const e = j << 2;
        if (ra === rb) { h++; if ((alive & 1) && (a0 - b0 - dd[e]) % 26 !== 0) alive &= ~1; if ((alive & 2) && (a1 - b1 - dd[e + 1]) % 26 !== 0) alive &= ~2; if ((alive & 4) && (a2 - b2 - dd[e + 2]) % 26 !== 0) alive &= ~4; if ((alive & 8) && (a3 - b3 - dd[e + 3]) % 26 !== 0) alive &= ~8; }
        else { par[rb] = ra; const q = rb << 2; pot[q] = a0 - dd[e] - b0; pot[q + 1] = a1 - dd[e + 1] - b1; pot[q + 2] = a2 - dd[e + 2] - b2; pot[q + 3] = a3 - dd[e + 3] - b3; } }
      stru[cl][h]++; if (!alive) continue;
      for (let s = 0; s < 4; s++) if (alive & (1 << s)) { cnt[cl][s][h]++; if (garde && h >= 4) forts.push({ cl, s, p1, p2, h, d: G.d }); } } }
  return { cnt, stru, forts };
}

const mode = process.argv[2];
if (mode === 'calc') {
  const i0 = +process.argv[3], i1 = +process.argv[4], sortie = process.argv[5], t0 = Date.now(), F = {}, info = {};
  for (const f of FAMS) { const c = charge(path.join(DIR, '..', 'W15-R', f + '.txt')); F[f] = c.groupes; info[f] = { lignes: c.lignes, groupes: c.groupes.length }; }
  const res = [];
  for (let i = i0; i < i1; i++) { const r = { id: TEXTES[i].id, fam: {} };
    for (const f of FAMS) r.fam[f] = compte(F[f], TEXTES[i].t, i === 0);
    if (i === 0) { const c = charge(path.join(DIR, '..', 'W15-R', 'w5c.txt')); info.w5c = { lignes: c.lignes, groupes: c.groupes.length }; r.fam.w5c = compte(c.groupes, TEXTES[i].t, false); }
    res.push(r); fs.writeFileSync(path.join(DIR, 'avancement_vp_' + i0 + '.txt'), (i - i0 + 1) + ' ' + (i1 - i0) + ' verif principale ' + i0); }
  fs.writeFileSync(sortie, JSON.stringify({ info, res, duree: Math.round((Date.now() - t0) / 1000) }));
} else if (mode === 'bilan') {
  const out = s => console.log(s), R = {}, durees = []; let info = null;
  for (const f of fs.readdirSync(DIR).filter(x => /^vp_part_\d+\.json$/.test(x))) { const p = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); for (const r of p.res) R[r.id] = r; if (p.info.w5c) info = p.info; durees.push(p.duree); }
  out('Recomptage W16-E par la session principale -- ' + new Date().toLocaleString('fr-FR'));
  out('Textes recomptes : ' + Object.keys(R).length + ' sur 21 ; durees des 7 fils : ' + durees.join(', ') + ' s');
  out('Familles relues : ' + Object.keys(info).map(f => f + ' ' + info[f].lignes + ' permutations, ' + info[f].groupes + ' groupes').join(' ; '));
  const lis = nom => { const m = new Map(); if (!fs.existsSync(nom)) return null; for (const ln of fs.readFileSync(nom, 'utf8').split(/\r?\n/)) { const f = ln.split('\t'); if (f.length < 5 || f[0] === 'texte' || f[1] !== '0') continue; const k = f[0] + '|' + f[2] + '|' + f[3]; m.set(k, (m.get(k) || 0) + (+f[4])); } return m; };
  out(''); out('== Comparaison ligne a ligne avec le sous-agent (texte, flux, h), jeu de base ==');
  for (const f of FAMS.concat(['w5c'])) { const ra = lis(f === 'w5c' ? path.join(DIR, '..', 'W15-R', 'reg_cnt.tsv') : path.join(DIR, 'ra_' + f + '_cnt.tsv')), rb = lis(path.join(DIR, 'rb_' + f + '_cnt.tsv')); let okA = 0, koA = 0, okB = 0, koB = 0; const ex = [];
    for (const id of Object.keys(R)) { const c = R[id].fam[f]; if (!c) continue;
      for (let s = 0; s < 4; s++) for (let h = 0; h < 25; h++) { const a = c.cnt[0][s][h], b = a + c.cnt[1][s][h], k = id + '|' + SN[s] + '|' + h, la = ra ? (ra.get(k) || 0) : -1, lb = rb ? (rb.get(k) || 0) : -1;
        if (a || la > 0) { if (a === la) okA++; else { koA++; if (ex.length < 4) ex.push('2-26 ' + k + ' ici ' + a + ' sous-agent ' + la); } }
        if (b || lb > 0) { if (b === lb) okB++; else { koB++; if (ex.length < 4) ex.push('2-52 ' + k + ' ici ' + b + ' sous-agent ' + lb); } } } }
    out(f + ' : passe 2-26 identiques ' + okA + ', ecarts ' + koA + ' ; passe 2-52 identiques ' + okB + ', ecarts ' + koB); for (const e of ex) out('    ' + e); }
  out(''); out('== Couples NOUVEAUX, trois familles, tous flux : K4 contre les 20 melanges (recompte ici) ==');
  const nouv = (id, fams, hmin) => { let n = 0; for (const f of fams) for (let s = 0; s < 4; s++) for (let h = hmin; h < 25; h++) n += R[id].fam[f].cnt[1][s][h]; return n; };
  const ids = Object.keys(R).filter(x => x !== 'K4');
  for (const [nom, fams] of [['trois familles', FAMS], ['route', ['route']], ['rail', ['rail']], ['rot', ['rot']]]) for (const hmin of [3, 4, 5, 6]) { const k = nouv('K4', fams, hmin), v = ids.map(id => nouv(id, fams, hmin));
    out(nom + ', h >= ' + hmin + ' : K4 ' + k + ' ; melanges ' + Math.min(...v) + ' a ' + Math.max(...v) + ' (moyenne ' + (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) + ') ; melanges >= K4 : ' + v.filter(x => x >= k).length + ' sur ' + v.length + (hmin === 5 && nom === 'trois familles' ? ' ; detail des melanges : ' + v.join(' ') : '')); }
  { let s6 = 0, st = 0; for (const f of FAMS) R.K4.fam[f].stru[1].forEach((x, h) => { st += x; if (h >= 6) s6 += x; }); out('structures nouvelles : ' + st + ', dont a h >= 6 : ' + s6 + ' (' + (100 * s6 / st).toFixed(1) + ' %)'); }
  out(''); out('== K4 : systemes coherents a h >= 5, couples anciens et nouveaux ==');
  for (const f of FAMS) for (const x of R.K4.fam[f].forts) if (x.h >= 5) out((x.cl ? 'NOUVEAU ' : 'ANCIEN  ') + f + ' ' + SN[x.s] + ' p1=' + x.p1 + ' p2=' + x.p2 + ' h=' + x.h + ' ' + x.d);
  out(''); out('== K4 : systemes de la route #1453 a h >= 4 ==');
  for (const x of R.K4.fam.route.forts) if (/#1453$/.test(x.d)) out((x.cl ? 'NOUVEAU ' : 'ANCIEN  ') + SN[x.s] + ' p1=' + x.p1 + ' p2=' + x.p2 + ' h=' + x.h);
  { const hors = (id, hmin) => nouv(id, FAMS, hmin); const k4sans = R.K4.fam.route.forts.filter(x => x.cl && /#1453$/.test(x.d));
    for (const hmin of [4, 5]) { const k = hors('K4', hmin) - k4sans.filter(x => x.h >= hmin).length, v = ids.map(id => hors(id, hmin)); out('K4 sans la route #1453 (connue avant le calcul), h >= ' + hmin + ' : ' + k + ' ; melanges >= ce nombre : ' + v.filter(x => x >= k).length + ' sur 20'); } }
  if (R.K4.fam.w5c) { const c = R.K4.fam.w5c.cnt[1]; out(''); out('== K4, famille W5-C, couples nouveaux : ' + [3, 4, 5, 6, 7].map(h => 'h=' + h + ' : ' + c.reduce((a, cs) => a + cs[h], 0)).join(' ; ') + '  (sous-agent : h=4 45 ; h=5 1 ; rien au-dessus)'); }
} else { console.error('mode inconnu'); process.exit(1); }
