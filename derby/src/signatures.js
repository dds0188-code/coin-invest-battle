// Local-space animated accessories. Child of the racer root, outside the scoring mesh.
import * as T from 'three'
const box=new T.BoxGeometry(),orb=new T.SphereGeometry(.5,10,7),spike=new T.ConeGeometry(.5,1,8),hoop=new T.TorusGeometry(.5,.055,6,18)
const cloth=new Map(),gold=0xffc74b,coral=0xff674d,ice=0x7addff,ivory=0xfff3c9
function piece(r,g,c){
 if(!cloth.has(c))cloth.set(c,new T.MeshStandardMaterial({color:c,roughness:.34,metalness:.24,emissive:c,emissiveIntensity:.1}))
 const o=new T.Mesh(g,cloth.get(c));r.g.add(o);o.visible=false;return o
}
const kits={
 office:[box,ice,3],cooker:[orb,ivory,4],laundry:[box,coral,3],delivery:[spike,gold,4],
 manta:[orb,ice,4],bao:[orb,ivory,4],frog:[spike,0x9cee54,4],panda:[box,coral,4],
 horse:[box,ivory,5],snail:[hoop,0xff823d,4],roo:[orb,coral,5],ostrich:[spike,ivory,6],
 penguin:[spike,ice,6],robot:[box,gold,4],octo:[box,0xf09af7,4],cactus:[orb,0xff5989,6],
 shark:[spike,0x5ae0e9,5],ramen:[hoop,0xffbe48,5],duck:[orb,0xffe344,4],wizard:[spike,0xbba4ff,6],
 crab:[box,gold,4],puff:[orb,0x58e2db,4],glider:[box,ivory,5],vacuum:[hoop,0xe695ff,3]
}
export function dress(r){
 const [g,c,n]=kits[r.c.id]
 r.trim=Array.from({length:n},(_,i)=>piece(r,g,i%2?c:r.c.id==='horse'?0x82e4ff:gold))
}
export function act(r,s,t){
 const id=r.c.id,kick=s.kick||0,level=s.skill==='ultimate'?3:kick>.12||s.flourish&&s.skill?2:s.skill?1:0
 const k=Math.min((s.reach||0)/1.4,1),v=level*.32*(r.power??1),a=t*4+r.i,b=Math.sin(a),u=level===3
 const strength=Math.max(v,k,kick), surge=Math.max(r.power||0,kick)
 const wing=Math.sin(t*3.2+r.i),morph=Math.max(k,s.ultimate?(u?Math.min(1,Math.max(0,(t-s.until+s.duration)/2.4)):1):0)
 if(id==='manta'){
  r.model.rotation.x+=.24*wing*surge;r.height+=.22*morph
 }else if(id==='bao'){
  r.height+=.12*wing*strength
 }else if(id==='frog'){
  r.model.rotation.z+=.09*wing*strength
 }else if(id==='panda'){
  r.model.rotation.x+=.08*wing*strength
 }
 // Grow each assembly about its mounting point, not the exported scene origin.
 if(r.special&&(id==='manta'||id==='bao'||id==='frog'||id==='panda')){
  const special=r.special,z=Math.max(morph,surge)
  special.visible=z>.001
  special.scale.setScalar(Math.max(.001,z))
  const mount=id==='panda'?1.18:id==='manta'?.89:id==='bao'?2.76:.24
  special.position.set(id==='panda'?.64*(1-z):0,mount*(1-z)+(id==='bao'?.1+1.02*morph+.73*surge:0),0)
 }
 // A kick borrows each rig's existing silhouette and accessories.
 if(kick>0)r.model.rotation.z+=.068*kick*Math.sin(t*3.1+r.i)
 for(const {o} of r.joints){
  const n=o.name
  if(n.startsWith('joint_sail')){
   const side=n.endsWith('-1')?-1:1
   o.rotation.x=side*(wing*(.25+.44*surge)-.17*morph)
   o.scale.z=1+.29*morph+.19*surge
  }
  if(n==='joint_whip')o.rotation.y=.52*wing
  if(n.startsWith('joint_lamp'))o.rotation.z=-.25+.3*wing
  if(n==='joint_dragon'){o.scale.y=1+.44*morph+.29*surge;o.rotation.z=.15*wing}
  if(n==='joint_lid'){o.rotation.y=t*6;o.scale.x=1+.46*surge;o.scale.y=1+.38*morph}
  if(n==='joint_skier'){o.rotation.z=-.15*wing-.21*surge;o.scale.y=1+.12*wing}
  if(n.startsWith('joint_paddle'))o.rotation.z=-.54+.61*wing
  if(n.startsWith('joint_petal')){o.rotation.x=(n.endsWith('-1')?-1:1)*(.3+.3*wing);o.scale.z=1+.38*morph}
  if(n==='joint_conductor')o.rotation.z=.12*wing+.22*surge
  if(n==='joint_plume'){o.rotation.z=.33*wing+.4*morph;o.scale.x=1+.35*morph}
  if(n.startsWith('joint_pipe'))o.scale.y=1+.4*wing+.58*surge
  if(n.startsWith('joint_jaw'))o.rotation.z+=(n.endsWith('_1')?1:-1)*(.18+.33*Math.sin(a*(1+strength)))
  if(n.startsWith('joint_boom'))o.rotation.z+=.16*b+.46*strength
  if(n==='joint_balloons'){o.rotation.z=.17*b;o.scale.setScalar(1+strength*.47)}
  if(n==='joint_scarf')o.rotation.z=.27*b
  if(n.startsWith('joint_flap'))o.rotation.x=(n.endsWith('-1')?-1:1)*(.2+b*.28+strength*.78)
  if(n==='joint_hose')o.rotation.z=b*(.22+.3*strength)
  if(n==='joint_brush')o.rotation.y=t*(s.skill?14:6)
 }
 if(id==='crab')r.height+=strength*(.18+.14*b)
 if(id==='puff')r.height+=strength*(.69+.24*b)
 if(id==='glider'){r.model.rotation.x+=.2*b+strength*.64*Math.sin(a*.53);r.height+=.25+strength*(.59+.32*b)}
 if(id==='vacuum'){r.model.rotation.z=.13*b*strength;r.height+=strength*(.4+.4*b)}
 if(!k&&level>=2){
  if(id==='duck'||id==='wizard')r.model.rotation.x+=b*.32*(r.power??1)
  if(id==='shark')r.height+=.36*b*(r.power??1)
  if(id==='snail')r.special.rotation.x=a*2
  if(id==='octo')r.special.rotation.y=a*2
  if(id==='cactus')r.special.rotation.z=a
  if(id==='penguin')r.model.rotation.x=b*.38*(r.power??1)
  if(id==='robot')r.model.scale.y=1+.15*Math.abs(b)*(r.power??1)
  if(id==='ramen')r.special.position.y=1.75+.55*Math.abs(b)
 }
 // Rewindable choreography driven by the same envelope as acceleration.
 const show=Math.max(surge*(level===1?.47:level===2?.82:1),.38*morph)
 const beat=Math.sin(a*1.5), sideBeat=Math.cos(a), unfold=Math.max(morph,surge*(level>=2?1:.25))
 if(id==='office'||id==='cooker'||id==='delivery'||id==='laundry'){
  const mount=id==='office'?1.16:id==='delivery'?1.28:id==='cooker'?1.4:1.15
  r.special.visible=unfold>.005
  r.special.scale.setScalar(Math.max(.001,unfold))
  r.special.position.y=(1-unfold)*mount
  if(id==='delivery')r.model.rotation.z+=.31*surge*(u?.36:1)
  if(id==='office')r.model.rotation.y+=.25*surge*b
 }
 for(const {o} of r.joints){
  const n=o.name
  if(id==='office'){
   if(n==='joint_swivel')o.rotation.y=(.13+.74*show)*b
   if(n==='joint_tie'){o.rotation.z=.33*beat;o.scale.x=1+show}
  }else if(id==='cooker'){
   if(n==='joint_valve')o.rotation.z=.04*(1+beat)+.92*unfold
   if(n.startsWith('joint_starch'))o.scale.x=.82+.48*surge+.18*b
   if(n.startsWith('joint_boot'))o.rotation.z=(n.endsWith('-1')?-1:1)*beat*.6
  }else if(id==='laundry'){
   const sign=n.includes('-1')?-1:1
   if(n.startsWith('joint_rack'))o.rotation.x=sign*(.18+.92*unfold+.14*b)
   if(n.startsWith('joint_sock'))o.rotation.z=-.26+.47*Math.sin(a+n.charCodeAt(n.length-1))
   if(n.startsWith('joint_pin')){
    const step=a*1.8+Number(n.at(-1))*1.42+sign*1.57
    o.rotation.z=.48*Math.sin(step);o.scale.y=1-.16*Math.max(0,Math.cos(step))
   }
  }else if(id==='delivery'){
   if(n==='joint_hen')o.rotation.z=.12*b-.31*surge
   if(n.startsWith('joint_drum'))o.rotation.x=(n.endsWith('-1')?-1:1)*(.25+.63*beat)
  }else if(show>.002){
   const side=n.endsWith('-1')?-1:1
   switch(id){
    case 'horse':if(n.startsWith('joint_knee_front'))o.rotation.z+=show*(.47+.3*b);break
    case 'snail':if(n==='joint_head')o.rotation.x+=show*sideBeat*.51;break
    case 'roo':if(n.startsWith('joint_arm'))o.rotation.z+=show*(1+side*.68*beat);break
    case 'ostrich':if(n.startsWith('joint_wing')){o.scale.z*=1+.6*show;o.rotation.z+=show*b};break
    case 'penguin':if(n.startsWith('joint_arm'))o.rotation.x+=side*show*(1.12+.32*b);break
    case 'robot':if(n.startsWith('joint_arm'))o.rotation.z+=show*(1.2+side*beat);break
    case 'octo':if(n.startsWith('joint_leg'))o.rotation.z+=show*.77*Math.sin(a+Number(n.at(-1))*Math.PI/4);break
    case 'cactus':if(n.startsWith('joint_arm'))o.rotation.x+=side*show*(.9+.75*b);break
    case 'shark':if(n==='joint_tail')o.rotation.y+=show*.82*beat;break
    case 'ramen':if(n==='joint_head'){o.scale.y*=1+show*.35*(1+beat);o.rotation.x+=.26*show*b};break
    case 'duck':if(n==='joint_fan')o.scale.y*=1+show*.8;break
    case 'wizard':if(n==='joint_carpet'){o.rotation.z+=.31*show*b;o.scale.z*=1+.53*show};break
    case 'crab':if(n.startsWith('joint_boom'))o.rotation.y+=side*show*(.45+.35*b);break
    case 'puff':if(n==='joint_balloons')o.scale.y*=1+.44*show*Math.abs(beat);break
    case 'glider':if(n.startsWith('joint_flap'))o.scale.z*=1+.56*show;break
    case 'vacuum':if(n==='joint_brush')o.scale.z*=1+show*(.69+.24*beat);break
    case 'manta':if(n.startsWith('joint_lamp'))o.rotation.x+=side*.83*show*sideBeat;break
    case 'bao':if(n==='joint_dragon')o.rotation.y+=show*.67*beat;break
    case 'frog':if(n.startsWith('joint_paddle'))o.rotation.x+=side*show*(.67+.47*b);break
    case 'panda':if(n.startsWith('joint_pipe'))o.rotation.z+=side*.47*show*b;break
   }
  }
 }
 const n=r.trim.length
 for(let i=0;i<n;i++){
  const o=r.trim[i];o.visible=level>=2&&(u||i%2===0)
  if(!o.visible)continue
  const f=(i/n+t*.94)%1,h=i*2*Math.PI/n,L=(u?1.35:1)+.29*kick
  const set=(x,y,z,w,d,l,rz=0,rx=0,ry=0)=>{
   o.position.set(x,y,z);o.scale.set(w*L,d*L,l*L);o.rotation.set(rx,ry,rz)
  }
  switch(id){
   case 'office':set(-1-2*f,1.4+.66*Math.sin(a+h),.55*Math.cos(h),.38,.026,.26,a+h,h);break
   case 'cooker':set(-1.35-f,1.9+Math.sin(f*Math.PI)-f*1.24,.57*Math.cos(h),.19,.31,.19,a+h);break
   case 'laundry':set(-1.5-f,.9+.92*Math.cos(a+h),.52*Math.sin(h),.12,.33,.12,a);break
   case 'delivery':set(-1.49-f*1.4,1.35+.67*Math.sin(a+h),.76*Math.sin(h),.19,.59,.13,1.1+b);break
   case 'manta':set(-.95-f*2,1+.42*Math.sin(a+h),(i%2?1:-1)*(.42+f),.21,.34,.21);break
   case 'bao':set(-.74-f*1.3,1.65+f*1.2,.41*Math.sin(h),.45,.33,.45,a+h);break
   case 'frog':set(-.6-f*1.9,.17+.64*Math.sin(f*Math.PI),.44*Math.cos(h),.22,.54,.25,1.1);break
   case 'panda':set(-.52-f*1.75,1.54+.64*f,.34*Math.sin(h),.19,.2,.2,a+h);break
   case 'horse':set(-1-2*f,1.7+.46*Math.sin(a+h),.45*Math.cos(h),.4,.035,.32,a+h,h);break
   case 'snail':set(-1.4-1.5*f,.73,0,.8-f*.55,.8-f*.55,.76,0,0,Math.PI/2);break
   case 'roo':set(-1.05+.5*Math.cos(h),2.12+.21*Math.sin(a),.48*Math.sin(h),.69,.39,.77);break
   case 'ostrich':set(-1.1-.67*Math.cos(h*.4),1.4+.64*Math.sin(h*.4),.13*Math.sin(h),.23,.9,.24,h*.44+.5+.26*b);break
   case 'penguin':set(-.52-2.5*f,.12,(i%2?1:-1)*.38,.29,.75*(1-f),.4,.63);break
   case 'robot':set(-.7+.28*Math.cos(h),2+Math.abs(Math.sin(a+h))*.75,.3*Math.sin(h),.34,.12,.28,a+h);break
   case 'octo':set(-.86+.56*Math.sin(a+h),2.1,.56*Math.cos(a+h),.17,.06,1,0,0,a+h);break
   case 'cactus':set(-.86+.43*Math.cos(h+a),2.06+.43*Math.sin(h+a),.05,.68,.27,.21,h+a);break
   case 'shark':set(-.4-2*f,.23+.24*Math.sin(f*3),.47*Math.cos(h),.37,.94*(1-f),.43,.75);break
   case 'ramen':set(-1,1.4+f,.1*Math.sin(h),.85-f*.52,.85-f*.52,.45,0,1.36+.25*b);break
   case 'duck':set(-1.25-1.9*f,.23+.13*Math.sin(a+h),.34*Math.sin(h),.46,.35,.32);break
   case 'wizard':set(-.91+Math.cos(h+a),1.12+Math.sin(h+a),.37*Math.cos(h),.35,.51,.23,h+a);break
   case 'crab':set(-.98,.82+.84*f,(i%2?1:-1)*.71,.48,.12,.09,.7);break
   case 'puff':set(-.79+Math.cos(h+a)*.78,1.32+.54*Math.sin(a+h),.57*Math.sin(h),.25,.33,.25);break
   case 'glider':set(-1.5-f*1.67,.56+f,(i%2?1:-1)*.76,.42,.04,.21,a+h);break
   case 'vacuum':set(-.16-.9*f,1.3+f,.12,.52+f,.52+f,.6,0,1.35);break
  }
  if(kick>0){
   const swirl=Math.sin(a+h),fan=i%2?-1:1
   // Reuse the existing accents, giving each type of kick a distinct path.
   switch(r.c.fx){
    case 'water':case 'ice':case 'ink':
     o.position.y+=kick*.94*Math.sin(Math.PI*f);o.position.z+=fan*kick*f*.66;break
    case 'steam':case 'bubble':case 'magic':
     o.position.y+=kick*f*.89;o.position.z+=kick*.52*swirl;o.scale.multiplyScalar(1+kick*.23);break
    case 'paper':case 'feather':case 'parcel':
     o.rotation.y+=kick*swirl*1.7;o.position.y+=.45*kick*swirl;o.position.z+=fan*kick*.47;break
    default:
     o.scale.x*=1+kick*.48;o.position.y+=kick*.34*swirl;o.rotation.x+=kick*swirl
   }
   o.position.x-=kick*f*.68
  }
 }
}
