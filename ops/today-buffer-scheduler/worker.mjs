const REPO="dds0188-code/today-buffer";
const WORKFLOW="collect.yml";
const api="https://api.github.com/repos/"+REPO;
export function windowState(ms){
 const kst=new Date(ms+9*3600000);
 const day=kst.getUTCDay(), minute=kst.getUTCHours()*60+kst.getUTCMinutes();
 return {day:kst.toISOString().slice(0,10),active:day>=1&&day<=5&&minute>=520&&minute<=660};
}
export function completed(data,day){
 return data?.date===day && ["ace","bab","mom"].every(id=>data.items?.some(x=>x.id===id&&x.status==="confirmed"&&x.post_date===day&&typeof x.menu==="string"&&x.menu.trim().length>0));
}
export function busy(runs,now){
 return runs.some(r=>r.status!=="completed" || (Number.isFinite(Date.parse(r.created_at))&&now-Date.parse(r.created_at)<9*60000));
}
async function check(env,now=Date.now()){
 const state=windowState(now);
 if(!state.active)return "outside-window";
 if(!env.GITHUB_ACTIONS_TOKEN)throw Error("Missing scheduler credential");
 const headers={"Authorization":"Bearer "+env.GITHUB_ACTIONS_TOKEN,"Accept":"application/vnd.github+json","User-Agent":"TodayBuffer-Independent-Scheduler","X-GitHub-Api-Version":"2022-11-28"};
 const request=async(path,init={})=>{let r=await fetch(api+path,{...init,headers:{...headers,...init.headers}});if(!r.ok)throw Error("GitHub HTTP "+r.status+" at "+path.split("?")[0]);return r};
 // A holiday API outage defers the decisive holiday check to collect.py.
 try{
  const h=await fetch("https://date.nager.at/api/v3/PublicHolidays/"+state.day.slice(0,4)+"/KR",{headers:{"Accept":"application/json"}});
  if(h.ok&&(await h.json()).some(x=>x.date===state.day))return "holiday";
 }catch(_){}
 const item=await (await request("/contents/data/today.json?ref=main")).json();
 const content=Uint8Array.from(atob(item.content.replace(/\s/g,"")),x=>x.charCodeAt(0));
 const data=JSON.parse(new TextDecoder().decode(content));
 if(completed(data,state.day))return "all-confirmed";
 const runs=await (await request("/actions/workflows/"+WORKFLOW+"/runs?branch=main&per_page=20")).json();
 if(!Array.isArray(runs.workflow_runs))throw Error("Invalid workflow response");
 if(busy(runs.workflow_runs,now))return "collector-active-or-recent";
 await request("/actions/workflows/"+WORKFLOW+"/dispatches",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ref:"main"})});
 return "collector-dispatched";
}
export default {
 async scheduled(event,env,ctx){ctx.waitUntil(check(env).then(result=>console.log(result)).catch(e=>{console.error(e.message);throw e}));},
 async fetch(){return new Response("Not found",{status:404});}
};