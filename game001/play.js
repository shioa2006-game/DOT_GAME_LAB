'use strict';
(() => {
const G=window.Garden, $=id=>document.getElementById(id);
const levels=G.levels;
const intro=$('intro'), game=$('game'), end=$('end'), board=$('board'), progress=$('progress');
const pour=$('pour'), undo=$('undo'), reset=$('reset'), msg=$('message');
const panel=msg.closest('.panel'), sound=$('sound');
let ix=0, state=G.initial(levels[0]), hist=[], selected=null, last=null, pulse=0, unlocked=0, won=new Set();
let ac=null, muted=true;
const svg=(markup)=>'<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">'+markup+'</svg>';
const drop='<path d="M32 13c-5 8-13 15-13 24a13 13 0 0 0 26 0c0-9-8-16-13-24Z" fill="#46877f" stroke="#b6ffee" stroke-width="1.7"/><path d="M25 36q-2 6 4 9" fill="none" stroke="#c6fff0" stroke-width="2" stroke-linecap="round"/>';
const socket=(used,chosen)=>svg(used?'<circle cx="32" cy="32" r="13" fill="#549b96" opacity=".23"/><circle cx="32" cy="32" r="4" fill="#91c5bd"/>':'<circle cx="32" cy="32" r="21" fill="#1d3c48" stroke="#85d0c7" stroke-width="1.6"/><circle cx="32" cy="32" r="16" fill="none" stroke="#6bb4b0" stroke-width="1" stroke-dasharray="1 4"/>'+(chosen?drop:'<path d="M32 22q-7 9-7 13a7 7 0 0 0 14 0q0-4-7-13Z" fill="#a4f0dc" opacity=".8"/>'));
function blossom(cap,received,big=false){
 const full=received===cap, drowned=received>cap;
 const color=drowned?'#ff9696':full?'#ffe4ab':'#75b5b4';
 const inner=drowned?'#9f435c':full?'#c475a8':'#365e68';
 const outer=drowned?'#903843':full?'#db92b0':'#345563';
 const size=big?3:1;
 const petals=Array.from({length:6},(_,i)=>'<path class="petal" d="M32 31Q15 20 32 6Q49 20 32 31Z" transform="rotate('+i*60+' 32 31)" fill="'+outer+'" stroke="'+color+'" stroke-width="1.15"/>').join('');
 const pips=Array.from({length:cap},(_,i)=>'<circle cx="'+(cap===1?32:27+i*10)+'" cy="57" r="3.1" fill="'+(i<received?color:'#203e48')+'" stroke="'+color+'" stroke-width="1"/>').join('');
 const art='<circle cx="32" cy="31" r="25" fill="'+color+'" opacity="'+(full?.17:.06)+'"/>'+petals+'<circle cx="32" cy="31" r="8" fill="'+inner+'" stroke="'+color+'" stroke-width="1.5"/><path d="M32 25v12m-6-6h12" stroke="'+color+'" opacity=".87"/>'+(drowned?'<path d="M11 11l42 42m0-42L11 53" stroke="#ffd1ca" stroke-width="2"/>':'');
 return big?'<g transform="scale('+size+') translate(-32 -31)">'+art+'</g>':svg(art+pips);
}
function gate(open){return svg(open?'<path d="M12 18v28m40-28v28" stroke="#bae8cf" stroke-width="5" stroke-linecap="round"/><path d="M22 32h20" stroke="#9dffe2" stroke-width="2" stroke-dasharray="2 3"/>':'<path d="M11 16h42v32H11Z" fill="#514053" stroke="#d1b296" stroke-width="1.6"/><path d="M15 21l34 22m0-22L15 43" stroke="#ddaf91" stroke-width="2"/><circle cx="32" cy="32" r="6" fill="#ffe1a1"/>');}
const rock=svg('<path d="M8 42l7-24 22-9 14 9 6 23-14 13-24-2Z" fill="#435c67" stroke="#88a8aa" stroke-width="1.4"/><path d="M15 18l12 9 10-18m-10 18-8 25m8-25 30 14" fill="none" stroke="#a4bbb9" opacity=".45"/><path d="M20 47q11-14 24-14" fill="none" stroke="#80a997" stroke-width="2"/>');
const lichen=svg('<path d="M23 41q11-6 16-20m-11 14q-2-9-8-10m14 5q8 0 11-4" fill="none" stroke="#91c2ac" stroke-width="1.3" opacity=".27"/><circle cx="44" cy="39" r="2" fill="#aad3c4" opacity=".23"/>');
$('cover-flower').innerHTML=blossom(2,2,true);
$('cover-flower-left').innerHTML=blossom(1,1,true);
$('cover-flower-right').innerHTML=blossom(1,1,true);
function ping(kind){
 if(muted)return;
 try{
   const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
   ac ||= new A();if(ac.state==='suspended')ac.resume().catch(()=>{});
   const set=kind==='win'?[391,493.88,587.33,783.99]:kind==='bad'?[207.65,146.83]:[349.23,523.25];
   set.forEach((hz,i)=>{const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+i*.085;
     o.type='sine';o.frequency.value=hz;a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(.095/(1+i*.25),t+.018);a.gain.exponentialRampToValueAtTime(.0001,t+.44);
     o.connect(a).connect(ac.destination);o.start(t);o.stop(t+.45);
   });
 }catch{}
}
sound.addEventListener('click',()=>{muted=!muted;sound.setAttribute('aria-pressed',String(!muted));sound.querySelector('span').textContent=muted?'消音中':'効果音オン';ping('drop');});
function enter(i){
 clearTimeout(pulse);ix=i;state=G.initial(levels[ix]);hist=[];selected=null;last=null;
 intro.hidden=end.hidden=true;game.hidden=false;draw();
}
function select(i,keyboard){
 if(selected===i){selected=null;}else selected=i;
 draw(i);
 if(keyboard&&selected!==null)pour.focus({preventScroll:true});
}
function showFinish(){
 game.hidden=true;end.hidden=false;
 $('endingStat').textContent='全 '+levels.length+' 庭園・開花';
 $('again').focus({preventScroll:true});
}
function onPour(){
 const level=levels[ix], info=G.status(level,state);
 if(info.mode==='win'){
   if(ix===levels.length-1){showFinish();return;}
   enter(ix+1);return;
 }
 if(selected===null||info.mode!=='play')return;
 const result=G.move(level,state,selected);if(!result)return;
 clearTimeout(pulse);
 hist.push(state);last={from:selected,...G.trace(level,state,selected)};
 state=result;selected=null;
 const outcome=G.status(level,state).mode;
 if(outcome==='win'){won.add(ix);unlocked=Math.max(unlocked,Math.min(ix+1,levels.length-1));}
 ping(outcome==='win'?'win':outcome==='play'?'drop':'bad');
 draw();pulse=setTimeout(()=>{last=null;board.querySelector('.rays-live')?.remove();board.querySelectorAll('.bloom-pop').forEach(e=>e.classList.remove('bloom-pop'));board.querySelectorAll('.spark').forEach(e=>e.remove());},670);
}
function draw(focus){
 const l=levels[ix],w=l.map[0].length,h=l.map.length, info=G.status(l,state);
 const p=selected===null?null:G.trace(l,state,selected);
 const wset=new Set(p?.cells),bad=new Set(p?.overflow);
 $('chapter').textContent='庭園 '+String(ix+1).padStart(2,'0')+' / 0'+levels.length;
 $('levelName').textContent=l.name;
 $('leftStat').textContent=state.left+' / '+l.budget;
 $('bloomStat').textContent=info.bloom+' / '+info.total;
 progress.replaceChildren(...levels.map((t,n)=>{
  const b=document.createElement('button');b.textContent=String(n+1);b.setAttribute('aria-label','庭園 '+(n+1)+(won.has(n)?' クリア済み':''));
  if(n===ix)b.setAttribute('aria-current','step');
  b.disabled=n>unlocked||n===ix;b.onclick=()=>enter(n);return b;
 }));
 const cells=[...l.map.join('')].map((type,i)=>{
  const can=type==='o'&&!state.used.includes(i), el=document.createElement(can?'button':'div'), hit=state.hits[i]||0;
  el.className='tile';el.dataset.cell=i;
  if(can){
   el.type='button';el.classList.add('playable');el.disabled=info.mode!=='play';
   el.setAttribute('aria-label','水の輪 '+(Math.floor(i/w)+1)+'行 '+(i%w+1)+'列');
   el.setAttribute('aria-pressed',String(i===selected));el.onclick=e=>select(i,e.detail===0);
  }
  if(type==='o')el.innerHTML=socket(!can,i===selected);
  if(type==='G'){el.innerHTML=gate(state.open.includes(i));el.setAttribute('aria-label',state.open.includes(i)?'開いた水門':'閉じた水門');el.setAttribute('role','img');}
  if(type==='#'){el.innerHTML=rock;el.classList.add('terrain');el.setAttribute('aria-label','石壁');el.setAttribute('role','img');}
  if(type==='-'){el.innerHTML=(i%3===1)?lichen:'';el.setAttribute('aria-hidden','true');}
  if(type==='1'||type==='2'){
   el.innerHTML=blossom(+type,hit);el.setAttribute('role','img');el.setAttribute('aria-label','花 '+hit+' / '+type+(hit>+type?' あふれ':hit===+type?' 開花':''));
   if(hit===+type&&last?.flowers.includes(i))el.classList.add('bloom-pop');
  }
  if(wset.has(i))el.classList.add('wet');
  if(bad.has(i))el.classList.add('danger');
  if(p?.flowers.includes(i)&&!bad.has(i)){
   el.classList.add('receiving');
   const badge=document.createElement('span');badge.className='change';badge.setAttribute('aria-hidden','true');badge.textContent=(hit+1===+type)?'✦':'+1';el.append(badge);
  }
  if(p?.gates.includes(i)){
   el.classList.add('receiving');
   const badge=document.createElement('span');badge.className='change';badge.setAttribute('aria-hidden','true');badge.textContent='開';el.append(badge);
  }
  if(i===selected)el.classList.add('active');
  return el;
 });
 board.style.gridTemplateColumns='repeat('+w+', minmax(0,1fr))';board.replaceChildren(...cells);
 const ray=p?{...p,from:selected}:last;
 if(ray){
   const ns='http://www.w3.org/2000/svg', layer=document.createElementNS(ns,'svg');layer.classList.add('rays',p?'rays-preview':'rays-live');
   layer.setAttribute('viewBox','0 0 '+w*100+' '+h*100);layer.setAttribute('aria-hidden','true');
   const x=ray.from%w,y=Math.floor(ray.from/w);
   for(const [ex,ey] of ray.rays){const s=document.createElementNS(ns,'line');for(const [k,v] of Object.entries({x1:x*100+50,y1:y*100+50,x2:ex*100+50,y2:ey*100+50}))s.setAttribute(k,v);s.classList.add(p?'ray-preview':'ray-live');layer.append(s);}
   board.append(layer);
   if(!p)for(const i of ray.flowers){const e=document.createElement('span');e.className='spark';e.textContent='✧';e.setAttribute('aria-hidden','true');e.style.left=(i%w+.5)*100/w+'%';e.style.top=(Math.floor(i/w)+.5)*100/h+'%';board.append(e);}
 }
 panel.dataset.mode=info.mode;
 const label=$('noteTitle');
 if(info.mode==='win'){label.textContent='すべて開花';msg.textContent='庭が目を覚ました。';}
 else if(info.mode==='overflow'){label.textContent='水があふれた';msg.textContent='咲いた花に水が当たりました。一手戻して、別の水の道へ。';}
 else if(info.mode==='dry'){label.textContent='しずくが尽きた';msg.textContent='まだ咲いていない花があります。一手戻すか、この庭をやり直せます。';}
 else if(p){
   label.textContent='流れの予告';
   const bloom=p.flowers.filter(i=>(state.hits[i]||0)+1===+l.map.join('')[i]).length;
   msg.textContent=p.overflow.length?'注意：'+p.overflow.length+'輪があふれます。':p.flowers.length||p.gates.length?['花に届く '+p.flowers.length+' 輪（開花 '+bloom+'）',p.gates.length?'次から水門 '+p.gates.length+' 基が開く':''].filter(Boolean).join(' ・ '):'この輪からは花や閉じた水門に届きません。';
 }else{label.textContent='庭の手帖';msg.textContent=l.note;}
 pour.disabled=info.mode!=='win'&&(info.mode!=='play'||!p);
 pour.textContent=info.mode==='win'?(ix===levels.length-1?'夜明けを見る ↗':'次の庭へ ↗'):'しずくを落とす ↓';
 undo.disabled=hist.length===0;
 if(focus!==undefined)cells[focus]?.focus({preventScroll:true});
}
undo.onclick=()=>{if(!hist.length)return;clearTimeout(pulse);state=hist.pop();selected=null;last=null;draw();};
reset.onclick=()=>enter(ix);
pour.onclick=onPour;
$('start').onclick=()=>enter(0);
$('again').onclick=()=>{won.clear();unlocked=0;enter(0);};
})();
