import assert from 'node:assert/strict'
import {GameRoom} from '../src/index.ts'
const db=new Map(),storage={async get(k){return structuredClone(db.get(k))},async put(k,v){db.set(k,structuredClone(v))},async setAlarm(){}}
let game=new GameRoom({storage},{})
const identity={userId:'fixture',username:'fixture'}
async function send(path,data={},ok=true){
 const res=await game.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify({identity,...data})}))
 const d=await res.json()
 assert.equal(res.ok,ok,path+" "+d.error)
 return d.room
}
let r=await send('public',{policy:1})
const post=(action,i,qty=1,limit=0)=>({action,i,qty,limit,seq:r.me.port?.seq||0,attempt:0,cycle:r.economy.cycle})
const op=async(...args)=>{r=await send('economy',post(...args));assert.equal(r.leaderboard[0].total,r.me.total)}
const base=r.me.cash
const first=post('buy',0,2)
const results=await Promise.all([send('economy',first),send('economy',first,false)])
r=results[0]
const price=r.economy.quotes[0].ask[0][0]
assert.equal(r.me.cash,base-price*2-Math.ceil(price*2/1000))
await send('economy',post('sell',0,3),false)
await op('sell',0,2)
assert.equal(r.me.port.units[0],0)
db.get('room').players.fixture.cash=10000000000;game=new GameRoom({storage},{});r=await send('state')
const before=r.me.cash
await op('buy',7,100,1200)
assert.equal(r.me.total,before)
assert.equal(r.me.cash,before-120120)
await op('cancel',r.me.port.orders[0].id)
assert.equal(r.me.cash,before)
await op('take',0)
r=await send('economy',{...post('buyLot',5),lot:1,rev:r.city.rev,price:6486750000})
await op('borrow',0,50000)
assert.equal(r.me.total,before)
await send('economy',post('draw',0,180000),false)
await op('repay',0,50000)
await op('fund',0,50000)
await op('draw',0,50000)
assert.equal(r.me.total,before)
await send('economy',post('draw',0,99999999),false)
game=new GameRoom({storage},{})
r=await send('state')
assert.equal(r.me.port.sites.length,2)
await op('buy',7,3,1250)
const state=db.get('room')
state.economy.quotes[7].ref=1100;state.economy.quotes[7].price=1100
for(let t=0;t<20;t++)await game.alarm()
r=await send('state')
assert.equal(r.me.port.units[7],3)
for(const item of r.me.port.sites){
 assert.equal(item.due,40)
 assert.equal(item.net,item.income-item.cost)
 assert.equal(item.fund,Math.ceil(item.basis*.05)+item.net)
}
assert.equal(r.me.total,r.me.cash+r.me.ecoMark)
await op('sellSite',0)
r=await send('economy',{...post('sellSite',5),lot:1})
await op('sell',7,3)
assert.equal(r.me.total,r.me.cash)
await send("economy",{...post('take',3),identity:{userId:"unknown"}},false)
// Reuse one stored market across scenarios so unrelated randomness cancels.
await op('take',0)
await op('take',1)
await op('take',2)
const snapshot=structuredClone(db.get('room'))
const random=Math.random
async function scenario(oil,yen){
 const fixture=structuredClone(snapshot)
 for(const item of fixture.players.fixture.port.sites)item.due=fixture.economy.cycle+1
 for(const [i,ratio] of [[0,oil],[8,yen]]){
  const q=fixture.economy.quotes[i];q.ref=q.price=Math.round(q.ref*ratio)
 }
 db.set('room',fixture);game=new GameRoom({storage},{})
 Math.random=()=>.53
 try{await game.alarm()}finally{Math.random=random}
 return db.get('room').players.fixture.port.sites.map(s=>s.net)
}
const normal=await scenario(1,1),stress=await scenario(1.4,1.3)
assert.ok(stress[0]>normal[0]&&stress[1]<normal[1]&&stress[2]<normal[2])
console.log('normal vs oil +40%, yen +30%',normal,stress)
const cycle=db.get('room').economy.cycle
await new GameRoom({storage},{GAME:{}}).alarm()
assert.equal(db.get('room').economy.cycle,cycle)
db.get('room').publicMarket=false
await send('economy',post('take',0),false)
console.log("Public economy ledger, recovery, reservations, concurrent replay and permissions OK")
