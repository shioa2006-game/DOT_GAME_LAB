(() => {
'use strict';
const {parse,slide,plan,count,directions}=window.FrostRules;
const A=window.FrostArt, LEVEL=window.FrostChapters.map(parse);
const VERSION='final';
const SAVE_KEY='frostwake-003-'+VERSION;
const $=id=>document.getElementById(id);
const $moves=[...document.querySelectorAll('.arrow')];
const panel=$('panel'),body=$('panelBody'),cv=$('board'),ctx=cv.getContext('2d');
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const labels=['上','右','下','左'];
let scene='home', stage=0, l=null, p=0, mask=0, previous=[], moves=0, busy=false, complete=false, acc=0, cache, facing=1, quiet=true, ac, master, free=false, played=[], probables=null;
let moveHold=null, landingAt=-10, landingStop='bank';const touchClickTimes=new WeakMap();
let motion=null, queued=null, hintDir=null, hoverDir=null, fx=[], trail=[], shownRoute=null, drag=null, animId=0, pulse=0, modalMode='', muralKey='';
let save={unlocked:0,last:0,finished:false,records:{},audio:false,current:null};
try{
 const r=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');
 if(r&&Number.isInteger(r.unlocked)&&r.unlocked>=0&&r.unlocked<LEVEL.length){
  save={unlocked:r.unlocked,last:Math.min(r.unlocked,Math.max(0,Number.isInteger(r.last)?r.last:0)),finished:r.finished===true,records:{},audio:r.audio===true,current:null};
  if(r.current&&Number.isInteger(r.current.stage)&&r.current.stage>=0&&r.current.stage<=save.unlocked&&Array.isArray(r.current.dirs)&&r.current.dirs.length<=1000&&r.current.dirs.every(d=>Number.isInteger(d)&&d>=0&&d<=3))save.current=r.current;
  for(let i=0;i<LEVEL.length;i++)if(Number.isInteger(r.records?.[i]?.lamps)){
   const v=r.records[i];save.records[i]={lamps:Math.min(LEVEL[i].total,Math.max(0,v.lamps)),moves:Math.max(0,Number.isInteger(v.moves)?v.moves:0)};
  }
 }
}catch{}
function store(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch{}}
function node(tag,cl='',s=''){const v=document.createElement(tag);v.className=cl;v.textContent=s;return v;}
function tickTime(){return performance.now()/1000;}
function syncAudio(){quiet=!save.audio;$('sound').textContent=quiet?'音 OFF':'音 ON';$('sound').setAttribute('aria-pressed',String(!quiet));}
function keyAudio(){
 if(quiet)return;
 try{
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  if(!ac){ac=new C();master=ac.createGain();master.gain.value=.43;master.connect(ac.destination);}
  if(ac.state==='suspended')void ac.resume().catch(()=>{});
 }catch{}
}
function note(hz,at,dur,type='sine',amount=.18){
 if(quiet||!ac||!master)return;
 try{
  const osc=ac.createOscillator(),gain=ac.createGain();
  osc.type=type;osc.frequency.value=hz;
  gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(amount,at+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,at+dur);
  osc.connect(gain);gain.connect(master);osc.start(at);osc.stop(at+dur+.025);
 }catch{}
}
function chord(arr,space=.07,dur=.45){
 if(!ac||quiet)return;const at=ac.currentTime+.012;
 arr.forEach((f,i)=>{note(f,at+space*i,dur,'sine',.2);if(i>0)note(f*2,at+.017+space*i,dur*.56,'sine',.04);});
}
function glide(){
 if(!ac||quiet)return;
 note(146.8,ac.currentTime+.006,.15,'triangle',.031);
}
function spark(pos,text='',big=false,color='#ffdda1'){
 if(reduced.matches&&fx.length>=2)fx.shift();
 const [x,y]=A.center(l,pos);fx.push({x,y,t:tickTime(),big,color,text});
}
function setting(id){
 scene=id;for(const k of ['home','play','ending'])$(k).hidden=k!==id;
 if(id!=='play'){cancelAnimationFrame(animId);animId=0;}
 if(panel.open)panel.close();
 window.scrollTo(0,0);
}
function homeButtons(){
 const resumable=!!save.current||!!Object.keys(save.records).length;
 const continuing=$('resume'),fresh=$('start');
 continuing.hidden=!resumable;
 if(resumable){
  continuing.className='gold';fresh.className='outline';fresh.replaceChildren(node('span','','最初の庭から'),node('span','','→'));
  fresh.before(continuing);
  continuing.replaceChildren(node('span','',save.finished&&!save.current&&save.last===LEVEL.length-1?'朝の景色へ戻る':'つづき：'+LEVEL[save.current?.stage??save.last].title),node('span','','→'));
 }
 $('trailHome').hidden=!Object.keys(save.records).length;
}
function home(){
 setting('home');A.landscape($('poster'),0);homeButtons();
 ($('resume').hidden?$('start'):$('resume')).focus({preventScroll:true});
}
function showHelp(){
 open('遊び方','help');
 body.append($('helpTemplate').content.cloneNode(true));
}
function open(title,mode,canClose=true){
 modalMode=mode;
 $('panelTitle').textContent=title; body.replaceChildren();$('closePanel').hidden=!canClose;
 if(!panel.open)panel.showModal();
}
function cards(){
 const total=Object.keys(save.records).length;
 open('旅の絵はがき','map');
 const pic=node('canvas','map-art');pic.width=720;pic.height=277;
 const cap=node('p','map-caption');
 const bar=node('div','region-tabs');
 bar.setAttribute('aria-label','絵はがきの地方');
 const grown=['ふくろうの雪林','雪うさぎの谷','水面の小魚','暁に立つシカ'];
 const btns=A.themes.map((palette,i)=>{
  const block=LEVEL.map((l,j)=>[l,j]).filter(([item])=>item.art===i);
  const able=block.some(([,j])=>j<=save.unlocked);
  const select=node('button','outline',able?palette.name:'未踏');
  select.disabled=!able;
  select.onclick=()=>choose(i);
  bar.append(select);return select;
 });
 function choose(i){
  const group=LEVEL.map((l,j)=>[l,j]).filter(([item])=>item.art===i);
  const found=group.filter(([,j])=>save.records[j]).length;
  const lit=group.filter(([item,j])=>save.records[j]?.lamps===item.total).length;
  for(const [j,btn] of btns.entries())btn.setAttribute('aria-pressed',String(i===j));
  A.landscape(pic,i,{mini:true,lit:Math.min(5,found+lit),encounter:found>0});
  cap.textContent=(found?grown[i]:A.themes[i].name)+'　'+found+'/'+group.length+' 庭'+(lit?' ／ 満灯 '+lit:'');
 }
 body.append(bar,pic,cap,node('p','stripe',total+' / '+LEVEL.length+' の庭を通過'));
 choose(l?.art??LEVEL[Math.min(save.last,LEVEL.length-1)].art);
 const list=node('div','map-grid');body.append(list);
 LEVEL.forEach((item,i)=>{
  const record=save.records[i],btn=node('button','outline');
  btn.type='button';btn.disabled=i>save.unlocked;
  btn.append(node('span','',String(i+1).padStart(2,'0')+' '+(btn.disabled?'未踏の庭':item.title)),
    node('span','map-meta',record?(record.lamps===item.total?'✦ ':'')+record.lamps+'/'+item.total:i===stage&&scene==='play'?'現在':''));
  btn.onclick=()=>{if(scene==='play'&&i===stage&&!complete){panel.close();return;}start(i);};
  list.append(btn);
 });
 if(save.finished&&scene!=='ending'){
  const view=node('button','outline end-map','朝の景色を見る →');
  view.onclick=ending;body.append(view);
 }
}
function retryDialog(){
 if(!moves)return;
 open('この庭をはじめから？','reset');
 const wrap=node('div','result-panel');wrap.append(node('p','','この庭で灯した花と手数だけを戻します。絵はがきの記録は消えません。'));
 const ok=node('button','gold','この庭をやり直す →');ok.onclick=()=>start(stage);wrap.append(ok);body.append(wrap);
}
function start(i,resume=false){
 stage=i;l=LEVEL[i];p=l.start;mask=0;previous=[];moves=0;busy=false;complete=false;
 motion=null;queued=null;hintDir=null;hoverDir=null;fx=[];trail=[];shownRoute=null;drag=null;acc=0;facing=1;
 free=false;played=[];muralKey='';landingAt=-10;setting('play');
 if(resume&&save.current?.stage===i)for(const d of save.current.dirs){
  const v=slide(l,p,mask,d);if(v.win||!v.steps.length)break;
  previous.push({p,mask,facing}); p=v.p;mask=v.mask;moves++;played.push(d);
  if(directions[v.dir][0])facing=directions[v.dir][0];
 }
 persist();
 $('play').style.setProperty('--biome',A.themes[l.art].land[0]);
 cv.dataset.wind=String(/[^a-z.#]/.test(l.tiles));
 $('toolbox').hidden=false;$('exploreExit')?.remove();$('resultCard').hidden=true;$('resultCard').replaceChildren();
 cv.width=l.w*90;cv.height=l.h*90;cache=A.staticBoard(l,A.themes[l.art],i);
 $('chapter').textContent='庭 '+String(i+1).padStart(2,'0')+' / '+LEVEL.length+'  •  '+A.themes[l.art].name;
 $('sceneTitle').textContent=l.title;
 $('hintText').hidden=true;$('status').hidden=true; status('');
 update();$('sceneTitle').focus({preventScroll:true});redraw();
}
function persist(){
 if(!free&&!complete){save.current={stage,dirs:[...played]};save.last=stage;store();}
}
function navigateNext(){if(stage===LEVEL.length-1)ending();else start(stage+1);}
function lesson(){
 if(stage===0&&moves===0)return {dir:1,message:l.intro};
 if(stage===1&&moves===0)return {dir:1,message:l.intro};
 if(stage===1&&p===l.w*l.h-1&&count(mask)===2)return {dir:3,message:'左へ戻ると、いま灯した花が足場になります。'};
 if(stage===1&&p===l.w*(l.h-1)+4&&count(mask)===2)return {dir:0,message:'花の足場から上へ。新しい雪灯の列へ届きます。'};
 if(l.title==='空鳴りの回廊'&&moves===0)return {dir:1,message:l.intro};
 return null;
}
function miniature(){
 const n=count(mask), band=n===l.total?3:n>=l.quota?2:n>0?1:0,key=stage+':'+band+':'+String(complete);
 if(key===muralKey)return;
 muralKey=key;const options={mini:true,lit:band,encounter:complete||n===l.total};
 A.landscape($('companionArt'),l.art,options);
 A.landscape($('postmark'),l.art,options);
}
function status(s){$('status').textContent=s;$('status').hidden=!s;}
function update(){
 const n=count(mask),gate=n>=l.quota;
 $('objective').textContent=gate?'門が開いた　'+n+' 灯':'雪灯 '+n+' / '+l.quota+' で門が開く';
 $('lampMeter').replaceChildren(...Array.from({length:l.total},(_,i)=>node('span',(i<n?'lit ':'')+(i>=l.quota?'optional':''))));
 $('lampMeter').setAttribute('aria-hidden','true');
 $('instruction').textContent=free?'残りのつぼみを探せます。満灯にしなくても、いつでも次へ。':
  complete?'':lesson()?.message??(moves===0&&l.intro?l.intro:
  gate?(n===l.total?'満灯！ あとは光っている門へ。':'光っている門へ。もっと灯してからでも大丈夫。'):
  (stage===1&&moves<3?'一度灯った花に戻ると、そこで止まれます。':'岩や岸、光った花の上で止まります。'));
 $('instruction').hidden=complete;
 $('play').querySelector('.goal').classList.toggle('is-open',gate);
 miniature();
 $('moveCount').textContent=moves+' 手';
 $('undo').disabled=busy||!previous.length||complete;
 $('retry').disabled=busy||!moves||complete;
 $('hint').disabled=busy||complete;
 for(const btn of $moves){
  const d=Number(btn.dataset.dir);
  const blocked=!slide(l,p,mask,d,free?Infinity:l.quota).steps.length;
  btn.classList.toggle('blocked',blocked);btn.classList.toggle('hinted',d===(hintDir??lesson()?.dir));
  btn.disabled=complete;
 }
 probables=$moves.reduce((a,x)=>{a[Number(x.dataset.dir)]=!x.classList.contains('blocked');return a;},[]);
 cv.dataset.position=String(p);cv.dataset.mask=String(mask);
 cv.dataset.stage=String(stage);cv.dataset.moves=String(moves);cv.dataset.complete=String(complete);
}
function request(dir){
 if(scene!=='play'||panel.open||complete)return;
 if(busy){queued=dir;return;}
 keyAudio();hintDir=null;$('hintText').hidden=true;status('');
 const next=slide(l,p,mask,dir,free?Infinity:l.quota);
 if(!next.steps.length){spark(p,'',false,'#b7dbed');chord([130.8],.06,.16);update();return;}
 previous.push({p,mask,facing});played.push(dir);moves++;busy=true;
 if(directions[dir][0])facing=directions[dir][0];
 const t=tickTime(),n=next.steps.length;
 motion={from:p,to:next,dir,t,last:t,elapsed:0,duration:reduced.matches?.06:Math.min(.78,.155+n*.044),visited:0,gained:0,startCount:count(mask)};
 queued=null;shownRoute=null;acc=t;glide();update();
}
function payoff(pos,n){
 spark(pos,n>1?'×'+n:'',n>2);
 const scales=[
 [392,493.9,587.3,659.3,784,987.8,1174.7],
 [349.23,415.3,523.25,587.33,698.46,830.61,1046.5],
 [329.63,392,493.88,587.33,659.25,783.99,987.77],
 [440,554.37,659.25,739.99,880,1108.73,1318.5]
 ];
 const scale=scales[l.art];
 if(!quiet&&ac){
  const f=scale[Math.min(scale.length-1,n-1)],now=ac.currentTime+.01;
  note(f,now,n>2?.51:.29,'sine',n>2?.22:.16);
  note(f*2.01,now+.013,.12,'sine',.031);
  if(n===3||n===5)note(f*1.334,now+.045,.52,'triangle',.034);
 }
}
function record(){
 const lamps=count(mask),old=save.records[stage];
 if(!old||lamps>old.lamps||(lamps===old.lamps&&moves<old.moves))save.records[stage]={lamps,moves};
 save.unlocked=Math.max(save.unlocked,Math.min(LEVEL.length-1,stage+1));
 save.last=Math.min(LEVEL.length-1,stage+1);save.current=null;
 if(stage===LEVEL.length-1)save.finished=true;
 store();
}
function cleared(optional=false){
 complete=true;free=false;record();
 const lamps=count(mask);
 spark(p,lamps===l.total?'満灯':'到着',true);
 chord(optional?[523.25,659.25,783.99,1046.5]:[392,523.25,659.25,783.99],.067,.56);
 update();
 $('toolbox').hidden=true;
 const wrap=$('resultCard');wrap.hidden=false;
 const headline=node('div','stripe',optional?'すべての雪灯が灯った':'庭を出られます');
 if(lamps===l.total)headline.append(node('small','tag','満灯'));
 const result=node('p','scoreline',lamps+' / '+l.total+' 灯  ・  '+moves+' 手');
 const story=node('p','outcome',l.reward);
 const next=node('button','gold',stage===LEVEL.length-1?'旅の結末を見る →':'次の庭：'+LEVEL[stage+1].title+' →');
 next.id='next';next.onclick=navigateNext;
 wrap.replaceChildren(headline,result,story,next);
 if(stage===LEVEL.length-1||l.art!==LEVEL[stage+1].art){
  const post=node('canvas','result-postcard');post.width=588;post.height=165;
  const present=LEVEL.filter((g,i)=>g.art===l.art&&save.records[i]).length;
  A.landscape(post,l.art,{mini:true,lit:present+1,encounter:true});
  post.setAttribute('aria-label',A.themes[l.art].name+'の絵はがき');post.setAttribute('role','img');
  wrap.append(post);
 }
 if(lamps<l.total){
  const stay=node('button','outline','この庭に残る  •  あと'+(l.total-lamps)+'灯');
  stay.id='stay';stay.onclick=()=>{
   complete=false;free=true;update();$('toolbox').hidden=false;wrap.hidden=true;
   const line=node('div','explore-line');line.id='exploreExit';
   const exit=node('button','outline','次の庭へ →');exit.onclick=navigateNext;line.append(exit);$('toolbox').append(line);
   $('instruction').scrollIntoView({block:'nearest'});$('sceneTitle').focus({preventScroll:true});
  };
  wrap.insertBefore(stay,wrap.querySelector('.result-postcard'));
 }
 cv.dataset.complete='true';
 next.focus({preventScroll:true});if(innerWidth<=700)next.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
}
function endMotion(m){
 p=m.to.p;mask=m.to.mask;motion=null;busy=false;landingAt=tickTime();landingStop=m.to.stop;
 if(!reduced.matches&&m.to.stop!=='gate'&&m.gained===0&&m.to.steps.length>1)spark(p,'',false,m.to.stop==='flower'?'#bcf2cc':'#adcbe299');
 if(m.gained===0&&m.to.stop==='flower'){spark(p,'',false,'#c3f3dc');chord([293.66],.02,.23);}
 if(directions[m.to.dir][0])facing=directions[m.to.dir][0];
 if(m.to.stop==='eddy')status('風が一巡しました。別の向きから試せます。');
 if(m.to.win){queued=null;cleared();return;}
 if(free&&count(mask)===l.total){queued=null;cleared(true);return;}
 if(free)record();else persist();
 if(count(mask)>=l.quota&&m.startCount<l.quota){
  spark(l.exit,'門が開いた',true);chord([523.25,659.25,784],.05,.29);
 }
 update();
 if(queued!==null){const d=queued;queued=null;request(d);}
}
function render(t){
 if(scene!=='play'){animId=0;return;}
 let [x,y]=A.center(l,p),effort=0;
 if(motion){
  const m=motion,n=m.to.steps.length;
  const dt=Math.max(0,t-m.last);m.last=t;
  m.elapsed+=reduced.matches?dt:Math.min(.035,dt);
  const ratio=Math.min(1,m.elapsed/m.duration);
  // Quick bite at release, easing the last part of the run into a plant or bank.
  const eased=1-Math.pow(1-ratio,1.44);
  effort=Math.max(0,1-ratio)*.8;
  let amount=Math.min(n,Math.max(0,eased*n));
  let observedBud=false;
  while(m.visited<Math.floor(amount)){
   const cell=m.to.steps[m.visited];
   if(cell.bit&&observedBud&&!reduced.matches){amount=Math.min(amount,m.visited+.92);break;}
   m.visited++;
   if(cell.turn!==undefined){const d=directions[cell.turn];if(d[0])facing=d[0];spark(cell.p,'',false,'#aeeaff');}
   if(cell.bit){observedBud=true;mask|=cell.bit;payoff(cell.p,++m.gained);update();}
  }
  const i=Math.min(n-1,Math.floor(amount)),frac=Math.min(1,amount-i);
  const a=A.center(l,i?m.to.steps[i-1].p:m.from),b=A.center(l,m.to.steps[i].p);
  x=a[0]+(b[0]-a[0])*frac;y=a[1]+(b[1]-a[1])*frac;
  if(!reduced.matches&&t-acc>.024){trail.push({x,y,t});acc=t;}
  if(ratio>=1&&m.visited>=n){endMotion(m);effort=0;[x,y]=A.center(l,p);}
 }
 fx=fx.filter(k=>t-k.t<.96);trail=trail.filter(k=>t-k.t<.26);
 const dir=hintDir??hoverDir??lesson()?.dir;
 const active=drag?.dir??dir;
 shownRoute=active!==null&&active!==undefined&&!busy&&!complete?slide(l,p,mask,active,free?Infinity:l.quota):null;
 A.draw(ctx,l,cache,{x,y,facing,pos:p,mask,complete,effort,landing:Math.max(0,1-(t-landingAt)/.18),landingStop,open:count(mask)>=l.quota,trail,fx,path:shownRoute,probables:!motion&&!complete?probables:null,reduce:reduced.matches},t);
 animId=requestAnimationFrame(ms=>render(ms/1000));
}
function redraw(){if(!animId)animId=requestAnimationFrame(ms=>render(ms/1000));}
function undo(){
 if(scene!=='play'||panel.open||busy||!previous.length||complete)return;
 const s=previous.pop();p=s.p;mask=s.mask;facing=s.facing;moves--;played.pop();persist();fx=[];trail=[];hintDir=null;$('hintText').hidden=true;status('');update();
}
function hint(){
 if(busy||complete)return;
 const route=plan(l,p,mask,free?l.total:l.quota);
 $('hintText').textContent=route?.length?'道しるべ：次は「'+labels[route[0]]+'」へ。':'今の場所からは難しそう。一手戻して別の道を試せます。';
 $('hintText').hidden=false;hintDir=route?.[0]??null;update();
}
function ending(){
 setting('ending');
 const score=Object.values(save.records).reduce((a,b)=>a+b.lamps,0);
 const whole=LEVEL.reduce((n,l)=>n+l.total,0);
 A.landscape($('endArt'),3,{finish:true,lit:Math.round(17*score/whole)});
 
 $('endingText').textContent='トトが運んだ '+score+' の灯り。雪の向こうに、あたらしい朝が来ました。';
 const remains=LEVEL.reduce((a,b,i)=>a+b.total-(save.records[i]?.lamps??0),0);
 $('moreLamps').textContent=remains?'あと '+remains+' 灯。絵はがきから、気になる庭へ戻れます。':'すべての雪灯が灯りました。';
 
 $('viewTrail').focus({preventScroll:true});
}
$('help').onclick=showHelp;$('trail').onclick=cards;$('trailHome').onclick=cards;$('viewTrail').onclick=cards;
$('undo').onclick=undo;$('retry').onclick=retryDialog;$('hint').onclick=hint;
$('start').onclick=()=>{keyAudio();start(0);};$('resume').onclick=()=>{keyAudio();save.finished&&save.last===LEVEL.length-1&&!save.current?ending():start(save.current?.stage??save.last,true);};
$('again').onclick=home;$('homeLink').onclick=e=>{e.preventDefault();home();};
$('closePanel').onclick=()=>panel.close();
$('sound').onclick=()=>{save.audio=!save.audio;syncAudio();store();keyAudio();chord([440,659.25],.065,.32);};
for(const btn of $moves){
 const d=Number(btn.dataset.dir);
 btn.setAttribute('aria-keyshortcuts',['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][d]);
 btn.onclick=()=>request(d);
 btn.onpointerenter=e=>{if(e.pointerType==='mouse')hoverDir=d;};
 btn.onpointerleave=()=>{hoverDir=null;};
}
cv.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);};
cv.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 drag.dir=Math.max(Math.abs(dx),Math.abs(dy))>12?(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0)):null;
};
cv.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
 if(Math.max(Math.abs(dx),Math.abs(dy))>=17){request(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));return;}
 if(Math.max(Math.abs(dx),Math.abs(dy))>9)return;
 const b=cv.getBoundingClientRect();
 const tx=Math.floor((e.clientX-b.left)/b.width*l.w),ty=Math.floor((e.clientY-b.top)/b.height*l.h);
 const px=p%l.w,py=Math.floor(p/l.w);
 if(tx===px&&ty!==py)request(ty>py?2:0);
 else if(ty===py&&tx!==px)request(tx>px?1:3);

};
cv.onpointercancel=()=>{drag=null;};
// A short touch on an in-game button counts even just after a canvas swipe.
const fast='button.arrow, #undo, #retry, #hint, #next, #stay';
document.addEventListener('pointerdown',e=>{
 const btn=e.target instanceof Element?e.target.closest(fast):null;
 if(btn&&e.pointerType==='touch'&&e.isPrimary&&!btn.disabled)moveHold={btn,id:e.pointerId,x:e.clientX,y:e.clientY};
},true);
document.addEventListener('pointercancel',e=>{if(moveHold?.id===e.pointerId)moveHold=null;},true);
document.addEventListener('pointerup',e=>{
 const g=moveHold;if(g?.id!==e.pointerId)return;
 moveHold=null;
 if(g.btn.disabled||g.btn.hidden||!g.btn.isConnected||Math.hypot(e.clientX-g.x,e.clientY-g.y)>14)return;
 touchClickTimes.set(g.btn,{at:performance.now(),x:e.clientX,y:e.clientY});
 g.btn.click();
},true);
document.addEventListener('click',e=>{
 if(!e.isTrusted||e.detail===0)return;
 const btn=e.target instanceof Element?e.target.closest(fast):null;
 const mark=btn&&touchClickTimes.get(btn);
 if(mark&&performance.now()-mark.at<520&&Math.hypot(e.clientX-mark.x,e.clientY-mark.y)<19){
  e.preventDefault();e.stopImmediatePropagation();
 }
},true);
window.addEventListener('keydown',e=>{
 if(scene!=='play'||panel.open||e.altKey||e.ctrlKey||e.metaKey)return;
 const dir=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
 if(dir>=0){e.preventDefault();if(!e.repeat)request(dir);}
 if(e.key==='z'&&!e.repeat){e.preventDefault();undo();}
});
syncAudio();A.landscape($('poster'),0);homeButtons();
})();
