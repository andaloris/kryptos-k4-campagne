// But : famille b par periode p (K4 et melanges) pour W7-H. Entrees : ../W6-F/melanges.txt. Sortie : h_b_detail.txt. Date : 14/12/2026.
const fs=require('fs'),L=require('./h_lib.js');
const T=fs.readFileSync(__dirname+'/../W6-F/melanges.txt','utf8').split(/\r?\n/).filter(x=>x);
const o=[];
for(const blk of L.BLOCKS){const c=new Array(7).fill(0),k=new Array(7).fill(0);
 for(let t=0;t<201;t++){const out=[];L.FAMS.b(T[t],blk,out);for(const e of out){const p=+e.g.slice(3);if(t===0)k[p]=1;else c[p]++;}}
 for(let p=1;p<=6;p++)o.push(`${blk.name} p=${p} K4=${k[p]?'coherent':'non'} melanges ${c[p]}/200`);}
fs.writeFileSync(__dirname+'/h_b_detail.txt',o.join('\n')+'\n');console.log(o.join('\n'));
