import assert from 'node:assert/strict'
import {GameRoom} from '../src/index.ts'
const db=new Map(),storage={async get(k){return structuredClone(db.get(k))},async put(k,v){db.set(k,structuredClone(v))},async setAlarm(){}}
let game=new GameRoom({storage},{})
const user=i=>({userId:'user-'+i,username:'person-'+i})
async function send(i,path,payload={},fail=false){
 const res=await game.fetch(new Request("https://do/"+path,{method:"POST",body:JSON.stringify({...payload,identity:user(i)})}))
 const d=await res.json()
 assert.equal(res.ok,!fail,path+' '+d.error)
 return d.room
}
const get=i=>send(i,'state')
for(let i=0;i<3;i++)await send(i,'public',{policy:1})
const state=db.get('room')
delete state.city
for(const p of Object.values(state.players)){
 p.port={units:Array(10).fill(0),basis:Array(10).fill(0),orders:[],log:[],seq:0,sites:[{i:5,basis:1400000,fund:88000,value:1500000,factor:1,debt:200000,due:20,policy:0,net:0,vacancy:0,income:0,cost:0}]}
 p.ecoMark=1388000
}
const initial=await get(0)
assert.equal(initial.me.total,11388000)
assert.deepEqual(initial.city.owned.map(x=>x[0]),[145,146,147])
assert.ok(!JSON.stringify(initial.city).includes('user-'))
assert.equal(initial.me.port.sites[0].debt,200000)
game=new GameRoom({storage},{})
assert.deepEqual((await get(0)).city,initial.city)
const form=(r,action,lot,price)=>({action,lot,price,seq:r.me.port.seq,rev:r.city.rev,cycle:r.economy.cycle,attempt:0})
const list=form(initial,'listLot',145,1500000)
await send(1,'economy',list,true)
await send(0,'economy',list)
const first=form(await get(1),'buyLot',145,1500000)
await send(0,'economy',form(await get(0),'listLot',145,1550000))
await send(1,'economy',first,true)
const bid=form(await get(1),'buyLot',145,1550000)
await Promise.all([send(1,'economy',bid),send(2,'economy',bid,true)])
await send(1,'economy',bid,true)
const a=await get(0),b=await get(1),c=await get(2)
assert.equal(a.me.cash,10000000+1519000+88000-200000)
assert.equal(b.me.cash,8375000)
assert.equal(c.me.total,11388000)
assert.equal(b.me.port.sites.length,2)
assert.equal(b.city.owned.filter(x=>x[0]===145).length,1)
assert.equal(a.me.total+b.me.total,2*11388000-31000)
assert.equal(b.city.owned.find(x=>x[0]===145)[3],user(1).username)
await send(0,'economy',{...form(a,'take',1,0),i:5},true)
const price=Math.round(a.economy.offers[5]*1.13)
await Promise.all([send(0,'economy',form(a,'buyLot',1,price)),send(2,'economy',form(c,'buyLot',1,price),true)])
assert.equal((await get(2)).city.owned.filter(x=>x[0]===1).length,1)
console.log('City titles: legacy migration, replay, competing purchases, price revision, cash/debt conservation OK')
