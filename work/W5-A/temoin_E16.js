// temoin_E16.js -- 3 temoins E16 (double transposition par colonnes, largeurs 2-8, cle periodique <= 16) + preparation et verification.
// Etapes : node temoin_E16.js gen  -> temoins_E16.json, temoins_E16.txt, p1b_<ID>/cp_A2-8_B2-8.txt (reprise pre-remplie sauf la tache du temoin), lancer_p1b.cmd
//          node temoin_E16.js check -> lit p1b_<ID>/hits_*.txt, dit si la vraie config est couverte ; ecrit verif_E16_out.txt
// Lit lib.js. Programme audite : ..\W2-P1\p1b.exe (non modifie). Commande : p1b.exe ct=<chiffre> run 2 8 2 8 2 p1b_<ID>
'use strict';
const L = require('./lib.js'), fs = require('fs');
const W = [
  { id: 'E16-1', A: { w: 8, dir: 1, mode: 'inv', ord: L.seqDesc(8) }, B: { w: 8, dir: 1, mode: 'T', ord: L.seqDesc(8) }, sub: 2, alpha: 'KRYPTOS', form: 'C+P', p: 16, plain: L.PLAIN_A, key: 'LODESTONEMAGNETS', note: 'A et B largeur 8 (max), ordres decroissants, lecture bas-haut, A inverse, subst ENTRE les deux, KRYPTOS C+P, p=16' },
  { id: 'E16-2', A: { w: 2, dir: 0, mode: 'T', ord: [1, 0] }, B: { w: 8, dir: 0, mode: 'inv', ord: L.nearLast(8, 4) }, sub: 1, alpha: 'std', form: 'C+P', p: 15, plain: L.PLAIN_B, key: 'WESTERNPOINTLAB', note: 'A largeur 2 (min) ordre (1,0), B largeur 8 inverse, 5e avant la fin, subst APRES (cle par chiffre final), std C+P, p=15' },
  { id: 'E16-3', A: { w: 7, dir: 0, mode: 'inv', ord: L.nearLast(7, 2) }, B: { w: 8, dir: 1, mode: 'inv', ord: L.nearLast(8, 1) }, sub: 0, alpha: 'KRYPTOS', form: 'C-P', p: 16, plain: L.PLAIN_A, key: 'SHADOWFORCESAXIS', note: 'A largeur 7 inverse, B largeur 8 inverse bas-haut, subst AVANT (cle par clair), KRYPTOS C-P, p=16' },
];
function stage(txt, s) { return L.applyRead(txt, L.colRead(97, s.w, s.ord, s.dir), s.mode); }
function unstage(txt, s) { return L.unapplyRead(txt, L.colRead(97, s.w, s.ord, s.dir), s.mode); }
// position finale (ou intermediaire) de chaque lettre : on chiffre l'identite
function posAfter(stages) { // renvoie pour chaque i la position apres les etages donnes
  let arr = []; for (let i = 0; i < 97; i++) arr.push(i);
  for (const s of stages) { const R = L.colRead(97, s.w, s.ord, s.dir); const n = new Array(97); for (let o = 0; o < 97; o++) { if (s.mode === 'T') n[o] = arr[R[o]]; else n[R[o]] = arr[o]; } arr = n; }
  const where = new Array(97); arr.forEach((orig, p) => where[orig] = p); return where; // where[i] = position de la lettre i
}
function encrypt(wt) {
  const idx = L.ident(97);
  if (wt.sub === 0) return stage(stage(L.subLayer(wt.plain, idx, wt.key, wt.alpha, wt.form), wt.A), wt.B);
  if (wt.sub === 1) { const x = stage(stage(wt.plain, wt.A), wt.B); return L.subLayer(x, idx, wt.key, wt.alpha, wt.form); }
  const x = stage(wt.plain, wt.A); return stage(L.subLayer(x, idx, wt.key, wt.alpha, wt.form), wt.B);
}
function decrypt(wt, ct) {
  const idx = L.ident(97);
  if (wt.sub === 0) return L.subLayerDec(unstage(unstage(ct, wt.B), wt.A), idx, wt.key, wt.alpha, wt.form);
  if (wt.sub === 1) return unstage(unstage(L.subLayerDec(ct, idx, wt.key, wt.alpha, wt.form), wt.B), wt.A);
  return unstage(L.subLayerDec(unstage(ct, wt.B), idx, wt.key, wt.alpha, wt.form), wt.A);
}
const cmd = process.argv[2];
if (cmd === 'gen') {
  const cmds = [], lines = [];
  // numerotation des taches du programme : wA de 8 a 2, dirA, invA (0=T,1=inverse), c0
  const tasks = []; for (let wA = 8; wA >= 2; wA--) for (let d = 0; d < 2; d++) for (let iv = 0; iv < 2; iv++) for (let c0 = 0; c0 < wA; c0++) tasks.push([wA, d, iv, c0].join());
  for (const wt of W) {
    wt.ct = encrypt(wt);
    if (decrypt(wt, wt.ct) !== wt.plain) throw new Error('auto-dechiffrement KO ' + wt.id);
    // controle de coherence : la cle, indexee comme annonce, redonne les cribs (verifie par le dechiffrement ci-dessus)
    const dir = 'p1b_' + wt.id; fs.mkdirSync(dir, { recursive: true });
    const mine = tasks.indexOf([wt.A.w, wt.A.dir, wt.A.mode === 'T' ? 0 : 1, wt.A.ord[0]].join());
    let s = ''; for (let t = 0; t < tasks.length; t++) if (t !== mine) s += t + ' 0 0 0\n';
    fs.writeFileSync(dir + '/cp_A2-8_B2-8.txt', s);
    cmds.push('..\\W2-P1\\p1b.exe ct=' + wt.ct + ' run 2 8 2 8 2 ' + dir + ' > ' + dir + '\\log.txt');
    lines.push(wt.id + ' A[w=' + wt.A.w + ' sens=' + wt.A.dir + ' ' + wt.A.mode + ' ord=' + wt.A.ord + '] B[w=' + wt.B.w + ' sens=' + wt.B.dir + ' ' + wt.B.mode + ' ord=' + wt.B.ord + '] subst=' + ['avant', 'apres', 'entre'][wt.sub] + ' ' + wt.alpha + ' ' + wt.form + ' p=' + wt.p + ' cle=' + wt.key + ' | ' + wt.note + ' | tache ' + mine + '/' + tasks.length + '\n   ct=' + wt.ct);
  }
  fs.writeFileSync('temoins_E16.json', JSON.stringify(W, null, 1)); fs.writeFileSync('temoins_E16.txt', lines.join('\n') + '\n');
  fs.writeFileSync('lancer_p1b.cmd', '@echo off\r\n' + cmds.join('\r\n') + '\r\n'); console.log(lines.join('\n'));
} else if (cmd === 'check') {
  const WT = JSON.parse(fs.readFileSync('temoins_E16.json')); let out = '';
  for (const wt of WT) {
    const c4 = (wt.alpha === 'std' ? 0 : 1) * 2 + (wt.form === 'C-P' ? 0 : 1), bit = BigInt(c4 * 16 + wt.p - 1);
    const f = 'p1b_' + wt.id + '/hits_A2-8_B2-8.txt'; let lines = 0, cover = 0;
    if (fs.existsSync(f)) for (const ln of fs.readFileSync(f, 'utf8').split('\n')) {
      if (!ln.startsWith('H ')) continue; lines++; const t = ln.split(' ');
      if (+t[2] !== wt.A.w || +t[3] !== wt.A.dir || +t[4] !== (wt.A.mode === 'T' ? 0 : 1) || t[5] !== wt.A.ord.join(',')) continue;
      if (+t[6] !== wt.B.w || +t[7] !== wt.B.dir || +t[8] !== (wt.B.mode === 'T' ? 0 : 1)) continue;
      const k = +t[9], pat = k > 0 ? t[10].split(',') : []; let ok = true; for (let i = 0; i < k; i++) if (+pat[i] !== wt.B.ord[i]) ok = false;
      if (!ok) continue; if ((BigInt('0x' + t[11 + wt.sub]) >> bit) & 1n) cover++;
    }
    out += wt.id + ' : lignes de compatibles=' + lines + ', couvrant la vraie config=' + cover + (cover ? ' => SIGNALE' : ' => ABSENT') + '\n';
  }
  fs.writeFileSync('verif_E16_out.txt', out); console.log(out);
}
