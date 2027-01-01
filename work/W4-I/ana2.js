var fs=require('fs');
function parse(f){ if(!fs.existsSync(f))return[]; return fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(function(l){
 var m=l.match(/^(-?[\d.]+) .* cle=(\S+) ord=\S+ clair=(\S+) ligne=(\d+) crib=(\d+)\/24(?: match=(\d+))?/); if(!m) return null;
 var key=m[2],unk=0; for(var r=0;r<key.length;r++) if(key[r]>='a'&&key[r]<='z') unk+=(r===0?7:6);
 return {s:+m[1],unk:unk,li:+m[4],crib:+m[5],match:m[6]?+m[6]:-1};}).filter(Boolean);}
process.argv.slice(2).forEach(function(id){
 var w=id.indexOf('w25')===0?25:21;
 var hits=fs.readFileSync('wit/'+id+'/hits_w'+w+'_d0_m1.txt','utf8').split('\n').filter(function(l){return l.indexOf('H ')===0;});
 var seen={},uniq=[];hits.forEach(function(l){if(!seen[l]){seen[l]=1;uniq.push(l);}});
 var tl=fs.readFileSync('wit/'+id+'/true.txt','utf8').split('\n')[0]; var ti=uniq.indexOf(tl);
 var all=parse('res_'+id+'.txt').concat(parse('res_'+id+'b.txt')); var t=parse('res_'+id+'_true.txt')[0];
 var f=all.filter(function(x){return x.li!==ti;}).sort(function(a,b){return b.s-a.s;});
 var med=f.length?f[Math.floor(f.length/2)].s:NaN;
 console.log(id,'| vraie: '+(t?t.s.toFixed(3)+' tot '+(t.s*94).toFixed(1)+' crib '+t.crib+'/24 match '+t.match+'/97 inconnues '+t.unk:'-'),
  '| fausses n='+f.length+' meilleure '+(f[0]?f[0].s.toFixed(3)+' (tot '+(f[0].s*94).toFixed(1)+', inc. '+f[0].unk+')':'-')+' mediane '+med.toFixed(2));
});
