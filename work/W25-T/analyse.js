// W25-T analyse. Rôle : lit les sorties de w25t.exe (nul_*.txt, fam_*.txt) et écrit analyse.txt :
//   partie 1 (marges, matrice P(fi | fj) avec effectifs, lifts, probabilité conjointe, recouvrement structurel de
//   C5 et E52 avec les 24 couples alignés), partie 3 (LR par famille et par fait, IC 95 %, événement joint),
//   contrôles (b) et (c). Définitions : plan.md.
// Usage : node analyse.js   (dans work/W25-T)   Entrées : nul_NJ.txt nul_NC.txt nul_NU.txt fam_*.txt   Sortie : analyse.txt
'use strict';
const fs = require('fs'), path = require('path');
const D = __dirname; const out = []; const MODE = process.argv[2] || 'tout'; const ctl = [];
const say = s => out.push(s);
function readNul(x) {
  const f = path.join(D, `nul_${x}.txt`); if (!fs.existsSync(f)) return null;
  const L = fs.readFileSync(f, 'utf8').split(/\r?\n/); const N = +L[0].match(/N=(\d+)/)[1]; const h = new Map();
  for (const l of L) if (/^\d+ \d+$/.test(l)) { const [m, c] = l.split(' ').map(Number); h.set(m, c); }
  return { N, h };
}
const cnt = (H, mask) => { let s = 0; for (const [m, c] of H.h) if ((m & mask) === mask) s += c; return s; };
const FACTS = [['fA (C1 doublets)', 1], ['fB (C1 w21)', 2], ['fS3 (C3)', 8], ['fS4 (C4)', 16], ['fS4b', 4096], ['fS5', 32],
  ['fS6 (K?KKK)', 64], ['fC2 (C2)', 128], ['fPAR (E77)', 256]];
const fmt = x => x === 0 ? '0' : (x >= 1000 || x < 0.01) ? x.toExponential(2) : x.toPrecision(3);
const lnci = (n1, n2) => 1.96 * Math.sqrt((n1 > 0 ? 1 / n1 : 1) + (n2 > 0 ? 1 / n2 : 1));

say('# W25-T analyse (' + new Date().toISOString() + ')');
// ---------------- partie 1 ----------------
for (const X of ['NJ', 'NC', 'NU']) {
  const H = readNul(X); if (!H) { say(`(nul ${X} absent)`); continue; }
  say(`\n## Nul ${X} : N = ${H.N}`);
  say('Marges : fait  compte  P');
  for (const [nm, b] of FACTS) { const c = cnt(H, b); say(`  ${nm.padEnd(18)} ${c}  ${fmt(c / H.N)}`); }
  for (const [nm, b] of [['S (W3-P6)', 7], ['JB (plan2)', 56], ['JA (plan2)', 1536], ['S et JB', 63], ['JA et JB', 1592],
    ['S1ev', 512], ['S2ev', 1024], ['S3max>=22', 2048], ['fA et fB', 3]]) { const c = cnt(H, b); say(`  ${nm.padEnd(18)} ${c}  ${fmt(c / H.N)}`); }
  if (X === 'NU') continue;
  say('Matrice P(ligne | colonne) ; entre crochets n(ligne et colonne)/n(colonne) ; puis lift = P(l et c)/(P(l)P(c)) [IC 95 %]');
  say('colonne ->\t' + FACTS.map(f => f[0].split(' ')[0]).join('\t'));
  for (const [ni, bi] of FACTS) {
    const row = [ni.split(' ')[0]];
    for (const [nj, bj] of FACTS) { const nj_ = cnt(H, bj), nij = cnt(H, bi | bj); row.push(nj_ ? `${fmt(nij / nj_)} [${nij}/${nj_}]` : '-'); }
    say(row.join('\t'));
  }
  say('Lifts (paires) :');
  for (let a = 0; a < FACTS.length; a++) for (let b = a + 1; b < FACTS.length; b++) {
    const na = cnt(H, FACTS[a][1]), nb = cnt(H, FACTS[b][1]), nab = cnt(H, FACTS[a][1] | FACTS[b][1]);
    const exp = na * nb / H.N; const lift = nab / exp; const e = lnci(nab, Math.min(na, nb));
    const lo = nab ? lift * Math.exp(-e) : 0, hi = nab ? lift * Math.exp(e) : 3 / exp;
    const cls = lift >= 10 ? 'MEME FAIT' : (lo > 2 || hi < 0.5) ? 'DEPENDANTS' : 'indep.';
    say(`  ${FACTS[a][0].split(' ')[0]} x ${FACTS[b][0].split(' ')[0]} : n=${nab} attendu ${exp.toFixed(1)} lift ${fmt(lift)} [${fmt(lo)} ; ${fmt(hi)}] ${cls}`);
  }
  const all = [1, 2, 8, 16, 64, 128, 256].reduce((x, y) => x | y);
  say(`Tous les faits curiosités ensemble (fA fB fS3 fS4 fS6 fC2 fPAR) : ${cnt(H, all)} / ${H.N}`);
  for (const [nm, m] of [['fA fB', 3], ['fS3 fS6 fPAR', 8 | 64 | 256], ['fS3 fS4', 24], ['fS3 fC2', 136], ['fS3 fPAR', 264], ['fS6 fPAR', 320], ['fS3 fS4 fC2 fPAR', 8 | 16 | 128 | 256],
    ['fA fB fS3', 11], ['fA fB fS3 fS4', 27], ['fA fB fS3 fC2 fPAR', 3 | 8 | 128 | 256], ['fA fB fS3 fS4 fC2 fPAR', 3 | 8 | 16 | 128 | 256]])
    say(`  conjoint ${nm.padEnd(22)} ${cnt(H, m)}  P=${fmt(cnt(H, m) / H.N)}`);
}
// recouvrement structurel C5 et E52 lot B (permutations publiées ; aucune statistique de K4)
{
  const KP = []; for (let i = 21; i <= 33; i++) KP.push(i); for (let i = 63; i <= 73; i++) KP.push(i);
  const T5 = '91 92 93 94 95 96 90 83 76 69 62 55 48 41 34 27 20 13 6 5 4 3 2 1 0 7 14 21 28 35 42 49 56 63 70 77 84 85 86 87 88 89 82 75 68 61 54 47 40 33 26 19 12 11 10 9 8 15 22 29 36 43 50 57 64 71 78 79 80 81 74 67 60 53 46 39 32 25 18 17 16 23 30 37 44 51 58 65 72 73 66 59 52 45 38 31 24'.split(' ').map(Number);
  const col = (w, ord) => { const T = new Array(97); let k = 0; const nr = Math.ceil(97 / w); for (const c of ord) for (let l = 0; l < nr; l++) { const p = l * w + c; if (p < 97) T[p] = k++; } return T; };
  const T52 = col(8, [2, 3, 5, 6, 1, 0, 4, 7]);
  for (const [nm, T] of [['C5 route #1453 (work/W15-R/route.txt)', T5], ['E52 lot B colonnes w8 23561047 direct', T52]]) {
    const cpos = KP.map(i => T[i]); const inCrib = cpos.filter(p => KP.includes(p)); const same = KP.filter(i => T[i] === i);
    say(`\nRecouvrement ${nm} : positions du chiffré lues = ${cpos.join(',')} ; parmi elles ${inCrib.length} sont des positions connues ; couples identiques aux couples alignés (T[i] = i) : ${same.length} (${same.join(',')})`);
  }
}
// ---------------- partie 3 ----------------
const NJ = readNul('NJ'), NU = readNul('NU');
function famRead(f) {
  const p = path.join(D, `fam_${f}.txt`); if (!fs.existsSync(p)) return null;
  const L = fs.readFileSync(p, 'utf8').split(/\r?\n/); const N = +L[0].match(/N=(\d+)/)[1]; const name = L[0].split(' : ')[1].split(' ; ')[0];
  const parseH = l => { const h = new Map(); for (const t of l.split(' ').slice(1)) { const [m, c] = t.split(':').map(Number); h.set(m, c); } return { N, h }; };
  const HA = parseH(L.find(l => l.startsWith('HA'))), HB = parseH(L.find(l => l.startsWith('HB')));
  const obs = L.find(l => l.startsWith('OBS')).split(' ').slice(1).map(t => { const [n, s, j, sj] = t.split(':'); return { n, s: +s, j: +j, sj: +sj }; });
  return { f, N, name, HA, HB, obs, sec: +(L[0].match(/; ([\d.,]+) s ;/) || [0, '0'])[1].replace(',', '.') };
}
const fams = []; for (let f = 0; f < 24; f++) { const r = famRead(f); if (r) fams.push(r); }
function lr(nf, Nf, n0, N0) { // LR, IC 95 %
  const pf = nf > 0 ? nf / Nf : 3 / Nf, p0 = n0 > 0 ? n0 / N0 : 3 / N0; const v = pf / p0; const e = lnci(nf, n0);
  return { v, lo: nf > 0 ? v * Math.exp(-e) : 0, hi: nf > 0 ? v * Math.exp(e) : v, up: nf === 0, nf };
}
const show = r => (r.up ? '<' : '') + fmt(r.v) + (r.up ? '' : ` [${fmt(r.lo)}-${fmt(r.hi)}]`);
if (NJ && NU && fams.length) {
  say('\n## Partie 3 : rapports de vraisemblance (jeu W3-P6 contre NJ ; jeu plan2 contre NU)');
  say(`P_NJ(S) = ${cnt(NJ, 7)}/${NJ.N} ; P_NU(JB) = ${cnt(NU, 56)}/${NU.N} ; P_NU(JA) = ${cnt(NU, 1536)}/${NU.N} ; P_NU(S et JB) = ${cnt(NU, 63)}/${NU.N}`);
  if (MODE === 'controles') out.length = 0;
  say(['famille', 'N', 'LR fA', 'LR fB', 'LR S', 'LR fS3', 'LR fS4', 'LR fS5', 'LR JB', 'LR fS6', 'LR fC2', 'LR fPAR', 'LR(J)=S x JB [IC]', 'S et JB direct (n)', 'LR(JA)xLR(JB)', 'seuil'].join('\t'));
  const rows = [];
  for (const F of fams) {
    const A = b => lr(cnt(F.HA, b), F.N, cnt(NJ, b), NJ.N), B = b => lr(cnt(F.HB, b), F.N, cnt(NU, b), NU.N);
    const lS = A(7), lJB = B(56), lJA = B(1536);
    const J = lS.v * lJB.v; const eJ = Math.sqrt(Math.pow(lnci(lS.nf, cnt(NJ, 7)), 2) + Math.pow(lnci(lJB.nf, cnt(NU, 56)), 2));
    const Jlo = (lS.up || lJB.up) ? 0 : J * Math.exp(-eJ), Jhi = J * Math.exp(eJ);
    const facts = [A(1), A(2), lS, B(8), B(16), B(32), lJB, B(64), B(128), B(256)];
    const over = facts.filter(x => x.v >= 100 && x.lo >= 30).length > 0 || (J >= 100 && Jlo >= 30);
    const row = { F, J, Jlo, Jhi, facts, JAJB: lJA.v * lJB.v, sjb: cnt(F.HB, 63), over };
    rows.push(row);
    say([F.f + ' ' + F.name, F.N, ...facts.map(show), `${fmt(J)}${(lS.up || lJB.up) ? ' (borne)' : ''} [${fmt(Jlo)}-${fmt(Jhi)}]`, `${row.sjb}`, fmt(row.JAJB), over ? 'ATTEINT' : 'non'].join('\t'));
  }
  if (MODE === 'controles') out.length = 0;
  // contrôle (b)
  say('\n## Contrôle (b)');
  const f22 = fams.find(x => x.f === 22), f23 = fams.find(x => x.f === 23);
  if (f22) { const r = lr(cnt(f22.HA, 7), f22.N, cnt(NJ, 7), NJ.N); say(`F7 (W3-P6) : LR(S) = ${show(r)} (n=${r.nf}, N=${f22.N}) ; publié 27 (24-30) ; ${r.hi >= 24 && r.lo <= 30 ? 'REPRODUIT' : 'NON REPRODUIT'}`); }
  if (f23) { const a = lr(cnt(f23.HB, 1536), f23.N, cnt(NU, 1536), NU.N), b = lr(cnt(f23.HB, 56), f23.N, cnt(NU, 56), NU.N);
    const v = a.v * b.v, e = Math.sqrt(Math.pow(lnci(a.nf, cnt(NU, 1536)), 2) + Math.pow(lnci(b.nf, cnt(NU, 56)), 2));
    say(`G1 p7 std Beau (E41) : LR(JA) = ${show(a)}, LR(JB) = ${show(b)}, produit ${fmt(v)} [${fmt(v * Math.exp(-e))}-${fmt(v * Math.exp(e))}] ; publié 3 900 (21 x 180) ; ${v * Math.exp(-e) <= 3900 && v * Math.exp(e) >= 3900 ? 'REPRODUIT' : 'NON REPRODUIT'}`); }
  // contrôle (c)
  say('\n## Contrôle (c) : rang de la famille plantée (score P_F(S_o) P_F(JB_o), 0,5/N si nul) parmi ' + fams.length);
  const plantedSet = ['23', '0', '10', '14'];
  for (const pf of plantedSet) { if (!fams.find(x => String(x.f) === pf)) continue;
    const ranks = [];
    for (let o = 1; o < fams[0].obs.length; o++) { if (fams[0].obs[o].n !== pf) continue;
      const sc = fams.map(F => ({ f: String(F.f), s: (Math.max(F.obs[o].s, 0.5) / F.N) * (Math.max(F.obs[o].j, 0.5) / F.N) }));
      sc.sort((x, y) => y.s - x.s); const best = sc[0].s; // ex aequo : rang le plus défavorable
      const mine = sc.find(x => x.f === pf).s; ranks.push(sc.filter(x => x.s >= mine).length); }
    ranks.sort((a, b) => a - b);
    say(`  famille ${pf} (${fams.find(x => String(x.f) === pf).name}) : rangs ${ranks.join(',')} ; médiane ${ranks[ranks.length >> 1]} ; ${ranks[ranks.length >> 1] <= 5 ? 'RECONNUE' : 'NON RECONNUE'}`);
  }
  say('\nTemps par famille (s) : ' + fams.map(F => F.f + ':' + F.sec).join(' '));
}
fs.writeFileSync(path.join(D, MODE === 'controles' ? 'controles_c.txt' : 'analyse.txt'), out.join('\n') + '\n');
console.log(out.slice(0, 400).join('\n'));
