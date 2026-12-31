import assert from 'node:assert/strict';
import {GameRoom} from '../src/index.ts';
import {official,field,stadium,grand,rally,sprint,encore,STEP} from '../derby/src/shared.js';
import {createRace,sampleFrame} from '../derby/src/race.js';
let now=1800000000000;Date.now=()=>now;
const rows=new Map(),storage={async get(k){return structuredClone(rows.get(k))},async put(k,v){rows.set(k,structuredClone(v))},async setAlarm(t){this.at=t},async getAlarm(){return this.at}};
let game=new GameRoom({storage},{});
const call=(id,path,data={})=>game.fetch(new Request('https://do/'+path,{method:'POST',body:JSON.stringify({...data,identity:{userId:id,username:id,admin:id==='owner'}})}));
const tab=crypto.randomUUID(),req=(id,action='watch',data={})=>call(id,'derby',{tab,action,broadcast:5,pool:24,...data});
const watch=async id=>(await req(id)).json();
await call('a','create',{code:'ABCDEF',settings:{duration:1800}});
assert.equal((await req('a')).status,403);rows.clear();
for(const id of ['a','b','c','owner'])assert.ok((await call(id,'public',{policy:1})).ok);
assert.equal((await req('a','studio',{admin:true})).status,403);
assert.ok((await req('owner','studio')).ok);
const room=()=>rows.get('room'),cash=id=>room().players[id].cash;
assert.ok(!room().derby);
const setup={course:'public',weather:'sun',picks:[0,1,2,3,4,5,6,7],token:crypto.randomUUID()};
const before=cash('a');
const pending=await (await req('c','reserve',setup)).json();
assert.equal(pending.start,0);
assert.equal((await req('b','host',{...setup,id:pending.id})).status,403);
assert.equal((await req('c','reserve',{...setup,token:crypto.randomUUID()})).status,409);
const join=async()=> (await req('b','joinTrial',{id:pending.id})).json();
assert.deepEqual((await join()).audience,['b']);
const edit={...setup,id:pending.id,version:1,picks:[1,2,3],weather:'rain'};
assert.ok((await req('c','editTrial',edit)).ok);
assert.deepEqual((await join()).picks,[1,2,3]);
const started=await (await req('c','host',{...edit,version:2})).json();
assert.ok(started.start>now);
assert.deepEqual((await join()).legs,started.legs);
assert.equal((await req('b','lobby').then(r=>r.json())).trials[0].id,pending.id);
assert.ok(!room().derby);
const [host,rival]=await Promise.all([req('a','host',setup),req('a','host',{...setup,token:crypto.randomUUID()})]);
assert.equal(rival.status,409);
const trial=await host.json();
assert.equal((await (await req('a','host',setup)).json()).id,trial.id);
assert.equal((await req('b','host',{...setup,picks:[1,1,2]})).status,400);
game=new GameRoom({storage},{});
const guest=await (await req('b','trial',{id:trial.id,course:'marathon'})).json();
assert.deepEqual({...guest,mine:true},trial);
assert.equal(guest.mine,false);
assert.equal(cash('a'),before);
assert.ok(!room().derby);
let r=await watch('a');assert.ok(!('seed'in r));
assert.equal(r.start-now,20000);assert.equal(r.pace,3.6);assert.equal(r.track,5);
assert.equal(r.pool,24);
assert.equal((await req('a','ticket',{round:r.id,kind:'win',a:1,b:null,stake:1000,pool:12})).status,409);
const initial=cash('a'),bet=(id,a,b=null,kind='win',stake=1000)=>req(id,'ticket',{round:r.id,a,b,kind,stake});
for(const stake of [0,100.1,initial+1,null])assert.ok(!(await bet('a',0,null,'win',stake)).ok);
await bet('a',2);assert.equal(cash('a'),initial-1000);
await req('a','exit');assert.equal(cash('a'),initial);assert.equal(room().derby,undefined);
r=await watch('a');assert.equal((await watch('b')).id,r.id);await watch('c');
await watch('owner');
const secondTab=crypto.randomUUID();
const people=(await (await req('a','watch',{tab:secondTab})).json()).viewers;
assert.deepEqual(people.map(v=>v.name).sort(),['a','b','c']);
await req('a','exit',{tab:secondTab});await req('owner','exit');
assert.equal((await watch('a')).viewers.length,3);
assert.equal(rally.laps,2)
assert.equal(rally.length/rally.laps,doubleLoop.lap)
const result=official(r.draw,room().derby.seed,room().derby.legs,24,r.track),[a,b]=result.order;
assert.equal(result.order.length,8);
const sim=createRace(field(r.draw,r.pool),encore,room().derby.seed,'sun',true,room().derby.legs);
while(!sim.done)sim.step(STEP);
assert.deepEqual(sim.finishes.map(x=>x.i),result.order);
assert.ok((await Promise.all([bet('a',a),bet('a',a)])).every(x=>x.ok));
assert.equal(cash('a'),initial-1000);
assert.equal((await bet('a',b)).status,409);
assert.ok((await bet('b',b,a,'pair')).ok);
assert.ok((await bet('c',b,a,'exact')).ok);
await call('d','public',{policy:1});await watch('d');
const triple={kind:'triple',round:r.id,stake:1000,a,b,c:result.order[2]};
assert.equal((await req('d','ticket',{...triple,c:a})).ok,false);
await req('d','ticket',triple);await req('d','ticket',triple);
game=new GameRoom({storage},{});assert.equal((await watch('a')).ticket.a,a);
while(now+9000<r.start){now+=9000;await watch("a")}now=r.start;assert.equal((await watch('a')).legs.length,1);assert.equal((await watch('a')).seed,room().derby.seed);
assert.ok(!(await bet('a',b)).ok);
assert.equal(room().derby.finish-r.start,Math.ceil(result.duration/3.6));
await req('a','exit');now+=Math.ceil(result.duration/3.6)+100;
await game.alarm();
assert.equal(cash('a'),initial+7000);assert.equal(cash('b'),initial+26000);assert.equal(cash('c'),initial-1000);
assert.equal(cash('owner'),initial);assert.equal(cash('d'),initial+319000);
now+=60000;await game.alarm();assert.equal(room().derby.id,r.id);assert.equal(cash('a'),initial+7000);
assert.equal((await watch('a')).log.length,2);
const lineup=n=>field(n,24).map(x=>x.id).sort();
assert.equal(new Set(lineup(r.draw)).size,8);
assert.notDeepEqual(lineup(r.draw),lineup(room().derby.draw));
assert.notEqual(room().derby.id,r.id);
console.log('PASS derby: shared finish, private practice, refund, restart, duplicate, idle, 4 payout types',result);

// Automatic races require a visible spectator, not a ticket.
for(let i=0;i<2;i++){
 const spectator=await watch('a');
 assert.equal(room().derby.bets.length,0);
 while(now<spectator.start){now=Math.min(now+9000,spectator.start);await watch('a')}
 const running=await watch('a');assert.equal(typeof running.seed,'number');assert.ok(!('finish' in running)&&!('result' in running));
 while(now<room().derby.finish){now=Math.min(now+9000,room().derby.finish);await watch('a')}
 assert.equal((await watch('a')).result.length,8);
 now+=9000;await watch('a');now+=9000;
 assert.notEqual((await watch('a')).id,spectator.id);
}
r=await watch('a');const wallet=cash('a');await bet('a',0);
room().derby.start=now+55000;now+=56000;await game.alarm();assert.equal(cash('a'),wallet);assert.equal(room().derby,undefined);
r=await watch('a');delete room().derby.pool;delete room().derby.pace;delete room().derby.legs;delete room().derby.odds;assert.equal((await watch('a')).odds.win,7);while(now+9000<r.start){now+=9000;await watch("a")}now=r.start;
const legacy=await watch('a');assert.equal(legacy.pace,1);assert.equal(room().derby.finish-r.start,official(r.draw,legacy.seed,null,12).duration);
const times=Array.from({length:120},(_,i)=>official(i+1,9821+i,Array.from({length:34},(_,j)=>i*104729+j)).duration/3600);
console.log('120 races seconds',Math.min(...times),times.reduce((a,b)=>a+b)/120,Math.max(...times));

// A morph changes the official leading point, including the replay timestamp.
const demo=createRace(field(812),stadium,91,'sun',true,Array.from({length:34},(_,i)=>i*98765));
while(!demo.done)demo.step(STEP);
assert.ok(demo.racers.some(x=>x.reach>1));
for(const {i,t} of demo.finishes){
 const front=sampleFrame(demo.frames,t).rs[i];
 assert.ok(Math.abs(front.x-stadium.length)<1e-6);
 assert.equal(front.reach,demo.racers[i].reach);
 assert.ok(sampleFrame(demo.frames,t-.001).rs[i].x<stadium.length);
}
const picked=new Set(),groups=new Set(),rookies=['crab','glider','vacuum','puff'];
const actions=new Map(),counts={};
for(let i=0;i<256;i++){
 const runners=field(i,24),ids=runners.map(c=>c.id);
 assert.equal(new Set(ids).size,8);assert.equal(ids.length,8);
 assert.ok(field(i,12).every(c=>!rookies.includes(c.id)));
 groups.add([...ids].sort().join());
 for(const id of ids){picked.add(id);counts[id]=(counts[id]||0)+1}
 const keys=Array.from({length:34},(_,j)=>(i*6151+j*331)>>>0);
 const race=createRace(runners,stadium,873+i,'sun',false,keys);
 while(!race.done)race.step(STEP);
 assert.deepEqual(race.finishes.map(f=>f.i),official(i,873+i,keys,24).order);
 for(const e of race.events)if(e.type!=='lead'){
  assert.ok(e.name&&!e.name.includes('undefined'));
  const id=ids[e.i];if(!actions.has(id))actions.set(id,new Set());
  actions.get(id).add(e.name)
 }
}
assert.equal(picked.size,24);assert.ok(groups.size>230);
for(const id of picked)assert.ok(actions.get(id).size>=4,id);
console.log('Seeded combinations',groups.size,counts)

// Versioned races preserve previously accepted tickets. Compare server and
// browser sampling with the actual data available for a new race.
import {oval} from '../derby/src/oval.js'
let min=Infinity,max=0,crossError=0
const durations=[],laneSpread=[],leaders=[]
for(let j=0;j<120;j++){
 const keys=Array.from({length:48},(_,k)=>j*104729+k*331)
 const race=createRace(field(j),grand,873+j,'sun',true,keys)
 while(!race.done)race.step(STEP)
 const outcome=official(j,873+j,keys,16,2)
 assert.deepEqual(race.finishes.map(x=>x.i),outcome.order)
 durations.push(outcome.duration/3600)
 const lead=race.finishes[0].t
 laneSpread.push(1400-Math.min(...sampleFrame(race.frames,lead).rs.map(x=>x.x)))
 leaders.push(race.events.filter(e=>e.type==='lead').length-1)
 for(const {i,t} of race.finishes){
  const at=sampleFrame(race.frames,t).rs[i].x
  crossError=Math.max(crossError,Math.abs(at-1400))
  assert.ok(Math.abs(oval(at)[0])<1e-6)
  assert.ok(sampleFrame(race.frames,t-.001).rs[i].x<1400)
  assert.ok(sampleFrame(race.frames,t+.3).rs[i].x>1400)
 }
}
for(let i=0;i<14000;i++){
 const s=i/10,[x,z]=oval(s),[X,Z]=oval(s+.1),ratio=Math.hypot(X-x,Z-z)*10
 min=Math.min(min,ratio);max=Math.max(max,ratio)
}
assert.ok(min>.99999&&max<1.00001&&crossError<1e-6)
const stats=a=>[Math.min(...a),a.reduce((x,y)=>x+y)/a.length,Math.max(...a)]
console.log('Metric 120 races: min/mean/max',{seconds:stats(durations),gapAtFirst:stats(laneSpread),leadChanges:stats(leaders),min,max,crossError})
import {station,doubleLoop} from '../derby/src/oval.js'
let laneError=0
for(let lane=-9.45;lane<9.46;lane+=2.7){
 const point=s=>{
  const d=station(s,lane),[x,z]=oval(d),[ax,az]=oval(d-.0001),[bx,bz]=oval(d+.0001)
  return [x-lane*(bz-az)/.0002,z+lane*(bx-ax)/.0002]
 }
 const step=Math.hypot(...point(.1).map((x,i)=>x-point(0)[i]))
 for(let k=0;k<4667;k++){
  const [x,z]=point(k*.1),[X,Z]=point(k*.1+.1)
  laneError=Math.max(laneError,Math.abs(Math.hypot(X-x,Z-z)/step-1))
 }
 assert.ok(Math.abs(point(1400)[0])<1e-6)
}
assert.ok(laneError<.0001);console.log('Lane arc relative error',laneError)

for(const lane of [-9.45,0,9.45]){
 for(const t of [0,700,1400])assert.ok(Math.abs(doubleLoop.oval(doubleLoop.station(t,lane))[0])<1e-6)
}
for(const {i,t} of sim.finishes){
 assert.ok(Math.abs(sampleFrame(sim.frames,t).rs[i].x-1400)<1e-6)
}
