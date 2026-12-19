(() => {
'use strict';
const K = [
 {name:'晴粒',icon:'✦',cls:'sun'},
 {name:'雨粒',icon:'◆',cls:'rain'},
 {name:'霧粒',icon:'●',cls:'fog'}
];
const P = {
 a:{name:'にわか雨',hint:'晴1 → 雨2（すべて）',icon:'╱',color:'rain',go:([s,r,m])=>[0,r+2*s,m]},
 b:{name:'霧吹き',hint:'雨1 → 霧1（すべて）',icon:'≋',color:'fog',go:([s,r,m])=>[s,0,m+r]},
 c:{name:'朝日炉',hint:'霧1 → 晴1（すべて）',icon:'✹',color:'sun',go:([s,r,m])=>[s+m,r,0]},
 d:{name:'雨の種',hint:'霧があれば雨を1粒足す',icon:'⊕',color:'rain',go:([s,r,m])=>[s,r+(m>0?1:0),m]},
 e:{name:'晴の圧縮機',hint:'雨2 → 晴1（ペアごと）',icon:'»',color:'sun',go:([s,r,m])=>[s+Math.floor(r/2),r%2,m]},
 f:{name:'割り雲',hint:'霧1粒だけ → 晴1と雨1',icon:'⋈',color:'fog',go:([s,r,m])=>[s+(m>0?1:0),r+(m>0?1:0),Math.max(0,m-1)]}
};
const L = [
 {name:'霧の停留所',brief:'工房を順につないで、注文と同じ粒を届けよう。',from:[1,0,0],to:[0,0,2],bag:'ba',n:2},
 {name:'夕焼けの港',brief:'注文にない粒も残さず、ぴったり届けよう。',from:[1,1,0],to:[0,2,1],bag:'cab',n:2},
 {name:'しずくの街',brief:'工房は全部使わなくても大丈夫。3つを選ぼう。',from:[0,1,1],to:[0,4,0],bag:'bacd',n:3},
 {name:'雲間の図書館',brief:'同じ種類でも、変える量の違う工房がある。',from:[1,2,1],to:[1,1,4],bag:'ebfca',n:3},
 {name:'夜空の中央局',brief:'最後の便。どの4つを、どんな順番で通る？',from:[1,1,1],to:[0,0,6],bag:'dcbfea',n:4}
];
const $=id=>document.getElementById(id);
const el=(tag,cls='',txt='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n;};
const same=(a,b)=>a.every((v,i)=>v===b[i]);
let step=0, path=[], phase='edit', muted=true, ac;
function sound(good=false){
 if(muted)return;
 try {
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  ac??=new AC(); if(ac.state==='suspended')void ac.resume().catch(()=>{});
  (good?[392,523.25,659.25]:[294]).forEach((freq,i)=>{
   const o=ac.createOscillator(),gain=ac.createGain(), t=ac.currentTime+i*.08;
   o.type='sine';o.frequency.value=freq;
   gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.055,t+.02);gain.gain.exponentialRampToValueAtTime(.0001,t+.19);
   o.connect(gain);gain.connect(ac.destination);o.start(t);o.stop(t+.2);
  });
 }catch{}
}
function loadout(parent,v){
 parent.replaceChildren(...K.map((k,i)=>{
  const chip=el('span','token '+k.cls+(v[i]?'':' zero'));
  const symbol=el('span','sig',k.icon);
  symbol.setAttribute('aria-hidden','true');
  chip.append(symbol,el('span','token-name',k.name),el('b','quantity',String(v[i])));
  return chip;
 }));
}
function trace(level,path){
 let v=level.from;
 return path.map(key=>{const next=P[key].go(v);const entry={key,noop:same(v,next),values:next};v=next;return entry;});
}
function show(which){
 for(const id of ['cover','work','end'])$(id).hidden=id!==which;
 window.scrollTo(0,0);
}
function startAt(i){
 step=i;path=[];phase='edit';show('work');render();$('mission').focus({preventScroll:true});
}
function render(){
 const l=L[step], states=trace(l,path);
 const final=states.at(-1)?.values??l.from;
 $('progress').textContent='CLOUD ROUTE / '+String(step+1).padStart(2,'0')+' · 05';
 $('pips').replaceChildren(...L.map((_,i)=>el('i',i<step?'done':i===step?'active':'')));
 $('mission').textContent=l.name;$('brief').textContent=l.brief;
 loadout($('cargo'),l.from);loadout($('goal'),l.to);
 $('route').style.setProperty('--cols',l.n);
 $('route').replaceChildren(...Array.from({length:l.n},(_,i)=>{
  const item=states[i], stamp=item&&P[item.key];
  const slot=el(item?'button':'div','slot '+(stamp?stamp.color:'empty')+(item?.noop?' noop':''));
  slot.append(el('small','slot-num',String(i+1).padStart(2,'0')));
  if(!stamp){slot.append(el('span','','空き'));return slot;}
  slot.type='button';slot.dataset.route=String(i);
  const amounts=K.map((k,j)=>k.name+item.values[j]).join('、');
  slot.setAttribute('aria-label',(i+1)+'番：'+stamp.name+'を外す。通過後：'+amounts);
  slot.disabled=phase!=='edit';
  slot.append(el('b','',stamp.name),el('span','slot-mark','×'));
  const mini=el('span','slot-trace');mini.setAttribute('aria-hidden','true');
  if(item.noop)mini.append(el('span','unchanged','変化なし'));
  else K.forEach((k,j)=>mini.append(el('span',k.cls,k.icon+item.values[j])));
  slot.append(mini);
  slot.onclick=()=>{path.splice(i,1);render();$('stamps').querySelector('[data-key="'+item.key+'"]').focus({preventScroll:true});};
  return slot;
 }));
 $('stamps').replaceChildren(...[...l.bag].map(key=>{
  const p=P[key],v=el('button','stamp '+p.color);
  v.type='button';v.dataset.key=key;
  const selected=path.indexOf(key);
  v.setAttribute('aria-label',p.name+'：'+p.hint+(selected<0?'':'・'+(selected+1)+'番に配置済み'));
  v.setAttribute('aria-pressed',String(selected>=0));
  v.disabled=phase!=='edit'||(selected<0&&path.length>=l.n);
  v.append(el('span','tool-icon',p.icon));
  const tx=el('span','tool-text');tx.append(el('b','',p.name),el('small','',p.hint));v.append(tx);
  if(selected>=0)v.append(el('i','badge',String(selected+1)));
  v.onclick=()=>{if(selected>=0)path.splice(selected,1);else path.push(key);sound();render();$('stamps').querySelector('[data-key="'+key+'"]').focus({preventScroll:true});};
  return v;
 }));
 const preview=$('preview');
 preview.replaceChildren(el('p','preview-label',path.length?'到着予報':'いまの積み荷'));
 preview.classList.toggle('ready',path.length===l.n&&same(final,l.to)&&states.every(x=>!x.noop));
 const tokens=el('div','tokens');loadout(tokens,final);preview.append(tokens);
 $('clear').disabled=phase!=='edit'||!path.length;
 $('send').disabled=phase!=='edit'||path.length!==l.n;
 $('send').hidden=phase==='sent';
 if(phase==='edit'){$('result').hidden=true;$('result').replaceChildren();}
}
$('clear').onclick=()=>{path=[];render();$('stamps').querySelector('button').focus({preventScroll:true});};
$('send').onclick=()=>{
 const l=L[step];
 if(phase!=='edit'||path.length!==l.n)return;
 const result=trace(l,path), idle=result.findIndex(x=>x.noop);
 const ok=idle<0&&same(result.at(-1).values,l.to);
 if(ok)phase='sent';
 render();sound(ok);
 const panel=$('result');panel.hidden=false;panel.className='result '+(ok?'success':'retry');
 const heading=el('strong','',ok?'✦ 配達完了！':idle>=0?'工房がひとつ動いていません':'まだ注文と合いません');
 const message=el('p','',ok?'街の受け取り印が押されました。':
  (idle>=0?(idle+1)+'番の工房で粒が変わっていません。順番を変えてみよう。':'積み荷を比べて、工房の順番や組み合わせを見直そう。'));
 panel.replaceChildren(heading,message);
 const go=el('button','primary',ok?(step+1===L.length?'受取証を見る →':'次の便へ →'):'ルートを見直す ↑');
 go.type='button';panel.append(go);
 go.onclick=()=>{
  if(!ok){$('result').hidden=true;$('route').querySelector('button')?.focus();return;}
  if(step+1<L.length){startAt(step+1);return;}
  show('end');$('end').querySelector('h1').focus({preventScroll:true});
 };
 go.focus();
};
$('start').onclick=()=>startAt(0);
$('again').onclick=()=>startAt(0);
$('audio').onclick=()=>{
 muted=!muted;$('audio').textContent=muted?'音 OFF':'音 ON';
 $('audio').setAttribute('aria-pressed',String(!muted));sound();
};
})();
