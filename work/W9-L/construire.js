// W9-L : fusionne les listes de mots telechargees (dl/) et la liste deja sur disque (work/W3-P7/alphabets.txt)
// en une seule grande liste, puis construit les alphabets mots-cles (mot sans lettres repetees, puis le reste de A a Z).
// Les fichiers de dl/ sont lus comme du texte, jamais executes.
// Usage : node work/W9-L/construire.js   (depuis la racine du projet)
// Sorties (dans work/W9-L/) :
//   mots.txt       un mot par ligne : MOT<TAB>sources   (majuscules A-Z, 3 a 24 lettres, tries)
//   alphabets.txt  une ligne « MOT ALPHABET » par alphabet DISTINCT (meme format que work/W3-P7/alphabets.txt) ;
//                  MOT = le mot le plus court qui donne cet alphabet (a longueur egale, le premier par ordre alphabetique)
//   stats.txt      nombres par source, mots distincts, alphabets distincts
const fs = require('fs');
const path = require('path');
const racine = path.resolve(__dirname, '..', '..');
const dl = path.join(__dirname, 'dl');
const sources = [
  { nom: 'w3p7', fichier: path.join(racine, 'work', 'W3-P7', 'alphabets.txt'), colonne: 0, sep: /\s+/ },
  { nom: 'dwyl', fichier: path.join(dl, 'dwyl', 'words_alpha.txt') },
  { nom: 'web2', fichier: path.join(dl, 'web2', 'web2') },
  { nom: 'noms', fichier: path.join(dl, 'noms', 'propernames') },
  { nom: 'norvig', fichier: path.join(dl, 'norvig', 'count_1w.txt'), colonne: 0, sep: /\s+/ },
  { nom: 'allemand', fichier: path.join(dl, 'allemand', 'wortliste.txt'), allemand: true },
];
function normaliser(s, allemand) {
  let t = s.trim();
  if (allemand) t = t.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/ß/g, 'ss');
  t = t.toUpperCase();
  if (!/^[A-Z]{3,24}$/.test(t)) return null;
  return t;
}
const mots = new Map(); // mot -> ensemble de sources
const stats = [];
for (const s of sources) {
  const texte = fs.readFileSync(s.fichier, 'utf8');
  let lus = 0, gardes = 0, nouveaux = 0;
  for (const ligne of texte.split(/\r?\n/)) {
    if (!ligne) continue;
    lus++;
    const brut = s.sep ? ligne.split(s.sep)[s.colonne] : ligne;
    const m = normaliser(brut || '', s.allemand);
    if (!m) continue;
    gardes++;
    let e = mots.get(m);
    if (!e) { e = []; mots.set(m, e); nouveaux++; }
    if (e[e.length - 1] !== s.nom) e.push(s.nom);
  }
  stats.push(`${s.nom}\tlignes ${lus}\tmots gardes ${gardes}\tnouveaux ${nouveaux}`);
}
const liste = [...mots.keys()].sort();
fs.writeFileSync(path.join(__dirname, 'mots.txt'), liste.map(m => m + '\t' + mots.get(m).join(',')).join('\n') + '\n');
function alphabet(mot) {
  let vu = new Set(), a = '';
  for (const c of mot) if (!vu.has(c)) { vu.add(c); a += c; }
  for (let i = 0; i < 26; i++) { const c = String.fromCharCode(65 + i); if (!vu.has(c)) a += c; }
  return a;
}
const parAlphabet = new Map(); // alphabet -> mot representant
for (const m of liste) {
  const a = alphabet(m);
  const r = parAlphabet.get(a);
  if (!r || m.length < r.length) parAlphabet.set(a, m);
}
const lignes = [...parAlphabet.entries()].map(([a, m]) => m + ' ' + a).sort();
fs.writeFileSync(path.join(__dirname, 'alphabets.txt'), lignes.join('\n') + '\n');
stats.push(`mots distincts\t${liste.length}`);
stats.push(`alphabets distincts\t${lignes.length}`);
const parLong = {};
for (const m of liste) parLong[m.length] = (parLong[m.length] || 0) + 1;
stats.push('mots par longueur\t' + Object.keys(parLong).map(Number).sort((x, y) => x - y).map(l => l + ':' + parLong[l]).join(' '));
fs.writeFileSync(path.join(__dirname, 'stats.txt'), stats.join('\n') + '\n');
console.log(stats.join('\n'));
