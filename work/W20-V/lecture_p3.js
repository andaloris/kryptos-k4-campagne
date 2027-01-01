// lecture_p3.js -- session principale, 19/12.
// But : relire a part les cellules cle-mot que W20-A dit coherentes pour K4 (work/W20-A/k4_p3_*_liste.txt).
//   1. Reverifier le carre rendu : chiffrer les 11 digrammes connus du clair avec CE carre et comparer a D (P3A)
//      ou a C (P3B). C'est une preuve directe de coherence, sans solveur.
//   2. Dechiffrer le reste du texte avec ce carre (cases vides = lettre inconnue, notee '.') et le noter hors mots
//      connus par quadgrammes (work/W2-P4/quadgrams.txt ; anglais ~ -4,2 ; hasard ~ -8,3 ; alerte > -5,2), si au
//      moins 30 fenetres de 4 lettres entierement connues existent hors des mots connus.
//   Le carre rendu n'est que la PREMIERE solution du solveur : la lecture n'est pas unique. Elle sert d'illustration.
// Usage : node work/W20-V/lecture_p3.js > work/W20-V/lecture_p3.txt
'use strict';
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..');
const J = JSON.parse(fs.readFileSync(path.join(R, 'W6-F', 'jeux.json'), 'utf8')), K4 = J.K4, N = 97;
const KN = new Array(N).fill(null); J.pairs.forEach(p => { KN[p.pos] = p.p; });
const TABS = { std: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', kry: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
const Q = new Map(); let qmin = 0;
for (const l of fs.readFileSync(path.join(R, 'W2-P4', 'quadgrams.txt'), 'utf8').split(/\r?\n/)) { const f = l.trim().split(/\s+/); if (f.length >= 2 && f[0].length === 4) Q.set(f[0], +f[1]); }
// la table est-elle en comptes ou en log10 ? on convertit en log10 de frequence si ce sont des comptes
{ let tot = 0, neg = false; for (const v of Q.values()) { if (v < 0) neg = true; tot += v; }
  if (!neg) { for (const [k, v] of Q) Q.set(k, Math.log10(v / tot)); qmin = Math.log10(0.01 / tot); } else { qmin = Math.min(...Q.values()) - 1; } }
const m26 = x => ((x % 26) + 26) % 26;
function carre(s) { const rows = s.split('/'), n = rows.length, g = [], pos = new Map(); rows.forEach((r, i) => { if (r.length !== n) throw new Error('carre'); for (let j = 0; j < n; j++) { g.push(r[j]); if (r[j] !== '.') { if (pos.has(r[j])) throw new Error('lettre deux fois'); pos.set(r[j], i * n + j); } } }); return { n, g, pos }; }
function chif(sq, a, b) { const { n, g, pos } = sq; if (a === b || !pos.has(a) || !pos.has(b)) return null; const pa = pos.get(a), pb = pos.get(b), ra = Math.floor(pa / n), ca = pa % n, rb = Math.floor(pb / n), cb = pb % n;
  return ra === rb ? [g[ra * n + (ca + 1) % n], g[rb * n + (cb + 1) % n]] : ca === cb ? [g[((ra + 1) % n) * n + ca], g[((rb + 1) % n) * n + cb]] : [g[ra * n + cb], g[rb * n + ca]]; }
function dechif(sq, c, d) { const { n, g, pos } = sq; if (c === d || !pos.has(c) || !pos.has(d)) return ['.', '.']; const pc = pos.get(c), pd = pos.get(d), rc = Math.floor(pc / n), cc = pc % n, rd = Math.floor(pd / n), cd = pd % n;
  return rc === rd ? [g[rc * n + (cc + n - 1) % n], g[rd * n + (cd + n - 1) % n]] : cc === cd ? [g[((rc + n - 1) % n) * n + cc], g[((rd + n - 1) % n) * n + cd]] : [g[rc * n + cd], g[rd * n + cc]]; }
const fichiers = fs.readdirSync(path.join(R, 'W20-A')).filter(f => /^k4_p3_.*_liste\.txt$/.test(f));
let nb = 0;
for (const f of fichiers) for (const l of fs.readFileSync(path.join(R, 'W20-A', f), 'utf8').split(/\r?\n/).filter(x => x.trim())) {
  const [lot, id, texte, mot, sqs] = l.split('\t'); if (texte !== 'K4') continue; nb++;
  const m = /^(P3[AB])\|T=(std|kry)\|form=([^|]+)\|p=(\d+)\|ph=(\d)\|sq=(\d)$/.exec(id); if (!m) throw new Error('id ' + id);
  const [, type, tn, form, , phs] = m, T = TABS[tn], o = +phs, sq = carre(sqs), key = Array.from(mot, ch => T.indexOf(ch)), p = mot.length;
  console.log('== ' + lot + ' ' + id + ' mot ' + mot + ' carre ' + sqs + ' (' + sq.pos.size + ' lettres placees)');
  let ok = 0, ko = 0, clair = new Array(N).fill('.');
  if (type === 'P3A') {
    const D = Array.from(K4, (ch, i) => T[m26(form === 'C-k' ? T.indexOf(ch) - key[i % p] : key[i % p] - T.indexOf(ch))]);
    for (let i = o; i + 1 < N; i += 2) { if (KN[i] && KN[i + 1]) { const e = chif(sq, KN[i], KN[i + 1]); if (e && e[0] === D[i] && e[1] === D[i + 1]) ok++; else ko++; }
      const d = dechif(sq, D[i], D[i + 1]); clair[i] = d[0]; clair[i + 1] = d[1]; }
  } else {
    // P3B : P' = P + k ou k - P, puis Playfair(P') = C. Dechiffrement : P' = Playfair^-1(C), puis P = P' - k ou k - P'.
    for (let i = o; i + 1 < N; i += 2) { if (KN[i] && KN[i + 1]) { const a = T[m26(form === 'P+k' ? T.indexOf(KN[i]) + key[i % p] : key[i % p] - T.indexOf(KN[i]))], b = T[m26(form === 'P+k' ? T.indexOf(KN[i + 1]) + key[(i + 1) % p] : key[(i + 1) % p] - T.indexOf(KN[i + 1]))]; const e = chif(sq, a, b); if (e && e[0] === K4[i] && e[1] === K4[i + 1]) ok++; else ko++; }
      const d = dechif(sq, K4[i], K4[i + 1]); for (let j = 0; j < 2; j++) if (d[j] !== '.') clair[i + j] = T[m26(form === 'P+k' ? T.indexOf(d[j]) - key[(i + j) % p] : key[(i + j) % p] - T.indexOf(d[j]))]; }
  }
  console.log('  digrammes connus rechiffres avec ce carre : ' + ok + ' justes, ' + ko + ' faux' + (ko === 0 && ok === 11 ? ' -> coherence CONFIRMEE' : ' -> A REGARDER'));
  let justes = 0; for (let i = 0; i < N; i++) if (KN[i] && clair[i] === KN[i]) justes++;
  const s = clair.join(''); console.log('  lecture : ' + s); console.log('  lettres connues retrouvees : ' + justes + ' / 24 (22 attendues : la lettre isolee d\'un bord de mot connu n\'est pas dans un digramme complet)');
  let nf = 0, tot = 0; const dans = i => KN[i] !== null;
  for (let i = 0; i + 3 < N; i++) { const w = s.slice(i, i + 4); if (w.includes('.')) continue; if (dans(i) && dans(i + 1) && dans(i + 2) && dans(i + 3)) continue; nf++; tot += Q.has(w) ? Q.get(w) : qmin; }
  const connues = clair.filter((ch, i) => ch !== '.' && !KN[i]).length;
  console.log('  hors mots connus : ' + connues + ' lettres lues sur 73 ; fenetres de 4 lettres completes : ' + nf + (nf >= 30 ? ' ; score moyen ' + (tot / nf).toFixed(2) : ' (moins de 30 : pas de score)'));
}
console.log('Cellules de K4 relues : ' + nb);
