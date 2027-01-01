// chiffreur_w20a.js -- W20-A : CHIFFREUR de temoins plantes, ecrit a part du solveur (w20a.cs, C#). Ne lit ni le solveur ni w20a.exe.
// Role    : fabrique des chiffres de 97 lettres (mots connus EASTNORTHEAST en 21, BERLINCLOCK en 63, 0-indexe) selon
//           P1 (clair -> Playfair -> transposition), P2 (clair -> transposition -> Playfair), P3A (Playfair puis cle-mot), P3B (cle-mot puis Playfair).
//           Carre 6x6 (26 lettres + 10 cases libres) ou 5x5 (P3A) ; toute sortie de Playfair tombant sur une case libre est REJETEE et retiree au sort
//           (les lettres inconnues du digramme sont retirees ; si le digramme est entierement connu et echoue, on retire un autre carre).
// Usage   : node chiffreur_w20a.js [dict L1 L2 ...]
//           sans argument : temoins P1, P2, P3 thematique ; avec "dict 4 5 6" : temoins P3 dictionnaire pour les longueurs donnees.
// Entrees : fichiers de permutations (via lib_w20a.js), work/W9-L/mots.txt.
// Sorties : temoins_P1_<FAM>.txt, temoins_P2_<FAM>.txt, temoins_P3_THEM.txt, temoins_P3_DICT.txt (lignes "id<TAB>chiffre"),
//           temoins_secrets.json / temoins_secrets_dict.json (parametres vrais : T, phase, carre, cle...).
const L = require('./lib_w20a.js');
const { fs, STD, KRY, TAB, KNOWN } = L;
const known = new Set(Object.values(KNOWN));
const R = L.rng(2025121820);
const ri = n => Math.floor(R() * n);

function makeSquare(n) {
  let letters = STD.split('');
  if (n === 5) { let om; do { om = STD[ri(26)]; } while (known.has(om)); letters = letters.filter(c => c !== om); }
  const cells = letters.slice(); while (cells.length < n * n) cells.push('.');
  for (let i = cells.length - 1; i > 0; i--) { const j = ri(i + 1); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  return { sq: L.mkSq(n, cells), letters };
}
const sqString = sq => { const r = []; for (let i = 0; i < sq.n; i++) r.push(sq.cells.slice(i * sq.n, (i + 1) * sq.n).join('')); return r.join('/'); };

// entree fixe (tableau 97 de lettre|null) -> { inp, out } ; null si un digramme entierement connu echoue
function encryptFixed(sq, letters, ph, fixed) {
  const inp = fixed.map(x => x), out = new Array(97);
  const lone = ph === 0 ? 96 : 0;
  if (inp[lone] === null) inp[lone] = letters[ri(letters.length)];
  out[lone] = inp[lone];
  for (const s of L.digrams(ph)) {
    const kn = inp[s] !== null && inp[s + 1] !== null;
    let ok = false;
    const fx0 = fixed[s] !== null, fx1 = fixed[s + 1] !== null;
    for (let t = 0; t < 3000 && !ok; t++) {
      if (t > 0 && kn && fx0 && fx1) return null;
      if (!fx0) inp[s] = letters[ri(letters.length)];
      if (!fx1) inp[s + 1] = letters[ri(letters.length)];
      if (inp[s] === inp[s + 1]) continue;
      const o = L.pfEnc(sq, inp[s], inp[s + 1]);
      if (o[0] === '.' || o[1] === '.') continue;
      out[s] = o[0]; out[s + 1] = o[1]; ok = true;
    }
    if (!ok) return null;
  }
  return { inp, out };
}
function tryMany(f) { for (let a = 0; a < 200000; a++) { const r = f(); if (r) return r; } throw new Error('echec de generation'); }

function knownFixed() { const f = new Array(97).fill(null); for (const i in KNOWN) f[i] = KNOWN[i]; return f; }

// ---------- P1
function genP1(fam, entry, ph) {
  return tryMany(() => {
    const { sq, letters } = makeSquare(6);
    const r = encryptFixed(sq, letters, ph, knownFixed()); if (!r) return null;
    const C = new Array(97); for (let j = 0; j < 97; j++) C[entry.perm[j]] = r.out[j];
    return { text: C.join(''), sec: { lot: 'P1', fam, T: entry.name, ph, sq: sqString(sq), P: r.inp.join('') } };
  });
}
// ---------- P2
function m2(perm, ph) {
  const kq = new Array(97).fill(false); for (const i in KNOWN) kq[perm[i]] = true;
  let m = 0; for (const s of L.digrams(ph)) if (kq[s] && kq[s + 1]) m++; return m;
}
function genP2(fam, entry, ph) {
  return tryMany(() => {
    const { sq, letters } = makeSquare(6);
    const fixed = new Array(97).fill(null); for (const i in KNOWN) fixed[entry.perm[i]] = KNOWN[i];
    const r = encryptFixed(sq, letters, ph, fixed); if (!r) return null;
    return { text: r.out.join(''), sec: { lot: 'P2', fam, T: entry.name, ph, m: m2(entry.perm, ph), sq: sqString(sq), Q: r.inp.join('') } };
  });
}
// ---------- P3
const rk = (tab, ch) => TAB[tab].indexOf(ch), lt = (tab, r) => TAB[tab][((r % 26) + 26) % 26];
function genP3A(word, tab, form, ph, n) { // form 0 : D = C - k  => C = D + k ; form 1 : D = k - C => C = k - D
  const p = word.length, k = word.split('').map(c => rk(tab, c));
  return tryMany(() => {
    const { sq, letters } = makeSquare(n);
    const r = encryptFixed(sq, letters, ph, knownFixed()); if (!r) return null;
    const C = r.out.map((d, i) => form === 0 ? lt(tab, rk(tab, d) + k[i % p]) : lt(tab, k[i % p] - rk(tab, d)));
    return { text: C.join(''), sec: { lot: 'P3A', word, tab, form, ph, sq: n, square: sqString(sq), P: r.inp.join('') } };
  });
}
function genP3B(word, tab, form, ph) { // form 0 : P' = P + k ; form 1 : P' = k - P ; 6x6
  const p = word.length, k = word.split('').map(c => rk(tab, c));
  return tryMany(() => {
    const { sq, letters } = makeSquare(6);
    const fixed = new Array(97).fill(null);
    for (const i in KNOWN) fixed[i] = form === 0 ? lt(tab, rk(tab, KNOWN[i]) + k[i % p]) : lt(tab, k[i % p] - rk(tab, KNOWN[i]));
    const r = encryptFixed(sq, letters, ph, fixed); if (!r) return null;
    const P = r.inp.map((x, i) => form === 0 ? lt(tab, rk(tab, x) - k[i % p]) : lt(tab, k[i % p] - rk(tab, x)));
    for (const i in KNOWN) if (P[i] !== KNOWN[i]) throw new Error('crib');
    return { text: r.out.join(''), sec: { lot: 'P3B', word, tab, form, ph, sq: 6, square: sqString(sq), P: P.join('') } };
  });
}

function okB(word, tab, form, ph) { const p = word.length, k = word.split('').map(c => rk(tab, c)); const f = i => form === 0 ? lt(tab, rk(tab, KNOWN[i]) + k[i % p]) : lt(tab, k[i % p] - rk(tab, KNOWN[i])); for (const s of L.digrams(ph)) if (KNOWN[s] !== undefined && KNOWN[s + 1] !== undefined && f(s) === f(s + 1)) return false; return true; }
function pickBy(list, filt) { const c = list.filter(filt); if (!c.length) throw new Error('aucun'); return c[ri(c.length)]; }

const args = process.argv.slice(2);
if (args[0] === 'dict') {
  const lens = args.slice(1).map(Number);
  const them = new Set(L.thematicWords());
  const dict = fs.readFileSync(L.W + 'W9-L/mots.txt', 'utf8').split(/\r?\n/).filter(x => x).map(l => l.split('\t')[0]).filter(w => !them.has(w));
  const lines = [], sec = [];
  let n = 0;
  for (const len of lens) {
    const ws = dict.filter(w => w.length === len);
    // trois temoins par longueur : A (std, C-k, ph1, 5x5 si len pair sinon 6x6), A (kry, k-C, ph0, 6x6), B (std P+k ph1) ; B (kry k-P ph0) en plus
    const specs = [['A', 0, 0, 1, 5], ['A', 1, 1, 0, 6], ['B', 0, 0, 1, 6], ['B', 1, 1, 0, 6]];
    for (const [kind, tab, form, ph, sqn] of specs) {
      let w; do { w = ws[ri(ws.length)]; } while (kind === 'B' && !okB(w, tab ? 'kry' : 'std', form, ph));
      const r = kind === 'A' ? genP3A(w, tab ? 'kry' : 'std', form, ph, sqn) : genP3B(w, tab ? 'kry' : 'std', form, ph);
      const id = 'WD' + (++n); r.sec.id = id; lines.push(id + '\t' + r.text); sec.push(r.sec);
    }
  }
  fs.writeFileSync('temoins_P3_DICT.txt', lines.join('\n') + '\n');
  fs.writeFileSync('temoins_secrets_dict.json', JSON.stringify(sec, null, 1));
  console.log('dict : ' + sec.length + ' temoins pour longueurs ' + lens.join(','));
  process.exit(0);
}

const secrets = [];
function emit(file, prefix, items) {
  const lines = items.map((r, i) => { const id = prefix + (i + 1); r.sec.id = id; secrets.push(r.sec); return id + '\t' + r.text; });
  fs.writeFileSync(file, lines.join('\n') + '\n');
}
const fam = { W5C: L.family('W5C'), RALL: L.family('RALL'), MC: L.family('MC') };
const nm = (e, s) => e.name.includes(s);
const mcw = e => e.word.length;
// ---- P1
emit('temoins_P1_W5C.txt', 'W1W', [
  genP1('W5C', pickBy(fam.W5C, e => nm(e, 'colonnes_w=8_') && nm(e, '_direct')), 1),   // bord : largeur 8, phase 1
  genP1('W5C', pickBy(fam.W5C, e => nm(e, 'colonnes_w=7_') && nm(e, '_inverse')), 0),
  genP1('W5C', pickBy(fam.W5C, e => nm(e, 'colonnes_w=6_') && nm(e, 'sens=1_direct')), 1),
  genP1('W5C', pickBy(fam.W5C, e => nm(e, 'decimation_')), 0)]);
emit('temoins_P1_RALL.txt', 'W1R', [
  genP1('RALL', pickBy(fam.RALL, e => nm(e, 'rot2_')), 1),                                // bord : rotation double, phase 1
  genP1('RALL', pickBy(fam.RALL, e => nm(e, 'route_')), 0),
  genP1('RALL', pickBy(fam.RALL, e => nm(e, 'rail_')), 1),
  genP1('RALL', pickBy(fam.RALL, e => nm(e, 'rot2_w1=1')), 0)]);
emit('temoins_P1_MC.txt', 'W1M', [
  genP1('MC', pickBy(fam.MC, e => mcw(e) >= 9), 1),                                       // bord : mot de 9 lettres ou plus, phase 1
  genP1('MC', pickBy(fam.MC, e => mcw(e) === 5), 0),
  genP1('MC', pickBy(fam.MC, e => mcw(e) === 14), 1)]);
// ---- P2 (T et phase tires parmi les cellules a m >= 6)
function nodbl(perm, ph) { const kq = new Array(97).fill(null); for (const i in KNOWN) kq[perm[i]] = KNOWN[i]; for (const s of L.digrams(ph)) if (kq[s] && kq[s + 1] && kq[s] === kq[s + 1]) return false; return true; }
function p2pick(F, filt, mmin) {
  const c = []; for (const e of F) if (filt(e)) for (const ph of [0, 1]) if (m2(e.perm, ph) >= mmin && nodbl(e.perm, ph)) c.push([e, ph]);
  if (!c.length) throw new Error('P2 aucun'); return c[ri(c.length)];
}
const p2 = (F, name, filt, mmin) => { const [e, ph] = p2pick(F, filt, mmin); return genP2(name, e, ph); };
emit('temoins_P2_W5C.txt', 'W2W', [
  p2(fam.W5C, 'W5C', e => nm(e, 'colonnes_w=8_'), 6),            // bord : largeur 8
  p2(fam.W5C, 'W5C', e => nm(e, 'colonnes_w='), 10),
  p2(fam.W5C, 'W5C', e => nm(e, 'colonnes_w='), 8),
  p2(fam.W5C, 'W5C', e => nm(e, 'decimation_'), 6)]);
emit('temoins_P2_RALL.txt', 'W2R', [
  p2(fam.RALL, 'RALL', e => nm(e, 'rot2_'), 9),                  // bord : rotation double
  p2(fam.RALL, 'RALL', e => nm(e, 'route_'), 6),
  p2(fam.RALL, 'RALL', e => nm(e, 'rail_'), 6),
  p2(fam.RALL, 'RALL', e => nm(e, 'rot2_w1=1'), 8)]);
emit('temoins_P2_MC.txt', 'W2M', [
  p2(fam.MC, 'MC', e => mcw(e) >= 8, 6),                          // bord : mot de 8 lettres ou plus
  p2(fam.MC, 'MC', e => mcw(e) <= 6, 6),
  p2(fam.MC, 'MC', e => true, 9)]);
// ---- P3 thematique (mots de 3 a 14 lettres)
const them = L.thematicWords();
const tw = (len, ok) => { const c = them.filter(w => w.length === len && (!ok || ok(w))); return c[ri(c.length)]; };
const tw8 = (ok) => { const c = them.filter(w => w.length >= 8 && (!ok || ok(w))); return c[ri(c.length)]; };
emit('temoins_P3_THEM.txt', 'W3T', [
  genP3A(tw8(), 'std', 0, 1, 5),                                   // bord : mot de 8 lettres ou plus, phase 1, 5x5
  genP3A(tw(6), 'kry', 1, 0, 6),
  genP3A(tw(4), 'std', 1, 1, 6),
  genP3A(tw(14), 'kry', 0, 1, 5),
  genP3B(tw8(w => okB(w, 'std', 0, 1)), 'std', 0, 1),                                      // bord : mot de 8 lettres ou plus, phase 1
  genP3B(tw(5, w => okB(w, 'kry', 1, 0)), 'kry', 1, 0),
  genP3B(tw(11, w => okB(w, 'std', 1, 1)), 'std', 1, 1)]);
fs.writeFileSync('temoins_secrets.json', JSON.stringify(secrets, null, 1));
console.log('temoins : ' + secrets.length);
