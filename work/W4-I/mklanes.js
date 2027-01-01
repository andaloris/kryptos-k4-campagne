var w=require('./witnesses.json'), fs=require('fs');
var lanes=[[],[],[]];
w.forEach(function(o,i){ lanes[i%3].push(o); });
lanes.forEach(function(L,li){
  var s='Set-Location C:\\Users\\utilisateur\\Desktop\\k4-campagne\\work\\W4-I\r\n';
  L.forEach(function(o){ s+='.\\p1d.exe ct='+o.ct+' mode=1 dir=0 run '+o.w+' '+o.w+' 1 wit\\'+o.id+' > wit_'+o.id+'.log 2>&1\r\n'; });
  fs.writeFileSync('lane'+li+'.ps1',s);
});
