import assert from 'node:assert/strict';
import {GameRoom} from '../src/index.ts';
import {official,field,stadium,STEP} from '../derby/src/shared.js';
import {createRace} from '../derby/src/race.js';
let now=1800000000000;Date.now=()=>now;
const rows=new Map(),storage={async get(k){return structuredClone(rows.get(k))},async put(k,v){rows.set(k,structuredClone(v))},async setAlarm(t){this.at=t},async getAlarm(){return this.at}};
let game=new GameRoom({storage},{});
const call=(id,path,data={})=>game.fetch(new Request('https://do/'+path,{method:'POST',body:JSON.stringify({...data,identity:{userId:id,username:id,admin:id==='owner'}})}));
const tab=crypto.randomUUID(),req=(id,action='watch',data={})=>call(id,'derby',{tab,action,...data});
const watch=async id=>(await req(id)).json();
await call('a','create',{code:'ABCDEF',settings:{duration:1800}});
assert.equal((await req('a')).status,403);rows.clear();
for(const id of ['a','b','c','owner'])assert.ok((await call(id,'public',{policy:1})).ok);
assert.equal((await req('a','studio',{admin:true})).status,403);
assert.ok((await req('owner','studio')).ok);
const room=()=>rows.get('room'),cash=id=>room().players[id].cash;
assert.ok(!room().derby);
let r=await watch('a');assert.ok(!('seed'in r));
assert.equal(r.start-now,55000);assert.equal(r.pace,3);
const initial=cash('a'),bet=(id,a,b=null,kind='win',stake=1000)=>req(id,'ticket',{round:r.id,a,b,kind,stake});
for(const stake of [0,100.1,initial+1,null])assert.ok(!(await bet('a',0,null,'win',stake)).ok);
await bet('a',2);assert.equal(cash('a'),initial-1000);
await req('a','exit');assert.equal(cash('a'),initial);assert.equal(room().derby,undefined);
r=await watch('a');assert.equal((await watch('b')).id,r.id);await watch('c');
const result=official(r.draw,room().derby.seed),[a,b]=result.order;
assert.equal(result.order.length,8);
const sim=createRace(field(r.draw),stadium,room().derby.seed);
while(!sim.done)sim.step(STEP);
assert.deepEqual(sim.finishes.map(x=>x.i),result.order);
assert.ok((await Promise.all([bet('a',a),bet('a',a)])).every(x=>x.ok));
assert.equal(cash('a'),initial-1000);
assert.equal((await bet('a',b)).status,409);
assert.ok((await bet('b',b,a,'pair')).ok);
assert.ok((await bet('c',b,a,'exact')).ok);
game=new GameRoom({storage},{});assert.equal((await watch('a')).ticket.a,a);
while(now+9000<r.start){now+=9000;await watch("a")}now=r.start;assert.equal((await watch('a')).seed,room().derby.seed);
assert.ok(!(await bet('a',b)).ok);
assert.equal(room().derby.finish-r.start,Math.ceil(result.duration/3));
await req('a','exit');now+=Math.ceil(result.duration/3)+100;
await game.alarm();
assert.equal(cash('a'),initial+6000);assert.equal(cash('b'),initial+24000);assert.equal(cash('c'),initial-1000);
assert.equal(cash('owner'),initial);
now+=60000;await game.alarm();assert.equal(room().derby.id,r.id);assert.equal(cash('a'),initial+6000);
assert.equal((await watch('a')).log.length,2);
assert.notEqual(room().derby.id,r.id);
console.log('PASS derby: shared finish, private practice, refund, restart, duplicate, idle, 3 payouts',result);

// Automatic races require a visible spectator, not a ticket.
for(let i=0;i<2;i++){
 const spectator=await watch('a');
 assert.equal(room().derby.bets.length,0);
 while(now<spectator.start){now=Math.min(now+9000,spectator.start);await watch('a')}
 const running=await watch('a');assert.equal(typeof running.seed,'number');
 while(now<running.finish){now=Math.min(now+9000,running.finish);await watch('a')}
 assert.equal((await watch('a')).result.length,8);
 now+=9000;await watch('a');now+=9000;
 assert.notEqual((await watch('a')).id,spectator.id);
}
r=await watch('a');const wallet=cash('a');await bet('a',0);
now+=56000;await game.alarm();assert.equal(cash('a'),wallet);assert.equal(room().derby,undefined);
r=await watch('a');delete room().derby.pace;while(now+9000<r.start){now+=9000;await watch("a")}now=r.start;
const legacy=await watch('a');assert.equal(legacy.pace,1);assert.equal(legacy.finish-r.start,official(r.draw,legacy.seed).duration);
const times=Array.from({length:120},(_,i)=>official(i+1,9821+i).duration/3000);
console.log('120 races seconds',Math.min(...times),times.reduce((a,b)=>a+b)/120,Math.max(...times));
