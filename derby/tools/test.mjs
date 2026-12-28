import assert from 'node:assert/strict';
import {characters,courses} from '../src/data.js';
import {chooseRoster,createRace,sampleFrame} from '../src/race.js';
let wins=new Map(),ultimate=0,lead=0,n=0;
for(let k=0;k<120;k++){
 const roster=chooseRoster(3+k%6,k+709);const ids=roster.map(r=>r.id);assert.equal(new Set(ids).size,roster.length);
 const race=createRace(roster,courses[k%courses.length],k+21,k%3===0?'rain':'sun');
 let ticks=0;while(!race.done&&ticks++<18000)race.step(1/60);
 assert(race.done);assert.equal(race.finishes.length,roster.length);assert(race.finishes.every((r,i,a)=>i===0||a[i-1].t<=r.t));const f=race.finishes[0];assert(Math.abs(sampleFrame(race.frames,f.t).rs[f.i].x-race.length)<.13);
 wins.set(roster[f.i].id,(wins.get(roster[f.i].id)||0)+1);ultimate+=race.events.filter(e=>e.type==='ultimate').length;lead+=race.events.filter(e=>e.type==='lead').length;n++;
}
assert(wins.size>=10);assert(ultimate>10);assert(lead>n*2);console.log({races:n,winnerTypes:wins.size,ultimate,lead,winDistribution:Object.fromEntries(wins)});
