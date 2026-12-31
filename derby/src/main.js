import {prepareDetail,detail} from './detail.js'
import {ceremony} from './ceremony.js';
import './style.css';
import {dress,act} from './signatures.js';
import {rig,stunt} from './stunts.js';
import {oval,station,doubleLoop} from './oval.js';
import {field,stadium,grand,rally,sprint,encore,STEP} from './shared.js';
let revealed=[],shared=true,round,offset=0,busy=false,timer,requesting=0;
const serverTime=()=>performance.now()+offset;
import {practiceRace,practicePace} from './practice.js'
const pace=()=>shared?(round?.pace||1):practicePace;
const studioCourses=[encore,...courses.map(c=>({...c,studio:true}))]
let ceremonyStart=0
function displayFrame(rs){
 if(!course.studio)return rs
 const scale=course.length/course.meters
 return rs.map(s=>({...s,x:s.x*scale}))
}
let raceClock=0,trial,hosting=false,stableFrames=0;


import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {finishers,characters,courses,weathers} from './data.js';
import {envelope,chooseRoster,createRace,sampleFrame,rng} from './race.js';
const $=id=>document.getElementById(id), el=$('stage'), canvas=$('view');
const mobile=matchMedia('(max-width:720px)').matches;
let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false})}catch(e){$('loading').textContent='이 기기는 WebGL 2를 지원하지 않습니다.';throw e}
const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
const software=debug&&/swiftshader|llvmpipe|software|warp/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
let lite=false
try{lite=localStorage.getItem('track.detail')==='eco'}catch{}
let pendingLite=lite
const quality=()=>{$('quality').textContent=(lite===pendingLite?'화질 · ':'다음 경기 · ')+(pendingLite?'절전':'원본')}
$('quality').onclick=()=>{
 pendingLite=!pendingLite
 try{localStorage.setItem('track.detail',pendingLite?'eco':'full')}catch{}
 quality()
}
quality()
let density=Math.min(devicePixelRatio,lite?.8:mobile?1.5:1.4);
renderer.setPixelRatio(density);renderer.shadowMap.enabled=false;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-15,15,8,-8,.1,600);
// The live broadcast has parallax. Keep the independent orthographic
// camera for calibration, finish replays and the medal stand.
const broadcast=new THREE.PerspectiveCamera(35,1,.35,84)
const hemi=new THREE.HemisphereLight(0xeaf8ff,0x455843,1.45);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffebce,2.45);sun.position.set(-8,14,11);sun.castShadow=true;sun.shadow.mapSize.set(512,512);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;sun.shadow.camera.top=13;sun.shadow.camera.bottom=-13;sun.shadow.camera.near=.1;sun.shadow.camera.far=55;sun.shadow.bias=-.0008;sun.shadow.normalBias=.035;scene.add(sun,sun.target);
const fill=new THREE.DirectionalLight(0x9ac6ef,.80);fill.position.set(6,6,-9);scene.add(fill);
function illuminate(){if(!lite&&!scene.environment){const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.035).texture;room.dispose();pmrem.dispose();}}
illuminate()
// Degrade shading once if the GPU cannot sustain animation. Keep the same rigs and timing.
const simple=new WeakMap()
let economical=lite,reduceGeometry=false
function cutShading(root){
 root.traverse(node=>{
  const m=node.material
  if(!m?.isMeshStandardMaterial)return
  if(!simple.has(m)&&(lite&&m.vertexColors||software)){
   // One light ramp per vertex instead of PBR per pixel on software GPUs.
   const mat=new THREE.MeshBasicMaterial({color:m.color,vertexColors:m.vertexColors,map:m.map,
    side:m.side,transparent:m.transparent,opacity:m.opacity,toneMapped:false})
   if(root!==stageWorld){
    // Keep authored colour, curvature and metallic highlights without sampling
    // the environment for every software-rendered pixel.
    const gloss=Math.min(1,.17+.62*m.metalness+.24*(1-m.roughness))
    mat.customProgramCacheKey=()=> 'track-key-light'
    mat.onBeforeCompile=shader=>{
     shader.uniforms.gloss={value:gloss}
     shader.vertexShader='varying vec2 lightPair;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec3 n=normalize(normalMatrix*normal);
      vec3 key=normalize(vec3(-0.43,0.78,0.52));
      float rim=1.-abs(n.z);
      lightPair=vec2(.39+.26*n.y+.62*max(0.,dot(n,key))+.16*rim*rim,
        pow(max(0.,dot(n,normalize(key+vec3(0.,0.,1.)))),16.));`)
     shader.fragmentShader='varying vec2 lightPair; uniform float gloss;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight=outgoingLight*max(.24,lightPair.x)+vec3(gloss*lightPair.y);
      #include <opaque_fragment>`)
    }
   }
   simple.set(m,mat)
  }
  if(!simple.has(m))simple.set(m,new THREE.MeshLambertMaterial({
   color:m.color,vertexColors:m.vertexColors,map:m.map,side:m.side,
   emissive:m.emissive,emissiveIntensity:m.emissiveIntensity,transparent:m.transparent,opacity:m.opacity
  }))
  node.material=simple.get(m)
 })
}
const loader=new GLTFLoader(), modelCache=new Map(), thumbnails=new Map();const ASSET=import.meta.env.BASE_URL;
let stageWorld=new THREE.Group();scene.add(stageWorld);let raceGroup=new THREE.Group();scene.add(raceGroup);
const meshMat=(col,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color:col,roughness:rough,metalness:metal});
const turfCanvas=document.createElement('canvas');turfCanvas.width=turfCanvas.height=128;const ct=turfCanvas.getContext('2d');ct.fillStyle='#73844b';ct.fillRect(0,0,128,128);const rr=rng(5327);for(let i=0;i<2400;i++){let h=65+rr()*40;ct.fillStyle='rgba('+Math.floor(h*.7)+','+Math.floor(h*1.2)+','+Math.floor(h*.68)+','+(.11+rr()*.26)+')';ct.fillRect(rr()*128,rr()*128,1+rr()*2,1+rr()*4)}const turfTex=new THREE.CanvasTexture(turfCanvas);turfTex.wrapS=turfTex.wrapT=THREE.RepeatWrapping;turfTex.colorSpace=THREE.SRGBColorSpace;turfTex.repeat.set(200,200);
const finals=ceremony(scene,()=>stageWorld,camera,$('medals'));
let count=4,course=courses[0],weather=weathers[0],roster=[],racers=[],race=null,state='loading',generation=0,elapsed=0,countdown=0,seed=0,eventsSeen=0,replayTime=0,replayEnd=0,finishMode=false,follow=0,frameLast=performance.now(),lastUI=0,paused=false,soundOn=false,actx=null,photo=false,firstFinish=null,allLoaded=false;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const fmt=t=>{const n=Math.max(0,t/pace()),m=Math.floor(n/60),s=Math.floor(n%60),cs=Math.floor((n%1)*100);return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+'.'+String(cs).padStart(2,'0')};
const freshSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const laneSpace=()=>course.metric?2.7:shared?1.75:1.34;
let pathFn, trackWidth=8;
function path(p){
 if(course.metric){const [x,z]=course.rally?doubleLoop.oval(p):oval(p);return new THREE.Vector3(x,0,z)}
 const d=course.length/(course.laps||1); if(course.shape==='oval'){
  if(shared){
   // A straight at the stripe keeps each lane and the judging plane parallel.
   const q=((p+36)%d+d)%d,rad=16,arc=(d-80)/2;
   if(q<40)return new THREE.Vector3((q-36)*.85,0,0);
   if(q<40+arc){const a=(q-40)*Math.PI/arc;return new THREE.Vector3(3.4+rad*Math.sin(a),0,rad*(Math.cos(a)-1))}
   if(q<80+arc)return new THREE.Vector3(3.4-(q-40-arc)*.85,0,-2*rad);
   const a=(q-80-arc)*Math.PI/arc;return new THREE.Vector3(-30.6-rad*Math.sin(a),0,-rad*(1+Math.cos(a)))
  }
  // slightly stretched stadium ellipse; angle at starting line, tangent along x
  const a=d/(Math.PI*2)*1.20,b=d/(Math.PI*2)*.77; const angle=(p/d)*Math.PI*2;return new THREE.Vector3(a*Math.sin(angle),0,b*(Math.cos(angle)-1));
 }
 if(course.shape==='curve')return new THREE.Vector3(p,0,4.2*Math.sin(p/17)+3.4*Math.sin(p/34));
 return new THREE.Vector3(p,0,0);
}
function pathInfo(p){const pos=path(p),dir=path(p+.035).sub(path(p-.035)).normalize(),normal=new THREE.Vector3(-dir.z,0,dir.x);return{pos,dir,normal}}
function trackPos(p,lane){const f=pathInfo(p);return f.pos.clone().addScaledVector(f.normal,lane);}
function addBox(parent,w,h,d,mat,x,y,z){let m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);parent.add(m);m.receiveShadow=true;return m}
// Keep the original index buffers and materials. Cull contiguous runs without
// rebuilding geometry, even at the lap seam and during replay camera changes.
const runs=[], trackView=new THREE.Frustum(), trackVP=new THREE.Matrix4()
function registerTrack(mesh,stride){
 const geo=mesh.geometry, indices=geo.index, positions=geo.attributes.position
 const blocks=[],point=new THREE.Vector3()
 for(let start=0;start<indices.count;start+=stride){
  const box=new THREE.Box3(), end=Math.min(indices.count,start+stride)
  for(let j=start;j<end;j++)box.expandByPoint(point.fromBufferAttribute(positions,indices.getX(j)))
  blocks.push({box,start,end})
 }
 runs.push({geo,blocks})
}
function trimTrack(cam){
 cam.updateMatrixWorld()
 trackView.setFromProjectionMatrix(trackVP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 for(const {geo,blocks} of runs){
  let start=Infinity,end=0
  for(const b of blocks)if(trackView.intersectsBox(b.box)){
   start=Math.min(start,b.start);end=b.end
  }
  geo.setDrawRange(end?start:0,end?end-start:0)
 }
}
function addPosts(batch){
 const matrix=new THREE.Matrix4()
 for(let i=0;i<batch.count;i+=12){
  const group=new THREE.InstancedMesh(batch.geometry,batch.material,Math.min(12,batch.count-i))
  for(let j=0;j<group.count;j++){
   batch.getMatrixAt(i+j,matrix);group.setMatrixAt(j,matrix)
  }
  group.computeBoundingSphere()
  stageWorld.add(group)
 }
}
function strip(offset,width,y,mat,from=-12,to=course.length+13){
 const steps=Math.max(50,Math.ceil((to-from)/(course.rally?2.4:1.5))),vs=[],uv=[],ix=[];
 for(let j=0;j<=steps;j++){let p=from+(to-from)*j/steps;for(let s of [-1,1]){let v=trackPos(p,offset+s*width/2);vs.push(v.x,y,v.z);uv.push(p*.15,s===-1?0:1)}if(j<steps){let a=j*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vs,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat);m.receiveShadow=true;stageWorld.add(m);registerTrack(m,72);return m
}
function disposeTree(root){root.traverse(o=>{if(o.isMesh&&o.userData.world){o.geometry.dispose();if(o.material&&!Array.isArray(o.material))o.material.dispose()}});root.removeFromParent()}
function buildWorld(){
 runs.length=0
 disposeTree(stageWorld);stageWorld=new THREE.Group();scene.add(stageWorld);
 trackWidth=Math.max(6,count*laneSpace()+1);scene.background=new THREE.Color(weather.sky);scene.fog=new THREE.Fog(weather.sky,39,course.rally?82:200);sun.intensity=weather.id==='night'?1.15:weather.id==='rain'?1.3:2.6;hemi.intensity=weather.id==='night'?1.0:1.45;fill.intensity=weather.id==='night'?1.55:.7;
 const ground=meshMat(weather.ground,.96);ground.map=turfTex;const plane=new THREE.Mesh(new THREE.PlaneGeometry(800,800),ground);plane.rotation.x=-Math.PI/2;plane.position.y=-.035;plane.receiveShadow=true;plane.renderOrder=5;stageWorld.add(plane);
 const trackMat=meshMat(weather.id==='rain'?0x887260:0xe6bd86,.97);const sand=document.createElement('canvas');sand.width=sand.height=128;const sx=sand.getContext('2d');sx.fillStyle='#a89c8e';sx.fillRect(0,0,128,128);const sr=rng(314);for(let q=0;q<8500;q++){let k=100+sr()*100;sx.fillStyle='rgba('+k+','+k+','+k+',.26)';sx.fillRect(sr()*128,sr()*128,1,1)}const sandTex=new THREE.CanvasTexture(sand);sandTex.wrapS=sandTex.wrapT=THREE.RepeatWrapping;sandTex.repeat.set(shared?18:5,7);sandTex.colorSpace=THREE.SRGBColorSpace;trackMat.map=sandTex;trackMat.side=THREE.DoubleSide;const laneMat=meshMat(0x9b906d);laneMat.side=THREE.DoubleSide;const borderMat=meshMat(0xb1b78c);borderMat.side=THREE.DoubleSide;
 const from=course.shape==='oval'?0:-14,to=course.shape==='oval'?course.length/(course.laps||1):course.length+16;
 strip(0,trackWidth,.018,trackMat,from,to);strip(-trackWidth/2,.18,.026,borderMat,from,to);strip(trackWidth/2,.18,.026,borderMat,from,to);
 if(course.metric){
  const stripe=addBox(stageWorld,.06,.018,trackWidth,meshMat(0xffb733),0,.076,0)
  stripe.name='Scoring centre'
 }
 if(shared||course.metric){
  // Short alternating rail markings give the tracking camera a fixed speed reference.
  const edge=new THREE.InstancedMesh(new THREE.BoxGeometry(.92,.08,.21),meshMat(0xffedb0),80);
  const marker=new THREE.Object3D();
  for(let i=0;i<80;i++){
   const x=to*(i%40)/40,v=trackPos(x,(i<40?-1:1)*trackWidth/2);
   marker.position.set(v.x,.06,v.z);const dir=pathInfo(x).dir;
   marker.rotation.y=-Math.atan2(dir.z,dir.x);marker.updateMatrix();edge.setMatrixAt(i,marker.matrix)
  }
  stageWorld.add(edge)
 }
 // fine naturally weathered racing lane boundaries
 for(let i=1;i<count;i++)strip((i-count/2)*laneSpace(),.027,.035,laneMat,from,to);
 const railM=meshMat(0xd3dbd6,.42,.12),postM=meshMat(0x66777c,.5,.15),mul=course.shape==='oval'?1:0;
 for(let side of [-1,1]){
  const offset=side*(trackWidth/2+.7);let pts=[];
  for(let j=0;j<=Math.ceil((to-from)/2);j++){let p=from+(to-from)*j/Math.ceil((to-from)/2);const v=trackPos(p,offset);v.y=.60;pts.push(v)}
  let rail=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.max(30,pts.length*(lite?1:2)),.055,lite||software?3:6,false),railM);stageWorld.add(rail);
  // Front rail kept low so racers and labels remain visible.
  if(side===1)rail.geometry.scale(1,.75,1);
  registerTrack(rail,24*6*rail.geometry.parameters.radialSegments);
  const posts=new THREE.InstancedMesh(new THREE.BoxGeometry(.09,.75,.09),postM,Math.floor((to-from)/4)+1),matrix=new THREE.Matrix4();for(let j=0;j<posts.count;j++){let p=from+j*4, v=trackPos(p,offset);matrix.makeTranslation(v.x,.35,v.z);posts.setMatrixAt(j,matrix)}addPosts(posts);
 }
 const lineMats=[meshMat(0xe9e9db),meshMat(0x26343b)],lineDepth=.7;for(let i=0;i<Math.ceil(trackWidth/.45);i++){for(let j=0;j<2;j++){let a=(i+.5)*trackWidth/Math.ceil(trackWidth/.45)-trackWidth/2, f=pathInfo(course.length+(j-.5)*lineDepth/2),v=f.pos.clone().addScaledVector(f.normal,a);const b=addBox(stageWorld,lineDepth/2,.027,trackWidth/Math.ceil(trackWidth/.45),lineMats[(i+j)%2],v.x,.047,v.z);b.rotation.y=-Math.atan2(f.dir.z,f.dir.x)}}
 // Starting and finishing architecture.
 for(let p of [0,course.length]){const f=pathInfo(p);if(p===0&&course.shape==='oval')continue;const v=trackPos(p,-trackWidth/2-.65);addBox(stageWorld,.12,2.7,.12,meshMat(0x294e50),v.x,1.35,v.z);let flag=addBox(stageWorld,1.3,.55,.10,meshMat(p===0?0x319285:0xb94438),v.x+.62,2.47,v.z);flag.rotation.y=-Math.atan2(f.dir.z,f.dir.x);const c=document.createElement('canvas');c.width=256;c.height=100;let x=c.getContext('2d');x.fillStyle=p===0?'#277d70':'#b43933';x.fillRect(0,0,256,100);x.fillStyle='#f6e8cf';x.font='bold 46px sans-serif';x.textAlign='center';x.fillText(p===0?'START':'FINISH',128,66);let tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;let m=new THREE.Mesh(new THREE.PlaneGeometry(1.28,.53),new THREE.MeshBasicMaterial({map:tx}));m.position.copy(flag.position);m.position.addScaledVector(f.normal,.06);m.rotation.y=flag.rotation.y;stageWorld.add(m)}
 // Stadium buildings recede behind the rail, with multilevel seats and individualized fans.
 const block=meshMat(0x849ca0),seat=meshMat(0x364d5c),roof=meshMat(0x567585,.55,.3);const fanColors=[0xb99261,0x8faca4,0xdad7b7,0xb26b55,0x597f9a];
 let stadiumPoints=course.shape==='oval'?[0,to*.15,to*.35,to*.55,to*.78]:Array.from({length:Math.ceil(course.length/19)},(_,i)=>i*19+7);
 const crowdPositions=[];for(const p of stadiumPoints){const f=pathInfo(p),v=f.pos.clone().addScaledVector(f.normal,-trackWidth/2-5.4);const stand=new THREE.Group();stand.position.copy(v);stand.rotation.y=-Math.atan2(f.dir.z,f.dir.x);stageWorld.add(stand);stand.updateMatrixWorld();addBox(stand,16,1.5,4.8,block,0,.75,0);for(let row=0;row<4;row++){addBox(stand,15.7,.40,1.0,seat,0,1.6+row*.49,1.55-row*.92);for(let j=0;j<29;j+=lite||software?3:1){let pos=new THREE.Vector3(-7.4+j*.52,2.04+row*.49,1.55-row*.92);pos.applyMatrix4(stand.matrixWorld);crowdPositions.push(pos)}}let canopy=addBox(stand,16.4,.15,5.2,roof,0,4.47,-.15);canopy.rotation.x=.06;for(let x of [-7.7,0,7.7])addBox(stand,.10,3.6,.12,roof,x,2.6,-2.3)}
 const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.88}),heads=new THREE.InstancedMesh(lite||software?new THREE.OctahedronGeometry(.123):new THREE.SphereGeometry(.115,7,5),mat,crowdPositions.length),bodies=new THREE.InstancedMesh(lite||software?new THREE.BoxGeometry(.22,.39,.22):new THREE.CapsuleGeometry(.12,.27,3,6),mat,crowdPositions.length),matrix=new THREE.Matrix4(),color=new THREE.Color();
 crowdPositions.forEach((p,i)=>{matrix.makeTranslation(p.x,p.y+.23,p.z);heads.setMatrixAt(i,matrix);heads.setColorAt(i,color.setHex(0xcfaa83));matrix.makeTranslation(p.x,p.y,p.z);bodies.setMatrixAt(i,matrix);bodies.setColorAt(i,color.setHex(fanColors[i%fanColors.length]))});// Cull each grandstand separately, including when the camera tracks a bend.
 for(const batch of [heads,bodies]){
  const per=crowdPositions.length/stadiumPoints.length
  for(let i=0;i<batch.count;i+=per){
   const section=new THREE.InstancedMesh(batch.geometry,batch.material,per)
   for(let j=0;j<per;j++){
    batch.getMatrixAt(i+j,matrix);section.setMatrixAt(j,matrix)
    batch.getColorAt(i+j,color);section.setColorAt(j,color)
   }
   stageWorld.add(section)
  }
 }
 // Advertising boards and course distance markers without obstructing the track.
 for(let p=14;p<to;p+=course.rally?28:16){const f=pathInfo(p),v=f.pos.clone().addScaledVector(f.normal,-trackWidth/2-2.3);const m=addBox(stageWorld,3.4,.52,.10,meshMat(0x235056),v.x,.63,v.z);m.rotation.y=-Math.atan2(f.dir.z,f.dir.x);const c=document.createElement('canvas');c.width=256;c.height=48;const ctx=c.getContext('2d');ctx.fillStyle='#204650';ctx.fillRect(0,0,256,48);ctx.fillStyle='#e3c67e';ctx.font='bold 21px sans-serif';ctx.textAlign='center';ctx.fillText(p%32===14?'TURBO DERBY':'WORLD CUP',128,32);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.3,.48),new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide}));sign.position.copy(v);sign.position.y=.64;sign.position.addScaledVector(f.normal,.066);sign.rotation.y=m.rotation.y;stageWorld.add(sign)}
 // Batch static rails, seats and the chequered stripe by material.
 stageWorld.updateMatrixWorld(true)
 const batches=new Map()
 stageWorld.traverse(o=>{
  if(o.geometry?.type!=='BoxGeometry'||o.isInstancedMesh)return
  if(!batches.has(o.material))batches.set(o.material,[])
  batches.get(o.material).push(o)
 })
 for(const [material,items] of batches){
  if(items.length<3)continue
  const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(),material,items.length)
  items.forEach((it,i)=>{
   const {width,height,depth}=it.geometry.parameters
   mesh.setMatrixAt(i,it.matrixWorld.clone().scale(new THREE.Vector3(width,height,depth)))
   it.removeFromParent();it.geometry.dispose()
  })
  stageWorld.add(mesh)
 }
 stageWorld.traverse(o=>{if(o.isMesh){o.userData.world=true;o.matrixAutoUpdate=false;o.updateMatrix()}});
}
async function load(c){if(!modelCache.has(c.id)){modelCache.set(c.id,loader.loadAsync(ASSET+(lite?'lite/':'models/')+c.id+'.glb').then(({scene})=>{if(lite)cutShading(scene);return scene}).catch(e=>{modelCache.delete(c.id);throw e}))}return modelCache.get(c.id)}
// Generated once from the full rigs in the gallery. Never stall a live frame
// for a synchronous GPU readback or an image encoder.
import portraits from '../tools/portraits.json'
function thumbnail(c){
 const data='data:image/webp;base64,'+portraits[c.id]
 thumbnails.set(c.id,data)
 return data
}
const fxConfig={
 paper:{col:0xe8bf6d,geo:new THREE.PlaneGeometry(.22,.31),spread:.85,gravity:1.5},
 jet:{col:0xff6a21,geo:new THREE.ConeGeometry(.12,.45,7),spread:.4,gravity:-.08},
 parcel:{col:0xca915b,geo:new THREE.BoxGeometry(.22,.15,.18),spread:.8,gravity:1.7},
 feather:{col:0xdbc19d,geo:new THREE.ConeGeometry(.07,.35,5),spread:.85,gravity:.25},
 ice:{col:0x63c6ef,geo:new THREE.OctahedronGeometry(.16),spread:.64,gravity:1.5},
 spark:{col:0xffbc49,geo:new THREE.BoxGeometry(.075,.36,.075),spread:.5,gravity:1.0},
 ink:{col:0xa768cc,geo:new THREE.SphereGeometry(.15,7,5),spread:.6,gravity:.8},
 thorn:{col:0x8ac64a,geo:new THREE.ConeGeometry(.06,.32,5),spread:1.1,gravity:.9},
 water:{col:0x48b5e9,geo:new THREE.SphereGeometry(.13,8,5),spread:.65,gravity:2.1},
 steam:{col:0xe7ac5d,geo:new THREE.SphereGeometry(.19,8,5),spread:.5,gravity:-.55},
 bubble:{col:0x75cfe0,geo:new THREE.SphereGeometry(.13,9,6),spread:.8,gravity:-.38},
 magic:{col:0xbe7bf8,geo:new THREE.OctahedronGeometry(.15),spread:.85,gravity:-.28}};
const fxGroups={};const dummy=new THREE.Object3D();for(const [key,conf] of Object.entries(fxConfig)){const mat=new THREE.MeshStandardMaterial({color:conf.col,emissive:conf.col,emissiveIntensity:key==='jet'||key==='spark'||key==='magic'?.52:.07,roughness:key==='water'?.2:.62,side:THREE.DoubleSide});const mesh=new THREE.InstancedMesh(conf.geo,mat,240);mesh.count=0;mesh.visible=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);mesh.frustumCulled=false;scene.add(mesh);fxGroups[key]={mesh,list:[],conf}}
const particles=[],systems=Object.values(fxGroups)
let fxRand=rng(123)
function emit(r,isUlt,dt){
 const g=fxGroups[r.c.fx],rate=(isUlt?42:17)*(lite||software?.58:1)
 r.emit=(r.emit||0)+Math.min(dt,.08)*rate
 while(r.emit>=1){
  r.emit--
  if(g.list.length>=240)continue
  const p=particles.pop()||{pos:new THREE.Vector3(),vel:new THREE.Vector3()}
  p.pos.copy(r.g.position).addScaledVector(r.dir,-.65-fxRand()*.35)
  p.pos.y+=.3+fxRand()*.75
  p.scale=(isUlt?1.35:.9)*(.6+fxRand()*.8)
  p.vel.copy(r.dir).multiplyScalar(-.7-fxRand()*2.2)
  p.vel.x+=(fxRand()-.5)*g.conf.spread;p.vel.z+=(fxRand()-.5)*g.conf.spread*2
  p.vel.y=.18+fxRand()*1.6;p.life=1.1+fxRand()*.8;p.age=0;p.rot=fxRand()*6.28
  g.list.push(p)
 }
}
const effectVolume=new THREE.Frustum(),vp=new THREE.Matrix4(),particleBounds=new THREE.Sphere()
function updateEffects(dt){
 const cam=course.rally&&state==='running'?broadcast:camera
 cam.updateMatrixWorld()
 effectVolume.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 for(const {mesh,list,conf} of systems){
  let count=0
  for(let j=list.length-1;j>=0;j--){
   const p=list[j];p.age+=dt
   if(p.age>=p.life){list[j]=list[list.length-1];list.pop();particles.push(p);continue}
   p.vel.y-=conf.gravity*dt;p.pos.addScaledVector(p.vel,dt)
   if(!effectVolume.intersectsSphere(particleBounds.set(p.pos,.55)))continue
   dummy.position.copy(p.pos);dummy.rotation.set(p.rot+p.age,p.rot-p.age*2,p.rot+p.age*.5)
   dummy.scale.setScalar(p.scale*Math.max(.05,1-p.age/p.life));dummy.updateMatrix()
   mesh.setMatrixAt(count++,dummy.matrix)
  }
  mesh.visible=count>0;mesh.count=count
  if(count){
   mesh.instanceMatrix.clearUpdateRanges()
   mesh.instanceMatrix.addUpdateRange(0,count*16)
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}
function clearFX(){for(const g of systems){particles.push(...g.list);g.list.length=0;g.mesh.visible=false;g.mesh.count=0}}
function rateSound(type){if(!soundOn)return;try{actx??=new AudioContext();actx.resume();const now=actx.currentTime;for(let i=0;i<(type==='finish'?3:1);i++){const o=actx.createOscillator(),g=actx.createGain();o.type=type==='ultimate'?'sawtooth':'triangle';o.frequency.setValueAtTime((type==='finish'?440+i*160:type==='start'?360:type==='ultimate'?180:490),now+i*.13);o.frequency.exponentialRampToValueAtTime(type==='ultimate'?620:260,now+i*.13+.23);g.gain.setValueAtTime(.0001,now+i*.13);g.gain.exponentialRampToValueAtTime(.055,now+i*.13+.015);g.gain.exponentialRampToValueAtTime(.0001,now+i*.13+.25);o.connect(g);g.connect(actx.destination);o.start(now+i*.13);o.stop(now+i*.13+.26)}}catch{}}
function comment(text,kind=''){ $('comment').textContent=text; if(kind==='ultimate') $('ticker').style.borderColor='#fbb96e';else $('ticker').style.borderColor=''; }
function log(text,t,kind=''){const node=document.createElement('div');node.className='event '+(kind==='ultimate'?'ult':'');let b=document.createElement('b');b.textContent=fmt(t);let d=document.createElement('span');d.textContent=text;node.append(b,d);$('log').prepend(node);while($('log').children.length>9)$('log').lastChild.remove()}
function setPhase(p){$('phase').textContent=p}
function rosterHTML(){ $('roster').innerHTML=roster.map((c,i)=>'<div class="runner" data-i="'+i+'"><span class="num" style="background:'+c.color+'">'+(i+1)+'</span><img src="'+(thumbnails.get(c.id)||'')+'" alt=""><div class="desc"><strong>'+c.name+'</strong><small>'+c.title+'</small></div><span class="rank">대기</span></div>').join('');$('trackMap').innerHTML=roster.map((c,i)=>'<span class="marker" id="marker'+i+'" style="background:'+c.color+';left:0%">'+(i+1)+'</span>').join('')}
function controls(){const locked=hosting||!!trial||!!suite&&!suite.mine;const ready=state==='ready',live=state==='running'||state==='countdown',result=state==='result',replaying=state==='replay'||state==='photo';$('start').disabled=!ready||locked;$('new').disabled=state==='loading'||live||replaying;$('pause').disabled=!live&&state!=='replay';$('pause').textContent=paused?'▶ 계속하기':'Ⅱ 일시정지';$('replay').disabled=!result&&!replaying;$('photo').disabled=!result&&!replaying;['count','course','weather'].forEach(id=>$(id).disabled=locked||!ready&&state!=='result');$('assign').disabled=locked;$('pause').hidden=true;$('new').disabled||=hosting||!!trial&&(!trial.mine||serverTime()<trial.until)}
async function prepare(newRoster=true){
 finals.reset(racers);$('roster').querySelectorAll('.runner').forEach(o=>o.hidden=false);
 let token=++generation;state='loading';paused=false;race=null;elapsed=0;firstFinish=null;follow=0;finishMode=false;photo=false;clearFX();$('loading').hidden=false;$('countdown').textContent='';$('results').innerHTML='<span class="muted">경기 종료 후 판독 결과가 공개됩니다.</span>';$('log').innerHTML='<p class="muted">경기가 시작되면 주요 장면이 표시됩니다.</p>';controls();
 if(lite!==pendingLite){
  lite=pendingLite;reduceGeometry=false;economical=lite;quality();illuminate()
  density=Math.min(devicePixelRatio,lite?.8:mobile?1.5:1.4);renderer.setPixelRatio(density)
  for(const task of modelCache.values())task.then(base=>base.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})).catch(()=>{})
  modelCache.clear();thumbnails.clear();stageWorld.userData.course=null
 }
 if(shared){count=8;course=round.track===5?encore:round.track===4?sprint:round.track===3?rally:round.track===2?grand:stadium;weather=weathers[0];roster=field(round.draw,round.pool??12)}
 else{
 count=Number($('count').value);course=studioCourses.find(c=>c.id===$('course').value)||courses[0];seed=freshSeed();weather=$('weather').value==='random'?weathers[Math.floor(rng(seed^47)()*weathers.length)]:weathers.find(w=>w.id===$('weather').value);
 if(newRoster||roster.length!==count)roster=chooseRoster(count,seed);
 }
 try{const models=await Promise.all(roster.map(load));if(token!==generation)return;raceGroup.clear();racers=[];for(let i=0;i<count;i++){
   const c=roster[i],base=models[i],g=new THREE.Group(),model=base.clone(true);g.add(model);raceGroup.add(g);const joints=[];model.traverse(o=>{if(o.name.startsWith('joint_'))joints.push({o,rest:o.rotation.clone(),pos:o.position.clone(),scale:o.scale.clone()})});const special=model.getObjectByName('Special');if(special)special.visible=false;const box=new THREE.Box3();model.updateMatrixWorld(true);model.traverse(o=>{if(!o.isMesh)return;let node=o;while(node&&node!==model){if(node===special)return;node=node.parent}o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));});const h=box.max.y;model.position.x=-box.max.x;const lane=(i-(count-1)/2)*laneSpace();const r={i,c,g,model,joints,special,h,lane,baseX:-box.max.x,width:box.max.x-box.min.x,height:0,dir:new THREE.Vector3(1,0,0)};if(['horse','ostrich','duck'].includes(c.id)){
    r.head=model.getObjectByName('joint_head');
    r.neck=new THREE.Mesh(neckShape,neckPaint[c.id]);r.neck.visible=false;r.head.parent.add(r.neck);r.anchor=r.head.position.clone();r.axis=new THREE.Vector3()
   }
   r.encore=!!course.rally||!shared;dress(r);rig(r);
   if(course.rally){r.contact=new THREE.Mesh(shadowGeo,shadowPaint[i]);g.add(r.contact)}

   racers.push(r);thumbnail(c)
  }
  if(!shared||!stageWorld.children.length||stageWorld.userData.course!==course){buildWorld();stageWorld.userData.course=course}cutShading(stageWorld);if(economical)cutShading(raceGroup);if(reduceGeometry&&!lite)prepareDetail(racers);resize();rosterHTML();for(const r of racers){r.row=$('roster').children[r.i];r.rank=r.row?.querySelector('.rank')}$('courseLabel').textContent=course.name;$('weatherLabel').textContent=({sun:'☀',rain:'☂',night:'☾'})[weather.id]+' '+weather.name;$('distance').textContent=course.meters.toLocaleString('ko-KR')+'m';$('clock').textContent='00:00.00';setPhase('PRE-RACE');comment('출전 명단 확정. 선수들이 출발선에 대기합니다.');state='ready';if(!shared)fillTeam();$('loading').hidden=true;controls();renderRacers(roster.map(()=>({x:0,v:0})),0,.016,false);setCamera(roster.map(()=>({x:0})),.016,true);if(shared&&round.seed!=null&&!busy)sync();
 }catch(e){console.error(e);$('loading').textContent='3D 모델을 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.';state='error';controls()}
}
const neckShape=new THREE.CylinderGeometry(1,1,1,12).rotateZ(Math.PI/2);
const neckPaint={horse:meshMat(0xb47243),ostrich:meshMat(0xe0b790),duck:meshMat(0xffce41)};
const toLane=new THREE.Matrix4(),partPose=new THREE.Matrix4();
const forward=new THREE.Vector3(1,0,0),forwardScale=new THREE.Vector3(1,1,1);
const flightLift={office:.87,cooker:3.6,laundry:.61,delivery:3.3,manta:3.3,bao:2.5,frog:2.8,panda:1.1,horse:2.75,snail:2.1,roo:3.1,ostrich:2.25,penguin:.48,robot:.62,octo:2.7,cactus:.76,shark:.32,ramen:1.08,duck:2.84,wizard:3.18,glider:2.92,puff:2.56,vacuum:1.87,crab:.74}
const shadowGeo=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64
const ctx=shadowCanvas.getContext('2d'),fade=ctx.createRadialGradient(32,32,0,32,32,32)
fade.addColorStop(0,'rgba(26,14,11,.62)');fade.addColorStop(1,'rgba(26,14,11,0)')
ctx.fillStyle=fade;ctx.fillRect(0,0,64,64)
const shadowMap=new THREE.CanvasTexture(shadowCanvas)
const shadowPaint=Array.from({length:16},()=>new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}))

function pose(r,s,t,dt){
 r.model.scale.setScalar(1);
 let moving=s.v>.15,active=s.skill,ult=active==='ultimate',phase=(moving?(s.x-(s.reach||0))/((course.metric||course.studio)?4.3:Math.pow(pace(),.44))*(r.c.motion==='stride'?6.0:r.c.motion==='hop'?5.2:5.6):0)+r.i*.6;
 let u=active?clamp((s.until-t)/.4,0,1):0, transform=ult?Math.min(1,u):active?Math.min(.75,u):0;
 const power=r.encore?envelope(s,t):1
 if(r.encore){
  transform=power
  // Alternate the stance and swing leg; avoid aliasing at top speed.
  phase=(moving?(s.x-(s.reach||0))*.54:0)+r.i*.6
 }
 r.power=power
 r.height=0;let lean=0,tilt=0,scale=1;
 if(r.special){r.special.rotation.set(0,0,0);if(r.c.id==='ramen')r.special.position.y=1.75;r.special.visible=!!active;r.special.scale.setScalar(Math.max(.01,1+(ult?.16:0)*transform))}
 for(let k=0;k<r.joints.length;k++){
  const {o,rest,pos,scale}=r.joints[k];o.scale.copy(scale);o.rotation.copy(rest);o.position.copy(pos);let n=o.name;
  const side=n.endsWith('L')||n.endsWith('left')||n.includes('-1')?0:Math.PI;
  const angle=phase+side+(n.includes('rear')?2.48:0);
  const wave=Math.sin(angle),lift=Math.max(0,Math.cos(angle));
  const stride=r.c.motion==='stride'?.72:r.c.motion==='gallop'?.66:r.c.motion==='robot'?.48:r.c.motion==='tentacles'?.32:.38;
  if(n.startsWith('joint_leg')){if(moving&&!((r.c.id==='robot'||r.c.id==='penguin'||r.c.id==='roo')&&ult)){o.rotation.z+=wave*stride*(.76+.24*lift);if(r.c.motion==='tentacles'){o.rotation.x+=Math.sin(phase+k*.79)*.28;o.rotation.z+=Math.cos(phase+k*.79)*.40}}}
  if(n.startsWith('joint_knee')&&moving){o.rotation.z+=lift*(r.encore?.88:.61)}
  if(r.encore&&moving){
   const sign=side===0?1:-1
   if(n.startsWith('joint_leg')){
    o.rotation.x+=sign*(.06+.1*lift)
    o.rotation.y+=.09*wave
    if(ult)o.rotation.z=THREE.MathUtils.lerp(o.rotation.z,rest.z-.82,power)
   }
   if(n.startsWith('joint_rider')){o.rotation.x+=.1*wave;o.rotation.z-=.19*power}
   if(n.startsWith('joint_arm'))o.rotation.y+=sign*.32*wave
   if(n.startsWith('joint_tail'))o.rotation.x+=.18*Math.sin(phase*.5)
   if(n.startsWith('joint_wing'))o.rotation.y+=sign*power*.27
  }
  if(n.startsWith('joint_arm')&&moving){o.rotation.z+=Math.sin(phase+k*1.7)*(.32+(ult?.25:0));o.rotation.x+=ult?Math.sin(phase*1.1+k)*.32:0}
  if(n.startsWith('joint_head')){o.rotation.z+=moving?Math.cos(phase)*.035:Math.sin(t*2+r.i)*.025;if(r.c.id==='ostrich'&&active)o.rotation.z-=.14;if(r.c.id==='horse'&&ult)o.rotation.z-=.1}
  if(n.startsWith('joint_tail'))o.rotation.y+=Math.sin(phase*.75)*.25
  if(n.startsWith('joint_rider'))o.rotation.z+=moving?Math.sin(phase)*.09:0;
  if(n.startsWith('joint_wheel'))o.rotation.z-=(s.x-(s.reach||0))*3.5
  if(n.startsWith('joint_fan'))o.rotation.x+=active?t*25:0;
  if(n.startsWith('joint_wing'))o.rotation.x+=active?Math.sin(t*(ult?20:12)+k)*.55:0;
  if(n.startsWith('joint_carpet'))o.rotation.z+=Math.sin(t*3.3)*.04
 }
 if(moving){
  if(r.c.motion==='gallop'){r.height=.035+.075*Math.abs(Math.sin(phase));lean=.035*Math.cos(phase)}
  if(r.c.motion==='hop'){r.height=.25*Math.pow(Math.max(0,Math.sin(phase*.52)),2);lean=-.09*Math.sin(phase*.52)}
  if(r.c.motion==='waddle'){r.height=.035*Math.abs(Math.sin(phase));tilt=.07*Math.sin(phase)}
  if(r.c.motion==='stride'){r.height=.045*Math.abs(Math.sin(phase));lean=.045}
  if(r.c.motion==='slither'){r.model.scale.set(1+.035*Math.sin(phase*.38),1-.03*Math.sin(phase*.38),1);lean=.02*Math.sin(phase*.38)}
  if(r.c.motion==='hover'){r.height=.20+.085*Math.sin(t*3.4);lean=.02*Math.sin(t*2.8)}
 }

 const groundHeight=r.height,groundLean=lean,groundTilt=tilt;
 if(active){
  if(r.c.id==='snail'){r.height+=ult?.85*transform:.12;lean=ult?.10:.04}
  if(r.c.id==='horse'){r.height+=ult?.45*transform:0;lean=-.045}
  if(r.c.id==='roo'){r.height+=ult?1.05*transform:.30*Math.abs(Math.sin(t*9));lean=-.14}
  if(r.c.id==='ostrich'){r.height+=ult?.85*transform:.09;lean=-.12}
  if(r.c.id==='penguin'){r.height+=.045;lean=-.13;tilt=0}
  if(r.c.id==='robot'){r.height+=ult?.04:0;lean=-.08;if(ult){for(const j of r.joints)if(j.o.name.startsWith('joint_leg')){j.o.rotation.z+=1.1}}}
  if(r.c.id==='octo'){r.height+=ult?1.05*transform:.13;lean=-.09}
  if(r.c.id==='cactus'){lean=-.15;tilt=.08*Math.sin(t*9);r.model.scale.setScalar(ult?1.13:1)}
  if(r.c.id==='shark'){r.height+=ult?.45*transform:.05;lean=-.08}
  if(r.c.id==='ramen'){lean=-.08;r.model.scale.set(ult?1.13:1,ult?1.10:1,1)}
  if(r.c.id==='duck'){r.height+=ult?.78*transform:.08;lean=-.13}
  if(r.c.id==='wizard'){r.height+=ult?1.22*transform:.25;lean=-.08}
 }
 if(r.encore&&active){
  r.height=groundHeight+(r.height-groundHeight)*power*.24
  tilt=groundTilt+(tilt-groundTilt)*power
  lean=groundLean+(lean-groundLean)*power
  if(ult){
   const phase=1-(s.until-t)/s.duration
   r.height+=power*flightLift[r.c.id]*(1+.045*Math.sin(phase*9))
   lean+=.24*Math.sin(phase*2*Math.PI)*power
  }
  if(!s.reach&&r.special)r.special.scale.multiplyScalar(Math.max(.001,power))
  if(r.c.id==='ramen'||r.c.id==='cactus')r.model.scale.lerp(forwardScale,1-power)
 }
 r.model.rotation.z=lean;r.model.rotation.x=tilt;
 if(r.encore){
  const bank=Math.sin(phase*.5)
  r.model.rotation.y=(!moving?0:.043*bank)*(1-power)
  r.model.rotation.x+=(ult?.145:.065)*power*Math.sin(t*1.25)
  if(ult)r.model.rotation.y+=.12*power*Math.cos(t*.96)
 }
 if(!shared||round.legs){
  const reach=s.reach||0;
  if(r.special){r.special.rotation.set(0,0,0);if(r.c.id==='ramen')r.special.position.y=1.75}
  if(r.head)r.head.position.x+=reach;
  else if(reach){
   // Bound whole-body squash/stretch, especially on short rigs with spinning props.
   r.model.scale.x+=.58*Math.tanh(reach/(.58*r.width));
  }
  stunt(r,s,t);act(r,s,t);
  if(r.neck){
   // Connect the two actual attachment points after all skill offsets, also on rewind.
   const axis=r.axis.subVectors(r.head.position,r.anchor),len=axis.length();
   r.neck.visible=len>1e-5;
   if(r.neck.visible){
    const radius=r.c.id==='ostrich'?.108:r.c.id==='duck'?.19:.21;
    r.neck.position.lerpVectors(r.anchor,r.head.position,.5);
    r.neck.quaternion.setFromUnitVectors(forward,axis.normalize());
    r.neck.scale.set(len+.24,radius,radius);
   }
  }
  // Orient the visible nose at the simulation's leading point in racer-local coordinates.
  r.model.position.x=r.baseX*r.model.scale.x-(r.head?reach:0)+(r.pivot||0);
  if(s.x>course.length-14){
   const obj=r.head||r.model;
   r.model.updateWorldMatrix(true,true);
   toLane.copy(r.g.matrixWorld).invert();
   const fx=r.special?.visible;if(r.special)r.special.visible=false;
   let x=-Infinity;
   obj.traverseVisible(part=>{
    if(!part.isMesh||part===r.neck||r.props.includes(part))return;
    const pos=part.geometry.attributes.position,m=partPose.multiplyMatrices(toLane,part.matrixWorld).elements;
    const bounds=part.geometry.boundingBox;
    if(bounds){
     const lo=bounds.min,hi=bounds.max;
     if(m[12]+m[0]*(m[0]<0?lo.x:hi.x)+m[4]*(m[4]<0?lo.y:hi.y)+m[8]*(m[8]<0?lo.z:hi.z)<=x)return
    }
    for(let j=0;j<pos.count;j++)x=Math.max(x,m[0]*pos.getX(j)+m[4]*pos.getY(j)+m[8]*pos.getZ(j)+m[12]);

   });
   if(r.special)r.special.visible=fx;
   if(Number.isFinite(x))r.model.position.x-=x*clamp((s.x-course.length+14)/8,0,1)
  }
 }else act(r,s,t);
}
function renderRacers(rs,t,dt,emitting=true){
 for(let r of racers){let s=rs[r.i]||{x:0,v:0};const lineupOffset=(r.i-(racers.length-1)/2)*2.7;const previewBlend=state==='ready'?(shared?clamp((round.start-serverTime()-700)/2200,0,1):1):state==='countdown'?clamp((countdown-1.8)/1.65,0,1):0;const f=pathInfo((course.rally?doubleLoop.station(s.x,r.lane):course.metric?station(s.x,r.lane):s.x)+lineupOffset*previewBlend),p=f.pos.clone().addScaledVector(f.normal,r.lane);r.dir.copy(f.dir);
 const size=course.rally?1.7:course.metric?1.5:1
 if(course.metric)r.g.scale.setScalar(size)
 if(reduceGeometry)detail(r,state==='running'&&s.x<course.length-23&&r.h*size*canvas.height/18<155)
 pose(r,s,t,dt);
 // A flying pass briefly sweeps both racers’ active props into the gap.
 // Derive entirely from recorded neighbours so replay needs no mutable timers.
 if(r.encore&&s.skill&&s.x<course.length-30){
  for(const j of [r.i-1,r.i+1]){
   const other=rs[j]
   if(!other?.skill||!(s.skill==='ultimate'||other.skill==='ultimate'))continue
   const mix=Math.max(0,1-Math.abs(other.x-s.x)/7)*envelope(other,t)*r.power
   if(!mix)continue
   for(const o of r.trim)if(o.visible){
    o.position.z+=(j-r.i)*mix*.72
    o.position.y+=mix*(1.4+.35*Math.cos(t*4))
    o.rotation.z+=mix*Math.PI
   }
  }
 }
 if(r.contact){
  r.contact.position.set(-r.width*.42,-r.height+.064,0);r.contact.visible=state!=='result'||!$('medals').classList.contains('awards')
  r.contact.scale.set(1.45*r.width,1,1.58)
  r.contact.material.opacity=.84/(1+.46*Math.max(0,r.height))
 }
 p.y=r.height*size;r.g.position.copy(p);r.g.rotation.y=-Math.atan2(f.dir.z,f.dir.x);if((s.skill||s.kick>.22)&&emitting)emit(r,s.skill==='ultimate',dt)}
}
let pursuit=0,laneFocus=0,solo=0
function setCamera(rs,dt,instant=false){
 const positions=rs.map(r=>r.x),front=Math.max(...positions),back=Math.min(...positions);
 if(course.metric){
  // Side dolly locks its heading at the final bend. Anchor on the stripe once
  // the leaders enter the finish window, rather than fitting the entire pack.
  const ready=state==='ready',remain=course.length-front
  const ramp=clamp((front/course.length-.85)/.04,0,1),side=ramp*ramp*(3-2*ramp)
  // Leave space for a challenger while keeping the leader in the frame.
  const runnerUp=positions.reduce((best,x)=>x<front?Math.max(x,best):best,back)
  const chasing=rs.some(s=>s.skill==='ultimate'&&front-s.x<48&&front-s.x>0)
  const start=ready?0:front-Math.min(mobile?6:8,3+(front-runnerUp)*.19)
  let aim=Math.min(start,course.length-10)
  let leadStation=front
  if(course.rally&&!ready&&side<1){
   // Convert to actual lane positions before framing. Unwrap the lap seam.
   let predicted=-Infinity, challenger=Infinity
   for(let i=0;i<rs.length;i++){
    const s=rs[i],gap=front-s.x
    const station=doubleLoop.station(s.x,racers[i].lane)+Math.floor(s.x/doubleLoop.lap)*doubleLoop.lap
    if(!gap)leadStation=station
    const ahead=station+Math.min(6,s.v*pace()*.08)
    predicted=Math.max(predicted,ahead-gap*.72)
    if(s.skill==='ultimate'&&gap<32)challenger=Math.min(challenger,ahead)
   }
   const frame=predicted-3-clamp((predicted-challenger)*.32,0,6)
   aim+=(clamp(frame,leadStation-8,leadStation+6)-aim)*(1-side)
  }
  if(instant||ready||!Number.isFinite(follow))follow=aim
  else follow+=(aim-follow)*(1-Math.exp(-dt*11))
  if(course.rally&&!ready&&side<1){
   const limit=mobile?11:13
   follow+=(clamp(follow,leadStation-limit,leadStation+limit)-follow)*(1-side)
  }
  finishMode=side===1
  const f=pathInfo(follow),n=f.normal
  const wide=clamp((74-remain)/44,0,1)
  pursuit+=((chasing?1:0)-pursuit)*(1-Math.exp(-dt*3))
  // Shift gently towards the leading group, not the player who placed a ticket.
  const blend=1-Math.exp(-dt*2.6)
  let total=0,centre=0
  for(let i=0;i<positions.length;i++){
   const weight=Math.max(0,1-(front-positions[i])/24)
   centre+=racers[i].lane*weight;total+=weight
  }
  if(ready){laneFocus=0;solo=0}
  else{
   laneFocus+=(centre/Math.max(1,total)-laneFocus)*blend
   solo+=(clamp((front-runnerUp-4)/15,0,1)-solo)*blend
  }
  const half=ready?19:(mobile?15:19)+wide*6+(2*pursuit-4*solo)*(1-side)
  camera.zoom=Math.min(camera.right/half,camera.top/9)
  camera.updateProjectionMatrix()
  // Follow the track tangent continuously; turn to the stripe on the last straight.
  const bearing=Math.atan2(n.x,n.z),lock=clamp((118-remain)/30,0,1)
  n.set(Math.sin(bearing*(1-lock)),0,Math.cos(bearing*(1-lock)))
  // Tangent points away from the TV side at bend entry. Keep that
  // camera on the same side until the turn, then ease into the home stretch.
  const target=f.pos;target.y=2.3
  if(course.rally)target.addScaledVector(n,laneFocus*(1-side)*.73)
  if(course.rally){
   // No longitudinal offset during tracking. Ease back to the original finish lens.
   const eye=broadcast.position.copy(target).addScaledVector(n,34+(1-side)*4)
   eye.y=14.6+1.8*Math.sin(front*.016)*(1-side)+side*2
   const framing=half*side+(mobile?19:22)*(1-side)
   broadcast.fov=THREE.MathUtils.radToDeg(2*Math.atan(Math.max(9.2,framing/broadcast.aspect)/36))
   broadcast.lookAt(target);broadcast.updateProjectionMatrix()
  }
  camera.position.copy(target).addScaledVector(n,35);camera.position.y=20-3*side
  camera.lookAt(target)
  sun.position.copy(target).add(new THREE.Vector3(-6,14,10));sun.target.position.copy(target);sun.target.updateMatrixWorld()
  put($('cameraTag'),finishMode?'CAM 02 · FINISH LINE':'CAM 01 · TRACKSIDE')
  return
 }
 let aim=clamp(front-(shared?2.8:4),0,course.length+1);if(state==='ready'||state==='countdown')aim=1;
 if((!shared||!round?.legs)&&front>=Math.max(course.length*.80,course.length-camera.right+2.4)&&state==='running'){finishMode=true;aim=course.length-3}
 if(state==='result'||state==='replay'||state==='photo') {finishMode=true;aim=course.length-1.4}
 const side=shared&&round.legs&&!photo&&state!=='replay'&&state!=='photo'&&state!=='ready';
 // A fixed tangent view of the final bend covers the approach and the line.
 const blend=side?clamp((front/course.length-.845)/.055,0,1):0;
 const ease=blend*blend*(3-2*blend);
 if(ease>0){finishMode=ease===1;aim+=(course.length-16-aim)*ease}
 const wide=Math.max(1,17.8/camera.right,6.8/camera.top);
 const zoom=1/(1+ease*(wide-1));
 if(camera.zoom!==zoom){camera.zoom=zoom;camera.updateProjectionMatrix()}
 if(instant||ease===1)follow=aim;else follow+=(aim-follow)*(1-Math.exp(-dt*(shared?7:4.2)));
 const f=pathInfo(follow),v=f.pos,n=f.normal;
 if(ease>0){
  // Lock to world X at the stripe, keeping the last bend and runoff in view.
  v.lerp(new THREE.Vector3(-13.4,0,0),ease);
  n.lerp(new THREE.Vector3(0,0,1),ease).normalize()
 }
 const targetPos=v.clone();targetPos.y=1.32;
 if(photo){camera.position.copy(v).addScaledVector(f.dir,9).addScaledVector(n,3.2);camera.position.y=3.9;camera.lookAt(targetPos)}else{
  camera.position.copy(v).addScaledVector(n,18);camera.position.y=8.8-1.3*ease;camera.lookAt(targetPos);
 }
 sun.position.copy(v).add(new THREE.Vector3(-6,14,10));sun.target.position.copy(v);sun.target.position.y=0;sun.target.updateMatrixWorld();
 put($('cameraTag'),photo?'CAM 03 · PHOTO FINISH':finishMode?'CAM 02 · FINISH LINE':'CAM 01 · TRACKSIDE');
}
function resize(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);broadcast.aspect=w/h;const a=w/h,vertical=Math.max(7.9,trackWidth*.67+3.1),horizontal=Math.max(vertical*a,16.3,count*(shared?2.15:2.44)+3);camera.left=-horizontal/2;camera.right=horizontal/2;camera.top=horizontal/(2*a);camera.bottom=-horizontal/(2*a);camera.updateProjectionMatrix()}
new ResizeObserver(resize).observe(el);
function updateUI(rs,t){
 if(shared){
  const ms=round.start-serverTime();
  put($('timer'),ms>0?'마감 '+Math.ceil(ms/1000)+'초':round.result?'다음 '+Math.max(0,Math.ceil((round.next-serverTime())/1000))+'초':'접수 마감');
  $('send').disabled=busy||!!$('status').dataset.offline||!!round.ticket||round.out||ms<=0||state!=='ready'&&state!=='loading';
  put($('distance'),'1,400m · '+Math.min(course.laps,1+Math.floor(Math.max(...rs.map(s=>s.x))/(course.length/course.laps)))+'/'+course.laps);
  if(ms>0&&ms<=3450)put($('countdown'),String(Math.ceil(ms/1000)));
  else put($('countdown'),'');
 }
if(!shared&&course.metric)put($('distance'),'1,400m · '+Math.min(2,1+Math.floor(Math.max(...rs.map(s=>s.x))/700))+'/2');
$('clock').textContent=fmt(t);const order=rs.map((s,i)=>({i,x:s.x,finish:s.finish})).sort((a,b)=>a.finish!=null&&b.finish!=null?a.finish-b.finish:a.finish!=null?-1:b.finish!=null?1:b.x-a.x);for(let j=0;j<order.length;j++){let i=order[j].i;const row=racers[i]?.row;if(row){put(racers[i].rank,state==='ready'?'대기':(j+1)+'위');row.classList.toggle('active',!!rs[i].skill)}const m=$('marker'+i);if(m){m.hidden=shared&&!!round.result&&j>=3;m.style.left=clamp(rs[i].x/course.length*100,0,100)+'%'}}}
async function hostRace(){await command('host')}
function start(){
 if(shared||state!=='ready')return;state='countdown';raceClock=0;race=practiceRace(roster,course,trial.seed,weather.id,trial.legs);countdown=3.45;eventsSeen=0;paused=false;setPhase('STARTING');$('countdown').textContent='3';$('log').innerHTML='';comment('출발 3초 전!');rateSound('start');controls();resize();
}
function events(t){while(eventsSeen<race.events.length&&race.events[eventsSeen].t<=t){const e=race.events[eventsSeen++],c=roster[e.i];if(e.type==='morph'){comment(c.name+' · '+e.name+'!');log(c.name+' · '+e.name,e.t,'ultimate')}else if(e.type==='lead'){comment(c.name+' 선두 탈환!');log(c.name+' 선두 교체',e.t)}else{comment((e.type==='ultimate'?'⚡ 초필살기! ':'')+c.name+' · '+e.name,e.type);log(c.name+' · '+e.name,e.t,e.type);rateSound(e.type)} }}
function showResults(){
 ceremonyStart=performance.now();state='result';paused=false;setPhase('OFFICIAL');$('lineupTitle').textContent='공식 순위';const results=race.finishes;const winner=roster[results[0].i];comment('우승! '+winner.name+' · '+fmt(results[0].t));$('results').innerHTML=results.slice(0,3).map((f,i)=>'<div class="podium"><b>'+(['🥇 1위','🥈 2위','🥉 3위'][i])+'</b><img src="'+(thumbnails.get(roster[f.i].id)||'')+'" alt=""><strong>'+roster[f.i].name+'</strong><small>'+fmt(f.t)+(i?' · +'+((f.t-results[0].t)/pace()).toFixed(3)+'초':'')+'</small></div>').join('');if(shared){
  clearFX();const rows=[...$('roster').querySelectorAll('.runner')];
  $('roster').replaceChildren(...results.slice(0,3).map(f=>rows[f.i]))
 };rateSound('finish');controls()
}
function replay(startPhoto=false){if(!race?.done&&race?.finishes.length!==8)return;finals.reset(racers);clearFX();photo=startPhoto;state=startPhoto?'photo':'replay';paused=false;const when=race.finishes[0].t;replayTime=startPhoto?when:Math.max(0,when-2.2);replayEnd=Math.min(race.t,Math.max(...race.finishes.map(f=>f.t))+1.4);setPhase(startPhoto?'PHOTO FINISH':'SLOW MOTION');comment(startPhoto?'실제 통과 시각 · '+roster[race.finishes[0].i].name+' '+fmt(when):'결승선 리플레이 · 실제 기록 기반');controls();if(startPhoto){const frame=sampleFrame(race.frames,replayTime);renderRacers(displayFrame(frame.rs),replayTime,.016,false);setCamera(displayFrame(frame.rs),.016,true)}}
$('start').onclick=hostRace;$('new').onclick=()=>{if(shared||hosting||trial&&serverTime()<trial.until)return;if(suite){location.reload();return}trial=null;$('lineupTitle').textContent='출전 명단';prepare(true)};$('pause').onclick=()=>{if(shared)return;paused=!paused;controls()};$('replay').onclick=()=>{if(!shared&&state==='result'){finals.reset(racers);ceremonyStart=performance.now();return}if(state==='replay'){state='result';photo=false;paused=false;controls()}else replay(false)};$('photo').onclick=()=>{if(state==='photo'){state='result';photo=false;controls()}else replay(true)};
$('sound').onclick=()=>{soundOn=!soundOn;$('sound').textContent=soundOn?'🔊 효과음':'🔇 효과음';if(soundOn)rateSound('start')};
$('course').innerHTML=studioCourses.map(c=>'<option value="'+c.id+'">'+c.name+' · '+c.meters.toLocaleString('ko-KR')+'m</option>').join('');
$('count').onchange=()=>!shared&&prepare(true);$('course').onchange=()=>!shared&&prepare(false);$('weather').onchange=()=>!shared&&prepare(false);
$('gallery').onclick=async()=>{$('galleryDialog').showModal();$('galleryList').innerHTML='<p>3D 선수 이미지 준비 중…</p>';try{$('galleryList').innerHTML=characters.map((c,i)=>'<article class="galleryCard"><img src="'+thumbnail(c)+'" alt="'+c.name+'"><h3>'+c.name+'</h3><small>'+c.title+'</small><p>'+c.desc+'</p><b>기술 · '+c.normal+'</b><b>필살기 · '+finishers[c.id]+'</b><b>초필살기 · '+c.ultimate+'</b></article>').join('')}catch(e){$('galleryList').textContent='선수 도감을 불러오지 못했습니다.'}};$('closeGallery').onclick=()=>$('galleryDialog').close();
document.addEventListener('visibilitychange',()=>{if(!shared&&!trial&&document.hidden&&(state==='running'||state==='countdown'||state==='replay')){paused=true;controls()}});
const rainGeo=new THREE.BufferGeometry(),rainCount=250,rainArray=new Float32Array(rainCount*6);rainGeo.setAttribute('position',new THREE.BufferAttribute(rainArray,3));const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0x94bfdd,transparent:true,opacity:.45}));rain.frustumCulled=false;scene.add(rain);const randRain=rng(429);const rainDrops=Array.from({length:rainCount},()=>({x:(randRain()-.5)*23,y:randRain()*12,z:(randRain()-.5)*17}));
function rainfall(dt){rain.visible=weather.id==='rain';if(!rain.visible)return;const f=path(follow);rainDrops.forEach((d,i)=>{d.y-=dt*12;if(d.y<0)d.y+=12;let k=i*6;rainArray[k]=f.x+d.x;rainArray[k+1]=d.y;rainArray[k+2]=f.z+d.z;rainArray[k+3]=f.x+d.x+.10;rainArray[k+4]=d.y+.45;rainArray[k+5]=f.z+d.z});rainGeo.attributes.position.needsUpdate=true}
let playout=420,smoothedFrame=.017;
let frameCount=0,cost=0,lastRender=0,fence=null;
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden||state==='ready'&&now-lastRender<39)return;
 // Never block JS on the previous command buffer. Skip submitting
 // redundant draws while software rasterization is still working.
 if(fence){
  if(now-lastRender<48&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return
  gl.deleteSync(fence);fence=null
 }
 const elapsedFrame=now-lastRender;
 lastRender=now;
 if(state==='running'||state==='ready'&&elapsedFrame>70){
  cost=.91*cost+.09*Math.min(110,elapsedFrame);
  if(cost>40&&software&&!lite&&!reduceGeometry&&racers.length===count&&frameCount>15){
   reduceGeometry=true;prepareDetail(racers)
  }
  if(cost>52&&software&&!economical&&frameCount>20){economical=true;cutShading(raceGroup);cost=0}
  const floor=lite?.5:software?.55:.88;
  stableFrames=cost<24&&elapsedFrame<32?stableFrames+1:0;
  if(stableFrames>=100){
   stableFrames=0;
   if(reduceGeometry){for(const r of racers)detail(r,false);reduceGeometry=false}
   else if(density<Math.min(devicePixelRatio,lite?.8:mobile?1.5:1.4)){
    density=Math.min(density+.1,devicePixelRatio,lite?.8:mobile?1.5:1.4);renderer.setPixelRatio(density)
   }
  }
  if(cost>35&&density>floor+.01){density=Math.max(floor,density*.86);renderer.setPixelRatio(density);cost=0}
 }
 let dt=clamp((now-frameLast)/1000,0,.25);frameLast=now;if(state==='loading'||state==='error')return;frameCount++;
 if(state==='countdown'&&!paused){countdown=(trial.start-serverTime())/1000;if(countdown<=.02){$('countdown').textContent='GO!';state='running';setPhase('LIVE');comment('출발! 모두 출발선을 통과합니다.');setTimeout(()=>{if(state==='running')$('countdown').textContent=''},700);rateSound('start');controls()}else $('countdown').textContent=countdown>3?'3':Math.ceil(countdown).toString()}
 let rs=race?.racers||roster.map(()=>({x:0,v:0}));
 let time=race?race.t:now/1000;
 if(!shared&&race&&paused){time=Math.max(0,raceClock-STEP);if(race.frames.length)rs=sampleFrame(race.frames,time).rs}
 if(state==='running'&&!paused){
  if(shared){
   const horizon=round.legs?7.2*revealed.length:Infinity;
   const target=Math.min(horizon,Math.max(0,(serverTime()-round.start-playout)*pace()/1000));
   // Only fast-forward on initial join. Never rewind, or jump over a late packet.
   // Time dilation only affects presentation. Never sample an unrevealed leg.
   smoothedFrame+=.12*(Math.min(.1,dt)-smoothedFrame)
   const gap=target-raceClock
   const delta=Math.min(dt,Math.max(.055,smoothedFrame*1.8))*pace()
   const cushion=(horizon-raceClock)/pace()
   const taper=cushion<.15&&!round.result?clamp(.55+cushion*3,.55,1):1
   raceClock=raceClock===0||gap>pace()*8?target:Math.min(horizon,raceClock+Math.max(0,Math.min(gap,delta*taper*clamp(1+Math.max(0,gap-delta)*.22,1,1.32))));
   const end=round.result&&(!course.metric||state!=='running'||serverTime()>round.finish+820)?Math.min(horizon,(round.finish-round.start)*pace()/1000+STEP*2):raceClock;
   while(!race.done&&race.t+STEP<=end+1e-8)race.step(STEP);
   if(round.result&&race.finishes.length===8)race.finishes.sort((a,b)=>a.t-b.t);
   }else{
   raceClock=Math.max(raceClock,(serverTime()-trial.start)*pace()/1000)
   while(!race.done&&race.t+STEP<=raceClock+1e-8)race.step(STEP)
  }
  rs=race.racers;time=race.t;
  if(race.frames.length&&!race.done){
   time=Math.max(0,raceClock-STEP);
   rs=sampleFrame(race.frames,time).rs;
  }
  events(time);
  if(!firstFinish&&race.finishes.length&&time>=race.finishes[0].t){firstFinish=race.finishes[0];comment(roster[firstFinish.i].name+' 결승선 통과! 나머지 선수 판독 중.');$('finishmask').classList.add('flash');setTimeout(()=>$('finishmask').classList.remove('flash'),200)}
  if((race.done||shared&&race.finishes.length===8)&&(!shared||round.result)&&(!shared||!course.metric||serverTime()>=round.finish+800)){
   if(shared)race.finishes.sort((a,b)=>round.result.indexOf(a.i)-round.result.indexOf(b.i));
   showResults()
  }
 }
 if(state==='replay'&&!paused){const cross=race.finishes[0].t;const scale=Math.abs(replayTime-cross)<.7?.19:.75;replayTime+=dt*scale;if(replayTime>=replayEnd){state='result';photo=false;setPhase('OFFICIAL');controls()}else{const f=sampleFrame(race.frames,replayTime);rs=f.rs;time=f.t}}
 if(state==='photo'&&race){const f=sampleFrame(race.frames,replayTime);rs=f.rs;time=f.t}
 if(!shared)rs=displayFrame(rs);
 if(state==='result'&&(!shared||round.result)){
  const at=!shared?Math.max(0,now-ceremonyStart)/1000:Math.max(0,18-(round.next-serverTime())/1000-(course.metric?.8:0));
  const shot=finals.shot(at,race,racers,roster,shared?renderRacers:(rs,...args)=>renderRacers(displayFrame(rs),...args),pace(),course.studio?pathInfo(course.length):null,!shared);
  put($('cameraTag'),shot);
  if(shot==='PODIUM')put($('comment'),'시상식 · '+roster[race.finishes[0].i].name+' 우승')
 }else if(!paused){finals.reset(racers);renderRacers(rs,time,dt,state==='running'||state==='replay');setCamera(rs,dt,shared&&state==='running'&&Math.abs(Math.max(...rs.map(r=>r.x))-follow)>(course.sprint?55:24));updateEffects(dt);rainfall(dt)}
 
 if(now-lastUI>120){if(trial?.mine&&state==='result'&&$('new').disabled&&serverTime()>=trial.until)controls();lastUI=now;updateUI(rs,state==='ready'||state==='countdown'?0:time)}
 const activeCamera=course.rally&&(state==='ready'||state==='running')?broadcast:camera
 trimTrack(activeCamera)
 renderer.render(scene,activeCamera)
 if(software){fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}
}
if(import.meta.env.DEV)window.__derby={get state(){return state},get roster(){return roster},get race(){return race},get models(){return modelCache},get renderer(){return renderer},get stats(){return renderer.info.render},async all(){return Promise.all(characters.map(load))},fast(){if(!race)return;state='running';while(!race.done)race.step(1/60);showResults()}};
resize();requestAnimationFrame(frame);
const won=x=>x.toLocaleString('ko-KR',{maximumFractionDigits:2})+'원';
const slip=x=>({win:'단승',pair:'복승',exact:'쌍승',triple:'삼쌍승'})[x.kind]+' '+(x.a+1)+'번'+(x.b===null?'':' · '+(x.b+1)+'번')+(x.c==null?'':' · '+(x.c+1)+'번')+' / '+won(x.stake);
const raceStrip=$('raceStrip'),home=raceStrip.nextElementSibling;
// Both race modes share this stage. Keep the exit control in the fullscreen subtree.
const arena=$('game'),quitWide=document.createElement('button');
quitWide.id='quitWide';quitWide.textContent='↙ 전체화면 해제';arena.append(quitWide);
const nativeWide=()=>document.fullscreenElement||document.webkitFullscreenElement;
const mobileWide=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&/Android|iPhone|iPad|Macintosh/.test(navigator.userAgent);
const screenRoot=mobileWide?arena.parentElement:arena;
let wide=false,portraitStart=false,backEntry=false,sequence=0,leaving=false;
function layoutWide(on){
 if(wide===on)return;
 wide=on;
 arena.classList.toggle('wide',on);
 arena.classList.toggle('phoneWide',on&&mobileWide);
 document.documentElement.classList.toggle('lockWide',on);
 if(on)arena.prepend(raceStrip);else home.before(raceStrip);
 const host=window.frameElement;
 if(host)Object.assign(host.style,{position:on&&!nativeWide()?'absolute':'',inset:on&&!nativeWide()?'0':'',zIndex:on&&!nativeWide()?'2':''});
 resize();
 if(on)quitWide.focus({preventScroll:true})
}
function restoreWide(){
 if(!wide&&!leaving)return;
 ++sequence;leaving=false;
 if(mobileWide)try{screen.orientation?.unlock?.()}catch{}
 layoutWide(false);
 if(backEntry&&history.state?.derbyWide)history.back();
 backEntry=false
}
async function leaveWide(){
 if(leaving||!wide)return;
 leaving=true;
 if(nativeWide()===screenRoot){
  if(portraitStart&&screen.orientation?.lock)try{
   await Promise.race([screen.orientation.lock('portrait'),new Promise(done=>setTimeout(done,180))])
  }catch{}
  if(nativeWide()===screenRoot)try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{leaving=false;return}
 }
 restoreWide()
}
$('full').onclick=async()=>{
 if(wide)return;
 const id=++sequence;
 portraitStart=mobileWide&&innerHeight>innerWidth;
 const enter=screenRoot.requestFullscreen||screenRoot.webkitRequestFullscreen;
 try{if(enter)await enter.call(screenRoot)}catch{}
 if(id!==sequence||document.hidden)return;
 if(!nativeWide())try{history.pushState({derbyWide:true},'');backEntry=true}catch{}
 layoutWide(true);
 if(nativeWide()===screenRoot&&mobileWide)try{await screen.orientation?.lock?.('landscape')}catch{}
};
quitWide.onclick=leaveWide;
for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,()=>{
 if(!nativeWide()&&wide&&!backEntry)restoreWide()
});
window.addEventListener('popstate',()=>{if(backEntry){backEntry=false;leaveWide()}});
window.addEventListener('keydown',e=>{if(wide&&e.key==='Escape'){e.preventDefault();leaveWide()}});
window.addEventListener('pagehide',restoreWide);
document.addEventListener('visibilitychange',()=>{if(document.hidden)leaveWide()});
const put=(el,value)=>{if(el.textContent!==value)el.textContent=value};
let lastCrowd='';
function updateStrip(){
 if(!shared||!round||document.hidden)return;
 const t=serverTime(),pre=t<round.start,done=!!round.result;
 const ms=done?round.next-t:pre?round.start-t:t-round.start;
 const n=(pre||done?Math.ceil:Math.floor)(ms/1000);
 const stale=$('status').dataset.offline;
 put($('stageText'),stale?'연결 재확인 중':done?'결과 발표 · 다음 접수까지':pre?'예측 접수 중 · 경기 시작까지':round.seed==null?'출발 확인 중':'경기 진행 중 · 경과 시간');
 put($('raceTime'),stale||!Number.isFinite(n)?'--:--':n<=0?'00:00':String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'));
 if(!pre||stale)$('send').disabled=true;
 const people=round.viewers||[],key=JSON.stringify([stale,people,pre,done]);
 if(key===lastCrowd)return;
 lastCrowd=key;
 put($('headCount'),stale?'접속 확인 중':'접속 '+people.length+'명');
 $('crowd').replaceChildren(...(stale?[]:people).map(v=>{
  const chip=document.createElement('span'),tag=document.createElement('em');
  chip.textContent=v.name;tag.textContent=!v.entered?'관전':done?'결과 확정':pre?'참가':'참가 중';
  chip.append(tag);return chip
 }))
}
setInterval(updateStrip,250);
function schedule(){
 clearTimeout(timer);
 if(!shared||document.hidden)return;
 let boundary=round?.next||(round?.seed!=null?serverTime()+2000:round?.start);
 if(round?.legs&&!round.result)boundary=round.start+round.legs.length*2000;
 timer=setTimeout(()=>sync(),$('status').dataset.offline?4000:Math.max(150,Math.min(9000,(boundary||serverTime()+3500)-serverTime()+70)));
}
async function sync(action='watch',data={}){
 if(!shared||document.hidden)return;
 clearTimeout(timer);const serial=++requesting,at=performance.now();
 try{
  const d=await Promise.race([parent.trackRequest(action,{...data,broadcast:5}),new Promise((_,reject)=>{
   timer=setTimeout(()=>reject(Error('응답 지연')),8500)
  })]);
  if(serial!==requesting||!shared)return;
  const sample=d.now-performance.now()+Math.min(750,(performance.now()-at)/2);
  offset=!round||round.id!==d.id||Math.abs(sample-offset)>1500?sample:offset+clamp((sample-offset)*.22,-35,35);
  const changed=d.id!==round?.id;
  if(changed){revealed=[];playout=420;smoothedFrame=.017}
  // Slowly widen the look-ahead margin after delayed segment delivery.
  if(d.legs&&!d.result){
   const desired=clamp(340+(performance.now()-at),420,650)
   playout+=clamp(desired-playout,-12,35)
  }
  if(d.legs)for(let i=revealed.length;i<d.legs.length;i++)revealed.push(d.legs[i]);
  round=d;
  if(changed){
   put($('laps'),d.track>=3?'2':'3');$('lineupTitle').textContent='출전 명단';
   const opts=field(d.draw,d.pool??12).map((v,i)=>'<option value="'+i+'">'+(i+1)+' · '+v.name+'</option>').join('');
   const choice=$('mode').value;
   const names={win:'단승 · 1위',pair:'복승 · 1·2위 순서 무관',exact:'쌍승 · 1·2위 순서대로',triple:'삼쌍승 · 1~3위 순서대로'};
   $('mode').replaceChildren(...Object.entries(d.odds).filter(([,v])=>v).map(([k,v])=>new Option(names[k]+' '+v+'배',k)));
   if(d.odds[choice])$('mode').value=choice;
   $('mode').onchange();
   $('first').innerHTML=$('second').innerHTML=$('third').innerHTML=opts;$('third').value='2';$('second').value='1';
   $('status').textContent='';prepare(true)
  }
  if(state==='ready'&&d.seed!=null){
   raceClock=0;race=createRace(roster,course,d.seed,'sun',true,d.legs?revealed:null);eventsSeen=0;state='running';paused=false;
   if(!d.result&&!wide&&($('stage').getBoundingClientRect().top<0||$('stage').getBoundingClientRect().bottom>innerHeight))
    window.scrollTo(0,Math.max(0,scrollY+$('game').getBoundingClientRect().top-raceStrip.offsetHeight-6));
   $('log').innerHTML='';setPhase('LIVE');comment(course.name+' · 출발!');controls();rateSound('start');
  }
  $('private').hidden=false;
  lastListed=serverTime();showRooms(d.trials||[]);
  $('ticket').hidden=!!d.ticket||d.seed!=null||d.studio||d.out;
  $('send').disabled=!!d.ticket||d.out||d.seed!=null||serverTime()>=d.start;
  $('account').textContent=d.studio?'관전 중':d.out?'재참가 후 이용하세요':'사용 가능 · '+won(d.cash);
  $('slip').textContent=d.ticket?slip(d.ticket)+(d.ticket.paid!=null?' · 지급 '+won(d.ticket.paid)+' / 순손익 '+won(d.ticket.paid-d.ticket.stake):' · 접수 완료'):'8명 · 총 1,400m · '+course.laps+'바퀴';
  if(d.result)$('status').textContent='결승 순위  '+d.result.slice(0,3).map(i=>i+1).join(' › ');
  else if(d.ticket)$('status').textContent='서버 접수 완료';
  else if(action==='watch'&&$('status').dataset.offline)$('status').textContent='';
  delete $('status').dataset.offline;
  if(changed||d.log.length!==$('ledger').childElementCount||d.result&&!$('ledger').dataset.done){
  $('ledger').dataset.done=d.result?'1':'';
  $('ledger').replaceChildren(...d.log.map(x=>{
   const p=document.createElement('p');p.textContent=new Date(x.at).toLocaleString('ko-KR',{timeZone:'Asia/Seoul'})+' KST · '+slip(x)+' · '+(x.refund?'취소 환불':'결승 '+x.order.slice(0,3).map(i=>i+1).join(' › '))+' · 지급 '+won(x.paid)+' / 순손익 '+won(x.paid-x.stake);return p
  }))}
 }catch(e){
  if(serial!==requesting)return;
  $('status').textContent=e.message+' · 내역 재확인 중';$('status').dataset.offline='1';
  if(!round)$('loading').textContent='공개 거래소에서 입장해 주세요.'
 }finally{if(serial===requesting){busy=false;updateStrip();schedule()}}
}
$('mode').onchange=()=>{$('third').hidden=$('mode').value!=='triple';$('second').hidden=$('mode').value==='win'};
$('send').onclick=()=>{
 if(!round||busy||serverTime()>=round.start)return;
 const kind=$('mode').value,a=+$('first').value,b=kind==='win'?null:+$('second').value,c=kind==='triple'?+$('third').value:undefined,stake=+$('stake').value;
 if(c===a||c===b||a===b||!Number.isSafeInteger(stake)||stake<100||stake>1e12||stake>round.cash){$('status').textContent='선수 중복 또는 참가액을 확인하세요.';return}
 if(!confirm(slip({kind,a,b,c,stake})+' · '+round.odds[kind]+'배'+'\n가상 원화로 참가합니다. 확정 후 취소할 수 없습니다.'))return;
 busy=true;clearTimeout(timer);$('send').disabled=true;$('status').textContent='접수 확인 중';
 sync('ticket',{round:round.id,pool:round.pool,kind,a,b,c,stake})
};
const lobby=document.createElement('section');
lobby.className='panel';lobby.id='trialLobby';$('booth').after(lobby);
lobby.innerHTML='<div class="paneltitle"><h2>연습 대기방 · 관전</h2><button id="refreshRooms">새로고침</button></div><p id="roomNotice" role="status"></p><div id="practiceRooms">목록 연결 중…</div><button id="reserveRoom" hidden>대기방 만들기</button><button id="leaveRoom" hidden>방 나가기</button>';
let suite=null,listing=false,refreshTimer,selectedVersion=0,token=crypto.randomUUID(),draft='',changing=false;
const settings=document.querySelector('.settings');
function config(){return {picks:roster.map(c=>characters.findIndex(x=>x.id===c.id)),weather:weather.id,course:course.id}}
function showRooms(list){
 const root=$('practiceRooms'),sig=JSON.stringify(list);
 if(root.dataset.rooms===sig)return;
 root.dataset.rooms=sig;root.replaceChildren();
 if(!list.length)root.textContent='현재 대기하거나 진행 중인 연습 경기가 없습니다.';
 for(const t of list){
  const btn=document.createElement('button');
  btn.textContent=(t.mine?'내 방 · 다시 입장':t.name+' · 관전')+' ｜ '+t.phase+' · '+t.count+'명 · '+(studioCourses.find(c=>c.id===t.course)?.name||t.course);
  btn.onclick=()=>openTrial(t.id);root.append(btn)
 }
}
function notice(d){
 $('roomNotice').textContent=(d.start?serverTime()>=d.until-18000?'결과':'경기 중':'시작 대기')+' · 방장 '+d.hostName+' · 관전 '+d.audience.length+'명 '+d.audience.join(', ');
 $('leaveRoom').textContent=d.mine&&!d.start?'대기방 취소':'방 나가기'
}
async function applyRoom(d){
 offset=d.now-performance.now();
 const changed=!suite||suite.id!==d.id||selectedVersion!==d.version;
 suite=d;notice(d);$('reserveRoom').hidden=true;$('leaveRoom').hidden=false;
 $('practiceRooms').hidden=true;settings.hidden=!d.mine||!!d.start;
 document.querySelector('h1').textContent=d.mine?'내 연습 경주':'연습 중계 · 관전 전용';
 $('start').hidden=!d.mine;$('new').hidden=!d.mine;
 if(!changed||trial)return;
 selectedVersion=d.version;
 const same=state==='ready'&&JSON.stringify(config())===JSON.stringify({picks:d.picks,weather:d.weather,course:d.course});
 $('count').value=String(d.picks.length);$('weather').value=d.weather;$('course').value=d.course;
 roster=d.picks.map(n=>characters[n]);draft=JSON.stringify(configFrom(d));
 if(!same)await prepare(false);
 if(suite?.id!==d.id||state!=='ready')return;
 fillTeam();
 if(d.start){trial=d;start()}else{setPhase('시작 대기');controls()}
}
function configFrom(d){return {picks:d.picks,weather:d.weather,course:d.course}}
function fillTeam(){roster.forEach((c,i)=>$('team').children[i].value=characters.findIndex(x=>x.id===c.id))}
async function command(action){
 if(shared||hosting||trial||state!=='ready'||suite&&!suite.mine)return;
 hosting=true;controls();
 try{
  const d=await parent.trackRequest(action,{...config(),id:suite?.id,version:selectedVersion,token});
  await applyRoom(d)
 }catch(e){$('roomNotice').textContent=e.message}
 finally{hosting=false;controls();scheduleRooms()}
}
function scheduleRooms(){
 clearTimeout(refreshTimer);
 if(!document.hidden)refreshTimer=setTimeout(refreshRooms,suite?(trial?5500:1400):shared?4000:3500)
}
async function refreshRooms(force=false){
 if(document.hidden||listing||hosting||changing)return scheduleRooms();
 listing=true;
 const id=suite?.id;
 try{
  if(id){
   if(!trial&&suite.mine&&state==='ready'&&draft!==JSON.stringify(config())){await command('editTrial');return}
   const d=await parent.trackRequest('joinTrial',{id});
   if(suite?.id===id&&!hosting&&!changing&&d.version>=selectedVersion&&(!suite.mine||d.start||state==='ready'&&draft===JSON.stringify(config())))await applyRoom(d)
  }else if(force||!shared||!round||serverTime()-(lastListed||0)>3100){
   const d=await parent.trackRequest('lobby');
   if(!suite)showRooms(d.trials)
  }
 }catch(e){
  if(!trial)$('roomNotice').textContent=e.message+' · 새로고침 또는 공개 경기로 복귀';
  if(trial&&serverTime()>=trial.until){$('roomNotice').textContent='연습 종료 · 결과 다시 보기';return}
 }finally{listing=false;if(!trial||serverTime()<trial.until)scheduleRooms()}
}
let lastListed=0;
$('refreshRooms').onclick=()=>refreshRooms(true);
$('reserveRoom').onclick=()=>command('reserve');
async function leaveSuite(){
 if(changing)return;changing=true;
 try{if(suite)await parent.trackRequest('leaveTrial',{id:suite.id,cancel:suite.mine&&!suite.start});location.reload()}
 catch(e){changing=false;$('roomNotice').textContent=e.message+' · 다시 시도하세요.'}
}
$('leaveRoom').onclick=leaveSuite;
$('private').onclick=()=>openTrial();
async function openTrial(id){
 if(changing||hosting||suite)return;
 changing=true;
 try{
  const d=id?await parent.trackRequest('joinTrial',{id}):null;
  if(shared){
   ++requesting;shared=false;clearTimeout(timer);parent.trackRequest('exit').catch(()=>{});
   document.body.classList.remove('shared');document.querySelector('h1').textContent='자유 연습 · 정산 없음';
   $('team').innerHTML=Array.from({length:8},(_,i)=>'<select aria-label="'+(i+1)+'번">'+characters.map((c,j)=>'<option '+(i===j?'selected':'')+' value="'+j+'">'+c.name+'</option>').join('')+'</select>').join('');
   $('assign').onclick=()=>{
    if(hosting||trial||suite&&!suite.mine||state!=='ready')return;
    const picks=[...$('team').children].slice(0,+$('count').value).map(x=>characters[x.value]);
    if(new Set(picks).size!==picks.length)return alert('선수 중복을 확인하세요.');
    roster=picks;prepare(false)
   };
   const back=document.createElement('button');back.textContent='← 공개 경기';back.onclick=leaveSuite;document.querySelector('h1').after(back);
   history.pushState({practice:true},'');
  }
  if(d)await applyRoom(d);
  else{
   $('count').value='8';$('weather').value='sun';$('course').value=encore.id;
   $('reserveRoom').hidden=false;$('roomNotice').textContent='대기방을 만들면 다른 사람이 시작 전부터 입장할 수 있습니다.';
   await prepare(true);fillTeam()
  }
 }catch(e){$('roomNotice').textContent=e.message}
 finally{changing=false;scheduleRooms()}
}
window.addEventListener('popstate',e=>{if(!shared&&!wide&&!e.state?.practice&&!e.state?.wide)leaveSuite()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshRooms(true)});
if(parent!==window)scheduleRooms();

if(parent!==window)sync();else $('loading').textContent='공개 거래소에서 입장해 주세요.';
