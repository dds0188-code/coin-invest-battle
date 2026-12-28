// One shared, vertex-coloured geometry per moving assembly. Local +X is forward.
import * as T from 'three'
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.18})
const cache=new Map()
function assembly(r,name,parent,make){
 if(!cache.has(name)){
  const pos=[],normal=[],colors=[],index=[]
  const add=(g,color,x,y,z,rz=0,rx=0)=>{
   const c=new T.Color(color),base=pos.length/3
   g.rotateX(rx).rotateZ(rz).translate(x,y,z)
   pos.push(...g.attributes.position.array);normal.push(...g.attributes.normal.array)
   for(let i=0;i<g.attributes.position.count;i++)colors.push(c.r,c.g,c.b)
   if(g.index){for(const i of g.index.array)index.push(i+base)}
   else for(let i=0;i<g.attributes.position.count;i++)index.push(i+base)
   g.dispose()
  }
  make(add)
  const g=new T.BufferGeometry()
  for(const [key,data] of [['position',pos],['normal',normal],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(data,3))
  g.setIndex(index);cache.set(name,g)
 }
 const o=new T.Mesh(cache.get(name),material)
 parent.add(o);o.visible=false;return o
}
const box=(...a)=>new T.BoxGeometry(...a),tire=0x172334,gold=0xffbc23,red=0xf3422b
const smooth=x=>{x=T.MathUtils.clamp(x,0,1);return x*x*(3-2*x)}
export function assemble(r){
 // Separate from the scoring mesh and existing props, including the old ring animation.

 const id=r.c.id
 r.costume=[]
 r.extraJoints=r.joints.filter(({o})=>/^joint_(leg|head|tail|fan|carpet|jaw|balloons|hose|flap)/.test(o.name))
 const part=(name,make,parent=r.model)=>r.costume.push(assembly(r,name,parent,make))
 if(id==='snail'){
  part('coupe',add=>{
   add(box(2.54,.31,1.48),red,-.28,.45,0)
   add(box(.77,.21,1.43),red,.57,.67,0,-.21)
   add(box(.38,.09,1.78),tire,-1.43,1.24,0,.14)
   for(const z of [-1,1]){
    add(box(.12,.68,.09),gold,-1.38,.91,z*.56,.23)
    add(box(.16,.12,.31),0xfffac0,.96,.52,z*.48)
    add(box(.26,.08,.05),gold,-.2,.5,z*.75)
    for(const x of [-1.05,.54]){
     add(new T.CylinderGeometry(.36,.36,.23,12),tire,x,.34,z*.74,0,Math.PI/2)
     add(new T.CylinderGeometry(.19,.19,.25,8),gold,x,.34,z*.74,0,Math.PI/2)
    }
   }
  })
 }
 if(id==='ramen')for(let i=0;i<2;i++)part('udon',add=>{
  for(let j=-1;j<=1;j++){
   const points=[]
   for(let n=0;n<=10;n++)points.push(new T.Vector3(.22*Math.sin(n*.6)+j*.105,-n*.155,.055*Math.cos(n+j)))
   add(new T.TubeGeometry(new T.CatmullRomCurve3(points),11,.085,4),j?0xffca42:0xffed95,0,0,0)
  }
  add(new T.SphereGeometry(.22,9,5).scale(1.65,.56,1),red,.09,-1.54,0)
 },r.g)
 if(id==='penguin'||id==='shark')part(id+'wake',add=>{
  const ice=id==='penguin'
  for(let j=0;j<6;j++){
   const z=j%2?1:-1
   add(new T.OctahedronGeometry(1).scale(.99,.09,.6),j%2?0x64ddfa:0xa3f6ff,-.94-j*.53,0,z*.14)
   add(new T.ConeGeometry(.19,.24+j*.095,5),ice?0xe2fbff:0x48b3fa,-1-j*.54,.1,z*.49,.65)
  }
 },r.g)
 if(id==='horse')part('concertina',add=>{
  for(let j=-3;j<=3;j++)add(new T.TorusGeometry(.49,.075,4,12).rotateY(Math.PI/2),j%2?gold:0xb32b35,j*.145,1.22,0)
 })
 for(const o of r.costume)if(o.parent===r.model)r.props.push(o)
}
export function perform(r,s,t){
 const id=r.c.id,ult=s.skill==='ultimate',p=ult?smooth(1-(s.until-t)/s.duration):0
 const k=Math.max(smooth((s.reach||0)/1.55),ult?smooth((t-s.until+s.duration)/2.6):s.ultimate?1:0)
 const wave=Math.sin(t*2.65+r.i),boost=ult?r.power:0
 for(const o of r.costume){
  o.visible=k>.001
  o.matrixAutoUpdate=o.visible
 }
 r.pivot=0
 if(!k)return
 if(r.special)r.special.visible=true
 const m=r.model,part=r.costume[0]
 if(id==='snail'){
  part.scale.set(k,.7+.3*k,k)
  m.scale.y*=1-.29*k
  m.rotation.y+=k*wave*(.12+.26*boost)
  m.rotation.x-=k*wave*.11
 }else if(id==='ramen'){
  r.height+=k*(1.04+.16*Math.abs(wave))
  for(let j=0;j<2;j++){
   const o=r.costume[j],a=t*3.6+j*Math.PI
   const dx=.84*Math.sin(a)*k,dy=r.height+.33-.38*k*Math.max(0,Math.cos(a))
   o.position.set(r.baseX*m.scale.x,.33,-.45+.9*j)
   o.rotation.z=Math.atan2(dx,dy)
   o.scale.set(k,Math.hypot(dx,dy)/1.54,k)
  }
 }else if(id==='penguin'||id==='shark'){
  const shark=id==='shark'
  if(shark){
   const flip=smooth((p-.15)/.68)
   const angle=2*Math.PI*flip,arc=Math.sin(Math.PI*flip)
   r.height+=3.4*arc-.8*Math.sin(Math.PI*smooth(p/.18))+.99*(1-Math.cos(angle))
   m.rotation.z+=angle;r.pivot=1.07*Math.sin(angle)
   m.rotation.y+=.15*k*wave
  }else{
   const pitch=1.32*k
   m.rotation.z-=pitch;r.pivot=-1.35*Math.sin(pitch)
   r.height+=.55*k
   m.rotation.x+=.17*k*wave
  }
  part.position.set(0,.10-r.height,0);part.scale.set(k*(.94+.06*wave),k,k)
 }else if(id==='horse'){
  const squeeze=k*Math.cos(t*3.6)
  m.scale.x*=1+.16*squeeze;m.scale.y*=1-.065*squeeze
  part.scale.set(k*(1+.21*squeeze),k,k)
 }else{
  // Rigid joints stay on their authored pivots. Never move a rider off its mount.
  for(const {o} of r.extraJoints){
   const n=o.name
   if(id==='octo'&&n.startsWith('joint_leg'))o.rotation.x+=k*.56*Math.cos(t*2+n.charCodeAt(n.length-1))
   if(id==='robot'&&n==='joint_head')o.rotation.y+=k*.65*wave
   if(id==='roo'&&n==='joint_tail')o.rotation.z+=k*.52*wave
   if(id==='duck'&&n==='joint_fan')o.rotation.x+=t*6*k
   if(id==='wizard'&&n==='joint_carpet')o.rotation.x+=k*.3*wave
   if(id==='crab'&&n.startsWith('joint_jaw'))o.rotation.z+=k*.28*wave*(n.endsWith('_1')?1:-1)
   if(id==='puff'&&n==='joint_balloons')o.rotation.x+=k*.4*wave
   if(id==='vacuum'&&n==='joint_hose')o.rotation.y+=k*.61*wave
   if(id==='glider'&&n.startsWith('joint_flap'))o.rotation.z+=k*.3*wave
  }
  switch(id){
   case 'octo':m.rotation.y+=k*.29*wave;break
   case 'puff':m.rotation.z+=.28*k*wave;break
   case 'crab':m.rotation.y+=.32*k*Math.sin(t*3.4);break
   case 'glider':m.rotation.x+=k*wave*.45;break
   case 'vacuum':m.rotation.x+=k*.26*wave;break
   case 'ostrich':r.head.rotation.z+=.4*k*wave;break
   case 'roo':m.rotation.z+=k*.2*Math.cos(t*3);break
   case 'robot':m.scale.y*=1+.17*k*wave;break
   case 'duck':m.rotation.y+=.22*k*wave;break
   case 'wizard':m.rotation.z+=.14*k*wave;break
   case 'cactus':m.rotation.x+=.29*k*wave;break
  }
 }
}
