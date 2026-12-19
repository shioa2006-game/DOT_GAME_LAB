'use strict';
const a=require('node:assert/strict');
const G=require('../garden.js');
let checked=0;
function count(l){
 const cells=l.map.join(''), options=[...cells].flatMap((t,i)=>t==='o'?[i]:[]);
 const seen=new Set();
 let wins=0;
 function scan(s){
  const key=JSON.stringify([s.used.slice().sort((a,b)=>a-b),s.open.slice().sort((a,b)=>a-b),s.hits]);
  if(seen.has(key))return;
  seen.add(key);
  const {mode}=G.status(l,s);
  if(mode==='win'){wins++;return;}
  if(mode==='play')for(const i of options){const n=G.move(l,s,i);if(n)scan(n);}
 }
 scan(G.initial(l));checked+=seen.size;return wins;
}
for(const l of G.levels){
 a.ok(l.map.every(r=>r.length===l.map[0].length&&/^[-o12G#]+$/.test(r)),l.name);
 a.ok(count(l)>0,l.name+' is solvable');
}
const toy={budget:3,map:['o-1','-G-','o1o']}, start=G.initial(toy);
a.deepEqual(start.used,[]);
const opening=G.move(toy,start,0);
a.equal(G.move(toy,opening,0),null);
a.deepEqual(start.used,[]);
a.notDeepEqual(G.move(toy,start,8).hits,opening.hits);
const gate={budget:2,map:['-1-','-G-','-o-','-o-']}, seed=G.initial(gate);
a.equal(G.trace(gate,seed,7).flowers.length,0);
const after=G.move(gate,seed,7);
a.equal(G.trace(gate,after,10).flowers.length,1);
a.equal(G.status(gate,G.move(gate,after,10)).mode,'win');
const flood={budget:3,map:['o1o','---','--1']};
a.equal(G.status(flood,G.move(flood,G.move(flood,G.initial(flood),0),2)).mode,'overflow');
console.log('OK: '+G.levels.length+' gardens, '+checked+' deduplicated states, rules invariants');
