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
for(const [id,build] of Object.entries({crab,puff,glider,vacuum})){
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
