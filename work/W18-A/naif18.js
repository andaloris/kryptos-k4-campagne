// naif18.js -- W18-A : enumeration NAIVE de reference (ecrite a part, aucun code de w18.cs ; test par comparaison de toutes les paires de positions).
// Usage : node naif18.js run place=P|C|M fx=.. [fy=..] sub=<fichier> [texts=<fichier>] [rem=-1] [rk2070=1] > dump_naif.txt
//         node naif18.js mksub seed nRK nGR nPG > sub.txt            (sous-ensemble aleatoire de flux : lignes "RK i i i", "GR ...", "PG ...")
//         node naif18.js witsub <temoins.tsv> <id> <sub_out> <texts_out> seed   (sous-ensemble contenant les flux du temoin ; texts = temoin puis M01-M20)
// Sortie : lignes "t<TAB>x<TAB>y<TAB>s1<TAB>s2<TAB>tab" de toutes les cellules coherentes (t = indice du texte), triees comme w18 (dump trie ensuite par sort).
// Test   : (P) deux positions de meme lettre claire <=> meme D ; (C) meme lettre chiffree <=> meme E ; (M) meme f <=> meme g ; AC : positions i >= L seulement.
'use strict';
const fs = require('fs'), path = require('path');
const R0 = path.join(__dirname, '..');
const TAB = ['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const m26 = x => ((x % 26) + 26) % 26;
const args = {}; for (const a of process.argv.slice(3)) { const k = a.indexOf('='); if (k > 0) args[a.substr(0, k)] = a.substr(k + 1); }
const J = fs.readFileSync(path.join(R0, 'W6-F', 'jeux.json'), 'utf8'); const POSR = [], PLR = [];
for (const m of J.matchAll(/"pos":\s*(\d+),\s*"p":\s*"([A-Z])"/g)) { POSR.push(+m[1]); PLR.push(m[2]); }
function catalogs(rk2070) { const wins = []; { const seen = new Set(); const ok = /^(pt:K1|pt:K2eng|pt:K2cor|pt:K3|ct:K1|ct:K2|ct:K3)(\|rev)?$/;
    for (const ln of fs.readFileSync(path.join(R0, 'W6-R', 'textes.txt'), 'utf8').split(/\r?\n/)) { if (!ln.trim()) continue; const f = ln.split('\t'); if (rk2070 && !ok.test(f[0])) continue; const tx = f[1].toUpperCase().replace(/[^A-Z]/g, '');
      for (let o = 0; o + 97 <= tx.length; o++) { const w = tx.substr(o, 97); if (!seen.has(w)) { seen.add(w); wins.push(w); } } } }
  const gr = []; { const seen = new Set(); for (let L = 2; L <= 5; L++) for (let a = 0; a < Math.pow(10, L); a++) for (let rule = 1; rule <= 2; rule++) { const k = new Array(97).fill(0); let x = a; for (let j = L - 1; j >= 0; j--) { k[j] = x % 10; x = Math.floor(x / 10); }
        for (let n = L; n < 97; n++) k[n] = (rule === 1 ? k[n - L] + k[n - L + 1] : k[n - 1] + k[n - L]) % 10; const s = k.join(''); if (!seen.has(s)) { seen.add(s); gr.push(k); } } }
  const pg = [], pgd = []; { const seen = new Set(); for (let q = 2; q <= 26; q++) for (let d = 1; d <= 25; d++) { const v = Array.from({ length: 97 }, (_, i) => (d * Math.floor(i / q)) % 26); const key = POSR.map(p => v[p]).join(','); if (!seen.has(key)) { seen.add(key); pg.push(v); pgd.push(q + ',' + d); } } }
  return { wins, gr, pg, pgd }; }
function loadTexts(file) { return fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], s: f[1].trim() }; }); }
const mode = process.argv[2];
if (mode === 'mksub') { let seed = +process.argv[3]; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; }; const C = catalogs(false); const pick = (n, tot) => { const s = new Set(); while (s.size < Math.min(n, tot)) s.add(rnd(tot)); return [...s].sort((a, b) => a - b); };
  console.log('RK ' + pick(+process.argv[4], C.wins.length).join(' ')); console.log('GR ' + pick(+process.argv[5], C.gr.length).join(' ')); console.log('PG ' + pick(+process.argv[6], C.pg.length).join(' ')); process.exit(0); }
if (mode === 'witsub') { const C = catalogs(false); const rows = fs.readFileSync(process.argv[3], 'utf8').split(/\r?\n/).filter(l => l.trim()); const f = rows.find(r => r.split('\t')[0] === process.argv[4]).split('\t'); let seed = +process.argv[7] || 7; const rnd = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 65536) % n; };
  const idx = { RK: new Set(), GR: new Set(), PG: new Set() }; const fl = [[f[2], f[7]], [f[3], f[8]]]; for (const [fam, d] of fl) { if (fam === '-' || fam === 'AC') continue; let i = -1;
    if (fam === 'RK') i = C.wins.indexOf(d); else if (fam === 'GR') i = C.gr.findIndex(k => k.join('') === d); else { i = C.pgd.indexOf(d); } if (i < 0) { console.error('introuvable ' + fam + ' ' + d); process.exit(2); } idx[fam].add(i); }
  const need = { RK: [60, C.wins.length], GR: [80, C.gr.length], PG: [30, C.pg.length] }; const lines = []; for (const fam of ['RK', 'GR', 'PG']) { const s = idx[fam]; while (s.size < Math.min(need[fam][0], need[fam][1])) s.add(rnd(need[fam][1])); lines.push(fam + ' ' + [...s].sort((a, b) => a - b).join(' ')); }
  fs.writeFileSync(process.argv[5], lines.join('\n') + '\n'); const T = fs.readFileSync(path.join(R0, 'W13-K', 'textes_nul.txt'), 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t')); T[0] = [f[0], f[9]]; fs.writeFileSync(process.argv[6], T.map(x => x.join('\t')).join('\n') + '\n'); process.exit(0); }
// ---- run ----
const place = args.place, fx = args.fx, fy = args.fy || null, rem = +(args.rem || -1); const C = catalogs(args.rk2070 === '1');
const SEL = { RK: [...C.wins.keys()], GR: [...C.gr.keys()], PG: [...C.pg.keys()], AC: Array.from({ length: 96 }, (_, i) => i + 1) };
if (args.sub) for (const ln of fs.readFileSync(args.sub, 'utf8').split(/\r?\n/)) { const f = ln.trim().split(/\s+/); if (f[0] && f.length > 1) SEL[f[0]] = f.slice(1).map(Number); }
const TX = loadTexts(args.texts || path.join(R0, 'W13-K', 'textes_nul.txt')); const KP = []; for (let k = 0; k < +(args.keep || 24); k++) if (k !== rem) KP.push(k);
function flowVal(fam, a, idx, t, i) { // valeur du flux a la position i ; null si indisponible (AC avant L)
  if (fam === 'AC') { if (i < idx) return null; return TAB[a].indexOf(TX[t].s[i - idx]); }
  if (fam === 'RK') return TAB[a].indexOf(C.wins[idx][i]); if (fam === 'GR') return C.gr[idx][i]; return C.pg[idx][i]; }
const out = [];
function cell(t, a, x, y, s1, s2) { // retourne vrai si coherent
  const pos = []; for (const k of KP) { const i = POSR[k]; const vx = flowVal(fx, a, x, t, i); if (vx === null) continue; let vy = 0; if (fy) { vy = flowVal(fy, a, y, t, i); if (vy === null) continue; } pos.push({ k, i, vx, vy }); }
  const Cv = i => TAB[a].indexOf(TX[t].s[i]), Av = k => TAB[a].indexOf(PLR[k]);
  const key1 = [], key2 = [];
  for (const o of pos) { if (place === 'P') { key1.push(PLR[o.k]); key2.push(m26(Cv(o.i) + s1 * o.vx + s2 * o.vy)); }
    else if (place === 'C') { key1.push(TX[t].s[o.i]); key2.push(m26(Av(o.k) + s1 * o.vx + s2 * o.vy)); }
    else { key1.push(m26(Av(o.k) + s1 * o.vx)); key2.push(m26(Cv(o.i) + s2 * o.vy)); } }
  for (let p = 0; p < pos.length; p++) for (let q = p + 1; q < pos.length; q++) if ((key1[p] === key1[q]) !== (key2[p] === key2[q])) return false; return true; }
const sg = [1, -1]; const X = SEL[fx], Y = fy ? SEL[fy] : [0];
for (let t = 0; t < TX.length; t++) for (let a = 0; a < 2; a++) for (const s1 of sg) for (const s2 of (fy ? sg : [1])) for (const x of X) for (const y of Y) {
  if (fy && fx === fy && (place === 'M' ? y === x : y <= x)) continue; if (cell(t, a, x, y, s1, s2)) out.push(t + '\t' + x + '\t' + (fy ? y : 0) + '\t' + s1 + '\t' + (fy ? s2 : 1) + '\t' + a); }
console.log(out.join('\n'));
