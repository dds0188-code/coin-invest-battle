// Keep authored meshes, pivots, normals and materials. For slow frames only,
// drop subpixel triangles on the broadcast camera. Never simplify photo finishes.
import * as T from 'three'
const cache=new WeakMap()
let library
export function prepareDetail(racers){
 const jobs=[]
 for(const r of racers){
  r.detail=[]
  r.model.traverse(part=>{
   const full=part.geometry
   if(!part.isMesh||!full.index||full.index.count<720||part.parent.name==='joint_balloons')return
   const pair={part,full}
   r.detail.push(pair)
   if(!cache.has(full))jobs.push(pair)
  })
 }
 if(!jobs.length)return
 library??=import('three/addons/libs/meshopt_simplifier.module.js').then(async m=>{
  await m.MeshoptSimplifier.ready
  return m.MeshoptSimplifier
 })
 library.then(engine=>{
  if(!engine.supported)return
  function run(){
   const start=performance.now()
   while(jobs.length){
    const {part,full}=jobs.pop()
    if(!cache.has(full)){
     const pos=full.attributes.position
     if(!pos.isInterleavedBufferAttribute&&pos.itemSize===3){
      const [indices,error]=engine.simplify(full.index.array,pos.array,3,Math.max(240,3*Math.floor(full.index.count*.066)),.012)
      if(indices.length&&indices.length<full.index.count*.85){
       const reduced=new T.BufferGeometry()
       for(const [key,attr] of Object.entries(full.attributes))reduced.setAttribute(key,attr)
       reduced.setIndex(new T.BufferAttribute(indices,1))
       reduced.boundingBox=full.boundingBox
       reduced.boundingSphere=full.boundingSphere
       cache.set(full,{reduced,error})
       full.addEventListener('dispose',()=>reduced.dispose())
      }else cache.set(full,null)
     }
    }
    if(performance.now()-start>2)break
   }
   if(jobs.length)setTimeout(run,20)
  }
  run()
 }).catch(()=>{ /* No WASM support: stay on the original mesh. */ })
}
export function detail(r,small){
 for(const {part,full} of r.detail||[]){
  const entry=small&&cache.get(full)
  part.geometry=entry?entry.reduced:full
 }
}
