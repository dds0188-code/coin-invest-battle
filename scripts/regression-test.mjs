import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { GameRoom } from "../src/index.ts";

class Storage {
  data=new Map();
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
  // Neutral 80 per-coin draws, followed by a deliberately negative news event.
  Math.random=()=>{calls++;return calls<=80?0.5:calls===81?0.01:calls===82?0.01:calls===83?0.1:0.5};
  await game.alarm();
}finally{Math.random=rng}
const market=await result("state",host);
assert.equal(market.events[0].sentiment,"negative");
assert.ok(market.coins.filter(c=>c.price<created.coins.find(x=>x.symbol===c.symbol).price).length>=6,"negative news must spill negatively into five peers");
assert.ok(market.coins.every(c=>c.volume>=0&&c.volume<1e9),"tick turnover must be realistic across price units");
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
const mk=id=>({id,value:({quantity:"0.01",ordertype:"limit",limitprice:"50000000",coinsort:"default",coinsearch:""})[id]||"",innerHTML:"",textContent:"",classList:{toggle(){},add(){},remove(){}},getContext:()=>({setTransform(){},clearRect(){},fillText(){},beginPath(){},stroke(){},moveTo(){},lineTo(){},fillRect(){}}),clientWidth:350,clientHeight:160});
const get=id=>{if(!elements.has(id))elements.set(id,mk(id));return elements.get(id)};
const context=vm.createContext({document:{getElementById:get,querySelectorAll:()=>[],addEventListener(){},hidden:false},window:{addEventListener(){}},localStorage:{getItem:()=>null},setInterval(){},setTimeout(){},clearInterval(){},devicePixelRatio:1,console,Intl,URL});
vm.runInContext(script,context);
context.snapshot={...order,orders:[{symbol:"BTC",side:"buy",price:50000000,remaining:.01},{symbol:"BTC",side:"sell",price:100000000,remaining:.01}]};
vm.runInContext("room=snapshot;user={id:'host'};render()",context);
assert.match(get("estimate").textContent,/500,000원/);
assert.equal(get("orderbadge").textContent,"지정가");
assert.match(get("orderbook").innerHTML,/매수 BTC/);
assert.match(get("orderbook").innerHTML,/매도 BTC/);
assert.doesNotMatch(get("orderbook").innerHTML,/undefined/);
get("limitprice").value="60000000";
vm.runInContext("updateOrder()",context);
assert.match(get("estimate").textContent,/600,000원/);
get("quantity").value="100";
vm.runInContext("updateOrder()",context);
assert.equal(get("submittrade").disabled,true);
console.log("PASS: market volume, negative news spill, private state access, reservation, limit estimate, order book, oversized order lock");
