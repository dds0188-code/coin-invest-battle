import "./property-test.mjs";
import "./cross-test.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { GameRoom, fundPositions, roster, exchangeEvents, simulateTraders, clearRisk, awards, table } from "../src/index.ts";

class Storage {
  data=new Map();
  async transaction(fn){return fn(this)}
  async delete(key){return this.data.delete(key)}
  async get(key){return this.data.has(key)?structuredClone(this.data.get(key)):undefined}
  async put(key,value){this.data.set(key,structuredClone(value))}
  async setAlarm(time){this.alarm=time}
  async deleteAlarm(){this.alarm=undefined}
}
const storage=new Storage(),game=new GameRoom({storage},{});
const host={userId:"host",username:"test-host"},peer={userId:"peer",username:"test-peer"};
const request=(action,identity,data={})=>game.fetch(new Request("https://do/"+action,{method:"POST",body:JSON.stringify({...data,identity})}));
const result=async(action,identity,data={})=>{const res=await request(action,identity,data);assert.equal(res.status,200);return (await res.json()).room;};
const created=await result("create",host,{code:"AABBCC",settings:{startingCash:10000000,duration:1800,maxPlayers:5,allowLateJoin:true}});
await result("join",peer);
assert.equal((await request("state",{userId:"outsider"})).status,403);
const rng=Math.random;let calls=0;
try{
  // Neutral 40 per-coin draws, followed by a deliberately negative news event.
  Math.random=()=>{calls++;return calls<=40?0.5:calls===41?0.01:calls===42?0.01:calls===43?0.1:0.5};
  await game.alarm();
}finally{Math.random=rng}
const market=await result("state",host);
assert.equal(market.events[0].sentiment,"negative");
assert.ok(market.coins.filter(c=>c.price<created.coins.find(x=>x.symbol===c.symbol).price).length>=6,"negative news must spill negatively into five peers");
const prints=(await storage.get("room")).fills;
assert.ok(market.coins.every(c=>c.volume>=0&&Math.abs(c.volume-prints.filter(f=>f.symbol===c.symbol).reduce((v,f)=>v+f.price*f.quantity,0))<.01),"turnover must equal actual prints per coin");
assert.equal(market.playerHistory,undefined);
assert.equal(market.playerFills,undefined);
const order=await result("order",host,{symbol:"BTC",side:"buy",quantity:0.01,price:50000000});
assert.equal(order.me.availableCash,9500000);
assert.equal(order.me.cash,10000000);
assert.equal((await result("state",peer)).me.availableCash,10000000);
await result("cancel",host,{orderId:order.me.orders[0].id});
assert.equal((await result("state",host)).me.availableCash,10000000);
assert.equal((await request("trade",host,{symbol:"BTC",side:"invalid",quantity:0.01})).status,400);

const html=readFileSync(new URL("../public/index.html",import.meta.url),"utf8"),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const elements=new Map();
const mk=id=>({id,addEventListener(type,listener){this["on"+type]=listener},dataset:{},value:({quantity:"0.01",ordertype:"limit",limitprice:"50000000",coinsort:"default",coinsearch:""})[id]||"",innerHTML:"",textContent:"",classList:{toggle(){},add(){},remove(){}},getContext:()=>({setTransform(){},clearRect(){},fillText(){},beginPath(){},stroke(){},moveTo(){},lineTo(){},fillRect(){}}),clientWidth:350,clientHeight:160});
const get=id=>{if(!elements.has(id))elements.set(id,mk(id));return elements.get(id)};
const context=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[],addEventListener(){},hidden:false},window:{addEventListener(){}},localStorage:{getItem:()=>null},setInterval(){},setTimeout(){},clearInterval(){},devicePixelRatio:1,console,Intl,URL});
vm.runInContext(script,context);
assert.equal(typeof get("avenues").onwheel,"function")
context.snapshot={...order,orders:[{symbol:"BTC",side:"buy",price:50000000,remaining:.01},{symbol:"BTC",side:"sell",price:100000000,remaining:.01}]};
vm.runInContext("room=snapshot;user={id:'host'};render()",context);
assert.match(get("estimate").innerHTML,/500,000원.*50만 원/);
assert.equal(get("orderbadge").textContent,"지정가");
assert.match(get("orderbook").innerHTML,/매수 BTC/);
assert.match(get("orderbook").innerHTML,/매도 BTC/);
assert.doesNotMatch(get("orderbook").innerHTML,/undefined/);
get("limitprice").value="60000000";
vm.runInContext("updateOrder()",context);
assert.match(get("estimate").innerHTML,/600,000원.*60만 원/);
get("quantity").value="100";
vm.runInContext("updateOrder()",context);
assert.equal(get("submittrade").disabled,true);
console.log("PASS: market volume, negative news spill, private state access, reservation, limit estimate, order book, oversized order lock");

// A saved session and an invite must open the lobby, not silently join.
// An older last-room value is only restored through membership validation.
const uiStore=new Map([["cb_token","synthetic-session"],["cb_room","AABBCC"]]);
const lobbyElements=new Map();const lobbyGet=id=>{if(!lobbyElements.has(id))lobbyElements.set(id,mk(id));return lobbyElements.get(id)};
const callsToApi=[];let lobbyHref="https://game.test/?room=DDEEFF";
const membership={code:"AABBCC",isHost:true,startingCash:10000000,duration:1800,maxPlayers:5,visitedAt:Date.now()};
let visits=[];
const lobbyContext=vm.createContext({
 document:{getElementById:lobbyGet,querySelectorAll:()=>[],addEventListener(){},hidden:false},
 window:{addEventListener(){}},
 localStorage:{getItem:key=>uiStore.get(key)||null,setItem:(k,v)=>uiStore.set(k,v),removeItem:k=>uiStore.delete(k)},
 location:{get href(){return lobbyHref}},history:{replaceState(_a,_b,u){lobbyHref=String(u)}},
 fetch:async(path,options)=>{callsToApi.push([path,options.method]);if(path==="/api/auth/verify")return Response.json({userId:"lobby-user",username:"lobby-test"});if(path==="/api/room-history")return Response.json({rooms:visits});if(path==="/api/rooms/AABBCC/remember"){visits=[membership];return Response.json({ok:true})}if(path==="/api/rooms/DDEEFF/remember")return Response.json({error:"not a member"},{status:403});throw Error("Unexpected API "+path)},
 URL,Intl,setInterval(){},setTimeout(){},clearInterval(){},devicePixelRatio:1,console
});
await vm.runInContext(script,lobbyContext);
assert.equal(vm.runInContext("roomCode",lobbyContext),null,"saved login must not enter a room");
assert.equal(lobbyGet("roomcode").value,"DDEEFF","invite should be prefilled but not joined");
assert.match(lobbyGet("savedrooms").innerHTML,/ROOM AABBCC/);
assert.equal(callsToApi.some(([path])=>path.endsWith("/join")),false);
assert.equal(uiStore.has("cb_room"),false);
console.log("PASS: lobby-first login, membership-checked legacy recovery, invite prefill, no automatic join");

const clock=Date.now;
try{
 let now=created.endsAt;
 Date.now=()=>now;
 await game.alarm();
 const final=await result("state",host);
 assert.equal(final.deleteAt,now+600000);
 assert.equal(storage.alarm,final.deleteAt);
 assert.equal((await request("delete",host)).status,409);
 assert.equal((await request("finish",host)).status,409);
 now=final.deleteAt-1;
 assert.deepEqual((await result("state",host)).history,final.history);
 const restarted=await result("reset",host);
 now++;
 await game.alarm();
 assert.equal((await result("state",peer)).status,"running");
 now=restarted.endsAt;
 const next=await result("state",host);
 assert.equal(next.deleteAt,now+600000);
 now=next.deleteAt;
 await game.alarm();
 assert.equal((await request("join",peer)).status,404);
 assert.equal((await request("create",host,{code:"AABBCC",settings:{}})).status,409);
 const registry=new GameRoom({storage:new Storage()},{});
 const history=(path,data)=>registry.fetch(new Request("https://do/room-history/"+path,{method:"POST",body:JSON.stringify({identity:host,...data})}));
 await history("forget",{code:"AABBCC",mark:true});
 assert.equal((await history("remember",{visit:{code:"AABBCC",visitedAt:now}})).status,404);
 console.log("PASS: expiry boundary, restart, stale alarm, deleted code and legacy replay");
}finally{Date.now=clock}

lobbyContext.fetch=async path=>{
 if(path==="/api/rooms/AABBCC/delete")return Response.json({ok:true});
 if(path==="/api/room-history")return Response.json({rooms:[]});
 throw Error(path);
};
await vm.runInContext('roomCode="AABBCC";updateOrder=()=>{};mutate("delete")',lobbyContext);
for(const id of ["create","join","refreshrooms"])assert.equal(lobbyGet(id).disabled,false,id+" enabled after deletion");
assert.equal(lobbyGet("savedroomcount").textContent,"0");
console.log("PASS: delete returns to an interactive lobby");

context.snapshot.me.holdings.ETH=2;
context.snapshot.me.availableHoldings.ETH=1.4;
vm.runInContext('focusOrder("ETH","half")',context);
assert.equal(get("quantity").value,"0.7");
vm.runInContext('focusOrder("ETH","all")',context);
assert.equal(get("quantity").value,"1.4");
assert.equal(vm.runInContext('selected+side',context),"ETHsell");
vm.runInContext('focusOrder("ETH","buy")',context);
assert.equal(vm.runInContext('side',context),"buy");
console.log("PASS: portfolio order shortcuts respect reserves");

const listing={players:{host:{...host,cash:0,holdings:{},avgCost:{}}},coins:[],orders:[],events:[],fills:[]};
const stepTo=n=>{while((listing.tick||0)<n)exchangeEvents(listing,1700000000000+(listing.tick||0)*15000)};
stepTo(2);assert.equal(listing.coins.length,0);assert.equal(listing.plans[0].at-listing.plans[0].announced,45000);assert.match(listing.events[0].text,/상장 예정/);
stepTo(5);const nova=listing.coins[0];assert.ok(nova.symbol&&!nova.symbol.startsWith("NOVA"));listing.review=nova.symbol;
listing.players.host.holdings[nova.symbol]=2;listing.players.host.avgCost[nova.symbol]=nova.open;
listing.orders.push({symbol:nova.symbol},{symbol:"BTC"});
stepTo(8);assert.ok(Math.abs(nova.price/nova.open-1)>.07);
const rumored=nova.price;stepTo(11);assert.notEqual(nova.price,rumored);
stepTo(26);assert.match(listing.events[0].text,/상폐 예정/);assert.equal(listing.coins.length,1);assert.equal(listing.plans.at(-1).at-listing.plans.at(-1).announced,90000);
const reason=listing.plans.at(-1).reason;assert.ok(reason&&listing.events[0].text.includes(reason));
stepTo(32);assert.ok(listing.events.some(e=>e.text.includes(reason)&&e.text.includes("정산 완료")));assert.equal(listing.players.host.cash,nova.price*2);
assert.deepEqual(listing.orders,[{symbol:"BTC"}]);assert.equal(listing.coins.length,0);
listing.plans.push({id:"old",kind:"delist",symbol:"DOGE",at:1,due:1});
stepTo(33);assert.ok(listing.events.some(e=>e.text.includes("DOGE · 상폐 예약 취소")));assert.ok(!listing.plans.some(x=>x.id==="old"));
stepTo(listing.nextCycle+4);assert.notEqual(listing.coins[0].symbol,nova.symbol);
console.log("PASS: listings, rumors, reversal, delisting settlement and rotation");

const sim={tick:3,coins:structuredClone(created.coins),events:[],fills:[],orders:[],players:{}};
const openingTime=Date.now()-15000;
for(let second=0;second<=15&&!sim.fills.length;second++){
 simulateTraders(sim,openingTime+second*1000,"bull");
}
assert.equal(Object.keys(sim.bots).length,84);
assert.equal(Object.keys(sim.players).length,0);
assert.ok(sim.fills.length>=1&&sim.fills.length<42);
assert.ok(sim.coins.some((c,i)=>c.volume>0&&c.price!==created.coins[i].price));
const ask=sim.quotes.find(x=>x.side==="sell");
sim.players.host={...host,cash:1e8,holdings:{},trades:0};
const amount=ask.remaining*ask.price, cash=sim.bots[ask.userId].cash;
sim.orders.push({...ask,id:"human",userId:"host",side:"buy",createdAt:Date.now()+1,price:ask.price*1.02,remaining:ask.remaining/2});
const previousTape=sim.fills.length;
await game.matchOrders(sim,false);
const executions=sim.playerFills.host;
assert.equal(sim.fills.length-previousTape,executions.length);
assert.equal(sim.coins.find(c=>c.symbol===ask.symbol).price,executions[0].price);
assert.equal(sim.orders.length,0);assert.ok(sim.players.host.holdings[ask.symbol]>0);
assert.ok(Object.values(sim.bots).some(b=>b.trades>=1));
for(let i=0;i<50;i++){sim.tick++;simulateTraders(sim,Date.now()+i*1000,i%2?"bear":"sideways")}
assert.ok(Object.values(sim.bots).every(b=>b.cash>=-1e-6&&Object.values(b.holdings).every(q=>q>=0)));
console.log("PASS: AI ledgers, quotes, real player execution, bounded cash and inventory");

const wallet=new Storage(),derivatives=new GameRoom({storage:wallet},{});
const operate=async(path,body={},who=host,status=200)=>{
 const res=await derivatives.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify({...body,identity:who})}));
 assert.equal(res.status,status,path);
 return (await res.json()).room;
};
const open={action:"open",side:"long",symbol:"BTC",margin:100000,leverage:5};
const closedGame=new GameRoom({storage:new Storage()},{});
const denied=(path,data)=>closedGame.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify({identity:host,...data})}));
await denied("create",{code:"DCBA98",settings:{}});
assert.equal((await denied("futures",open)).status,409);
await operate("create",{code:"123ABC",settings:{allowFutures:true,maxLeverage:10,startingCash:1e6}});
await operate("join",{},peer);
for(const leverage of [0,1,4.5,101])await operate("futures",{...open,leverage},host,400);
await operate("order",{side:"buy",symbol:"BTC",price:50000000,quantity:.01});
await operate("futures",{...open,margin:600000},host,400);
const long=await operate("futures",open);
assert.equal(long.me.total,1e6);assert.equal(long.me.availableCash,400000);
const id=long.me.positions[0].id;
const close={action:"close",fraction:.5,id};
await operate("futures",close,peer,400);
assert.deepEqual((await operate("state",{},peer)).me.positions,[]);
const priceMove=async factor=>{
 const state=await wallet.get("room");state.coins[0].price*=factor;state.coins[0].mid=state.coins[0].index=state.coins[0].price;delete state.coins[0].futuresDepth;await wallet.put("room",state);
};
await priceMove(1.1);
const partial=await operate("futures",close);
assert.equal(partial.me.positions[0].margin,50000);
assert.equal(Math.round(partial.me.total),1050000);
assert.equal(Math.round(partial.leaderboard[0].total),1050000);
assert.equal(Math.round(partial.me.realizedPnl),25000);
await operate("futures",{...close,fraction:1});
await operate("futures",close,host,400);
await operate("futures",{...open,side:"short",leverage:10});
await priceMove(1.3);await derivatives.alarm();
const wiped=await operate("state");
assert.equal(wiped.me.positions.length,0);assert.equal(wiped.me.settlements[0].reason,"강제 청산");
assert.equal(Math.round(wiped.me.total),950000);
await operate("futures",open);await priceMove(.5);await derivatives.alarm();
assert.equal((await operate("state")).me.positions.length,0);
await operate("futures",open);
assert.equal((await operate("finish")).me.positions.length,0);
await operate("futures",open,host,409);
const clean=await operate("reset");
assert.equal(clean.me.total,1e6);assert.deepEqual(clean.me.settlements,[]);
console.log("PASS: futures permissions, margin, PnL, private positions, long/short liquidation, finish and reset");

const charged=await wallet.get("room");charged.settings.feeBps=10;await wallet.put("room",charged);
const buyOnce={requestId:"one",symbol:"BTC",side:"buy",quantity:.001};
const bought=await operate("trade",buyOnce);
assert.equal(bought.me.fees,95);
await operate("trade",buyOnce,host,409);
const guard=await operate("order",{symbol:"BTC",side:"sell",quantity:.001,price:95e6,stop:92e6,take:96e6});
assert.equal(guard.orders.length,0);
assert.equal(guard.me.availableHoldings.BTC,0);
await operate("futures",{...open,stop:91e6,take:96e6});
await operate("futures",{...open,side:"short",stop:96e6,take:88e6});
const moved=await wallet.get("room");
moved.coins[0].mid=moved.coins[0].index=moved.coins[0].price=97e6;delete moved.coins[0].pool;
clearRisk(moved);await derivatives.matchOrders(moved);
const net=moved.players.host;
assert.equal(net.positions.length,0);
assert.deepEqual(net.settlements.map(x=>x.reason).sort(),["손절","익절"].sort());
assert.equal(net.holdings.BTC,0);
assert.ok(Math.abs(net.fees-(95+97+1000+1000*97/95))<1e-7);
assert.ok(Math.abs(net.cash-(1e6+2000-net.fees))<1e-6);
const paid=net.cash;clearRisk(moved);await derivatives.matchOrders(moved);
assert.equal(net.cash,paid);
for(const side of ["long","short"]){
 const c=moved.coins[0];c.mid=c.index=c.price=side==="long"?94:106;
 net.positions=[100,side==="long"?97:103].map((entry,i)=>({id:String(i),entry,margin:5760e6*290/24*.55/.24,leverage:20,side,symbol:"BTC"}));
 clearRisk(moved);
 assert.equal(net.positions.length,0);
 assert.match(moved.events[0].text,/2차/);
 assert.ok(side==="long"?c.price<94:c.price>106);
}
console.log("PASS: one-shot stops, fee reconciliation, duplicate request, two-wave long/short liquidation");

for(const mode of ["normal","risk","chaos","spot","speed","invalid"]){
 const mem=new Storage(),match=new GameRoom({storage:mem},{});
 const run=async(path,data={})=>{
  const res=await match.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify({...data,identity:host})}));
  assert.equal(res.status,200);return (await res.json()).room;
 };
 const created=await run("create",{code:"ABC123",settings:{mode,allowFutures:true,aiRace:true,volatility:1.6,difficulty:1.6,duration:600}});
 assert.equal(created.settings.mode,mode==="invalid"?"normal":mode);
 assert.equal(created.settings.allowFutures,mode!=="spot");
 assert.equal(created.settings.duration,mode==="speed"?180:600);
 assert.ok(Math.abs(mem.alarm-created.startedAt-(mode==="speed"?5000:15000))<1000);
 await match.alarm();
 const active=await run("state");
 assert.equal(active.leaderboard.length,85);assert.equal(active.players.length,1);
 assert.ok(active.leaderboard.every(x=>x.trend.length===2&&Number.isFinite(x.total)));
 const finished=await run("finish");
 assert.equal(finished.awards[0].winners[0],host.username);
 const restart=await run("reset");
 assert.equal(restart.leaderboard.length,1);assert.deepEqual(restart.awards,[]);
}
net.quick=2;net.floor=100;net.cash=1000000;
assert.deepEqual(awards(table(moved)).map(x=>x.title),["수익률왕","단타왕","역전왕","청산왕"]);
console.log("PASS: 5 modes, invalid-mode fallback, speed timer, AI rankings, awards, reset");

// Five concurrent clients across a full listing cycle plus the sixth player gate.
const stressStorage=new Storage(), arena=new GameRoom({storage:stressStorage},{});
const clients=Array.from({length:6},(_,i)=>({userId:"stress"+i,username:"qa"+i}));
async function play(index,action,data={},status=200){
 const response=await arena.fetch(new Request("https://do/"+action,{method:"POST",body:JSON.stringify({identity:clients[index],...data})}));
 assert.equal(response.status,status,action);
 return response.json();
}
await play(0,"create",{settings:{duration:0,mode:"speed",allowFutures:true,aiRace:true,maxLeverage:20,feeBps:10},code:"123456"});
await Promise.all([1,2,3,4].map(i=>play(i,"join")));await play(5,"join",{},409);
const before=(await play(0,"state")).room;
assert.equal(before.players.length,5);
const cursor={since:String(before.revision),started:before.startedAt,after:before.history.at(-1).t};
assert.deepEqual((await play(0,"state",cursor)).online.sort(),clients.slice(0,5).map(x=>x.username));
arena.seenUntil.set("stress1",Date.now()-1);
const tab1={},tab2={};
for(const ws of [tab1,tab2])arena.leases.set(ws,{id:"stress1",until:Date.now()+18000});
assert.equal((await play(0,"state",cursor)).online.length,5);
arena.leases.delete(tab1);arena.leases.get(tab2).until=0;
assert.deepEqual(await play(0,"state",cursor),{unchanged:true,online:["qa0","qa2","qa3","qa4"]});
arena.leases.clear();
assert.equal((await play(1,"state",cursor)).online.length,5);
await play(5,"state",cursor,403);
await Promise.all([0,1,2,3,4].map(i=>play(i,"trade",{...buyOnce,round:before.startedAt})));
const delta=await play(0,"state",cursor);
assert.equal(delta.append,true);assert.equal(delta.room.history.length,5);
let testSymbol;const cycleStart=Date.now();for(let tick=1;tick<=32;tick++){
 Date.now=()=>cycleStart+tick*5000;
 await arena.alarm();
 if(tick===5){const saved=await stressStorage.get("room");testSymbol=saved.listing;saved.review=testSymbol;await stressStorage.put("room",saved);
  await play(1,"trade",{symbol:testSymbol,quantity:3,side:"buy"});

  await play(1,"order",{symbol:testSymbol,side:"sell",quantity:2,price:saved.coins.find(c=>c.symbol===testSymbol).price*10});
 }
 // Open immediately before delisting so ordinary liquidation cannot preempt this scenario.
 if(tick===31)await play(1,"futures",{...open,symbol:testSymbol,leverage:2,margin:5000});
}
Date.now=clock;
const after=(await play(1,"state")).room;
assert.equal(after.leaderboard.length,89);assert.equal(after.me.positions.length,0);
assert.equal(after.me.holdings[testSymbol],undefined);assert.equal(after.me.orders.length,0);
assert.equal(after.me.settlements.filter(x=>x.reason==="상장 폐지").length,1);
const last=await play(1,"state",cursor);
assert.equal(last.append,true);assert.equal(last.room.history.length,38);
assert.ok(Math.abs(after.me.total-after.settings.startingCash-after.me.realizedPnl-after.me.unrealizedPnl)<.001);
await play(0,"finish");await play(0,"reset");
assert.equal((await play(0,"state",cursor)).append,undefined);
await play(0,"trade",{...buyOnce,requestId:"stale",round:before.startedAt},409);
console.log("PASS: 5-client cycle, protected deltas, sixth blocked, spot and futures delisting, old-round rejection");

// Deterministic 15-minute market sample. Compare funded executions across desks.
const sampleRoom={tick:1,coins:structuredClone(created.coins),events:[],fills:[],orders:[],players:{}};
const blocks={};let seed=7907;const counts={},gaps={},seen={},start=performance.now();let impact=0,peakWon=0,aiWon=0;
try{
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let second=1;second<=900;second++){
  const t=second*1000;simulateTraders(sampleRoom,t,second<300?"bull":second<600?"sideways":"bear");
  for(const fill of sampleRoom.fills.filter(f=>f.at===t)){
   const stat=blocks[fill.style]??={ten:0,hundred:0,max:0};
   stat.ten+=Number(fill.total>=1e9);stat.hundred+=Number(fill.total>=1e10);stat.max=Math.max(stat.max,Math.round(fill.total));
   assert.ok(Math.abs(fill.price*fill.quantity-fill.total)<.001);
   peakWon=Math.max(peakWon,fill.total);aiWon+=fill.total;if(seen[fill.username]!==second)counts[fill.style]=(counts[fill.style]||0)+1;impact=Math.max(impact,Math.abs(fill.impact));
   if(seen[fill.username]&&seen[fill.username]!==second)(gaps[fill.style]??=[]).push(second-seen[fill.username]);
   seen[fill.username]=second;
  }
 }
}finally{Math.random=rng}
assert.equal(new Set(roster.map(x=>x.name)).size,84);
assert.ok(Object.keys(seen).length>=80);console.log("block stats",JSON.stringify(blocks),JSON.stringify(Object.fromEntries(sampleRoom.coins.map(c=>[c.symbol,+(c.volume/1e8).toFixed(2)]))));
assert.ok(blocks["고래"].ten>10&&blocks["기관"].ten>10&&peakWon>=1e10);
assert.ok(Math.abs(sampleRoom.coins.reduce((n,c)=>n+c.volume,0)-aiWon)<1);
assert.ok(sampleRoom.coins.every(c=>c.volume>0&&c.price>0));
console.log("AI won",Math.round(aiWon),Math.round(peakWon),sampleRoom.coins.map(c=>[c.symbol,Math.round(c.volume)]).slice(0,6));assert.ok(counts["단타"]>counts["고래"]*4&&impact>.001&&impact<.10);
console.log("AI sample",JSON.stringify({counts,meanSeconds:Object.fromEntries(Object.entries(gaps).map(([k,v])=>[k,+(v.reduce((a,b)=>a+b)/v.length).toFixed(1)])),peakImpact:impact,msPerStep:(performance.now()-start)/900}));
const barsTest=vm.runInContext('candles([{t:1000,prices:{BTC:10},volumes:{BTC:0}},{t:2000,prices:{BTC:15},volumes:{BTC:20}},{t:3000,prices:{BTC:9},volumes:{BTC:30}}],"BTC",5)',context);
assert.deepEqual(JSON.parse(JSON.stringify(barsTest)),[{t:0,open:10,close:9,high:15,low:9,amount:30,units:null}]);

const {sample}=await import("../src/index.ts");
const barsRoom={history:[],coins:[{symbol:"X",price:1,volume:0}]};
for(const [ms,p,v] of [[53999000,1,0],[53999500,3,5],[54000000,2,9]]){Object.assign(barsRoom.coins[0],{price:p,volume:v,spotUnits:v/2});sample(barsRoom,ms)}
assert.deepEqual(barsRoom.bars["X/1440"],[[-32400000,1,3,1,3,5,2.5],[54000000,2,2,2,2,4,2]]);
context.chartSamples=barsRoom.history;
assert.equal(vm.runInContext('candles(chartSamples,"X",86400)[1].units',context),2);

const bundle=new Storage(), desk=new GameRoom({storage:bundle},{});
const post=async(path,args={})=>{const res=await desk.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify({identity:host,...args})}));assert.equal(res.status,200);return (await res.json()).room};
await post("create",{code:"A12345",settings:{allowFutures:true,maxLeverage:100}});
await post("futures",{...open,leverage:7});
const raised=await bundle.get("room");raised.settings.maxLeverage=1;raised.coins[0].price*=1.1;delete raised.coins[0].futuresDepth;await bundle.put("room",raised);
const grouped=await post("futures",{...open,leverage:100});
assert.equal(grouped.me.positions.length,1);
const lot=grouped.me.positions[0];
assert.equal(lot.leverage,53.5);assert.ok(Math.abs(lot.quantity-(700000/95000000+10000000/104500000))<1e-10);
assert.equal((await post("futures",{action:"close",id:lot.id,fraction:.5})).me.positions[0].margin,100000);

const largeRoom=new GameRoom({storage:new Storage()},{});
const enterLarge=(path,identity,data={})=>largeRoom.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify({identity,...data})}));
assert.equal((await enterLarge("create",host,{code:"TENMAX",settings:{maxPlayers:31,allowLateJoin:true}})).status,200);
for(let n=1;n<10;n++)assert.equal((await enterLarge("join",{userId:"tester"+n,username:"tester"+n})).status,200);
assert.equal((await enterLarge("join",{userId:"eleventh",username:"eleventh"})).status,409);
assert.equal((await enterLarge("join",host)).status,200);

const depthStorage=new Storage(),depthRoom=new GameRoom({storage:depthStorage},{});
const sendDepth=async(action,body)=>depthRoom.fetch(new Request("https://do/"+action,{method:"POST",body:JSON.stringify({identity:host,...body})}));
await sendDepth("create",{code:"AABBFF",settings:{startingCash:50000000}});
// A deliberately exhausted opening book still cannot fabricate a fill.
const scarce=await depthStorage.get("room");
scarce.coins[0].pool=[{id:"opening",userId:"opening",side:"sell",price:95e6,remaining:10/95,symbol:"BTC",createdAt:0}];
await depthStorage.put("room",scarce);
const depthFill=await (await sendDepth("trade",{side:"buy",symbol:"BTC",quantity:.2})).json();
assert.ok(depthFill.executed.remaining>0);
assert.ok(Math.abs(depthFill.executed.total-10000000)<.001);
assert.equal(depthFill.room.me.orders.length,0);
const tickCoin=depthFill.room.coins.find(c=>c.symbol==="BTC");
assert.equal(tickCoin.activity[0],tickCoin.spotUnits);
assert.equal(tickCoin.activity[1],depthFill.executed.total);
assert.equal(depthFill.room.history.at(-1).units.BTC,tickCoin.spotUnits);
assert.equal(depthFill.room.history.at(-1).volumes.BTC,depthFill.executed.total);
assert.equal((await sendDepth("trade",{side:"buy",symbol:"BTC",quantity:.001})).status,409);

const futStore=new Storage(),futRoom=new GameRoom({storage:futStore},{});
const futuresRequest=async(path,body={})=>{
 const response=await futRoom.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify({...body,identity:host})}));
 assert.equal(response.status,200);
 return response.json();
};
await futuresRequest("create",{code:"FFC001",settings:{allowFutures:true,startingCash:10000000}});
const restingFuture=await futuresRequest("futures",{...open,limit:90000000});
assert.equal(restingFuture.room.me.availableCash,9900000);
assert.equal(restingFuture.room.me.positions.length,0);
await futuresRequest("futures",{action:"cancel",id:restingFuture.room.me.contracts[0].id});
const contractState=await futStore.get("room");
contractState.coins[0].futuresDepth=[{side:"sell",price:95000000,remaining:.001},{side:"buy",price:95000000,remaining:.0005}];
await futStore.put("room",contractState);
const partialFuture=await futuresRequest("futures",{...open,limit:95000000});
assert.equal(partialFuture.remaining,405000);
assert.equal(partialFuture.room.me.positions[0].maintenance,95);
const closingFuture=await futuresRequest("futures",{action:"close",fraction:1,id:"BTC/long",limit:95000000});
assert.equal(closingFuture.remaining,.0005);
assert.equal(closingFuture.room.me.positions[0].margin,9500);
assert.equal(closingFuture.room.me.contracts.length,2);

const publicStore=new Storage(),venue=new GameRoom({storage:publicStore},{});
const enterVenue=(n,policy=1,path="public")=>venue.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify({identity:{userId:"u"+n,username:"public"+n},policy})}));
assert.equal((await enterVenue(0,0)).status,403);
for(let n=0;n<30;n++)assert.equal((await enterVenue(n)).status,200);
assert.equal((await enterVenue(0,0)).status,200);
assert.equal((await enterVenue(999,0)).status,403);
assert.equal((await enterVenue(30)).status,409);
const venueView=(await (await enterVenue(1)).json()).room;
assert.equal(venueView.players.length,30);
assert.equal(venueView.settings.maxPlayers,30);
assert.equal(venueView.endsAt,null);
for(const path of ["finish","reset","delete"])assert.equal((await enterVenue(0,1,path)).status,403);
const venueState=await publicStore.get("room");
venueState.players.u0.cash=123456;
venueState.players.u0.joinedAt-=7*86400000;
await publicStore.put("room",venueState);
assert.equal((await enterVenue(0,1,"state")).status,403);
const restoredVenue=await (await enterVenue(0,0)).json();
assert.equal(restoredVenue.room.me.cash,123456);
assert.equal(restoredVenue.room.players.length,30);
console.log("PASS: public admission, 30/31 cap, lifecycle, inactivity and balance restoration");

const owners=new Storage(),authDirectory=new GameRoom({storage:owners},{});
const originalOwner={id:"first-id",username:"admin1",createdAt:1700000000000};
await owners.put("account:admin1",originalOwner);
assert.equal(await authDirectory.isOwner({...originalOwner,id:"other-id"}),false);
assert.equal(await authDirectory.isOwner(originalOwner),true);
await owners.put("account:admin1",{...originalOwner,id:"different-id"});
assert.equal(await authDirectory.isOwner({...originalOwner,id:"different-id"}),false);
const timedStore=new Storage(),timed=new GameRoom({storage:timedStore},{});
const timedCall=(path,body={})=>timed.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify({identity:host,...body})}));
await timedCall("create",{settings:{duration:1800},code:"BBFFAA"});
const elapsed=await timedStore.get("room");
elapsed.endsAt=Date.now()-1;
await timedStore.put("room",elapsed);
assert.equal((await timedCall("trade",buyOnce)).status,409);
assert.equal((await (await timedCall("state")).json()).room.status,"finished");
assert.equal((await enterVenue(0,1,"summary")).status,403);
const summary=await venue.fetch(new Request("https://do/summary",{method:"POST",body:JSON.stringify({identity:{userId:"trusted",admin:true}})}));
const overview=await summary.json();
assert.equal(overview.count,30);
assert.equal(overview.code,"PUBLIC");
assert.equal(overview.removal,null);
assert.equal("players" in overview,false);
const {periodBaseline}=await import("../src/index.ts");
const kstRoom={publicMarket:true,coins:[],settings:{startingCash:1000},players:{host:{...host,holdings:{},cash:1000}}};
periodBaseline(kstRoom,Date.parse("2026-12-27T14:59:59Z"));
kstRoom.players.host.cash=1300;
assert.equal(table(kstRoom)[0].daily,300);
periodBaseline(kstRoom,Date.parse("2026-12-27T15:00:00Z"));
assert.equal(table(kstRoom)[0].daily,0);
assert.equal(table(kstRoom)[0].weekly,0);
const retryStore=new Storage(),retryVenue=new GameRoom({storage:retryStore},{});
const requestRetry=(action,body)=>retryVenue.fetch(new Request("https://do/"+action,{method:"POST",body:JSON.stringify({identity:host,...body})}));
await requestRetry("create",{code:"AAFFBB",settings:{startingCash:1e6}});
const retryState=await retryStore.get("room");
const confirmation={attempt:0,round:retryState.startedAt,confirm:true};
retryState.players.host.cash=100000;
await retryStore.put("room",retryState);
assert.equal((await requestRetry("bankrupt",confirmation)).status,409);
retryState.players.host.cash=99999;
await retryStore.put("room",retryState);
const replays=await Promise.all([requestRetry("bankrupt",confirmation),requestRetry("bankrupt",confirmation)]);
assert.deepEqual(replays.map(r=>r.status),[200,409]);
const again=(await replays[0].json()).room;
assert.equal(again.me.cash,1e6);
assert.equal(again.me.total,1e6);
assert.equal(again.me.retries,1);
assert.equal(again.me.out,false);
assert.equal((await requestRetry("retry",confirmation)).status,409);
assert.equal(again.leaderboard[0].net,0);
assert.equal((await requestRetry("trade",buyOnce)).status,409);
const second=await retryStore.get("room");second.players.host.cash=1;await retryStore.put("room",second);
assert.equal((await requestRetry("bankrupt",{...confirmation,attempt:1})).status,409);
assert.equal((await retryStore.get("room")).players.host.cash,1);
second.players.host.out=true;second.players.host.cash=0;await retryStore.put("room",second);
assert.equal((await requestRetry("retry",{...confirmation,attempt:1})).status,409);
assert.equal((await requestRetry("join",{})).status,409);
second.players.host.retries=0;await retryStore.put("room",second);
assert.equal((await (await requestRetry("retry",confirmation)).json()).room.me.cash,1e6);
assert.equal((await requestRetry("retry",confirmation)).status,409);

const denyVenueRemoval=await venue.fetch(new Request("https://do/admin-remove",{method:"POST",body:JSON.stringify({identity:{admin:true},code:"PUBLIC",revision:overview.revision})}));
assert.equal(denyVenueRemoval.status,403);
assert.equal((await requestRetry("admin-remove",{code:"AAFFBB"})).status,403);

class RetentionStorage extends Storage {
 async list({prefix,limit}){return new Map([...this.data.entries()].filter(([key])=>key.startsWith(prefix)).slice(0,limit))}
 async delete(keys){if(Array.isArray(keys))return keys.map(key=>this.data.delete(key));return super.delete(keys)}
}
const retirement=new RetentionStorage();
const isolatedAuth=new GameRoom({storage:retirement},{GAME:{idFromName:name=>name,get:name=>({fetch:async()=>Response.json({linked:false})})}});
const cutoff=Date.now()-31*86400000;
await retirement.put("retention",true);
await retirement.put("owner-id","permanent");
for(const [username,id,lastSeen] of [["old","expired",cutoff],["new","recent",Date.now()],["legacy","unknown",undefined],["admin1","permanent",cutoff]]){
 const account={id,username,lastSeen,createdAt:cutoff};
 await retirement.put("account:"+username,account);
 await retirement.put("account-id:"+id,account);
}
await retirement.put("session:old",{userId:"expired",expiresAt:cutoff});
await isolatedAuth.alarm();
assert.equal(await retirement.get("account:old"),undefined);
assert.equal(await retirement.get("account-id:expired"),undefined);
assert.equal(await retirement.get("session:old"),undefined);
assert.ok((await retirement.get("account:legacy")).observed);
assert.ok(await retirement.get("account:admin1"));
assert.ok(await retirement.get("account:new"));

const transferStore=new RetentionStorage();
let linkedLegacy=true;
const transfer=new GameRoom({storage:transferStore},{GAME:{idFromName:n=>n,get:()=>({fetch:async()=>Response.json({linked:linkedLegacy})})}});
const previousOwner={id:"former",username:"admin",createdAt:1600000000000};
await transferStore.put("account:admin",previousOwner);
await transferStore.put("account-id:former",previousOwner);
await transferStore.put("account:admin1",originalOwner);
await transfer.transferOwner(originalOwner);
assert.equal(await transferStore.get("legacy-target"),undefined);
assert.ok(await transfer.isOwner(originalOwner));
await transfer.transferOwner({...originalOwner,id:"untrusted"});
assert.equal(await transferStore.get("legacy-target"),undefined);
await transfer.transferOwner(originalOwner);
assert.ok(await transferStore.get("account:admin"));
assert.equal(await transferStore.get("legacy-revoked"),undefined);
linkedLegacy=false;
await transfer.transferOwner(originalOwner);
assert.equal(await transferStore.get("account:admin"),undefined);
assert.equal(await transferStore.get("account-id:former"),undefined);
assert.equal(await transferStore.get("legacy-revoked"),"former");
assert.equal((await transferStore.get("account:admin1")).id,originalOwner.id);
await transfer.transferOwner(originalOwner);
assert.equal(await transferStore.get("owner-id"),originalOwner.id);

assert.equal(depthFill.room.coins.find(c=>c.symbol==="BTC").spotUnits,depthFill.executed.quantity);
const risks=readFileSync(new URL("../public/index.html",import.meta.url),"utf8").split("function marketRisks(c){")[1].split("function marketInfo()")[0];
const riskTest=vm.runInNewContext("(function(c){"+risks+")",{room:{quotes:[],orders:[]}});
assert.equal(riskTest({symbol:"BTC",change:.26,warning:true,price:100}),"상폐 주의 · 저유동성");

const leaveRequest=()=>venue.fetch(new Request("https://do/leave",{method:"POST",body:JSON.stringify({identity:{userId:"u0"},confirm:true,round:venueView.startedAt})}));
assert.equal((await leaveRequest()).status,200);
assert.equal((await leaveRequest()).status,403);
assert.equal((await publicStore.get("room")).players.u0,undefined);
assert.equal((await (await enterVenue(0)).json()).room.me.cash,123456);

const securityStore=new RetentionStorage();
const securityRoom=new GameRoom({storage:securityStore},{});
const securityCall=(path,payload)=>securityRoom.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify(payload)}));
const testAccount={username:"sampleuser",id:"sampleid",createdAt:10,lastSeen:Date.now()};
await securityStore.put("owner-id","pinned");
await securityStore.put("account:sampleuser",testAccount);
await securityStore.put("account-id:sampleid",testAccount);
const ownerRequest={identity:{userId:"pinned"},username:testAccount.username,created:10};
assert.equal((await securityCall("issue",{...ownerRequest,identity:{userId:"other",admin:true}})).status,403);
await securityStore.put("account:admin1",{...testAccount,username:"admin1",id:"pinned"});
assert.equal((await securityCall("issue",{...ownerRequest,username:"admin1"})).status,403);
const issueTicket=async()=> (await (await securityCall("issue",ownerRequest)).json()).code;
const ticketCode=await issueTicket();
const resetData={username:testAccount.username,code:ticketCode,password:crypto.randomUUID()};
const staleKey=await securityStore.get("reset:sampleid");
await securityStore.put("reset:sampleid",{...staleKey,until:Date.now()-1});
assert.equal((await securityCall("redeem",resetData)).status,400);
resetData.code=await issueTicket();
const resetResults=await Promise.all([securityCall("redeem",resetData),securityCall("redeem",resetData)]);
assert.deepEqual(resetResults.map(r=>r.status),[200,400]);
assert.equal((await securityStore.get("account-id:sampleid")).version,1);
const safeDetail=await (await securityCall("detail",ownerRequest)).json();
assert.deepEqual(Object.keys(safeDetail).sort(),["createdAt","id","lastSeen","legacy"]);
assert.equal(await isolatedAuth.retire(await retirement.get("account:new"),Date.now(),true),true);
assert.equal(await isolatedAuth.retire(await retirement.get("account:admin1"),Date.now(),true),false);
const emptyVenue={players:{},orders:[],status:"waiting",createdAt:Date.now()-60000,settings:{startingCash:100}};
assert.equal(securityRoom.canRemove(emptyVenue),true);
assert.equal(securityRoom.canRemove({...emptyVenue,publicMarket:true}),false);
assert.equal(securityRoom.canRemove({...emptyVenue,players:{a:{cash:100,trades:1}}}),false);

// A small AI ticket must not cap the whole futures book. Verify actual debit and reduce-only settlement.
for(const margin of [100000,1000000])for(const leverage of [2,20,100]){
 const ledger=new Storage(),market=new GameRoom({storage:ledger},{});
 const send=async(path,args)=>{
  const res=await market.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify({identity:host,...args})}));
  assert.equal(res.status,200);
  return res.json();
 };
 await send("create",{code:"EAC001",settings:{allowFutures:true,feeBps:10,startingCash:10000000}});
 const state=await ledger.get("room");
 const symbol=leverage===100?"SHIB":"XRP",asset=state.coins.find(c=>c.symbol===symbol);
 state.quotes=["buy","sell"].map(side=>({side,symbol,price:asset.price,remaining:3500/asset.price}));
 await ledger.put("room",state);
 const opened=await send("futures",{...open,symbol,margin,leverage});
 const pos=opened.room.me.positions[0];
 assert.equal(opened.remaining,0);
 assert.equal(pos.margin,margin);
 assert.equal(pos.notional,margin*leverage);
 assert.equal(opened.room.me.cash,10000000-margin-margin*leverage*.001);
 const done=await send("futures",{action:"close",fraction:1,id:pos.id});
 assert.equal(done.remaining,0);
 assert.equal(done.room.me.positions.length,0);
 assert.equal(done.room.me.settlements.length,1);
 const summary=done.room.me.settlements[0];
 const counters=done.room.coins.find(c=>c.symbol===symbol).activity;
 assert.ok(Math.abs(counters[4]-pos.quantity-summary.quantity)<1e-5);
 assert.ok(Math.abs(counters[5]-pos.notional-summary.quantity*summary.price)<1e-5);
 assert.equal(counters[0],0);
 assert.equal(done.room.fills.filter(f=>f.source==="유저"&&f.contract).length,2);
 assert.ok(summary.levels>=1);if(margin===1000000&&leverage===100)assert.ok(summary.levels>1);
 assert.ok(Math.abs(summary.quantity-pos.quantity)<1e-6);
 assert.ok(Math.abs(done.room.me.cash-10000000-done.room.me.realizedPnl)<1e-6);
}
const ladderStore=new Storage(), ladderRoom=new GameRoom({storage:ladderStore},{});
const ladderCall=async(path,args)=>{
 const response=await ladderRoom.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify({identity:host,...args})}));
 assert.equal(response.status,200);
 return (await response.json()).room;
};
await ladderCall("create",{code:"EAC002",settings:{allowFutures:true}});
const ladderState=await ladderStore.get("room");
ladderState.quotes=[];
const thin=ladderState.coins.find(c=>c.symbol==="ARB");
ladderState.players.host.holdings.ARB=450000000/thin.price;
await ladderStore.put("room",ladderState);
const entered=await ladderCall("futures",{...open,symbol:"ARB",leverage:100});
const sold=await ladderCall("trade",{side:"sell",symbol:"ARB",quantity:425000000/thin.price});
const lastShib=sold.coins.find(c=>c.symbol==="ARB");
assert.ok(lastShib.price<thin.price&&lastShib.price>thin.price*.99);
assert.equal(lastShib.price,sold.history.at(-1).prices.ARB);
assert.equal(sold.me.positions.length,1);assert.equal(sold.me.positions[0].price,thin.price);
const arbBidQty=view=>view.books.find(b=>b.symbol==="ARB").spot.reduce((n,[bid,,qty])=>n+bid*qty,0);
assert.ok(Math.abs((arbBidQty(entered)-arbBidQty(sold))*thin.price-425000000)<.01);
console.log("PASS: 100k/1m margin x 2/20/100, multi-level full closes, spot depth and liquidation");

// Isolated operator fixture. Exercise the public Worker entry point with a separate identity verifier.
{
 const worker=(await import("../src/index.ts")).default;
 for(const code of ["ABCDEF","PUBLIC"]){
  const mem=new Storage(),market=new GameRoom({storage:mem},{});
  const owner={userId:"private-owner",username:"private-alias",admin:true};
  const enter=(identity,action="join")=>market.fetch(new Request("https://do/"+(code==="PUBLIC"?"public":action),{method:"POST",body:JSON.stringify({identity,code,policy:1,settings:{maxPlayers:1,allowFutures:true,duration:1800}})}));
  await enter(code==="PUBLIC"?peer:owner,"create");
  if(code==="PUBLIC")for(let i=1;i<30;i++)assert.ok((await enter({userId:"p"+i,username:"u"+i})).ok);
  assert.ok((await enter(code==="PUBLIC"?owner:peer)).ok);
  const env={GAME:{idFromName:x=>x,get:x=>x==="AUTH"?{fetch:async req=>Response.json((await req.json()).token==="owner"?owner:peer)}:market}};
  const apiCall=(route,token,data)=>worker.fetch(new Request("https://test/api/rooms/"+code+route,{method:data?"POST":"GET",headers:{Authorization:"Bearer "+token},body:data?JSON.stringify(data):undefined}),env);
  for(const route of ["/operate","/inventory"])assert.equal((await apiCall(route,"peer",{identity:owner,admin:true})).status,403);
  const state=await mem.get("room"),coin=state.coins[0],symbol=coin.symbol,round=state.startedAt;
  state.players[peer.userId].holdings[symbol]=.001;
  state.players[peer.userId].positions=[{id:"isolated",side:"short",symbol,entry:coin.price,margin:10000,leverage:20}];
  await mem.put("room",state);
  const inv=await (await apiCall("/inventory","owner",{})).json();
  assert.equal(inv.rows.length,code==="PUBLIC"?30:1);assert.equal(inv.rows[0].spot[0].q,.001);assert.equal(inv.rows[0].futures[0].leverage,20);
  const op=(kind,amount,requestId)=>apiCall("/operate","owner",{round,symbol,kind,amount,requestId});
  assert.equal((await op("shift",100,"bad")).status,400);
  assert.ok((await op("shift",10,"one")).ok);
  const saved=await mem.get("room");
  assert.equal(saved.players[peer.userId].positions.length,0);assert.equal(saved.coins[1].price,state.coins[1].price);assert.equal(saved.fills.filter(f=>!f.contract).length,0);assert.equal(saved.fills[0].contract,"청산");assert.equal(saved.coins[0].volume,0);
  assert.equal((await op("shift",10,"one")).status,409);
  assert.ok(saved.events[0].text.includes("[모의 공시] "+symbol));
  const reactionTest=structuredClone(saved);
  simulateTraders(reactionTest,saved.reaction.at+8000,"sideways");
  const reacting=Object.values(reactionTest.bots).filter(b=>b.lastWave===saved.reaction.id);
  assert.ok(reacting.length>0&&reacting.length<=8);
  assert.ok(reactionTest.fills.some(f=>f.source==="AI"&&f.symbol===symbol&&f.side==="buy"));
  assert.ok(reactionTest.coins[0].activity[2]>0);
  for(const kind of ["buy","sell"]){
   const v=await mem.get("room");v.audit[0].at-=1000;await mem.put("room",v);
   assert.ok((await op(kind,10000000,kind)).ok);
  }
  const out=await (await apiCall("","peer")).json();
  assert.ok(!JSON.stringify(out).includes("private-"));assert.equal(out.room.players.length,inv.rows.length);
  assert.ok(out.room.flows.some(f=>f.text.includes("대량 매도")));assert.ok(out.room.flows.some(f=>f.text.includes("대량 매수")));
  const final=await mem.get("room");assert.equal(final.audit.length,3);assert.equal(final.players[owner.userId].cash,state.players[owner.userId].cash);
  assert.equal(final.players[peer.userId].cash,state.players[peer.userId].cash);assert.equal(final.players[peer.userId].holdings[symbol],.001);
  const control=(kind,version,extra={},token="owner")=>apiCall("/operate",token,{control:true,confirm:true,round,version,kind,requestId:"control-"+version,target:peer.userId,attempt:0,symbol,amount:5000,...extra});
  assert.equal((await control("cash",0,{identity:owner},"peer")).status,403);
  assert.ok((await control("cash",0)).ok);
  assert.equal((await control("cash",0)).status,409);
  const granted=(await mem.get("room")).players[peer.userId];
  assert.equal(granted.cash,final.players[peer.userId].cash+5000);assert.equal(granted.adjustment,5000);
  assert.equal((await control("cash",1,{amount:-1e12})).status,400);
  assert.equal((await control("bankruptcy",1)).status,409);
  assert.equal((await control("delist",1,{minutes:1})).status,400);
  assert.equal((await control("notice",1,{text:"<script>",amount:.06})).status,400);
  assert.ok((await control("notice",1,{text:"시험 공시",amount:.06})).ok);
  assert.ok((await control("list",2,{symbol:inv.candidates[0],minutes:1})).ok);
  const plans=(await mem.get("room")).plans;
  assert.equal(plans[0].at-plans[0].announced,60000);
  assert.ok((await control("cancelPlan",3,{plan:plans[0].id})).ok);
  assert.equal((await control("delist",4,{minutes:2,symbol:"DOGE"})).status,400);
  assert.ok((await control("delist",4,{minutes:2,symbol:"XRP"})).ok);
  const managed=await mem.get("room");
  assert.equal(managed.plans.length,1);assert.equal(managed.plans[0].kind,"delist");
  const ordinary=await (await apiCall("","peer")).json();
  assert.equal(ordinary.room.audit,undefined);assert.ok(ordinary.room.events.some(x=>x.text.includes("시험 공시")));
  managed.players[peer.userId].cash=1;managed.players[peer.userId].holdings={};await mem.put("room",managed);
  assert.ok((await control("bankruptcy",5)).ok);
  const restored=(await mem.get("room")).players[peer.userId];
  assert.equal(restored.out,false);assert.equal(restored.retries,1);
  assert.equal(restored.cash,managed.settings.startingCash);
  assert.equal((await control("bankruptcy",6)).status,409);
  assert.ok((await control("regime",6,{symbol:"alt"})).ok);
  assert.ok((await control("theme",7,{symbol:"밈",text:"시험 테마",amount:2})).ok);
  assert.ok((await control("regime",8,{symbol:"auto"})).ok);
  assert.equal((await apiCall("/chat","peer",{round,text:"  "})).status,400);
  const msg=await apiCall("/chat","peer",{round,text:"<b>hello</b>",name:"forged"});
  assert.equal((await msg.json()).item.name,peer.username);
  assert.equal((await apiCall("/chat","peer",{round,text:"again"})).status,429);
 }
 console.log("PASS: operator access, 30-seat public and private host, inventory isolation, real sweeps, anonymous flow, mark liquidation and audit");
}

{
 const store=new Storage(),desk=new GameRoom({storage:store},{});
 const send=async(action,identity,body={})=>{
  const r=await desk.fetch(new Request("https://do/"+action,{method:"POST",body:JSON.stringify({identity,...body})}));
  assert.ok(r.ok);return (await r.json()).room;
 };
 await send("create",host,{code:"A1B2C3",settings:{maxPlayers:5,allowLateJoin:true}});
 await send("join",peer);
 const market=await store.get("room"),price=market.coins[0].price;
 market.players.host.holdings.BTC=.1;
 await store.put("room",market);
 const pending=await send("order",host,{symbol:"BTC",side:"sell",quantity:.001,price});
 assert.equal(pending.coins[0].volume,0);
 const cross=await send("order",peer,{symbol:"BTC",side:"buy",quantity:.001,price});
 assert.deepEqual(cross.coins[0].activity,[.001,price*.001,0,0,0,0]);
 assert.equal(cross.fills.length,1);
 const state=await store.get("room");
 state.bots={bot:{userId:"bot",username:"bot",holdings:{BTC:1},cash:1000000,trades:0}};
 state.quotes=[{id:"q",userId:"bot",symbol:"BTC",side:"sell",price:price*.999,remaining:.001,createdAt:0}];
 await store.put("room",state);
 const mixed=await send("trade",peer,{symbol:"BTC",side:"buy",quantity:.001});
 assert.equal(mixed.coins[0].activity[0],.002);assert.equal(mixed.coins[0].activity[2],0);
 assert.equal(mixed.fills[0].source,"유저");assert.equal(mixed.fills.length,2);
 console.log("PASS: user spot, user cross, AI counterparty and futures totals");
}

// Real SQLite, isolated DO storage, no timers or real account data.
{
 const {DatabaseSync}=await import("node:sqlite");
 const db=new DatabaseSync(":memory:"),mem=new Storage();
 mem.sql={
  get databaseSize(){return db.prepare("PRAGMA page_count").get().page_count*4096},
  exec(sql,...params){return db.prepare(sql).all(...params.map(x=>x instanceof ArrayBuffer?new Uint8Array(x):x)).map(row=>({...row,data:row.data?.slice().buffer}))}
 };
 const market=new GameRoom({storage:mem},{});
 const call=async (api,action,body={})=>{
  const res=await api.fetch(new Request("https://do/"+action,{method:"POST",body:JSON.stringify({identity:host,...body})}));
  assert.equal(res.status,200,JSON.stringify(body));return res.json();
 };
 await call(market,"create",{settings:{duration:0},code:"BACAAA"});
 const state=await mem.get("room"),base=Date.UTC(2026,0,1,14,30,0);
 state.startedAt=base;state.history=[];state.bars={};state.coins=state.coins.slice(0,2);
 const coin=state.coins[0],symbol=coin.symbol;
 const times=[];
 for(let n=0;n<4320;n++){
  const t=base+n*1000+(n>=2300?3600000:0);
  times.push(t);
  coin.price=100+n%19;coin.volume=n*10;coin.spotUnits=n/2;
  sample(state,t);
  if(state.blocks?.length)await market.persist(state);
 }
 await market.persist(state);
 assert.ok(state.history.length<=240&&state.bars[symbol+"/1"].length<=20);
 assert.equal(state.blocks,undefined);
 const restarted=new GameRoom({storage:mem},{});
 for(const step of [1,5,15,60,180,300,600,1800,3600,86400]){
  const expected=new Map(),offset=step===86400?32400000:0;
  times.forEach((ms,n)=>{
   const stamp=Math.floor((ms+offset)/(step*1000))*step*1000-offset,v=100+n%19;
   const b=expected.get(stamp)||[stamp,v,v,v,v,0,0];
   b[2]=Math.max(v,b[2]);b[3]=Math.min(v,b[3]);b[4]=v;if(n){b[5]+=10;b[6]+=.5}
   expected.set(stamp,b);
  });
  let before=Number.MAX_SAFE_INTEGER;
  const seen=[];
  for(let i=0;i<60;i++){
   const page=await call(restarted,"state",{chart:symbol+"/s"+step,before});
   assert.ok(page.bars.length<=96);
   seen.unshift(...page.bars);
   if(!page.more)break;
   assert.ok(page.bars[0][0]<before);before=page.bars[0][0];
  }
  assert.equal(seen.length,expected.size,"count "+step);
  for(const b of seen)assert.deepEqual(b,expected.get(b[0]));
  assert.equal(new Set(seen.map(b=>b[0])).size,seen.length);
 }
 console.log("PASS: archived all intervals, SQLite reload, KST, idle gap, cursor boundaries",db.prepare("select count(*) blocks,sum(length(data)+length(offsets)) bytes from candle_log").get());
 await call(restarted,"reset");
 assert.equal(db.prepare("select count(*) n from sqlite_master where name='candle_log'").get().n,0);
 db.close();
}

{
 const effects={};
 for(const symbol of ["BTC","ETH","SOL","ARB","PEPE"])for(const amount of [100e6,200e6]){
  const store=new Storage(),game=new GameRoom({storage:store},{});
  const send=async(path,body)=>{const res=await game.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify({identity:host,...body})}));assert.ok(res.ok,await res.clone().text().then(x=>x.slice(0,64)));return res.json()};
  await send("create",{settings:{startingCash:100e6},code:"AABBBB"});
  const r=await store.get("room"),c=r.coins.find(x=>x.symbol===symbol);
  r.quotes=[];r.players.host.holdings[symbol]=amount/c.price;
  await store.put("room",r);
  const data=await send("trade",{symbol,side:"sell",quantity:amount/c.price});
  const curr=data.room.coins.find(x=>x.symbol===symbol);
  assert.ok(Math.abs(data.executed.quantity*c.price-amount)<.01);
  assert.ok(Math.abs(curr.volume-data.executed.total)<.01);
  assert.equal(data.room.history.at(-1).prices[symbol],curr.price);
  effects[symbol+amount]=+(100*(curr.price/c.price-1)).toFixed(4);
 }
 assert.ok(effects.BTC200000000<0&&effects.BTC200000000>-.2&&effects.PEPE200000000<effects.BTC200000000);
 console.log("Depth: 100m/200m KRW sells at 100m seed",effects);
 const market={...structuredClone(created),tick:1,players:{},events:[],orders:[],publicMarket:true,endsAt:null};
 exchangeEvents(market,1700000000000);
 assert.equal(market.plans.length,0);
 assert.ok(market.cycleStart>=122&&market.cycleStart<=482);
 market.tick=market.cycleStart;
 exchangeEvents(market,1700000000000);
 const delay=(market.plans[0].at-market.plans[0].announced)/15000;
 assert.ok(delay>=6&&delay<=16);
 const pending=market.plans[0].symbol;
 exchangeEvents(market,1700003600000);
 assert.ok(!market.coins.some(c=>c.symbol===pending));assert.equal(market.plans[0].at,1700003600000+(delay-1)*15000);
 for(let k=1;k<delay;k++)exchangeEvents(market,1700003600000+k*15000);
 assert.equal(market.coins.filter(c=>c.symbol===pending).length,1);
 market.tick=market.cycleStart+24+market.phase;market.review="BTC";exchangeEvents(market,1700003880000);assert.ok(!market.plans.some(p=>p.symbol==="BTC"));
 for(const sign of [-1,1]){
  const sim={coins:structuredClone(created.coins),players:{},orders:[],fills:[],events:[{id:"impact",impact:sign*.08,t:10000,text:"BTC · 모의 공시"}]};
  simulateTraders(sim,10000,"sideways");simulateTraders(sim,16000,"sideways");
  const wave=Object.values(sim.bots).filter(b=>b.lastWave==="impact");
  assert.ok(wave.length>=2);
  const orders=sim.fills.filter(f=>f.at===16000&&f.symbol==="BTC"&&wave.some(b=>b.userId===f.userId)&&f.side===(sign===1?"buy":"sell"));
  assert.ok(orders.length>0);
  console.log("News",sign,"responders",wave.length,"directional fills",orders.length);
 }
}

for(const symbol of ["BTC","DOT","ZIL","FIL"])for(const leverage of [20,100])for(const amount of (symbol==="BTC"&&leverage===100?[1e8,2e8,1e10,5e10]:[1e8,2e8])){
 const mem=new Storage(),desk=new GameRoom({storage:mem},{});
 const send=async(action,data={})=>{
  const response=await desk.fetch(new Request("https://do/"+action,{method:"POST",body:JSON.stringify({identity:host,...data})}));
  const body=await response.json();assert.equal(response.status,200,action+" "+body.error);return body;
 };
 await send("public",{policy:1});
 const r=await mem.get("room"),p=r.players.host;
 const capital=amount>=1e10?1e11:1e9,margin=amount>=1e10?amount/leverage:1e7;p.cash=capital;r.quotes=[];
 let c=r.coins.find(c=>c.symbol===symbol);
 if(!c){c={symbol,name:symbol,price:100,open:100,volume:0,change:0};r.coins.push(c)}
 const start=c.price,quantity=amount/start;
 await mem.put("room",r);
 let maxMove=0,last;
 for(let pass=0;pass<2;pass++)for(const side of ["long","short"]){
  const opened=await send("futures",{action:"open",symbol,margin,leverage,side});
  assert.equal(opened.remaining,0);assert.ok(Math.abs(opened.room.me.cash-(last??capital)+margin+margin*leverage*.0005)<.001);
  if(amount>=1e10&&!pass&&side==="long"){
   const book=opened.room.books.find(b=>b.symbol==="BTC");
   console.log("BTC bid depth",book.spot.reduce((v,[bid,p,q])=>v+bid*p*q,0),"notional",amount);
   assert.equal(opened.room.coins.find(c=>c.symbol===symbol).price,start);
  }
  const fill=await send("trade",{symbol,quantity,side:side==="long"?"buy":"sell"});
  assert.ok(fill.executed.remaining<1e-7);
  const quote=fill.room.coins.find(x=>x.symbol===symbol);
  maxMove=Math.max(maxMove,Math.abs(quote.price/start-1));
  assert.equal(fill.room.me.positions[0].price,start);
  const close=await send("futures",{action:"close",id:symbol+"/"+side,fraction:1});
  assert.equal(close.room.me.positions.length,0);assert.ok(close.receipt.profit<0);
  last=close.room.me.cash;
  if(side==="short"){
   const me=close.room.me,spot=me.spotResults[symbol],contracts=Object.values(me.contractResults);
   assert.equal(me.entries.length,2*(pass+1));
   assert.ok(!spot.missing&&contracts.every(x=>!x.missing));
   assert.ok(Math.abs(spot.net+contracts.reduce((n,x)=>n+x.net,0)-(last-capital))<.01,"net must reconcile to cash");
   assert.ok(Math.abs(spot.fees+contracts.reduce((n,x)=>n+x.fees,0)-me.fees)<.01,"fees counted once");
  }
 }
 assert.ok(last<capital&&maxMove<.01);
 console.log("cycle",symbol,leverage,amount,Math.round(last-capital),+(maxMove*100).toFixed(4));
}
{
 const r={status:"running",publicMarket:true,settings:{allowFutures:true},coins:[{symbol:"BTC",price:100}],players:{},fundingSeconds:465};
 for(const [id,side,margin] of [["a","long",1e7],["b","short",1e6]])r.players[id]={userId:id,positions:[{symbol:"BTC",entry:100,margin,leverage:10,side}]};
 fundPositions(r,1);
 const a=r.players.a.positions[0].carry,b=r.players.b.positions[0].carry;
 assert.ok(a<0&&b>0&&Math.abs(a+b+r.fundingReserve)<1e-7);
 fundPositions(r,100000000);assert.equal(r.players.a.positions[0].carry,a);
 r.players.b.positions[0].margin=2e7;r.fundingSeconds=465;fundPositions(r,100000001);
 assert.ok(r.players.a.positions[0].carry>a);
 console.log("PASS: funding sign, reserve and no idle catchup");
}
{
 const mem=new Storage(),desk=new GameRoom({storage:mem},{});
 const send=async(action,body={})=>{
  const res=await desk.fetch(new Request("https://do/"+action,{method:"POST",body:JSON.stringify({...body,identity:host})}));
  assert.equal(res.status,200,action);return res.json();
 };
 await send("public",{policy:1});
 const position=await send("futures",{action:"open",symbol:"BTC",side:"long",leverage:5,margin:1e5,limit:9e7});
 assert.equal(position.filled,0);
 const state=await mem.get("room"),c=state.coins[0];c.price=89e6;delete c.futuresDepth;
 await mem.put("room",state);
 const maker=await send("futures",{action:"open",symbol:"ETH",side:"short",leverage:2,margin:1e4});
 assert.equal(maker.room.me.positions.find(x=>x.symbol==="BTC").levels[0].fee,.0002);
 assert.equal(maker.room.me.fees,110);
 const r=await mem.get("room"),user=r.players.host;
 user.positions[0].take=90e6;r.coins[0].price=91e6;
 clearRisk(r);
 const settlement=user.settlements[0];
 assert.ok(Math.abs(settlement.cost-settlement.quantity*settlement.price*.0006)<1e-6);
 user.holdings.BTC=.001;user.avgCost.BTC=90e6;
 r.orders=[{id:"protect",userId:"host",symbol:"BTC",side:"sell",quantity:.001,remaining:.001,price:90e6,take:90e6,createdAt:1}];
 await desk.matchOrders(r);
 const sale=r.playerFills.host[0];
 assert.equal(sale.fee,sale.total*.0012);
 console.log("PASS: public resting/immediate futures, automatic exit and spot fees");
}

{
 const run=(kind)=>{
  const sim={tick:1,coins:structuredClone(created.coins),events:[],history:[],fills:[],orders:[],players:{},plans:kind?[{kind,symbol:"PEPE",announced:1000,at:91000,done:kind==="list"?1000:undefined}]:[]};
  let seed=173,buys=0,sells=0,related=0;
  try{
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   for(let i=1;i<=80;i++){
    simulateTraders(sim,i*1000,"sideways");
    for(const f of sim.fills)if(f.at===i*1000){
     if(f.symbol==="PEPE")f.side==="buy"?buys++:sells++;
     if(["DOGE","SHIB"].includes(f.symbol))related++;
    }
   }
  }finally{Math.random=rng}
  return {buys,sells,related};
 };
 const baseline=run(""),listing=run("list"),delist=run("delist");
 console.log("event fills",JSON.stringify({baseline,listing,delist}));
 for(const e of [listing,delist])assert.ok(e.buys>0&&e.sells>0&&e.buys+e.sells>baseline.buys+baseline.sells);
}

// Follow the actual room endpoints and active clock across a funded sweep.
for(const symbol of ["BTC","PEPE"])for(const side of ["buy","sell"]){
 const mem=new Storage(),desk=new GameRoom({storage:mem},{});
 async function send(action,data={}){
  const response=await desk.fetch(new Request("https://do/"+action,{method:"POST",body:JSON.stringify({identity:host,...data})}));
  const body=await response.json();assert.equal(response.status,200,action+" "+body.error);return body;
 }
 await send("public",{policy:1});
 const r=await mem.get("room"),p=r.players.host,price=r.coins.find(c=>c.symbol===symbol).price;
 p.cash=2e12;p.holdings[symbol]=1e12/price;p.avgCost={[symbol]:price};r.quotes=[];await mem.put("room",r);
 const opened=await send("futures",{action:"open",symbol,margin:5e9,leverage:100,side:side==="buy"?"long":"short"});
 assert.equal(opened.room.coins.find(c=>c.symbol===symbol).price,price);
 const levels=opened.room.books.find(b=>b.symbol===symbol).spot;
 const depth=[.001,.01].map(gap=>[1,0].map(bid=>Math.round(levels.reduce((v,[flag,px,q])=>v+(+flag===bid&&Math.abs(px/price-1)<=gap+1e-10?px*q:0),0)/1e8)));
 const d=await send("trade",{symbol,quantity:Math.min(1e13,5e11/price),side});
 const pct=x=>+((x/price-1)*100).toFixed(5);
 const path=[pct(d.room.coins.find(c=>c.symbol===symbol).price)];
 assert.equal(d.room.me.positions[0].price,price);
 const clock=Date.now,random=Math.random,t=clock()+1000,ws={bufferedAmount:0,send(){},close(){}};
 desk.working=await mem.get("room");desk.watchers.add(ws);desk.leases.set(ws,{id:"host",until:t+18000,symbol});
 let s=4729;const ai={buy:0,sell:0};
 try{
  Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<14;i++){
   Date.now=()=>t+i*800;await desk.pulse();
   const coin=desk.working.coins.find(c=>c.symbol===symbol);path.push(pct(coin.price));
   for(const f of desk.working.fills)if(f.at===Date.now()&&f.symbol===symbol&&f.source==="AI")ai[f.side]+=f.total;
  }
 }finally{Date.now=clock;Math.random=random}
 const pos=opened.room.me.positions[0];
 console.log("sweep",symbol,side,JSON.stringify({depth,entry:pos.entry,pnl:pos.pnl,mark:pos.price,won:d.executed.total,vwap:pct(d.executed.price),path,ai}));
 assert.ok(path[0]*(side==="buy"?1:-1)>0);
 if(symbol==="BTC"){assert.ok(path[1]/path[0]>.25);assert.ok(d.executed.remaining<1e-7)}
 else assert.ok(d.executed.remaining>0);
}
