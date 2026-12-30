import {encore} from './shared.js'
import {createRace} from './race.js'

// Preserve the original studio scenery and lenses. Physics always runs in metres.
export const practicePace=3.6
export function practiceRace(roster,course,seed,weather,legs){
 const field=roster.map(c=>({...c,boost:1.33,ult:1.9}))
 return createRace(field,{...encore,length:course.meters},seed,weather,true,legs)
}
