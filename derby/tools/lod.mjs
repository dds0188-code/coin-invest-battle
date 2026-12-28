// Bake a second profile offline. Never weld across parts or change articulated pivots.
import * as T from 'three'
import {MeshoptSimplifier as simplify} from 'three/addons/libs/meshopt_simplifier.module.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises'
await simplify.ready
await mkdir('public/lite',{recursive:true})
const loader=new GLTFLoader(), exporter=new GLTFExporter()
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide})
let before=0,after=0
// The ten bevelled spokes and 18 tread grooves on a small wheel can
// dominate a frame. Rebuild at the original hub with the same radius.
function wheel(o){
 o.geometry.computeBoundingBox()
 const radius=o.geometry.boundingBox.max.x,parts=[]
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const shape=new T.BoxGeometry(radius*1.12,.042,.034)
  shape.translate(radius*.51,0,.174*side).rotateZ(i*Math.PI*2/5)
  parts.push(shape)
 }
 for(let i=0;i<12;i++){
  const lug=new T.BoxGeometry(.036,.064,.226)
  lug.translate(radius-.018,0,0).rotateZ(i*Math.PI/6)
  parts.push(lug)
 }
 return mergeGeometries(parts)
}
function compact(o){
 const src=o.name.startsWith("wheel_spoke")?wheel(o):o.geometry, {position:p,normal:n,color:c}=src.attributes
 let indices=src.index?.array||Uint32Array.from({length:p.count},(_,i)=>i)
 before+=indices.length
 if(indices.length>240&&src===o.geometry&&o.parent.name!=="joint_balloons"){
  const [reduced]=simplify.simplify(indices,p.array,3,Math.max(144,3*Math.floor(indices.length*.047)),.026)
  if(reduced.length)indices=reduced
 }
 after+=indices.length
 const xyz=[],rgb=[],norm=[],map=new Map(),g=new T.BufferGeometry(),t=o.material.color
 g.setIndex(Array.from(indices,i=>{
  if(!map.has(i)){
   map.set(i,map.size)
   xyz.push(p.getX(i),p.getY(i),p.getZ(i))
   norm.push(n.getX(i),n.getY(i),n.getZ(i))
   rgb.push(t.r*(c?.getX(i)??1),t.g*(c?.getY(i)??1),t.b*(c?.getZ(i)??1))
  }
  return map.get(i)
 }))
 for(const [attr,data] of Object.entries({position:xyz,normal:norm,color:rgb}))g.setAttribute(attr,new T.Float32BufferAttribute(data,3))
 return g
}
for(const name of (await readdir('public/models')).filter(x=>x.endsWith('.glb'))){
 const data=await readFile('public/models/'+name)
 const {scene}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
 scene.updateMatrixWorld(true)
 const groups=new Map()
 scene.traverse(o=>{
  if(!o.isMesh)return
  if(o.isSkinnedMesh||o.morphTargetInfluences||o.material.map)throw Error('Unsupported rig '+name)
  o.geometry=compact(o);o.material=paint
  if(o.children.length||/^(joint_|Special)/.test(o.name)||o.matrix.determinant()<0)return
  if(!groups.has(o.parent))groups.set(o.parent,[])
  groups.get(o.parent).push(o)
 })
 for(const [parent,parts] of groups)if(parts.length>1){
  const g=mergeGeometries(parts.map(o=>o.geometry.applyMatrix4(o.matrix)))
  parent.remove(...parts);parent.add(new T.Mesh(g,paint))
 }
 await writeFile('public/lite/'+name,new Uint8Array(await exporter.parseAsync(scene,{binary:true})))
}
console.log('Rig triangles',before/3,'->',after/3)
