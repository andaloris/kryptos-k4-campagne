// enc24.js -- W24-C : CHIFFREUR de temoins plantes (ecrit a part : n'importe aucun code du solveur w24.cs ; logique recopiee de la DEFINITION du plan, pas du solveur).
// Role   : fabrique des chiffres plantes (masque libre + deux flux, lettre perdue / en trop au delta +-1) et calcule lui-meme le nombre de verifications attendu v.
// Usage  : node enc24.js [dossier_sortie=.]      Sorties : temoins24.tsv (id place fx fy tab s1 s2 xdesc ydesc ct pt delta g), temoins24_attendu.tsv (id, v attendu, delta, g, L/params).
// Modele : true cipher c de longueur 97+delta ; delta=+1 : lettre omise a l'indice vrai g (34..63) ; delta=-1 : lettre en trop a l'indice grave g (34..62).
//          Mots connus : clair vrai EASTNORTHEAST en 21..33, BERLINCLOCK en 63+delta..73+delta ; paires (e[pos], clair) avec pos gravee 21-33 et 63-73.
//          (P) mu(P)=A(C)+s1 x+s2 y ; (C) C=mu(A(P)+s1 x+s2 y) ; (M) mu(A(P)+s1 x)=A(C)+s2 y ; A = rang dans le tableau (std ou KRYPTOS).
//          AC(L) = A(c[x-L]) lu sur le VRAI chiffre (0 si x<L) ; RK = rang de la lettre de fenetre a x ; GR = chiffre a x ; PG = d*floor(x/q).
const fs=require('fs'),path=require('path');
const out=process.argv[2]||'.';
const TAB=['ABCDEFGHIJKLMNOPQRSTUVWXYZ','KRYPTOSABCDEFGHIJLMNQUVWXZ'];
const KN1='EASTNORTHEAST', KN2='BERLINCLOCK';
function rng(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const M=x=>((x%26)+26)%26;
// fenetres RK : lignes de W6-R/textes.txt
const lines=fs.readFileSync(path.join('..','W6-R','textes.txt'),'utf8').split(/\r?\n/).filter(l=>l.trim()).map(l=>l.split('\t'));
function windows(){const ws=[];for(const [id,t] of lines){const s=t.toUpperCase().replace(/[^A-Z]/g,'');for(let o=0;o+97<=s.length;o++)ws.push(s.substr(o,97));}return ws;}
const WS=windows();
function grFlux(primer,rule,len){const k=primer.split('').map(Number);const L=k.length;for(let n=L;n<len;n++)k[n]=(rule===1?k[n-L]+k[n-L+1]:k[n-1]+k[n-L])%10;return k;}
// description d'un flux : {fam, desc, get(x,c,a)} ; c = tableau des rangs du chiffre vrai deja calcule (AC)
function mkFlux(fam,par){
  if(fam==='AC') return {fam,desc:String(par.L),par:'L='+par.L,get:(x,c,a)=>x>=par.L?c[x-par.L]:0};
  if(fam==='RK'){const w=WS[par.w];return {fam,desc:w,par:'fenetre#'+par.w,get:(x,c,a)=>x<97?TAB[a].indexOf(w[x]):0};}
  if(fam==='GR'){const k=grFlux(par.primer,par.rule,100);const d=k.slice(0,97).join('');return {fam,desc:d,par:'primer '+par.primer+' regle '+par.rule,get:(x,c,a)=>k[x]};}
  if(fam==='PG') return {fam,desc:par.q+','+par.d,par:'q='+par.q+' d='+par.d,get:(x,c,a)=>(par.d*Math.floor(x/par.q))%26};
}
const ALPH='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function plant(w){
  const r=rng(w.seed), delta=w.delta, g=w.g, a=w.tab, T=97+delta;
  // clair vrai
  const p=[];for(let i=0;i<T;i++)p.push(ALPH[Math.floor(r()*26)]);
  for(let i=0;i<13;i++)p[21+i]=KN1[i]; for(let i=0;i<11;i++)p[63+delta+i]=KN2[i];
  // masque : permutation
  const mu=[...Array(26).keys()];for(let i=25;i>0;i--){const j=Math.floor(r()*(i+1));[mu[i],mu[j]]=[mu[j],mu[i]];}
  const fx=mkFlux(w.fx,w.xp), fy=w.fy?mkFlux(w.fy,w.yp):null;
  const c=[]; // rangs du chiffre vrai (dans le tableau a)
  for(let x=0;x<T;x++){
    const pa=TAB[a].indexOf(p[x]); // A(P)
    const xv=fx.get(x,c,a), yv=fy?fy.get(x,c,a):0;
    let cr;
    if(w.place==='P'){ const D=mu[ALPH.indexOf(p[x])]; cr=M(D-w.s1*xv-(fy?w.s2*yv:0)); }
    else if(w.place==='C'){ const E=M(pa+w.s1*xv+(fy?w.s2*yv:0)); const cl=mu[E]; cr=TAB[a].indexOf(ALPH[cl]); }
    else { const f=M(pa+w.s1*xv); const gv=mu[f]; cr=M(gv-(fy?w.s2*yv:0)); }
    c.push(cr);
  }
  const cl=c.map(v=>TAB[a][v]); // lettres du vrai chiffre
  // texte grave
  let e;
  if(delta===0) e=cl.slice();
  else if(delta===1){ e=cl.slice(0,g).concat(cl.slice(g+1)); }
  else { const junk=ALPH[Math.floor(r()*26)]; e=cl.slice(0,g).concat([junk],cl.slice(g)); }
  if(e.length!==97) throw new Error('longueur gravee '+e.length);
  // controle des mots connus (gravees)
  // indice vrai d'une position gravee
  const tx=i=>(delta===0?i:(i<=33?i:(i>=63?i+delta:-1)));
  const pt=[];for(let i=0;i<97;i++){const x=tx(i);pt.push(x<0?'?':(x<T?p[x]:'?'));}
  // paires connues
  const known=[];for(let i=21;i<=33;i++)known.push(i);for(let i=63;i<=73;i++)known.push(i);
  // verifications attendues, calculees ICI a partir du systeme plante
  let usable=[];
  for(const pos of known){
    const x=tx(pos); let ok=true;
    usable.push({pos,x});
  }
  function acOk(L,x){ const z=x-L; if(z<0) return false; if(delta===1&&z===g) return false; return true; }
  const keep=usable.filter(u=>{ for(const [fam,par] of [[w.fx,w.xp],[w.fy,w.yp]]){ if(fam==='AC'&&!acOk(par.L,u.x)) return false; } return true; });
  const nk=keep.length; let dist;
  const key=new Set();
  for(const u of keep){
    const x=u.x, pa=TAB[a].indexOf(p[x]); const xv=fx.get(x,c,a), yv=fy?fy.get(x,c,a):0;
    if(w.place==='P') key.add(p[x]);
    else if(w.place==='C') key.add(cl[x]);
    else key.add(M(pa+w.s1*xv));
  }
  dist=key.size; const v=nk-dist;
  const desc=(f)=>f?f.desc:'-';
  const row=[w.id,w.place,w.fx,w.fy||'-',a,w.s1,w.fy?w.s2:0,desc(fx),desc(fy),e.join(''),pt.join(''),delta,g].join('\t');
  const att=[w.id,v,delta,g,w.place+' '+w.fx+(w.fy?','+w.fy:''),fx.par+(fy?' / '+fy.par:''),'tab'+a,'s1='+w.s1+' s2='+w.s2,'nk='+nk].join('\t');
  return {row,att};
}
// liste des temoins : 3 par famille et par delta (+ quelques delta 0)
const fams=[ ['P','AC','-'],['P','RK','-'],['P','GR','-'],['P','PG','-'],['C','RK','-'],['C','GR','-'],['C','PG','-'],['P','AC','RK'],['P','RK','RK'],['P','GR','RK'],['P','GR','GR'],['P','AC','GR'],
  ['C','RK','RK'],['C','GR','RK'],['C','GR','GR'],['P','AC','PG'],['P','PG','RK'],['P','PG','GR'],['P','PG','PG'],['C','PG','RK'],['C','PG','GR'],['C','PG','PG'],
  ['M','RK','RK'],['M','RK','AC'],['M','GR','AC'],['M','PG','AC'],['M','RK','GR'],['M','GR','RK'],['M','GR','GR'],['M','RK','PG'],['M','GR','PG'],['M','PG','RK'],['M','PG','GR'],['M','PG','PG'],['P','AC','AC'] ];
const W=[];let seed=2400;
const lastW=WS.length-1;
function fluxPar(fam,variant,r){
  if(fam==='AC') return null; // fixe par appelant
  if(fam==='RK') return {w:[Math.floor(r()*WS.length),lastW,0][variant%3]};
  if(fam==='GR'){const pr=[ '73', '48215','90413','5','12345'];const prs=['73','48215','90413'][variant%3]; return {primer:prs,rule:1+(variant%2)};}
  if(fam==='PG'){const qd=[[26,25],[2,1],[7,13]][variant%3]; return {q:qd[0],d:qd[1]};}
}
for(const delta of [1,-1,0]){
  const gs3 = delta===1?[34,63,48]:delta===-1?[34,62,48]:[0,0,0];
  for(const [pl,fx,fy] of fams){
    const nv = delta===0 ? 1 : 3;
    for(let v=0;v<nv;v++){
      seed++; const r=rng(seed*7+1);
      const sg=[[1,1],[-1,1],[1,-1],[-1,-1]][(v+ (pl==='M'?1:0))%4];
      let xp,yp;
      const L3=[[1,2],[96,95],[33,21]][v]; // bords : lag 1, lag 96, milieu
      if(fx==='AC'&&fy==='AC'){ xp={L:[1,95,21][v]}; yp={L:[2,96,40][v]}; }
      else {
        xp= fx==='AC' ? {L:[1,96,33][v]} : fluxPar(fx,v,r);
        yp= fy==='-' ? null : (fy==='AC' ? {L:[1,96,33][v]} : fluxPar(fy,v+1,r));
      }
      if(fx==='RK'&&fy==='RK'){ yp={w:(xp.w+7+v)%WS.length}; }
      if(fx==='GR'&&fy==='GR'){ yp={primer:['48215','73','05'][v],rule:2-(v%2)}; xp={primer:['73','90413','12345'][v],rule:1+(v%2)}; }
      if(fx==='PG'&&fy==='PG'){ xp={q:[26,2,7][v],d:[25,1,13][v]}; yp={q:[3,13,9][v],d:[2,12,19][v]}; }
      const id='T'+String(W.length+1).padStart(3,'0')+'_d'+(delta>0?'p':delta<0?'m':'0')+'_'+pl+'_'+fx+(fy!=='-'?fy:'');
      W.push({id,place:pl,fx,fy:fy==='-'?null:fy,tab:(v+(delta<0?1:0))%2,s1:sg[0],s2:sg[1],xp,yp,delta,g:gs3[v],seed});
    }
  }
}
const rows=[],att=['id\tv_attendu\tdelta\tg\tlot\tparametres\ttableau\tsignes\tnk'];
for(const w of W){const o=plant(w);rows.push(o.row);att.push(o.att);}
fs.writeFileSync(path.join(out,'temoins24.tsv'),rows.join('\n')+'\n');
fs.writeFileSync(path.join(out,'temoins24_attendu.tsv'),att.join('\n')+'\n');
console.log('temoins : '+W.length);
