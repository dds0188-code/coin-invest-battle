import {characters} from './data.js';
export function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
export function chooseRoster(count,seed){const rand=rng(seed);const pool=[...characters];for(let i=pool.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}return pool.slice(0,count)}
export function createRace(roster,course,seed,weather='sun',record=true){
 const rand=rng(seed), length=course.length;let t=0, done=false, nextFrame=0, leader=-1;const frames=[],events=[],finishes=[];
 const racers=roster.map((c,i)=>({i,c,x:0,v:0,noise:rand()*6.28,phase:rand()*6.28,base:2.88*(.94+rand()*.12),next:4+rand()*5,skill:null,until:0,ultimate:false,ultCheck:0,finish:null,surge:0,last:0}));
 const push=(r,type)=>{r.skill=type;r.until=t+(type==='ultimate'?2.6+rand()*1.2:1.65+rand()*.65);events.push({t,i:r.i,type,name:type==='ultimate'?r.c.ultimate:r.c.normal});if(type==='ultimate')r.ultimate=true;};
 function step(dt){
  if(done)return; t+=dt;
  const order=[...racers].sort((a,b)=>b.x-a.x); const front=order[0].x, remain=length-front;
  for(const r of racers){
   if(r.finish!==null){r.v=Math.max(.45,r.v-dt*.88);r.x=Math.min(length+8,r.x+r.v*dt);continue}
   const progress=r.x/length,behind=front-r.x, rank=order.indexOf(r), pulse=Math.sin(t*.29+r.phase)*.15+Math.sin(t*.61+r.noise)*.055;
   if(r.skill&&t>=r.until){r.skill=null}
   if(!r.skill&&t>=r.next&&remain>4&&t>3){
      push(r,'normal');r.next=t+6.5+rand()*6.8;
   }
   if(!r.ultimate&&!r.skill&&progress>.35&&progress<.87&&rank>=Math.ceil(racers.length*.55)&&behind>2.4&&t>r.ultCheck&&remain>9){
      r.ultCheck=t+4.5;if(rand()<.28){push(r,'ultimate');r.next=t+9}
   }
   let fatigue=progress>.82?(.97+Math.sin(r.phase+t*.43)*.1):1;
   // Independent peaks, weather grip, and drafting, not forced winners.
   const draft=behind>1.5&&behind<8?.055:0;
   const slip=weather==='rain'&&r.c.motion==='wheel'?.94:1;
   let target=r.base*(1+pulse+draft)*fatigue*slip;
   if(r.skill)target*=r.skill==='ultimate'?r.c.ult:r.c.boost;
   target*=Math.min(1,t/.65+.09);r.v+=(target-r.v)*Math.min(1,dt*3.5);
   let old=r.x;r.x+=r.v*dt;
   if(r.x>=length){const cross=t-dt+dt*(length-old)/(r.x-old);r.finish=cross;r.skill=null;finishes.push({i:r.i,t:cross});}
  }
  if(order[0].i!==leader&&t>1&&remain>1){leader=order[0].i;events.push({t,i:leader,type:'lead',name:'선두 교체'});}
  if(record&&t>=nextFrame){frames.push({t,rs:racers.map(r=>({x:r.x,v:r.v,skill:r.skill,until:r.until,finish:r.finish}))});nextFrame=t+1/30}
  if(finishes.length===racers.length&&t>Math.max(...finishes.map(f=>f.t))+1.65){done=true;finishes.sort((a,b)=>a.t-b.t)}
 }
 return {racers,events,frames,finishes,step,get t(){return t},get done(){return done},length};
}
export function sampleFrame(frames,t){if(!frames.length)return null;let l=0,h=frames.length-1;while(l<h){let m=(l+h+1)>>1;if(frames[m].t<=t)l=m;else h=m-1;}let a=frames[l],b=frames[Math.min(l+1,frames.length-1)],d=b.t>a.t?Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t))):0;return {t,rs:a.rs.map((r,i)=>({...r,x:r.x+(b.rs[i].x-r.x)*d,v:r.v+(b.rs[i].v-r.v)*d}))}}
