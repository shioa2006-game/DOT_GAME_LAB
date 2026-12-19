(() => {
'use strict';
const themes=[
 {sky:['#141f38','#3c6685','#9cc2ba'],land:['#35556c','#274a5d','#123342'],snow:'#c1e1dd',ice:['#254d62','#377187'],edge:'#91c5d1',rock:['#224557','#93bfcf'],star:'#ffd78c',moon:'#ffedbb',spark:'#fff0b9',symbol:'owl',name:'月白の林'},
 {sky:['#332740','#74506d','#e0a294'],land:['#715063','#533f5d','#2e2b49'],snow:'#ecc8d4',ice:['#564c72','#786789'],edge:'#cca5c8',rock:['#4a365c','#d4a7c7'],star:'#ffe495',moon:'#ffd6a7',spark:'#fff4c6',symbol:'hare',name:'茜の渓谷'},
 {sky:['#0d2638','#267171','#94c7a0'],land:['#30645f','#244a4b','#1b373b'],snow:'#c5ebcb',ice:['#234e55','#32787c'],edge:'#97d5c0',rock:['#194559','#9ecfc3'],star:'#ffee99',moon:'#c5fbcb',spark:'#feffd1',symbol:'fish',name:'翡翠の泉'},
 {sky:['#352640','#774572','#f2b2a6'],land:['#755074','#53334e','#30283d'],snow:'#ffe0cc',ice:['#52416c','#865b82'],edge:'#edb3cd',rock:['#55375e','#e2a9b9'],star:'#ffe197',moon:'#fff1ba',spark:'#ffffda',symbol:'deer',name:'暁の大樹'}
];
const TAU=Math.PI*2;
function seed(n){return()=>{n=Math.imul(n,1664525)+1013904223|0;return(n>>>0)/4294967296;};}
function line(c,points,style,width=1){c.strokeStyle=style;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();}
function poly(c,points,style){c.fillStyle=style;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
function oval(c,x,y,rx,ry,fill,rot=0){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);c.fill();}
function rect(c,x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
function grad(c,x,y,x2,y2,stops){const g=c.createLinearGradient(x,y,x2,y2);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;}
function light(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');oval(c,x,y,r,r,g);
}
function star(c,x,y,r,color,spin=0){
 c.save();c.translate(x,y);c.rotate(spin);
 poly(c,[[0,-r],[r*.23,-r*.22],[r,0],[r*.23,r*.22],[0,r],[-r*.23,r*.22],[-r,0],[-r*.23,-r*.22]],color);
 c.restore();
}
function tree(c,x,y,h,tint,snow=null,bend=0){
 c.save();c.translate(x,y);c.scale(h/100,h/100);
 line(c,[[0,1],[bend,-77]],tint,5);
 for(let j=0;j<4;j++){
  const yy=-32-j*14,ww=25-j*5;
  poly(c,[[bend*j/4,-100+(3-j)*8],[-ww,yy],[0,yy-8],[ww*.83,yy-3]],tint);
  if(snow)poly(c,[[bend*j/4,-100+(3-j)*8],[-ww*.76,yy-9],[-ww*.24,yy-10],[ww*.40,yy-12]],snow);
 }
 c.restore();
}
function animal(c,x,y,size,dir=1,t=0,skate=0,land=0){
 c.save();c.translate(x,y+land*2);c.scale(size*dir*(1+skate*.105+land*.04),size*(1-skate*.06-land*.08));
 oval(c,0,12,28,8,'#10263c8c');
 // Tail and its reflected ice edge.
 c.beginPath();c.moveTo(-13,8);c.bezierCurveTo(-34,16,-37,-7,-26,-12);c.bezierCurveTo(-25,-2,-19,-1,-10,-3);c.fillStyle='#dbc8b0';c.fill();
 c.beginPath();c.moveTo(-30,-9);c.quadraticCurveTo(-36,-12,-33,-3);c.lineTo(-26,-5);c.fillStyle='#654e58';c.fill();
 oval(c,-4,3,19,11,'#ffeacf',-.12);
 oval(c,2,8,15,7,'#c9a88c',-.12);
 oval(c,8,-1,13,11,'#fcf1d9',-.08);
 oval(c,11,-10,5,5,'#dcc7ad');oval(c,11,-10.8,2.3,2.2,'#a87177');
 oval(c,21,-1,7,5,'#fff1d9');oval(c,26,-2,2.5,2.7,'#272b41');
 oval(c,16,-4,2.1,2.4,'#25263a');oval(c,16.6,-4.7,.7,.7,'#fff8e6');
 oval(c,15,1,2.5,1.5,'#efb2a3');
 oval(c,-8,12,5,2.8,'#65464d');oval(c,11,10,5.5,3.2,'#6b4850');
 c.beginPath();c.moveTo(2,-7);c.quadraticCurveTo(10,0,6,8);c.lineTo(0,8);c.quadraticCurveTo(3,1,-2,-5);c.fillStyle='#da6a64';c.fill();
 c.beginPath();c.moveTo(3,-4);c.quadraticCurveTo(-11,-7,-18,-11+Math.sin(t)*2);c.lineTo(-16,-4+Math.sin(t)*2);c.quadraticCurveTo(-7,0,2,0);c.fillStyle='#f18a76';c.fill();
 c.restore();
}
function wild(c,kind,x,y,s,flip=1){
 c.save();c.translate(x,y);c.scale(s*flip,s);
 if(kind==='owl'){
  oval(c,0,2,19,22,'#6e5471');poly(c,[[-18,-8],[-17,-24],[-7,-15],[9,-15],[18,-24],[19,-5]],'#715671');
  oval(c,-8,-2,9,11,'#f2d6bc');oval(c,8,-2,9,11,'#f2d6bc');oval(c,0,13,10,11,'#ba8e91');oval(c,-6,-3,2.5,3,'#3a2a4c');oval(c,6,-3,2.5,3,'#3a2a4c');poly(c,[[-3,1],[3,1],[0,6]],'#e0a36c');
 }else if(kind==='hare'){
  oval(c,-6,11,16,13,'#cfa7a1');oval(c,-18,13,6,5,'#ffe4c6');oval(c,7,0,12,11,'#f4d8ba');
  oval(c,3,-13,4,13,'#f6d3b4',-.33);oval(c,12,-14,4,13,'#f6d3b4',.24);oval(c,12,-15,1.8,8,'#d9908b',.24);oval(c,12,-1,2,2.5,'#483942');oval(c,18,2,2,2,'#806067');
 }else if(kind==='fish'){
  poly(c,[[-10,0],[-30,-14],[-25,0],[-30,11]],'#c18690');
  oval(c,0,0,17,10,'#e4ccb5');oval(c,7,-3,2.6,2.8,'#2e4d59');poly(c,[[-6,-2],[-16,7],[-2,4]],'#a67f8e');
  line(c,[[-6,-6],[-3,-2],[-7,3]],'#f4edc9',1.2);
 }else{
  oval(c,-6,8,21,10,'#b4837d');oval(c,11,0,6,14,'#c79586',.22);oval(c,17,-12,10,6,'#dfae97',.2);
  line(c,[[-16,9],[-19,24],[-16,27]],'#d0a19b',3);line(c,[[4,12],[5,25],[8,27]],'#d0a19b',3);
  line(c,[[14,-15],[9,-24],[3,-27],[2,-34]],'#f6d3ae',2);line(c,[[8,-24],[10,-30]],'#f6d3ae',1.8);
  line(c,[[18,-15],[18,-27],[23,-32]],'#f6d3ae',2);line(c,[[19,-22],[25,-24]],'#f6d3ae',1.8);oval(c,21,-13,1.5,1.5,'#4a3946');
 }
 c.restore();
}
function regional(c,i,w,h,pal,finish){
 if(i===0){
  // A gate in the distance carries the same lamp motif as the playable gates.
  c.save();c.translate(w*.58,h*.582);c.scale(h/490,h/490);
  light(c,0,-10,33,'#f7ca7e41');
  c.strokeStyle='#beaf94';c.lineWidth=2;c.beginPath();c.moveTo(-9,3);c.lineTo(-9,-11);c.quadraticCurveTo(0,-25,9,-11);c.lineTo(9,3);c.stroke();
  line(c,[[-13,-2],[13,-2]],'#f5dfaa80',1);star(c,0,-9,5,pal.star);c.restore();
 }else if(i===1){
  const px=w*.52,py=h*.65,sw=w*.25,sh=h*.064;
  c.beginPath();c.moveTo(px-sw/2,py+sh*1.3);c.quadraticCurveTo(px,py-sh*.1,px+sw/2,py+sh*1.1);c.lineWidth=h*.03;c.strokeStyle='#402a4e';c.stroke();
  c.beginPath();c.moveTo(px-sw/2,py);c.quadraticCurveTo(px,py-sh*1.2,px+sw/2,py-sh*.1);c.lineWidth=h*.014;c.strokeStyle='#d5a49f';c.stroke();
  for(let j=0;j<9;j++){
   const q=j/8,x=px+(q-.5)*sw,y=py-Math.sin(q*Math.PI)*sh*.74;
   line(c,[[x,y-sh*.37],[x,y+sh*.8]],'#a37a8b',Math.max(1,h*.003));
   if(j%2===0){light(c,x,y-sh*.31,h*.038,'#ffd0a44c');star(c,x,y-sh*.31,h*.01,pal.star);}
  }
 }else if(i===2){
  c.save();
  for(let j=0;j<4;j++){
   const x=w*(.12+j*.21),y=h*(.62+(j%2)*.12),sz=h*(.09+(j%3)*.021);
   light(c,x,y,sz*1.55,'#9ce8cb56');oval(c,x,y+sz*.38,sz*.56,sz*.16,'#182f45a0');
   poly(c,[[x-sz*.48,y+sz*.31],[x-sz*.51,y-sz*.08],[x,y-sz],[x+sz*.5,y-sz*.18],[x+sz*.45,y+sz*.34]],'#62ada5');
   poly(c,[[x,y-sz],[x+sz*.5,y-sz*.18],[x+sz*.45,y+sz*.34],[x,y+sz*.14]],'#a5e2c2');
   line(c,[[x,y-sz],[x,y+sz*.14],[x-sz*.48,y+sz*.31]],'#d4f6d1',1.4);
  }
  for(let j=0;j<15;j++){const x=w*(.25+(j%5)*.12),y=h*(.79+Math.floor(j/5)*.044);line(c,[[x,y],[x+w*.039,y]],'#bbf0df61',1);}
  c.restore();
 }else{
  const x=w*.57,y=h*.76,sz=h*.59;
  c.save();c.translate(x,y);c.scale(sz/100,sz/100);
  light(c,0,-45,finish?86:58,finish?'#ffc57e69':'#f3beab26');
  c.lineCap='round';c.lineJoin='round';
  const branches=[
   [[-2,0],[-8,-17],[1,-39],[-5,-63],[4,-95]],
   [[-2,-44],[-18,-59],[-29,-63],[-42,-78]],
   [[-19,-59],[-19,-77],[-21,-89]],
   [[-28,-65],[-38,-62],[-49,-64]],
   [[-3,-53],[17,-64],[29,-82],[33,-94]],
   [[17,-64],[33,-68],[49,-81]],
   [[24,-74],[20,-89],[24,-104]],
   [[-5,-32],[10,-40],[25,-49],[42,-59]],
   [[-8,-28],[-23,-34],[-35,-44],[-46,-49]]
  ];
  branches.forEach((seg,j)=>{line(c,seg, '#402d47',j?3.4:10.5);line(c,seg.map(([a,b])=>[a-.9,b-1.1]),finish?'#ebad8a':'#aa807f',j?1.01:2.4);
   const [a,b]=seg.at(-1);if(finish){light(c,a,b,11,'#ffdb8e81');star(c,a,b,4.7,pal.star,j*.16);}
  });
  c.restore();
 }
}
function landscape(canvas,i=0,{finish=false,mini=false,lit=0,encounter=true}={}){
 const c=canvas.getContext('2d');const theme=themes[i%themes.length], w=canvas.width,h=canvas.height;
 const res=seed(719+31*i+(finish?15:0));
 c.fillStyle=grad(c,0,0,0,h,theme.sky);c.fillRect(0,0,w,h);
 // Thin, translucent paint layers through the sky, different in each region.
 if(i===0||i===2||finish)for(let j=0;j<9;j++){
  c.beginPath();c.moveTo(-w*.04,h*(.19+j*.006));
  c.bezierCurveTo(w*.18,h*(.02+j*.012),w*.42,h*(.66-j*.018),w*.94,h*(.21+j*.009));
  c.strokeStyle=(i===2?'#9ef8c5':finish?'#ffca99':'#9bd9e4')+(j%3===0?'26':'17');
  c.lineWidth=Math.max(1,h*(.008+j*.001));c.stroke();
 }
 const mx=w*.74,my=h*.26,mr=Math.min(h*.19,w*.11);
 light(c,mx,my,mr*3,'#ffdfb128');
 oval(c,mx,my,mr,mr,grad(c,mx,my-mr,mx,my+mr,[theme.moon,'#ffbf95']));
 for(let j=0;j<66;j++){
  const x=res()*w,y=res()*h*.71,r=.45+res()*2.5;
  if(Math.hypot(x-mx,y-my)<mr+2)continue;
  if(j%9===0)star(c,x,y,r+1.5,'#fff3ccaa');else oval(c,x,y,r,r,'#f3efda88');
 }
 // Snow mountains, foreground paths, and printed grain.
 for(let l=0;l<3;l++){
  const b=h*(.49+l*.14);
  const pts=[[0,b+h*.13]];
  for(let j=0;j<=15;j++)pts.push([j*w/15,b+(res()-.5)*h*(.20-l*.035)]);
  pts.push([w,h],[0,h]);poly(c,pts,theme.land[l]);
  if(l===0)for(let j=2;j<pts.length-3;j+=2){
   const [x,y]=pts[j];poly(c,[[x,y],[x-w*.038,y+h*.049],[x,y+h*.026],[x+w*.044,y+h*.04]],'#f7e2c43e');
  }
 }
 c.beginPath();c.moveTo(w*.57,h*.55);c.bezierCurveTo(w*.44,h*.73,w*.95,h*.74,w*.45,h);c.lineTo(w*.04,h);c.bezierCurveTo(w*.61,h*.82,w*.43,h*.74,w*.57,h*.55);c.fillStyle=grad(c,w*.4,h*.54,w*.32,h,['#ccece72b',theme.rock[1]+'76','#6a9da26b']);c.fill();
 for(let j=0;j<52;j++){
  const x=res()*w,y=h*(.55+res()*.43);
  const depth=(y/h-.49)*h*.94;
  if(x>w*.25&&x<w*.72&&y>h*.69)continue;
  tree(c,x,y,depth*(.52+res()*.55),theme.land[2],j%4===0?theme.snow+'74':null,-5+res()*10);
 }
 regional(c,i,w,h,theme,finish);
 for(let j=0;j<2200;j++){const x=res()*w,y=res()*h;c.fillStyle=j%3===0?'#fff5d411':'#100a2910';c.fillRect(x,y,1+res()*2,.45+res());}
 if(!mini){
  for(let j=0;j<(finish?Math.max(10,lit+5):10);j++){
   const s=(j+1)/(finish?Math.max(10,lit+5)+1:11),x=w*(.1+s*.78),y=h*(.86-.18*Math.sin(Math.PI*s)+(.07*(res()-.5)));
   const r=h*(.02+.014*res());light(c,x,y,r*3,'#ffe19e6d');star(c,x,y,r*.64,theme.star,j*.12);
  }
  if(!finish)light(c,w*.43,h*.77,h*.15,'#f9c67b26');
  animal(c,w*.42,h*.80,h*(finish?.0041:.0052),1,0);
  if(finish)themes.forEach((a,j)=>wild(c,a.symbol,w*(.22+j*.175),h*(j%2?.85:.68),h*.0022,j%2?1:-1));
 }else{
  for(let j=0;j<lit;j++){const x=w*(.1+.13*j),y=h*(.62+.06*(j%2));light(c,x,y,h*.2,'#ffe0a27a');star(c,x,y,h*.095,theme.star);}
  if(lit>=2){
   c.save();c.globalAlpha=encounter?1:.47;
   wild(c,theme.symbol,w*.72,h*.68,h*.0085,-1);c.restore();
  }
  if(encounter&&lit>=1){
   const x=w*.79,y=h*.53; star(c,x,y,h*.036,theme.star);star(c,x+h*.09,y-h*.085,h*.023,theme.star);
  }
 }
}
function tide(h,ratio,j){return h*(ratio+j*.026);}
function staticBoard(l,pal,seedVal){
 const cn=document.createElement('canvas');cn.width=l.w*90;cn.height=l.h*90;
 const c=cn.getContext('2d'),r=seed(5968+seedVal*125);
 c.fillStyle=grad(c,0,0,cn.width,cn.height,pal.ice);c.fillRect(0,0,cn.width,cn.height);
 // Under the frozen grid, layered ribbons suggest different surfaces for the four habitats.
 for(let j=0;j<5;j++){
  const x=cn.width*(.12+j*.17),y=cn.height*(.08+j*.055);
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-110,tide(cn.height,.36,j),x+130,tide(cn.height,.70,j),x-80,cn.height);
  c.strokeStyle=j%2?pal.edge+'20':pal.edge+'16';c.lineWidth=22+j*12;c.stroke();
 }
 for(let y=0;y<l.h;y++)for(let x=0;x<l.w;x++){
  const xx=x*90,yy=y*90,t=l.tiles[y*l.w+x];
  rect(c,xx+1,yy+1,88,88,8,(x+y)%2?'#071b3211':'#d7eeee0b');
  if(t!=='#'){
   line(c,[[xx+2,yy+6],[xx+2,yy+84],[xx+86,yy+86]],'#061d382c',1);
   line(c,[[xx+84,yy+3],[xx+4,yy+4],[xx+4,yy+24]],'#c3eeef28',1);
   for(let i=0;i<5;i++){
    const sx=xx+r()*82+4,sy=yy+r()*82+4;
    oval(c,sx,sy,.75+r()*1.1,.75+r()*.8,'#f3fffa32');
   }
   if(r()>.46){line(c,[[xx+12,yy+60],[xx+31,yy+46],[xx+43,yy+48],[xx+58,yy+39]],'#c7f4fa36',1);line(c,[[xx+31,yy+46],[xx+25,yy+39]],'#c7f4fa36',1);}
  }else{
   const a=r()*6,b=r();
   oval(c,xx+47,yy+72,36,12,'#12293c91');
   poly(c,[[xx+8,yy+58],[xx+19,yy+30],[xx+41,yy+18+a],[xx+61,yy+25],[xx+80,yy+55],[xx+71,yy+72],[xx+24,yy+74]],pal.rock[0]);
   poly(c,[[xx+13,yy+55],[xx+24,yy+32],[xx+44,yy+21+a],[xx+63,yy+30],[xx+72,yy+48],[xx+59,yy+46],[xx+48,yy+52],[xx+35,yy+46]],pal.rock[1]);
   poly(c,[[xx+22,yy+34],[xx+45,yy+23+a],[xx+58,yy+30],[xx+42,yy+37],[xx+31,yy+42]],pal.snow);
   line(c,[[xx+35,yy+49],[xx+44,yy+56],[xx+47,yy+73]],'#e1f8ef32',1.4);
   if(b<.24){
    const tx=xx+45+a,ty=yy+58;
    if(l.art===2){
     poly(c,[[tx-13,ty],[tx-12,ty-14],[tx-3,ty-47],[tx+12,ty-26],[tx+11,ty-2]],'#6dc4bd');
     poly(c,[[tx-3,ty-47],[tx+12,ty-26],[tx+11,ty-2],[tx,ty-13]],'#afdbd8');
     line(c,[[tx-3,ty-43],[tx,ty-14],[tx-12,ty-2]],'#e5efe1b0',1.4);
    }else if(l.art===0||l.art===1){
     tree(c,tx,ty,32+a,'#263c50',pal.snow+'c0',-3);
    }else{
     line(c,[[tx-2,ty],[tx-4,ty-23],[tx-1,ty-37]],'#51374d',2.7);
     line(c,[[tx-4,ty-23],[tx-12,ty-31],[tx-13,ty-39]],'#6e5165',2.4);
     line(c,[[tx-3,ty-26],[tx+7,ty-37]],'#6e5165',2.4);
    }
   }
   for(let j=0;j<3;j++){const tx=xx+12+r()*62;const ty=yy+26+r()*38;line(c,[[tx-3,ty],[tx+3,ty]],'#58496955',1.1);}
  }
  if(t==='b'){
   oval(c,xx+45,yy+55,31,20,'#142d358a');oval(c,xx+45,yy+53,29,17,'#345f5c');oval(c,xx+45,yy+51,25,14,'#a1c2a7');
   for(let j=0;j<7;j++){const p=xx+23+r()*45;line(c,[[p,yy+64],[p-2,yy+49],[p+(r()-.5)*9,yy+29+r()*13]],j%2?'#5c6d57':'#708c68',2.4);}
   oval(c,xx+49,yy+55,17,6,'#e5dcc295');
  }
  if('^>v<'.includes(t)){
   const d='^>v<'.indexOf(t);
   c.save();c.translate(xx+45,yy+45);c.rotate(d*Math.PI/2);
   light(c,0,1,47,'#83e1ff56');oval(c,0,0,30,30,'#365d79');
   c.strokeStyle='#b9ecf2';c.lineWidth=2;c.beginPath();c.arc(0,0,29,.18,5.9);c.stroke();
   poly(c,[[0,-21],[14,-4],[6,-7],[6,15],[-6,15],[-6,-7],[-14,-4]],'#b5f2fc');
   line(c,[[-17,12],[-17,5]],'#92d5e5',2);line(c,[[17,12],[17,5]],'#92d5e5',2);
   c.restore();
  }
  // Delicate clusters along the four banks; never across the path center.
  if(t==='#'||t==='.'&&(x===0||y===0||x===l.w-1||y===l.h-1)){
   const xx2=xx+(x===l.w-1?77:13), yy2=yy+(y===0?15:76);
   if(r()>.43){
    for(let j=0;j<3;j++){
     const a=.65+r()*.45,rx=xx2+(r()-.5)*9,ry=yy2+(r()-.5)*13;
     poly(c,[[rx-3*a,ry+4*a],[rx-4*a,ry-2*a],[rx+1*a,ry-7*a],[rx+5*a,ry-2*a],[rx+3*a,ry+5*a]],(j%2?pal.snow:pal.edge)+'64');
    }
   }
  }
  if(t==='s'){
   c.save();c.setLineDash([2,5]);c.strokeStyle=pal.edge;c.lineWidth=1.2;c.beginPath();c.arc(xx+45,yy+45,27,0,TAU);c.stroke();c.restore();
  }
 }
 c.strokeStyle=pal.edge+'75';c.lineWidth=2;c.strokeRect(1,1,cn.width-2,cn.height-2);
 return cn;
}
function center(l,p){return [(p%l.w+.5)*90,(Math.floor(p/l.w)+.5)*90];}
function bud(c,x,y,pal,lit,t,phase){
 if(lit){
  light(c,x,y,43,pal.star+'62');
  oval(c,x,y+12,28,16,'#365c5f');oval(c,x,y+9,25,13,pal.edge);oval(c,x,y+6,22,11,'#377f7c');
  for(let j=0;j<6;j++){const a=j*TAU/6+t*.05;oval(c,x+Math.cos(a)*10,y-2+Math.sin(a)*8,10,5,pal.star,a);}
  oval(c,x,y-2,5,5,'#fff7d3');
  star(c,x+18+Math.sin(t+phase)*3,y-16+Math.cos(t*1.2+phase)*5,3.2,'#fff3c7bb');
 }else{
  oval(c,x,y+12,18,9,'#153845');line(c,[[x,y+12],[x-2,y],[x+2,y-10]],'#95b6a8',2.5);
  oval(c,x-9,y+4,8,3.6,'#83aeaa',.49);oval(c,x+8,y+3,7,3,'#98c9b2',-.32);
  light(c,x,y-10,23,pal.star+'3b');
  poly(c,[[x,y-22],[x+9,y-13],[x+4,y-5],[x-4,y-5],[x-9,y-13]],'#daab86');
  star(c,x,y-13,6.5,phase%2?'#ffe7ad':'#ffedb4');
 }
}
function gate(c,x,y,pal,open,t){
 oval(c,x,y+21,30,12,'#12283b9e');
 if(open)light(c,x,y+3,59,pal.star+'77');
 c.save();c.strokeStyle=open?'#ffd894':'#9ec1c9';c.lineWidth=6.5;c.beginPath();c.moveTo(x-24,y+19);c.lineTo(x-24,y-3);c.bezierCurveTo(x-23,y-38,x+24,y-38,x+24,y-3);c.lineTo(x+24,y+19);c.stroke();
 c.lineWidth=2;c.strokeStyle=open?'#fcf3c9':'#cfebeb87';c.beginPath();c.moveTo(x-28,y+15);c.lineTo(x-28,y-4);c.bezierCurveTo(x-25,y-43,x+26,y-43,x+28,y-4);c.lineTo(x+28,y+14);c.stroke();c.restore();
 if(open){oval(c,x,y+14,20,8,'#ffe29b7b');star(c,x,y+1,8+Math.sin(t*3)*1.5,pal.star); }
 else{rect(c,x-14,y-3,28,19,5,'#304d62');line(c,[[x-8,y+3],[x-4,y-8],[x+4,y-8],[x+8,y+3]],'#c5dfdc',1.7);oval(c,x,y+7,2,3,'#bcd5d6');}
}
function draw(c,l,cache,v,t){
 const pal=themes[l.art];c.clearRect(0,0,c.canvas.width,c.canvas.height);c.drawImage(cache,0,0);
 if(v.open){
  const warmth=c.createRadialGradient(c.canvas.width/2,c.canvas.height/2,60,c.canvas.width/2,c.canvas.height/2,c.canvas.height*.71);
  warmth.addColorStop(0,'transparent');warmth.addColorStop(1,pal.star+'2b');c.fillStyle=warmth;c.fillRect(0,0,c.canvas.width,c.canvas.height);
 }
 if(v.path?.steps.length){
  for(const g of v.path.steps)if(g.bit){const [xx,yy]=center(l,g.p);light(c,xx,yy,36,pal.star+'63');}
  c.save();c.lineWidth=11;c.strokeStyle='#102c3e84';c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...center(l,v.pos));for(const step of v.path.steps)c.lineTo(...center(l,step.p));c.stroke();
  c.globalAlpha=.92;c.strokeStyle='#d0f6ef';c.lineWidth=3.6;c.setLineDash([4,8]);c.stroke();c.restore();
  const [x,y]=center(l,v.path.p);c.strokeStyle='#e7fff7';c.lineWidth=2.5;c.beginPath();c.arc(x,y,30,0,TAU);c.stroke();
 }
 for(const [pos,bit] of l.buds){const [x,y]=center(l,pos);bud(c,x,y,pal,!!(v.mask&bit),v.reduce?0:t,pos);}
 if(v.path?.steps.length&&l.buds.has(v.path.p)&&v.path.stop==='flower'){
  const [x,y]=center(l,v.path.p);c.strokeStyle='#fff5cf';c.lineWidth=2.8;c.beginPath();c.arc(x,y,34,0,TAU);c.stroke();
 }
 gate(c,...center(l,l.exit),pal,v.open,v.reduce?0:t);
 if(v.trail?.length){
  v.trail.forEach((p,i)=>{
   const a=Math.max(0,1-(t-p.t)*4);
   if(a>0){oval(c,p.x,p.y+12,13*a,4*a,'rgba(208,244,236,'+(a*.45)+')');oval(c,p.x+4,p.y+10,3*a,3*a,'rgba(255,224,166,'+a*.76+')');}
  });
 }
 for(const fx of v.fx){
  const d=t-fx.t;if(d<0||d>.95)continue;
  const a=1-d/.95;c.save();c.globalAlpha=a;
  c.strokeStyle=fx.color;c.lineWidth=2.5*a;c.beginPath();c.ellipse(fx.x,fx.y+8,12+(fx.big?71:43)*d,6+(fx.big?41:23)*d,0,0,TAU);c.stroke();
  for(let j=0;j<(v.reduce?3:fx.big?18:8);j++){const k=j*2.399;star(c,fx.x+Math.cos(k)*d*74,fx.y+Math.sin(k)*d*48-d*36,(j%3+1.5)*a,fx.color,k+d);}
  if(fx.text){c.font='bold 19px system-ui';c.textAlign='center';c.strokeStyle='#263244';c.lineWidth=3;c.strokeText(fx.text,fx.x,fx.y-12-38*d);c.fillStyle='#fff0b1';c.fillText(fx.text,fx.x,fx.y-12-38*d);}
  c.restore();
 }
 if(v.open&&v.pos===l.exit&&v.complete)light(c,v.x,v.y,64,'#ffeab662');
 if(v.probables)for(let d=0;d<4;d++)if(v.probables[d]){
  c.save();c.translate(v.x,v.y);c.rotate(d*Math.PI/2);
  poly(c,[[0,-38],[5,-31],[1.3,-32],[-1.3,-32],[-5,-31]],'#c8f3efb8');
  c.restore();
 }
 const lantern=Math.min(6,Math.floor((v.mask.toString(2).match(/1/g)?.length??0)/2));
 for(let j=0;j<lantern;j++){
  const sx=v.x-(v.facing*26)+Math.sin(j*2.21)*8,sy=v.y-21-j*9+(v.reduce?0:Math.sin(t*3+j)*2.4);
  light(c,sx,sy,13,pal.star+'5c');star(c,sx,sy,3.6-j*.19,pal.star,j*.8);
 }
 animal(c,v.x,v.y,1.16,v.facing,v.reduce?0:t*7,v.reduce?0:v.effort,v.reduce?0:v.landing);
 // A few flakes drift above the field; never obscure the board.
 for(let i=0;i<(v.reduce?0:20);i++){
  const x=(i*139.2+t*(4+i%3))%c.canvas.width,y=(i*213.3+t*(6+i%5))%c.canvas.height;
  oval(c,x,y,1+i%3*.48,1+i%3*.43,i%4===0?'#ffe7ca69':'#e9f3f64c');
 }
}
window.FrostArt={themes,landscape,staticBoard,center,draw};
})();
