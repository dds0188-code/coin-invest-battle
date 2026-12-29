import {chooseRoster,createRace} from './race.js'
export const stadium={id:'public',meters:1400,length:360,laps:3,name:'트리플 파크',shape:'oval'}
export const grand={...stadium,length:1400,metric:true}
export const rally={...grand,rally:true,laps:2,name:'그랑프리 파크'}
export const sprint={...rally,sprint:true}
export const encore={...sprint,encore:true}
export const field=(seed,size=16)=>chooseRoster(8,seed,size).map(c=>({...c,boost:1.33,ult:1.9}))
export const STEP=1/15
export function official(draw,seed,legs=null,size=16,track=1){
 const sim=createRace(field(draw,size),track===5&&legs?encore:track===4&&legs?sprint:track===3&&legs?rally:track===2&&legs?grand:stadium,seed,'sun',false,legs)
 for(let i=0;!sim.done&&i<3600;i++)sim.step(STEP)
 if(!sim.done)throw Error("race duration")
 return {order:sim.finishes.map(f=>f.i),duration:Math.ceil((size>=16?sim.finishes.at(-1).t:sim.t)*1000)}
}
