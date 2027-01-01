// temoin_E22.js -- 3 temoins E22 (cle periodique <= 16 x Myszkowski / AMSCO / route en spirale), chiffreurs ecrits a part.
// Etapes : node temoin_E22.js gen   -> temoins_E22.json/.txt ; r_<ID>.cs (copie de work/W3-R/r.cs dont SEULE la ligne
//                                      'const string K4 = ...' est remplacee par le chiffre du temoin) ; compiler_E22.cmd
//          node temoin_E22.js check -> lit sweep_<ID>.txt (sortie du programme), ecrit verif_E22_out.txt
// Programme audite : work/W3-R/r.cs (copie modifiee d'une ligne, car il n'a pas d'option ct=). Lancement : r_<ID>.exe sweep > sweep_<ID>.txt
'use strict';
const L = require('./lib.js'), fs = require('fs');
// ---- lectures (ordre de lecture R[o] = indice de lettre du texte lu en o-ieme), definies a part ----
function myszkowski(w, key, dirv) { // key : mot de w lettres ; rangs alphabetiques, lettres egales = meme rang
  const h = Math.ceil(97 / w), letters = [...new Set(key.split(''))].sort(), R = [];
  for (const ch of letters) for (let a = 0; a < h; a++) { const r = dirv ? h - 1 - a : a; for (let c = 0; c < w; c++) if (key[c] === ch && r * w + c < 97) R.push(r * w + c); }
  return R;
}
function amsco(w, ord, s) { // cellules de 1 ou 2 lettres alternees (premiere = s), ecrites en lignes de w cellules, colonnes lues dans l'ordre ord, haut en bas
  const cells = []; let tot = 0, n = 0;
  while (tot < 97) { let len = (n % 2 === 0) ? s : 3 - s; len = Math.min(len, 97 - tot); cells.push([tot, len]); tot += len; n++; }
  const R = []; const h = Math.ceil(cells.length / w);
  for (const c of ord) for (let r = 0; r < h; r++) { const t = r * w + c; if (t < cells.length) for (let u = 0; u < cells[t][1]; u++) R.push(cells[t][0] + u); }
  if (R.length !== 97) throw new Error('amsco'); return R;
}
function spiral(w, startBottom, startRight, ccw) { // spirale vers l'interieur sur la grille h x w, lettres ecrites en lignes (cases vides en fin), cases vides sautees
  const h = Math.ceil(97 / w), seen = [], R = [];
  for (let i = 0; i < h; i++) seen.push(new Array(w).fill(false));
  let r = startBottom ? h - 1 : 0, c = startRight ? w - 1 : 0;
  // directions : 0 haut, 1 droite, 2 bas, 3 gauche ; sens horaire = 0,1,2,3 ; antihoraire = 0,3,2,1
  const dr = [-1, 0, 1, 0], dc = [0, 1, 0, -1], seq = ccw ? [0, 3, 2, 1] : [0, 1, 2, 3];
  // direction initiale : celle qui longe le bord le plus proche dans le sens voulu
  let d;
  if (!ccw) d = startBottom ? (startRight ? 3 : 0) : (startRight ? 2 : 1); // horaire : bas-droite -> gauche ; bas-gauche -> haut ; haut-droite -> bas ; haut-gauche -> droite
  else d = startBottom ? (startRight ? 0 : 1) : (startRight ? 3 : 2);    // antihoraire : bas-droite -> haut ; bas-gauche -> droite ; haut-droite -> gauche ; haut-gauche -> bas
  let k = seq.indexOf(d);
  for (let step = 0; step < h * w; step++) {
    seen[r][c] = true; if (r * w + c < 97) R.push(r * w + c);
    if (step === h * w - 1) break;
    for (let t = 0; t < 4; t++) {
      const dd = seq[k % 4], nr = r + dr[dd], nc = c + dc[dd];
      if (nr >= 0 && nr < h && nc >= 0 && nc < w && !seen[nr][nc]) { r = nr; c = nc; break; }
      k++;
    }
  }
  if (R.length !== 97) throw new Error('spirale'); return R;
}
const kw = 'ABSCISSA';
const W = [
  { id: 'E22-1', fam: 'Myszkowski', R: myszkowski(8, kw, 1), mode: 'inv', sub: 1, alpha: 'KRYPTOS', form: 'C+P', p: 16, key: 'DELIVERYMESSAGES', plain: L.PLAIN_A, note: 'Myszkowski largeur 8 (max), mot ' + kw + ' (rangs egaux), lecture des lignes bas-haut, mode inverse, subst APRES (cle par chiffre), KRYPTOS C+P, p=16' },
  { id: 'E22-2', fam: 'AMSCO', R: amsco(8, L.nearLast(8, 2), 2), mode: 'T', sub: 0, alpha: 'std', form: 'C+P', p: 16, key: 'BURIEDOUTTHERESO', plain: L.PLAIN_B, note: 'AMSCO largeur 8 (max), depart par 2 lettres, ordre de colonnes 3e avant la fin, T, subst AVANT (cle par clair), std C+P, p=16' },
  { id: 'E22-3', fam: 'route spirale', R: spiral(48, true, true, true), mode: 'inv', sub: 1, alpha: 'KRYPTOS', form: 'C+P', p: 15, key: 'WORLDCLOCKALEXAN', plain: L.PLAIN_A, note: 'spirale vers l interieur largeur 48 (max), depart bas-droite, antihoraire, cases vides en fin sautees, mode inverse, subst APRES, KRYPTOS C+P, p=15' },
];
W[2].key = W[2].key.slice(0, 15); W[0].key = W[0].key.slice(0, 16);
function encrypt(wt) {
  const idx = L.ident(97);
  if (wt.sub === 0) return L.applyRead(L.subLayer(wt.plain, idx, wt.key, wt.alpha, wt.form), wt.R, wt.mode);
  return L.subLayer(L.applyRead(wt.plain, wt.R, wt.mode), idx, wt.key, wt.alpha, wt.form);
}
function decrypt(wt, ct) {
  const idx = L.ident(97);
  if (wt.sub === 0) return L.subLayerDec(L.unapplyRead(ct, wt.R, wt.mode), idx, wt.key, wt.alpha, wt.form);
  return L.unapplyRead(L.subLayerDec(ct, idx, wt.key, wt.alpha, wt.form), wt.R, wt.mode);
}
const cmd = process.argv[2];
if (cmd === 'gen') {
  const src = fs.readFileSync('..\\W3-R\\r.cs', 'utf8'); const lines = [], cc = [];
  const re = /const string K4 = "[A-Z]{97}";/; if (!re.test(src)) throw new Error('ligne K4 introuvable');
  for (const wt of W) {
    if (new Set(wt.R).size !== 97) throw new Error('lecture non permutation');
    wt.ct = encrypt(wt); if (decrypt(wt, wt.ct) !== wt.plain) throw new Error('auto-dechiffrement KO');
    fs.writeFileSync('r_' + wt.id + '.cs', src.replace(re, 'const string K4 = "' + wt.ct + '";'));
    cc.push('"C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe" /nologo /optimize+ /platform:x64 /out:r_' + wt.id + '.exe r_' + wt.id + '.cs');
    lines.push(wt.id + ' ' + wt.fam + ' | ' + wt.note + ' | cle=' + wt.key + '\n   ct=' + wt.ct);
  }
  fs.writeFileSync('temoins_E22.json', JSON.stringify(W)); fs.writeFileSync('temoins_E22.txt', lines.join('\n') + '\n');
  fs.writeFileSync('compiler_E22.cmd', '@echo off\r\n' + cc.join('\r\n') + '\r\n'); console.log(lines.join('\n'));
} else if (cmd === 'check') {
  const WT = JSON.parse(fs.readFileSync('temoins_E22.json')); let out = '';
  for (const wt of WT) {
    const f = 'sweep_' + wt.id + '.txt'; const t = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
    const m = t.match(/compat nouvelles ?(\d+)/g); const exact = t.includes(wt.plain);
    out += wt.id + ' ' + wt.fam + ' : clair exact present dans la sortie=' + exact + ' ; ' + (t.match(/TOTAL.*/) || [''])[0].replace(/\s+/g, ' ') + '\n   ' + (t.match(/CANDIDATS.*/) || ['(pas de ligne CANDIDATS)'])[0] + '\n';
  }
  fs.writeFileSync('verif_E22_out.txt', out); console.log(out);
}
