// W9-W : validation du chiffreur Portax sur l'exemple publie (page CryptoCrack/ACA). Lancer : node valid_portax.js
const {portax}=require('./enc.js');
const pt='EVERYONEISENTITLEDTOBESTUPIDBUTSOMEABUSETHEPRIVILEGE';
const exp='MPJWPT XQYIWD WANGJL NENOID WWMKCN PEGYCO IAVIXG QOLANK JIKW'.replace(/ /g,'');
const got=portax(pt,'PORTAX');
console.log(pt.length,exp.length);console.log(exp);console.log(got);
let m=0;for(let i=0;i<exp.length;i++)if(got[i]===exp[i])m++;console.log('concordance',m,'/',exp.length);
console.log('NA->',portax('NA'+'AA'.repeat(0),'P').slice(0));
