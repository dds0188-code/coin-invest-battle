import assert from 'node:assert/strict'
import {GameRoom} from '../src/index.ts'
const db=new Map(),candles=new Map(),storage={sql:{databaseSize:0,exec(query,id,offsets,data){if(query.startsWith("CREATE TABLE"))return;assert.match(query,/^INSERT OR REPLACE INTO candle_log/);candles.set(id,{offsets,data})}},async get(k){return structuredClone(db.get(k))},async put(k,v){db.set(k,structuredClone(v))},async setAlarm(){}}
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
const form=(r,action,lot,price)=>({action,lot,price,seq:r.me.port?.seq||0,rev:r.city.rev,cycle:r.economy.cycle,attempt:0})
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
const act=async(i,action,lot,extra={},fail=false)=>{
 const v=await get(i)
 return send(i,'economy',{...form(v,action,lot),town:true,...extra},fail)
}
const listLot=async(i,action,n,price)=>send(i,'economy',form(await get(i),action,n,price))
const buyer=await listLot(0,'buyLot',25,Math.round((await get(0)).economy.offers[6]*.99))
const v=buyer.me.port.sites.find(s=>s.lot===25).value
await act(0,'offerLease',25,{deposit:500000,rent:5000,term:3})
const start=(await get(2)).me
await act(2,'applyLease',25)
await act(1,'approveLease',25,{index:0},true)
await act(0,'approveLease',25,{index:0})
const renter=(await get(2)).me
assert.equal(renter.total,start.total);assert.equal(renter.cash,start.cash-500000)
await act(2,'openShop',25,{kind:0,name:"커피 25"})
await act(2,'recruit',25,{part:true,wage:3000})
await act(1,'applyJob',25)
await act(2,'hire',25,{index:0})
await act(0,'openShop',25,{name:"무단",kind:0},true)
await listLot(0,'listLot',25,v)
await listLot(1,'buyLot',25,v)
game=new GameRoom({storage},{})
const loaded=await get(0)
assert.equal(loaded.city.blocks[25].lease.tenant,user(2).username)
assert.equal(loaded.city.blocks[25].store.job.worker,user(1).username)
assert.ok(!JSON.stringify(loaded.city).includes("user-"))
assert.equal(loaded.city.blocks[25].store.stock,undefined)
const prior=(await get(1)).me.cash
for(let i=0;i<20;i++)await game.alarm()
assert.equal((await get(1)).me.cash,prior+8000)
assert.equal((await get(2)).city.blocks[25].lease.left,2)
await act(2,'renew',25);await act(1,'extend',25)
await act(1,'endJob',25)
await act(2,'closeShop',25)
const beforeReturn=(await get(2)).me.cash
await act(2,'moveOut',25)
assert.equal((await get(2)).me.cash,beforeReturn+500000)
await act(2,'moveOut',25,{},true)
console.log("Lease consent, succession, retail, hiring, pay, renewal, deposit return OK")
await act(1,'openShop',25,{kind:0,name:'테스트점'})
await send(1,'economy',{...form(await get(1),'buy',25),i:7,qty:20,limit:0})
await act(1,'produce',25)
const made=await get(1)
assert.equal(made.me.port.units[7],0)
assert.equal(made.city.blocks[25].store.stock,60)
await act(1,'produce',25,{},true)
await act(1,'recruit',25,{part:true,wage:2400})
await act(1,'aiHire',25)
await act(1,'aiHire',25,{},true)
for(let i=0;i<20;i++)await game.alarm()
const outlet=(await get(1)).city.blocks[25].store
assert.match(outlet.job.worker,/^AI /)
assert.ok(outlet.stock<60&&outlet.stock>=0&&outlet.sales>0)
console.log('FX stock conversion, AI hiring, sale and payroll OK')
await listLot(1,'buyLot',26,Math.round((await get(1)).economy.offers[6]*1.04))
await act(1,'openShop',26,{kind:0,name:'테스트점'})
await act(2,'dispatch',26,{target:25},true)
const sender=await get(1)
const packet={...form(sender,'dispatch',26),town:true,target:25}
await send(1,'economy',packet);await send(1,'economy',packet,true)
const afterShip=await get(1)
assert.equal(afterShip.city.blocks[25].store.stock,outlet.stock+30)
assert.equal(afterShip.city.blocks[26].store.stock,0)
assert.ok(sender.me.cash>afterShip.me.cash)
assert.equal(sender.me.cash-afterShip.me.cash,sender.me.total-afterShip.me.total)
console.log('Branch inventory, freight, stale replay and ownership OK')

// Matched orders at the reference price, ahead of the simulated ask.
const exchange=async(i,action,qty,limit=0)=>send(i,'economy',{...form(await get(i),action),i:7,qty,limit})
await exchange(0,'buy',10);await exchange(2,'buy',10)
const mid=(await get(1)).economy.quotes[7].ref
await exchange(0,'sell',5,mid);await exchange(2,'sell',5,mid)
const snap=await get(1)
assert.deepEqual(snap.economy.quotes[7].ask[0],[mid,10])
assert.deepEqual((await get(0)).economy.quotes[7].ask[0],[mid,5])
await exchange(1,'buy',7)
assert.equal((await get(0)).me.port.orders.length,0)
assert.equal((await get(2)).me.port.orders[0].left,3)
assert.equal((await get(1)).economy.quotes[7].volume,snap.economy.quotes[7].volume+7)
console.log('FX FIFO, self exclusion, partial quantity, volume OK')
const rand=Math.random
Math.random=()=>.53
try{
 const lotVal=async i=>(await get(i)).me.port.sites.find(x=>x.lot===1).value
 const bidPrice=Math.ceil(await lotVal(0)*1.06)
 await act(0,'auction',1,{bid:bidPrice})
 await act(1,"bid",1,{bid:bidPrice},true)
 await send(3,"public",{policy:1})
 const pre=(await get(3)).me
 await act(3,"bid",1,{bid:bidPrice})
 assert.equal((await get(3)).me.total,pre.total)
 await act(2,'bid',1,{bid:bidPrice},true)
 await act(2,'bid',1,{bid:bidPrice+1})
 assert.equal((await get(3)).me.cash,pre.cash)
 assert.ok(!JSON.stringify((await get(0)).city).includes('user-'))
 await act(0,'rejectBid',1,{},true)
 game=new GameRoom({storage},{})
 const ticks=async n=>{for(let i=0;i<n;i++)await game.alarm()}
 await ticks(20)
 const agreed=await lotVal(2)
 await act(2,'invite',1,{bid:agreed})
 await act(0,'bid',1,{bid:agreed})
 await act(2,'acceptBid',1)
 await act(2,'acceptBid',1,{},true)
 assert.equal(await lotVal(0),agreed)
 await act(0,'build',1)
 await act(0,'build',1,{},true)
 await ticks(40)
 assert.ok((await get(0)).me.port.sites.find(s=>s.lot===1).built)
 await act(0,'family',1)
 await ticks(60)
 assert.ok(!(await get(0)).city.blocks[1]?.family)
 console.log('Outbid refund, auction restart, negotiated sale, construction, AI lease expiry OK')
 const shop=await listLot(0,'buyLot',27,Math.round((await get(0)).economy.offers[6]*1.09))
 await act(0,'openShop',27,{kind:0,name:'가맹점'})
 await act(0,'affiliate',27,{branch:25})
 await act(1,'approveBrand',25,{branch:27})
 await act(0,'recruit',27,{part:false,wage:4000})
 await act(0,'recruit',27,{late:true,part:true,wage:2500})
 await act(1,'applyJob',27);await act(0,'hire',27,{index:0})
 await act(1,'applyJob',27,{late:true});await act(0,'hire',27,{late:true,index:0},true)
 await act(2,'applyJob',27,{late:true});await act(0,'hire',27,{late:true,index:1})
 const w=(await get(2)).me.cash
 await ticks(20)
 assert.equal((await get(2)).me.cash,w+2500)
 const outlet=(await get(0)).city.blocks[27].store
 assert.equal(outlet.chain.left,5)
 assert.ok((await get(1)).me.port.log.some(x=>x[2].includes('가맹료 수입')&&x[3]===Math.floor(outlet.sales*.05)))
 await act(0,'closeShop',27)
 assert.ok(!(await get(1)).city.blocks[25].store.requests.length)
 console.log('Dual shift, conflict, franchise split and cleanup OK')
}finally{Math.random=rand}

const original=Math.random
Math.random=()=>.53
try{
 const advance=async count=>{for(let j=0;j<count;j++)await game.alarm()}
 for(const u of [4,5,6])await send(u,'public',{policy:1})
 const market=await get(4),n=market.city.plots,q=market.economy
 assert.equal(market.city.people.length,24)
 assert.ok(n>147)
 const deposit={...form(market,'deposit'),i:0,qty:100000,term:20}
 const bank=await send(4,'economy',deposit)
 await send(4,'economy',deposit,true)
 assert.equal(bank.me.total,market.me.total)
 assert.equal(bank.me.cash,market.me.cash-100000)
 game=new GameRoom({storage},{})
 await advance(20)
 const mature=await get(4)
 assert.equal(mature.me.cash,market.me.cash+bank.me.port.saving.interest)
 assert.ok(!mature.me.port.saving)
 await send(4,'economy',{...deposit,...form(mature,'deposit'),i:0,term:120})
 await send(4,'economy',{...form(await get(4),'redeem'),i:0})
 assert.equal((await get(4)).me.cash,mature.me.cash)
 const saved=db.get('room')
 for(const u of [4,5,6])saved.players[user(u).userId].cash=500000000000
 game=new GameRoom({storage},{})
 const a=await get(4),val=Math.round(a.economy.offers[6]*(.8*4200)*a.city.growth[0])
 const tower=a.city.metro+35
 const factor=(36*960*3950000*1.52)/3600000
 const price=Math.round(a.economy.offers[6]*factor*a.city.growth[0])
 await listLot(4,"buyLot",tower,price)
 const bought=await get(4)
 assert.equal(bought.me.total,a.me.total)
 assert.equal(bought.me.cash,a.me.cash-price-Math.ceil(price*.05))
 await send(4,'economy',form(a,'buyLot',tower,price),true)
 console.log("Metro tower price, value conservation, stale rejection",price)
 const copper=a.economy.quotes[4].ref
 const cost=Math.ceil(val*(.4+.68*Math.max(.9,Math.min(1.4,.5+.5*copper/14200))))+Math.ceil(val*.05)
 const build={...form(bought,'develop',n),town:true,kind:6,cost}
 await send(4,'economy',{...build,cost:10},true)
 await Promise.all([send(4,'economy',build),send(5,'economy',{...build,seq:0},true)])
 await act(4,'openShop',n,{name:"미완공",kind:0},true)
 await advance(59)
 assert.ok((await get(4)).city.blocks[n].build)
 game=new GameRoom({storage},{})
 await advance(1)
 await act(4,'openShop',n,{name:"한빛로스터리",kind:0})
 const prior='0'.repeat(30),floor='440044000000101101000000230030',fitCost=97500000
 const fit={prior,floor,cost:fitCost}
 await act(6,'fitout',n,fit,true)
 await act(4,'fitout',n,{...fit,cost:0},true)
 await act(4,'fitout',n,{...fit,floor:'4'.repeat(30)},true)
 const beforeFit=await get(4)
 const request={...form(beforeFit,'fitout',n),town:true,...fit}
 await Promise.all([send(4,'economy',request),send(4,'economy',request,true)])
 game=new GameRoom({storage},{})
 const fitted=await get(4)
 assert.equal(fitted.me.cash,beforeFit.me.cash-fitCost)
 assert.equal(fitted.city.blocks[n].store.floor,floor)
 assert.equal((await get(6)).city.blocks[n].store.floor,undefined)
 await act(4,'listShop',n,{price:85000000})
 const first=(await get(5)),owner=(await get(4)).me.cash
 const takeover={...form(first,'buyShop',n),town:true}
 await Promise.all([send(5,'economy',takeover),send(6,'economy',takeover,true)])
 const result=await get(5),unit=result.city.blocks[n]
 assert.equal(result.city.owned.find(x=>x[0]===n)[3],user(4).username)
 assert.equal(unit.store.boss,user(5).username)
 assert.equal(unit.store.floor,floor)
 assert.equal((await get(4)).me.cash,owner+85000000)
 assert.equal(first.me.cash-result.me.cash,85000000+unit.lease.deposit)
 await act(5,'recruit',n,{start:21,hoursShift:5,wage:3800000},true)
 await act(5,'recruit',n,{start:9,hoursShift:6,wage:3800000})
 await act(5,'aiHire',n)
 const hired=(await get(5)).city.blocks[n].store.job
 assert.equal(hired.start,9)
 const initial=(await get(5)).city.people.find(x=>x.name===hired.worker)
 await advance(20)
 const later=(await get(5)).city.people.find(x=>x.name===hired.worker)
 assert.equal(later.cash,initial.cash+later.income-later.spend+3800000)
 assert.ok(later.spend>0)
 const promo={mode:0,cost:3000000}
 await act(4,'promote',n,promo,true)
 await act(5,'promote',n,{...promo,cost:1},true)
 await act(5,'supply',n)
 await act(5,'supply',n)
 const planned=await get(5),before=planned.me.cash
 const ad={...form(planned,"promote",n),town:true,...promo}
 await Promise.all([send(5,"economy",ad),send(5,"economy",ad,true)])
 assert.equal((await get(5)).me.cash,before-promo.cost)
 await act(5,'promote',n,promo,true)
 game=new GameRoom({storage},{})
 await advance(80)
 const final=await get(5),shop=final.city.blocks[n].store
 assert.equal(shop.promo.left,0)
 assert.equal(shop.promo.sold,planned.city.blocks[n].store.stock-shop.stock)
 assert.equal(shop.promo.receipts,shop.promo.sold*1820000)
 assert.equal(shop.stars,1)
 assert.equal((await get(6)).city.blocks[n].store.promo,undefined)
 console.log("District campaign",shop.promo,shop.stars)
 await act(5,'supply',n)
 await act(5,'promote',n,{mode:1,cost:6500000})
 await act(5,'pauseShop',n)
 await advance(80)
 const paused=(await get(5)).city.blocks[n].store
 assert.equal(paused.promo.sold,0)
 assert.equal(paused.promo.left,0)
 assert.equal(paused.stars,1)
 console.log("12 plots, 24 households, deposit maturity and cancellation, competing construction and shop acquisitions, AI payroll and consumption OK")
}finally{Math.random=original}
