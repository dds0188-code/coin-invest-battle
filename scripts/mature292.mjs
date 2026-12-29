import {DatabaseSync} from "node:sqlite";
// Offline regression with synthetic funded accounts only. Node 24.
// Pass the previous engine path relative to scripts/ and "warm" first, then
// run with the previous and current engine paths without "warm".
// The generated scratch files contain no production room data.
// The equal-weight basket retains delisted assets at their last quote.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";
// Observe actual matched notional without adding counters to live sessions.
const source=readFileSync(new URL(process.argv[2]||"../src/index.ts",import.meta.url),"utf8");
const marker="used.set(key,spent+total);";
assert.equal(source.split(marker).length,2);
const js=stripTypeScriptTypes(source.replace(marker,"globalThis.vol[buy?0:1]+=total;"+marker));
const {GameRoom}=await import("data:text/javascript;base64,"+Buffer.from(js).toString("base64"));
const realNow=Date.now,random=Math.random;
const avg=x=>x.reduce((a,b)=>a+b,0)/x.length;
const corr=(a,b)=>{let x=avg(a),y=avg(b);return avg(a.map((v,i)=>(v-x)*(b[i]-y)))/Math.sqrt(avg(a.map(v=>(v-x)**2))*avg(b.map(v=>(v-y)**2)))};
for(const seed of [119,227,683,311]){
 const mode='public';globalThis.vol=[0,0];
  let n=seed,t=1800000000000;
  Date.now=()=>t;
  Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  const sql=new DatabaseSync(":memory:");
  const db=new Map(),storage={sql:{databaseSize:0,exec(query,...params){sql.prepare(query).run(...params)}},async get(k){return db.get(k)},async put(k,v){db.set(k,v)},async setAlarm(){}};
  const game=new GameRoom({storage},{});
  const identity={userId:"test",username:"tester"};
  const response=await game.fetch(new Request("https://do/"+(mode==="public"?"public":"create"),{method:"POST",body:JSON.stringify({identity,policy:1,code:"ABCDEF",settings:{duration:1800,allowFutures:true}})}));
  assert.equal(response.status,200);
  let room=game.working=db.get("room"),ws={bufferedAmount:0,send(){},close(){}};
  game.watchers.add(ws);game.leases.set(ws,{id:"test",until:t+1e9,symbol:"BTC"});


 // Seed a mature, funded market, then fork identical snapshots for old/new runs.
 const warm=process.argv[3]==="warm";
 const file=new URL("./node_modules/.cache-mature-"+seed+".json",new URL("../",import.meta.url));
 if(warm)room.manualRegime="bull";
 else{
   const saved=JSON.parse(readFileSync(file));
   t=saved.t;n=saved.n;room=game.working=saved.room;db.set("room",room);
   delete room.manualRegime;
   delete room.archived; // fresh in-memory SQL store for the fork
 }
 const initial=room.coins.slice(),start=initial.map(c=>c.price),last=start.slice();
 let high=1,dd=0,bear=0,cool=0,split=0,up=0,risk=0;
 const index=()=>Math.exp(avg(initial.map((c,i)=>Math.log(c.price/start[i]))));
 const count=warm?960:2880;
 const begin=room.tick||0;
 for(let k=1;k<=count;k++){
  const base=t;
  for(let j=1;j<=18;j++){t=base+j*800;await game.pulse()}
  t=base+15000;await game.alarm();
  bear+=+(room.regime==='bear');cool+=+(room.season.phase==='조정');risk+=+(room.season.phase==='위험 회피');
  if(k%20===0){
   const idx=index();high=Math.max(high,idx);dd=Math.min(dd,idx/high-1);
   if(initial[0].price>last[0]){up++;split+=avg(initial.slice(1).map((c,i)=>+(c.price<last[i+1])))}
   initial.forEach((c,i)=>last[i]=c.price)
   assert.ok(Number.isFinite(idx)&&room.tick===begin+k)
   if([240,960,2880].includes(k))console.log(JSON.stringify({seed,h:k/240,ret:idx-1,dd,green:avg(initial.map((c,i)=>+(c.price>start[i]))),bear:bear/k,cool:cool/k,risk:risk/k,split:split/up,buy:vol[0]/(vol[0]+vol[1])}))
  }
 }
 if(warm)writeFileSync(file,JSON.stringify({room,t,n}));
 sql.close();
}
Date.now=realNow;Math.random=random;
