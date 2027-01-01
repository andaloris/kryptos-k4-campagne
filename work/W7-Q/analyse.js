// W7-Q : compte les coincidences DISTINCTES (fusionnees entre jeux) de H2 et H3, par chiffre.
// Lit : h2_hits_<tag>.txt, h3_hits_<tag>.txt pour chaque tag donne (k4, mel_a, mel_b), ../W3-P7/alphabets.txt.
// Ecrit : analyse_out.txt (et stdout).  Lancer : node analyse.js k4 mel_a mel_b
'use strict';
const fs = require('fs'), path = require('path');
const tags = process.argv.slice(2);
const SC = 'KRYPTOS PALIMPSEST ABSCISSA BERLIN CLOCK EGYPT SANBORN SCHEIDT LANGLEY WEBSTER SHADOW ILLUSION IQLUSION UNDERGRUUND DESPARATLY CARTER TUTANKHAMUN LUCENT NORTHEAST WELTZEITUHR ALEXANDERPLATZ LODESTONE COMPASS MORSE VIRTUALLY INVISIBLE DIGETAL INTERPRETATIT LAYERTWO POSITION MAGNETIC FIELD QUARTZ PETRIFIED GRANITE COPPER'.split(' ');
const kw = w => { let a = ''; for (const c of w + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') if (!a.includes(c)) a += c; return a; };
const scAlph = new Set(SC.map(kw));
const alphOf = {}; fs.readFileSync(path.join(__dirname, '..', 'W3-P7', 'alphabets.txt'), 'utf8').split('\n').filter(x => x).forEach(l => { const p = l.split(' '); alphOf[p[0]] = p[1]; });
const isSc = w => scAlph.has(alphOf[w]);
const out = [];
const popc = x => { let n = 0; x >>>= 0; while (x) { n += x & 1; x >>>= 1; } return n; };
const res = [];
for (const tag of tags) {
  const f2 = path.join(__dirname, 'h2_hits_' + tag + '.txt'), f3 = path.join(__dirname, 'h3_hits_' + tag + '.txt');
  const H2 = {}, H3 = {};
  if (fs.existsSync(f2)) for (const l of fs.readFileSync(f2, 'utf8').split('\n')) { if (!l) continue; const r = l.split(' '); const ci = +r[0]; const key = r.slice(1, 6).join(' '); const sets = r[6].split(',').map(Number); (H2[ci] = H2[ci] || {}); const e = (H2[ci][key] = H2[ci][key] || new Set()); sets.forEach(s => e.add(s)); }
  if (fs.existsSync(f3)) for (const l of fs.readFileSync(f3, 'utf8').split('\n')) { if (!l) continue; const r = l.split(' '); const ci = +r[0]; const key = r[1] + ' ' + r[2] + ' ' + r[3]; (H3[ci] = H3[ci] || {}); const e = (H3[ci][key] = H3[ci][key] || { W: 0, D: 0 }); e.W |= parseInt(r[4], 16); e.D |= parseInt(r[5], 16); }
  const cis = new Set([...Object.keys(H2), ...Object.keys(H3)].map(Number));
  const maxc = tag === 'k4' ? 0 : (tag === 'mel_a' ? 2 : 16);
  for (let ci = 0; ci <= maxc; ci++) {
    const a = H2[ci] || {}, b = H3[ci] || {};
    const h2n = Object.keys(a).length;
    const h2base = Object.values(a).filter(s => s.has(0)).length;
    const h2delta = Object.values(a).filter(s => !s.has(0) && ([...s].some(x => x >= 25))).length;
    const h3n = Object.keys(b).length;
    const h3narrow = Object.keys(b).filter(k => { const p = k.split(' '); return isSc(p[0]) || isSc(p[1]); }).length;
    const h3base = Object.values(b).filter(e => (e.W & 1) || (e.D & 1)).length;
    const h3W = Object.values(b).filter(e => e.W).length;
    const h3D = Object.values(b).filter(e => e.D).length;
    const h3Dsc = Object.keys(b).filter(k => { const p = k.split(' '); return b[k].D && (isSc(p[0]) || isSc(p[1])); }).length;
    res.push({ id: tag === 'k4' ? 'K4' : tag + '#' + (ci + 1), h2n, h2base, h2delta, h3n, h3base, h3narrow, h3D, h3Dsc, h3W });
  }
}
out.push('chiffre | H2 distinctes (dont base, dont jeux 25/26 seuls) | H3 distinctes (dont base, dont sous-ens. sculpture, dont D<=7 val., D & sculpture)');
for (const r of res) out.push(r.id + ' | ' + r.h2n + ' (' + r.h2base + ', ' + r.h2delta + ') | ' + r.h3n + ' (' + r.h3base + ', ' + r.h3narrow + ', ' + r.h3D + ', ' + r.h3Dsc + ')');
const mel = res.filter(r => r.id !== 'K4'), k = res.find(r => r.id === 'K4');
if (k && mel.length) {
  for (const [f, nm] of [['h2n', 'H2'], ['h3n', 'H3 total'], ['h3narrow', 'H3 sculpture'], ['h3D', 'H3 D'], ['h3W', 'H3 fenetre'], ['h3base', 'H3 base 24/24']]) {
    const v = mel.map(r => r[f]).sort((x, y) => x - y); const mean = v.reduce((s, x) => s + x, 0) / v.length;
    const rank = v.filter(x => x >= k[f]).length + 1;
    out.push(nm + ' : K4 = ' + k[f] + ' ; melanges (' + v.length + ') min ' + v[0] + ' median ' + v[v.length >> 1] + ' moyenne ' + mean.toFixed(1) + ' max ' + v[v.length - 1] + ' ; rang de K4 parmi melanges+K4 : ' + rank + '/' + (v.length + 1));
  }
}
fs.writeFileSync(path.join(__dirname, 'analyse_out.txt'), out.join('\n') + '\n');
console.log(out.join('\n'));
