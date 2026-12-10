import assert from 'node:assert';
import { ABRepeat } from '../js/abRepeat.js';
let key='1:1', seeks=[];
const p={seekToFraction:f=>seeks.push(f)};
const ab=new ABRepeat({getPlayer:()=>p,getKey:()=>key});
// B set at the very end of a 5 s ayah; stream player ticks every 0.12 s and advances at end-0.03
ab.feed(1,5); ab.setA(); ab.feed(4.95,5); ab.setB();
assert.ok(ab.ready); ab.count=3; ab.start(); seeks=[];
let fired=false;
for(let t=1;t<4.97;t+=0.12){ ab.guardUntil=0; ab.feed(t,5); if(seeks.length){fired=true;break;} }
assert.ok(fired,'loop must fire before the ayah auto-advances');
assert.equal(ab.remaining,2);
// mid-ayah B loops near B, not early
seeks=[]; ab.b=3; let at=null;
for(let t=1;t<5;t+=0.06){ ab.guardUntil=0; ab.feed(t,5); if(seeks.length){at=t;break;} }
assert.ok(at>=2.88 && at<3.06, 'mid B at '+at);
// new mark on another ayah drops the old pair
key='1:2'; ab.key='1:1'; ab.setB(2); assert.equal(ab.a,null);
console.log('abRepeat self-check ok');
