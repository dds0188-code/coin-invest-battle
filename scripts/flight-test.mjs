import assert from "node:assert/strict";
import {GameRoom} from "../src/index.ts";
const rows=new Map(),storage={async get(k){return structuredClone(rows.get(k))},async put(k,v){rows.set(k,structuredClone(v))},async setAlarm(){}};
let worker=new GameRoom({storage},{});
const call=(userId,action,data={})=>worker.fetch(new Request("https://do/"+action,{method:"POST",body:JSON.stringify({...data,identity:{userId,username:userId}})}));
await call("a","create",{code:"ABCDEF",settings:{duration:1800}});
assert.equal((await call("a","flight")).status,403);
rows.clear();
await call("a","public",{policy:1});
await call("b","public",{policy:1});
assert.equal(rows.get("room").launch,undefined);
let viewer=crypto.randomUUID();
const watch=async u=>(await (await call(u,"state",{viewer})).json()).room;
const exit=u=>call(u,"flight",{viewer,action:"exit"});
const start=await watch("a");
await call("a","flight",{viewer,action:"join",stake:100,id:start.launch.id});
await exit("a");await exit("a");
assert.equal(rows.get("room").players.a.cash,start.me.cash);
assert.equal(rows.get("room").players.a.flights[0].refund,true);
await call("b","state");
assert.equal(rows.get("room").launch,undefined);
assert.equal((await (await call("a","state",{viewer})).json()).audience,undefined); // late renewal
viewer=crypto.randomUUID();
const first={room:await watch("a")};
assert.notEqual(first.room.launch.id,start.launch.id);
assert.ok(first.room.launch&&!('end' in first.room.launch));
let {id}=first.room.launch;
assert.equal((await watch("b")).launch.id,id);
const list=async (u,v)=>(await (await call(u,"state",{viewer:v})).json()).audience?.names;
assert.equal(await list("a"),undefined);
const other=crypto.randomUUID();
assert.deepEqual(await list("a",other),["a","b"]);
const packets=[],ws={bufferedAmount:0,send:s=>packets.push(JSON.parse(s).audience.names)};
worker.leases.set(ws,{id:"a",viewer,until:Date.now()+18000});
await exit("b");assert.deepEqual(packets.at(-1),["a"]);
await call("a","flight",{viewer:other,action:"exit"});
assert.deepEqual(await list("a",viewer),["a"]);
await call("b","state",{viewer:other});
worker.viewers.set("b:"+other,Date.now()-1);
assert.deepEqual(await list("a",viewer),["a"]);
rows.get("room").operator="b";
assert.equal(await list("b",crypto.randomUUID()),undefined);
delete rows.get("room").operator;
worker.leases.delete(ws);
await exit("a");
viewer=crypto.randomUUID();
await watch("a");await watch("b");
const r=rows.get("room"),seed=r.players.a.cash;
id=r.launch.id;r.launch.start=Date.now()+5000;r.launch.end=r.launch.start+15000;
const act=(user,action="join",stake=100000)=>call(user,"flight",{viewer,id,action,stake,factor:99999});
r.orders=[{userId:"a",side:"buy",price:seed-100,remaining:1}];
for(const n of [100000,-1,null,1.2,"123",seed+1])assert.equal((await act("a","join",n)).ok,false);
r.orders=[];
assert.deepEqual((await Promise.all([act("a"),act("a"),act("b","join",seed)])).map(x=>x.status),[200,409,200]);
assert.equal((await call("b","bankrupt",{round:r.startedAt,attempt:0})).ok,false);
assert.equal((await act("a","claim")).ok,false);
rows.get("room").launch.start=Date.now()-5500;
await exit("a");await exit("b");
assert.equal(rows.get("room").launch.id,id);
worker=new GameRoom({storage},{});
assert.equal((await watch("a")).me.cash,seed-100000);
await watch("b");
assert.equal((await act("b")).ok,false);
assert.deepEqual((await Promise.all([act("a","claim"),act("a","claim")])).map(x=>x.status),[200,409]);
const a=rows.get("room").players.a,f=a.flights[0];
assert.ok(f.factor>=150&&f.factor<200);
assert.equal(a.cash,seed-f.stake+f.stake*f.factor/100);
rows.get("room").launch.end=Date.now()-1;
worker=new GameRoom({storage},{});
assert.equal((await act("b","claim")).ok,false);
assert.equal(rows.get("room").launch,undefined);
const b=rows.get("room").players.b;
assert.ok(b.out&&b.cash===0&&b.flights[0].paid===0);
assert.equal(rows.get("room").players.a.cash,a.cash);
console.log("flight OK",f.factor,a.cash,b.cash);

// Replay the shipped interpolator with delayed, reordered and repeated snapshots.
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
const html=readFileSync(new URL("../public/index.html",import.meta.url),"utf8");
const {flightSample,flightDisplay}=runInNewContext(html.slice(html.indexOf("function flightSample("),html.indexOf("function catSync("))+";({flightSample,flightDisplay})");
const mult=t=>Math.floor(100*Math.exp(t/8500));
assert.equal(mult(2450),133);assert.equal(mult(3050),143);
let samples=0;
for(const end of [1,2450,18000,59000])for(const delay of [0,600,2000,7200]){
 const final=mult(end),snap=at=>({at,start:0,id:"A",seq:1,confirmed:mult(at),recent:[]});
 let cursor=flightSample(null,snap(0),0),shown=100;
 const frames=[];
 for(let at=800;at<end;at+=800)frames.push([at+(at%2400?delay:0),snap(at)]);
 const terminal={id:"B",seq:2,previous:"A",start:end+12000,at:end,confirmed:100,recent:[final]};
 frames.push([end+delay,terminal],[end+delay+100,snap(end-1)]);
 frames.sort((a,b)=>a[0]-b[0]);
 for(let t=0;t<end+delay+1200;t+=16){
  while(frames.length&&frames[0][0]<=t)cursor=flightSample(cursor,frames.shift()[1],t);
  const v=flightDisplay(cursor,t).factor;
  assert.ok(v>=shown&&v<=final&&v<=(cursor.result||cursor.confirmed));
  samples++;shown=v;
 }
 assert.equal(shown,final);
 assert.equal(flightDisplay(flightSample(null,terminal,0),0).factor,final);
}
console.log("16 flight timelines, no overshoot or reversal:",samples);

// A terminal observation locks input immediately but must not jump the rendered path.
for(const [elapsed,result] of [[1600,133],[42000,18000],[53000,100000]]){
 const prior=flightSample(null,{seq:1,id:"A",start:0,at:elapsed,confirmed:mult(elapsed),recent:[]},0);
 const packet={seq:2,id:"B",previous:"A",at:70000,start:82000,confirmed:100,recent:[result]};
 const end=flightSample(prior,packet,100,elapsed);
 assert.equal(flightDisplay(end,100).ms,elapsed);
 assert.equal(flightDisplay(end,100).factor,result);
 assert.equal(flightDisplay(end,500).ms,elapsed);
 const repeated=flightSample(end,{...packet,at:70100},200);
 assert.equal(repeated.blendAt,end.blendAt);
 assert.equal(flightDisplay(repeated,1100).factor,result);
}

import {flightDuration,flightTransfer,flightClock,multiple} from "../src/index.ts";
const cap=flightDuration(1/4294967296);
assert.equal(multiple(cap),1000000);
assert.equal(cap,82094);
assert.equal(multiple(2450,false),133);
assert.equal(multiple(3050,false),143);
for(const [u,x] of [[.87,150],[.71,200],[.195,500],[.085,1000]]){
 const at=flightDuration(u);
 assert.equal(multiple(at),x);assert.ok(multiple(at-1)<x);
}
let paced=null,last=100;
for(let at=0;at<cap;at+=800){
 paced=flightSample(paced,{seq:1,id:"paced",start:0,at,progress:flightClock(at),confirmed:multiple(at),recent:[]},at);
 for(let dt=0;dt<800;dt+=16){
  const v=flightDisplay(paced,at+dt).factor;
  assert.ok(v>=last&&v<=multiple(at));last=v;
 }
}
assert.equal(flightDisplay(paced,cap+2000).factor,multiple(paced.at));
const wallet={cash:1};
assert.ok(flightTransfer(wallet,999999999999999999n));
assert.equal(wallet.cash,1e16);
assert.ok(Math.abs(wallet.flightCarry-.99)<1e-8);
assert.ok(flightTransfer(wallet,-1000000000000000000n));
assert.ok(Math.abs(wallet.cash-.99)<1e-8);
const big=await watch("a");
const state=rows.get("room");
state.players.a.cash=1000000000001;
const joinLarge=stake=>call("a","flight",{viewer,id:big.launch.id,action:"join",stake});
assert.equal((await joinLarge(1000000000001)).ok,false);
assert.ok((await joinLarge(1000000000000)).ok);
const realNow=Date.now,clock=realNow();
try{
 const launch=rows.get("room").launch;
 launch.start=clock-cap+1;launch.end=clock+1;Date.now=()=>clock;
 const result=await (await call("a","flight",{viewer,id:launch.id,action:"claim"})).json();
 const paid=result.room.me.flights[0];
 assert.equal(paid.paidCents,String(1000000000000n*BigInt(paid.factor)));
 assert.ok(paid.factor>999800&&paid.factor<1000000);
 assert.ok(Number.isFinite(result.room.me.total)&&result.room.me.total>9e15);
 assert.equal((await call("a","flight",{viewer,id:launch.id,action:"claim"})).status,409);
 console.log("ceiling",cap,paid.factor,paid.paidCents,result.room.me.total);
}finally{Date.now=realNow}

// The room records the ingress time, even if another queued operation runs
// across the deadline. A new HTTP attempt must see the first payment.
for(const offset of [-1,0,1]){
 rows.clear();worker=new GameRoom({storage},{});
 await call("a","public",{policy:1});
 viewer=crypto.randomUUID();
 const {launch}=await watch("a"),id=launch.id,requestId=crypto.randomUUID();
 const submit=()=>call("a","flight",{id,viewer,requestId,action:"claim",received:1});
 await call("a","flight",{id,viewer,action:"join",stake:10000});
 const clock=Date.now(),l=rows.get("room").launch;
 l.start=clock-8500;l.end=clock;
 let unlock;
 worker.queue=new Promise(resolve=>unlock=resolve);
 try{
  Date.now=()=>clock+offset;
  const queued=submit();
  Date.now=()=>clock+400;unlock();
  const ack=await (await queued).json(),first=ack.receipt;
  assert.equal(ack.balance.cash,9990000+first.paid);assert.equal(ack.balance.availableCash,ack.balance.cash);
  assert.equal(first.received,clock+offset);
  assert.equal(first.paid>0,offset<0);
  assert.equal(first.requestId,requestId);
  assert.deepEqual((await (await submit()).json()).receipt,first);
  assert.equal(rows.get("room").players.a.cash,9990000+first.paid);
 }finally{Date.now=realNow}
}

// Audience snapshots and pushed events are restricted to this round and visible viewers.
rows.clear();worker=new GameRoom({storage},{});viewer=crypto.randomUUID();
for(const u of ["a","b","observer","outside","hidden"])await call(u,"public",{policy:1});
rows.get("room").operator="hidden";
const roster=async u=>(await (await call(u,"state",{viewer})).json()).audience;
await watch("a");await watch("b");
const observing=await roster("observer");
assert.deepEqual(observing.names,["a","b","observer"]);
assert.equal((await (await call("outside","state")).json()).audience,undefined);
assert.equal(observing.entries.length,0);
const updates=[];
const observerSocket={bufferedAmount:0,send:msg=>updates.push(JSON.parse(msg).audience)};
worker.leases.set(observerSocket,{id:"observer",viewer,until:Date.now()+18000});
const play=(u,action,stake)=>call(u,"flight",{id:observing.round,action,stake,viewer,requestId:crypto.randomUUID()});
await play("a","join",123456);await play("b","join",999);
assert.deepEqual(updates.at(-1).entries,[{name:"a",stake:123456,state:"active"},{name:"b",stake:999,state:"active"}]);
const live=rows.get("room").launch;
live.start=Date.now()-64000;live.end=Date.now()+5000;
const payout=(await (await play("a","claim")).json()).receipt;
assert.deepEqual(updates.at(-1).entries[0],{name:"a",stake:payout.stake,state:"paid",factor:payout.factor,paidCents:payout.paidCents});
await exit("a");
assert.deepEqual(updates.at(-1).names,["b","observer"]);
assert.equal(updates.at(-1).entries[0].state,"paid");
rows.get("room").launch.end=Date.now()-1;
const ended=await roster("observer");
assert.deepEqual(ended.entries[1],{name:"b",stake:999,state:"loss"});
assert.equal(ended.round,observing.round);
assert.deepEqual(ended.entries,updates.at(-1).entries);
rows.get("room").launch.start=Date.now()+4000;
assert.deepEqual((await roster("observer")).entries,[]);
console.log("audience: active, paid, spectator, loss, exit, privacy, round isolation OK");

const lightweight=async()=> (await call("b","state",{viewer,flightOnly:true})).json();
const snapshot=await lightweight();
assert.equal(snapshot.flightOnly,true);
assert.equal(snapshot.room,undefined);
assert.equal(snapshot.flights[0].paid,0);
assert.equal(snapshot.balance.cash,rows.get("room").players.b.cash);
assert.equal(snapshot.launch.id,rows.get("room").launch.id);
assert.equal(snapshot.launch.end,undefined);
const reply=await (await call("b","flight",{viewer,id:snapshot.launch.id,action:"join",stake:500,flightOnly:true})).json();
assert.equal(reply.balance.availableCash,snapshot.balance.availableCash-500);
assert.equal(reply.flights[0].stake,500);
const full=await watch("b");
assert.equal(full.me.cash,reply.balance.cash);
assert.deepEqual(full.me.flights,reply.flights);
console.log("flight snapshot bytes vs room",JSON.stringify(reply).length,JSON.stringify(full).length);

// Public account extensions use the same queue and available cash as orders.
import {returnRate} from "../src/index.ts";
for(const pick of ["R","B","E","O","H","L","D1","D2","D3",...Array.from({length:37},(_,i)=>String(i))]){
 const outcomes=Array.from({length:37},(_,i)=>returnRate(pick,i));
 assert.equal(outcomes.reduce((a,b)=>a+b),36);
 assert.equal(outcomes[0],pick==="0"?36:0);
}
rows.clear();worker=new GameRoom({storage},{});
const table=crypto.randomUUID(),spin=(action,args={},u="a",key=table)=>call(u,"spin",{action,table:key,...args});
const style=(action,args={})=>call("a","style",{action,...args});
await call("a","create",{code:"ABCDEF",settings:{duration:1800}});
assert.equal((await spin("enter")).status,403);
assert.equal((await style("buy",{item:0})).status,403);
rows.clear();
for(const u of ["a","b","spectator"])await call(u,"public",{policy:1});
const info=()=>rows.get("room"),player=()=>info().players.a;
assert.equal((await style("wear",{wear:[0,-1,-1,-1]})).status,403);
const purchases=await Promise.all([0,0].map(item=>style("buy",{item,price:0})));
assert.equal(purchases.filter(x=>x.ok).length,1);
assert.equal(player().cash,9000000);
assert.ok((await style("wear",{wear:[0,-1,-1,-1]})).ok);
assert.ok((await style("save",{slot:2,wear:[0,-1,-1,-1]})).ok);
const tB=crypto.randomUUID(),tC=crypto.randomUUID();
const tableRound=(await (await spin("enter")).json()).wheel;
const bid={id:tableRound.id,pick:"R",stake:9000000};
await spin("enter",{},"b",tB);await spin("enter",{},"spectator",tC);
assert.ok((await call("a","order",{symbol:"BTC",side:"buy",price:1000000,quantity:1})).ok);
assert.ok(!(await spin("bet",bid)).ok);
assert.ok((await call("a","cancel",{orderId:info().orders[0].id})).ok);
assert.ok(!(await spin("bet",{...bid,pick:"37"})).ok);
const parallel=await Promise.all([spin("bet",bid),spin("bet",bid),style("buy",{item:1})]);
assert.equal(parallel.filter(x=>x.ok).length,1);
assert.equal(player().cash,0);assert.ok(!player().out);
assert.ok(!(await call("a","bankrupt",{round:info().startedAt,attempt:0,confirm:true})).ok);
assert.ok(!(await call("a","leave",{round:info().startedAt,confirm:true})).ok);
assert.ok((await spin("bet",{...bid,pick:"B"},"b",tB)).ok);
const publicState=async()=> (await (await call("spectator","state",{table:tC})).json()).wheel;
assert.deepEqual(Object.keys((await publicState()).bets[0]).sort(),["name","pick","stake"]);
info().spin.close=Date.now()-100;
assert.ok(!(await spin("bet",bid,"spectator",tC)).ok);
assert.equal((await publicState()).result,undefined);
for(const [u,key] of [["a",table],["b",tB],["spectator",tC]])await spin("exit",{},u,key);
info().spin.close=Date.now()-4100;
worker=new GameRoom({storage},{});await worker.alarm();
const pocket=info().spin.result;
assert.ok(pocket>=0&&pocket<=36);
assert.equal(player().cash,9000000*returnRate("R",pocket));
assert.equal(info().players.b.cash,1000000+9000000*returnRate("B",pocket));
assert.equal(player().spins.length,1);
info().spin.showUntil=Date.now()-1;
await call("a","state");assert.equal(info().spin.id,bid.id);
if(player().out)await call("a","retry",{round:info().startedAt,attempt:0,confirm:true});
assert.equal(player().styles.sets[2][0],0);
const nextTable=await (await spin("enter")).json();
assert.notEqual(nextTable.wheel.id,bid.id);assert.equal(player().spins.length,1);
player().cash=1e12;
viewer=crypto.randomUUID();const round250=await watch("a");
const concurrent=await Promise.all([spin("bet",{id:nextTable.wheel.id,pick:"0",stake:1e12}),call("a","flight",{id:round250.launch.id,action:"join",viewer,stake:1e12})]);
assert.equal(concurrent.filter(x=>x.ok).length,1);assert.equal(player().cash,0);
console.log("PASS shop, 46 payout maps, reservation, viewer privacy, concurrent purchases and stakes, idle restart and exactly-once settlement");

import {reelTenths,reelFace} from "../src/index.ts";
{
 const weights=Array(8).fill(0);
 for(let i=0;i<100;i++)weights[reelFace(i)]++;
 assert.deepEqual(weights,[3,7,10,14,15,16,17,18]);
 let paid=0,jackpots=0,pairs=0,wins=0,refund=0,big=0;
 for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let c=0;c<8;c++){
  const rate=reelTenths([a,b,c]),n=weights[a]*weights[b]*weights[c];paid+=rate*n;
  if(rate===10000)jackpots+=n;if(rate===20)pairs+=n;
  if(rate>10)wins+=n;if(rate===10)refund+=n;if(rate>=100)big+=n;
 }
 assert.deepEqual([paid,jackpots,pairs,wins,refund,big],[9964740,27,367410,389740,0,7489]);
 assert.equal(reelTenths([3,5,4]),0);assert.equal(reelTenths([6,7,5]),0);
 assert.equal(reelTenths([0,0,1])*101/10,202);
 rows.clear();worker=new GameRoom({storage},{});
 const request=(seq,stake=100)=>({action:"play",rules:3,seq,stake,request:crypto.randomUUID(),attempt:0});
 const play=x=>call("a","reels",x);
 await call("a","create",{code:"ABCDEF",settings:{duration:1800}});
 assert.equal((await play(request(1))).status,403);
 rows.clear();await call("a","public",{policy:1});await call("b","public",{policy:1});
 for(const stake of [0,-1,99,100.1,1e12+1,"100",null])assert.ok(!(await play(request(1,stake))).ok);
 const first=request(1,10000);
 const answers=await Promise.all([play(first),play(first),play(request(1))]);
 assert.deepEqual(answers.map(r=>r.status),[200,200,409]);
 const receipt=player().reels[0];
 assert.equal(player().cash,9990000+receipt.paid);
 assert.equal(receipt.paid,1000*reelTenths(receipt.symbols));
 worker=new GameRoom({storage},{});
 assert.deepEqual((await (await play(first)).json()).log,[receipt]);
 assert.deepEqual((await (await call("b","reels",{action:"history"})).json()).log,[]);
 assert.ok((await call("a","order",{symbol:"BTC",side:"buy",price:1000000,quantity:1})).ok);
 assert.ok(!(await play(request(2,player().cash))).ok);
 await call("a","cancel",{orderId:info().orders[0].id});
 for(let i=2;i<=22;i++)assert.ok((await play(request(i))).ok);
 assert.equal(player().reels.length,20);
 assert.equal((await play(first)).status,409);
 player().cash=1e12;
 const roomBefore=await watch("a");
 const calls=await Promise.all([call("a","flight",{viewer,id:roomBefore.launch.id,action:"join",stake:1e12}),play(request(23,1e12))]);
 assert.deepEqual(calls.map(x=>x.ok),[true,false]);
 assert.equal(player().cash,0);
 assert.equal(player().reels[0].seq,22);
 player().cash=Number.MAX_SAFE_INTEGER-99900;
 assert.ok(!(await play(request(23))).ok);
 player().cash=1e12;
 const native=crypto.getRandomValues;
 try{
  crypto.getRandomValues=a=>a.fill(0);
  const ticket=request(23,1e12);
  assert.ok((await play(ticket)).ok);
  assert.ok((await play(ticket)).ok);
  assert.equal(player().cash,1e15);assert.equal(player().reels[0].paid,1e15);
 }finally{crypto.getRandomValues=native}
 console.log("PASS reels 512 outcomes, 99.6474% RTP, retry, history cutoff, account isolation, reservation and shared cash");
}
