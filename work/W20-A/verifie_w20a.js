// verifie_w20a.js -- W20-A : reverification INDEPENDANTE (Node, code distinct du solveur C#) des carres Playfair renvoyes par w20a.exe.
// Role    : pour chaque ligne d'un fichier _liste.txt, refait les contraintes de digramme depuis le chiffre et les parametres de la cellule,
//           verifie que le carre les reproduit (droite/bas/rectangle ; sorties = lettres), puis, si un fichier de secrets est donne,
//           verifie que la cellule vraie de chaque temoin figure dans la liste.
// Usage   : node verifie_w20a.js P1|P2|P3 textes.txt liste.txt [secrets.json]
// Formats de liste : P1/P2 : famille TAB nomT TAB phase TAB m TAB texte TAB carre ; P3 : source TAB idsysteme TAB texte TAB mot TAB carre.
const L = require('./lib_w20a.js');
const { fs, TAB, KNOWN } = L;
const lot = process.argv[2];
const texts = {}; fs.readFileSync(process.argv[3], 'utf8').split(/\r?\n/).filter(x => x.trim()).forEach(l => { const [id, t] = l.split('\t'); texts[id] = t.trim(); });
const lines = fs.readFileSync(process.argv[4], 'utf8').split(/\r?\n/).filter(x => x.trim());
const famCache = {};
function getFam(f) { if (!famCache[f]) { const list = L.family(f); const byName = {}; list.forEach(e => byName[e.name] = e); famCache[f] = { list, byName }; } return famCache[f]; }
const rk = (tab, ch) => TAB[tab].indexOf(ch), lt = (tab, r) => TAB[tab][((r % 26) + 26) % 26];

function checkSquare(sqs, cons) {
  const sq = L.parseSq(sqs), n = sq.n;
  const seen = new Set(); for (const ch of sq.cells) if (ch !== '.') { if (seen.has(ch)) return 'lettre en double ' + ch; seen.add(ch); }
  for (const [a, b, c, d] of cons) {
    if (sq.idx[a] === undefined || sq.idx[b] === undefined) return 'lettre d entree absente ' + a + b;
    if (a === b) return 'lettre doublee';
    const o = L.pfEnc(sq, a, b);
    if (o[0] !== c || o[1] !== d) return 'digramme ' + a + b + '->' + c + d + ' donne ' + o.join('');
  }
  return null;
}
function consP1(C, perm, ph) { const out = []; for (const s of L.digrams(ph)) if (KNOWN[s] && KNOWN[s + 1]) out.push([KNOWN[s], KNOWN[s + 1], C[perm[s]], C[perm[s + 1]]]); return out; }
function consP2(C, perm, ph) {
  const kq = new Array(97).fill(null); for (const i in KNOWN) kq[perm[i]] = KNOWN[i];
  const out = []; for (const s of L.digrams(ph)) if (kq[s] && kq[s + 1]) out.push([kq[s], kq[s + 1], C[s], C[s + 1]]); return out;
}
function parseSys(id) {
  const f = {}; id.split('|').slice(1).forEach(kv => { const [k, v] = kv.split('='); f[k] = v; }); f.kind = id.split('|')[0]; return f;
}
function consP3(C, f, word) {
  const p = word.length, tab = f.T, ph = +f.ph, k = word.split('').map(c => rk(tab, c)), out = [];
  for (const s of L.digrams(ph)) {
    if (f.kind === 'P3A' && !(KNOWN[s] && KNOWN[s + 1])) continue;
    if (f.kind === 'P3B' && !(KNOWN[s] && KNOWN[s + 1])) continue;
    if (f.kind === 'P3A') {
      const D = i => f.form === 'C-k' ? lt(tab, rk(tab, C[i]) - k[i % p]) : lt(tab, k[i % p] - rk(tab, C[i]));
      out.push([KNOWN[s], KNOWN[s + 1], D(s), D(s + 1)]);
    } else {
      const Pp = i => f.form === 'P+k' ? lt(tab, rk(tab, KNOWN[i]) + k[i % p]) : lt(tab, k[i % p] - rk(tab, KNOWN[i]));
      out.push([Pp(s), Pp(s + 1), C[s], C[s + 1]]);
    }
  }
  return out;
}

let ok = 0, bad = 0; const found = new Set();
for (const ln of lines) {
  const f = ln.split('\t'); let cons, key;
  if (lot === 'P3') {
    const [src, sid, tid, word, sqs] = f; const sf = parseSys(sid);
    cons = consP3(texts[tid], sf, word);
    if (sf.kind === 'P3A' && +sf.sq === 5 && sqs.split('/').length !== 5) { bad++; console.log('ECHEC ' + ln + ' : carre non 5x5'); continue; }
    key = ['P3', tid, sid, word].join('|');
    // capacite 5x5 : toutes les lettres D (hors position isolee) doivent etre dans le carre
    if (sf.kind === 'P3A' && +sf.sq === 5) {
      const sq = L.parseSq(sqs), C = texts[tid], p = word.length, k = word.split('').map(c => rk(sf.T, c)), lone = +sf.ph === 0 ? 96 : 0;
      const U = new Set(sq.cells.filter(c => c !== '.')); for (let i = 0; i < 97; i++) { if (i === lone) continue; U.add(sf.form === 'C-k' ? lt(sf.T, rk(sf.T, C[i]) - k[i % p]) : lt(sf.T, k[i % p] - rk(sf.T, C[i]))); }
      if (U.size > 25) { bad++; console.log('ECHEC ' + ln + ' : capacite 5x5 depassee (' + U.size + ' lettres)'); continue; }
    }
  } else {
    const [fam, tn, ph, m, tid, sqs] = f; const e = getFam(fam).byName[tn];
    if (!e) { bad++; console.log('ECHEC nom de T inconnu ' + tn); continue; }
    cons = (lot === 'P1' ? consP1 : consP2)(texts[tid], e.perm, +ph);
    if (cons.length !== +m) { bad++; console.log('ECHEC ' + ln + ' : m=' + cons.length); continue; }
    key = [lot, tid, tn, ph].join('|');
  }
  const r = checkSquare(f[f.length - 1], cons);
  if (r) { bad++; console.log('ECHEC ' + ln + ' : ' + r); } else { ok++; found.add(key); }
}
console.log('lignes verifiees : ' + ok + ' OK, ' + bad + ' ECHEC');
if (process.argv[5]) {
  const sec = JSON.parse(fs.readFileSync(process.argv[5], 'utf8')).filter(s => s.lot === lot || (lot === 'P3' && s.lot.startsWith('P3')));
  let nf = 0, nt = 0;
  for (const s of sec) {
    if (!texts[s.id]) continue; nt++;
    let key, extra = '';
    if (lot === 'P3') {
      const sid = s.lot === 'P3A' ? ('P3A|T=' + s.tab + '|form=' + (s.form === 0 ? 'C-k' : 'k-C') + '|p=' + s.word.length + '|ph=' + s.ph + '|sq=' + s.sq)
        : ('P3B|T=' + s.tab + '|form=' + (s.form === 0 ? 'P+k' : 'k-P') + '|p=' + s.word.length + '|ph=' + s.ph + '|sq=6');
      key = ['P3', s.id, sid, s.word].join('|');
    } else {
      const fam = getFam(s.fam); const true_e = fam.list.find(e => e.name === s.T);
      const first = fam.list.find(e => e.perm.join(',') === true_e.perm.join(','));
      key = [lot, s.id, first.name, s.ph].join('|');
    }
    const hit = found.has(key); if (hit) nf++;
    console.log('temoin ' + s.id + ' : ' + (hit ? 'RETROUVE' : 'NON RETROUVE') + '  ' + key);
  }
  console.log('temoins retrouves : ' + nf + ' / ' + nt);
}
