// Original low-poly rigs, baked at build time. One vertex-coloured mesh per moving part.
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {writeFile} from 'node:fs/promises'
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}}
const D=0x182238,W=0xfff4d7,Y=0xffbd27,R=0xe94542,B=0x24cece,M=0x7689a6,P=0xff779d,U=0x7854db
const pi=Math.PI,V=(...a)=>new T.Vector3(...a),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.08,side:T.DoubleSide})
function part(parent,name,x=0,y=0,z=0){
 const g=new T.Group();g.name=name;g.position.set(x,y,z);g.pieces=[];parent?.add(g);return g
}
function put(p,c,shape,x,y,z,rz=0,rx=0,ry=0){
 const g=shape.index?shape.toNonIndexed():shape
 g.deleteAttribute('uv');g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z)
 const a=new Float32Array(g.attributes.position.count*3),color=new T.Color(c)
 for(let i=0;i<a.length;i+=3)color.toArray(a,i)
 g.setAttribute('color',new T.BufferAttribute(a,3));p.pieces.push(g)
}
const oval=(p,c,x,y,z,a,b,d,r=0)=>put(p,c,new T.SphereGeometry(1,14,9).scale(a,b,d),x,y,z,r)
const box=(p,c,x,y,z,a,b,d,r=0)=>put(p,c,new RoundedBoxGeometry(a,b,d,1,.05),x,y,z,r)
const disk=(p,c,x,y,z,a,d)=>put(p,c,new T.CylinderGeometry(a,a,d,18),x,y,z,0,pi/2)
const rod=(p,c,r,...pts)=>put(p,c,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),pts.length*4,r,7,false),0,0,0)
function facet(p,c,...pts){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));g.computeVertexNormals();put(p,c,g,0,0,0)
}
function eyes(p,x,y,w,size=.12){
 for(const k of [-1,1]){
  oval(p,W,x,y,w*k,size,size*1.24,size)
  oval(p,D,x+size*.68,y,w*k+k*size*.27,size*.52,size*.8,size*.62)
  oval(p,0xffffff,x+size*1.07,y+size*.38,w*k+k*size*.48,size*.18,size*.18,size*.18)
 }
}
function wheel(p,x,z,r,i){
 const a=part(p,'joint_wheel'+i,x,r,z),k=Math.sign(z)
 disk(a,D,0,0,0,r,.17);disk(a,M,0,0,k*.09,r*.71,.03);disk(a,Y,0,0,k*.12,r*.46,.04)
 for(let j=0;j<6;j++)disk(a,D,r*.55*Math.sin(j*pi/3),r*.55*Math.cos(j*pi/3),k*.114,r*.064,.02)
}
function crab(p,s){
 box(p,D,0,.43,0,1.51,.32,.84);box(p,Y,0,.7,0,1.5,.39,.89)
 oval(p,R,0,1.03,0,.7,.49,.5);box(p,D,.3,1.13,0,.65,.41,.88)
 for(const k of [-1,1]){
  wheel(p,-.48,k*.43,.3,'back'+k);wheel(p,.46,k*.43,.29,'front'+k)
  rod(p,R,.084,[.13,1.21,k*.24],[.18,1.54,k*.3],[.24,1.65,k*.33])
  const arm=part(p,'joint_boom'+k,.29,.82,k*.38)
  rod(arm,Y,.093,[0,0,0],[.33,.38,k*.16],[.68,.24,k*.14]);disk(arm,D,.32,.37,k*.15,.14,.17)
  oval(arm,R,.76,.24,k*.14,.24,.26,.18)
  for(const sign of [-1,1]){
   const jaw=part(arm,'joint_jaw'+k+'_'+sign,.81,.24,k*.14)
   rod(jaw,R,.091,[0,0,0],[.17,sign*.23,0],[.43,sign*.14,0])
   oval(jaw,W,.43,sign*.14,0,.105,.055,.074,-sign*.5)
  }
  for(let j=0;j<4;j++)box(p,D,-.53+j*.25,.72,k*.453,.09,.25,.023,-.48)
  rod(s,Y,.05,[-.56,1.11,k*.29],[-.7,1.81,k*.43],[-1.02,2.13,k*.51])
  disk(s,R,-1,2.11,k*.51,.18,.16)
 }
 eyes(p,.26,1.65,.33,.185);box(p,Y,-.31,1.53,0,.42,.13,.45);oval(p,R,-.31,1.67,0,.13,.15,.13)
}
function puff(p,s){
 const brown=0x894235
 oval(p,brown,-.11,.67,0,.78,.65,.54);oval(p,0xffca82,.27,.63,0,.53,.48,.43)
 for(let i=0;i<9;i++)for(let j=-2;j<=2;j++){
  const a=.08+i*.344,z=j*.22,rad=.64-.06*j*j
  put(p,(i+j)%2?0xab5030:0x633042,new T.ConeGeometry(.142,.39,6),-.11-rad*Math.sin(a),.68+rad*Math.cos(a),z,a,j*.32)
 }
 oval(p,W,.68,.55,0,.37,.23,.27);oval(p,D,1,.64,0,.12,.105,.115);eyes(p,.65,.81,.23,.106)
 for(const k of [-1,1]){
  oval(p,brown,.34,1.05,k*.36,.15,.19,.105);oval(p,P,.4,1.07,k*.42,.09,.12,.066)
  for(const x of [-.35,.39]){
   const boot=part(p,'joint_leg'+k+'_'+x,x,.34,k*.24)
   oval(boot,R,.035,-.17,0,.21,.145,.13);box(boot,W,.04,-.27,0,.36,.07,.22)
  }
 }
 const pack=part(p,'joint_balloons',-.18,.95,0)
 for(const k of [-1,0,1]){
  const x=k*.52-.28,y=k?1.15:1.51
  rod(pack,D,.033,[0,0,0],[x*.74,.51,k*.14],[x,y,k*.21])
  oval(pack,[P,B,Y][k+1],x,y,k*.21,.36,.47,.34)
  oval(pack,W,x+.14,y+.22,k*.21+.24,.057,.105,.04,-.4)
 }
 put(s,R,new T.TorusGeometry(.55,.095,8,22),0,.51,0,0,pi/2)
}
function glider(p,s){
 const nose=[1.57,.72,0]
 for(const k of [-1,1]){
  const tip=[-1.26,1.04,k*.89],fold=[-.84,.54,k*.16]
  facet(p,W,nose,tip,fold);facet(p,0x86cfe5,nose,fold,[-1,.1,0]);facet(p,R,tip,[-.89,1,k*.84],[-.42,.89,k*.52])
  rod(p,B,.027,tip,nose)
  const flap=part(p,'joint_flap'+k,-.86,.84,k*.54)
  facet(flap,Y,[0,0,0],[-.48,.03,k*.18],[-.42,.5,k*.15])
  rod(s,P,.048,[-.86,.85,k*.54],[-1.35,1.17,k*.5],[-1.95,.93,k*.49])
 }
 oval(p,D,-.07,.86,0,.42,.34,.32);oval(p,0xee6d22,.09,1.34,0,.44,.41,.38)
 for(const k of [-1,1]){
  put(p,0xff761c,new T.ConeGeometry(.21,.53,4),-.02,1.72,k*.235,0,k*.25)
  oval(p,W,.29,1.23,k*.17,.24,.16,.205)
  disk(p,0x6b3126,.25,1.52,k*.28,.22,.17);disk(p,B,.26,1.53,k*.376,.166,.032)
 }
 oval(p,D,.55,1.28,0,.09,.076,.088);eyes(p,.46,1.41,.136,.078)
 const scarf=part(p,'joint_scarf',-.22,1.1,0);rod(scarf,R,.073,[0,0,0],[-.47,.23,.14],[-1.11,.17,0])
}
function vacuum(p,s){
 const rotor=part(p,'joint_brush',0,.25,0)
 put(rotor,D,new T.CylinderGeometry(.42,.47,.19,20),0,0,0)
 for(let i=0;i<14;i++){
  const a=i*pi/7;box(rotor,i%2?B:W,.46*Math.cos(a),-.118,.46*Math.sin(a),.145,.25,.13)
 }
 put(p,U,new T.CylinderGeometry(.48,.56,.42,20),0,.56,0)
 oval(p,B,0,.9,0,.46,.38,.46);box(p,D,.385,.88,0,.26,.32,.68);eyes(p,.49,.88,.175,.112)
 put(p,Y,new T.TorusGeometry(.475,.043,8,22),0,.76,0,0,pi/2)
 rod(p,D,.112,[-.35,.7,0],[-.85,1.05,0],[-.6,1.77,0],[.13,1.65,0])
 const hose=part(p,'joint_hose',.13,1.65,0)
 box(hose,M,.29,0,0,.65,.17,.17);box(hose,U,.71,0,0,.29,.28,.82);box(hose,D,.85,0,0,.06,.18,.71)
 for(let i=0;i<3;i++)put(s,[P,Y,B][i],new T.TorusGeometry(.21+i*.1,.035,6,22),1.12+i*.17,1.65,0,0,0,pi/2)
}
function manta(p,s){
 const navy=0x24498b,sky=0x55eaf1
 oval(p,navy,0,.96,0,1.04,.39,.66);oval(p,W,.15,.83,0,.88,.3,.61)
 eyes(p,.78,1.09,.31,.15)
 const tail=part(p,'joint_whip',-.7,1,0)
 rod(tail,navy,.075,[0,0,0],[-.55,.07,0],[-1,.4,0],[-1.62,.28,0])
 oval(tail,Y,-1.61,.28,0,.14,.12,.12)
 for(const k of [-1,1]){
  const fin=part(p,'joint_sail'+k,0,1,k*.35)
  oval(fin,navy,-.14,0,k*.46,.84,.17,.68)
  for(let i=0;i<3;i++){
   const z=.72+.24*i
   oval(fin,i===2?sky:navy,-.32-i*.18,.045*i,k*z,.58-.14*i,.12,.36)
   oval(fin,W,-.07-i*.21,.15+.04*i,k*z,.09,.035,.068)
  }
  rod(p,sky,.082,[.52,.95,.42*k],[.98,.96,.54*k],[1.21,1.11,.58*k])
  const lamp=part(s,'joint_lamp'+k,0,.89,.48*k)
  rod(lamp,Y,.024,[0,0,0],[-.12,-.24,0],[-.19,-.47,0])
  oval(lamp,R,-.19,-.62,0,.19,.26,.19);disk(lamp,Y,-.19,-.62,k*.16,.105,.03)
  box(lamp,Y,-.19,-.94,0,.055,.24,.05)
 }
 rod(p,D,.036,[.17,1.27,0],[.13,1.73,0],[.45,1.85,0],[.65,1.65,0])
 oval(p,Y,.65,1.61,0,.15,.15,.15)
}
function bao(p,s){
 const bamboo=0xcb7c33,tea=0x139a80
 for(let i=0;i<4;i++)put(p,i%2?bamboo:0xffcb71,new T.CylinderGeometry(.83,.81,.17,24),0,.34+i*.16,0)
 const neck=part(p,'joint_dragon',0,.8,0)
 rod(neck,tea,.28,[0,0,0],[-.29,.44,0],[-.21,.83,0],[.22,1.05,0])
 oval(neck,tea,.27,1.11,0,.55,.41,.48);oval(neck,W,.69,1,0,.42,.22,.34)
 eyes(neck,.48,1.22,.36,.12)
 for(const k of [-1,1]){
  rod(neck,Y,.061,[.08,1.29,.22*k],[-.18,1.67,.31*k],[-.45,1.76,.38*k])
  rod(neck,Y,.028,[.9,1.02,.24*k],[.74,.81,.53*k],[.02,.68,.69*k],[-.42,.9,.75*k])
  oval(neck,D,.92,1.16,.14*k,.05,.04,.05)
  for(let i=0;i<3;i++)oval(p,W,i*.42-.51,.95,.46*k,.21,.2,.21)
 }
 const lid=part(s,'joint_lid',0,2.76,0)
 put(lid,bamboo,new T.CylinderGeometry(.57,.88,.19,20),0,0,0)
 for(const k of [-1,1])oval(lid,R,k*.74,0,0,.68,.062,.14)
 oval(lid,Y,0,.19,0,.15,.14,.15)
}
function frog(p,s){
 const mint=0x71c948
 oval(p,0x148764,0,.17,0,1.24,.14,.75,.065)
 for(const k of [-1,1]){
  for(let i=0;i<3;i++)rod(p,mint,.018,[0,.3,0],[.32*(i-1),.294,.32*k],[.64*(i-1),.24,.49*k])
  const fin=part(s,'joint_petal'+k,0,.24,.46*k)
  for(let i=0;i<4;i++)oval(fin,i%2?P:W,-.21*i,.22*i,k*(.73-.105*i),.47,.15,.34,.32*i)
 }
 const rider=part(p,'joint_skier',0,.29,0)
 oval(rider,mint,0,.52,0,.46,.56,.44);oval(rider,0xffed9c,.21,.52,0,.36,.49,.39)
 oval(rider,mint,.16,1,0,.64,.39,.58)
 for(const k of [-1,1]){
  oval(rider,mint,.25,1.27,.32*k,.26,.26,.25)
  const leg=part(rider,'joint_paddle'+k,-.1,.37,.37*k)
  rod(leg,mint,.12,[0,0,0],[-.41,.04,.12*k],[-.24,-.27,.18*k])
  for(let i=0;i<3;i++)oval(leg,Y,-.09,-.28,(.13+i*.07)*k,.23,.062,.057)
  oval(rider,P,.58,.96,.36*k,.095,.05,.07)
 }
 eyes(rider,.39,1.34,.35,.156)
 rod(rider,D,.025,[.69,.95,-.28],[.765,.89,0],[.69,.95,.28])
}
function panda(p,s){
 const rust=0xb64424
 box(p,0x234467,-.04,.57,0,2.02,.49,.99)
 box(p,R,.49,.98,0,.91,.65,.85);disk(p,Y,.47,.98,0,.24,.91)
 box(p,Y,.89,.61,0,.21,.18,1.06)
 const tail=part(p,'joint_plume',-.78,.96,0)
 for(let i=0;i<7;i++)oval(tail,i%2?rust:0xffa747,-.14*i,.08*i+.008*i*i,0,.22,.24,.23)
 const face=part(p,'joint_conductor',-.38,1.41,0)
 oval(p,rust,-.42,1.04,0,.45,.54,.42);oval(face,rust,0,.2,0,.51,.42,.53)
 for(const k of [-1,1]){
  oval(face,W,-.19,.5,.36*k,.17,.21,.15)
  oval(face,W,.31,.22,.3*k,.18,.21,.186)
  const pipe=part(s,'joint_pipe'+k,.64,1.18,k*.22)
  put(pipe,D,new T.CylinderGeometry(.145,.1,.58,12),0,.29,0)
  put(pipe,Y,new T.CylinderGeometry(.18,.18,.08,12),0,.58,0)
  for(let i=0;i<3;i++)wheel(p,-.67+.65*i,.48*k,.295,i+'s'+k)
 }
 eyes(face,.415,.25,.32,.082);oval(face,W,.46,.07,0,.19,.14,.22);oval(face,D,.61,.13,0,.088,.054,.1)
 put(face,0x22436b,new T.CylinderGeometry(.36,.29,.19,14),.05,.62,0);oval(face,Y,.29,.55,0,.28,.041,.22)
}
// Moving assemblies are merged per pivot. No per-frame geometry generation.
function wheels(p,r,span){
 for(const k of [-1,1]){
  const axle=part(p,'joint_wheel'+k,span*k,r,0)
  for(const z of [-.45,.45]){
   disk(axle,D,0,0,z,r,.24);disk(axle,M,0,0,z*1.27,r*.65,.054)
   box(axle,Y,0,0,z*1.35,r,.075,.04)
  }
 }
}
function office(p,s){
 wheels(p,.19,.51)
 box(p,M,0,.34,0,1.34,.13,.96);box(p,D,0,.53,0,.19,.49,.19)
 const seat=part(p,'joint_swivel',0,.78,0)
 box(seat,0x26487a,0,0,0,1.1,.23,1)
 box(seat,0x24416b,-.52,.62,0,.19,1.4,1,.14)
 for(const z of [-.36,.36]){
  rod(seat,D,.115,[0,.26,z],[.61,.26,z],[.74,-.13,z]);oval(seat,D,.84,-.17,z,.23,.11,.14)
  rod(seat,W,.1,[0,.87,z],[.3,.6,z*1.48],[.68,.68,z]);oval(seat,0xffb58a,.68,.68,z,.14,.12,.12)
 }
 oval(seat,W,.04,.62,0,.38,.52,.43);box(seat,R,.41,.68,0,.06,.55,.15)
 oval(seat,0xffbb8a,.1,1.34,0,.46,.45,.47)
 oval(seat,D,.01,1.6,0,.51,.32,.49);eyes(seat,.49,1.31,.25,.105)
 box(seat,D,.55,1.3,0,.06,.085,.6);box(seat,W,.54,1.14,0,.05,.082,.24)
 const tie=part(seat,'joint_tie',-.27,1,0);box(tie,R,-.67,0,0,1.4,.08,.21)
 box(s,0xb7592b,0,1.18,0,2.33,.13,1.3)
 box(s,D,.85,1.51,0,.09,.59,.75,-.21);box(s,B,.79,1.51,0,.04,.47,.63,-.21)
 for(const k of [-1,1]){
  box(s,R,-1,.82,k*.54,.18,1.25,.13)
  box(s,R,.24,.56,k*.66,1.87,.28,.25,.1)
  disk(s,D,-.7,.41,k*.7,.4,.3);disk(s,Y,-.7,.41,k*.86,.24,.04)
 }
 box(s,R,-1.05,1.43,0,.54,.11,1.92,-.24)
}
function cooker(p,s){
 oval(p,0xb63338,0,.85,0,.92,.83,.85)
 put(p,R,new T.CylinderGeometry(.93,.86,.65,24),0,1,0)
 put(p,D,new T.CylinderGeometry(.965,.93,.16,24),0,1.36,0)
 for(const z of [-1,1]){
  box(p,D,0,1,z*.86,.65,.52,.14);box(p,B,0,1.08,z*.94,.43,.15,.035)
  const foot=part(p,'joint_boot'+z,0,.39,z*.44)
  oval(foot,D,.08,-.19,0,.44,.2,.25)
 }
 eyes(p,.85,1,.34,.15);oval(p,D,.91,.72,0,.06,.12,.2)
 const lid=part(p,'joint_valve',-.84,1.41,0)
 oval(lid,W,.84,.02,0,.96,.21,.92);box(lid,D,.85,.26,0,.83,.19,.21);oval(lid,Y,.39,.25,0,.14,.23,.15)
 for(let i=0;i<14;i++)oval(s,i%3?W:0xffdfa0,.44*Math.cos(i*2),1.51+i*.052,.47*Math.sin(i*2),.25,.16,.24,i)
 for(const z of [-1,1]){
  const jet=part(s,'joint_starch'+z,-.46,.87,z*.75)
  box(jet,M,-.31,0,0,.82,.49,.46);oval(jet,Y,-.83,0,0,.44,.22,.2)
  oval(jet,R,-1.13,0,0,.51,.12,.12)
 }
}
function laundry(p,s){
 box(p,B,0,1.17,0,2.31,.15,1.05);box(p,W,1,1.38,0,.41,.49,1)
 eyes(p,1.2,1.45,.3,.12)
 for(const z of [-1,1]){
  const rail=part(p,'joint_rack'+z,0,1.27,z*.47)
  rod(rail,M,.055,[-1,0,0],[-1,1,0],[0,1.07,0],[1,1,0],[1,0,0])
  for(let j=-1;j<2;j++){
   const sock=part(rail,'joint_sock'+z+'_'+j,j*.58,1,0)
   const c=[P,W,Y][j+1];box(sock,c,0,-.31,0,.31,.61,.09);box(sock,c,-.11,-.57,0,.47,.18,.13);box(sock,D,0,0,0,.1,.18,.12)
  }
  for(let i=0;i<5;i++){
   const leg=part(i%2?s:p,'joint_pin'+z+'_'+i,(i-2)*.47,1.15,z*.4)
   rod(leg,i%2?Y:M,.063,[0,0,0],[-.19,-.47,z*.26],[.02,-1,z*.33])
   oval(leg,0x173963,.09,-1.01,z*.33,.22,.14,.145)
  }
 }
}
function delivery(p,s){
 for(const k of [-1,1]){
  const wheel=part(p,'joint_wheel'+k,k*.81,.39,0)
  disk(wheel,D,0,0,0,.39,.27);disk(wheel,W,0,0,0,.26,.29);box(wheel,R,0,0,0,.13,.44,.32)
 }
 box(p,R,0,.68,0,1.85,.35,.62);box(p,Y,.74,.96,0,.35,.86,.68,.27);oval(p,W,.98,1.29,0,.23,.2,.24)
 box(p,R,-.91,1.21,0,.88,.81,.91);box(p,W,-.91,1.54,0,.96,.16,.96)
 const hen=part(p,'joint_hen',0,.86,0)
 oval(hen,W,0,.44,0,.53,.59,.45);oval(hen,W,.19,1,0,.5,.48,.49)
 for(let i=0;i<3;i++)oval(hen,R,-.11+i*.22,1.42,0,.15,.22,.12)
 eyes(hen,.57,1.05,.25);oval(hen,Y,.73,.89,0,.27,.1,.19)
 for(const z of [-1,1]){
  oval(hen,Y,0,.04,z*.42,.27,.1,.14)
  oval(hen,W,.32,.45,z*.4,.39,.15,.14,.07)
  const wing=part(s,'joint_drum'+z,-.54,1.28,z*.42)
  for(let i=0;i<5;i++)oval(wing,i%2?0xf68a1c:Y,-i*.19,.11*i,z*(1-i*.094),.29,.15,1-i*.09)
  oval(wing,W,-.44,.39,z*1.65,.16,.12,.31)
 }
}
for(const [id,build] of Object.entries({crab,puff,glider,vacuum,manta,bao,frog,panda,office,cooker,laundry,delivery})){
 const root=part(null,id),special=part(root,'Special')
 build(root,special)
 root.traverse(g=>{
  if(!g.pieces?.length)return
  g.add(new T.Mesh(mergeVertices(mergeGeometries(g.pieces)),mat))
 })
 const data=await new GLTFExporter().parseAsync(root,{binary:true})
 await writeFile('public/models/'+id+'.glb',new Uint8Array(data))
 console.log(id,data.byteLength)
}
