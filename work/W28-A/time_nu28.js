'use strict';
// time_nu28.js (W28-A) : mesure de cout de nu28.runSlice sur le fichier de regression (K4 absent du slot 0). Usage : node time_nu28.js <lot> [a:b]  ; sortie : console
const path=require('path'),NU=require('./nu28.js');
const lot=process.argv[2];const r=process.argv[3]?process.argv[3].split(':').map(Number):null;
const tf=path.join(__dirname,'res','textes_regression.txt');const t0=Date.now();
const G=NU.runSlice(lot,NU.loadTexts(tf),{vmin:4,range:r},0,24);
console.log(lot,'tranche 0/24 ; cellules',G.cells,'; struct (somme textes)',Array.from(G.struct).reduce((a,b)=>a+b,0),'; coherents',Array.from(G.coh).reduce((a,b)=>a+b,0),'; non resolus',Array.from(G.unres).reduce((a,b)=>a+b,0),'; s',((Date.now()-t0)/1000).toFixed(1));
