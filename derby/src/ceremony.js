import * as T from 'three'
import {sampleFrame} from './race.js'

// Run on the room's result clock. A returning spectator joins the same shot.
export function ceremony(scene,world,camera,card){
 const stand=new T.Group(),tiers=[1.6,1.05,.62],slots=[0,-1,1]
 const block=new T.BoxGeometry(),mats=[0xf5bf47,0xb5cbe4,0xd77c4f]
 for(let i=0;i<3;i++){
  const step=new T.Mesh(block,new T.MeshStandardMaterial({color:mats[i],metalness:.31,roughness:.45}))
  step.scale.set(3.15,tiers[i],2.6);step.position.set(slots[i]*3.35,tiers[i]/2,0);stand.add(step)
  const cap=new T.Mesh(block,new T.MeshStandardMaterial({color:0x243248}))
  cap.scale.set(3.25,.12,2.7);cap.position.set(step.position.x,tiers[i],0);stand.add(cap)
 }
 const wall=new T.Mesh(block,new T.MeshBasicMaterial({color:0x142739}))
 wall.scale.set(70,50,.2);wall.position.z=-3;stand.add(wall)
 stand.visible=false;scene.add(stand)
 // Orthographic side view: a hairline at X=0 marks the exact crossing,
 // independent of which lane is nearest the camera.
 const judge=new T.Mesh(new T.PlaneGeometry(.035,14),new T.MeshBasicMaterial({
  color:0xffdc82,transparent:true,opacity:.84,depthTest:false,depthWrite:false
 }))
 judge.visible=false;judge.renderOrder=100;scene.add(judge)
 let last=''
 function reset(racers){
  judge.visible=false
  if(stand.visible){
   stand.visible=false;world().visible=true
   for(const r of racers){r.g.visible=true;r.g.scale.setScalar(1)}
  }
  if(last){card.style.removeProperty('top');card.style.removeProperty('transform');last='';card.hidden=true;card.className=''}
 }
 function shot(seconds,race,racers,roster,paint,pace,stripe=null,studio=false){
  const top=race.finishes.slice(0,3),idx=Math.floor(seconds/3.65)
  card.hidden=false;judge.visible=false
  if(idx<3){
   const cross=top[idx],local=seconds-idx*3.65
   const metric=!!stripe||race.length===1400
   const t=cross.t-(metric?1.32:1.95)*Math.max(0,1-local/2.65)
   const {rs}=sampleFrame(race.frames,t)
   paint(rs,t,0,false)
   // Render the recorded poses from the side, centre the judged lane and
   // mark its precise scoring plane. The camera has no X parallax.
   const lane=metric?racers[cross.i].lane:0
   judge.rotation.y=0;judge.position.set(0,2,lane);judge.visible=metric&&local>=2.65
   camera.zoom=Math.min(camera.right/(metric?11:8.7),camera.top/(metric?6:4.9))
   camera.position.set(-1.65,8.4,19+lane);camera.lookAt(-1.65,1.65,lane)
   if(stripe){
    const at=stripe.pos.clone().addScaledVector(stripe.normal,lane)
    judge.position.copy(at);judge.position.y=2
    judge.rotation.y=Math.atan2(stripe.normal.x,stripe.normal.z)
    at.addScaledVector(stripe.dir,-1.65)
    camera.position.copy(at).addScaledVector(stripe.normal,19);camera.position.y=8.4
    camera.lookAt(at.x,1.65,at.z)
   }
   const label=(idx+1)+'위  '+roster[cross.i].name+'  ·  '+(local<2.65?'슬로 모션':(cross.t/pace).toFixed(3)+'초 · 통과')
   if(last!==label){
    last=label
    if(studio){
     card.textContent=local<2.65?'결승 판독 · 슬로 모션':label
     if(local>=2.65){
      camera.updateProjectionMatrix();camera.updateMatrixWorld()
      const r=racers[cross.i],point=r.g.position.clone()
      point.y+=r.h*r.g.scale.y+.25
      const top=(1-point.project(camera).y)*50
      card.style.top=Math.min(78,Math.max(21,top))+'%'
      card.style.transform='translate(-50%,-100%)'
     }else{card.style.removeProperty('top');card.style.removeProperty('transform')}
    }else card.textContent=label
   }
  }else{
   if(!stand.visible){
    stand.visible=true;world().visible=false
    if(studio){card.style.removeProperty('top');card.style.removeProperty('transform')}
    card.className='awards';last='awards'
    card.replaceChildren(...[1,0,2].map(i=>{
     const tag=document.createElement('span')
     tag.textContent=(i+1)+'위 '+roster[top[i].i].name
     return tag
    }))
    for(const r of racers)r.g.visible=false
   }
   paint(roster.map(()=>({x:0,v:0})),seconds,.016,false)
   for(let i=0;i<3;i++){
    const r=racers[top[i].i],g=r.g
    g.visible=true;g.rotation.y=-1.08
    const scale=Math.min(.97,2.54/r.h,2.65/r.width)
    g.scale.setScalar(scale);r.model.position.x=r.baseX+r.width*.5
    g.position.set(slots[i]*3.35,tiers[i]+.07+Math.abs(Math.sin(seconds*3+i))*.11,0)
   }
   camera.zoom=Math.min(camera.right/5.32,camera.top/3.35)
   camera.position.set(0,4.5,21);camera.lookAt(0,2,0)
  }
  camera.updateProjectionMatrix()
  return idx<3?'FINISH '+(idx+1):'PODIUM'
 }
 return {reset,shot}
}
