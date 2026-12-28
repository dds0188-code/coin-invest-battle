import {assemble,perform} from './encore.js'
// Pose from simulation time and recorded reach, so rewinding also rewinds the gag.
import * as T from 'three'
const block=new T.BoxGeometry(),ring=new T.TorusGeometry(1,.085,6,28),paint=new Map()
function prop(r,geo,color){
 if(!paint.has(color))paint.set(color,new T.MeshStandardMaterial({color,roughness:.38,metalness:.18}))
 const m=new T.Mesh(geo,paint.get(color));r.model.add(m);return m
}
export function rig(r){
 r.props=[]
 if(r.encore)assemble(r)
 if(r.c.id==='robot'){
  for(const c of [0xb15221,0xffda8c])r.props.push(prop(r,block,c))
 }
 // The new wake and noodles replace the old decorative rings.
 if(!r.encore&&(r.c.id==='penguin'||r.c.id==='shark')){
  for(let i=0;i<3;i++)r.props.push(prop(r,ring,[0x47b6fa,0x71ebee,0xedffff][i]))
 }
 if(!r.encore&&r.c.id==='ramen'){
  for(let i=0;i<3;i++)r.props.push(prop(r,ring,i===1?0xffb029:0xffeb8c))
 }
 if(r.c.id==='roo'){
  r.props.push(prop(r,block,0xbb6c32),prop(r,block,0xffdd9c))
 }
 r.props.forEach(o=>o.visible=false)
}
export function stunt(r,s,t){
 original(r,s,t)
 if(r.encore)perform(r,s,t)
}
function original(r,s,t){
 const id=r.c.id,k=Math.min(1,(s.reach||0)/1.3),a=6*t+r.i,w=Math.sin(a),hop=Math.abs(w)
 if(!r.costume?.length)for(const p of r.props)p.visible=k>0
 if(!k)return
 const special=r.special
 if(special)special.visible=true
 // The mesh attachments sit behind the official leading edge.
 switch(id){
 case 'horse':
  for(const j of r.joints)if(j.o.name.startsWith('joint_wing'))j.o.rotation.x+=Math.sin(a*1.6)*.72
  r.height+=k*hop*.21;break
 case 'ostrich':
  r.head.position.y+=k*(.55+.25*w)

  for(const j of r.joints)if(j.o.name.startsWith('joint_knee'))j.o.rotation.z+=k*hop*1.1
  break
 case 'duck':
  for(const j of r.joints)if(j.o.name.startsWith('joint_fan'))j.o.rotation.x=t*16
  r.height+=k*(.45+.33*Math.sin(t*3));break
 case 'snail':
  special.rotation.x=a*2.2;special.scale.set(1.28,1+k*(.66+.24*w),1+k*(.66+.24*w))
  r.model.scale.y=1+k*(.2+.19*w);r.height+=k*hop*.26;break
 case 'octo':
  r.joints.forEach(({o},j)=>{if(o.name.startsWith('joint_leg')){
   const z=a+j*1.65;o.rotation.z+=k*Math.sin(z);o.scale.y=1+k*.62*Math.max(0,Math.cos(z))
  }})
  special.rotation.y=t*11;r.height+=.19*k*hop;break
 case 'ramen':
  special.position.y=1.75+k*(.58+.54*w)
  r.props.forEach((o,i)=>{o.position.set(-.17+.08*i,1.6+k*(.29+.27*w),.14*(i-1));o.scale.set(.12*k,k*(.52+.27*w),.21*k);o.rotation.z=.22*Math.sin(a+i)})
  break
 case 'penguin':case 'shark':
  r.props.forEach((o,i)=>{const f=(t*1.7+i/3)%1;o.rotation.x=Math.PI/2;o.scale.set(.5*k*(1-f),(.32+.4*f)*k,.7*k);o.position.set(-.35-f,.09,i%2?.25:-.25)})
  if(id==='shark'){r.height+=k*(.52*w-.25);r.model.rotation.z+=.24*k*Math.cos(a)}
  else{r.model.rotation.x+=k*w*.43;r.height+=.18*k*hop;special.scale.x=1.3}
  break
 case 'cactus':
  special.rotation.z=a;special.scale.y=1.6
  for(const j of r.joints)if(j.o.name.startsWith('joint_arm'))j.o.rotation.z+=a
  break
 case 'robot':case 'roo':
  r.props.forEach((o,i)=>{
   const toast=id==='robot'
   o.scale.set((toast?.42:.54)*k,(toast?.55:.46)*k,toast?.1:.5)
   if(i){if(toast)o.scale.multiplyScalar(.83);else o.scale.x=.11*k}
   o.position.set(0,(toast?1.5:1.96)+k*(toast?1.16:.33)*hop,i?(toast?.03:.01):0)
   o.rotation.z=toast?.3*w:.13*w
  })
  if(id==='roo')r.height+=k*hop*hop*1.18
  break
 case 'wizard':
  r.height+=k*(.85+.47*Math.sin(t*3));special.rotation.x=w*.55
  for(const j of r.joints)if(j.o.name.startsWith('joint_carpet'))j.o.rotation.z+=k*.34*w
 }
}
