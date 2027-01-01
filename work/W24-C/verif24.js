// verif24.js -- W24-C : verificateur de temoins (separe du solveur). Entrees : <sortie wit w24> <temoins24_attendu.tsv>
// Verifie pour chaque temoin : (1) cellule trouvee ; (2) v trouve == v attendu (calcule par enc24.js) ; (3) le g representatif donne la meme configuration que le g plante
// (vecteur des 24 indices graves lus, recalcule ICI selon la definition de plan.md) ; (4) lecture exacte si repg == g (sinon les positions hors des 24 peuvent dependre de g : seulement compte).
const fs=require('fs');
const [,, fOut, fAtt]=process.argv;
const POS=[];for(let i=21;i<=33;i++)POS.push(i);for(let i=63;i<=73;i++)POS.push(i);
function vec(L,g,delta){return POS.map(p=>{const x=(p<=33?p:p+delta);const z=x-L;if(z<0)return -1;if(delta===0)return z;
  if(delta===1){if(z<g)return z;if(z===g)return -1;return z-1;} return z<g?z:z+1;}).join(',');}
const att={};for(const l of fs.readFileSync(fAtt,'utf8').split(/\r?\n/).slice(1)){if(!l.trim())continue;const f=l.split('\t');att[f[0]]={v:+f[1],delta:+f[2],g:+f[3],lot:f[4],par:f[5],nk:f[8]};}
let ok=0,tot=0,bad=[];const hasAC=a=>/AC/.test(a.lot);
for(const l of fs.readFileSync(fOut,'utf8').split(/\r?\n/)){
  const f=l.split('\t');if(!att[f[0]])continue;const a=att[f[0]];tot++;
  const m=l.match(/delta (-?\d+) g (\d+) repg (\d+)\tcellule trouvee (\w+)\tv (-?\d+)\tlettres relues (\d+) fausses (\d+)/);
  if(!m){bad.push(f[0]+' : ligne illisible');continue;}
  const delta=+m[1],g=+m[2],repg=+m[3],found=m[4]==='True',v=+m[5],nread=+m[6],fb=+m[7];
  let cls=true;
  if(hasAC(a)&&delta!==0){const Ls=[...a.par.matchAll(/L=(\d+)/g)].map(x=>+x[1]);for(const L of Ls)if(vec(L,g,delta)!==vec(L,repg,delta))cls=false;}
  const readOK = (repg===g||!hasAC(a)||delta===0) ? fb===0 : true;
  const good=found&&v===a.v&&cls&&readOK;
  if(good)ok++;else bad.push(f[0]+' found='+found+' v='+v+' attendu='+a.v+' classeOK='+cls+' lecture fausses='+fb+' (repg '+repg+', g '+g+')');
}
console.log('temoins '+tot+' ; verifies et retrouves '+ok);for(const b of bad)console.log('ECHEC '+b);
