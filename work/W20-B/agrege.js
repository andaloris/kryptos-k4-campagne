// agrege.js -- W20-B : somme les fichiers de comptes (tranches) d'un meme lot et concatene les listes de coherents.
// Usage  : node agrege.js <prefixe_sortie> <prefixe_tranche1> [<prefixe_tranche2> ...]   (lit <p>.tsv et <p>.hits.tsv ; ecrit <sortie>.tsv et <sortie>.hits.tsv)
const fs = require('fs'); const [out, ...ps] = process.argv.slice(2);
let head = null; const rows = new Map(); const order = []; let hits = [];
for (const p of ps) {
  const l = fs.readFileSync(p + '.tsv', 'utf8').split('\n').filter(x => x); head = l[0];
  for (const r of l.slice(1)) { const f = r.split('\t'); const k = f[0]; if (!rows.has(k)) { rows.set(k, f.slice()); order.push(k); } else { const a = rows.get(k); for (let i = 2; i < f.length; i++) a[i] = String(Number(a[i]) + Number(f[i])); } }
  hits = hits.concat(fs.readFileSync(p + '.hits.tsv', 'utf8').split('\n').slice(1).filter(x => x));
}
fs.writeFileSync(out + '.tsv', head + '\n' + order.map(k => rows.get(k).join('\t')).join('\n') + '\n');
fs.writeFileSync(out + '.hits.tsv', 'texte\tnom\tstructure\tfamille\tstatut\n' + hits.join('\n') + (hits.length ? '\n' : ''));
console.log(out + ' : ' + ps.length + ' tranches, ' + order.length + ' textes, ' + hits.length + ' lignes de coherents/non resolus');
