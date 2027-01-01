// W6-F F4 (suite) : Gromark / cle de chiffres decimaux engendree par recurrence, un alphabet connu, l'autre libre, sur les 27 jeux
// (jeux 25 et 26 inclus : ici la cle depend de la position). Programme NEUF (le code de W1-B H2 n'existe plus ; W3-P7 teste des alphabets mot-cle, pas ce cas).
// Modele : C = AC[(AP^-1(P) + sg*k_i) mod 26], k_i = chiffre decimal ; amorce de L chiffres (L = 2..6, toutes les 10^L amorces) ;
//   R1 (ACA) : k_n = k_{n-L} + k_{n-L+1} mod 10 ; R2 : k_n = k_{n-1} + k_{n-L} mod 10. Alphabet connu : std, std inverse, KRYPTOS, KRYPTOS inverse, cote clair ou chiffre ;
//   l'autre alphabet est libre : test exact = la relation lettre chiffree <-> x = a + sg*k doit etre fonctionnelle et injective sur les couples du jeu.
// Les deux recurrences etant inversibles, l'enumeration des amorces couvre tout decalage de depart de la cle.
// Lit : jeux.json, melanges.txt, temoins.json.  Ecrit : f5_out.txt (resume), f5_k4.jsonl, f5_melanges.jsonl (reprise).
// Lancer : node gromark_f.js [nombre_de_melanges=60]      Essais par chiffre : 5 chiffres L x 2 regles x 10^L amorces x 27 jeux x 16 configurations.
'use strict';
const fs = require('fs'), path = require('path');
const J = JSON.parse(fs.readFileSync(path.join(__dirname, 'jeux.json'), 'utf8'));
const STD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
const rev = s => s.split('').reverse().join('');
const KNOWN = [['std', STD], ['std-inv', rev(STD)], ['KRY', KRY], ['KRY-inv', rev(KRY)]];
const CFG = []; // {name, alph, side, sg}
for (const [n, A] of KNOWN) for (const side of ['clair', 'chiffre']) for (const sg of [1, -1]) CFG.push({ name: n + '/' + side + '/' + (sg > 0 ? '+' : '-'), A, side, sg });
// prepare un chiffre : pour chaque jeu et configuration : tableaux idx[], g[], b[]  (x = b + sg*k[idx]) ; side chiffre : x = b + (-sg)*k...
function prep(ct) {
  return J.sets.map(st => {
    const prs = []; J.pairs.forEach((pr, k) => { if (k !== st.remove) prs.push({ idx: pr.pos >= 63 ? pr.pos + st.delta : pr.pos, P: pr.p, C: ct[pr.pos] }); });
    return CFG.map(cf => {
      const n = prs.length, idx = new Int32Array(n), g = new Int32Array(n), b = new Int32Array(n);
      prs.forEach((p, j) => {
        idx[j] = p.idx;
        if (cf.side === 'clair') { g[j] = p.C.charCodeAt(0) - 65; b[j] = cf.A.indexOf(p.P); } // x = a + sg k
        else { g[j] = p.P.charCodeAt(0) - 65; b[j] = cf.A.indexOf(p.C); }                        // y_p = x - sg k
      });
      return { idx, g, b, sgn: cf.side === 'clair' ? cf.sg : -cf.sg, n };
    });
  });
}
const fx = new Int32Array(26), inv = new Int32Array(26), sf = new Int32Array(26), si = new Int32Array(26); let stamp = 0;
function test(t, k) {
  stamp++;
  for (let j = 0; j < t.n; j++) {
    let x = (t.b[j] + t.sgn * k[t.idx[j]]) % 26; if (x < 0) x += 26;
    const g = t.g[j];
    if (sf[g] === stamp) { if (fx[g] !== x) return false; }
    else { if (si[x] === stamp) return false; sf[g] = stamp; fx[g] = x; si[x] = stamp; inv[x] = g; }
  }
  return true;
}
// balaye toutes les amorces ; rend la liste des {jeu, cfg, L, rule, primer}
function balayage(ct, jeux) {
  const P = prep(ct), hits = [], k = new Int32Array(100); hits.n = 0; hits.byJeu = new Array(27).fill(0); hits.nL5 = 0;
  for (let L = 2; L <= 6; L++) {
    const tot = Math.pow(10, L);
    for (let rule = 1; rule <= 2; rule++) {
      for (let pr = 0; pr < tot; pr++) {
        let v = pr; for (let i = L - 1; i >= 0; i--) { k[i] = v % 10; v = (v - k[i]) / 10; }
        for (let i = L; i < 76; i++) k[i] = rule === 1 ? (k[i - L] + k[i - L + 1]) % 10 : (k[i - 1] + k[i - L]) % 10;
        for (const s of jeux) { const row = P[s]; for (let c = 0; c < 16; c++) if (test(row[c], k)) { hits.n++; hits.byJeu[s]++; if (L >= 5) hits.nL5++; if (hits.length < 200) hits.push({ jeu: s, cfg: c, L, rule, primer: String(pr).padStart(L, '0') }); } }
      }
    }
  }
  return hits;
}
const out = []; const log = s => { out.push(s); console.log(s); };
const ALL = J.sets.map((_, i) => i);
// ---- temoins
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'temoins.json'), 'utf8')).filter(t => t.famille === 'F4G');
let ok = 0;
for (const t of T) {
  const pl = t.params, jb = t.vrai.jeu;
  const cfgIdx = CFG.findIndex(c => c.name === (pl.ap === 'STD' ? 'std' : 'KRY') + '/' + pl.side + '/' + (pl.sg > 0 ? '+' : '-'));
  const h = balayage(t.ct, [0, jb]);
  const bon = h.filter(x => x.jeu === jb && x.L === pl.L && x.rule === pl.rule && x.primer === pl.primer && x.cfg === cfgIdx);
  const base = h.filter(x => x.jeu === 0 && x.L === pl.L && x.rule === pl.rule && x.primer === pl.primer && x.cfg === cfgIdx);
  const autres = h.filter(x => x.jeu === jb).length - bon.length;
  if (bon.length) ok++;
  log('TEMOIN ' + t.id + ' (' + t.erreur + ', R' + pl.rule + ' L=' + pl.L + ' amorce ' + pl.primer + ' ' + pl.ap + ' cote ' + pl.side + ' signe ' + pl.sg + ') bon jeu ' + jb + ' : ' + (bon.length ? 'RETROUVE' : 'MANQUE') + ' ; sous la base : ' + (base.length ? 'trouve aussi' : 'non trouve') + ' ; autres coherents (bon jeu + base) : ' + (autres + h.filter(x => x.jeu === 0).length - base.length));
}
log('TEMOINS Gromark : ' + ok + '/' + T.length);
if (ok < T.length) { log('ECHEC : arret'); fs.writeFileSync(path.join(__dirname, 'f5_out.txt'), out.join('\n') + '\n'); process.exit(1); }
// ---- K4 puis melanges (points de reprise)
const nm = +(process.argv[2] || 60);
const L = fs.readFileSync(path.join(__dirname, 'melanges.txt'), 'utf8').split('\n').filter(x => x).slice(0, 1 + nm);
const fn = path.join(__dirname, 'f5_runs.jsonl'); const done = {};
if (fs.existsSync(fn)) for (const l of fs.readFileSync(fn, 'utf8').split('\n')) { if (!l) continue; const d = JSON.parse(l); done[d.ct] = d; }
L.forEach((ct, ci) => {
  if (done[ci]) return;
  const t0 = Date.now(); const h = balayage(ct, ALL);
  const d = { ct: ci, hits: h, n: h.n, byJeu: h.byJeu, nL5: h.nL5, s: (Date.now() - t0) / 1000 }; done[ci] = d; fs.appendFileSync(fn, JSON.stringify(d) + '\n');
  fs.writeFileSync(path.join(__dirname, 'avancement_f5.txt'), (Object.keys(done).length) + ' ' + L.length + ' chiffres traites (Gromark)\n');
});
const cnt = (d, f) => d.hits.filter(f).length;
const rankOf = (nom, f) => { const k = f(done[0]), sm = []; for (let i = 1; i < L.length; i++) sm.push(f(done[i])); log('[' + nom + '] K4 : ' + k + ' ; melanges (' + (L.length - 1) + ') : moy ' + (sm.reduce((a, x) => a + x, 0) / sm.length).toFixed(2) + ', max ' + Math.max.apply(null, sm) + ', avec au moins un ' + sm.filter(x => x > 0).length + ' ; rang K4 ' + (1 + sm.filter(x => x >= k).length) + '/' + L.length); };
log('essais par chiffre : ' + (2 * (100 + 1000 + 10000 + 100000 + 1000000) * 27 * 16).toExponential(2) + ' (L 2-6 x 2 regles x amorces x 27 jeux x 16 configurations) ; secondes K4 : ' + done[0].s);
rankOf('tous les jeux', d => d.n);
rankOf('base (0)', d => d.byJeu[0]);
rankOf('retraits (1-24)', d => d.byJeu.slice(1, 25).reduce((a, x) => a + x, 0));
rankOf('decalages (25-26)', d => d.byJeu[25] + d.byJeu[26]);
rankOf('amorces L >= 5 (tous jeux)', d => d.nL5);
log('K4, systemes coherents (jeu cfg L regle amorce) : ' + (done[0].n ? done[0].n + ' (liste plafonnee a 200)' : 'AUCUN'));
done[0].hits.forEach(h => log('  jeu ' + h.jeu + ' ' + CFG[h.cfg].name + ' L=' + h.L + ' R' + h.rule + ' amorce ' + h.primer));
fs.writeFileSync(path.join(__dirname, 'f5_out.txt'), out.join('\n') + '\n');
