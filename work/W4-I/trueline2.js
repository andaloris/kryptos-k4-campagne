var fs=require('fs');var W=require('./witnesses2.json');
var id=process.argv[2];var o=W.filter(function(x){return x.id===id})[0];var ord=o.ord.split(',').map(Number);var w=o.w;
var nL=97-(Math.floor(97/w))*w; // columns with extra letter
var out=[];
fs.readFileSync('wit/'+id+'/hits_w'+w+'_d0_m1.txt','utf8').split('\n').forEach(function(l){
 if(l.indexOf('H ')!==0)return; var f=l.split(' ');var k=+f[5];var pat=k>0?f[6].split(','):[];var ok=true;
 for(var i=0;i<k;i++){var c=ord[i]; if(pat[i]==='L'){if(c>=nL)ok=false;} else if(pat[i]==='S'){if(c<nL)ok=false;} else if(+pat[i]!==c)ok=false;}
 if(ok)out.push(l);});
fs.writeFileSync('wit/'+id+'/true.txt',out.join('\n')+'\n');console.log(id,out.length,'nL',nL);
