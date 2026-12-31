import assert from 'node:assert/strict'
import {GameRoom,clearRisk,fundPositions} from '../src/index.ts'
const db=new Map(),storage={async get(k){return structuredClone(db.get(k))},async put(k,v){db.set(k,structuredClone(v))},async setAlarm(){}}
const g=new GameRoom({storage},{})
const send=async (path,data={},ok=true,id='a')=>{
 const r=await g.fetch(new Request('https://do/'+path,{method:'POST',body:JSON.stringify({...data,identity:{userId:id,username:id}})}))
 const d=await r.json();assert.equal(r.ok,ok,JSON.stringify(d.error||path));return d.room
}
for(const id of ['a','b'])await send('public',{policy:1},true,id)
const open=(symbol,side,mode='cross')=>({action:'open',margin:1e6,leverage:20,mode,symbol,side,requestId:crypto.randomUUID()})
const buy=open('BTC','long')
await send('futures',buy)
await send('futures',buy,false)
await send('futures',open('BTC','long','isolated'),false)
await send('futures',open('ETH','short'))
let s=await send('futures',open('SOL','long','isolated'))
assert.ok(s.me.positions.length===3&&s.me.crossRisk.headroom>0)
const close={action:'close',id:'BTC/long',fraction:.5,requestId:crypto.randomUUID()}
s=await send('futures',close)
assert.equal(s.me.positions.find(x=>x.symbol==='BTC').margin,5e5)
await send('futures',close,false)
const r=db.get('room'),p=r.players.a
r.fundingSeconds=479;r.tick=9
fundPositions(r,Date.now());const fees=r.fundingReserve;fundPositions(r,Date.now());assert.equal(r.fundingReserve,fees)
assert.ok(p.fundingLog.some(l=>l.cross))
const reserve=1e6
r.orders.push({userId:'a',price:reserve/1.001,remaining:1,side:'buy'})
const btc=r.coins.find(x=>x.symbol==='BTC'),eth=r.coins.find(x=>x.symbol==='ETH')
btc.index=btc.price*.7
clearRisk(r)
assert.equal(p.positions.length,3)
s=await g.publicRoom(r,'a')
assert.ok(s.me.availableCash<p.cash-reserve-1e6)
eth.index=eth.price*2
clearRisk(r)
assert.equal(p.positions.length,1);assert.equal(p.positions[0].symbol,'SOL')
assert.ok(Math.abs(p.cash-reserve)<.01);assert.equal(p.liquidations,2)
const balance=p.cash;clearRisk(r);assert.equal(p.cash,balance);assert.equal(r.players.b.cash,1e7)
console.log('PASS cross',balance,p.liquidations,fees)
