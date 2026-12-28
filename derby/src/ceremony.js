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
 let last=''
 function reset(racers){
  if(stand.visible){
   stand.visible=false;world().visible=true
   for(const r of racers){r.g.visible=true;r.g.scale.setScalar(1)}
  }
  if(last){last='';card.hidden=true;card.className=''}
 }
 function shot(seconds,race,racers,roster,paint,pace){
  const top=race.finishes.slice(0,3),idx=Math.floor(seconds/3.65)
  card.hidden=false
  if(idx<3){
   const cross=top[idx],local=seconds-idx*3.65
   const t=cross.t-1.95*Math.max(0,1-local/2.65)
   const {rs}=sampleFrame(race.frames,t)
   paint(rs,t,0,false)
   camera.zoom=Math.min(camera.right/8.7,camera.top/4.9)
   camera.position.set(-1.65,8.4,19);camera.lookAt(-1.65,1,0)
   const label=(idx+1)+'위  '+roster[cross.i].name+'  ·  '+(local<2.65?'슬로 모션':(cross.t/pace).toFixed(3)+'초')
   if(last!==label){last=label;card.textContent=label}
  }else{
   if(!stand.visible){
    stand.visible=true;world().visible=false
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
