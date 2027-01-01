var fs=require('fs');
['resK4_w21.txt','resK4_w25.txt'].forEach(function(f){
 var a=fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(function(l){
  var m=l.match(/^(-?[\d.]+) w=(\d+) .* p=(\d+) cle=(\S+) ord=(\S+) clair=(\S+) ligne=(\d+) crib=(\d+)/);
  var key=m[4],unk=0; for(var r=0;r<key.length;r++) if(key[r]>='a'&&key[r]<='z') unk+=(r===0?7:6);
  return {s:+m[1],tot:+m[1]*94,key:key,unk:unk,plain:m[6],li:+m[7],crib:+m[8],ord:m[5]};});
 a.sort(function(x,y){return y.s-x.s;});
 console.log(f,a.length,'lignes; cribs<24:',a.filter(function(x){return x.crib<24}).length);
 console.log('top5 moy:',a.slice(0,5).map(function(x){return x.s.toFixed(3)}).join(' '),'| mediane',a[Math.floor(a.length/2)].s.toFixed(3),'| pire',a[a.length-1].s.toFixed(3));
 a.slice(0,3).forEach(function(x){console.log(x.s.toFixed(3),'tot',x.tot.toFixed(1),'crib',x.crib,'inconnues',x.unk,x.key,'ligne',x.li,'ord',x.ord,'\n  ',x.plain);});
});
