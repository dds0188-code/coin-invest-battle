import {characters,finishers} from './data.js';
export function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
export function chooseRoster(count,seed,size=characters.length){const rand=rng(seed);const pool=characters.slice(0,size);for(let i=pool.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}return pool.slice(0,count)}
const morphNames={office:'책상 스포일러 전개',cooker:'밥솥 압력 해방',laundry:'접이식 다리 가동',delivery:'튀김옷 날개 성장',manta:'심해 야시장 개장',bao:'찜통 뚜껑 이륙',frog:'연꽃 수중익 전개',panda:'급행 굴뚝 증설',crab:'무한 견인 레일',puff:'초대형 풍선 편대',glider:'접이식 장거리 여객기',vacuum:'진공터널 개통',horse:'목요일 무한 연장근무',ostrich:'기린 면접 합격',duck:'잠망경 선장',shark:'잔디 잠수 영법',roo:'초장거리 특송',robot:'토스트 위성 발사',ramen:'면발 새총 발사',wizard:'양탄자 증축',cactus:'가시 풍차 대회전',octo:'트랙 당겨 출근',penguin:'얼음 파도 서핑',snail:'터보 패각 폭주'};
// Recorded simulation time drives the same propulsion and flight in replay.
export function envelope(s,t){
 if(!s.skill||!s.duration)return 0
 const phase=Math.max(0,Math.min(1,1-(s.until-t)/s.duration))
 const k=Math.min(1,phase/.26,(1-phase)/.34)
 return k*k*(3-2*k)
}
export function createRace(roster,course,seed,weather='sun',record=true,legs=null){
 let rand=rng(seed),steps=0;const length=course.length,metric=course.metric,rally=course.rally;let t=0, done=false, nextFrame=0, leader=-1;const frames=[],events=[],finishes=[];
 const racers=roster.map((c,i)=>({i,c,x:0,v:0,noise:rand()*6.28,phase:rand()*6.28,base:rally?8.02*(.988+rand()*.024):metric?7.35*(.949+rand()*.102):legs?3.54*(.98+rand()*.04):2.88*(.94+rand()*.12),next:4+rand()*5,skill:null,until:0,ultimate:false,ultCheck:0,finish:null,surge:0,reach:0,last:0}));
 const push=(r,type)=>{r.skill=type;r.flourish=type==="normal"&&r.x>=length/3;r.duration=rally?(type==='ultimate'?9.6+rand()*2.6:r.flourish?5.4+rand()*1.6:4+rand()*1.2):(type==='ultimate'?2.6+rand()*1.2:1.65+rand()*.65);r.until=t+r.duration;events.push({t,i:r.i,type,name:type==='ultimate'?'초필살 · '+r.c.ultimate:r.flourish?'필살 · '+finishers[r.c.id]:r.c.normal});if(type==='ultimate')r.ultimate=true;};
 function step(dt){
  if(done)return;
  if(legs&&steps%108===0){
   const key=legs[steps/108];
   if(key==null)throw Error("Race segment not available");
   rand=rng(key);
   for(const r of racers){
    r.surge=(rand()-.5)*(rally?.32:metric?.47:.32);
    const trigger=rand(),gain=rand();
    if(!r.goal&&r.x>length*.36&&r.x<length*.97&&trigger<.16){
     r.goal=1.6+gain*2.2;
     events.push({t,i:r.i,type:'morph',name:morphNames[r.c.id]});
    }
   }
  }
  steps++;t+=dt;
  const order=[...racers].sort((a,b)=>b.x-a.x); const front=order[0].x, remain=length-front;
  for(const r of racers){
   if(metric&&r.finish!==null){
    // Keep the crossing velocity, then coast past the cameras without pinning x.
    const age=t-r.finish
    if(t>=r.until)r.skill=null
    r.v*=Math.exp(-dt*(age<1.1?.07:.54))
    r.x+=r.v*dt
    continue
   }
   if(r.finish!==null){r.v=Math.max(.45,r.v-dt*.88);r.x=Math.min(length+8,r.x+r.v*dt);continue}
   const progress=r.x/length,behind=front-r.x, rank=order.indexOf(r), pulse=Math.sin(t*.29+r.phase)*.15+Math.sin(t*.61+r.noise)*.055;
   if(r.skill&&t>=r.until){r.skill=null}
   if(!r.skill&&t>=r.next&&(metric?length-r.x:remain)>4&&t>3){
      push(r,'normal');r.next=rally?r.until+4+rand()*5:t+6.5+rand()*6.8;
   }
   if(rally&&!r.ultimate&&!r.skill&&progress>.39&&progress<.958&&t>=r.ultCheck&&remain>0){
    r.ultCheck=t+4+rand()*2
    const chase=course.encore&&progress>.5&&rank>=4&&behind>12
    const chance=chase?.18:rank===0?0:rank<3?.024:rank<5?.064:.119
    if(rand()<chance){
     push(r,'ultimate')
     r.next=r.until+5
    }
   }
   if(metric&&!rally&&!r.ultimate&&!r.skill&&progress>.33&&progress<.93&&t>r.ultCheck){
    r.ultCheck=t+7.3
    if(rand()<.145){push(r,'ultimate');r.next=t+9}
   }
   if(!metric&&!r.ultimate&&!r.skill&&progress>.35&&progress<.87&&rank>=Math.ceil(racers.length*.55)&&behind>2.4&&t>r.ultCheck&&remain>9){
      r.ultCheck=t+4.5;if(rand()<.28){push(r,'ultimate');r.next=t+9}
   }
   let fatigue=progress>.82?(.97+Math.sin(r.phase+t*.43)*.1):1;
   // Independent peaks, weather grip, and drafting, not forced winners.
   const draft=course.sprint&&progress>.46?.11*Math.min(1,behind/6)*Math.max(0,1-behind/52):behind>1.5&&behind<8?.055:0;
   const slip=weather==='rain'&&r.c.motion==='wheel'?.94:1;
   let target=r.base*(1+pulse+draft+r.surge)*fatigue*slip;
   if(rally&&r.skill){
    const thrust=r.skill==='ultimate'?1.62:r.flourish?.55:.34
    target*=1+thrust*envelope(r,t)*(course.sprint&&r.skill==='ultimate'&&progress<.7?.82:1)
   }else if(r.skill)target*=r.skill==='ultimate'?r.c.ult:r.c.boost;
   if(course.sprint){
    // Each revealed segment gives one independent chance to start a kick.
    // It can overlap recovery, but never stack a second full ultimate.
    if((steps-1)%108===0&&progress>.67&&remain>0&&t>=(r.restUntil||0)){
     const pursuit=Math.min(1,behind/26)
     const breakaway=course.encore&&rank>=4&&behind>20&&progress<.88
     if(rand()<.14+.19*pursuit+(breakaway?.08:0)){
      r.kickAt=t;r.restUntil=t+10
      r.kickStrength=.38+.54*rand()+.35*pursuit+(breakaway?.45:0)
      events.push({t,i:r.i,type:'kick',name:'막판 질주 · '+finishers[r.c.id]})
     }
    }
    const phase=(t-(r.kickAt??-10))/5.8
    r.kick=phase<1?Math.sin(phase*Math.PI)**2:0
    const burst=r.kick*(r.kickStrength||0)*(r.skill==='ultimate'?.16:1)
    target+=burst*r.base
   }
   target*=Math.min(1,t/.65+.09);r.v+=(target-r.v)*Math.min(1,dt*3.5);
   // x tracks the leading point. Body travel and extension are distinct.
   const old=r.x,extra=r.goal?Math.min(r.goal-r.reach,dt*2.1):0;
   r.reach+=extra;r.x+=r.v*dt+extra;
   if(r.x>=length){const cross=t-dt+dt*(length-old)/(r.x-old);r.finish=cross;if(!metric)r.skill=null;finishes.push({i:r.i,t:cross});}
  }
  if(legs&&finishes.length)finishes.sort((a,b)=>a.t-b.t);
  if(order[0].i!==leader&&t>1&&remain>1){leader=order[0].i;events.push({t,i:leader,type:'lead',name:'선두 교체'});}
  if(record&&t>=nextFrame){frames.push({t,rs:racers.map(r=>({x:r.x,kick:r.kick,ultimate:r.ultimate,reach:r.reach,v:r.v,skill:r.skill,duration:r.duration,flourish:r.flourish,until:r.until,finish:r.finish}))});nextFrame=t+1/30}
  if(finishes.length===racers.length&&t>Math.max(...finishes.map(f=>f.t))+1.65){done=true;finishes.sort((a,b)=>a.t-b.t)}
 }
 return {racers,events,frames,finishes,step,get t(){return t},get done(){return done},length};
}
export function sampleFrame(frames,t){if(!frames.length)return null;let l=0,h=frames.length-1;while(l<h){let m=(l+h+1)>>1;if(frames[m].t<=t)l=m;else h=m-1;}let a=frames[l],b=frames[Math.min(l+1,frames.length-1)],d=b.t>a.t?Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t))):0;return {t,rs:a.rs.map((r,i)=>({...r,reach:r.reach+(b.rs[i].reach-r.reach)*d,x:r.x+(b.rs[i].x-r.x)*d,v:r.v+(b.rs[i].v-r.v)*d}))}}
