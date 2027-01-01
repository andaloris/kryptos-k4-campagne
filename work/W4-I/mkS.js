var W=require('./witnesses.json'),fs=require('fs');
function cmd(o,extra,out,file){return '.\\w4i.exe "ct='+o.ct+'" "plain='+o.plain+'" restarts=5 iters=20 seed=1 '+extra+' out=res_'+out+'.txt search '+file+' > log_'+out+'.txt 2>&1\r\n';}
var B={};W.forEach(function(o){B[o.id]=o;});
var L=[[],[],[]];
function add(i,s){L[i].push(s);}
['w21t1','w21t2','w21t3','w21t4','w21t5'].forEach(function(id){ add(2,cmd(B[id],'',id+'_true','wit\\'+id+'\\true.txt')); });
add(0,cmd(B.w21t3,'','w21t3','wit\\w21t3'));
add(0,cmd(B.w21t1,'part=0/8','w21t1','wit\\w21t1'));
add(1,cmd(B.w21t4,'','w21t4','wit\\w21t4'));
add(1,cmd(B.w21t2,'part=0/8','w21t2','wit\\w21t2'));
add(2,cmd(B.w21t5,'part=0/8','w21t5','wit\\w21t5'));
L.forEach(function(a,i){fs.writeFileSync('S'+i+'.ps1','Set-Location C:\\Users\\utilisateur\\Desktop\\k4-campagne\\work\\W4-I\r\n'+a.join(''));});
