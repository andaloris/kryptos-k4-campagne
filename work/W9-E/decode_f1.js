// W9-E partie C : déchiffre K4 pour chaque système cohérent à 3+ vérifications de k4F1_systemes.tsv (jeu donné)
// et note les lettres fixées hors des blocs connus (quadgrammes work/W2-P4/quadgrams.txt, moyenne par quadgramme
// entièrement fixé). Lancer : node decode_f1.js [jeu=0] -> decode_f1_jeu<jeu>.txt
const fs = require('fs'), path = require('path');
const jeu = process.argv[2] || '0';
const K4 = fs.readFileSync(path.join(__dirname, '..', 'W6-F', 'melanges.txt'), 'utf8').split(/\r?\n/)[0].trim();
const KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const Q = new Map(); let floor = 0;
{ const lines = fs.readFileSync(path.join(__dirname, '..', 'W2-P4', 'quadgrams.txt'), 'utf8').split(/\r?\n/);
  let tot = 0; const raw = []; for (const l of lines) { const m = l.trim().split(/\s+/); if (m.length < 2) continue; const n = +m[1]; if (!isFinite(n)) continue; raw.push([m[0].toUpperCase(), n]); tot += n; }
  if (raw.length && raw[0][1] < 0) { for (const [k, v] of raw) Q.set(k, v); floor = Math.min(...raw.map(x => x[1])) - 1; }
  else { for (const [k, v] of raw) Q.set(k, Math.log10(v / tot)); floor = Math.log10(0.01 / tot); } }
function rotate(seq, w) { const rows = []; for (let i = 0; i < seq.length; i += w) rows.push(seq.slice(i, i + w));
  const out = []; for (let c = 0; c < w; c++) for (let r = rows.length - 1; r >= 0; r--) if (c < rows[r].length) out.push(rows[r][c]); return out; }
function permOf(name) {
  let m = name.match(/^dec n(\d+) a(\d+) b(\d+)$/); if (m) { const [n, a, b] = [+m[1], +m[2], +m[3]]; return [...Array(97).keys()].map(i => (a * i + b) % n); }
  m = name.match(/^rot2? w(\d+)(?:,(\d+))?( inv)?$/);
  let y = rotate([...Array(97).keys()], +m[1]); if (m[2]) y = rotate(y, +m[2]);
  const p = []; if (m[3]) y.forEach((s, t) => p[t] = s); else y.forEach((s, t) => p[s] = t); return p;
}
const lines = fs.readFileSync(path.join(__dirname, 'k4F1_systemes.tsv'), 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split('\t')).filter(r => r[0] === jeu);
const out = [];
for (const [, name, Ls, flux, chk, keys] of lines) {
  const L = +Ls, pi = permOf(name), key = {}; for (const kv of keys.split(' ')) { const [g, ch] = kv.split(':'); key[+g] = ch.charCodeAt(0) - 65; }
  const kr = flux.startsWith('KRY'), sum = flux.endsWith('C+P'); const A = kr ? KRY : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let pt = '', fixed = 0;
  for (let i = 0; i < 97; i++) { const g = pi[i] % L; if (!(g in key)) { pt += '.'; continue; }
    const c = A.indexOf(K4[i]); const p = sum ? (key[g] - c + 26) % 26 : (c - key[g] + 26) % 26; pt += A[p]; fixed++; }
  let s = 0, n = 0; for (let i = 0; i + 4 <= 97; i++) { if ((i >= 18 && i <= 33) || (i >= 60 && i <= 73)) continue; const q = pt.slice(i, i + 4); if (q.includes('.')) continue; s += Q.has(q) ? Q.get(q) : floor; n++; }
  out.push(`${name}\tL=${L}\t${flux}\tverifs=${chk}\tfixees=${fixed}\tquadgrammes hors blocs=${n}\tmoyenne=${n ? (s / n).toFixed(2) : 'NA'}\t${pt}`);
}
fs.writeFileSync(path.join(__dirname, `decode_f1_jeu${jeu}.txt`), out.join('\n') + '\n');
console.log(out.slice(0, 6).join('\n'));
