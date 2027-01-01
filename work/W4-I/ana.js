var fs=require('fs');
function parse(f){ if(!fs.existsSync(f))return[]; return fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(function(l){
 var m=l.match(/^(-?[\d.]+) .* cle=(\S+) ord=\S+ clair=(\S+) ligne=(\d+) crib=(\d+)\/24(?: match=(\d+))?/); if(!m) return null;
 var key=m[2],unk=0; for(var r=0;r<key.length;r++) if(key[r]>='a'&&key[r]<='z') unk+= (r===0?7:6);
 return {s:+m[1],tot:+m[1]*94,key:key,unk:unk,plain:m[3],li:+m[4],crib:+m[5],match:m[6]?+m[6]:-1};}).filter(Boolean);}
var args=process.argv.slice(2);
args.forEach(function(id){
 var all=parse('res_'+id+'.txt'), tr=parse('res_'+id+'_true.txt');
 all.sort(function(a,b){return b.s-a.s;});
 var t=tr[0]; var best=all[0];
 console.log(id,'lignes fausses/echant.',all.length,'| vraie ligne:',t?(t.s.toFixed(3)+' tot='+t.tot.toFixed(1)+' crib='+t.crib+' match='+t.match+' unk='+t.unk):'-',
  '| meilleure fausse:',best?(best.s.toFixed(3)+' tot='+best.tot.toFixed(1)+' crib='+best.crib+' unk='+best.unk):'-',
  '| 5 meilleures fausses:',all.slice(0,5).map(function(x){return x.s.toFixed(2)}).join(' '),
  '| fausses a 24/24 et > -5.2:',all.filter(function(x){return x.crib===24&&x.s>-5.2}).length);
});
