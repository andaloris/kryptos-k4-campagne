// compar24.js -- W24-C : compare des resumes w24 (delta 0) aux resumes de E62 (work/W18-A/res) ou, au delta +-1, aux resumes de W21-B (res_d1c_j25/j26).
// Usage : node compar24.js <dossier_w24> <dossier_reference> [prefixe_fichier_ref]
// Compare : cellules/testables/mortes (ligne 'flux'), lignes 'K4 coherent', 'rang equitable', histogrammes, 'ALERTES', 'par texte', 'coherentes par texte', 'lecture directe'.
// Sortie : une ligne par lot + total d'ecarts.
const fs=require('fs'),path=require('path');
const [,, dA, dB]=process.argv;
function norm(txt){const L=txt.split(/\r?\n/);const o={};
 for(const l of L){
  if(l.startsWith('flux :')){const m=l.match(/cellules (\d+) ; testables (\d+) ; mortes (\d+)/);if(m)o.flux=m.slice(1,4).join('/');}
  else if(l.startsWith('K4 coherent ')&&l.includes('melanges coherents')) o.k4=l.replace(/ ; rang K4.*/,'');
  else if(l.startsWith('rang equitable')) o.loo=l;
  else if(l.startsWith('histogramme v (K4 coherent TESTABLE)')) o.hT=l;
  else if(l.startsWith('histogramme v (K4 coherent, toutes)')) o.hA=l;
  else if(l.startsWith('histogramme v (melanges coherents testables LOO')) o.hS=l;
  else if(l.startsWith('ALERTES')) o.al=l;
  else if(l.startsWith('par texte (K4 puis M01-M20), cellules')) o.p3=l;
  else if(l.startsWith('par texte, a v>=4')) o.p4=l;
  else if(l.startsWith('coherentes par texte')) o.cpt=l;
  else if(l.startsWith('lecture directe')) o.lec=l.replace(/\s*;\s*meilleur.*/,'');
  else if(l.startsWith('v par texte')) o.vpt=l;
 } return o;}
let bad=0,n=0;
for(const f of fs.readdirSync(dA).filter(x=>x.endsWith('_resume.txt')).sort()){
  const nm=f.replace('_resume.txt','');
  let fb=path.join(dB,f); if(!fs.existsSync(fb)){ // W21-B nommage eventuel
    const alt=fs.readdirSync(dB).filter(x=>x.endsWith('_resume.txt')&&x.includes(nm)); if(alt.length) fb=path.join(dB,alt[0]); else {console.log(nm+'\tPAS DE REFERENCE');continue;} }
  const a=norm(fs.readFileSync(path.join(dA,f),'utf8')),b=norm(fs.readFileSync(fb,'utf8'));
  const diff=[];for(const k of Object.keys(b)){ if(a[k]!==b[k]) diff.push(k+' : w24=['+a[k]+'] ref=['+b[k]+']'); }
  n++; if(diff.length){bad++;console.log(nm+'\tECART\n  '+diff.join('\n  '));} else console.log(nm+'\tIDENTIQUE');
}
console.log('TOTAL lots comparés '+n+' ; avec écart '+bad);
