import {GameRoom} from '../src/index.ts'
import assert from 'node:assert/strict'
const db=new Map(),storage={async get(k){return structuredClone(db.get(k))},async put(k,v){db.set(k,structuredClone(v))},async setAlarm(){}}
let game=new GameRoom({storage},{})
async function send(id,path,data={},ok=true){
 const r=await game.fetch(new Request('https://fixture/'+path,{method:'POST',body:JSON.stringify({...data,identity:{userId:id,username:id}})}))
 const d=await r.json()
 assert.equal(r.ok,ok,path+' '+data.action+' '+d.error)
 return d.room
}
for(const id of ['buyer','seller','other'])await send(id,'public',{policy:1})
const reset=()=>game=new GameRoom({storage},{})
for(const p of Object.values(db.get('room').players))p.cash=5e11
reset()
const state=id=>send(id,'state')
let n=(await state('buyer')).city.plots
const q=async (id,action,extra={})=>{
 const {city:c,me,economy:e}=await state(id)
 const x=c.owned.find(v=>v[0]===n),s=me.port?.sites.find(v=>v.lot===n)
 const value=x?.[6]??c.vacant?.[n]?.value??c.rawLots?.[n]?.value
 return {lot:n,action,i:x?.[1]??6,price:value,town:!['sellSite','buyLot'].includes(action),attempt:0,rev:c.rev,seq:me.port?.seq||0,cycle:e.cycle,guard:{version:c.versions?.[n]||0,nonce:c.nonce,cash:Math.floor(me.cash),terms:JSON.stringify(c.blocks[n]??null),owner:x?.[3]||'',value,fund:s?.fund,debt:s?.debt},...extra}
}
const run=(id,d,ok)=>send(id,'economy',d,ok)
const advance=async k=>{while(k--)await game.alarm()}
const clip=e=>Math.max(.9,Math.min(1.4,.5+.5*e.quotes[4].ref/14200))
const e=(await state('seller')).economy
const v=Math.round(e.offers[6]*.8*4200)
const cost=Math.ceil(v*(.4+.68*clip(e)))+Math.ceil(v*.05)
const req=await q('seller','develop',{kind:6,cost})
await Promise.all([run('seller',req),run('other',await q('other','develop',{kind:6,cost}),false)])
await run('seller',req,false)
await run('seller',await q('seller','sellSite'),false)
await advance(60)
const before=await state('seller'),site=before.me.port.sites[0]
assert.ok(!before.city.blocks[n]?.build)
const sale=await q('seller','sellSite')
db.get('room').city.rev++;db.get('room').economy.cycle++;db.get('room').players.seller.port.seq++;reset()
const sold=await run('seller',sale)
assert.equal(sold.me.cash,before.me.cash+Math.floor(site.value*.98)+site.fund)
reset()
const listing=(await state('buyer')).city.vacant[n]
for(const k of ['value','wear','built','i','factor'])assert.equal(listing[k],site[k])
await run('other',await q('other','develop',{kind:6,cost}),false)
const purchase=await q('buyer','buyLot')
const [owned]=await Promise.all([run('buyer',purchase),run('other',await q('other','buyLot'),false)])
assert.equal(owned.me.cash,5e11-listing.value-Math.ceil(listing.value*.05))
const demolition={cost:Math.ceil(listing.value*.025),confirm:true}
await run('other',await q('other','demolish',demolition),false)
await run('buyer',await q('buyer','demolish',{...demolition,confirm:false}),false)
const bare=await run('buyer',await q('buyer','demolish',demolition))
const land=bare.me.port.sites[0]
assert.ok(land.land&&bare.city.structures[n].land)
assert.equal(land.value,Math.round(listing.value*.4))
assert.equal(bare.me.cash,owned.me.cash-demolition.cost)
await run('buyer',await q('buyer','openShop',{kind:1,name:'test'}),false)
const build=Math.ceil(Math.ceil(land.value*1.5)*clip(bare.economy))
const again=await q('buyer','rebuild',{kind:5,cost:build,confirm:true})
const started=await run('buyer',again)
await run('buyer',again,false)
assert.equal(started.me.cash,bare.me.cash-build)
reset();await advance(40)
const last=await state('buyer')
assert.equal(last.me.port.sites[0].i,5)
assert.ok(!last.city.blocks[n]?.build&&last.city.structures[n].custom)
console.log('PASS site',n,listing.value,land.value,build,last.me.port.sites[0].value)

// Isolated pre-metro gap, one sleeping title and the first undeveloped plot.
const raw=db.get('room')
raw.city.plots=147;raw.city.metro=159;raw.city.next=591
raw.city.sleep['sleeper']=[146]
for(const p of Object.values(raw.players))if(p.port)p.port.sites=[]
raw.city.blocks={};raw.city.vacant={}
reset()
assert.ok(!(await state('buyer')).city.rawLots[146])
for(n of [145,147]){
 const initial=await state('buyer'),land=initial.city.rawLots[n]
 const cost=land.value+Math.ceil(land.value*.05)
 const buy=await q('buyer','acquireLand',{cost,confirm:true})
 const rival=await q('other','acquireLand',{cost,confirm:true})
 await Promise.all([run('buyer',buy),run('other',rival,false)])
 await run('buyer',buy,false);reset()
 const owned=await state('buyer')
 assert.equal(owned.me.cash,initial.me.cash-cost)
 assert.ok(owned.city.structures[n].land)
 const expense=Math.ceil(Math.ceil(land.value*1.5)*clip(owned.economy))
 const build=await q('buyer','rebuild',{confirm:true,kind:5,cost:expense})
 await run('buyer',build);await run('buyer',build,false)
 assert.equal((await state('buyer')).me.cash,owned.me.cash-expense)
 await advance(40);reset()
 const built=await state('buyer')
 assert.ok(built.city.structures[n].custom&&!built.city.blocks[n]?.build)
 console.log('land + rebuild',n,cost,expense)
}
const owner=await state('buyer'),site2=owner.me.port.sites.find(s=>s.lot===n)
const bond=Math.ceil(site2.value*.31)
await run('buyer',await q('buyer','offerLease',{deposit:bond,rent:0,term:3}))
await run('other',await q('other','applyLease'))
const balance=(await state('other')).me.cash
await run('buyer',await q('buyer','approveLease',{index:0}))
assert.equal((await state('other')).me.cash,balance-bond)
await advance(20);reset()
assert.equal((await state('buyer')).me.port.rents.find(x=>x.kind==='전세').cash,0)
await run('other',await q('other','moveOut'))
assert.equal((await state('other')).me.cash,balance)
console.log('deposit return',bond)
