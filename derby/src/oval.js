// Centreline in metres. s=0 is the centre of the finish stripe, +X down the straight.
export function circuit(laps){
const lap=1400/laps,straight=laps===2?198:126,bend=lap/2-straight,radius=bend/Math.PI,runout=42
function oval(s){
 const q=((s+straight-runout)%lap+lap)%lap
 if(q<straight)return [q-straight+runout,0]
 if(q<lap/2){
  const a=(q-straight)/radius
  return [runout+radius*Math.sin(a),radius*(Math.cos(a)-1)]
 }
 if(q<lap/2+straight)return [runout-(q-lap/2),-2*radius]
 const a=(q-lap/2-straight)/radius
 return [runout-straight-radius*Math.sin(a),-radius*(1+Math.cos(a))]
}

// A runner in an outer lane covers a longer lap. Convert normalized race
// progress to that lane's arc length, then return its centreline station.
// The per-lane speed factor stays constant on the straights and the bends.
function station(s,lane){
 const turn=Math.PI*(radius+lane),cycle=2*(straight+turn)
 const d=((s%lap+lap)%lap)*(cycle/lap)
 if(d<=runout)return d
 if(d<=runout+turn)return runout+(d-runout)*bend/turn
 if(d<=runout+turn+straight)return d-turn+bend
 if(d<=runout+2*turn+straight)return runout+bend+straight+(d-runout-turn-straight)*bend/turn
 return d-2*turn+2*bend
}
return {oval,station,lap,radius}
}
export const {oval,station}=circuit(3)
export const doubleLoop=circuit(2)
