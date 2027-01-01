// W9-E, marche 1 : fabrique les temoins (deux cles periodiques superposees). Code de CHIFFREMENT, separe du solveur.
// Usage : node work/W9-E/chiffre2p.js      -> ecrit work/W9-E/temoins.txt
// Ligne : nom;A1;e1;p1;A2;e2;p2;erreur;decalage;chiffre;clair
//   e = 1 : sortie = entree + cle ; e = -1 : sortie = cle - entree (rangs dans le tableau A de l'etage)
//   erreur = indice (0..23) de la lettre connue faussee dans le clair, ou -1
//   decalage = 1 si l'indice de cle saute d'un cran a partir de la position 50 (lettre omise), sinon 0
const fs = require('fs'), path = require('path');
const racine = path.resolve(__dirname, '..', '..');
const ALPH = { STD: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', KRY: 'KRYPTOSABCDEFGHIJLMNQUVWXZ' };
const clairs = fs.readFileSync(path.join(racine, 'work', 'W4-G', 'clairs.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
const connus = JSON.parse(fs.readFileSync(path.join(racine, 'work', 'W6-F', 'jeux.json'), 'utf8')).pairs;
function alea(graine) { let s = graine >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function chiffrer(clair, c, rnd) {
  const a = [], b = [];
  for (let j = 0; j < c.p1; j++) a.push(Math.floor(rnd() * 26));
  for (let j = 0; j < c.p2; j++) b.push(Math.floor(rnd() * 26));
  let out = '';
  for (let i = 0; i < clair.length; i++) {
    const t = i + (c.decalage && i >= 50 ? 1 : 0);
    const r1 = ALPH[c.A1].indexOf(clair[i]);
    const x = ALPH[c.A1][(((c.e1 * r1 + a[t % c.p1]) % 26) + 26) % 26];
    const r2 = ALPH[c.A2].indexOf(x);
    out += ALPH[c.A2][(((c.e2 * r2 + b[t % c.p2]) % 26) + 26) % 26];
  }
  return out;
}
const configs = [
  { nom: 'T1', A1: 'KRY', e1: 1, p1: 7, A2: 'KRY', e2: 1, p2: 19, erreur: -1, decalage: 0, clair: 0 },
  { nom: 'T2', A1: 'STD', e1: 1, p1: 7, A2: 'STD', e2: -1, p2: 38, erreur: -1, decalage: 0, clair: 1 },
  { nom: 'T3', A1: 'STD', e1: 1, p1: 5, A2: 'KRY', e2: -1, p2: 9, erreur: -1, decalage: 0, clair: 2 },
  { nom: 'T4', A1: 'KRY', e1: -1, p1: 7, A2: 'STD', e2: 1, p2: 12, erreur: -1, decalage: 0, clair: 3 },
  { nom: 'T5', A1: 'KRY', e1: 1, p1: 7, A2: 'KRY', e2: 1, p2: 19, erreur: 5, decalage: 0, clair: 4 },
  { nom: 'T6', A1: 'STD', e1: 1, p1: 5, A2: 'KRY', e2: -1, p2: 9, erreur: 17, decalage: 0, clair: 0 },
  { nom: 'T7', A1: 'KRY', e1: -1, p1: 7, A2: 'STD', e2: 1, p2: 12, erreur: -1, decalage: 1, clair: 1 },
];
const lignes = [];
configs.forEach((c, n) => {
  let clair = clairs[c.clair];
  for (const k of connus) if (clair[k.pos] !== k.p) throw new Error('clair ' + c.clair + ' : lettre connue absente en ' + k.pos);
  if (c.erreur >= 0) { // on fausse UNE lettre connue dans le clair reellement chiffre
    const pos = connus[c.erreur].pos; const autre = clair[pos] === 'X' ? 'Q' : 'X';
    clair = clair.slice(0, pos) + autre + clair.slice(pos + 1);
  }
  const chiffre = chiffrer(clair, c, alea(1000 + n));
  lignes.push([c.nom, c.A1, c.e1, c.p1, c.A2, c.e2, c.p2, c.erreur, c.decalage, chiffre, clair].join(';'));
});
fs.writeFileSync(path.join(__dirname, 'temoins.txt'), lignes.join('\n') + '\n');
console.log(lignes.length + ' temoins ecrits');
