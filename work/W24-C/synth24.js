// synth24.js -- W24-C : synthese des resumes w24 par lot et par delta -> synthese24.tsv (+ affichage). Usage : node synth24.js <dossier> [<dossier> ...]
const fs=require('fs'),path=require('path');
const rows=['delta\tlot\tcellules\ttestables\tK4_coherent\tK4_testables\tK4_v>=6\tmelanges_min-moy-max\tvmax_K4\tvmax_melanges\tK4_v>=4\talertes\tlecture_K4\tduree_s'];
for(const d of process.argv.slice(2)){
  for(const f of fs.readdirSync(d).filter(x=>x.endsWith('_resume.txt')).sort()){
    const t=fs.readFileSync(path.join(d,f),'utf8').split(/\r?\n/);const g=re=>{for(const l of t){const m=l.match(re);if(m)return m;}return null;};
    const nm=f.replace('_resume.txt','');const dl=g(/ delta (-?\d+) jeu/);const fl=g(/cellules (\d+) ; testables (\d+) ; mortes (\d+) ; duree ([\d.]+) s/);
    const k=g(/K4 coherent (\d+) \(dont testables (\d+), v>=6 testables (\d+)\) ; melanges coherents min-moy-max (\S+)/);
    const vm=g(/v max K4 (\d+) ; v max melanges (\d+)/);const k4=g(/K4 coherent a v>=4 : (\d+) ; v>=6 : (\d+)/);const al=g(/ALERTES \(K4 coherent, v>=8, aucun melange\) : (\d+)/);
    const le=g(/meilleur score K4 (.*)$/);
    rows.push([dl?dl[1]:'?',nm,fl[1],fl[2],k[1],k[2],k[3],k[4],vm?vm[1]:'?',vm?vm[2]:'?',k4?k4[1]+'(v>=6:'+k4[2]+')':'?',al[1],le?le[1]:'?',fl[4]].join('\t'));
  }}
fs.writeFileSync('synthese24.tsv',rows.join('\n')+'\n');console.log(rows.join('\n'));
