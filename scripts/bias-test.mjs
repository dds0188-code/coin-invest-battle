import {DatabaseSync} from "node:sqlite";
// Offline accelerated game clock. No external storage or production room.
import assert from "node:assert/strict";
import {GameRoom} from "../src/index.ts";

const avg=x=>x.reduce((a,b)=>a+b,0)/x.length;
const corr=(a,b)=>{let x=avg(a),y=avg(b);return avg(a.map((v,i)=>(v-x)*(b[i]-y)))/Math.sqrt(avg(a.map(v=>(v-x)**2))*avg(b.map(v=>(v-y)**2)))};
// node --experimental-strip-types scripts/bias-test.mjs sideways 119 227 683
// Retain initial symbols at last settlement even when removed. Correlate 5-minute log returns.
const seeds=process.argv.slice(3).map(Number);
for(const seed of seeds.length?seeds:[119,227,683]){
 const mode="public",state=process.argv[2]||"sideways";
  let n=seed,t=1800000000000;
  Date.now=()=>t;
  Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  const sql=new DatabaseSync(":memory:");
  const db=new Map(),storage={sql:{databaseSize:0,exec(query,...params){sql.prepare(query).run(...params)}},async get(k){return db.get(k)},async put(k,v){db.set(k,v)},async setAlarm(){}};
  const game=new GameRoom({storage},{});
  const identity={userId:"test",username:"tester"};
  const response=await game.fetch(new Request("https://do/"+(mode==="public"?"public":"create"),{method:"POST",body:JSON.stringify({identity,policy:1,code:"ABCDEF",settings:{duration:1800,allowFutures:true}})}));
  assert.equal(response.status,200);
  const room=game.working=db.get("room"),ws={bufferedAmount:0,send(){},close(){}};
  game.watchers.add(ws);game.leases.set(ws,{id:"test",until:t+2e7,symbol:"BTC"});

 if(state!=="auto")room.manualRegime=state;
 const initial=room.coins.slice(),logs=initial.map(()=>[]),last=initial.map(c=>c.price);
 let pulse=0,alarm=0,buy=0,sell=0;
 function account(){
  for(const f of room.fills){
   if(f.at!==t)break;
   if(f.source==="AI"){if(f.side==="buy")buy+=f.total;else sell+=f.total}
  }
 }
 for(let k=1;k<=480;k++){
  const base=t,a=initial.map(c=>c.price);
  for(let j=1;j<=18;j++){t=base+j*800;await game.pulse();account()}
  const b=initial.map(c=>c.price);
  t=base+15000;await game.alarm();account();
  pulse+=avg(b.map((v,i)=>Math.log(v/a[i])));alarm+=avg(b.map((v,i)=>Math.log(initial[i].price/v)));
  if(k%20===0)initial.forEach((c,i)=>{logs[i].push(Math.log(c.price/last[i]));last[i]=c.price});
  if(k%240===0){
   const ret=logs.map(l=>Math.exp(l.reduce((a,b)=>a+b))-1);
   assert.ok(ret.every(Number.isFinite)&&buy>0&&sell>0);
   assert.ok(Object.values(room.bots).every(b=>b.cash>=-1e-6&&Object.values(b.holdings).every(q=>q>=0)));
   console.log(JSON.stringify({state,seed,h:k/240,ret:avg(ret)*100,up:ret.filter(x=>x>0).length/ret.length*100,bc:avg(logs.slice(1).map(l=>corr(logs[0],l)).filter(Number.isFinite)),pulse:pulse*100,alarm:alarm*100,net:100*(buy-sell)/(buy+sell),turn:(buy+sell)/1e12,median:100*ret.slice().sort((a,b)=>a-b)[Math.floor(ret.length/2)],gone:initial.filter(c=>!room.coins.includes(c)).length}))
  }
 }
 sql.close()
}
