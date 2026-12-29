// Matched public seeds, no browser wall clock, no account/ticket inputs.
import assert from 'node:assert/strict'
import {field,official,rally,sprint,encore,STEP} from '../derby/src/shared.js'
import {createRace,sampleFrame} from '../derby/src/race.js'
const N=240
for(const [version,course,pool] of [[4,sprint,20],[5,encore,24]]){
 const leaders=[0,0,0],wins={},appear={}
 let rear=0,retake=0,swaps=0,total=0,peak=0,close=0,kicks=0
 for(let j=0;j<N;j++){
  const keys=Array.from({length:48},(_,k)=>j*104729+k*331)
  const roster=field(j,pool),seed=873+j
  const race=createRace(roster,course,seed,'sun',true,keys)
  while(!race.done&&race.t<240)race.step(STEP)
  const check=official(j,seed,keys,pool,version)
  assert.deepEqual(check.order,race.finishes.map(f=>f.i))
  const [first,second]=race.finishes,w=first.i,id=roster[w].id
  for(const r of roster)appear[r.id]=(appear[r.id]||0)+1
  wins[id]=(wins[id]||0)+1
  close+=Number((second.t-first.t)/3.6<.5)
  total+=check.duration/3600
  const times=[.5,.8,.95].map((q,i)=>{
   const frame=race.frames.find(f=>f.rs.some(r=>r.x>=q*1400))
   const ahead=frame.rs.filter(r=>r.x>frame.rs[w].x).length
   if(!ahead)leaders[i]++
   if(!i&&ahead>=4)rear++
   return frame.t
  })
  const late=race.events.filter(e=>e.type==='lead'&&e.t>=times[1]&&e.t<first.t)
  swaps+=late.length
  const wasAhead=race.events.some(e=>e.type==='lead'&&e.i===w&&e.t>=times[0]&&e.t<times[1])
  if(wasAhead&&late.some(e=>e.i===w))retake++
  kicks+=race.events.filter(e=>e.type==='kick').length
  for(const f of race.finishes)peak=Math.max(peak,Math.abs(sampleFrame(race.frames,f.t).rs[f.i].x-1400))
 }
 console.log(JSON.stringify({version,N,leaders,rear,retake,swaps,close,kicks,seconds:total/N,peak,wins,appear}))
 assert.equal(Object.keys(wins).length,pool)
 assert.ok(peak<1e-6)
}
