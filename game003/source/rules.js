(() => {
'use strict';
const directions=[[0,-1],[1,0],[0,1],[-1,0]];
function parse(data){
 const w=data.rows[0].length,h=data.rows.length,tiles=data.rows.join('');
 if(data.rows.some(r=>r.length!==w)||tiles.split('s').length!==2||tiles.split('x').length!==2)throw Error('Invalid map');
 const buds=new Map();
 for(let i=0;i<tiles.length;i++)if(tiles[i]==='o')buds.set(i,1<<buds.size);
 return {...data,w,h,tiles,buds,start:tiles.indexOf('s'),exit:tiles.indexOf('x'),total:buds.size};
}
function count(n){let t=0;for(;n;n&=n-1)t++;return t;}
function slide(l,p,mask,dir,open=l.quota){
 let d=directions[dir],rest=p,win=false,stop='bank',node;
 const steps=[], visited=new Set([p+':'+dir+':'+mask]);
 while(true){
   const x=rest%l.w+d[0],y=Math.floor(rest/l.w)+d[1];
   if(x<0||y<0||x>=l.w||y>=l.h)break;
   node=y*l.w+x;
   if(l.tiles[node]==='#'){stop='rock';break;}
   rest=node;
   const bit=l.buds.get(node);
   const fresh=Boolean(bit&&!(mask&bit));
   steps.push({p:node,bit:fresh?bit:0});
   if(bit){
    if(!fresh){stop='flower';break;}
    mask|=bit;
   }
   if(l.tiles[node]==='b'){stop='brush';break;}
   if(node===l.exit&&count(mask)>=open){win=true;stop='gate';break;}
   const wind='^>v<'.indexOf(l.tiles[node]);
   if(wind>=0){
    if(wind!==dir)steps.at(-1).turn=wind;
    dir=wind;d=directions[dir];
   }
   const key=node+':'+dir+':'+mask;
   if(visited.has(key)){stop='eddy';break;}
   visited.add(key);
 }
 return {p:rest,mask,steps,win,stop,dir};
}
function plan(l,p,mask,target=l.quota){
 const seen=new Set([p+':'+mask]), q=[[p,mask,[]]];
 for(let head=0;head<q.length&&q.length<160000;head++){
  const [pos,m,path]=q[head];
  for(let d=0;d<4;d++){
   const n=slide(l,pos,m,d,target);
   if(n.win)return [...path,d];
   const key=n.p+':'+n.mask;
   if(!seen.has(key)){seen.add(key);q.push([n.p,n.mask,[...path,d]]);}
  }
 }
 return null;
}
const api={parse,slide,count,plan,directions};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else window.FrostRules=api;
})();
