var cp=require('child_process'), fs=require('fs');
var cand=require('../../data/candidats_clair.json')[0].plaintext;
var mk=function(a,b,c){return a+'EASTNORTHEAST'+b+'BERLINCLOCK'+c;};
var P=[cand,
 mk('THEMESSAGEWASHIDDENIN','OFTHEOLDSTONEWALLWHEREWEMETIN','ANDTHEWINDCARRIEDITAWAY'),
 mk('WEKNEWTHEPLACEWELLTOO','OFTHEQUIETVILLAGEBYTHERIVERAT','THEBELLSRANGOUTOVERTOWN'),
 mk('THEWATCHMANSLEPTBYTHE','OLDFIRETHATBURNEDALLTHENIGHTS','WHILETHESTARSTURNEDOVER'),
 mk('SHESTUDIEDTHEMAPSONCE','ANDMARKEDTHEROUTETHATLEDTOTHE','OLDHARBORWHEREHESLEPTIN')];
P.forEach(function(p,i){ if(p.length!==97||p.substr(21,13)!=='EASTNORTHEAST'||p.substr(63,11)!=='BERLINCLOCK') throw new Error('bad '+i+' '+p.length);});
var s=12345; function rnd(){ s|=0; s=s+0x6D2B79F5|0; var t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296;}
var out=[];
[21,25].forEach(function(w){ for(var i=0;i<5;i++){
  var ord=[];for(var j=0;j<w;j++)ord.push(j);
  for(var j=w-1;j>0;j--){var k=Math.floor(rnd()*(j+1));var t=ord[j];ord[j]=ord[k];ord[k]=t;}
  var key='';for(var j=0;j<16;j++)key+=String.fromCharCode(65+Math.floor(rnd()*26));
  var ct=cp.execFileSync('../W2-P1/p1.exe',['plant',P[i],''+w,'0','1','2','1','16',key,ord.join(',')]).toString().trim();
  out.push({id:'w'+w+'t'+(i+1),w:w,plain:P[i],key:key,ord:ord.join(','),ct:ct});
}});
fs.writeFileSync('witnesses.json',JSON.stringify(out,null,1));
var lines=out.map(function(o){return o.id+' '+o.ct;});
console.log(lines.join('\n'));
