// W4-G : compare le resultat du recuit GPU sur un temoin a ce qui avait ete plante (appele par familles.sh).
// Arguments : id, premiere ligne de sortie de "gpuanneal2 one", clair trouve, cle plantee, clair plante.
// "DETECTE" = aucune lettre connue incoherente, moyenne par quadgramme > -5,2, et au moins 13 lettres de cle justes sur 16.
const [id, l1, got, key, pl] = process.argv.slice(2);
const mm = /cribs_incoherents=(\d+) quad_moyen=(-?[\d.]+) cle=(\S+)/.exec(l1);
const note = /note=(-?[\d.]+)/.exec(l1)[1];
let kk = 0, kn = 0;
for (let i = 0; i < 16; i++) { if (mm[3][i] !== '?') { kn++; if (mm[3][i] === key[i]) kk++; } }
let m = 0;
for (let i = 0; i < 97; i++) if (got[i] === pl[i]) m++;
const det = (mm[1] === '0' && parseFloat(mm[2]) > -5.2 && kk >= 13);
console.log(id + '  note=' + note + '  incoh=' + mm[1] + '  quad=' + mm[2] + '  cle juste ' + kk + '/16 (connues ' + kn + ')  lettres justes ' + m + '/97  -> ' + (det ? 'DETECTE' : 'MANQUE'));
