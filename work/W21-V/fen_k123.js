// work/W21-V/fen_k123.js : session principale, vague 21. Cherche quelle regle redonne les 2 070 fenetres « K1 a K3 »
// (work/W21-C/fenetres_k123.txt, lu comme une liste, pour le format seulement) a partir de work/W6-R/textes.txt :
// fenetres de 97 lettres distinctes, dans l'ordre du fichier, par famille de lignes. Usage : node work/W21-V/fen_k123.js
'use strict';
const fs = require('fs');
const ag = fs.readFileSync('work/W21-C/fenetres_k123.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => l.split('\t').pop().trim());
const L = fs.readFileSync('work/W6-R/textes.txt', 'utf8').split(/\r?\n/).filter(l => l.trim()).map(l => { const f = l.split('\t'); return { id: f[0], t: f[1].toUpperCase().replace(/[^A-Z]/g, '') }; });
function liste(filtre) { const vus = new Set(), out = []; for (const l of L) { if (!filtre(l.id)) continue; for (let o = 0; o + 97 <= l.t.length; o++) { const s = l.t.substr(o, 97); if (!vus.has(s)) { vus.add(s); out.push(s); } } } return out; }
const regles = { 'pt: et ct: (tout)': id => /^(pt|ct):/.test(id), 'pt: et ct: sans |rev': id => /^(pt|ct):/.test(id) && !/rev/.test(id), 'pt: et ct: K1 K2 K3 seuls sans rev': id => /^(pt|ct):K[123](eng|cor)?$/.test(id), 'pt: et ct: K1 K2 K3 seuls avec rev': id => /^(pt|ct):K[123](eng|cor)?(\|rev)?$/.test(id), 'sans tab ni morse': id => !/^(tab|morse)/.test(id) };
for (const [nom, f] of Object.entries(regles)) { const l = liste(f), s = new Set(l); const memes = l.length === ag.length && ag.every(x => s.has(x)), ordre = memes && l.every((x, i) => x === ag[i]); console.log(nom + ' : ' + l.length + ' fenetres ; meme ensemble que le fichier de l agent (' + ag.length + ') : ' + memes + ' ; meme ordre : ' + ordre); }
