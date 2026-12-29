import {DatabaseSync} from "node:sqlite";
// Offline accelerated game clock. No external storage or production room.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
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
for(const seed of [119,227,683,311,849,1337]){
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
  const room=game.working=db.get("room"),ws={bufferedAmount:0,send(){},close(){}};
  game.watchers.add(ws);game.leases.set(ws,{id:"test",until:t+1e9,symbol:"BTC"});

 const initial=room.coins.slice(),logs=initial.map(()=>[]),last=initial.map(c=>c.price);
 let bear=0,cool=0,split=0,up=0;
 for(let k=1;k<=1920;k++){
  const base=t;
  for(let j=1;j<=18;j++){t=base+j*800;await game.pulse()}
  t=base+15000;await game.alarm();
  bear+=+(room.regime==='bear');cool+=+(room.season.phase==='조정');
  if(k%20===0){
   const alive=initial.filter(c=>room.coins.includes(c));
   initial.forEach((c,i)=>{logs[i].push(Math.log(c.price/last[i]));last[i]=c.price});
   if(logs[0].at(-1)>0){up++;split+=avg(alive.slice(1).map(c=>+(logs[initial.indexOf(c)].at(-1)<0)))}
   if([240,960,1920].includes(k)){
    const series=alive.map(c=>logs[initial.indexOf(c)]),r=series.map(l=>Math.exp(l.reduce((a,b)=>a+b))-1);
    assert.ok(r.every(Number.isFinite)&&room.tick===k);
    console.log(JSON.stringify({seed,h:k/240,n:r.length,mean:avg(r),green:avg(r.map(x=>+(x>0))),spread:Math.sqrt(avg(r.map(x=>(x-avg(r))**2))),corr:avg(series.slice(1).map(l=>corr(series[0],l))),split:split/up,bear:bear/k,cool:cool/k,buy:vol[0]/(vol[0]+vol[1])}))
   }
  }
 }
 sql.close();
}
Date.now=realNow;Math.random=random;
