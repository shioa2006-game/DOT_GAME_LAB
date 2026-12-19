/* Pure rules shared by game and level verification. No dependencies. */
(function(root){
'use strict';
const levels=[
 {name:'はじまりの池', note:'水の輪を選んで、月のしずくを落とそう。',budget:1,map:['-----','--1--','o-o-o','--1--','-----']},
 {name:'双葉の小径', note:'小さな丸が二つの花は、二度しずくが届くと咲く。',budget:3,map:['--1--','--o--','1o2o1','--o--','-----']},
 {name:'眠る水門',note:'水門に水を当てると、次のしずくから向こう側へ流れる。',budget:3,map:['--1--','--G--','o-o-o','--o--','1-o-1']},
 {name:'硝子の回廊',note:'満開の花にもう一度しずくが届くと、あふれてしまう。',budget:3,map:['#o-o-','o-#-o','21---','G----','o21-o']},
 {name:'ふたつの庭',note:'石壁の向こうには届かない。水門と残りのしずくを見比べよう。',budget:4,map:['--#--','oo1o-','G#oo2','-#12-','2oGo-']},
 {name:'月が沈む前に',note:'最後の庭。届く場所は、一滴ごとに変わる。',budget:5,map:['o1-o-2','G22o#-','#-oo#o','-G2-oo','Go-##-','-o-11-']}
];
const dirs=[[0,-1],[0,1],[-1,0],[1,0]];
function initial(level){return {used:[],open:[],hits:Object.create(null),left:level.budget};}
function trace(level,s,i){
 const rows=level.map,w=rows[0].length,h=rows.length,at=n=>rows[Math.floor(n/w)][n%w];
 if(at(i)!=='o'||s.used.includes(i)||s.left<1)return null;
 const from=[i%w,Math.floor(i/w)],out={cells:[i],rays:[],flowers:[],gates:[],overflow:[]};
 for(const [dx,dy] of dirs){
   let [x,y]=from,end=from;
   while(true){
     x+=dx;y+=dy;
     if(x<0||y<0||x>=w||y>=h)break;
     const n=y*w+x,t=at(n);
     if(t==='#')break;
     end=[x,y];out.cells.push(n);
     if(t==='1'||t==='2'){
       out.flowers.push(n);if((s.hits[n]||0)>=Number(t))out.overflow.push(n);
     }
     if(t==='G'&&!s.open.includes(n)){out.gates.push(n);break;}
   }
   if(end!==from)out.rays.push(end);
 }
 return out;
}
function move(level,s,i){
 const p=trace(level,s,i);
 if(!p)return null;
 const hits={...s.hits};
 for(const n of p.flowers)hits[n]=(hits[n]||0)+1;
 return {used:[...s.used,i],open:[...s.open,...p.gates],hits,left:s.left-1};
}
function status(level,s){
 let total=0,bloom=0,overflow=false;
 [...level.map.join('')].forEach((t,i)=>{if(t==='1'||t==='2'){total++;const v=s.hits[i]||0;if(v===+t)bloom++;else if(v>+t)overflow=true;}});
 return {total,bloom,mode:overflow?'overflow':bloom===total?'win':s.left===0?'dry':'play'};
}
const api={levels,initial,trace,move,status};
if(typeof module!=='undefined')module.exports=api;else root.Garden=api;
})(typeof globalThis!=='undefined'?globalThis:this);
