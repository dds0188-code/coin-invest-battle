import {DatabaseSync} from "node:sqlite";
// Offline accelerated game clock. No external storage or production room.
import assert from "node:assert/strict";
import {GameRoom} from "../src/index.ts";
const realNow=Date.now,random=Math.random;
try{
 for(const [seed,mode] of [[119,"public"],[227,"public"],[683,"public"],[914,"code"]]){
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
  const paths=[],phases=new Set(),themes=new Set(),hours=[];
  const prices=()=>["BTC","ETH","DOGE"].map(symbol=>+(room.coins.find(c=>c.symbol===symbol).price).toFixed(4));
  const start=prices();let high=start[0],low=high;
  for(let step=0;step<(mode==="public"?960:119);step++){
   const prior=prices();
   const base=t;
   for(let j=1;j<=18;j++){t=base+j*800;await game.pulse()}
   t=base+15000;await game.alarm();
   const [btc]=prices();low=Math.min(low,btc);high=Math.max(high,btc);
   assert.ok(room.coins.every(c=>Number.isFinite(c.price)&&c.price>0&&c.index>0));
   if(room.season.start===step)paths.push({state:room.regime,min:0,from:prior[0]});
   const leg=paths.at(-1);leg.min+=.25;leg.return=+((btc/leg.from-1)*100).toFixed(2);
   phases.add(room.season.phase);themes.add(room.theme);
   if(step%240===239)hours.push(prices());
  }
  assert.ok(paths.length>=2&&themes.size>1&&phases.size>1);
  assert.equal(room.coins.find(c=>c.symbol==="BTC").open,start[0]);
  sql.close();console.log(JSON.stringify({seed,mode,paths,hours,low,high,themes:[...themes],phases:[...phases]}));
 }
}finally{Date.now=realNow;Math.random=random}
