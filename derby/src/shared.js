import {chooseRoster,createRace} from './race.js'
export const stadium={id:'public',meters:1400,length:360,laps:3,name:'트리플 파크',shape:'oval'}
export const field=seed=>chooseRoster(8,seed).map(c=>({...c,boost:1.33,ult:1.9}))
export const STEP=1/15
export function official(draw,seed,legs=null){
 const sim=createRace(field(draw),stadium,seed,'sun',false,legs)
 for(let i=0;!sim.done&&i<3600;i++)sim.step(STEP)
 if(!sim.done)throw Error("race duration")
 return {order:sim.finishes.map(f=>f.i),duration:Math.ceil(sim.t*1000)}
}
