// W21-A prep21.js : ecrit jeux.tsv (4 colonnes : id, description, pos:lettre,..., delta) pour les 27 jeux de work/W6-F/jeux.json (0-24 : base et une lettre retiree ; 25 : delta -1 ; 26 : delta +1).
// Les positions restent les positions GRAVEES (21-33, 63-73) ; delta est applique par les programmes (indice vrai = pos + delta pour pos >= 63).
// Verifie que les lignes 0-24 sont identiques (3 premieres colonnes) a work/W18-B/jeux.tsv (copie jeux18B_copie.tsv). Aucun texte lu.
// Usage : node prep21.js     Sortie : jeux.tsv
'use strict';
const fs = require('fs'), path = require('path');
const J = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'W6-F', 'jeux.json'), 'utf8'));
const old = fs.readFileSync(path.join(__dirname, 'jeux18B_copie.tsv'), 'utf8').split(/\r?\n/).filter(Boolean);
const lines = J.sets.map(s => s.id + '\t' + s.desc + '\t' + J.pairs.filter((_, k) => k !== s.remove).map(p => p.pos + ':' + p.p).join(',') + '\t' + s.delta);
let ok = true; old.forEach((l, i) => { if (lines[i].split('\t').slice(0, 3).join('\t') !== l) { ok = false; console.log('ecart ligne', i); } });
fs.writeFileSync(path.join(__dirname, 'jeux.tsv'), lines.join('\n') + '\n');
console.log('jeux ' + lines.length + ', lignes 0-24 identiques a W18-B : ' + ok);
