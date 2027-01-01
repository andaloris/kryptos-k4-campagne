// work/PUB/exporte.js — Construit dans publication/ la copie de la campagne à publier (écrit le 01/01/2027).
//
// Entrées : work/PUB/a_publier.txt (liste écrite par work/PUB/selection.sh) et work/PUB/masque_regles.json
//           (prénom, nom d'utilisateur Windows, nom de la machine : fichier non publié).
// Effet   : vide publication/ (sauf son .git), y copie chaque fichier de la liste et masque l'identité de
//           l'auteur, sauf dans les fichiers de crédits. Les originaux ne sont jamais modifiés.
// Masque  : Users\<nom>  -> Users\utilisateur   (toutes écritures : \, \\, /)
//           <machine>    -> pc-utilisateur
//           <Prénom>'s   -> the user's
//           <Prénom>     -> l'utilisateur (français) ou the user (fichiers anglais)
// Contrôle : après la copie, recherche dans TOUS les fichiers copiés (octets lus en ASCII et en UTF-16) de toute
//           trace restante du nom ; sortie en erreur s'il en reste hors crédits et hors faux amis (mots du
//           dictionnaire qui contiennent les mêmes lettres).
// Sorties : publication/ ; work/PUB/masque_rapport.tsv (fichier, règle, nombre) ;
//           work/PUB/masque_lignes.txt (lignes modifiées, après masquage, pour relecture).
// Usage   : node work/PUB/exporte.js      (depuis la racine de la campagne)
'use strict';
const fs = require('fs');
const path = require('path');

const RACINE = path.resolve(__dirname, '..', '..');
const DEST = path.join(RACINE, 'publication');
const R = JSON.parse(fs.readFileSync(path.join(__dirname, 'masque_regles.json'), 'utf8'));
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const liste = fs.readFileSync(path.join(__dirname, 'a_publier.txt'), 'utf8').split('\n').filter(Boolean);
const credits = new Set(R.fichiers_credits);
const anglais = R.fichiers_anglais.map(s => new RegExp(s));
const fauxAmis = new Set(R.faux_amis.map(s => s.toUpperCase()));

const reChemin = new RegExp('(Users(?:\\\\\\\\|\\\\|/))' + esc(R.utilisateur_windows) + '(?![A-Za-z0-9_])', 'gi');
const reMachine = new RegExp('(^|[^A-Za-z0-9])' + esc(R.machine) + '(?![A-Za-z0-9_])', 'gi');
const rePossessif = new RegExp('(^|[^A-Za-z0-9])' + esc(R.prenom) + "'s(?![A-Za-z0-9])", 'g');
const rePrenom = new RegExp('(^|[^A-Za-z0-9])' + esc(R.prenom) + '(?![A-Za-z0-9_])', 'g');
const reTrace = new RegExp('[A-Za-z]*' + esc(R.utilisateur_windows) + '[A-Za-z]*', 'gi');

function debutDePhrase(texte, pos) {
  const debut = texte.lastIndexOf('\n', pos - 1) + 1;
  const avant = texte.slice(debut, pos);
  return /^\s*$/.test(avant) || /[.!?]\s+$/.test(avant) || /\|\s*$/.test(avant) || /^\s*(?:[-*]|#+)\s+$/.test(avant);
}

function masque(texte, enAnglais, compte) {
  texte = texte.replace(reChemin, (m, a) => { compte.chemin++; return a + 'utilisateur'; });
  texte = texte.replace(reMachine, (m, a) => { compte.machine++; return a + 'pc-utilisateur'; });
  texte = texte.replace(rePossessif, (m, a) => { compte.prenom++; return a + "the user's"; });
  texte = texte.replace(rePrenom, (m, a, pos, tout) => {
    compte.prenom++;
    const maj = debutDePhrase(tout, pos + a.length);
    if (enAnglais) return a + (maj ? 'The user' : 'the user');
    return a + (maj ? "L'utilisateur" : "l'utilisateur");
  });
  return texte;
}

// 1. Vider publication/ sauf .git
fs.mkdirSync(DEST, { recursive: true });
for (const nom of fs.readdirSync(DEST)) {
  if (nom === '.git') continue;
  fs.rmSync(path.join(DEST, nom), { recursive: true, force: true });
}

// 2. Copier en masquant
const rapport = [];
const lignes = [];
let nbCopies = 0, nbModifies = 0, nbBinaires = 0;
const total = { chemin: 0, machine: 0, prenom: 0 };
for (const rel of liste) {
  const src = path.join(RACINE, rel);
  const dst = path.join(DEST, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  const buf = fs.readFileSync(src);
  let sortie = buf;
  const utf16 = buf.length >= 2 && buf[0] === 0xFF && buf[1] === 0xFE;
  const binaire = !utf16 && buf.subarray(0, 8192).includes(0);
  if (binaire) nbBinaires++;
  if (!binaire && !credits.has(rel)) {
    const enc = utf16 ? 'utf16le' : 'latin1';   // latin1 : un octet = un caractère, les octets non ASCII sont conservés
    const avant = buf.toString(enc);
    const compte = { chemin: 0, machine: 0, prenom: 0 };
    const apres = masque(avant, anglais.some(re => re.test(rel)), compte);
    if (apres !== avant) {
      sortie = Buffer.from(apres, enc);
      nbModifies++;
      for (const k of Object.keys(compte)) if (compte[k]) { rapport.push(rel + '\t' + k + '\t' + compte[k]); total[k] += compte[k]; }
      const la = avant.split('\n'), lb = apres.split('\n');
      for (let i = 0; i < lb.length; i++) {
        if (la[i] !== lb[i]) lignes.push(rel + ':' + (i + 1) + ': ' + Buffer.from(lb[i], enc).toString(utf16 ? 'utf16le' : 'utf8').slice(0, 260));
      }
    }
  }
  fs.writeFileSync(dst, sortie);
  nbCopies++;
}
fs.writeFileSync(path.join(__dirname, 'masque_rapport.tsv'), rapport.join('\n') + '\n');
fs.writeFileSync(path.join(__dirname, 'masque_lignes.txt'), lignes.join('\n') + '\n');

// 3. Contrôle : aucune trace restante hors crédits et hors faux amis
const restes = [];
let tracesCredits = 0, tracesFauxAmis = 0;
for (const rel of liste) {
  const buf = fs.readFileSync(path.join(DEST, rel));
  for (const enc of ['latin1', 'utf16le']) {
    const t = buf.toString(enc);
    let m;
    reTrace.lastIndex = 0;
    while ((m = reTrace.exec(t)) !== null) {
      if (credits.has(rel)) { tracesCredits++; continue; }
      if (fauxAmis.has(m[0].toUpperCase())) { tracesFauxAmis++; continue; }
      restes.push(rel + '\t' + enc + '\t' + m.index);
    }
  }
}
console.log('copies : ' + nbCopies + ' fichiers (dont ' + nbBinaires + ' binaires copies tels quels)');
console.log('modifies : ' + nbModifies + ' fichiers ; remplacements : chemins ' + total.chemin + ', machine ' + total.machine + ', prenom ' + total.prenom);
console.log('traces restantes : ' + restes.length + ' (hors credits : ' + tracesCredits + ' dans les fichiers de credits ; faux amis : ' + tracesFauxAmis + ')');
if (restes.length) {
  for (const r of restes.slice(0, 40)) console.log('  RESTE ' + r);
  process.exit(1);
}
