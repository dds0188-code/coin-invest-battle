export interface Env { GAME: DurableObjectNamespace; ASSETS: Fetcher; }
type Account = {version?:number;observed?:number;lastSeen?:number; id:string; username:string; salt:string; passwordHash:string; createdAt:number };
type Session = {version?:number; userId:string; expiresAt:number };
type RoomVisit = { code:string; isHost:boolean; startingCash:number; duration:number; maxPlayers:number; visitedAt:number };
type Identity = {pin?:string;admin?:boolean;userId:string;username:string};
type Coin = { auctionMid?:number; debutTick?:number; speculative?:{left:number;age:number;peak:number;decay:boolean}; cycleBeta?:number; localFlow?:number; trendBase?:number; mid?:number; previousSpot?:number; imbalance?:number; impulseAt?:number; printRange?:number[]; pressureWon?:number; index?:number; fundingRate?:number; recentWon?:number;trackedWon?:number; activity?:number[]; pool?:LimitOrder[]; spotUnits?:number; sampledUnits?:number; futuresDepth?:{price:number;side:string;remaining:number}[]; depth?:{buy:number;sell:number}; symbol:string; name:string; price:number; change:number; open?:number; high?:number; low?:number; volume?:number; tickTrades?:number };
type Results=Record<string,{net:number;capital:number;fees:number;funding:number;missing:boolean}>;
type StyleBag={owned:{id:number;at:number;price:number}[];wear:number[];sets:number[][]}
type Spin={showUntil?:number;id:string;close:number; bets:{uid:string;pick:string;stake:number;paid?:number}[]; result?:number}
type SpinLog={at:number;stake:number;pick:string;paid:number;result:number}
const costs=[1e6,1e7,3e7,8e7,1e8,5e8,2e9,6e9,1e10,2e10,5e10,8e10,1e11,2.5e11,5e11,8e11,1e12,3e12,6e12,1e13];
export function returnRate(pick:string,n:number){
 if(pick===String(n))return 36;
 if(!n)return 0;
 const red=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(n);
 if([red?"R":"B",n%2?"O":"E",n<=18?"L":"H"].includes(pick))return 2;
 return pick==="D"+Math.ceil(n/12)?3:0;
}
function drawPocket(){
 const a=new Uint32Array(1);
 do{crypto.getRandomValues(a)}while(a[0]>=4294967296-4294967296%37);
 return a[0]%37;
}
function pendingSpin(room:Room,p:Player){return (!room.derby?.done&&room.derby?.bets.some(b=>b.uid===p.userId))||room.spin?.result==null&&room.spin?.bets.some(b=>b.uid===p.userId)}
type ReelReceipt={seq:number;request:string;at:number;stake:number;symbols:number[];paid:number};
// Independent uniform tickets 0..99. Reject the incomplete tail before reduction.
export function reelFace(ticket:number){
 return [3,10,20,34,49,65,82,100].findIndex(end=>ticket<end);
}
function rollReels(){
 const symbols:number[]=[],bytes=new Uint8Array(8);
 while(symbols.length<3){
  crypto.getRandomValues(bytes);
  for(const v of bytes){
   if(v<200)symbols.push(reelFace(v%100));
   if(symbols.length===3)break;
  }
 }
 return symbols;
}
export function reelTenths([a,b,c]:number[]){
 if(a===b&&b===c)return [10000,1000,500,200,100,60,40,30][a];
 return a===b||a===c||b===c?20:0;
}
const raceOdds={win:8,pair:27,exact:55,triple:320};
const oldOdds={win:7,pair:25,exact:50,triple:0};
type Ticket={c?:number;uid:string;stake:number;a:number;b:number|null;kind:"win"|"pair"|"exact"|"triple";paid?:number};
type Derby={track?:number;pool?:number;legs?:number[];odds?:typeof raceOdds;pace?:number;id:string;draw:number;seed:number;start:number;finish?:number;done?:number;order?:number[];bets:Ticket[]};
type Player = {economyNonce?:number;crossDue?:number;port?:Portfolio;ecoMark?:number;derbyLog?:(Omit<Ticket,"uid">&{round:string;at:number;refund:boolean;draw:number;order?:number[]})[];reels?:ReelReceipt[];styles?:StyleBag;spins?:SpinLog[]; flightCarry?:number;flights?:Flight[]; spotResults?:Results; contractResults?:Results; entries?:{cross?:boolean;at:number;symbol:string;side:string;price:number;quantity:number;margin:number;fee:number}[]; lastChat?:number; fundingLog?:{cross?:boolean;at:number;symbol:string;side:string;amount:number;rate:number}[]; buyFees?:Record<string,number>; adjustment?:number; publicPolicy?:number; lastWave?:string; out?:boolean; periods?:{day:number;week:number;daily:number;weekly:number}; retries?:number; lastFill?:number; admitted?:number; nextAt?:number;lastAt?:number;newsId?:string;target?:string;holdUntil?:number; lastBuys?:Record<string,number>;quick?:number; seed?:number;floor?:number;futuresCount?:number; fees?:number;liquidations?:number;requests?:string[]; positions?:Position[];settlements?:{cross?:boolean;entry?:number;entryFee?:number;funding?:number;orderId?:string;released?:number;credit?:number;cost?:number;left?:number;quantity?:number;price?:number;levels?:number;symbol:string;side:string;profit:number;reason:string;at:number}[]; userId:string; username:string; cash:number; holdings:Record<string,number>; avgCost?:Record<string,number>; realizedPnl?:number; joinedAt:number; trades:number };
type LimitOrder = Stops & { automatic?:boolean; id:string; userId:string; symbol:string; side:"buy"|"sell"; price:number; quantity:number; remaining:number; createdAt:number };
type Fill = { order?:string;fee?:number;basis?:number;entryFee?:number; source?:string; contract?:string; style?:string;impact?:number; id:string; userId:string; username:string; symbol:string; side:"buy"|"sell"; price:number; quantity:number; total:number; at:number };
type Operation={moves?:{symbol:string;old:number;next:number}[];detail?:string;id:string;at:number;actor:string;code:string;symbol:string;kind:string;before:number;after:number;total:number;quantity:number};
type Plan={reason?:string;id:string;symbol:string;kind:"list"|"delist";announced:number;due:number;at:number;done?:number};
type Trial={version?:number;created?:number;updated?:number;owner:string;id:string;start:number;until:number;course:string;weather:string;picks:number[];legs:number[];seed:number;token:string};
type Room = {credit31?:{start:number;end:number;stage:number};city?:City;economy?:EconMarket;sellCycle?:{samples?:Record<string,number>[];check:number;rest:number;heat:number};derby?:Derby;btcCommon?:number;spin?:Spin;pockets?:number[]; launch?:Launch;launchSeq?:number;flightRecent?:number[]; season?:{start:number;phase:string;until:number;strength:number;flow:number;noise:number}; lastFundingTick?:number; chat?:{id:string;name:string;text:string;at:number}[]; regimeUntil?:number;manualRegime?:string;theme?:string;themeUntil?:number;priorBTC?:number;cycleStart?:number;nextCycle?:number;phase?:number;surge?:{symbol:string;remaining:number}; fundingSeconds?:number; fundingReserve?:number; controlVersion?:number; plans?:Plan[];lastStep?:number;retired?:string[];finalBars?:Record<string,Series>;signalId?:string; legacyChart?:boolean;archived?:boolean;archiveFull?:number;clearArchive?:boolean;blocks?:Block[];carry?:Series; reaction?:{id:string;symbol:string;at:number;direction:number;remaining:number};operator?:string;audit?:Operation[]; indexed?:boolean; activityAt?:number; publicMarket?:boolean; contracts?:Contract[]; listing?:string; listingStep?:number; used?:string[]; review?:string; echo?:{symbol:string;move:number;tick:number}[]; flows?:Room["events"]; bars?:Record<string,number[][]>; revision?:number; bots?:Record<string,Player>; quotes?:LimitOrder[]; regime?:string; tick?:number; deleteAt?:number; stopped?:boolean; code:string; hostId:string; settings:{mode?:string;difficulty?:number;volatility?:number;aiRace?:boolean;feeBps?:number;allowFutures?:boolean;maxLeverage?:number;startingCash:number; duration:number; allowLateJoin:boolean; maxPlayers:number}; status:"waiting"|"running"|"finished"; createdAt:number; startedAt:number; endsAt:number|null; coins:Coin[]; players:Record<string,Player>; history:{t:number;ranges?:Record<string,number[]>;amounts?:Record<string,number>;units?:Record<string,number>;volumes?:Record<string,number>;prices:Record<string,number>}[]; events:{id:string;text:string;t:number;sentiment?:"positive"|"negative";impact?:number}[]; orders:LimitOrder[]; fills:Fill[]; playerHistory?:{t:number;values:Record<string,number>}[]; playerFills?:Record<string,Fill[]> };
const START_COINS:Coin[] = [
 {symbol:"BTC",name:"비트코인",price:95000000,change:0},{symbol:"ETH",name:"이더리움",price:3500000,change:0},
 {symbol:"SOL",name:"솔라나",price:215000,change:0},{symbol:"XRP",name:"리플",price:3200,change:0},
 {symbol:"ADA",name:"에이다",price:850,change:0},{symbol:"DOGE",name:"도지코인",price:220,change:0},
 {symbol:"AVAX",name:"아발란체",price:52000,change:0},{symbol:"LINK",name:"체인링크",price:22000,change:0},
 {symbol:"DOT",name:"폴카닷",price:10500,change:0},{symbol:"SUI",name:"수이",price:4800,change:0},
 {symbol:"TRX",name:"트론",price:420,change:0},{symbol:"TON",name:"톤",price:7200,change:0},
 {symbol:"BCH",name:"비트코인캐시",price:620000,change:0},{symbol:"LTC",name:"라이트코인",price:125000,change:0},
 {symbol:"NEAR",name:"니어",price:8500,change:0},{symbol:"APT",name:"앱토스",price:12000,change:0},
 {symbol:"ARB",name:"아비트럼",price:950,change:0},{symbol:"OP",name:"옵티미즘",price:2300,change:0},
 {symbol:"SHIB",name:"시바이누",price:0.035,change:0},{symbol:"PEPE",name:"페페",price:0.021,change:0}
];
const json=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","access-control-allow-origin":"*","access-control-allow-headers":"content-type,authorization","access-control-allow-methods":"GET,POST,OPTIONS"}});
const fail=(message:string,status=400)=>json({error:message},status);
const capacity=(value:unknown)=>{const n=Number(value);return Math.min(10,Math.max(1,Number.isFinite(n)?Math.floor(n):5));};
const initialCoins=()=>START_COINS.map(c=>({...c,open:c.price,high:c.price,low:c.price,volume:0,tickTrades:0}));
type Stops={stop?:number;take?:number};
function validStops(b:Stops,price:number,long:boolean){
 const sign=long?1:-1;
 return (b.stop===undefined||(Number.isFinite(b.stop)&&b.stop>0&&sign*(price-b.stop)>0))
 &&(b.take===undefined||(Number.isFinite(b.take)&&b.take>0&&sign*(b.take-price)>0));
}
function triggered(b:Stops,price:number,long=true){
 const sign=long?1:-1;
 return b.stop&&sign*(price-b.stop)<=0?"손절":b.take&&sign*(price-b.take)>=0?"익절":"";
}
const reference=(c:Coin)=>c.index??c.price;
const futureFee=(room:Room,maker=false)=>room.publicMarket?(maker ? .0002 : .0005):rate(room);
const rate=(room:Room)=>room.publicMarket ? .001 : (room.settings?.feeBps||0)/10000;
function charge(p:Player,fee:number){
 if(!fee)return;
 p.cash-=fee;p.fees=(p.fees||0)+fee;p.realizedPnl=(p.realizedPnl||0)-fee;
}
// Side-independent counters: user spot, AI-only spot, futures (units, KRW per pair).
function activity(c:Coin,index:0|2|4,qty:number,won:number){
 const a=c.activity??=[0,0,0,0,0,0];
 a[index]+=qty;a[index+1]+=won;
}
function contractPrint(room:Room,c:Coin,owner:string,side:"buy"|"sell",price:number,quantity:number,contract:string){
 if(!(quantity>0&&price>0))return;
 const total=quantity*price;
 activity(c,4,quantity,total);
 room.fills??=[];
 room.fills.unshift({id:rand(8),userId:"contract",username:"",source:owner===room.operator?"AI 심해 대왕고래":"유저",symbol:c.symbol,side,price,quantity,total,at:Date.now(),contract});
 if(room.fills.length>100)room.fills.length=100;
}
export function clearRisk(room:Room,only?:string){
 // Settle all breached positions at the same mark before applying net forced flow.
 for(const c of room.coins){
  if(only&&c.symbol!==only)continue;
  let waves=0,count=0;
  const start=reference(c);
  for(;;){
   let forced=0,volume=0;
   for(const p of Object.values(room.players))for(const pos of p.positions||[]){
    if(pos.symbol!==c.symbol||!mark(pos,reference(c)).wiped)continue;
    const amount=pos.margin*pos.leverage;
    forced+=pos.side==="long"?-amount:amount;
    volume+=amount;count++;
    contractPrint(room,c,p.userId,pos.side==="long"?"sell":"buy",reference(c),amount/pos.entry,"청산");
    settle(room,p,pos,reference(c),1,"강제 청산");
   }
   if(!volume)break;
   waves++;
   // Forced flow affects the mark but is not a spot trade.
   const old=c.price;
   c.price=Math.max(.000001,Math.min(1e12,old*(1+.075*Math.tanh(forced/depthModel(room,c).depth*(c.symbol==="BTC" ? .24 : .48)))));
   if(c.index)c.index=clamp(c.index*c.price/old,.000001,1e12);
   if(c.mid)c.mid=clamp(c.mid*c.price/old,.000001,1e12);
   delete c.futuresDepth;
   c.change=(1+c.change)*c.price/old-1;
   c.low=Math.min(c.low??old,c.price);c.high=Math.max(c.high??old,c.price);
  }
  if(count){
   const impact=reference(c)/start-1;
   c.tickTrades=(c.tickTrades||0)+count;
   room.events.unshift({id:rand(6),t:Date.now(),text:c.symbol+" · "+(impact>0?"숏 스퀴즈":impact<0?"롱 청산 매도":"양방향 청산")+" "+count+"건 · "+waves+"차",impact,sentiment:impact>0?"positive":"negative"});
   room.events=room.events.slice(0,20);
  }
 }
 settlePositions(room);
}
type Position=Stops & { cross?:boolean;carry?:number;opened?:number;fee?:number;id:string;symbol:string;side:"long"|"short";entry:number;margin:number;leverage:number};
type Contract=Stops & { cross?:boolean;resting?:boolean;
 id:string; owner:string; symbol:string; side:"long"|"short"; close:boolean;
 limit:number; remaining:number; leverage:number; lots:string[]; created:number
};
function lockedOrders(room:Room,owner:string){
 return pendingMargins(room,owner)+(room.orders||[]).reduce((n,o)=>n+(o.userId===owner&&o.side==="buy"?o.price*o.remaining*(1+rate(room)):0),0);
}
function poolRisk(room:Room,p:Player){
 const cash=Math.max(0,p.cash-lockedOrders(room,p.userId));
 let capital=cash-(p.crossDue||0),maintenance=0;
 for(const pos of p.positions||[])if(pos.cross){
  const c=room.coins.find(v=>v.symbol===pos.symbol),m=mark(pos,c?reference(c):pos.entry);
  capital+=m.margin+m.pnl;maintenance+=m.maintenance;
 }
 return {cash,capital,maintenance,headroom:capital-maintenance};
}
function reservedContracts(room:Room,owner:string){
 const p=room.players[owner];
 if(!p?.positions?.some(x=>x.cross))return pendingMargins(room,owner);
 const risk=poolRisk(room,p);
 // Never spend pooled losses or the maintenance buffer elsewhere.
 return pendingMargins(room,owner)+Math.min(risk.cash,Math.max(0,risk.cash-risk.headroom+risk.maintenance));
}
function pendingMargins(room:Room,owner:string){
 return (room.contracts||[]).reduce((sum,o)=>o.owner===owner&&!o.close?sum+o.remaining*(1/o.leverage+futureFee(room)):sum,0);
}
function contractLots(player:Player,order:Contract){
 return (player.positions||[]).filter(pos=>order.lots.includes(pos.id));
}
const contractsSize=(lots:Position[])=>lots.reduce((sum,x)=>sum+x.margin*x.leverage/x.entry,0);
// These simulated market makers replenish only on a new shared market tick.
// Their finite orders are consumed in place by the matching engines.
// Virtual won on one side of the book. Depth is frozen once a level is consumed.
const liquidityKRW:Record<string,number>={BTC:4600,ETH:3400,SOL:2400,XRP:1800,ADA:1150,DOGE:1300,AVAX:900,LINK:950,TRX:900,FIL:780,ZIL:440,DOT:920,SUI:700,TON:700,BCH:800,LTC:800,APT:600,NEAR:580,OP:500,ARB:500,SHIB:290,PEPE:260};
function depthModel(room:Room,c:Coin){
 const base=liquidityKRW[c.symbol]||230;
 const capital=(room.settings?.startingCash||10000000)/10000000;
 const crowd=Math.max(0,members(room).filter(p=>p.userId!=="market-maker").length-1);
 const flow=Math.log1p((c.recentWon||0)/(base*1e6));
 const shock=room.reaction?.symbol===c.symbol&&room.reaction.remaining>0;
 const depth=base*(base>=2400?290e6:base>=900?195e6:base>=400?160e6:125e6)*(1+.18*Math.max(0,Math.log2(capital))+.09*Math.sqrt(crowd)+.22*Math.min(2,flow))*(shock ? .72 : 1);
 const spread=Math.min(3.8,Math.pow(4600/base,.44)*(shock?1.5:1));
 const stress=room.season?.phase==="위험 회피"?Math.min(1,Math.max(0,room.season.flow)/3):0;
 return {depth:depth*(1-stress*(base>=1800?.15:.29)),spread:spread*(1+.35*stress)};
}
function spotPool(room:Room,c:Coin):LimitOrder[]{
 if(c.pool)return c.pool;
 const {depth,spread}=depthModel(room,c);
 const levels:LimitOrder[]=[];
 for(const side of ["sell","buy"] as const){
  const steps=[room.publicMarket||room.quotes ? .0001 : 0,.0003,.0007,.0015,.0035,.007,.015];
  for(const [i,gap] of steps.entries()){
   const price=(c.mid??c.price)*(1+(side==="sell"?gap:-gap)*spread);
   const quantity=depth*[.015,.025,.05,.11,.20,.25,.35][i]/price;
   levels.push({id:"opening",userId:"opening",symbol:c.symbol,side,price,quantity,remaining:quantity,createdAt:0});
  }
 }
 return levels;
}
function futurePool(room:Room,c:Coin){
 if(c.futuresDepth)return c.futuresDepth;
 const levels:NonNullable<Coin["futuresDepth"]>=[];
 // Separate finite simulation budget on each side, in won of notional.
 const {depth,spread}=depthModel(room,c);
 const capacity=320000000+depth*1.8;
 for(const side of ["sell","buy"] as const){
  const steps=[room.publicMarket||room.quotes ? .00008 : 0,.0002,.00045,.001,.0025,.005];
  for(const [i,gap] of steps.entries()){
   const mark=reference(c);
   const premium=clamp(((c.mid??mark)/mark-1)*.8,-.003,.003);
   const price=mark*(1+premium+(side==="sell"?gap:-gap)*Math.sqrt(spread));
   const amount=capacity*[.0004,.1496,.15,.2,.22,.28][i];
   levels.push({side,price,remaining:amount/price});
  }
 }
 return levels;
}
function visibleBook(room:Room,coin:Coin){
 const pack=(q:{side:string;price:number;remaining:number})=>[q.side==="buy"?1:0,q.price,q.remaining];
 const spot=[...spotPool(room,coin),...(room.quotes||[]).filter(q=>q.symbol===coin.symbol)];
 return {symbol:coin.symbol,spot:spot.filter(q=>q.remaining>1e-10).map(pack),
  futures:room.settings.allowFutures?futurePool(room,coin).filter(q=>q.remaining>1e-10).map(pack):[]};
}
function matchContracts(room:Room){
 const queue=room.contracts||[];
 const buying=(o:Contract)=>(o.side==="long")!==o.close;
 queue.sort((a,b)=>a.symbol.localeCompare(b.symbol)||Number(buying(a))-Number(buying(b))||
  Number(!b.limit)-Number(!a.limit)||(buying(a)?a.limit-b.limit:b.limit-a.limit)*-1||a.created-b.created);
 for(const order of queue){
  const p=room.players[order.owner],coin=room.coins.find(c=>c.symbol===order.symbol);
  if(!p||!coin){order.remaining=0;continue}
  const lots=contractLots(p,order);
  const size=contractsSize(lots);
  if(order.close)order.remaining=Math.min(order.remaining,size);
  if(!order.remaining)continue;
  const buy=buying(order);
  const side=buy?"sell":"buy";
  coin.futuresDepth??=futurePool(room,coin);
  if(!room.publicMarket&&!room.quotes&&coin.futuresDepth.length===2)for(const q of coin.futuresDepth)q.price=reference(coin);
  const levels=coin.futuresDepth.filter(q=>q.side===side&&q.remaining>0).sort((a,b)=>buy?a.price-b.price:b.price-a.price);
  const feeRate=futureFee(room,!!order.resting);
  const existing=p.positions?.find(x=>x.symbol===order.symbol&&x.side===order.side&&!!x.cross===!!order.cross&&x.stop===order.stop&&x.take===order.take&&x.fee===feeRate);
  if(!order.close&&order.remaining*(1/order.leverage+feeRate)>p.cash+1e-7)continue;
  if(!order.close&&!existing&&(p.positions?.length||0)>=50){order.remaining=0;continue}
  let quantity=0,value=0,levelCount=0;
  for(const level of levels){
   if(order.limit&&(buy?level.price>order.limit:level.price<order.limit))break;
   const need=order.close?order.remaining-quantity:(order.remaining-value)/level.price;
   const fill=Math.min(need,level.remaining);
   if(fill<=0)break;
   levelCount++;quantity+=fill;value+=fill*level.price;level.remaining-=fill;
  }
  if(!quantity)continue;
  const price=value/quantity;
  contractPrint(room,coin,p.userId,buy?"buy":"sell",price,quantity,order.close?"종료":"진입");
  if(order.close){
   const fraction=quantity>=size*(1-1e-12)?1:quantity/size;
   const reason=fraction===1?"전체 종료":"일부 종료";
   const beforeCash=p.cash,beforeFees=p.fees||0,released=lots.reduce((n,l)=>n+l.margin*fraction,0);
   const prior=p.realizedPnl||0,previous=p.settlements||[];
   const entry=lots.reduce((v,l)=>v+l.margin*l.leverage,0)/size;
   const funding=lots.reduce((v,l)=>v+(l.carry||0)*fraction,0);
   const entryFee=lots.every(l=>l.fee!=null)?lots.reduce((v,l)=>v+l.margin*l.leverage*l.fee!*fraction,0):undefined;
   for(const lot of lots)settle(room,p,lot,price,fraction,reason,feeRate);
   const profit=(p.realizedPnl||0)-prior;
   p.settlements=[{cross:order.cross,orderId:order.id,entry,entryFee,funding,released,credit:p.cash-beforeCash,cost:(p.fees||0)-beforeFees,left:fraction===1?0:size-quantity,symbol:order.symbol,side:order.side,price,quantity,levels:levelCount,profit,reason,at:Date.now()},...previous].slice(0,20);
   order.remaining=Math.max(0,order.remaining-quantity);
   if(order.remaining<=size*1e-12)order.remaining=0;
  }else{
   if(Math.abs(order.remaining-value)<=Math.max(1e-7,order.remaining*1e-12))value=order.remaining;
   const margin=value/order.leverage;
   charge(p,value*feeRate);
   p.entries=[{cross:order.cross,at:Date.now(),symbol:order.symbol,side:order.side,price,quantity,margin,fee:value*feeRate},...(p.entries||[])].slice(0,30);
   p.cash=Math.max(0,p.cash-margin);
   if(existing){
    const old=existing.margin*existing.leverage;
    existing.entry=(old+value)/(old/existing.entry+quantity);
    existing.margin+=margin;existing.leverage=(old+value)/existing.margin;
   }else{
    p.positions??=[];
    p.positions.push({cross:order.cross,opened:Date.now(),stop:order.stop,take:order.take,fee:feeRate,id:rand(10),symbol:order.symbol,side:order.side,margin,leverage:order.leverage,entry:price});
   }
   p.lastFill=Date.now();p.trades++;p.futuresCount=(p.futuresCount||0)+1;order.remaining=Math.max(0,order.remaining-value);
  }
 }
 room.contracts=queue.filter(o=>o.limit&&o.remaining>1e-10);for(const o of room.contracts)o.resting=true;
}
function supportedLeverage(value:number){return Number.isInteger(value)&&value>=2&&value<=100}
function groupedPositions(p:Player,coins:Coin[],room?:Room){
 const risk=room&&p.positions?.some(x=>x.cross)?poolRisk(room,p):undefined;
 const groups=new Map<string,Position[]>();
 for(const pos of p.positions||[]){
  const key=pos.symbol+"/"+pos.side;
  const list=groups.get(key)??[];list.push(pos);groups.set(key,list);
 }
 return Array.from(groups.values(),lots=>{
  const first=lots[0],asset=coins.find(c=>c.symbol===first.symbol),price=asset?reference(asset):first.entry;
  const margin=lots.reduce((sum,x)=>sum+x.margin,0);
  const notional=lots.reduce((sum,x)=>sum+x.margin*x.leverage,0);
  const quantity=lots.reduce((sum,x)=>sum+x.margin*x.leverage/x.entry,0);
  const pos={...first,carry:lots.reduce((n,x)=>n+(x.carry||0),0),id:first.symbol+"/"+first.side,entry:notional/quantity,margin,leverage:notional/margin};
  const info=mark(pos,price);
  if(pos.cross&&risk){
   const sensitivity=(p.positions||[]).reduce((sum,x)=>sum+(x.cross&&x.symbol===pos.symbol?x.margin*x.leverage/x.entry*(x.side==="long"?.999:-1.001):0),0);
   info.liquidation=sensitivity?Math.max(0,price-risk.headroom/sensitivity):0;
  }
  return {...info,quantity,notional,openFee:lots.every(x=>x.fee!=null)?lots.reduce((n,x)=>n+x.margin*x.leverage*x.fee!,0):undefined,lots:lots.length,pnl:lots.reduce((sum,x)=>sum+mark(x,price).pnl,0),
   levels:lots.map(x=>({carry:x.carry||0,margin:x.margin,entry:x.entry,leverage:x.leverage,fee:x.fee||0,stop:x.stop,take:x.take,liquidation:mark(x,price).liquidation}))};
 });
}
function mark(pos:Position,price:number){
 const direction=pos.side==="long"?1:-1;
 const liquidation=pos.entry*(1-direction*(1+(pos.carry||0)/pos.margin)/pos.leverage)/(1-direction*.001);
 const wiped=!pos.cross&&direction*(price-liquidation)<=0;
 const pnl=pos.cross?pos.margin*pos.leverage*direction*(price/pos.entry-1)+(pos.carry||0):wiped?-pos.margin:Math.max(-pos.margin,pos.margin*pos.leverage*direction*(price/pos.entry-1)+(pos.carry||0));
 return {...pos,price,pnl,liquidation,wiped,maintenance:pos.margin*pos.leverage*price/pos.entry*.001};
}
const marked=(p:Player,coins:Coin[])=>(p.positions||[]).map(pos=>{const c=coins.find(c=>c.symbol===pos.symbol);return mark(pos,c?reference(c):pos.entry)});
// Initialize from retained records once. Only count exits, including each actual lot exactly once.
function addResult(t:Results,key:string,net:number,capital:number,fees:number,funding:number){
 const a=t[key]??={net:0,capital:0,fees:0,funding:0,missing:false};
 if(!(capital>0)||![net,capital,fees,funding].every(Number.isFinite)){a.missing=true;return}
 a.net+=net;a.capital+=capital;a.fees+=fees;a.funding+=funding;
}
function spotResult(t:Results,f:Fill){
 if(f.side!=="sell"||f.contract)return;
 const basis=f.quantity*f.basis!+f.entryFee!;
 addResult(t,f.symbol,f.total-basis-f.fee!,basis,f.entryFee!+f.fee!,0);
}
function spotResults(p:Player,fills:Fill[]){
 if(!p.spotResults){p.spotResults={};for(const f of fills)spotResult(p.spotResults,f)}
 return p.spotResults;
}
function contractResults(p:Player){
 if(!p.contractResults){
  p.contractResults={};
  for(const x of p.settlements||[])addResult(p.contractResults,x.symbol+"/"+x.side,x.profit-x.entryFee!,x.released!,x.cost!+x.entryFee!,x.funding!);
 }
 return p.contractResults;
}
function settle(room:Room,p:Player,pos:Position,price:number,fraction:number,reason:string,exitRate=pos.fee||0){
 const m=mark(pos,price),returned=pos.margin*fraction;
 const fee=Math.min(pos.cross?Infinity:Math.max(0,returned+m.pnl*fraction),returned*pos.leverage*price/pos.entry*exitRate);
 let profit=m.pnl*fraction-fee;
 const before=p.cash;
 if(pos.cross){
  // A partially closed losing leg may be backed by an open winning leg.
  // Carry its unpaid debit exactly once until the next cross settlement.
  const free=Math.max(0,p.cash-lockedOrders(room,p.userId));
  const net=returned+profit-(p.crossDue||0);
  p.cash+=Math.max(-free,net);
  p.crossDue=Math.max(0,-free-net);
  if(fraction===1&&!p.positions?.some(x=>x.cross&&x!==pos)){
   profit+=p.crossDue;delete p.crossDue;
  }
 }else p.cash+=Math.max(0,returned+profit);
 const funding=(pos.carry||0)*fraction,entryCost=returned*pos.leverage*(pos.fee||0);
 addResult(contractResults(p),pos.symbol+"/"+pos.side,profit-entryCost,returned,fee+entryCost,funding);
 p.fees=(p.fees||0)+fee;
 if(!m.wiped&&fraction===1&&pos.opened&&Date.now()-pos.opened<=60000)p.quick=(p.quick||0)+1;
 if(m.wiped||reason==="교차 강제 청산")p.liquidations=(p.liquidations||0)+1;
 p.realizedPnl=(p.realizedPnl||0)+profit;
 p.trades++;
 if(fraction===1)p.positions=p.positions?.filter(x=>x.id!==pos.id);
 else {pos.margin-=returned;pos.carry=(pos.carry||0)*(1-fraction)}
 p.lastFill=Date.now();
 p.settlements=[{cross:pos.cross,entry:pos.entry,price,quantity:returned*pos.leverage/pos.entry,released:returned,credit:p.cash-before,cost:fee,entryFee:pos.fee==null?undefined:returned*pos.leverage*pos.fee,funding,symbol:pos.symbol,side:pos.side,profit,reason,at:Date.now()},...(p.settlements||[])].slice(0,20);
}
function checkPools(room:Room){
 for(const p of Object.values(room.players)){
  const lots=p.positions?.filter(x=>x.cross);
  if(!lots?.length||poolRisk(room,p).headroom>0)continue;
  for(const pos of lots){
   const c=room.coins.find(x=>x.symbol===pos.symbol)!;
   const price=reference(c);
   contractPrint(room,c,p.userId,pos.side==="long"?"sell":"buy",price,pos.margin*pos.leverage/pos.entry,"청산");
   settle(room,p,pos,price,1,"교차 강제 청산",futureFee(room));
  }
  room.contracts=room.contracts?.filter(o=>o.owner!==p.userId||!o.cross);
 }
}
export function settlePositions(room:Room,reason="",symbol=""){
 checkPools(room);
 for(const p of Object.values(room.players))for(const pos of p.positions||[]){
  if(symbol&&pos.symbol!==symbol)continue;
  const asset=room.coins.find(c=>c.symbol===pos.symbol);const price=asset&&reference(asset);
  if(!price)continue;
  const wiped=mark(pos,price).wiped;
  const exit=reason||triggered(pos,price,pos.side==="long");if(wiped||exit){
   if(!reason)contractPrint(room,room.coins.find(c=>c.symbol===pos.symbol)!,p.userId,pos.side==="long"?"sell":"buy",price,pos.margin*pos.leverage/pos.entry,wiped?"청산":"자동 종료");
   settle(room,p,pos,price,1,wiped?"강제 청산":exit,room.publicMarket&&!reason ? .0006 : futureFee(room));
  }
 }
}
const equity=(p:Player,coins:Coin[])=>p.cash-(p.crossDue||0)+(p.ecoMark||0)+marked(p,coins).reduce((sum,m)=>sum+m.margin+m.pnl,0)+Object.entries(p.holdings).reduce((sum,[sym,q])=>sum+q*(coins.find(c=>c.symbol===sym)?.price||0),0);
// Both autonomous and participant orders settle against the displayed finite levels.
// The passive pool is funded by its remaining per-level inventory / bid notional.
function fillSpot(room:Room,c:Coin,buy:LimitOrder,sell:LimitOrder,maker:LimitOrder,qty:number,at:number,style?:string){
 const price=maker.price,amount=qty*price;
 if(!Number.isFinite(amount)||amount<=0||qty<=0||buy.userId===sell.userId)return 0;
 const reserve:Player={userId:"opening",username:"시초 유동성",cash:amount*(1+rate(room)),holdings:{[sell.symbol]:qty},joinedAt:0,trades:0};
 const buyer=buy.id==="opening"?reserve:room.players[buy.userId]??room.bots?.[buy.userId];
 const seller=sell.id==="opening"?reserve:room.players[sell.userId]??room.bots?.[sell.userId];
 if(!buyer||!seller||buyer.cash+1e-8<amount*(1+rate(room))||((seller.holdings[sell.symbol]||0)+1e-10)<qty)return 0;
 const basis=seller.avgCost?.[sell.symbol],costs=seller.buyFees?.[sell.symbol];
 const entryFee=costs==null?undefined:costs*qty/seller.holdings[sell.symbol];
 if(entryFee!=null)seller.buyFees![sell.symbol]=Math.max(0,costs!-entryFee);
 if(!buyer.holdings[buy.symbol]||buyer.buyFees?.[buy.symbol]!=null){
  buyer.buyFees??={};buyer.buyFees[buy.symbol]=(buyer.buyFees[buy.symbol]||0)+amount*rate(room);
 }
 const buyerQty=buyer.holdings[buy.symbol]||0,buyerCost=buyer.avgCost?.[buy.symbol]||0;buyer.cash-=amount;buyer.holdings[buy.symbol]=buyerQty+qty;buyer.avgCost??={};buyer.avgCost[buy.symbol]=(buyerQty*buyerCost+amount)/(buyerQty+qty);
 seller.realizedPnl=(seller.realizedPnl||0)+(price-(seller.avgCost?.[sell.symbol]||price))*qty;seller.holdings[sell.symbol]-=qty;seller.cash+=amount;if(seller.holdings[sell.symbol]<=1e-10){seller.holdings[sell.symbol]=0;if(seller.avgCost)delete seller.avgCost[sell.symbol];}
 buyer.trades++;seller.trades++;
 buy.remaining=Math.max(0,buy.remaining-qty);sell.remaining=Math.max(0,sell.remaining-qty);
 const human=[buyer,seller].some(x=>room.players[x.userId]&&x.userId!=="market-maker"&&x.userId!==room.operator);
 const source=human?"유저":style?"AI":"AI 심해 대왕고래";
 if(buyer!==reserve&&room.players[buyer.userId])recordFill(room,{id:rand(8),source,order:buy.id,userId:buyer.userId,username:buyer.username,symbol:buy.symbol,side:"buy",price,quantity:qty,total:amount,at},maker===sell);
 if(seller!==reserve&&room.players[seller.userId])recordFill(room,{id:rand(8),source,order:sell.id,basis,entryFee,fee:amount*(room.publicMarket&&sell.automatic ? .0012 : rate(room)),userId:seller.userId,username:seller.username,symbol:sell.symbol,side:"sell",price,quantity:qty,total:amount,at},maker===buy);
 if(room.bots?.[buyer.userId])charge(buyer,amount*rate(room));
 if(room.bots?.[seller.userId])charge(seller,amount*rate(room));
 const up=maker===sell,actor=up?buyer:seller;
 if(!room.players[actor.userId]){
  room.fills.unshift({id:rand(6),userId:actor.userId,username:actor.username,source,symbol:c.symbol,side:up?"buy":"sell",price,quantity:qty,total:amount,at,impact:price/c.price-1,style});
 }
 spotRange(c,price);activity(c,human?0:2,qty,amount);
 c.open??=c.price;
 discover(c,room,up,amount,price,at);
 c.price=price;c.change=price/c.open-1;
 c.high=Math.max(price,c.high??price);c.low=Math.min(price,c.low??price);
 c.spotUnits=(c.spotUnits||0)+qty;c.volume=(c.volume||0)+amount;c.tickTrades=(c.tickTrades||0)+1;
 return amount;
}
function takeLiquidity(room:Room,c:Coin,bot:Player,style:string,buy:boolean,budget:number,now:number,orders?:LimitOrder[]){
 const symbol=c.symbol,side=buy?"buy":"sell";
 const pool=c.pool??=spotPool(room,c);
 const levels=(orders?pool.concat(orders):pool).filter(q=>q.side!==side&&q.remaining>1e-10&&q.userId!==bot.userId)
  .sort((a,b)=>(buy?a.price-b.price:b.price-a.price)||a.createdAt-b.createdAt);
 const quantity=buy?budget/(c.price*.9):bot.holdings[symbol]||0;
 const order:LimitOrder={userId:bot.userId,id:"ai:"+bot.userId,symbol,side,quantity,remaining:quantity,price:c.price,createdAt:now};
 let spent=0;
 for(const q of levels){
  if(spent>=budget-.000001||order.remaining<=1e-10|| (buy?q.price>order.price*1.1:q.price<order.price*.9))break;
  const qty=Math.min(q.remaining,order.remaining,(budget-spent)/q.price);
  spent+=fillSpot(room,c,buy?order:q,buy?q:order,q,qty,now,style);
 }
 return spent;
}
function recordFill(room:Room,fill:Fill,publish=true){const owner=room.players[fill.userId]||room.bots?.[fill.userId];if(owner){
  owner.lastFill=fill.at;
  fill.fee??=fill.total*rate(room);charge(owner,fill.fee);
  owner.lastBuys??={};
  if(fill.side==="buy")owner.lastBuys[fill.symbol]=fill.at;
  else if(fill.at-(owner.lastBuys[fill.symbol]||0)<=60000){
   owner.quick=(owner.quick||0)+1;delete owner.lastBuys[fill.symbol];
  }
 }if(publish){room.fills.unshift(fill);room.fills=room.fills.slice(0,100);}if(room.bots?.[fill.userId])return;room.playerFills??={};const personal=room.playerFills[fill.userId]??[];if(owner)spotResult(spotResults(owner,personal),fill);personal.unshift(fill);if(personal.length>500)personal.length=500;room.playerFills[fill.userId]=personal;}
const rand=(n=16)=>Array.from(crypto.getRandomValues(new Uint8Array(n))).map(x=>x.toString(16).padStart(2,"0")).join("");
const hash=async(value:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value)))).map(x=>x.toString(16).padStart(2,"0")).join("");
async function passwordHash(password:string,salt:string){const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode(salt),iterations:100000,hash:"SHA-256"},key,256);return Array.from(new Uint8Array(bits)).map(x=>x.toString(16).padStart(2,"0")).join("");}
function userToken(req:Request){return (req.headers.get("authorization")||"").replace(/^Bearer\s+/i,"");}
function internal(path:string,data:unknown){return new Request("https://do"+path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(data)});}
async function rememberRoom(registry:DurableObjectStub,identity:Identity,response:Response):Promise<boolean>{
 // Only record a room after its Durable Object has verified membership.
 if(!response.ok)return false;
 try{
  const {room}=await response.clone().json() as {room:{code:string;hostId:string;settings:Room["settings"];me:unknown}};
  if(!room?.me||!room.code||!room.settings)throw Error("Invalid participant response");
  const visit:RoomVisit={code:room.code,isHost:room.hostId===identity.userId,startingCash:room.settings.startingCash,duration:room.settings.duration,maxPlayers:capacity(room.settings.maxPlayers),visitedAt:Date.now()};
  const saved=await registry.fetch(internal("/room-history/remember",{identity,visit}));
  if(!saved.ok)throw Error("Room history save failed: "+saved.status);
  return true;
 }catch(error){console.error("Room history save failed",error);return false;}
}
const sectors:Record<string,string[]>={
 "밈":"WIF BONK FLOKI BRETT BOME TURBO MOG POPCAT MEW PONKE NEIRO BABYDOGE PENGU".split(" "),
 "확장성":"STRK ZK MNT METIS LRC IMX POL SKL MANTA BOBA TAIKO CELR".split(" "),
 "분산 금융":"AAVE UNI CRV COMP SNX YFI SUSHI BAL CAKE PENDLE ENA LDO RPL JUP RAY ORCA GMX DYDX INJ MKR MORPHO 1INCH CVX FRAX KNC BNT COW JOE WOO LQTY".split(" "),
 "게임":"AXS GALA SAND MANA ILV MAGIC ENJ APE YGG PIXEL RON TLM ALICE GOG PYR BEAM".split(" "),
 "인프라":"ATOM TIA FIL AR HNT GRT RENDER AKT FET ICP HBAR XLM ALGO EGLD XTZ KSM EOS MINA FLOW SEI FTM KAVA ZIL QTUM NEO IOTA NKN BAT ZEC DASH XMR ETC KDA CKB STX ENS AUDIO THETA TFUEL IOTX BAND API3 OCEAN OSMO".split(" ")
};
const catalog=Object.values(sectors).flat();
const assetNames:Record<string,string>={
 "WIF":"dogwifhat",
 "BONK":"Bonk",
 "FLOKI":"Floki",
 "BRETT":"Brett",
 "BOME":"Book of Meme",
 "TURBO":"Turbo",
 "MOG":"Mog Coin",
 "POPCAT":"Popcat",
 "MEW":"cat in a dogs world",
 "PONKE":"Ponke",
 "NEIRO":"Neiro",
 "BABYDOGE":"Baby Doge Coin",
 "PENGU":"Pudgy Penguins",
 "STRK":"Starknet",
 "ZK":"ZKsync",
 "MNT":"Mantle",
 "METIS":"Metis",
 "LRC":"Loopring",
 "IMX":"Immutable",
 "POL":"Polygon",
 "SKL":"Skale",
 "MANTA":"Manta Network",
 "BOBA":"Boba Network",
 "TAIKO":"Taiko",
 "CELR":"Celer Network",
 "AAVE":"Aave",
 "UNI":"Uniswap",
 "CRV":"Curve",
 "COMP":"Compound",
 "SNX":"Synthetix",
 "YFI":"yearn.finance",
 "SUSHI":"SushiSwap",
 "BAL":"Balancer",
 "CAKE":"PancakeSwap",
 "PENDLE":"Pendle",
 "ENA":"Ethena",
 "LDO":"Lido",
 "RPL":"Rocket Pool",
 "JUP":"Jupiter",
 "RAY":"Raydium",
 "ORCA":"Orca",
 "GMX":"GMX",
 "DYDX":"dYdX",
 "INJ":"Injective",
 "MKR":"Maker",
 "MORPHO":"Morpho",
 "1INCH":"1inch",
 "CVX":"Convex Finance",
 "FRAX":"Frax",
 "KNC":"Kyber Network",
 "BNT":"Bancor",
 "COW":"CoW Protocol",
 "JOE":"Trader Joe",
 "WOO":"WOO Network",
 "LQTY":"Liquity",
 "AXS":"Axie Infinity",
 "GALA":"Gala",
 "SAND":"The Sandbox",
 "MANA":"Decentraland",
 "ILV":"Illuvium",
 "MAGIC":"Treasure",
 "ENJ":"Enjin Coin",
 "APE":"ApeCoin",
 "YGG":"Yield Guild Games",
 "PIXEL":"Pixels",
 "RON":"Ronin",
 "TLM":"Alien Worlds",
 "ALICE":"My Neighbor Alice",
 "GOG":"Guild of Guardians",
 "PYR":"Vulcan Forged",
 "BEAM":"Beam",
 "ATOM":"Cosmos",
 "TIA":"Celestia",
 "FIL":"Filecoin",
 "AR":"Arweave",
 "HNT":"Helium",
 "GRT":"The Graph",
 "RENDER":"Render",
 "AKT":"Akash Network",
 "FET":"Fetch.ai",
 "ICP":"Internet Computer",
 "HBAR":"Hedera",
 "XLM":"Stellar",
 "ALGO":"Algorand",
 "EGLD":"MultiversX",
 "XTZ":"Tezos",
 "KSM":"Kusama",
 "EOS":"Vaulta EOS",
 "MINA":"Mina",
 "FLOW":"Flow",
 "SEI":"Sei",
 "FTM":"Fantom",
 "KAVA":"Kava",
 "ZIL":"Zilliqa",
 "QTUM":"Qtum",
 "NEO":"Neo",
 "IOTA":"IOTA",
 "NKN":"NKN",
 "BAT":"Basic Attention Token",
 "ZEC":"Zcash",
 "DASH":"Dash",
 "XMR":"Monero",
 "ETC":"Ethereum Classic",
 "KDA":"Kadena",
 "CKB":"Nervos Network",
 "STX":"Stacks",
 "ENS":"Ethereum Name Service",
 "AUDIO":"Audius",
 "THETA":"Theta Network",
 "TFUEL":"Theta Fuel",
 "IOTX":"IoTeX",
 "BAND":"Band Protocol",
 "API3":"API3",
 "OCEAN":"Ocean Protocol",
 "OSMO":"Osmosis",
};
const ecosystems=[
 ["SOL","WIF","BONK","JUP","RAY","ORCA","BOME","POPCAT","MEW","PONKE"],
 ["ETH","ENS","LDO","RPL","STRK","ZK","TAIKO","MANTA","IMX"],
 ["ATOM","OSMO","INJ","TIA","SEI","KAVA"],["THETA","TFUEL"],["AXS","RON"]
];
const simulatedStories=[
 ["기술 협약 발표","파트너십 체결","신규 서비스 출시","공급 계약 확대"],
 ["가상 팀 ‘라온별’ 운영자 잠적 루머","가상 프로젝트 ‘달무리’ 러그풀 의혹","모의 브리지 해킹","가상 서비스 개발 중단"]
];
const themes=["전체","밈","AI","L2","플랫폼","인프라","분산 금융","게임"];
function sector(symbol:string){
 if(["DOGE","SHIB","PEPE"].includes(symbol))return "밈";
 if(["FET","RENDER","AKT","OCEAN","GRT"].includes(symbol))return "AI";
 if(["ARB","OP",...sectors["확장성"]].includes(symbol))return "L2";
 if(["ETH","SOL","AVAX","SUI","ADA","TON","APT","NEAR","DOT"].includes(symbol))return "플랫폼";
 return Object.keys(sectors).find(k=>sectors[k].includes(symbol))||"인프라";
}
// Preserve the last trade. Only independent market moves between this snapshot
// and the next auction translate both the quoting centre and the index.
function openReference(room:Room){
 for(const c of room.coins)c.previousSpot=c.price;
}
function refreshLiquidity(room:Room,c:Coin,now:number){
 const external=c.previousSpot?c.price/c.previousSpot:1;
 delete c.previousSpot;
 const mid=c.mid=clamp((c.mid??c.price)*(c.mid?external:1),.000001,1e12);
 const index=c.index?c.index*external:c.price;
 // A bounded moving reference follows funded order flow, not a marginal print.
 c.index=clamp(index*(1+.16*.012*Math.tanh((mid/index-1)/.012)),.000001,1e12);
 delete c.pressureWon;
 const old=c.pool,contracts=c.futuresDepth;
 delete c.pool;delete c.futuresDepth;delete c.depth;
 if(old?.length===14){
  const fresh=spotPool(room,c);
  for(let i=0;i<fresh.length;i++){
   const q=fresh[i],prior=old[i];
   if(prior.side!==q.side||!prior.quantity)continue;
   const fraction=clamp(prior.remaining/prior.quantity,0,1);
   q.remaining=q.quantity*(fraction+(1-fraction)*.18);
  }
  c.pool=fresh;
 }
 if(contracts?.length===12){
  const fresh=futurePool(room,c);
  for(let i=0;i<fresh.length;i++){
   const q=fresh[i],prior=contracts[i];
   const left=prior.remaining*prior.price/q.price;
   if(prior.side===q.side&&left<q.remaining)q.remaining=left+.24*(q.remaining-left);
  }
  c.futuresDepth=fresh;
 }
 if(c.imbalance){
  c.imbalance*=.83;
  if(Math.abs(c.imbalance)<.0001||now-(c.impulseAt||0)>30000){delete c.imbalance;delete c.impulseAt}
 }
}
function discover(c:Coin,room:Room,buy:boolean,amount:number,price:number,at:number){
 const {depth,spread}=depthModel(room,c);
 const sign=buy?1:-1,mid=c.mid??c.price;
 c.index??=c.price;
 // Integrate signed executed notional, never the unfilled order size.
 const fraction=amount/depth;
 const edge=Math.max(0,sign*(price/mid-1));
 const shift=Math.min(edge*.8,fraction*.008*spread);
 c.mid=clamp(mid*(1+sign*shift),.000001,1e12);
 c.imbalance=clamp((c.imbalance||0)+sign*fraction,-.7,.7);
 if(fraction>.001)c.impulseAt=at;
}
export function fundPositions(room:Room,now:number){
 if(!room.settings.allowFutures||room.status!=="running")return;
 if(room.tick!=null&&room.lastFundingTick===room.tick)return;
 room.lastFundingTick=room.tick;
 const elapsed=(room.fundingSeconds||0)+interval(room)/1000;
 room.fundingSeconds=elapsed%480;
 const traders=members(room);
 for(const c of room.coins){
  const price=reference(c);
  let gross=0,skew=0;
  for(const p of traders)for(const l of p.positions||[])if(l.symbol===c.symbol){
   const value=l.margin*l.leverage*price/l.entry;
   gross+=value;skew+=value*(l.side==="long"?1:-1);
  }
  c.fundingRate=.00025*skew/(gross+depthModel(room,c).depth*.001);
  if(elapsed<480||!c.fundingRate)continue;
  for(const p of traders)for(const l of p.positions||[])if(l.symbol===c.symbol){
   const value=l.margin*l.leverage*price/l.entry;
   const amount=l.cross?value*c.fundingRate*(l.side==="long"?-1:1):Math.max(-Math.max(0,l.margin+mark(l,price).pnl-value*.001),value*c.fundingRate*(l.side==="long"?-1:1));
   l.carry=(l.carry||0)+amount;
   room.fundingReserve=(room.fundingReserve||0)-amount;
   p.fundingLog=[{cross:l.cross,at:now,symbol:c.symbol,side:l.side,amount,rate:c.fundingRate},...(p.fundingLog||[])].slice(0,30);
  }
 }
}
// Only completed market alarms advance seasons. No wall-clock catch-up after idle.
function marketCycle(room:Room,now:number,trend:string){
 const tick=room.tick||0, seconds=interval(room)/1000;
 const pace=room.publicMarket||!room.settings.duration?1:clamp(room.settings.duration/18000,.07,1);
 const span=(min:number,max:number)=>Math.max(2,Math.round((min+Math.random()*(max-min))*60*pace/seconds));
 const previous=room.regime;
 // Accumulate only active ticks. Use available hourly closes on upgrade, never
 // the opening price, the wall-clock age of the room or the side of a user.
 const risk=room.sellCycle??={check:tick,rest:0,heat:0};
 // A single public scenario bound to this existing round. No wall-clock catch-up.
 if(room.publicMarket&&room.code==="PUBLIC"&&room.startedAt===1798129475777&&!room.manualRegime){
  const credit=room.credit31??={start:tick,end:tick+span(42,54),stage:-1};
  if(tick<credit.end){
   const age=(tick-credit.start)/(credit.end-credit.start);
   const stage=age<.24?0:age<.51?1:age<.65?2:age<.86?3:4;
   if(stage!==credit.stage){
    credit.stage=stage;
    const headline=["가상 신용시장 경색 · 유동성 공급 축소와 매도 압력 확대에 유의하세요","기관 환매 수요 증가 · 호가 공백과 청산 위험 확대","저가 매수와 환매 물량이 맞서며 변동성 확대","담보 재심사로 위험자산 매도 압력 재확산","자금 공급 일부 정상화 · 종목별 회복세 차별화"][stage];
    room.events.unshift({id:"credit31-"+stage,t:now,text:"[모의] 전체 시장 · "+headline,impact:0,sentiment:stage===2||stage===4?undefined:"negative"});
    room.events.length=Math.min(20,room.events.length);
    room.regime="bear";room.regimeUntil=credit.end;
    room.season={start:tick,until:credit.end,phase:["위험 회피","위험 회피","저가 탐색","위험 회피","유동성 회복"][stage],strength:1,flow:[1.38,3.35,-1.16,2.95,.35][stage]*(.8+.4*Math.random()),noise:0};
    risk.rest=credit.end+Math.ceil(3600/seconds);risk.heat=0;
   }
  }
 }
 if(room.publicMarket&&tick%20===0){
  const samples=risk.samples??=[];
  samples.push(Object.fromEntries(room.coins.map(c=>[c.symbol,c.price])));
  if(samples.length>49)samples.shift();
 }
 if(!room.manualRegime&&tick>=risk.check){
  risk.check=tick+span(1.5,3.5);
  let rising=0,gain=0,n=0;
  for(const c of room.coins){
   const bars=room.bars?.[c.symbol+"/60"];
   if(!bars?.length)continue;
   const active=risk.samples;
   const from=active&&active.length>=13?active[0][c.symbol]??bars[Math.max(0,bars.length-7)][1]:bars[Math.max(0,bars.length-7)][1];
   if(!(from>0))continue;
   const ret=Math.log(c.price/from);
   gain+=clamp(ret,-.3,.3);rising+=+(ret>.045);n++;
  }
  const breadth=rising/Math.max(n,1);
  const age=previous==="bull"&&room.season?clamp((tick-room.season.start)*seconds/(1800*pace),0,1):0;
  const heat=clamp((gain/Math.max(n,1)-.035)*5,0,1)*breadth;
  risk.heat=Math.max(heat,risk.heat*.85,room.publicMarket?clamp((gain/Math.max(1,n)-.025)*6,0,1)*Math.sqrt(breadth):0);
  if(tick>=risk.rest&&n>=5&&risk.heat>.1){
   let exposure=0;
   for(const p of members(room))for(const lot of p.positions||[])exposure+=lot.margin*lot.leverage;
   const crowded=Math.tanh(exposure/2e11);
   if(Math.random()<risk.heat*((room.publicMarket?.046:.057)+.028*age+.024*crowded)){
    const panic=Math.random()<.18+.21*risk.heat;
    const duration=span(panic?10:6,panic?19:13);
    room.regime="bear";
    room.regimeUntil=tick+duration+span(5,16);
    room.season={start:tick,phase:"위험 회피",until:tick+duration,strength:.92+Math.random()*.34,flow:panic?2.3+Math.random()*1.3:1.35+Math.random()*.7,noise:0};
    risk.rest=room.regimeUntil+span(25,65);risk.heat=0;
    room.events.unshift({id:rand(6),t:now,text:panic?"[모의] 전체 시장 · 신용 경색 우려에 유동성 공급 위축":"[모의] 전체 시장 · 상승 종목에서 차익실현 매물 확대",sentiment:"negative",impact:0});
    room.events.length=Math.min(room.events.length,20);
   }
  }
 }
 if(!room.season||!room.regimeUntil||tick>=room.regimeUntil){
  const choices:Record<string,string[]>={
   bull:["alt","sideways","sideways","bear","bear"],
   bear:["sideways","sideways","bull","bull","alt"],
   alt:["sideways","sideways","bear","bull"],
   sideways:["bull","bull","bear","bear","alt"]
  };
  const options=choices[previous||""]||["bull","bear","sideways","alt"];
  const next=trend!==previous&&trend!=="sideways"&&Math.random()<.22?trend:options[Math.floor(Math.random()*options.length)];
  room.regime=room.manualRegime||(!room.season&&tick>0&&previous?previous:next);
  room.regimeUntil=tick+span(26,72);
  room.season={start:tick,phase:"",until:tick,strength:.72+Math.random()*.64,flow:0,noise:0};
 }
 const state=room.manualRegime||room.regime||"sideways",cycle=room.season;
 const direction=state==="bull"?1:state==="bear"?-1:0;
 if(tick>=cycle.until){
  const age=(tick-cycle.start)/Math.max(1,room.regimeUntil-cycle.start);
  const roll=Math.random();
  cycle.until=tick+span(4,13);
  const pullback=roll<(age<.6?.23:.42)+(direction>0?.24*risk.heat:0);
  const push=age>.45&&roll>.78;
  cycle.phase=state==="sideways"?(roll<.5?"매수 탐색":"매도 우위"):
   pullback?(direction<0?"반등":"조정"):age<.17?(direction<0?"매물 출회":"축적"):
   push?(direction<0?"투매":"과열"):state==="alt"?"순환매":direction<0?"약세 확산":"상승 확산";
  cycle.flow=state==="sideways"?(roll<.5?.32:-.32):
   cycle.strength*(pullback?-1.08:age<.17?.47:push?1.46:1.04);
 }
 if(!room.themeUntil||tick>=room.themeUntil){
  const active=new Set(room.coins.filter(c=>c.symbol!=="BTC").map(c=>sector(c.symbol)));
  const choices=themes.filter(x=>active.has(x)&&x!==room.theme);
  room.theme=choices[Math.floor(Math.random()*choices.length)]||"분산";
  room.themeUntil=tick+span(10,32);
 }
 // Shared short-lived order pressure can interrupt either direction.
 cycle.noise=cycle.noise*.76+(Math.random()-.5)*.00092;
 const unwind=cycle.phase==="위험 회피";
 const tempo=seconds/15/Math.sqrt(pace);
 const shock=(c:Coin,x:number)=>{
  const old=c.price;c.price=clamp(old*(1+x),.000001,1e12);c.change=c.price/(c.open||old)-1;
  c.high=Math.max(c.price,c.high||old);c.low=Math.min(c.price,c.low||old);
 };
 const event=(text:string,impact:number)=>{
  room.events.unshift({id:rand(6),t:now,text,impact,sentiment:impact>0?"positive":"negative"});room.events.length=Math.min(20,room.events.length);
 };
 const btc=room.coins.find(c=>c.symbol==="BTC");
 if(btc){
  // Only transmit the BTC innovation, not the common factor already
  // priced into every asset in the previous interval.
  const delta=btc.price/(room.priorBTC||btc.price)-1-(room.btcCommon||0);
  room.btcCommon=((state==="alt"?0:state==="sideways"?.48:direction)*.00094*cycle.flow+cycle.noise)*tempo;
  room.priorBTC=btc.price;
  // Rotation reallocates interest across the listed universe. A large
  // sector cannot turn its own popularity into a market-wide drift.
  const share=room.coins.filter(c=>c!==btc&&sector(c.symbol)===room.theme).length/Math.max(1,room.coins.length-1);
  for(const c of room.coins){
   const hot=c!==btc&&sector(c.symbol)===room.theme;
   // Stable differences in ordinary participation. Stress temporarily couples markets.
   const stress=clamp((Math.abs(delta)-.006)*35+(state==="bear"&&cycle.flow>0?.14:0),0,1);
   const liquidity=liquidityKRW[c.symbol]||230;
   const thin=Math.sqrt(350/(350+liquidity));
   const debut=c.debutTick==null?0:Math.max(0,1-(tick-c.debutTick)/90);
   const beta0=c.cycleBeta??=protectedAsset(c.symbol)?.65+Math.random()*.28:.12+Math.random()*.65;
   const sensitivity=c===btc?1:beta0*(1-.62*thin)*(1-stress)+stress;
   const bias=state==="alt"?0:state==="sideways"?.48:direction;
   const rotation=c===btc?0:((hot?1:0)-share)*(state==="alt"?.0022*(.68+.32*cycle.flow):.00056);
   // Persistent local demand is independent of the initial price and player positions.
   const persistence=Math.pow(.928,seconds/15/Math.sqrt(pace));
   c.localFlow=persistence*(c.localFlow||0)+(Math.random()-.5)*Math.sqrt(1-persistence*persistence)*(.0014+.004*thin**2+.038*debut);
   const response=unwind?.74+.52/(1+(liquidityKRW[c.symbol]||230)/950):sensitivity;
   // A speculative run can exhaust at any point. No terminal price or scheduled reversal.
   let impulse=0;
   const run=c.speculative;
   if(run){
    run.age++;run.peak=Math.max(run.peak,c.price);
    if(!run.decay&&(Math.random()<.006+run.age*.00017||run.age>=115||c.price>5e11)){
     run.decay=true;run.left=28+Math.floor(Math.random()*65);
     event(c.symbol+" · 모의 투기 수요 위축, 차익 매물과 반발 매수 경합",-.06)
    }
    impulse=(run.decay?-.066:.072)+(Math.random()-.5)*.265;
    if(--run.left<=0||c.price<run.peak*.002)delete c.speculative
   }
   const drift=(impulse+response*(.00094*bias*cycle.flow+cycle.noise)+rotation+c.localFlow)*tempo;
   shock(c,drift*(.45+Math.random()*1.1)+(unwind?(Math.random()-.5)*.007*response*Math.sqrt(tempo):0));
   if(c===btc||Math.abs(delta)<.0005||Math.random()>(.10+.68*stress))continue;
   const beta=(protectedAsset(c.symbol)?.45:sector(c.symbol)==="밈"?1.08:.76)*(delta<0?1.23:.85);
   (room.echo??=[]).push({symbol:c.symbol,tick:tick+1+Math.floor(Math.random()*3),move:.28*Math.tanh(delta/.28)*beta*(.24+Math.random()*.69)*(Math.abs(delta)<.006?.2:1)});
  }
 }
 const roll=Math.random();
 if(roll<.000032&&!(room.credit31&&tick<room.credit31.end)){
  const drop=.15+.43*Math.random()**3;
  for(const c of room.coins)shock(c,-drop*(.62+Math.random()*.65));
  event("전체 시장 · 가상 결제망 동결로 위험자산 투매",-drop);
 }else if(roll<.000049&&!room.coins.some(c=>c.speculative)){
  const picks=room.coins.filter(c=>!protectedAsset(c.symbol)&&(liquidityKRW[c.symbol]||230)<500);
  const pick=picks[Math.floor(Math.random()*picks.length)];
  if(pick){
   pick.speculative={age:0,left:150,peak:pick.price,decay:false};
   event(pick.symbol+" · 모의 투기 거래 급증, 호가 공백과 급변 위험",.05)
  }
 }else if(!room.surge&&roll<.00014){
  const picks=room.coins.filter(c=>!protectedAsset(c.symbol));
  const pick=picks[Math.floor(Math.random()*picks.length)];
  if(pick)room.surge={symbol:pick.symbol,remaining:16+Math.floor(Math.random()*16)};
 }
 if(room.surge){
  const c=room.coins.find(x=>x.symbol===room.surge!.symbol);
  if(c){
   const x=Math.random()<.24?-.04-Math.random()*.12:.06+Math.random()*.27;
   shock(c,x);
   if(room.surge.remaining%4===0)event(c.symbol+(x>0?" · 가상 서비스 채택 확대, 순환매 집중":" · 단기 과열 후 차익 매물"),x);
  }
  if(!c||--room.surge.remaining<=0||Math.random()<.035)delete room.surge;
 }
 return state;
}
const protectedAsset=(sym:string)=>["BTC","ETH","SOL","DOGE"].includes(sym);
const delistReason="가상 심사 사유: 프로젝트 운영 중단으로 지갑 보안 업데이트 및 입출금 지원 불가";
function protectPlans(room:Room,now:number){
 if(room.review&&protectedAsset(room.review))delete room.review;
 let changed=false;
 for(const p of room.plans||[])if(!p.done&&p.kind==="delist"){
  if(protectedAsset(p.symbol)){
   room.plans=room.plans!.filter(x=>x!==p);
   room.events.unshift({id:rand(8),text:p.symbol+" · 상폐 예약 취소 · 보호 종목으로 거래 유지",t:now,impact:0,sentiment:"positive"});
   room.events.length=Math.min(room.events.length,20);changed=true;
  }else if(!p.reason){p.reason=delistReason;changed=true}
 }
 return changed;
}
export function exchangeEvents(room:Room,now:number){
 protectPlans(room,now);
 const tick=room.tick=(room.tick??0)+1;
 // Time advances only on active market alarms. Preserve already announced deadlines.
 const long=room.publicMarket||!room.endsAt&&!!room.settings;
 const paceTicks=long?120:Math.max(8,Math.floor((room.settings?.duration||480)*1000/interval(room)/5));
 if(room.nextCycle==null||tick>=room.nextCycle){
  const gap=long?120+Math.floor(Math.random()*361):Math.max(33,Math.floor(paceTicks*(.72+Math.random()*.7)))+Math.floor(Math.random()*7);
  room.cycleStart=tick+(room.nextCycle==null?(long?gap:room.endsAt&&room.settings?.mode!=="speed"?Math.floor(Math.random()*Math.max(1,paceTicks*.45)):0):0);
  room.nextCycle=room.cycleStart+(long?120+Math.floor(Math.random()*361):gap);
  room.phase=long?Math.floor(Math.random()*80):room.endsAt&&room.settings?.mode!=="speed"?Math.floor(Math.random()*Math.min(9,gap-31)):0;
 }
 const step=tick-room.cycleStart!+1, cycle=room.cycleStart!;

 if(step===1||(!room.listing&&step>0)){
  const legacy="NOVA"+(cycle+1);
  const free=catalog.filter(x=>!room.coins.some(c=>c.symbol===x));
  const unused=free.filter(x=>!room.used?.includes(x));
  const pool=unused.length?unused:free.filter(x=>!room.retired?.includes(x));
  room.listing=room.coins.some(c=>c.symbol===legacy)?legacy:pool[Math.floor(Math.random()*pool.length)];
  if(step===1)delete room.review;
 }
 let symbol=room.listing||"";
 const news=(text:string,impact=0)=>{
  room.events.unshift({id:rand(6),text,t:now,impact,sentiment:impact<0?"negative":"positive"});
  room.events.length=Math.min(room.events.length,20);
 };
 const shock=(c:Coin,move:number)=>{
  const old=c.price;
  c.price=Math.min(1e12,Math.max(0.000001,old*(1+move)));
  c.change=(1+c.change)*c.price/old-1;
  c.high=Math.max(c.high??old,c.price);c.low=Math.min(c.low??old,c.price);
 };
 const pace=interval(room),plans=room.plans??=[];
 room.lastStep=now;

 const schedule=(kind:Plan["kind"],sym:string,delay:number)=>{
  if(!sym||plans.some(x=>!x.done&&x.kind===kind)||kind==="delist"&&protectedAsset(sym))return;
  const at=now+delay*pace;
  if(room.endsAt&&at>=room.endsAt)return;
  const plan={reason:kind==="delist"?delistReason:undefined,id:rand(8),symbol:sym,kind,announced:now,due:tick+delay,at};
  plans.push(plan);
  news("[모의] "+sym+" · "+(kind==="list"?"신규 상장 예정":"상폐 예정 · 매도 가능, 종료 시 미체결 취소 및 정산 · "+delistReason)+" · "+new Date(at+32400000).toISOString().slice(0,19).replace("T"," ")+" KST (유휴 시 연기)");
 };
 for(const plan of plans)if(!plan.done)plan.at=Math.max(plan.at,now+Math.max(0,plan.due-tick)*pace);
 if(step===2&&room.coins.length<36&&(room.coins.length<24||Math.random()<(room.regime==="bear"?.42:.78))&&!room.coins.some(c=>c.symbol===symbol))schedule("list",symbol,long?6+Math.floor(Math.random()*11):3);
 const due=(kind:Plan["kind"])=>plans.find(x=>x.kind===kind&&!x.done&&tick>=x.due&&now>=x.at);
 const launch=due("list");
 if(launch&&!room.coins.some(c=>c.symbol===launch.symbol)&&room.coins.length<36){
  symbol=launch.symbol;launch.done=now;
  room.used=[...new Set([...(room.used||[]),symbol])].slice(-catalog.length);
  const price=Math.round(10**(1+Math.random()*3));
  room.coins.push({debutTick:tick,symbol,name:(assetNames[symbol]||symbol)+" · "+(Object.keys(sectors).find(k=>sectors[k].includes(symbol))||"가상"),price,open:price,high:price,low:price,volume:0,change:0});
  news("공시 · "+symbol+" 거래 개시 · 기준가 "+price+"원");
 }
 for(const e of room.echo||[])if(e.tick===tick){const peer=room.coins.find(c=>c.symbol===e.symbol);if(peer)shock(peer,e.move)}
 room.echo=(room.echo||[]).filter(e=>e.tick>tick);
 if(step===23+(room.phase||0)&&!room.review&&(Math.random()<.4||room.coins.length>=35)){
  const eligible=room.coins.filter(c=>!protectedAsset(c.symbol));
  room.review=eligible[Math.floor(Math.random()*eligible.length)]?.symbol;
 }
 if(step>=23)symbol=room.review||"";
 if(protectedAsset(symbol)&&step>=23)symbol="";
 if(step===26+(room.phase||0)&&room.coins.some(c=>c.symbol===symbol))schedule("delist",symbol,long?8+Math.floor(Math.random()*17):6);
 const removal=due("delist");
 if(removal&&!protectedAsset(removal.symbol))symbol=removal.symbol;
 room.plans=[...plans.filter(x=>x.done&&x.done>now-3600000).slice(-22),...plans.filter(x=>!x.done)];
 const asset=room.coins.find(c=>c.symbol===symbol);
 if(asset){
  const moves:Record<number,[string,number]>={
   8:["루머 · 공급 계약 기대감 선반영",0.08],
   11:["공시 · 공급 계약 확정, 단기 차익 실현",-0.045],
   15:["가상 뉴스 · 신규 서비스 흥행으로 급등",0.18+Math.random()*0.14],
   20:["가상 뉴스 · 보안 사고로 급락",-0.2-Math.random()*0.15],
   23:["투자 경고 · 거래 지원 종료 심사",-0.04]
  };
  if(moves[step]&&(!long||step===23||Math.random()<.36)){
   let [title,impact]=moves[step];
   // Keep the announcement calendar public, but avoid a guaranteed direction.
   if(step===8&&Math.random()<.45){title="루머 · 납품 지연 우려 선반영";impact=-.08}
   if(step===11){
    const bearish=room.events.some(e=>e.text.includes(symbol+" · 루머")&&e.sentiment==="negative");
    if(bearish){title="공시 · 납품 일정 유지, 우려 완화";impact=.045}
    if(Math.random()<.25){title="공시 · 추가 검증 요청, 계약 보류";impact=-.06}
   }
   if((step===15||step===20)&&Math.random()<.5){
    impact=-impact;title=impact>0?"가상 뉴스 · 해외 수요 급증":"가상 뉴스 · 운영 장애로 매물 급증";
   }
   if((step===23||step===26)&&Math.random()<.3){impact=.025;title+=" · 저가 매수 유입"}
   if(step===15||step===20){
    const stories=simulatedStories[impact>0?0:1];
    title="가상 뉴스 · "+stories[Math.floor(Math.random()*stories.length)];
   }
   shock(asset,impact);news("[모의] "+symbol+" · "+title,impact);
   const linked=ecosystems.find(set=>set.includes(symbol))||Object.values(sectors).find(set=>set.includes(symbol))||[];
   room.echo.push(...room.coins.filter(c=>c!==asset&&linked.includes(c.symbol)).slice(0,3).map((c,i)=>({symbol:c.symbol,tick:tick+1+i,move:impact*(.08+Math.random()*.2)})));
  }
  if(removal&&removal.symbol===symbol&&!protectedAsset(symbol)){
   removal.done=now;
   room.retired=[...new Set([...(room.retired||[]),symbol])];
   const frozen:Series={};
   for(const [key,series] of Object.entries(room.bars||{}))if(key.startsWith(symbol+"/"))frozen[key]=series;
   if(Object.keys(frozen).length)(room.finalBars??={})[symbol]=frozen;
   settlePositions(room,"상장 폐지",symbol);
   room.contracts=room.contracts?.filter(o=>o.symbol!==symbol);
   room.orders=room.orders.filter(o=>o.symbol!==symbol);
   room.quotes=room.quotes?.filter(o=>o.symbol!==symbol);
   for(const bot of Object.values(room.bots||{})){
    bot.cash+=(bot.holdings[symbol]||0)*asset.price*(1-rate(room));
    delete bot.holdings[symbol];
   }
   for(const p of Object.values(room.players)){
    const qty=p.holdings[symbol]||0;
    if(qty>0){
     p.cash+=qty*asset.price;
     p.realizedPnl=(p.realizedPnl||0)+qty*(asset.price-(p.avgCost?.[symbol]??asset.price));
     recordFill(room,{id:rand(8),order:removal.id,basis:p.avgCost?.[symbol],entryFee:p.buyFees?.[symbol],userId:p.userId,username:p.username,symbol,side:"sell",quantity:qty,price:asset.price,total:qty*asset.price,at:now});if(p.buyFees)delete p.buyFees[symbol];
     delete p.holdings[symbol];if(p.avgCost)delete p.avgCost[symbol];
    }
   }
   room.coins=room.coins.filter(c=>c.symbol!==symbol);
   news("공시 · "+symbol+" 거래 종료 및 현금 정산 완료 · "+removal.reason);
  }
 }
 if(room.theme&&Math.random()<.06){
  const assets=room.coins.filter(c=>sector(c.symbol)===room.theme);
  if(assets.length){
   const impulse=(Math.random()<.5?1:-1)*(.006+Math.random()*.019);
   for(const c of assets)shock(c,impulse);
   news("테마 순환 · "+room.theme+(impulse>0?" 매수세 ":" 매도세 ")+assets.map(c=>c.symbol).join(" / "),impulse);
  }
 }
}
const modes=["normal","risk","chaos","spot","speed"];
const interval=(room:Room)=>room.settings?.mode==="speed"?5000:15000;
type Flight={shared?:boolean;requestId?:string;received?:number;id:string;stake:number;at:number;paid?:number;paidCents?:string;factor?:number;done?:number;refund?:boolean};
type Launch={paced?:boolean;previous?:string;id:string;start:number;end:number;recent:number[]};
// v2.4.3. For new flights only: t = y + 4000 y/(y+4000), y = 8500 ln(x).
// Initial speed is halved, smoothly converging to the old high-altitude pace.
export function flightClock(ms:number,paced=true){
 const t=Math.max(0,ms);
 return paced?(t-8000+Math.sqrt(t*t+64000000))/2:t;
}
export function multiple(ms:number,paced=true){
 return Math.min(1000000,Math.floor(100*Math.exp(flightClock(ms,paced)/8500)));
}
// Inverse survival function. Knots are independent of viewers, accounts and stakes.
const lift=Math.log(1/.87)/Math.log(1.5), climb=Math.log(.87/.71)/Math.log(2/1.5),
 cruise=Math.log(.71/.195)/Math.log(5/2), high=Math.log(.195/.085)/Math.log(2);
export function flightDuration(u:number){
 const logX=u>=.87?-Math.log(u)/lift:u>=.71?Math.log(1.5)+Math.log(.87/u)/climb:
  u>=.195?Math.log(2)+Math.log(.71/u)/cruise:u>=.085?Math.log(5)+Math.log(.195/u)/high:
  Math.log(10)+Math.log(.085/u)/1.2;
 const y=8500*Math.min(Math.log(10000),logX);
 return Math.ceil(y+4000*y/(y+4000));
}
// Do not put BigInt into room JSON. Add integer and fractional parts separately,
// retaining the error of binary wallet additions for subsequent flight transfers.
export function flightTransfer(p:Player,cents:bigint){
 const whole=Number(cents/100n),fraction=Number(cents-BigInt(whole)*100n)/100;
 const sum=p.cash+whole,part=sum-p.cash;
 const remainder=(p.cash-(sum-part))+(whole-part)+fraction+(p.flightCarry||0);
 const cash=sum+remainder;
 if(!Number.isFinite(cash)||cash<0)return false;
 p.flightCarry=remainder-(cash-sum);p.cash=cash;return true;
}
function pendingFlight(p:Player){return p.flights?.[0]?.paid===undefined?p.flights?.[0]:undefined}
// The deadline stays private. No participants or market inputs enter the draw.
function advanceLaunch(room:Room,now:number,active:boolean){
 if(!room.publicMarket||room.status!=="running")return false;
 const last=room.launch;
 if(!active&&!last)return false;
 if(last&&!active&&now<last.start){
  for(const p of Object.values(room.players)){
   const f=pendingFlight(p);
   if(f?.id===last.id){flightTransfer(p,BigInt(f.stake)*100n);Object.assign(f,{paid:f.stake,refund:true,done:now})}
  }
  delete room.launch;return true;
 }
 if(last&&now<last.end)return false;
 let recent=room.flightRecent||[];
 if(last){
  const factor=multiple(last.end-last.start,!!last.paced);
  recent=[factor,...last.recent].slice(0,10);
  for(const p of Object.values(room.players)){
   const f=pendingFlight(p);
   if(f?.id===last.id)Object.assign(f,{paid:0,factor,done:last.end});
  }
 }
 room.flightRecent=recent;
 if(!active){delete room.launch;return true}
 const start=now+(last?12000:8000),u=(crypto.getRandomValues(new Uint32Array(1))[0]+1)/4294967296;
 room.launchSeq=(room.launchSeq||0)+1;
 room.launch={paced:true,previous:last?.id,id:crypto.randomUUID(),start,end:start+flightDuration(u),recent};
 return true;
}
function launchView(room:Room){
 const l=room.launch;
 if(!l)return;
 // Serialize an observed sample, never a forecast. A request can cross the
 // deadline while awaiting storage even after advanceLaunch checked it.
 const at=Date.now(),finished=at>=l.end;
 return {id:l.id,previous:l.previous,seq:room.launchSeq||0,start:l.start,recent:l.recent,at,
  progress:flightClock(Math.min(at,l.end)-l.start,!!l.paced),confirmed:multiple(Math.min(at,l.end)-l.start,!!l.paced),finished};
}
function bankrupt(room:Room,p:Player){
 if(p.out)return;
 personalExit(room,p);
 room.orders=room.orders.filter(o=>o.userId!==p.userId);
 room.contracts=room.contracts?.filter(o=>o.owner!==p.userId);
 delete p.port;delete p.crossDue;delete p.ecoMark;delete p.buyFees;p.positions=[];p.holdings={};p.avgCost={};p.cash=0;delete p.flightCarry;
 p.realizedPnl=-room.settings.startingCash;
 p.out=true;
}
// Invoked inside the serialized room request, before its single persist.
function restartPlayer(room:Room,p:Player,legacy=false){
 if(pendingSpin(room,p))return fail("정산 후 신청하세요.",409);
 if(pendingFlight(p))return fail("고양이 크래시 정산 후 신청하세요.",409);
 if(!room.publicMarket&&(p.retries||0)>=1)return fail("코드방 재도전은 한 번만 가능합니다.",409);
 if(legacy){
  if(!p.out)return fail("파산 후에만 재참가할 수 있습니다.",409);
 }else{
  const total=equity(p,room.coins);
  if(p.out||!Number.isFinite(total)||total>=room.settings.startingCash*.1)return fail("순자산이 시작 자금의 10% 미만일 때만 신청할 수 있습니다.",409);
  bankrupt(room,p);
 }
 p.out=false;p.retries=(p.retries||0)+1;
 p.cash=room.settings.startingCash;p.realizedPnl=0;p.lastBuys={};
}
export function periodBaseline(room:Room,now:number){
 if(!room.publicMarket)return;
 const day=Math.floor((now+32400000)/86400000);
 const week=Math.floor((day+3)/7);
 for(const p of Object.values(room.players)){
  if(p.periods?.day===day)continue;
  const net=equity(p,room.coins)-(p.adjustment||0)-(p.retries||0)*room.settings.startingCash;
  p.periods={day,week,daily:net,weekly:p.periods?.week===week?p.periods.weekly:net};
 }
}
const members=(room:Room)=>Object.values(room.players).filter(p=>p.userId!==room.operator);
export function table(room:Room){
 const start=room.settings.startingCash;
 const entrants=members(room);
 if(room.settings.aiRace)entrants.push(...Object.values(room.bots||{}));
 return entrants.map(p=>{
  const ai=!!room.bots?.[p.userId];
  const scale=start/(p.seed||start);
  const total=equity(p,room.coins)*scale;
  const net=total-(p.adjustment||0)-(p.retries||0)*start;
  const trend=(room.playerHistory||[]).slice(-15).map(point=>point.values[p.userId]).filter(Number.isFinite).map(value=>value*scale);
  trend.push(total);
  const recovery=p.floor&&p.floor<start&&total>=start?Math.max(0,total-p.floor)/start*100:0;
  const style=p.liquidations?"위험 감수형":(p.futuresCount||0)>0?"레버리지 활용형":p.trades>=12?"적극 매매형":p.trades?"선택 집중형":"관망형";
  return {username:p.username,ai,total,net,daily:net-(p.periods?.daily??start),weekly:net-(p.periods?.weekly??start),retries:p.retries||0,trend,style,recovery,quick:p.quick||0,liquidations:p.liquidations||0,trades:p.trades,realizedPnl:(p.realizedPnl||0)*scale,profitRate:(net/start-1)*100};
 }).sort((x,y)=>y.net-x.net);
}
export function awards(rows:ReturnType<typeof table>){
 const people=rows.filter(x=>!x.ai);if(!people.length)return [];
 const titles=[["수익률왕","profitRate"],["단타왕","quick"],["역전왕","recovery"],["청산왕","liquidations"]] as const;
 return titles.flatMap(([title,key])=>{
  const high=Math.max(...people.map(x=>x[key]));
  if((key!=="profitRate"&&high<=0)||(key==="recovery"&&high<0.1))return [];
  return [{title,winners:people.filter(x=>x[key]===high).map(x=>x.username),value:high,unit:key==="profitRate"||key==="recovery"?"%":"회"}];
 });
}
// Mean decision delay (seconds), typical notional, news sensitivity and holding horizon.
const desks=[
 ["단타",1.6,95000,.4,6,"번개 토끼|초침 사냥꾼|파도 칼잡이|틱톡 여우|스냅 매|분봉 참새"],
 ["조성",2.8,210000,.1,12,"양방향 수달|호가 장인|유동성 정원사|틈새 너구리|균형 저울|스프레드 박사"],
 ["개미",9,42000,1.7,24,"불타는 민수|겁쟁이 콩알|소문난 유진|막차 탑승객|눈치 백단|소심한 감자"],
 ["장기",63,450000,.25,240,"존버 거북|느긋한 소나무|적립식 다람쥐|봄을 기다린 곰|돌부처 현우|은퇴 준비생"],
 ["고래",78,13500000,.8,95,"심해 흰수염|북극 범고래|큰손 제독|푸른 향유고래|태평양 잠수부|새벽의 대왕"],
 ["세력",19,2800000,1.1,55,"안개 작전단|물량 수집가|야간 매집단|분할의 달인|돌파 선봉대|검은 파도"],
 ["기관",31,1900000,2,80,"한강 자산운용|샛별 리서치|테마 연구소|바른 연기금|알파 전략실|미래 포트폴리오"]
] as const;
const baseRoster=desks.flatMap(([style,delay,size,react,horizon,names],group)=>names.split("|").map((name,j)=>({
 style,name,group,delay:delay*(.7+j*.12),size:size*(.65+j*.14),react:react*(.8+j*.09),horizon:horizon*(.7+j*.13)
})));
const secondDesk="호가 질주|장초 매복|틱 수집가|단기 돌파|낙폭 사냥꾼|반등 탐정|쌍방 호가|균형 추|유동성 항구|입찰 장인|차익 연구소|시세 나침반|저금통|공포 탈출|열혈 수진|불꽃 추격|신중한 보리|초록 새싹|느린 적립|산길 연금|장기 농부|묵묵한 나무|인내의 돌|겨울잠 곰|남해 혹등고래|심해 잠수함|대양 지배자|검은 돌고래|빙하 범고래|극지 대왕|도시 매집단|자정 돌격대|역풍 기획단|심야 분할단|은하 상단|매물 탐사대|백두 펀드|대륙 자산|가치 운용단|금강 전략|북극성 투자|인덱스 연구원".split("|");
export const roster=[...baseRoster,...baseRoster.map((p,i)=>({...p,name:secondDesk[i],delay:p.delay*1.23,size:p.size*1.32}))].map(p=>({...p,size:p.size*[28,88,7,52,245,145,720][p.group],delay:p.delay*.76}));
const clamp=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n));
export function simulateTraders(room:Room,now:number,regime:string){
 room.regime=regime;
 room.bots??={};
 room.quotes=[];
 for(const coin of room.coins){
  coin.recentWon=(coin.recentWon||0)*.90+Math.max(0,(coin.volume||0)-(coin.trackedWon??coin.volume??0));
  coin.trackedWon=coin.volume||0;
  refreshLiquidity(room,coin,now);}
 const catalyst=room.events.find(e=>Math.abs(e.impact||0)>=.035&&now-e.t<18000&&!e.id?.startsWith("sim-")&&e.text&&!e.text.includes("강제 청산"));
 const subject=catalyst&&room.coins.find(c=>catalyst.text.split(/[^A-Z0-9]+/).includes(c.symbol));
 if(subject&&catalyst&&room.signalId!==catalyst.id&&(!room.reaction||room.reaction.at<catalyst.t)){
  room.signalId=catalyst.id;
  room.reaction={id:catalyst.id,symbol:subject.symbol,at:catalyst.t,direction:Math.sign(catalyst.impact!),remaining:Math.abs(catalyst.impact!)>.10?12:7};
 }
 const recent=room.history?.at(-7);
 const old=recent&&now-recent.t<=8000?recent.prices:undefined;
 let focusTrend:Coin|undefined,move=0;
 if(old)for(const c of room.coins){
  const drift=old[c.symbol]>0?c.price/old[c.symbol]-1:0;
  if(Math.abs(drift)>Math.max(.003,Math.abs(move))){move=drift;focusTrend=c}
 }
 const wave=room.reaction;
 if(wave&&(now-wave.at>12000||wave.remaining<=0))delete room.reaction;
 const target=room.coins.find(c=>c.symbol===room.reaction?.symbol);
 const news=room.events.find(e=>!e.id?.startsWith("sim-")&&e.impact&&now-e.t<18000);
 const hot=new Set(news?.text.split(/[^A-Z0-9]+/));
 if(news)for(const c of room.coins)if(news.text.startsWith("[모의 공시] "+sector(c.symbol)+" ·")||news.text.startsWith("[모의 공시] 전체 ·"))hot.add(c.symbol);
 const mood=(regime==="bull"?1:regime==="bear"?-1:0)*clamp(room.season?.flow??1,-1,1);
 const thematic=room.theme?room.coins.filter(c=>sector(c.symbol)===room.theme):[];
 const fee=rate(room),difficulty=room.settings?.difficulty||1;
 const fresh=room.coins.filter(c=>hot.has(c.symbol));
 const pool=room.coins;
 const signals=pool.filter(c=>Math.abs(c.imbalance||0)>.006&&c.impulseAt&&now-c.impulseAt>=500);
 const passive=new Map<string,LimitOrder[]>();
 for(const o of room.orders)if(o.remaining>0&&!o.stop&&!o.take&&o.price>0){
  const list=passive.get(o.symbol)||[];list.push(o);passive.set(o.symbol,list);
 }
 // Share a finite directional budget across autonomous prints until the next quote refresh.
 const used=new Map<string,number>();
 // Only live symbols can trade. Before listing, related assets can attract interest.
 const plans=(room.plans||[]).filter(p=>p.done?now-p.done<90000:p.at-now<120000||now-p.announced<60000);
 const event=plans.length?plans[Math.floor(now/4000)%plans.length]:undefined;
 const eventCoin=event&&pool.find(c=>c.symbol===event.symbol);
 const peers=event?pool.filter(c=>c!==eventCoin&&sector(c.symbol)===sector(event.symbol)):[];
 const quietPool=pool.filter(c=>Math.abs(c.change)<.5);

 const quiet=(quietPool.length?quietPool:pool).reduce((a,b)=>(a.recentWon||0)/(liquidityKRW[a.symbol]||230)<=(b.recentWon||0)/(liquidityKRW[b.symbol]||230)?a:b,quietPool[0]||pool[0]);
 for(const [i,profile] of roster.entries()){
  const {group:g,delay,size,react,horizon}=profile;
  const userId="bot:"+i,username="AI "+profile.name;
  const seed=size*(g===4?160:220);
  const opening=!room.bots[userId];
  const bot:Player=room.bots[userId]??={userId,username,joinedAt:now,seed,cash:seed,holdings:{},trades:0};
  bot.username=username;
  if(bot.seed&&bot.seed<seed){
   const increase=seed-bot.seed;
   const inventory=pool.filter(c=>bot.holdings[c.symbol]>0&&c.price>0);
   const stock=inventory.length?increase*.35:0;
   bot.cash+=increase-stock;
   for(const c of inventory)bot.holdings[c.symbol]+=stock/inventory.length/c.price;
   bot.seed=seed;
  }
  const focus=pool[(i*7+Math.floor(i/4))%pool.length];
  const root=pool[i%Math.min(pool.length,3)];
  // Only new desks allocate starting capital. Existing inventories and
  // subsequent listings must be traded, never refilled from thin air.
  if(opening){
   for(const coin of pool){
    const value=seed*(.38/pool.length+(coin===focus?.09:0)+(coin===root?.09:0));
    bot.holdings[coin.symbol]=value/coin.price;bot.cash-=value;
   }
  }
  // Funded two-sided quotes, refreshed even if the trader elects not to hit the tape.
  const quote=(coin:Coin)=>{
   if(![1,4,5,6].includes(g))return;
   for(const side of ["buy","sell"] as const){
    const price=(coin.mid??coin.price)*(1+(side==="buy"?-1:1)*(.00035+(i%6)*.00032+Math.min(.003,Math.abs(coin.change)*.1)));
    const quantity=Math.min(size/price,side==="buy"?bot.cash/price/(1+fee):bot.holdings[coin.symbol]||0);
    if(quantity>=1e-8)room.quotes!.push({id:"q"+i+side,userId,symbol:coin.symbol,side,price,quantity,remaining:quantity,createdAt:now});
   }
  };
  const maker=g===1;
  const book=maker?root:focus;
  if(bot.nextAt===undefined)bot.nextAt=now+(i===0||i===6?0:Math.random()*delay*1000);
  const reacts=wave&&target&&wave.remaining>0&&bot.lastWave!==wave.id&&
   now-wave.at>=((i*7)%6)*650+Math.min(2800,delay*45)&&now-(bot.lastAt||0)>700&&
   (wave.direction>0?bot.cash>1:(bot.holdings[target.symbol]||0)*target.price>1);
  const flow=signals.length?signals[(i+Math.floor(now/3000))%signals.length]:undefined;
  const attention=flow?Math.min(.68,Math.sqrt(Math.abs(flow.imbalance!))*[.85,.65,1.1,.25,.3,.6,.45][g]):0;
  const alert=flow&&!reacts&&now-flow.impulseAt!>500+(i*347)%4300&&now-(bot.lastAt||0)>delay*350&&Math.random()<attention*.32;
  const breaking=news&&bot.newsId!==news.id&&fresh.length;
  if(breaking)bot.newsId=news!.id;
  if(!alert&&!reacts&&bot.nextAt>now&&!(breaking&&Math.random()<react*.26&&now-(bot.lastAt||0)>delay*200)){quote(book);continue}
  const inCycle=bot.target&&now<(bot.holdUntil||0)?pool.find(c=>c.symbol===bot.target):undefined;
  const follows=focusTrend&&!reacts&&!breaking&&[0,2,3,5].includes(g)&&Math.random()<Math.min(.46,Math.abs(move)*6);
  const rotate=event&&[0,1,2,4,5,6].includes(g)&&Math.random()<(g===4 ? .14 : .26);
  const rotation=rotate?(eventCoin&&(!peers.length||Math.random()<.74)?eventCoin:peers[Math.floor(Math.random()*peers.length)]):undefined;
  const asset=reacts?target:alert?flow!:rotation?rotation:follows?focusTrend!:breaking&&Math.random()<Math.min(.92,react*.52)?fresh[Math.floor(Math.random()*fresh.length)]:
   quiet&&[1,5,6].includes(g)&&Math.random()<.17?quiet:thematic.length&&[5,6].includes(g)&&Math.random()<.28?thematic[Math.floor(Math.random()*thematic.length)]:inCycle||(Math.random()<.38?pool[Math.floor(Math.random()*pool.length)]:Math.random()<.46?root:focus);
  if(!inCycle||bot.target!==asset.symbol){bot.target=asset.symbol;bot.holdUntil=now+horizon*(650+Math.random()*700)}
  const price=asset.price,symbol=asset.symbol,held=bot.holdings[symbol]||0;
  const anchor=asset.trendBase||asset.open||price,dist=Math.log(price/anchor);
  const trend=clamp((old?.[symbol]?price/old[symbol]-1:price/(asset.auctionMid||price)-1)*95,-1,1);
  const signal=(hot.has(symbol)?clamp((news?.impact||0)*9,-1,1)*react:0)+(symbol!=="BTC"&&thematic.length?((sector(symbol)===room.theme?1:0)-thematic.length/pool.length)*(regime==="alt"?.39:.17):0);
  // Rebalance against marked wealth instead of the original fixed KRW seed.
  // Otherwise a market-wide drawdown looks like an inventory shortage at every desk.
  let wealth=bot.cash;
  for(const c of pool)wealth+=(bot.holdings[c.symbol]||0)*c.price;
  const inventory=held*price/Math.max(1,wealth);
  // Match inventory needs to this desk's actual funded exposure. A change
  // of focus does not create an immediate nine-percent allocation deficit.
  const weight=.56/pool.length;
  const exposure=Math.tanh((weight-inventory)/(weight+.015));
  const reserve=Math.tanh((bot.cash/Math.max(1,wealth)-.44)*5);
  const loss=Math.max(0,-dist-.018);
  const riskOff=Math.min(.42,loss*2.2)*(g===3?.08:g===1?.22:1);
  const jitter=Math.random()*2-1;
  const crowd=flow===asset?Math.tanh((asset.imbalance||0)*7):0;
  const psychology=[i%2?.48:-.26,-.48,1.16,-.74,inventory>.1?-.85:.22,.48,-.38][g]*crowd;
  // Desks can take profits during a rally or accumulate in a sell-off.
  const unwind=Math.tanh(dist*9)*(g===4||g===6?.34:g===5?.16:0);
  const reduceRisk=room.season?.phase==="위험 회피"&&held>0&&(g===4||g===5||g===6);
  const score=psychology+.52*reserve-riskOff-unwind-(reduceRisk?.19:0)+[
   (i%2?1:-1)*trend*.65+jitter,
   -.6*trend+exposure*.46+jitter,
   trend*1.6+signal+mood*.38+jitter*.65,
   exposure*.16-dist*2.5+jitter*.24,
   -.65*dist+jitter+exposure*.24+signal*.55+(room.season?mood*.13:0),
   // Switching targets must not restart accumulation on every decision.
   Math.sin(now/(horizon*320)+i*2.4)+jitter*.44+exposure*.23,
   signal+exposure*.22+mood*.25+jitter*.35-dist
  ][g];
  const reducing=rotation===eventCoin&&eventCoin&&asset===eventCoin&&event?.kind==="delist"&&held>0&&g!==3&&Math.random()<.58;
  const buy=reducing?false:rotation===asset&&g===1?(Math.random()<.5):reacts&&g!==3&&g!==1?wave.direction>0:follows?(g===3?move<0:move>0):score>0;
  if(reacts){bot.lastWave=wave.id;wave.remaining--}
  const burst=g===5&&Math.random()<.56||g===2&&Math.abs(signal)>.3;
  bot.nextAt=now+1000*Math.max(.7,delay*(burst ? .13 : .3-Math.log(Math.max(.001,Math.random()))*.75)/Math.sqrt(difficulty));
  bot.lastAt=now;
  const big=(g===4&&Math.random()<.38)||(g===6&&Math.random()<.18);
  // A discretionary reduction can sell another funded holding. Never
  // redirect news, trend or event-specific orders to unrelated assets.
  let trade=asset;
  if(!buy&&held*price<size*.3&&!reacts&&!alert&&!rotation&&!follows&&!hot.has(symbol)&&g!==2){
   let available=held*price;
   for(const other of pool){
    const value=(bot.holdings[other.symbol]||0)*other.price;
    if(value>available&&value>wealth*weight){available=value;trade=other}
   }
  }
  const base=liquidityKRW[trade.symbol]||230;
  const scale=Math.pow(base/1600,.36);
  const block=big&&Math.random()<(g===4 ? .045 : .025);
  const requested=size*(rotation===asset&&g!==2?1.35:1)*(.22+Math.random()*.95)*(block?(g===4?19:32):big?3.6:1)*difficulty*scale;
  const depth=depthModel(room,trade).depth,key=trade.symbol+(buy?"+":"-"),spent=used.get(key)||0;
  const budget=Math.min(requested,buy?bot.cash/(1+fee):(bot.holdings[trade.symbol]||0)*trade.price,Math.max(0,depth*.35-spent));
  if(budget>=1){
   const before=trade.price;
   const total=takeLiquidity(room,trade,bot,profile.style,buy,budget,now,passive.get(trade.symbol));
   if(!total){quote(book);continue}
   used.set(key,spent+total);
   const change=trade.price/before-1;
   if([4,5,6].includes(g)&&total>=Math.max(1e9,base*1.4e6)&&
      (Math.abs(change)>=.005||total>=base*4e6)&&
      !room.flows?.some(e=>now-e.t<12000&&e.text.startsWith(trade.symbol+" · "))){
    room.flows??=[];room.flows.unshift({id:rand(6),text:trade.symbol+" · "+username+" 대량 "+(buy?"매수":"매도")+" · "+Math.round(total/10000)+"만원",t:now,impact:change,sentiment:buy?"positive":"negative"});
    room.flows.length=Math.min(40,room.flows.length);
   }
  }
  quote(book);
 }
 room.orders=room.orders.filter(o=>o.remaining>1e-10);
 // Reprice resting AI quotes after all simulated trades, preserving each maker's cash and inventory caps.
 for(const q of room.quotes){
  const coin=room.coins.find(c=>c.symbol===q.symbol);
  if(!coin)continue;
  const previous=q.price;
  const mid=coin.mid??coin.price;
  q.price=q.side==="buy"?Math.min(previous,mid*.9999):Math.max(previous,mid*1.0001);
  q.remaining=Math.min(q.remaining,q.remaining*previous/q.price);
 }
 room.fills=room.fills.slice(0,100);
}

// Hot candles stay in the room. Completed ranges share one SQLite row across symbols.
type Series=Record<string,number[][]>;
type Block={scale:number;start:number;rows:Series};
const spans=[1,60,180,300,600,1800,3600,86400];
function fold(rows:number[][],b:number[],step:number){
 const t=Math.floor(b[0]/step)*step,prev=rows.at(-1);
 if(!prev||prev[0]!==t){rows.push([t,...b.slice(1)]);return}
 prev[2]=Math.max(prev[2],b[2]);prev[3]=Math.min(prev[3],b[3]);prev[4]=b[4];prev[5]+=b[5];
 if(prev[6]>=0&&b[6]>=0)prev[6]+=b[6];else prev[6]=-1;
}
function seconds(history:Room["history"],rows:Series={},only?:string){
 let prev:Room["history"][number]|undefined;
 for(const tick of history){
  for(const symbol of only?[only]:Object.keys(tick.prices)){
   const v=tick.prices[symbol];if(!(v>0))continue;
   const amount=tick.amounts?tick.amounts[symbol]||0:Math.max(0,(tick.volumes?.[symbol]||0)-(prev?.volumes?.[symbol]??tick.volumes?.[symbol]??0));
   const r=tick.ranges?.[symbol];
   fold(rows[symbol]??=[],[tick.t,r?.[0]??v,Math.max(v,r?.[1]??v),Math.min(v,r?.[2]??v),v,amount,tick.units?tick.units[symbol]||0:-1],1000);
  }
  prev=tick;
 }
 return rows;
}
function spill(room:Room){
 if(room.history.length>240){
  const cut=Math.floor(room.history[120].t/15000)*15000;
  const index=room.history.findIndex(s=>s.t>=cut);
  const removed=room.history.splice(0,index||120);
  const head=room.history[0],prev=removed.at(-1);
  if(!head.amounts&&prev)head.amounts=Object.fromEntries(Object.entries(head.volumes||{}).map(([sym,v])=>[sym,Math.max(0,v-(prev.volumes?.[sym]??v))]));
  const rows=seconds(removed,room.carry);
  delete room.carry;
  for(const [sym,list] of Object.entries(rows)){
   const at=list.findIndex(b=>b[0]>=cut);
   if(at>=0)(room.carry??={})[sym]=list.splice(at);
  }
  enqueue(room,1,rows);
 }
 const lead=room.coins[0]?.symbol;
 for(const scale of spans.slice(1)){
  const series=room.bars?.[lead+"/"+(scale/60)];
  if(!series||series.length<=20)continue;
  const cutoff=series[10][0],rows:Series={};
  for(const c of room.coins){
   const list=room.bars![c.symbol+"/"+(scale/60)];
   if(!list)continue;
   const n=list.findIndex(b=>b[0]>=cutoff);
   if(n>0)rows[c.symbol]=list.splice(0,n);
  }
  enqueue(room,scale,rows);
 }
}
function enqueue(room:Room,scale:number,rows:Series){
 const start=Math.min(...Object.values(rows).map(r=>r[0]?.[0]??Infinity));
 if(Number.isFinite(start))(room.blocks??=[]).push({scale,start,rows});
}
const base=(scale:number)=>(spans.indexOf(scale)+1)*100000000000000;
function writeBlocks(sql:SqlStorage,room:Room){
 if(room.clearArchive){
  if(room.archived)sql.exec("DROP TABLE IF EXISTS candle_log");
  if(sql)sql.exec("DROP TABLE IF EXISTS candle_final");
  delete room.archived;delete room.clearArchive;delete room.archiveFull;
 }
 if(room.finalBars&&sql){
  sql.exec("CREATE TABLE IF NOT EXISTS candle_final (symbol TEXT PRIMARY KEY, bars TEXT NOT NULL)");
  for(const [sym,series] of Object.entries(room.finalBars))sql.exec("INSERT OR REPLACE INTO candle_final VALUES(?,?)",sym,JSON.stringify(series));
  delete room.finalBars;
 }
 if(!room.blocks?.length)return;
 if(!room.archived)sql.exec("CREATE TABLE IF NOT EXISTS candle_log (id INTEGER PRIMARY KEY, offsets TEXT NOT NULL, data BLOB NOT NULL)");
 for(const block of room.blocks){
  // Leave headroom for account, room and trade writes. Never evict older pages.
  if(sql.databaseSize>=800000000){room.archiveFull??=block.start;break}
  const offsets:Record<string,number[]>={},data:number[]=[];
  for(const [sym,rows] of Object.entries(block.rows)){
   const from=data.length;
   for(const [t,o,h,l,c,a,q] of rows){
    if(o===h&&h===l&&l===c&&!a&&q===0)data.push(t,c);
    else data.push(-t-1,o,h,l,c,a,q??-1);
   }
   offsets[sym]=[from,data.length];
  }
  sql.exec("INSERT OR REPLACE INTO candle_log VALUES(?,?,?)",base(block.scale)+block.start,JSON.stringify(offsets),new Float64Array(data).buffer);
  room.archived=true;
 }
 delete room.blocks;
}
function unpack(data:ArrayBuffer,offsets:string,symbol:string){
 const idx=JSON.parse(offsets)[symbol],rows:number[][]=[];
 if(!Array.isArray(idx))return rows;
 const v=new Float64Array(data);
 for(let i=idx[0];i<idx[1];){
  const t=v[i++];
  if(t<0){rows.push([-t-1,...v.subarray(i,i+6)]);i+=6}
  else{const price=v[i++];rows.push([t,price,price,price,price,0,0])}
 }
 return rows;
}
function chartPage(sql:SqlStorage,room:Room,symbol:string,period:number,before:number){
 const scale=period<60?1:period,step=period*1000;
 if(![...spans,5,15].includes(period)||(!room.coins.some(c=>c.symbol===symbol)&&!room.retired?.includes(symbol))||!Number.isSafeInteger(before)||before<=0)return fail("차트 조회 범위를 확인하세요.");
 const all:number[][]=[];
 const add=(rows:number[][])=>{
  const page:number[][]=[];
  for(const b of rows)if(b[0]<before){
   if(scale===1)fold(page,b,step);else page.push(b);
  }
  all.unshift(...page);
 };
 if(scale===1){
  const initial=room.carry?.[symbol]?.map(b=>b.slice())||[];
  add(seconds(room.history,{[symbol]:initial},symbol)[symbol]);
 }else if(room.retired?.includes(symbol)){
  const row=sql.exec<{bars:string}>("SELECT bars FROM candle_final WHERE symbol=?",symbol).toArray()[0];
  if(row)add(JSON.parse(row.bars)[symbol+"/"+(scale/60)]||[]);
 }else add(room.bars?.[symbol+"/"+(scale/60)]||[]);
 for(const block of [...(room.blocks||[])].reverse())if(block.scale===scale)add(block.rows[symbol]||[]);
 let more=false;
 if(room.archived&&all.length<=96){
  const origin=base(scale);
  const blocks=sql.exec<{id:number;offsets:string;data:ArrayBuffer}>("SELECT id,offsets,data FROM candle_log WHERE id>=? AND id<? ORDER BY id DESC LIMIT 18",origin,origin+Math.min(before,99999999999999));
  let n=0;
  for(const row of blocks){
   n++;add(unpack(row.data,row.offsets,symbol));
   if(all.length>96)break;
  }
  more=n===18&&all.length>0;
 }
 return json({bars:all.slice(-96).map(b=>b[6]<0?b.slice(0,6):b),more:more||all.length>96,round:room.startedAt,through:room.history.at(-1)?.t,full:room.archiveFull,legacy:room.legacyChart||!!room.history.length&&!room.history[0].amounts});
}

function spotRange(c:Coin,price:number){
 const r=c.printRange??=[price,price,price];
 r[1]=Math.max(r[1],price);r[2]=Math.min(r[2],price);
}
export function sample(room:Room,t:number){
 const ranges:Record<string,number[]>={};
 t=Math.max(t,(room.history.at(-1)?.t??-1)+1);
 room.bars??={};
 const prior=room.history.at(-1);
 const units:Record<string,number>={},amounts:Record<string,number>={};
 if(prior&&!prior.amounts)room.legacyChart=true;
 for(const coin of room.coins){
  const range=coin.printRange;
  if(range){ranges[coin.symbol]=range;delete coin.printRange}
  const open=range?.[0]??coin.price,high=Math.max(coin.price,range?.[1]??coin.price),low=Math.min(coin.price,range?.[2]??coin.price);
  const qty=Math.max(0,(coin.spotUnits||0)-(coin.sampledUnits??(prior?.prices[coin.symbol]!=null?coin.spotUnits||0:0)));
  coin.sampledUnits=coin.spotUnits||0;
  if(qty)units[coin.symbol]=qty;
  const delta=Math.max(0,(coin.volume||0)-(prior?.volumes?.[coin.symbol]??(prior&&!prior.prices[coin.symbol]?0:coin.volume??0)));
  if(delta)amounts[coin.symbol]=delta;
  for(const minutes of [1,3,5,10,30,60,1440]){
   const span=minutes*60000,offset=minutes===1440?32400000:0;
   const stamp=Math.floor((t+offset)/span)*span-offset;
   const key=coin.symbol+"/"+minutes;
   const series=room.bars[key]??=[];
   let b=series.at(-1);
   if(!b||b[0]!==stamp){b=[stamp,open,high,low,coin.price,0,0];series.push(b)}
   b[2]=Math.max(b[2],high);b[3]=Math.min(b[3],low);b[4]=coin.price;b[5]+=delta;if(b.length>6)b[6]+=qty;

  }
 }
 for(const key of Object.keys(room.bars))if(!room.coins.some(c=>key.startsWith(c.symbol+"/")))delete room.bars[key];

 room.history.push({t,ranges,units,amounts,prices:Object.fromEntries(room.coins.map(c=>[c.symbol,c.price])),volumes:Object.fromEntries(room.coins.map(c=>[c.symbol,c.volume||0]))});
 spill(room);
}
const tape=(f:Fill)=>({source:f.source,contract:f.contract,symbol:f.symbol,side:f.side,price:f.price,quantity:f.quantity,at:f.at,username:f.source==="유저"?"유저":f.username,style:f.style,impact:f.impact});
export default {
 async fetch(req:Request,env:Env):Promise<Response>{
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":"*","access-control-allow-headers":"content-type,authorization","access-control-allow-methods":"GET,POST,OPTIONS"}});
  const url=new URL(req.url);
  if(url.pathname.startsWith("/api/")){
   const auth=env.GAME.get(env.GAME.idFromName("AUTH"));
   if(url.pathname==="/api/health"){
    try{const response=await auth.fetch(new Request("https://do/health"));const data=await response.json();return json({ok:true,auth:data});}
    catch(error){console.error("Health check failed",error);return json({ok:false,service:"auth-unavailable"},503);}
   }
   if(url.pathname.startsWith("/api/auth/")){
    const authPath=url.pathname.replace("/api/auth","")||"/";
    if(!["/register","/login","/verify","/logout","/redeem"].includes(authPath))return fail("요청 경로를 찾을 수 없습니다.",404);
    if(req.method!=="POST")return fail("허용되지 않는 요청 방식입니다.",405);
    const payload=authPath==="/verify"||authPath==="/logout"?{token:userToken(req)}:{...((await req.json().catch(()=>({}))) as Record<string,unknown>),clientIp:req.headers.get("CF-Connecting-IP")||"unknown"};
    try{
     const response=await auth.fetch(new Request("https://do"+authPath,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)}));
     const contentType=response.headers.get("content-type")||"";
     if(!contentType.includes("application/json")){console.error("Auth DO returned non-JSON response",response.status,contentType);return json({error:"인증 서비스 응답 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",code:"AUTH_UPSTREAM_NON_JSON"},502);}
     return response;
    }catch(error){console.error("Auth DO request failed",error);return json({error:"인증 서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",code:"AUTH_UPSTREAM_FAILED"},500);}
   }
   const streaming=req.headers.get("Upgrade")?.toLowerCase()==="websocket";
   const token=streaming?req.headers.get("Sec-WebSocket-Protocol")?.split(",")[1]?.trim()||"":userToken(req);const verified=await auth.fetch(new Request("https://do/verify",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({token,internalCheck:true})}));
   if(!verified.ok)return fail("로그인이 필요합니다.",401);
   const identity=await verified.json() as Identity;
   if(url.pathname==="/api/admin/rooms/remove"){
    if(!identity.admin||req.method!=="POST")return fail("관리자 권한이 필요합니다.",403);
    const {code,confirmation,revision}=await req.json() as any;
    if(!/^[A-F0-9]{6}$/.test(code)||confirmation!==code)return fail("거래소 코드를 확인하세요.");
    return env.GAME.get(env.GAME.idFromName("ROOM:"+code)).fetch(internal("/admin-remove",{identity,code,revision}));
   }
   if(url.pathname==="/api/admin/rooms"){
    if(!identity.admin||req.method!=="GET")return fail("관리자 권한이 필요합니다.",403);
    const cursor=url.searchParams.get("cursor")||"";
    const response=await auth.fetch(internal("/room-index",{identity,cursor}));
    if(!response.ok)return response;
    const {codes,next}=await response.json() as {codes:string[];next:string};
    const items=[];
    for(const code of codes){
     const target=env.GAME.get(env.GAME.idFromName("ROOM:"+code));
     const summary=await target.fetch(internal("/summary",{identity}));
     if(summary.ok)items.push(await summary.json());
    }
    return json({items,next});
   }
   if(["/api/admin/accounts/detail","/api/admin/accounts/issue"].includes(url.pathname)){
    if(!identity.admin||req.method!=="POST")return fail("관리자 전용",403);
    const {username,created}=await req.json() as any;
    const issue=url.pathname.endsWith("/issue");
    const response=await auth.fetch(internal(issue?"/issue":"/detail",{identity,username,created}));
    if(issue||!response.ok)return response;
    const {id,createdAt,lastSeen,legacy}=await response.json() as any;
    const history=env.GAME.get(env.GAME.idFromName("ROOM-HISTORY:"+id));
    const visits=await history.fetch(internal("/room-history/list",{identity:{userId:id}}));
    if(!visits.ok)return fail("참가 기록 조회 실패",503);
    const {rooms}=await visits.json() as {rooms:RoomVisit[]};
    const codes=[...new Set(["PUBLIC",...legacy,...rooms.map(v=>v.code)])];
    const linked=[];
    for(const code of codes.slice(0,30)){
     const target=env.GAME.get(env.GAME.idFromName("ROOM:"+code));
     const result=await target.fetch(internal("/summary",{identity,member:id}));
     if(result.ok)linked.push(await result.json());
    }
    return json({username,createdAt,lastSeen,linked,truncated:codes.length>30});
   }
   if(url.pathname==="/api/admin/accounts/remove"){
    if(!identity.admin||req.method!=="POST")return fail("관리자 권한이 필요합니다.",403);
    const {username,confirmation,created}=await req.json() as any;
    if(typeof username!=="string"||username!==confirmation)return fail("아이디를 확인하세요.");
    return auth.fetch(internal("/retire",{identity,username,created}));
   }
   if(url.pathname==="/api/admin/accounts"){
    if(!identity.admin||req.method!=="GET")return fail("관리자 권한이 필요합니다.",403);
    return auth.fetch(internal("/directory",{identity,query:url.searchParams.get("q"),cursor:url.searchParams.get("cursor")}));
   }
   // Use a per-account registry, keeping the auth Durable Object free of room-list traffic.
   const registry=env.GAME.get(env.GAME.idFromName("ROOM-HISTORY:"+identity.userId));
   if((url.pathname==="/api/room-history"||url.pathname==="/api/rooms")&&req.method==="GET"){
    const current=await registry.fetch(internal("/room-history/list",{identity}));
    if(!current.ok)return current;
    const data=await current.json() as {rooms:RoomVisit[]};
    // Preserve visits recorded by the first room-history deployment, if any.
    try{
     const previous=await auth.fetch(internal("/room-history/list",{identity}));
     if(previous.ok){
      const old=await previous.json() as {rooms:RoomVisit[]};
      const known=new Map(data.rooms.map(v=>[v.code,v]));
      for(const visit of old.rooms){if(!known.has(visit.code)){const saved=await registry.fetch(internal("/room-history/remember",{identity,visit}));if(saved.ok)known.set(visit.code,visit);}}
      data.rooms=[...known.values()].sort((a,b)=>b.visitedAt-a.visitedAt||a.code.localeCompare(b.code));
     }
    }catch(error){console.warn("Legacy room list unavailable",error);}
    return json(data);
   }
   if(url.pathname==="/api/rooms"&&req.method==="POST"){const body=await req.json() as any;
    const duration=body?.duration??1800;
    if(!(duration===0&&identity.admin)&&(!Number.isInteger(duration)||duration%60!==0||duration<1800||duration>43200))return fail("거래 시간은 30분에서 12시간 사이로 설정하세요.");
    for(let attempt=0;attempt<5;attempt++){const code=rand(3).toUpperCase().slice(0,6);const id=env.GAME.idFromName("ROOM:"+code);const response=await env.GAME.get(id).fetch(new Request("https://do/create",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({identity,settings:body,code,customDuration:true})}));if(response.status!==409){await rememberRoom(registry,identity,response);return response;}}return fail("방 코드 생성에 실패했습니다. 다시 시도해 주세요.",503);}
   const match=url.pathname.match(/^\/api\/rooms\/(PUBLIC|[A-Fa-f0-9]{6})(?:\/(join|trade|order|cancel|reset|start|finish|delete|futures|remember|bankrupt|retry|leave|operate|inventory|chat|flight|style|spin|reels|economy|derby))?$/);
   if(match){
    if(streaming){
     if(match[2]||req.headers.get("Origin")!==url.origin)return fail("잘못된 연결",403);
     const id=env.GAME.idFromName("ROOM:"+match[1].toUpperCase());
     return env.GAME.get(id).fetch(new Request("https://do/live",{headers:{Upgrade:"websocket","Sec-WebSocket-Protocol":"battle","X-Player":identity.userId,"X-Session":token}}));
    }
    const action=match[2]||"state";
    if(req.method!==(action==="state"?"GET":"POST"))return fail("허용되지 않는 요청 방식입니다.",405);
    const input:Record<string,unknown>=req.method==="POST"?(await req.json().catch(()=>({}))) as Record<string,unknown>:{};
    const id=env.GAME.idFromName("ROOM:"+match[1].toUpperCase());
    if(action==="state"){
     input.chart=url.searchParams.get("chart");
     input.before=Number(url.searchParams.get("before")||Number.MAX_SAFE_INTEGER);
     input.since=url.searchParams.get("since");
     input.viewer=url.searchParams.get("viewer");
     input.table=url.searchParams.get("table");
     input.flightOnly=url.searchParams.get("flightOnly")==="1";
     input.after=Number(url.searchParams.get("after"));
     input.started=Number(url.searchParams.get("started"));
    }
    if(match[1]==="PUBLIC"&&action==="join")return env.GAME.get(id).fetch(internal("/public",{identity,policy:input.policy}));
    const response=await env.GAME.get(id).fetch(internal("/"+(action==="remember"?"state":action),{...input,identity}));
    if(action==="join"){await rememberRoom(registry,identity,response);return response;}
    if(action==="remember"){if(!response.ok)return response;return await rememberRoom(registry,identity,response)?json({ok:true}):fail("방 기록을 저장하지 못했습니다.",503);}
    return response;
   }
   return fail("요청 경로를 찾을 수 없습니다.",404);
  }
  return env.ASSETS.fetch(req);
 }
};
export class GameRoom {
 state:DurableObjectState; env:Env; private queue:Promise<void>=Promise.resolve();
 constructor(state:DurableObjectState,env:Env){this.state=state;this.env=env;}
 fetch(req:Request):Promise<Response>{const received=Date.now();const task=this.queue.then(()=>this.handle(req,received));this.queue=task.then(()=>undefined,()=>undefined);return task;}
 // All viewers share one clock. A room without viewers has only its expiry alarm.
 private watchers=new Set<WebSocket>();
 private pulseTimer?:ReturnType<typeof setTimeout>;
 private activeUntil=0;
 private awake=true;
 private working?:Room;
 private checkpoint=0;
 // Renew per visible game tab on the existing state request. Never wake the market.
 private viewers=new Map<string,number>();
 private departed=new Map<string,number>();
 private rosterAt=0;
 private audience(room:Room){
  const ids=new Set(Array.from(this.viewers.keys(),key=>key.split(":")[0]));
  // Only the displayed round is shared. Never spread a Player or a private receipt.
  const launch=room.launch,round=launch?.previous&&Date.now()<launch.start-8000?launch.previous:launch?.id;
  const names:string[]=[],entries=[];
  for(const p of members(room)){
   const online=ids.has(p.userId);
   if(online)names.push(p.username);
   const f=round&&p.flights?.[0];
   if(!f||!f.shared||f.id!==round||(!online&&f.paid===undefined))continue;
   const row={name:p.username,stake:f.stake};
   if(f.refund)entries.push({...row,state:"refund"});
   else if(f.paid===0)entries.push({...row,state:"loss"});
   else if(f.paid!==undefined&&f.paidCents)entries.push({...row,state:"paid",factor:f.factor,paidCents:f.paidCents});
   else entries.push({...row,state:"active"});
  }
  return {at:this.rosterAt,names,round,entries};
 }
 private announceAudience(room:Room){
  this.rosterAt=Math.max(Date.now(),this.rosterAt+1);
  if(!this.viewers.size)return;
  const packet=JSON.stringify({audience:this.audience(room)});
  for(const [ws,lease] of this.leases){
   if(lease.viewer&&lease.until>Date.now()&&this.viewers.has(lease.id+":"+lease.viewer)&&ws.bufferedAmount<65536){
    try{ws.send(packet)}catch{/* state refresh also carries the list */}
   }
  }
 }
 private watching(room:Room,now:number){
  const size=this.viewers.size;
  for(const [key,until] of this.departed)if(until<=now)this.departed.delete(key);
  for(const [key,until] of this.viewers)if(until<=now||key.split(":")[0]===room.operator||!room.players[key.split(":")[0]])this.viewers.delete(key);
  if(size!==this.viewers.size)this.announceAudience(room);
  return this.viewers.size>0;
 }
 private trials?:Trial[];
 private gallery=new Map<string,{uid:string;id:string;at:number}>();
 private paddock=new Map<string,{id:string;until:number}>();
 private async derbyStep(room:Room,now:number){
  const r=room.derby;
  let lastLease=0;
  for(const [k,v] of this.paddock){
   lastLease=Math.max(lastLease,v.until);
   if(v.until<=now||!room.players[v.id])this.paddock.delete(k);
  }
  if(!r||r.done)return;
  // A delayed alarm may arrive after the last pre-start lease expired.
  // Once launched, never undo a race. Cold isolates keep committed tickets.
  const refund=!r.order&&!this.paddock.size&&(now<r.start||!!(r.pace&&lastLease&&lastLease<r.start));
  if(!this.paddock.size&&!r.bets.length){delete room.derby;await this.persist(room);return}
  if(now<r.start&&!refund)return;
  if(!refund&&!r.order){
   // @ts-ignore Shared pure JS simulation, also bundled by Vite.
   const engine=await import("../derby/src/shared.js");
   const result=engine.official(r.draw,r.seed,r.legs,r.pool??12,r.track);
   r.order=result.order;r.finish=r.start+Math.ceil(result.duration/(r.pace||1));
   if(now<r.finish!){await this.persist(room);return}
  }
  if(!refund&&now<r.finish!)return;
  const [a,b]=r.order||[];
  for(const bet of r.bets){
   const p=room.players[bet.uid];
   const win=bet.kind==="triple"?bet.a===a&&bet.b===b&&bet.c===r.order?.[2]:bet.kind==="win"?bet.a===a:bet.a===a&&bet.b===b||bet.kind==="pair"&&bet.a===b&&bet.b===a;
   const paid=refund?bet.stake:win?bet.stake*(r.odds||oldOdds)[bet.kind]:0;
   if(!p||!flightTransfer(p,BigInt(paid)*100n))throw Error("Invalid derby settlement");
   bet.paid=paid;
   const {uid,...ticket}=bet;
   p.derbyLog=[{...ticket,at:now,round:r.id,refund,draw:r.draw,order:r.order},...p.derbyLog||[]].slice(0,12);
  }
  if(refund)delete room.derby;
  else r.done=now;
  await this.persist(room);
 }
 private async derbyRequest(room:Room,p:Player,body:any,now:number){
  if(!room.publicMarket||room.code!=="PUBLIC"||room.status!=="running")return fail("공개 거래소 전용",403);
  const {action,tab}=body,uid=p.userId;
  if(action==="studio")return body.identity.admin===true&&room.operator===uid?json({studio:true}):fail("권한 없음",403);
  if(typeof tab!=="string"||!/^[a-f0-9-]{36}$/.test(tab))return fail("탭 확인");
  const key=uid+":"+tab;
  // Practice runs have no stakes, alarm, or dependency on paddock presence.
  // Every viewer can replay the immutable inputs until the podium expires.
  const open=this.trials??=await this.state.storage.get<Trial[]>("practice")||[];
  const trials=this.trials=open.filter(t=>t.until>now&&room.players[t.owner]);
  if(open.length!==trials.length)await this.state.storage.put("practice",trials);
  const cards=()=>trials.map(t=>({id:t.id,mine:t.owner===uid,name:t.owner===room.operator?"연습":room.players[t.owner].username,course:t.course,count:t.picks.length,phase:!t.start?"대기 중":now>=t.until-18000?"결과":"진행 중"}));
  for(const [k,v] of this.gallery)if(v.at<now-15000||!trials.some(t=>t.id===v.id))this.gallery.delete(k);
  if(action==="lobby")return json({trials:cards(),now});
  if(action==="leaveTrial"){
   this.gallery.delete(key);
   const t=trials.find(t=>t.id===body.id);
   if(t&&!t.start&&t.owner===uid&&body.cancel){
    trials.splice(trials.indexOf(t),1);await this.state.storage.put("practice",trials)
   }
   return json({ok:true})
  }
  if(["trial","host","reserve","editTrial","joinTrial"].includes(action)){
   let t=trials.find(x=>x.id===body.id);
   if(action==="host"||action==="reserve"||action==="editTrial"){
    const {token,picks,weather,course}=body;
    if(action==="reserve"||action==="host"&&!body.id)t=trials.find(x=>x.owner===uid);
    if(body.id&&(!t||t.owner!==uid)||action==="editTrial"&&!t)return fail("방장만 설정하거나 시작할 수 있습니다.",403);
    if(t?.start&&(action!=="host"||t.token!==token))return fail("진행 중인 내 연습 경기에 다시 입장하세요.",409);
    if(t&&!t.start&&action==="host"&&!body.id)return fail("대기방에서 시작하세요.",409);
    if(t&&!t.start&&action==="reserve"&&t.token!==token)return fail("이미 만든 대기방에 다시 입장하세요.",409);
    if(!t||!t.start&&action!=="reserve"){
     if(t&&body.version!==t.version)return fail("다른 탭에서 설정이 변경됐습니다. 방에 다시 입장하세요.",409);
     // @ts-ignore Shared browser simulation.
     const {characters,courses,weathers}=await import("../derby/src/data.js");
     // @ts-ignore Shared browser simulation.
     const {encore,STEP}=await import("../derby/src/shared.js");
     const track=[encore,...courses].find(c=>c.id===course);
     if(typeof token!=="string"||!/^[a-f0-9-]{36}$/.test(token)||!track||!weathers.some((w:any)=>w.id===weather)||!Array.isArray(picks)||picks.length<3||picks.length>8||new Set(picks).size!==picks.length||!picks.every(n=>Number.isInteger(n)&&characters[n]))return fail("경기 설정을 확인하세요.");
     let seed=0,legs:number[]=[],start=0,until=now+60000;
     if(action==="host"){
      // @ts-ignore Shared browser simulation.
      const {practiceRace,practicePace}=await import("../derby/src/practice.js");
      seed=crypto.getRandomValues(new Uint32Array(1))[0];legs=Array.from(crypto.getRandomValues(new Uint32Array(Math.ceil(track.meters/30)+12)));
      const sim=practiceRace(picks.map(n=>characters[n]),track,seed,weather,legs);
      for(let i=0;i<18000&&!sim.done;i++)sim.step(STEP);
      if(!sim.done)return fail("코스 완주 확인 실패");
      start=Date.now()+3450;until=start+Math.ceil(sim.t*1000/practicePace)+18000;
     }
     const next={owner:uid,id:t?.id||crypto.randomUUID(),created:t?.created||now,updated:now,version:(t?.version||0)+1,token,start,until,course,weather,picks,legs,seed};
     if(t)trials.splice(trials.indexOf(t),1,next);else trials.push(next);
     t=next;await this.state.storage.put("practice",trials);
    }
   }
   if(!t)return fail("취소되었거나 종료된 연습 경기입니다.",409);
   if(!t.start&&t.owner===uid&&action==="joinTrial"&&t.until-now<35000){t.until=now+60000;await this.state.storage.put("practice",trials)}
   const {owner,token,...config}=t;
   if(action==="trial"&&!t.start)return fail("대기방으로 입장하세요.",409);
   if(action!=="trial")this.gallery.set(key,{uid,id:t.id,at:now});
   const audience=[...new Set([...this.gallery.values()].filter(v=>v.id===config.id&&v.uid!==owner&&v.uid!==room.operator&&room.players[v.uid]).map(v=>room.players[v.uid].username))];
   return json({...config,now:Date.now(),mine:owner===uid,hostName:owner===room.operator?"연습":room.players[owner].username,audience});
  }

  if(action==="exit"){
   this.paddock.delete(key);await this.derbyStep(room,now);return json({ok:true});
  }
  if(action!=="watch"&&action!=="ticket")return fail("요청 확인");
  if(body.broadcast!==5&&(!room.derby||room.derby.track===5||room.derby.done&&now>=room.derby.done+18000))return fail("경기 중계가 업데이트됐습니다. 거래소 화면을 새로고침해 주세요.",409);
  // A fresh isolate has no in-memory leases. A returning viewer must
  // reclaim its persisted race before the empty-room cancellation check.
  if(action==="watch"&&!this.paddock.size)this.paddock.set(key,{id:uid,until:now+18000});
  await this.derbyStep(room,now);
  if(action==="ticket"&&!this.paddock.has(key))return fail("경기장에 다시 접속하세요.",409);
  if(!this.paddock.has(key)&&this.paddock.size>=90)return fail("접속 한도",409);
  this.paddock.set(key,{id:uid,until:now+18000});
  let r=room.derby;
  if(action==="watch"&&(!r||r.done&&now>=r.done+18000)){
   let [draw,seed]=crypto.getRandomValues(new Uint32Array(2));
   if(r){
    // @ts-ignore Same public roster used by the race client.
    const {field}=await import("../derby/src/shared.js");
    const signature=(n:number,size=24)=>field(n,size).map((v:{id:string})=>v.id).sort().join("/");
    const previous=signature(r.draw,r.pool??12);
    while(signature(draw)===previous)draw=crypto.getRandomValues(new Uint32Array(1))[0];
   }
   r=room.derby={id:crypto.randomUUID(),draw,seed,track:5,pool:24,legs:Array.from(crypto.getRandomValues(new Uint32Array(48))),odds:raceOdds,pace:3.6,start:now+20000,bets:[]};
   await this.persist(room);
  }
  if(!r)return fail("경기 대기 중",409);
  let mine=r.bets.find(x=>x.uid===uid);
  if(action==="ticket"){
   const {stake,kind,a,b}=body,c=kind==="triple"?body.c:undefined;
   if(room.operator===uid||p.out||r.id!==body.round)return fail("참가할 수 없는 경기입니다.",409);
   if(mine&&(mine.c!==c||mine.a!==a||mine.b!==b||mine.kind!==kind||mine.stake!==stake))return fail("이미 참가했습니다.",409);
   if(!mine){
    if(now>=r.start||r.done)return fail("접수 마감",409);
    if(r.pool&&body.pool!==r.pool)return fail("출전 명단이 갱신됐습니다. 경기장을 다시 열어 주세요.",409);
    const lane=(x:number)=>Number.isInteger(x)&&x>=0&&x<8;
    if((kind==="triple"?(!r.odds?.triple||!lane(c)||c===a||c===b):!["win","pair","exact"].includes(kind))||!lane(a)||(kind==="win"?b!==null:!lane(b)||a===b))return fail("선택을 확인하세요.");
    const cash=this.flightBalance(room,p).availableCash;
    if(!Number.isSafeInteger(stake)||stake<100||stake>1e12||!Number.isFinite(cash)||stake>cash||!flightTransfer(p,-BigInt(stake)*100n))return fail("참가액 또는 주문 가능 잔액을 확인하세요.");
    mine={uid,stake,a,b,c,kind};r.bets.push(mine);
    await this.persist(room);
    const alarm=await this.state.storage.getAlarm?.();
    if(!alarm||alarm>r.start)await this.state.storage.setAlarm(r.start);
   }
  }
  const viewers=[...new Set(Array.from(this.paddock.values(),v=>v.id))]
   .filter(id=>id!==room.operator&&room.players[id])
   .map(id=>({name:room.players[id].username,entered:r.bets.some(b=>b.uid===id)}));
  return json({trials:cards(),viewers,track:r.track,pool:r.pool??12,odds:r.odds||oldOdds,now,id:r.id,draw:r.draw,start:r.start,pace:r.pace||1,seed:r.order?r.seed:undefined,
   legs:r.order?r.legs?.slice(0,Math.floor((now-r.start)/2000)+1):undefined,finish:r.done?r.finish:undefined,
   result:r.done?r.order:undefined,next:r.done?r.done+18000:undefined,
   ticket:mine,log:p.derbyLog||[],cash:this.flightBalance(room,p).availableCash,out:p.out,
   studio:body.identity.admin===true&&room.operator===uid});
 }
 private tables=new Map<string,{id:string;until:number}>();
 private wheelState(room:Room){
  const s=room.spin;
  return {at:Date.now(),id:s?.id,close:s?.close,result:s?.result,recent:room.pockets||[],
    bets:s?.bets.flatMap(b=>room.players[b.uid]&&b.uid!==room.operator?[{name:room.players[b.uid].username,pick:b.pick,stake:b.stake,paid:b.paid}]:[])||[]};
 }
 private wheelSend(room:Room){
  if(!this.tables.size)return;
  const msg=JSON.stringify({wheel:this.wheelState(room)});
  for(const [ws,l] of this.leases)if(l.table&&this.tables.get(l.table)?.id===l.id&&ws.bufferedAmount<65536)try{ws.send(msg)}catch{}
 }
 private async spinStep(room:Room,now:number){
  for(const [k,v] of this.tables)if(v.until<=now||!room.players[v.id]||room.operator===v.id)this.tables.delete(k);
  const s=room.spin;
  if(s&&s.result==null&&!this.tables.size&&!s.bets.length){delete room.spin;await this.persist(room);return}
  if(s&&s.result==null&&now>=s.close+4000){
   const n=drawPocket();
   for(const b of s.bets){
    const p=room.players[b.uid],paid=b.stake*returnRate(b.pick,n);
    if(!p||!Number.isFinite(p.cash+paid))throw Error("Missing settlement account");
   }
   s.result=n;
   for(const b of s.bets){
    const p=room.players[b.uid];b.paid=b.stake*returnRate(b.pick,n);
    flightTransfer(p,BigInt(b.paid)*100n);
    p.spins=[{at:now,stake:b.stake,pick:b.pick,paid:b.paid,result:n},...p.spins||[]].slice(0,20);
   }
   s.showUntil=now+7500;
   room.pockets=[n,...room.pockets||[]].slice(0,14);
  }else if(!s||s.result!=null&&now>=(s.showUntil||0)){
   if(!this.tables.size)return;
   room.spin={id:crypto.randomUUID(),close:now+16000,bets:[]};
  }
  else return;
  await this.persist(room);this.wheelSend(room);
 }
 private leases=new Map<WebSocket,{id:string;until:number;symbol?:string;table?:string;viewer?:string;pending?:boolean}>();
 private async pruneMembers(room:Room){
  const threshold=Date.now()-7*86400000;
  const expired=members(room).filter(p=>!pendingSpin(room,p)&&!pendingFlight(p)&&Math.max(p.admitted||p.joinedAt,p.lastFill||0)<=threshold);
  if(!expired.length)return;
  for(const player of expired){
   const id=player.userId;
   personalExit(room,player);
   if(player.port){
    for(const o of [...player.port.orders])releaseEco(player,o);
    player.port.seq++;
   }
   if(room.city&&player.port){
    const ids=player.port.sites.flatMap(s=>s.lot?[s.lot]:[]);
    if(ids.length){room.city.sleep[id]=ids;room.city.rev++}
    for(const s of player.port.sites)delete s.ask
   }
   await this.state.storage.put("inactive:"+id,player);
   room.orders=room.orders.filter(o=>o.userId!==id);
   room.contracts=room.contracts?.filter(o=>o.owner!==id);
   delete room.players[id];
   for(const [ws,lease] of this.leases)if(lease.id===id)ws.close(1000,"inactive");
  }
  await this.persist(room);
 }
 // Foreground state requests cover waiting rooms and clients without a socket.
 private seenUntil=new Map<string,number>();
 private onlineNames(room:Room){
  if(room.status==="finished")return [];
  const now=Date.now(),ids=new Set<string>();
  for(const [id,until] of this.seenUntil){
   if(until>now&&room.players[id])ids.add(id);
   else this.seenUntil.delete(id);
  }
  for(const lease of this.leases.values())if(lease.until>now)ids.add(lease.id);
  return members(room).filter(p=>ids.has(p.userId)).map(p=>p.username);
 }
 private async wake(room:Room){
  if(room.status!=="running")return;
  const now=Date.now(),until=now+18000;
  const alarm=this.env.GAME?await this.state.storage.getAlarm():null;
  if(!this.awake||this.env.GAME&&(!alarm||alarm>now+interval(room))){
   this.awake=true;
   await this.state.storage.setAlarm(Math.min(room.endsAt??Infinity,now+interval(room)));
  }
  if(this.env.GAME&&!this.watchers.size&&this.activeUntil<now){
   await this.state.storage.put("active-until",until);
  }
  this.activeUntil=until;
 }
 private disconnect(){
  if(this.flightTimer)clearTimeout(this.flightTimer);this.flightTimer=undefined;
  if(this.pulseTimer)clearTimeout(this.pulseTimer);
  this.pulseTimer=undefined;
  for(const ws of this.watchers)try{ws.close(1000,"refresh")}catch{}
  this.watchers.clear();this.leases.clear();
  this.working=undefined;
 }
 private schedule(){
  if(this.pulseTimer||!this.watchers.size)return;
  this.pulseTimer=setTimeout(()=>{
   this.pulseTimer=undefined;
   const received=Date.now();const task=this.queue.then(()=>this.pulse(received));
   this.queue=task.catch(e=>{console.error("Market feed",e);this.disconnect()}).then(()=>this.schedule());
  },this.watchers.size>5?1000:800);
 }
 // Only a lightweight observed clock on existing sockets. No extra market ticks or writes.
 private flightTimer?:ReturnType<typeof setTimeout>;
 private streamClock(){
  const l=this.working?.launch;
  if(this.flightTimer||!l||!this.viewers.size||!this.watchers.size)return;
  const now=Date.now();
  this.flightTimer=setTimeout(()=>{
   this.flightTimer=undefined;
   const room=this.working,at=Date.now();
   if(!room?.launch||!this.viewers.size)return;
   const sample=launchView(room);
   const data=JSON.stringify({flightClock:sample});
   let active=false;
   for(const [ws,lease] of this.leases){
    if(!lease.viewer||lease.until<=at||(this.viewers.get(lease.id+":"+lease.viewer)||0)<=at||!room.players[lease.id]||room.operator===lease.id)continue;
    active=true;
    if(ws.bufferedAmount<32768)try{ws.send(data)}catch{}
   }
   if(active&&!sample?.finished)this.streamClock();
  },Math.max(1,Math.min(l.start>now?l.start-now:160,l.end-now)));
 }
 private flightBalance(room:Room,p:Player){
  const reserved=reservedContracts(room,p.userId)+room.orders.filter(o=>o.userId===p.userId&&o.side==="buy").reduce((n,o)=>n+o.price*o.remaining*(1+rate(room)),0);
  return {revision:room.revision,cash:p.cash,availableCash:Math.max(0,p.cash-reserved),total:equity(p,room.coins)};
 }
 private claimReceipt(room:Room,p:Player,receipt:Flight){
  return json({receipt,balance:this.flightBalance(room,p)});
 }
 private flightSnapshot(room:Room,p:Player){
  this.seenUntil.set(p.userId,Date.now()+18000);
  return json({flightOnly:true,launch:launchView(room),audience:this.audience(room),
    balance:this.flightBalance(room,p),flights:p.flights||[],out:!!p.out});
 }
 private socketClaim(ws:WebSocket,token:string,id:string,requestId:string){
  const received=Date.now(),lease=this.leases.get(ws),viewer=lease?.viewer;
  if(!lease||!viewer||lease.until<=received||!token||!this.working?.publicMarket||
    (this.viewers.get(lease.id+":"+viewer)||0)<=received||this.working.players[lease.id]?.flights?.[0]?.id!==id)return;
  if(lease.pending)return;
  lease.pending=true;
  const task=this.queue.then(async()=>{
   // Revalidate the bound session before mutating, without charging the player queue time.
   const auth=this.env.GAME.get(this.env.GAME.idFromName("AUTH"));
   const result=await auth.fetch(internal("/verify",{token,internalCheck:true}));
   if(!result.ok)return;
   const identity=await result.json() as Identity;
   if(identity.userId!==lease.id)return;
   const res=await this.handle(internal("/flight",{identity,action:"claim",viewer,id,requestId}),received);
   const payload=await res.json() as {receipt?:Flight;balance?:unknown;error?:string};
   ws.send(JSON.stringify({flightAck:{id,requestId,receipt:payload.receipt,balance:payload.balance,error:payload.error}}));
  });
  this.queue=task.catch(()=>{}).then(()=>{lease.pending=false});
 }
 private connect(room:Room,id:string,token:string){
  if(room.status!=="running"||this.watchers.size>=(room.publicMarket?60:20))return fail("실시간 연결 불가",409);
  const [client,server]=Object.values(new WebSocketPair());
  server.accept();
  this.watchers.add(server);
  this.leases.set(server,{id,until:Date.now()+18000});
  this.working=room;
  const drop=()=>{
   this.leases.delete(server);
   if(!this.watchers.delete(server))return;
   if(!this.watchers.size){
    this.queue=this.queue.then(async()=>{
     if(!this.watchers.size&&this.working){
      const last=this.working;this.working=undefined;
      await this.persist(last);
     }
    }).catch(e=>console.error("Closing market",e));
   }
  };
  server.addEventListener("close",drop);
  server.addEventListener("error",drop);
  server.addEventListener("message",event=>{
   const lease=this.leases.get(server);
   if(event.data==="visible"&&lease)lease.until=Date.now()+18000;
   else if(lease&&typeof event.data==="string"&&/^table:[a-f0-9-]{36}$/.test(event.data))lease.table=event.data.slice(6);
   else if(lease&&typeof event.data==="string"&&/^watch:[a-f0-9-]{36}$/.test(event.data)){lease.viewer=event.data.slice(6);this.streamClock()}
   else if(lease&&typeof event.data==="string"&&/^claim:[a-f0-9-]{36}:[a-f0-9-]{36}$/.test(event.data)){
    const [,round,request]=event.data.split(":");this.socketClaim(server,token,round,request);
   }
   else if(lease&&typeof event.data==="string"&&/^book:[A-Z0-9]{1,16}$/.test(event.data))lease.symbol=event.data.slice(5);
   else server.close(1008,"read only");
  });
  this.schedule();
  return new Response(null,{status:101,webSocket:client,headers:{"Sec-WebSocket-Protocol":"battle"}});
 }
 private async pulse(received=Date.now()){
  const room=this.working,now=Date.now();
  for(const [ws,lease] of this.leases)if(lease.until<=now){
   this.leases.delete(ws);this.watchers.delete(ws);ws.close(1000,"idle");
  }
  if(room&&!this.watchers.size){await this.persist(room);this.working=undefined;return}
  if(room?.derby&&!room.derby.done&&received>=(room.derby.finish??room.derby.start))await this.derbyStep(room,received);
  if(room?.publicMarket){if(room.spin||this.tables.size)await this.spinStep(room,received);if(advanceLaunch(room,received,this.watching(room,received))){await this.persist(room);this.announceAudience(room)}await this.pruneMembers(room);}
  if(!this.watchers.size||!room||room.status!=="running")return;
  if(await this.expire(room,now)||room.status!=="running")return;
  periodBaseline(room,now);
  const old=room.history.at(-1);
  if(old&&now-old.t<650)return;
  openReference(room);
  const count=Object.values(room.players).reduce((n,p)=>n+p.trades,0);
  const before=room.fills[0]?.id;
  for(const c of room.coins){
   const anchor=c.open||c.price;
   const vol=(room.settings.volatility||1)*(room.settings.mode==="chaos"?2.4:room.settings.mode==="risk"?1.7:1);
   const change=(Math.random()-.5)*.00068*vol*(c.symbol==="BTC"?.72:1)-Math.log(c.price/(c.trendBase||c.price))*(room.surge?.symbol===c.symbol?.00001:.000035);
   c.price=clamp(c.price*(1+change),.000001,1e12);c.change=c.price/anchor-1;
   c.high=Math.max(c.high||c.price,c.price);c.low=Math.min(c.low||c.price,c.price);
  }
  simulateTraders(room,now,room.regime||"sideways");
  clearRisk(room);
  matchContracts(room);
  if(room.orders.length)await this.matchOrders(room);
  sample(room,now);
  const settled=count!==Object.values(room.players).reduce((n,p)=>n+p.trades,0);
  if(settled||now-this.checkpoint>=5000)await this.persist(room);
  else room.revision=(room.revision||0)+1;
  const end=room.fills.findIndex(f=>f.id===before);
  const trades=room.fills.slice(0,end<0?16:end).map(f=>f.userId===room.operator?{...tape(f),username:"AI 심해 대왕고래"}:tape(f));
  const changed=new Set(trades.map(f=>f.symbol));
  const frame={launch:launchView(room),ranges:room.history.at(-1)?.ranges,previous:old?.t,t:room.history.at(-1)!.t,amounts:room.history.at(-1)?.amounts,units:room.history.at(-1)?.units,round:room.startedAt,settled,trades,
    marks:room.coins.map(c=>[c.symbol,c.price,c.volume||0,c.change,c.spotUnits||0,changed.has(c.symbol)?c.activity:null,c.index])};
  const packets=new Map<string,string>();
  for(const ws of this.watchers)try{
   if(ws.bufferedAmount>131072){ws.close(1000,"slow");continue}
   const symbol=this.leases.get(ws)?.symbol||"BTC";
   if(!packets.has(symbol)){
    const coin=room.coins.find(c=>c.symbol===symbol);
    const orders=room.orders.filter(o=>o.symbol===symbol&&!o.stop&&!o.take&&o.price>0)
     .map(({id,symbol,side,price,remaining})=>({id,symbol,side,price,remaining}));
    packets.set(symbol,JSON.stringify({...frame,book:coin?visibleBook(room,coin):null,orders}));
   }
   ws.send(packets.get(symbol)!);
  }catch{this.watchers.delete(ws);this.leases.delete(ws)}
 }
 private async isOwner(account:Account){
  if(account.username!=="admin1")return false;
  const pinned=await this.state.storage.get<string>("owner-id");
  if(pinned)return pinned===account.id;
  // Only the pre-existing account confirmed by the owner can enroll, after authenticated access.
  const original=await this.state.storage.get<Account>("account:admin1");
  if(!original||original.id!==account.id||original.createdAt!==account.createdAt||
     !(original.createdAt>0&&original.createdAt<1798127540000))return false;
  await this.state.storage.put("owner-id",account.id);
  return true;
 }
 private async transferOwner(owner:Account){
  const store=this.state.storage;
  if(owner.username!=="admin1"||await store.get("owner-id")!==owner.id)return;
  const canonical=await store.get<Account>("account:admin1");
  if(canonical?.id!==owner.id)return;
  const legacy=await store.get<Account>("account:admin");
  if(!legacy||legacy.id===owner.id||!(legacy.createdAt>0&&legacy.createdAt<1798127540000))return;
  const target=await store.get<string>("legacy-target");
  if(target&&target!==legacy.id)return;
  await store.put("legacy-target",legacy.id);
  await this.retire(legacy,Date.now());
 }
 private async retire(account:Account,now:number,manual=false){
  const store=this.state.storage;
  const owner=await store.get<string>("owner-id");
  if(account.id===owner||account.username==="admin1")return false;
  const legacy=account.username==="admin"&&account.createdAt<1798127540000;
  if(legacy&&(!owner||await store.get("legacy-target")!==account.id))return false;
  const seen=account.lastSeen||account.observed;
  if(!legacy&&!manual&&(!seen||now-seen<30*86400000+300000))return false;
  // Keep accounts that still own or participate in a code room until its lifecycle completes.
  const history=this.env.GAME.get(this.env.GAME.idFromName("ROOM-HISTORY:"+account.id));
  const response=await history.fetch(internal("/has-visits",{id:account.id}));
  if(!response.ok||(await response.json() as {linked:boolean}).linked)return false;
  if((await store.list({prefix:"room-visit:"+account.id+":",limit:1})).size)return false;
  const venue=this.env.GAME.get(this.env.GAME.idFromName("ROOM:PUBLIC"));
  const detached=await venue.fetch(internal("/detach-inactive",{id:account.id}));
  if(!detached.ok)return false;
  return store.transaction(async tx=>{
   const current=await tx.get<Account>("account:"+account.username);
   if(!current||current.id!==account.id||(current.lastSeen||current.observed)!==seen)return false;
   if(legacy){
    if(await tx.get("owner-id")!==owner||await tx.get("legacy-target")!==account.id)return false;
    await tx.put("legacy-revoked",account.id);
   }
   await tx.delete("account:"+account.username);
   await tx.delete("account-id:"+account.id);
   await tx.delete("reset:"+account.id);
   return true;
  });
 }
 private async retentionBatch(){
  const store=this.state.storage,now=Date.now();
  const cursor=await store.get<string>("retention-cursor");
  const page=await store.list<Account>({prefix:"account:",limit:10,...(cursor?{startAfter:cursor}:{})});
  for(const [key,account] of page){
   if(!account.lastSeen&&!account.observed){
    account.observed=now;
    await store.put(key,account);
   }else await this.retire(account,now);
  }
  const sessionCursor=await store.get<string>("session-cursor");
  const sessions=await store.list<Session>({prefix:"session:",limit:64,...(sessionCursor?{startAfter:sessionCursor}:{})});
  const revoked=await store.get<string>("legacy-revoked");
  const expired=[...sessions].filter(([,session])=>session.expiresAt<=now||session.userId===revoked).map(([key])=>key);
  if(expired.length)await store.delete(expired);
  await store.put("session-cursor",sessions.size===64?[...sessions.keys()].at(-1)!:"");
  await store.put("retention-cursor",page.size===10?[...page.keys()].at(-1)!:"");
  await store.setAlarm(now+(page.size===10?3600000:86400000));
 }
 private async activity(account:Account){
  if(Date.now()-(account.lastSeen||0)<300000)return;
  account.lastSeen=Date.now();
  if(this.env.GAME&&!await this.state.storage.getAlarm()){
   await this.state.storage.put("retention",true);
   await this.state.storage.setAlarm(Date.now()+3600000);
  }
  await this.state.storage.put({["account:"+account.username]:account,["account-id:"+account.id]:account});
 }
 private async handle(req:Request,received:number):Promise<Response>{
  let path=new URL(req.url).pathname;let body:any={};
  if(path==="/health"){
   try{
    const probe="__health_probe_"+rand(6);await this.state.storage.put(probe,true);
    const storageOk=(await this.state.storage.get<boolean>(probe))===true;await this.state.storage.delete(probe);
    const key=await crypto.subtle.importKey("raw",new TextEncoder().encode("probe"),"PBKDF2",false,["deriveBits"]);
    await crypto.subtle.deriveBits({name:"PBKDF2",salt:new TextEncoder().encode("salt"),iterations:100000,hash:"SHA-256"},key,256);
    return json({ok:true,service:"durable-object",storageOk,pbkdf2Ok:true,at:Date.now()});
   }catch(error){console.error("Health diagnostic failed",error);return json({ok:false,service:"diagnostic-failed"},500);}
  }if(req.method==="POST")try{body=await req.json();}catch{return fail("잘못된 요청입니다.");}
  if(path==="/has-visits"){
   const entries=await this.state.storage.list({prefix:"room-visit:"+body.id+":",limit:1});
   return json({linked:entries.size>0});
  }
  if(path==="/detach-inactive"){
   const market=this.working||await this.state.storage.get<Room>("room");
   if(market?.players[body.id])return fail("참가 중인 계정입니다.",409);
   if(market?.city?.sleep[body.id]){delete market.city.sleep[body.id];market.city.rev++;await this.state.storage.put("room",market)}
   if(market?.playerFills?.[body.id]){
    delete market.playerFills[body.id];
    for(const point of market.playerHistory||[])delete point.values[body.id];
    await this.state.storage.put("room",market);
   }
   await this.state.storage.delete("inactive:"+body.id);
   return json({ok:true});
  }
  if(path==="/redeem"){
   const username=String(body.username||"").trim().toLowerCase();
   const password=body.password;
   if(typeof password!=="string"||password.length<8||password.length>128)return fail("새 비밀번호는 8~128자로 입력하세요.");
   const store=this.state.storage;
   const account=await store.get<Account>("account:"+username);
   if(!account||username==="admin1"||account.id===await store.get("owner-id"))return fail("만료되었거나 유효하지 않은 코드입니다.");
   const key="reset:"+account.id;
   const ticket=await store.get<{digest:string;until:number}>(key);
   if(!ticket||ticket.until<=Date.now()||ticket.digest!==await hash(String(body.code||"")))return fail("만료되었거나 유효하지 않은 코드입니다.");
   const salt=rand(16);
   const updated={...account,salt,passwordHash:await passwordHash(password,salt),version:(account.version||0)+1,lastSeen:Date.now()};
   const changed=await store.transaction(async tx=>{
    const live=await tx.get<typeof ticket>(key);
    if(!live||live.digest!==ticket.digest||live.until<=Date.now())return false;
    await tx.put("account:"+username,updated);
    await tx.put("account-id:"+account.id,updated);
    await tx.delete(key);
    return true;
   });
   return changed?json({ok:true}):fail("사용할 수 없는 코드입니다.",409);
  }
  if(path==="/issue"||path==="/detail"){
   const store=this.state.storage;
   const owner=await store.get<string>("owner-id");
   if(!owner||owner!==body.identity?.userId)return fail("관리자 전용",403);
   const account=await store.get<Account>("account:"+body.username);
   if(!account||account.createdAt!==body.created)return fail("계정 목록을 갱신하세요.",409);
   if(path==="/detail"){
    const visits=await store.list<RoomVisit>({prefix:"room-visit:"+account.id+":",limit:31});
    return json({id:account.id,createdAt:account.createdAt,lastSeen:account.lastSeen,legacy:[...visits.values()].map(v=>v.code)});
   }
   if(account.id===owner||account.username==="admin1")return fail("보호 계정입니다.",403);
   const code=rand(16),until=Date.now()+600000;
   await store.put("reset:"+account.id,{digest:await hash(code),until});
   return new Response(JSON.stringify({code,until}),{headers:{"content-type":"application/json","cache-control":"no-store"}});
  }
  if(path==="/retire"){
   const owner=await this.state.storage.get<string>("owner-id");
   if(!owner||body.identity?.userId!==owner)return fail("관리자 전용",403);
   const account=await this.state.storage.get<Account>("account:"+body.username);
   if(!account)return json({ok:true});
   if(account.createdAt!==body.created||account.username==="admin"||!await this.retire(account,Date.now(),true))return fail("보호 계정이거나 연결된 거래소가 있습니다. 거래소 정리 후 다시 시도하세요.",409);
   return json({ok:true});
  }
  if(path==="/index-room"){
   if(!/^(PUBLIC|[A-F0-9]{6})$/.test(body.code))return fail("잘못된 코드");
   const key="listed:"+body.code;
   if(body.deleted)await this.state.storage.delete(key);
   else await this.state.storage.put(key,true);
   return json({ok:true});
  }
  if(path==="/room-index"){
   const owner=await this.state.storage.get<string>("owner-id");
   if(!owner||body.identity?.userId!==owner)return fail("관리자 전용",403);
   const page=await this.state.storage.list({prefix:"listed:",limit:12,...(body.cursor?{startAfter:"listed:"+body.cursor}:{})});
   const codes=Array.from(page.keys()).map(k=>k.slice(7));
   return json({codes,next:codes.length===12?codes.at(-1):null});
  }
  if(path==="/directory"){
   const pinned=await this.state.storage.get<string>("owner-id");
   if(!pinned||body.identity?.userId!==pinned)return fail("관리자 전용",403);
   const query=String(body.query||"").trim().toLowerCase().slice(0,20);
   const cursor=String(body.cursor||"");
   const rows=await this.state.storage.list<Account>({prefix:"account:",limit:100,...(cursor?{startAfter:"account:"+cursor}:{})});
   const accounts=[...rows.values()];
   const transition=await this.state.storage.get("legacy-revoked")?"이전 관리자 계정 삭제 및 세션 폐기 완료":await this.state.storage.get("legacy-target")?"이전 관리자 정리 대기 · 연결된 거래소 정리 후 재시도":"이전 관리자 이관 대기 · admin1으로 다시 로그인하거나 기존 계정 여부를 확인하세요.";
   return json({transition,items:accounts.filter(a=>a.username.includes(query)).map(a=>({username:a.username,created:a.createdAt,seen:a.lastSeen||null,
    due:a.id===pinned||(a.username==="admin"&&a.createdAt<1798127540000)||!(a.lastSeen||a.observed)?null:(a.lastSeen||a.observed||0)+30*86400000+300000})),cursor:accounts.length===100?accounts.at(-1)?.username:null});
  }
  if(path==="/register"||path==="/login"){
   const username=String(body.username||"").trim().toLowerCase(),password=String(body.password||"");
   if(!/^[a-z0-9_]{3,20}$/.test(username)||password.length<8||password.length>128)return fail("아이디는 영문/숫자/_ 3~20자, 비밀번호는 8자 이상이어야 합니다.");
   const key="account:"+username;let account=await this.state.storage.get<Account>(key);
   const failureKey="login-fail:"+await hash(username+"|"+String(body.clientIp||"unknown"));
   if(path==="/login"){const failure=await this.state.storage.get<{count:number;until:number}>(failureKey);if(failure&&failure.until>Date.now()&&failure.count>=5)return fail("로그인 시도가 너무 많습니다. 5분 후 다시 시도해 주세요.",429);}
   if(path==="/register"){if(account)return fail("이미 사용 중인 아이디입니다.",409);const salt=rand(16);account={id:rand(12),username,salt,passwordHash:await passwordHash(password,salt),createdAt:Date.now()};await this.state.storage.put(key,account);}
   else if(!account||account.passwordHash!==await passwordHash(password,account.salt)){const previous=await this.state.storage.get<{count:number;until:number}>(failureKey);const count=previous&&previous.until>Date.now()?previous.count+1:1;await this.state.storage.put(failureKey,{count,until:Date.now()+300000});return fail("아이디 또는 비밀번호가 올바르지 않습니다.",401);}
   if(path==="/login")await this.state.storage.delete(failureKey);
   await this.activity(account);
   const token=rand(32);await this.state.storage.put("session:"+await hash(token),{userId:account.id,version:account.version||0,expiresAt:Date.now()+30*86400000} satisfies Session);
   const admin=await this.isOwner(account);
   if(admin&&path==="/login"){
    try{await this.transferOwner(account)}catch{console.warn("Owner transition pending")}
   }
   return json({token,user:{id:account.id,username:account.username,admin}});
  }
  if(path==="/verify"){const s=await this.state.storage.get<Session>("session:"+await hash(String(body.token||"")));if(!s||s.expiresAt<Date.now()||s.userId===await this.state.storage.get("legacy-revoked"))return fail("세션이 만료되었습니다.",401);let a=await this.state.storage.get<Account>("account-id:"+s.userId);if(!a){const accounts=await this.state.storage.list<Account>({prefix:"account:"});a=[...accounts.values()].find(x=>x.id===s.userId);if(a)await this.state.storage.put("account-id:"+a.id,a);}if(a&&(a.version||0)!==(s.version||0))return fail("세션이 만료되었습니다.",401);if(a)await this.activity(a);return a?json({userId:a.id,username:a.username,admin:await this.isOwner(a),pin:body.internalCheck?await this.state.storage.get<string>("owner-id"):undefined}):fail("계정을 찾을 수 없습니다.",401);}
  if(path==="/logout"){await this.state.storage.delete("session:"+await hash(String(body.token||"")));return json({ok:true});}
  if(path==="/room-history/forget"||path==="/room-history/remember"||path==="/room-history/list"){
   const identity=body.identity as Identity;if(!identity?.userId)return fail("인증 오류",401);
   const prefix="room-visit:"+identity.userId+":";
   if(path==="/room-history/forget"){
    if(body.mark)await this.state.storage.put("removed:"+identity.userId+":"+body.code,true);
    await this.state.storage.delete(prefix+body.code);
    return json({ok:true});
   }
   if(path==="/room-history/remember"){
    const visit=body.visit as RoomVisit;
    if(!visit||!/^[A-F0-9]{6}$/.test(visit.code)||!Number.isFinite(visit.visitedAt))return fail("방 기록이 올바르지 않습니다.");
    if(await this.state.storage.get("removed:"+identity.userId+":"+visit.code))return fail("삭제된 방입니다.",404);
    await this.state.storage.put(prefix+visit.code,visit);
    return json({ok:true});
   }
   const rooms:RoomVisit[]=[];let startAfter:string|undefined;
   // Page through individual entries instead of overwriting a single last-room slot.
   for(;;){
    const page=await this.state.storage.list<RoomVisit>({prefix,limit:250,...(startAfter?{startAfter}:{})});
    rooms.push(...page.values());if(page.size<250)break;
    startAfter=Array.from(page.keys()).at(-1);if(!startAfter)break;
   }
   return json({rooms:rooms.sort((a,b)=>b.visitedAt-a.visitedAt||a.code.localeCompare(b.code))});
  }
  const admission=path==="/public";
  if(admission){
   const id=body.identity?.userId;
   if(!id)return fail("인증 오류",401);
   const existing=this.working||await this.state.storage.get<Room>("room");
   // v1 required explicit consent on every legacy public admission.
   const member=existing?.players[id]??await this.state.storage.get<Player>("inactive:"+id);
   const accepted=member?.userId===id&&(member?.publicPolicy??1)===1;
   if(!accepted&&body.policy!==1)return json({error:"공개 거래소 이용 안내를 확인하세요.",policyRequired:true},403);
   path=existing?"/join":"/create";
   body.code="PUBLIC";
   body.settings={duration:0,startingCash:10000000,allowFutures:true};
  }
  if(path==="/create"){
   if(await this.state.storage.get("deleted")||await this.state.storage.get<Room>("room"))return fail("방 코드가 이미 사용 중입니다.",409);
   const {identity,settings}=body;if(!identity?.userId)return fail("인증 오류",401);
   const maxPlayers=admission?30:capacity(settings?.maxPlayers??5),startingCash=Math.min(1500000000,Math.max(150000,Number(settings?.startingCash)||15000000)),durationRaw=Number(settings?.duration),requested=Number.isFinite(durationRaw)?Math.min(86400,Math.max(0,Math.floor(durationRaw))):1800;
   const mode=modes.includes(settings?.mode)?settings.mode:"normal";
   const difficulty=[.65,1,1.6].includes(settings?.difficulty)?settings.difficulty:1;
   const volatility=[.6,1,1.6].includes(settings?.volatility)?settings.volatility:1;
   const duration=mode==="speed"&&!body.customDuration?Math.min(180,requested||180):requested;
   const allowLateJoin=settings?.allowLateJoin!==false,waiting=!allowLateJoin&&maxPlayers>1,now=Date.now();
   const room:Room={publicMarket:admission,code:String(body.code||"").toUpperCase(),hostId:admission?"":identity.userId,settings:{startingCash,duration,allowLateJoin,maxPlayers,mode,difficulty,volatility,aiRace:settings?.aiRace===true,feeBps:[0,5,10,25,50].includes(settings?.feeBps)?settings.feeBps:0,allowFutures:mode!=="spot"&&settings?.allowFutures===true,maxLeverage:100},status:waiting?"waiting":"running",createdAt:now,startedAt:waiting?0:now,endsAt:!waiting&&duration?now+duration*1000:null,coins:initialCoins(),players:{},history:[],events:[],orders:[],fills:[],playerHistory:[]};
   if(identity.admin===true)room.operator=identity.userId;
   room.players[identity.userId]={userId:identity.userId,username:identity.username,cash:startingCash,holdings:{},avgCost:{},realizedPnl:0,joinedAt:Date.now(),trades:0};if(admission){room.economy=economy();room.players[identity.userId].publicPolicy=1;}if(waiting)await this.persist(room);else await this.saveTick(room);return json({room:await this.publicRoom(room,identity.userId)});
  }
  let room=this.working?structuredClone(this.working):await this.state.storage.get<Room>("room");
  if(!room&&path==="/admin-remove"&&body.identity?.admin&&await this.state.storage.get("deleted"))return json({ok:true});
  if(!room)return fail("방을 찾을 수 없습니다.",404);let migrated=migrateCity(room);
  if(room.publicMarket&&!room.economy){room.economy=economy();migrated=true}
  const pin=body.identity?.admin===true?body.identity.userId:body.identity?.pin;
  if(pin&&room.players[pin]&&room.operator!==pin){room.operator=pin;migrated=true}
  for(const player of Object.values(room.players)){if(!player.avgCost){player.avgCost=Object.fromEntries(Object.entries(player.holdings).map(([sym])=>[sym,room!.coins.find(c=>c.symbol===sym)?.price||0]));migrated=true;}if(player.realizedPnl===undefined){player.realizedPnl=0;migrated=true;}}if(migrated)await this.persist(room);
  if(path==="/admin-remove"){
   if(!body.identity?.admin||room.code!==body.code||room.publicMarket)return fail("보호되는 거래소입니다.",403);
   if(!this.canRemove(room)||room.revision!==body.revision)return fail("활성 거래소이거나 상태가 변경되었습니다. 새로고침하세요.",409);
   await this.removeRoom(room);
   return json({ok:true});
  }
  if(path==="/summary"){
   if(!body.identity?.admin)return fail("관리자 전용",403);
   const now=Date.now();
   const active=new Set([...this.leases.values()].filter(l=>l.until>now).map(l=>l.id));
   if(body.member&&!room.players[body.member])return fail("참가 기록 없음",404);
   return json({removable:this.canRemove(room),code:room.code,revision:room.revision,host:room.players[room.hostId]?.username||"공개",created:room.createdAt,
    count:members(room).length,active:active.size,activity:room.activityAt||room.createdAt,
    state:room.status==="running"&&!active.size&&this.activeUntil<now?"idle":room.status,
    removal:room.deleteAt||(room.endsAt&&!room.stopped?room.endsAt+600000:null)});
  }
  if(await this.expire(room,Date.now()))return fail("삭제된 방입니다.",404);
  if(room.status==="running"&&protectPlans(room,Date.now()))await this.persist(room);
  if(room.publicMarket){
   if(["/reset","/finish","/start","/delete"].includes(path)||path==="/join"&&!admission)return fail("공개 거래소 보호",403);
   const now=received,uid=body.identity?.userId;
   if(path==="/spin"&&body.action==="exit"&&uid&&this.tables.get(body.table)?.id===uid)this.tables.delete(body.table);
   if(path==="/state"&&this.tables.get(body.table)?.id===uid&&uid)this.tables.set(body.table,{id:uid,until:now+15000});
   if(room.spin||this.tables.size)await this.spinStep(room,now);
   const key=uid+":"+body.viewer;
   const visible=room.players[uid]&&uid!==room.operator&&typeof body.viewer==="string"&&/^[a-f0-9-]{36}$/.test(body.viewer);
   const active=this.watching(room,now);
   if(!active&&room.launch&&advanceLaunch(room,now,false))await this.persist(room);
   const count=this.viewers.size;
   if(visible&&path==="/state"&&!this.departed.has(key)&&(this.viewers.size<90||this.viewers.has(key)))this.viewers.set(key,now+18000);
   if(visible&&path==="/flight"&&body.action==="exit"){
    this.viewers.delete(key);
    if(this.departed.size<256)this.departed.set(key,now+18000);
   }
   const advanced=advanceLaunch(room,now,this.viewers.size>0);
   if(advanced)await this.persist(room);
   if(advanced||this.viewers.size!==count)this.announceAudience(room);
   if(visible&&path==="/flight"&&body.action==="exit")return json({ok:true});
   await this.pruneMembers(room);
   periodBaseline(room,Date.now());
  }
  if(path==="/live"){
   const id=req.headers.get("X-Player")||"";
   if(!room.players[id])return fail("먼저 방에 참가해 주세요.",403);
   await this.wake(room);
   return this.connect(room,id,req.headers.get("X-Session")||"");
  }
  if(path==="/join"){
   const i=body.identity;if(!i?.userId)return fail("인증 오류",401);
   if(i.admin===true)room.operator=i.userId;
   if(!room.publicMarket&&!i.admin&&room.players[i.userId]?.out&&(room.players[i.userId].retries||0)>=1)return fail("이 경기의 재도전 기회를 모두 사용했습니다.",409);
   if(!room.players[i.userId]){if(!i.admin&&(room.status==="finished"||(!room.settings.allowLateJoin&&room.status==="running")))return fail("현재 중도 참가가 불가능합니다.",409);if(!i.admin&&(room.publicMarket?members(room).length>=30:members(room).length>=capacity(room.settings.maxPlayers)))return fail("방 정원이 가득 찼습니다.",409);const archived=room.publicMarket?await this.state.storage.get<Player>("inactive:"+i.userId):undefined;
   if(archived?.port&&room.economy){
    if(room.city){delete room.city.sleep[i.userId];room.city.rev++}
    for(const site of archived.port.sites){site.due=room.economy.cycle+20;site.value=Math.round(room.economy.offers[site.i]*site.factor)}
    archived.ecoMark=ecoValue(archived.port,room.economy);
   }
   room.players[i.userId]=archived?{...archived,admitted:Date.now()}:{userId:i.userId,username:i.username,cash:room.settings.startingCash,holdings:{},avgCost:{},realizedPnl:0,joinedAt:Date.now(),trades:0};if(admission)room.players[i.userId].publicPolicy=1;await this.persist(room);}else if(admission&&room.players[i.userId].publicPolicy!==1){room.players[i.userId].publicPolicy=1;await this.persist(room)}
   return json({room:await this.publicRoom(room,i.userId)});
  }
  const identity=body.identity;if(!identity?.userId)return fail("인증 오류",401);
  if(room.operator===identity.userId&&!identity.admin)return fail("인증 오류",403);
  if(!room.players[identity.userId])return fail("먼저 방에 참가해 주세요.",403);
  if(path==="/derby")return this.derbyRequest(room,room.players[identity.userId],body,received);
  if(path==="/economy"||path==="/style"||path==="/spin"||path==="/reels"){
   const p=room.players[identity.userId];
   if(!room.publicMarket||room.code!=="PUBLIC"||room.operator===p.userId||room.status!=="running")return fail("공개 거래소 전용",403);
   const budget=this.flightBalance(room,p).availableCash;
   if(path==="/economy"){
    const e=room.economy??=economy();
    const block=room.city?.blocks?.[body.lot];
    // The account command number survives unrelated settlements. Older clients
    // still require an exact snapshot. Never overwrite submitted prices.
    if(body.guard!==undefined){
     const g=body.guard,c=room.city!,n=body.lot;
     if(!g||g.nonce!==(p.economyNonce||0))return fail("이미 처리된 요청이거나 다른 탭에서 거래했습니다. 내역을 확인하세요.",409);
     if(g.cash!==Math.floor(p.cash))return fail("현금 잔액이 변경됐습니다. 금액을 다시 확인하세요.",409);
     if(n!=null){
      if(!Number.isSafeInteger(n)||n<1||n>=c.next)return fail("유효하지 않은 주소입니다.",409);
      const owner=lotOwner(room,n),site=owner?.port?.sites.find(x=>x.lot===n);
      if(g.version!==(c.versions?.[n]||0)||g.owner!==(owner?.username||""))return fail("이 주소의 소유자 또는 계약이 바뀌었습니다. 최신 공고를 확인하세요.",409);
      if(g.terms!==JSON.stringify(publicBlocks(room,p.userId)[n]??null))return fail("입주·영업·공사 또는 신청 조건이 변경됐습니다.",409);
      if(["buyLot","listLot","sellSite","auction","invite","build","repair","demolish","rebuild","bid","borrow"].includes(body.action)&&site&&g.value!==site.value)return fail("감정가가 변경됐습니다. 총액을 다시 확인하세요.",409);
      if(body.action==="sellSite"&&site&&(g.fund!==site.fund||g.debt!==site.debt))return fail("운영금 또는 대출이 변경됐습니다.",409);
      if(body.action==="buyLot"&&!site&&g.value!==body.price)return fail("매입가를 재확인하세요.",409);
      if(body.action==="build"&&site&&g.cost!==Math.ceil(site.value*.15*clipCost(e)))return fail("공사비가 변경됐습니다.",409);
      if(body.action==="supply"&&block?.store&&g.cost!==stockPrice(e,block.store.kind)*30*(block.store.scale||1))return fail("재고 조달 단가가 변경됐습니다.",409);
      if(body.action==="dispatch"&&block?.store&&g.cost!==freight(c,e,n,body.target)*(block.store.scale||1))return fail("운송비가 변경됐습니다.",409);
     }
     if(body.action==="take"&&g.value!==e.offers[body.i])return fail("인수가가 변경됐습니다.",409);
     if(body.action==="deposit"&&g.interest!==e.interest)return fail("예금 금리가 변경됐습니다.",409);
     if(body.action==="sellSite"&&body.i<5&&g.value!==p.port?.sites.find(s=>s.i===body.i)?.value)return fail("기업 평가액이 변경됐습니다.",409);
     if(["buy","sell"].includes(body.action)&&!body.limit&&Number.isInteger(body.i)&&e.quotes[body.i]){
      let left=body.qty,total=0;
      for(const {row:[price,size]} of levels(room,e,p.userId,body.i,body.action==="buy")){const v=Math.min(size,left);total+=price*v;left-=v}
      if(total!==g.total||left!==g.left)return fail("시장가 체결 금액 또는 수량이 변경됐습니다. 호가를 다시 확인하세요.",409)
     }
     body.seq=p.port?.seq||0;body.rev=c.rev;body.cycle=e.cycle;
    }
    if((block?.build||block?.family||block?.store?.handover)&&body.i>=5&&["sellSite","draw","borrow"].includes(body.action))return fail("공사·거주 계약 중에는 제한됩니다.",409);
    if(block?.sale&&body.i>=5&&["sellSite","borrow","draw"].includes(body.action))return fail("입찰 중에는 매각·추가 대출·인출 불가",409);
    if(block?.lease?.tenant&&["draw","borrow"].includes(body.action)&&body.i>=5)return fail("입주 중에는 건물 운영금 회수와 추가 대출이 제한됩니다.",409);
    if(body.action==="sellSite"&&body.i>=5&&(block?.lease||block?.store))return fail("계약 또는 영업 중인 건물은 즉시 매각할 수 없습니다.",409);
    const error=body.town===true?townAction(room,p,body,budget):body.action==="listLot"||body.action==="buyLot"?cityTrade(room,p,e,body,budget):ecoAction(p,e,body,budget,room);
    if(!error&&body.action==="sellSite"&&body.lot)room.city!.rev++;
    if(error)return fail(error,409);
    p.economyNonce=(p.economyNonce||0)+1;
    if(Number.isSafeInteger(body.lot)&&body.lot>0&&body.lot<room.city!.next){
     const v=room.city!.versions??={};v[body.lot]=(v[body.lot]||0)+1
    }
    markTown(room);
    await this.persist(room);return json({room:await this.publicRoom(room,p.userId)});
   }
   if(path==="/reels"){
    // Leave a whole won of headroom for fractional cash and compensation.
    const limit=()=>Math.max(0,Math.min(1e12,Math.floor((Number.MAX_SAFE_INTEGER-1-Math.ceil(p.cash))/999)));
    const log=p.reels||[],seq=(log[0]?.seq||0)+1;
    const snapshot=()=>json({seq:(p.reels?.[0]?.seq||0)+1,log:p.reels||[],limit:limit(),available:this.flightBalance(room,p).availableCash,out:!!p.out,attempt:p.retries||0});
    if(body.action==="history")return snapshot();
    const {stake,request}=body;
    if(body.action!=="play"||typeof request!=="string"||!/^[a-f0-9-]{36}$/.test(request))return fail("요청 번호 오류");
    const old=log.find(row=>row.request===request);
    if(old)return old.seq===body.seq&&old.stake===stake?snapshot():fail("다른 요청 번호를 사용하세요.",409);
    // The monotonic account sequence outlives the bounded receipt list and bankruptcy.
    if(body.seq!==seq||body.attempt!==(p.retries||0)||!Number.isSafeInteger(seq)||p.out)return fail("계좌가 변경됐습니다. 내역을 확인하세요.",409);
    if(!Number.isSafeInteger(stake)||stake<100||stake>1e12||stake>budget||!Number.isFinite(budget))return fail("주문 가능 잔액과 참가액을 확인하세요.");
    if(!Number.isFinite(p.cash)||stake>limit())return fail("최대 지급 후 잔액 한도를 초과합니다.",409);
    if(body.rules!==3)return fail("지급표가 변경됐습니다. 새로고침해 주세요.",409);
    const symbols=rollReels(),paid=stake*(reelTenths(symbols)/10);
    if(!flightTransfer(p,BigInt(paid-stake)*100n))return fail("잔액 범위 오류");
    p.reels=[{seq,request,at:received,stake,symbols,paid},...log].slice(0,20);
    await this.persist(room);
    return snapshot();
   }
   if(path==="/style"){
    const bag=p.styles??{owned:[],wear:[-1,-1,-1,-1],sets:[]} as StyleBag;
    const {action,item,slot,wear}=body;
    if(action==="buy"){
     if(!Number.isInteger(item)||item<0||item>=costs.length)return fail("상품 확인 필요");
     if(bag.owned.some(x=>x.id===item))return fail("이미 보유한 상품입니다.",409);
     const price=costs[item];
     if(p.out||price>budget||!flightTransfer(p,-BigInt(price)*100n))return fail("주문 가능 잔액 부족",409);
     bag.owned.unshift({id:item,price,at:received});
    }else if(action==="wear"||action==="save"){
     if(!Array.isArray(wear)||wear.length!==4||!wear.every((v,i)=>v===-1||Number.isInteger(v)&&v%4===i&&bag.owned.some(x=>x.id===v)))return fail("보유한 장식만 사용할 수 있습니다.",403);
     if(action==="save"){
      if(![0,1,2].includes(slot))return fail("슬롯 오류");
      bag.sets[slot]=wear;
     }else bag.wear=wear;
    }else return fail("잘못된 요청");
    p.styles=bag;await this.persist(room);
    return json({room:await this.publicRoom(room,p.userId)});
   }
   const key=body.table;
   if(typeof key!=="string"||!/^[a-f0-9-]{36}$/.test(key))return fail("입장 정보 오류");
   if(body.action==="exit"){
    if(this.tables.get(key)?.id===p.userId)this.tables.delete(key);
    return json({ok:true});
   }
   if(body.action==="enter"){
    if(this.tables.has(key)&&this.tables.get(key)?.id!==p.userId)return fail("입장 정보 오류",403);
    if(this.tables.size>=90&&!this.tables.has(key))return fail("접속 한도");
    this.tables.set(key,{id:p.userId,until:received+15000});
    await this.wake(room);await this.spinStep(room,received);
   }else if(body.action==="bet"){
    const s=room.spin,{stake,pick}=body;
    if(this.tables.get(key)?.id!==p.userId||!s||body.id!==s.id||received>=s.close||s.result!=null||p.out)return fail("마감 또는 세션 만료",409);
    if(s.bets.some(b=>b.uid===p.userId))return fail("이미 확정된 참가입니다.",409);
    if(typeof pick!=="string"||!/^(?:[0-9]|[12][0-9]|3[0-6]|[RBOELH]|D[123])$/.test(pick))return fail("선택 오류");
    if(!Number.isSafeInteger(stake)||stake<100||stake>1e12||stake>budget||!flightTransfer(p,-BigInt(stake)*100n))return fail("금액 또는 잔액 확인",409);
    s.bets.push({uid:p.userId,stake,pick});
    await this.persist(room);this.wheelSend(room);
   }else return fail("잘못된 요청");
   return json({wheel:this.wheelState(room),cash:this.flightBalance(room,p).availableCash,log:p.spins||[]});
  }
  if(path==="/flight"){
   const p=room.players[identity.userId],l=room.launch,now=received;
   const requestId=typeof body.requestId==="string"&&/^[a-f0-9-]{36}$/.test(body.requestId)?body.requestId:undefined;
   if(room.publicMarket&&room.code==="PUBLIC"&&p.userId!==room.operator&&requestId&&body.action==="claim"){
    const previous=p.flights?.find(x=>x.id===body.id);
    if(previous?.paid!==undefined){
     if(!previous.refund&&!previous.paid&&!previous.received){
      previous.received=received;previous.requestId=requestId;await this.persist(room);
     }
     return this.claimReceipt(room,p,previous);
    }
   }
   if(!this.viewers.has(identity.userId+":"+body.viewer)||!room.publicMarket||room.code!=="PUBLIC"||room.status!=="running"||!l||p.out||room.operator===p.userId)return fail("공개 거래소 참가자만 이용할 수 있습니다.",403);
   if(body.id!==l.id||now>=l.end)return fail("종료된 라운드입니다.",409);
   const f=p.flights?.[0];
   if(body.action==="join"){
    if(now<l.start-8000||now>=l.start||f?.id===l.id)return fail("참가 대기 중 한 번만 신청할 수 있습니다.",409);
    const stake=body.stake,free=p.cash-reservedContracts(room,p.userId)-room.orders.filter(o=>o.userId===p.userId&&o.side==="buy").reduce((n,o)=>n+o.price*o.remaining*(1+rate(room)),0);
    if(!Number.isSafeInteger(stake)||stake<100||stake>1e12||!Number.isFinite(free)||stake>free)return fail("예약금을 제외한 가상 원화 잔액과 참가액을 확인하세요.");
    if(!flightTransfer(p,-BigInt(stake)*100n))return fail("잔액 부족");
    p.flights=[{id:l.id,at:now,stake,shared:true},...p.flights||[]].slice(0,20);
   }else if(body.action==="claim"){
    if(now<l.start||!f||f.id!==l.id||f.paid!==undefined)return fail("정산 가능한 참가 기록이 없습니다.",409);
    const factor=multiple(now-l.start,!!l.paced),cents=BigInt(f.stake)*BigInt(factor);
    if(!flightTransfer(p,cents))return fail("지급 범위 초과");
    Object.assign(f,{requestId,received,paid:Number(cents/100n)+Number(cents%100n)/100,paidCents:String(cents),factor,done:now});
   }else return fail("잘못된 요청");
   await this.persist(room);
   this.announceAudience(room);
   if(requestId&&body.action==="claim"&&f)return this.claimReceipt(room,p,f);
   if(body.flightOnly===true)return this.flightSnapshot(room,p);
   return json({room:await this.publicRoom(room,p.userId),audience:this.audience(room)});
  }
  if(path==="/chat"){
   const p=room.players[identity.userId],now=Date.now();
   if(room.operator===identity.userId||room.status!=="running"||body.round!==room.startedAt)return fail("채팅에 참여할 수 없습니다.",403);
   const text=typeof body.text==="string"?body.text.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g," ").trim():"";
   if(!text||text.length>180)return fail("메시지는 1~180자로 입력하세요.");
   if(now-(p.lastChat||0)<2000)return fail("2초 뒤 다시 보내세요.",429);
   const item={id:rand(8),name:p.username,text,at:now};
   p.lastChat=now;room.chat=[...(room.chat||[]),item].slice(-50);
   await this.persist(room);
   const packet=JSON.stringify({chat:item,round:room.startedAt});
   for(const ws of this.watchers){
    const lease=this.leases.get(ws);
    if(lease&&lease.until>now&&room.players[lease.id]&&ws.bufferedAmount<65536)try{ws.send(packet)}catch{}
   }
   return json({item});
  }
  if(path==="/inventory"){
   if(identity.admin!==true||identity.userId!==room.operator)return fail("운영자 전용",403);
   return json({code:room.code,at:Date.now(),version:room.controlVersion||0,round:room.startedAt,
    themes,manualRegime:room.manualRegime||"auto",audit:(room.audit||[]).slice(0,25).map(({at,kind,symbol,before,after,detail})=>({at,kind,symbol,before,after,detail})),
    candidates:catalog.filter(x=>!room.retired?.includes(x)&&!room.coins.some(c=>c.symbol===x)),
    plans:room.plans?.filter(x=>!x.done)||[],rows:members(room).map(p=>({
    target:p.userId,cash:p.cash,adjustment:p.adjustment||0,attempt:p.retries||0,out:!!p.out,equity:equity(p,room.coins),
    pending:room.orders.filter(o=>o.userId===p.userId).length+(room.contracts?.filter(o=>o.owner===p.userId).length||0),
    username:p.username,
    spot:Object.entries(p.holdings).filter(([,q])=>q>0).map(([symbol,q])=>({symbol,q,avg:p.avgCost?.[symbol],value:q*(room.coins.find(c=>c.symbol===symbol)?.price||0)})),
    futures:groupedPositions(p,room.coins).map(({symbol,side,quantity,margin,leverage,pnl})=>({symbol,side,quantity,margin,leverage,pnl}))
   }))});
  }
  if(path==="/operate"){
   if(identity.admin!==true||identity.userId!==room.operator)return fail("운영자 전용",403);
   if(body.control===true)return this.manage(room,identity,body);
   return this.operate(room,identity,body);
  }
  if(identity.userId===room.operator&&["/trade","/order","/futures","/bankrupt","/retry","/leave"].includes(path))return fail("시장 운영 패널을 이용하세요.",403);
  if(path==="/leave"){
   const id=identity.userId,player=room.players[id];
   if(!room.publicMarket||body.confirm!==true||body.round!==room.startedAt)return fail("공개 거래소에서만 나갈 수 있습니다.",409);
   if(pendingSpin(room,player)||pendingFlight(player))return fail("참가한 판의 정산 후 나갈 수 있습니다.",409);
   if(Object.values(room.city?.blocks||{}).some(x=>x.lease?.tenant===id||x.store?.job?.worker===id||x.store?.late?.worker===id))return fail("계약 종료 후 퇴장하세요.",409);
   if(player.port?.sites.length||player.port?.orders.length||player.port?.units.some(n=>n>0)||player.positions?.length||room.orders.some(o=>o.userId===id)||room.contracts?.some(o=>o.owner===id)||Object.values(player.holdings).some(q=>q>1e-10)){
    return fail("미체결 주문을 취소하고 보유 자산과 포지션을 정리하세요.",409);
   }
   personalExit(room,player);
   await this.state.storage.put("inactive:"+id,player);
   delete room.players[id];
   await this.persist(room);
   for(const [ws,lease] of this.leases)if(lease.id===id)ws.close(1000,"left");
   return json({ok:true});
  }
  if(path==="/state"){
   if(typeof body.chart==="string"&&body.chart.includes("/s")){
    const [sym,period]=body.chart.split("/s");
    return chartPage(this.state.storage.sql,room,sym,Number(period),body.before??Number.MAX_SAFE_INTEGER);
   }
   await this.wake(room);
   if(typeof body.chart==="string")return json({bars:room.bars?.[body.chart]||[],round:room.startedAt});
   if(room.publicMarket&&this.tables.get(body.table)?.id===identity.userId&&identity.userId!==room.operator){
    const p=room.players[identity.userId];
    return json({wheel:this.wheelState(room),cash:this.flightBalance(room,p).availableCash,log:p.spins||[]});
   }
   const presence=room.publicMarket&&body.viewer&&this.viewers.has(identity.userId+":"+body.viewer)?{audience:this.audience(room)}:{};
   if(body.flightOnly===true&&presence.audience&&room.status==="running"&&identity.userId!==room.operator)return this.flightSnapshot(room,room.players[identity.userId]);
   if(room.revision&&body.since===String(room.revision)){
    this.seenUntil.set(identity.userId,Date.now()+18000);
    return json({unchanged:true,...presence,...(room.publicMarket&&body.viewer?{launch:launchView(room),serverTime:Date.now()}:{}),online:this.onlineNames(room)});
   }
   const view=await this.publicRoom(room,identity.userId);
   if(body.after&&room.startedAt===body.started){
    const cursor=view.history.findIndex(x=>x.t===body.after);
    if(cursor>=0){
     view.history=view.history.slice(cursor+1);
     return json({room:view,append:true,...presence});
    }
   }
   return json({room:view,...presence});
  }
  const participant=room.players[identity.userId];
  if(path==="/bankrupt"||path==="/retry"){
   if(room.status!=="running"||body.round!==room.startedAt||body.attempt!==(participant.retries||0)||body.confirm!==true)return fail("현재 경기와 재도전 횟수를 확인하세요.",409);
   const denied=restartPlayer(room,participant,path==="/retry");
   if(denied)return denied;
   await this.persist(room);
   return json({room:await this.publicRoom(room,participant.userId)});
  }
  if(["/trade","/order","/futures","/cancel"].includes(path)){
   if(participant.out||(participant.retries||0)!==(body.attempt??0))return fail("현재 참가 상태를 다시 확인하세요.",409);
  }
  if(["/trade","/order","/futures","/cancel"].includes(path)&&body.requestId!==undefined){
   const actor=room.players[identity.userId];
   if(typeof body.requestId!=="string"||!body.requestId.length||body.requestId.length>64)return fail("요청 ID 오류");
   if(body.round!==undefined&&body.round!==room.startedAt)return fail("이전 경기 주문입니다.",409);
   if(actor.requests?.includes(body.requestId))return fail("이미 처리한 주문입니다.",409);
   actor.requests=[body.requestId,...(actor.requests||[])].slice(0,128);
  }
  if(path==="/futures"){
   if(!room.settings.allowFutures||room.status!=="running")return fail("선물 거래가 비활성 상태입니다.",409);
   const p=room.players[identity.userId];
   p.positions??=[];
   room.contracts??=[];
   if(body.action==="cancel"){
    room.contracts=room.contracts.filter(o=>o.owner!==p.userId||o.id!==body.id);
    await this.persist(room);return json({room:await this.publicRoom(room,p.userId)});
   }
   if(room.contracts.filter(o=>o.owner===p.userId).length>=40)return fail("선물 주문 한도에 도달했습니다.");
   const limit=body.limit??0;
   if(body.limit!==undefined&&(!Number.isFinite(limit)||limit<=0))return fail("지정가를 확인하세요.");
   const base={id:rand(10),owner:p.userId,created:Date.now(),limit};
   let order:Contract;
   if(body.action==="open"){
    const {symbol,side,margin,leverage}=body;
    if(body.mode!==undefined&&!["isolated","cross"].includes(body.mode))return fail("증거금 방식 오류");
    const cross=body.mode==="cross";
    if(cross&&!body.requestId)return fail("교차 주문 번호가 필요합니다.");
    if([...p.positions,...room.contracts.filter(o=>o.owner===p.userId&&!o.close)].some(x=>x.symbol===symbol&&x.side===side&&!!x.cross!==cross))return fail("같은 종목·방향의 기존 포지션과 미체결 진입을 정리한 뒤 방식을 변경하세요.",409);
    const coin=room.coins.find(c=>c.symbol===symbol);
    if(!coin||!["long","short"].includes(side)||!supportedLeverage(leverage))return fail("종목과 허용 배율을 확인하세요.");
    const reserved=reservedContracts(room,p.userId)+room.orders.filter(o=>o.userId===p.userId&&o.side==="buy").reduce((sum,o)=>sum+o.remaining*o.price*(1+rate(room)),0);
    if(!Number.isFinite(margin)||margin<1||margin*(1+leverage*futureFee(room))>p.cash-reserved)return fail("사용 가능한 증거금을 확인하세요.");
    if(p.positions.length>=50)return fail("동시 포지션은 최대 50개입니다.");
    if(!validStops(body,reference(coin),side==="long"))return fail("손절·익절 가격 방향을 확인하세요.");
    order={...base,cross,symbol,side,leverage,close:false,lots:[],remaining:margin*leverage,stop:body.stop,take:body.take};
   }else if(body.action==="close"){
    const lots=p.positions.filter(x=>x.id===body.id||x.symbol+"/"+x.side===body.id);const pos=lots[0];
    if(pos?.cross&&!body.requestId)return fail("교차 주문 번호가 필요합니다.");
    const fraction=body.fraction;
    if(!pos||!Number.isFinite(fraction)||fraction<0.01||fraction>1||Math.round(fraction*100)/100!==fraction)return fail("종료할 포지션과 비율을 확인하세요.");
    const coin=room.coins.find(c=>c.symbol===pos.symbol);
    if(!coin)return fail("거래 종료 종목입니다.",409);
    const ids=lots.map(x=>x.id);
    const pending=room.contracts.filter(o=>o.close&&o.owner===p.userId&&o.lots.some(id=>ids.includes(id))).reduce((n,o)=>n+o.remaining,0);
    const size=contractsSize(lots);
    if(pending+size*fraction>size+1e-12)return fail("미체결 종료 주문을 먼저 취소하세요.");
    order={...base,cross:pos.cross,close:true,lots:ids,symbol:pos.symbol,side:pos.side,remaining:size*fraction,leverage:1};
   }else return fail("잘못된 선물 요청입니다.");
   const requested=order.remaining;
   room.contracts.push(order);
   matchContracts(room);
   checkPools(room);
   if(!limit&&order.remaining===requested)return fail("선물 호가가 부족합니다.",409);
   await this.persist(room);
   return json({receipt:order.close?p.settlements?.find(x=>x.orderId===order.id):undefined,requested,limit,filled:requested-order.remaining,close:order.close,leverage:order.leverage,remaining:order.remaining,room:await this.publicRoom(room,p.userId)});
  }
  if(path==="/trade"){
   const p=room.players[identity.userId];if(!p)return fail("방 참가자가 아닙니다.",403);if(room.status!=="running")return fail("경기가 진행 중이 아닙니다.",409);
   const symbol=String(body.symbol||"").toUpperCase(),side=body.side==="sell"?"sell":"buy",qty=Number(body.quantity),coin=room.coins.find(c=>c.symbol===symbol);
   if(!coin||!["buy","sell"].includes(body.side)||!Number.isFinite(qty)||qty<1e-8||qty>1e13)return fail("코인 또는 수량을 확인하세요.");
   const reservedBuy=reservedContracts(room,p.userId)+room.orders.filter(o=>o.userId===identity.userId&&o.side==="buy").reduce((v,o)=>v+o.price*o.remaining*(1+rate(room)),0);
   const reservedSell=room.orders.filter(o=>o.userId===identity.userId&&o.side==="sell"&&o.symbol===symbol).reduce((v,o)=>v+o.remaining,0);
   const available=p.cash-reservedBuy;
   if(side==="buy"&&qty*coin.price*(1+rate(room))>available+1e-8)return fail("주문 가능 현금이 부족합니다.");
   if(side==="sell"&&qty>(p.holdings[symbol]||0)-reservedSell+1e-10)return fail("주문 가능 수량이 부족합니다.");
   const reference=coin.price;
   const sweep:LimitOrder={id:rand(8),userId:p.userId,symbol,side,quantity:qty,remaining:qty,
    price:side==="buy"?Math.min(reference*1.1,available/(qty*(1+rate(room)))):reference*.9,
    createdAt:Date.now()+1};
   room.orders.push(sweep);
   const total=await this.matchOrders(room,false,sweep);
   room.orders=room.orders.filter(o=>o!==sweep);
   const filled=qty-sweep.remaining;
   if(filled<1e-10)return fail("체결 가능한 호가가 없습니다.",409);

   await this.persist(room);
   return json({room:await this.publicRoom(room,p.userId),executed:{symbol,side,quantity:filled,remaining:sweep.remaining,price:total/filled,total,at:Date.now()}});
  }
  if(path==="/order"){
   const p=room.players[identity.userId];if(!p)return fail("방 참가자가 아닙니다.",403);if(room.status!=="running")return fail("경기가 진행 중이 아닙니다.",409);
   const symbol=String(body.symbol||"").toUpperCase(),side=body.side==="sell"?"sell":"buy",qty=Number(body.quantity),price=Number(body.price),coin=room.coins.find(c=>c.symbol===symbol);
   if(!coin||!["buy","sell"].includes(body.side)||!Number.isFinite(qty)||qty<1e-8||qty>1e13||!Number.isFinite(price)||price<=0||price>coin.price*1000||price<coin.price/1000)return fail("코인, 지정가 또는 수량을 확인하세요.");
   const reservedBuy=reservedContracts(room,p.userId)+room.orders.filter(o=>o.userId===identity.userId&&o.side==="buy").reduce((v,o)=>v+o.price*o.remaining*(1+rate(room)),0);
   const reservedSell=room.orders.filter(o=>o.userId===identity.userId&&o.side==="sell"&&o.symbol===symbol).reduce((v,o)=>v+o.remaining,0);
   if(side==="buy"&&qty*price*(1+rate(room))>p.cash-reservedBuy+1e-8)return fail("미체결 매수 주문 예약금을 제외한 현금이 부족합니다.");
   if(side==="sell"&&qty>(p.holdings[symbol]||0)-reservedSell+1e-10)return fail("미체결 매도 예약 수량을 제외한 보유량이 부족합니다.");
   if(room.orders.filter(o=>o.userId===identity.userId).length>=40)return fail("미체결 주문은 최대 40개까지 가능합니다.",409);
   if((body.stop!==undefined||body.take!==undefined)&&(side!=="sell"||!validStops(body,coin.price,true)))return fail("현물 손절가는 현재가 아래, 익절가는 위로 입력하세요.");
   const order:LimitOrder={stop:body.stop,take:body.take,id:rand(8),userId:identity.userId,symbol,side,price,quantity:qty,remaining:qty,createdAt:Date.now()};room.orders.push(order);
   await this.matchOrders(room,false);await this.persist(room);return json({room:await this.publicRoom(room,identity.userId),orderId:order.id,remaining:order.remaining});
  }
  if(path==="/cancel"){
   const order=room.orders.find(o=>o.id===String(body.orderId||"")&&o.userId===identity.userId);if(!order)return fail("취소할 미체결 주문을 찾을 수 없습니다.",404);
   room.orders=room.orders.filter(o=>o.id!==order.id);await this.persist(room);return json({room:await this.publicRoom(room,identity.userId)});
  }
  if(path==="/delete"){
   if(identity.userId!==room.hostId)return fail("방장만 삭제할 수 있습니다.",403);
   if(room.status!=="finished"||!room.stopped)return fail("직접 중단한 경기만 삭제할 수 있습니다.",409);
   await this.removeRoom(room);
   return json({ok:true});
  }
  if(path==="/reset"){delete room.deleteAt;delete room.stopped;if(identity.userId!==room.hostId)return fail("방장만 초기화할 수 있습니다.",403);room.status="running";room.startedAt=Date.now();room.endsAt=room.settings.duration?Date.now()+room.settings.duration*1000:null;delete room.chat;delete room.lastFundingTick;delete room.fundingSeconds;delete room.fundingReserve;delete room.reaction;delete room.echo;delete room.plans;delete room.lastStep;delete room.signalId;delete room.retired;delete room.finalBars;delete room.listing;delete room.used;delete room.review;delete room.bars;delete room.carry;delete room.blocks;delete room.legacyChart;room.clearArchive=true;delete room.flows;delete room.bots;delete room.quotes;delete room.manualRegime;delete room.regimeUntil;delete room.season;delete room.theme;delete room.themeUntil;delete room.surge;delete room.priorBTC;delete room.btcCommon;delete room.nextCycle;delete room.cycleStart;delete room.phase;delete room.regime;room.tick=0;delete room.sellCycle;room.coins=initialCoins();room.history=[];room.events=[];room.orders=[];room.contracts=[];room.fills=[];room.playerFills={};room.playerHistory=[];for(const p of Object.values(room.players)){p.out=false;p.retries=0;p.adjustment=0;delete p.periods;delete p.entries;delete p.spotResults;delete p.contractResults;delete p.fundingLog;delete p.buyFees;p.positions=[];p.settlements=[];p.fees=0;p.liquidations=0;p.futuresCount=0;p.quick=0;p.lastBuys={};delete p.floor;p.cash=room.settings.startingCash;p.holdings={};p.avgCost={};p.realizedPnl=0;p.trades=0;}await this.saveTick(room);return json({room:await this.publicRoom(room,identity.userId)});}
  if(path==="/finish"){if(identity.userId!==room.hostId)return fail("방장만 종료할 수 있습니다.",403);if(room.status!=="running")return fail("진행 중인 경기만 중단할 수 있습니다.",409);room.stopped=true;room.status="finished";room.orders=[];room.contracts=[];settlePositions(room,"경기 종료");await this.persist(room);await this.state.storage.deleteAlarm();return json({room:await this.publicRoom(room,identity.userId)});}
  if(path==="/start"){if(identity.userId!==room.hostId)return fail("방장만 시작할 수 있습니다.",403);if(room.status!=="waiting")return fail("대기 중인 경기만 시작할 수 있습니다.",409);room.status="running";room.startedAt=Date.now();room.endsAt=room.settings.duration?Date.now()+room.settings.duration*1000:null;await this.saveTick(room);return json({room:await this.publicRoom(room,identity.userId)});}
  return fail("요청 경로를 찾을 수 없습니다.",404);
 }
 private async persist(room:Room){
  migrateCity(room);
  if(room.status==="running")for(const p of Object.values(room.players)){
   if(!p.out&&!pendingSpin(room,p)&&!pendingFlight(p)&&equity(p,room.coins)<=0)bankrupt(room,p);
  }
  if(this.env.GAME&&!room.indexed){
   const auth=this.env.GAME.get(this.env.GAME.idFromName("AUTH"));
   try{room.indexed=(await auth.fetch(internal("/index-room",{code:room.code}))).ok}catch{room.indexed=false}
  }
  if(this.watchers.size||this.activeUntil>Date.now())room.activityAt=Date.now();
  periodBaseline(room,Date.now());
  room.revision=(room.revision||0)+1;
  writeBlocks(this.state.storage.sql,room);
  await this.state.storage.put("room",room);
  this.checkpoint=Date.now();
  if(room.status!=="running")this.disconnect();
  else if(this.watchers.size){this.working=room;this.streamClock()}
 }
 async saveTick(room:Room){this.awake=true;this.activeUntil=Date.now()+18000;sample(room,Date.now());await this.persist(room);await this.state.storage.setAlarm(Math.min(room.endsAt??Infinity,Date.now()+interval(room)));}
 alarm():Promise<void>{const task=this.queue.then(()=>this.runAlarm());this.queue=task.then(()=>undefined,()=>undefined);return task;}
 private canRemove(room:Room){
  if(room.publicMarket||this.watchers.size)return false;
  if(room.status==="finished")return true;
  if(this.activeUntil>Date.now()||Date.now()-(room.activityAt||room.createdAt)<18000)return false;
  return !room.orders.length&&!room.contracts?.length&&Object.values(room.players).every(p=>
   !p.positions?.length&&!p.trades&&!Object.values(p.holdings).some(q=>q>0)&&p.cash===room.settings.startingCash);
 }
 private async removeRoom(room:Room){
  this.disconnect();
  const pending={code:room.code,users:Object.keys(room.players)};
  await this.state.storage.transaction(async tx=>{
   await tx.put("deleted",true);
   await tx.put("cleanup",pending);
   await tx.delete("room");
   await tx.setAlarm(Date.now()+60000);
  });
  if(room.archived)this.state.storage.sql.exec("DROP TABLE IF EXISTS candle_log");
  if(room.retired?.length)this.state.storage.sql?.exec("DROP TABLE IF EXISTS candle_final");
  await this.cleanup(pending);
 }
 private async cleanup(pending:{code:string;users:string[]}){
  if(this.env.GAME){
   const auth=this.env.GAME.get(this.env.GAME.idFromName("AUTH"));
   await auth.fetch(internal("/index-room",{code:pending.code,deleted:true}));
  }
  // A durable retry survives partial registry failures. Late writes cannot restore a visit.
  try{
   for(const userId of pending.users){
    for(const name of ["ROOM-HISTORY:"+userId,"AUTH"]){
     const target=this.env.GAME.get(this.env.GAME.idFromName(name));
     const response=await target.fetch(internal("/room-history/forget",{identity:{userId},code:pending.code,mark:name!=="AUTH"}));
     if(!response.ok)throw Error("history cleanup failed");
     await response.text();
    }
   }
   await this.state.storage.delete("cleanup");
   await this.state.storage.deleteAlarm();
  }catch{
   await this.state.storage.setAlarm(Date.now()+60000);
  }
 }
 private async expire(room:Room,now:number){
  if(room.status==="running"){
   if(room.endsAt&&now>=room.endsAt){room.status="finished";room.orders=[];room.contracts=[];settlePositions(room,"경기 종료");
    this.disconnect();room.deleteAt=room.endsAt+600000;
    if(now<room.deleteAt){
     periodBaseline(room,Date.now());
  room.revision=(room.revision||0)+1;
     writeBlocks(this.state.storage.sql,room);
     await this.state.storage.transaction(async tx=>{
      await tx.put("room",room);
      await tx.setAlarm(room.deleteAt!);
     });
    }
   }
  }
  if(room.status==="finished"&&room.deleteAt&&now>=room.deleteAt){
   await this.removeRoom(room);
   return true;
  }
  return false;
 }
 private async runAlarm():Promise<void>{
  const room=this.working??await this.state.storage.get<Room>("room");
  if(!room){
   if(await this.state.storage.get("retention"))return this.retentionBatch();
   const pending=await this.state.storage.get<{code:string;users:string[]}>("cleanup");
   if(pending)await this.cleanup(pending);
   return;
  }
  const now=Date.now();
  if(await this.expire(room,now)||room.status!=="running")return;

  if(room.publicMarket&&room.derby)await this.derbyStep(room,now);
  if(room.publicMarket&&room.spin)await this.spinStep(room,now);
  if(this.env.GAME&&!this.watchers.size&&!this.activeUntil){
   this.activeUntil=(await this.state.storage.get<number>("active-until"))||0;
  }
  if(this.env.GAME&&!this.watchers.size&&now>this.activeUntil){
   this.awake=false;
   const pending=Math.min(room.spin?.result==null&&room.spin?.bets.length?room.spin.close+4000:Infinity,
    room.derby&&!room.derby.done&&room.derby.bets.length?room.derby.finish??room.derby.start:Infinity);
   if(Number.isFinite(pending))await this.state.storage.setAlarm(pending);
   if(room.endsAt)await this.state.storage.setAlarm(room.endsAt);
   return;
  }
  periodBaseline(room,now);
  // Multi-style simulated market participants: momentum, mean-reversion and liquidity flow.
  openReference(room);
// A single active-interval observation per asset. Tape samples are irregular:
  // a websocket can write 18 prints in the same time as a single alarm.
  const moves=room.coins.map(c=>{
   const mid=c.mid??c.price;
   const move=Math.log(mid/(c.auctionMid||mid));
   c.auctionMid=mid;
   return clamp(move,-.05,.05)
  });
  const marketTrend=moves.reduce((a,b)=>a+b,0)/Math.max(1,moves.length);
  const trendState=marketTrend>.006?"bull":marketTrend<-.006?"bear":"sideways";
  const regime=room.manualRegime||room.regime||trendState;
  for(const [i,c] of room.coins.entries()){
   const shortMomentum=moves[i];
   const anchor=c.open||c.price;
   // Opening price remains the performance baseline, never a trading target.
   const base=c.trendBase??c.price;
   c.trendBase=base+(c.price-base)*(room.settings.mode==="speed"?.01:.024);
   const distance=Math.log(c.price/c.trendBase);
   const momentumFlow=.0015*Math.tanh(shortMomentum*.048/.0015);
   const reversionFlow=-.00042*Math.tanh(distance*.004/.00042);
   // Smaller assets move faster while core assets maintain tighter ranges.
   const volatility=c.symbol==="BTC"?0.8:c.symbol==="ETH"?1:(c.symbol==="DOGE"||c.symbol==="SHIB"||c.symbol==="PEPE")?2.6:1.4;
   const participantStyle=(Math.random()-.5)*0.0030*volatility;
   const microNoise=(Math.random()-.5)*0.0014*volatility;
   const mode=room.settings.mode;
   const intensity=(mode==="chaos"?3:mode==="risk"?2:mode==="speed"?1.4:1)*(room.settings.volatility||1);
   const finale=room.endsAt&&now>room.endsAt-room.settings.duration*150?1.25:1;
   const factor=1+momentumFlow+reversionFlow+(participantStyle+microNoise)*intensity*finale;
   const previous=c.price;c.price=clamp(c.price*factor, .000001,1e12);c.change=c.price/anchor-1;
   c.open??=previous;c.high=Math.max(c.high??c.price,c.price);c.low=Math.min(c.low??c.price,c.price);
  }
  if(Math.random()<(room.settings.mode==="chaos" ? 0.32 : room.settings.mode==="risk" ? 0.12 : 0.045)){
   const coin=room.coins[Math.floor(Math.random()*room.coins.length)];
   const stretch=Math.log(coin.price/(coin.trendBase||coin.price));
   const positive=Math.random()>.5+.14*Math.tanh(stretch*7);
   const mood=(regime==="bull"?1:regime==="bear"?-1:0)*clamp(room.season?.flow??1,-1,1);
   const surprise=clamp(1+(positive?1:-1)*(.18*mood+.25*Math.tanh((coin.imbalance||0)*6)-.4*Math.tanh(stretch*6)),.38,1.5);
   const disruption=!positive&&!protectedAsset(coin.symbol)&&Math.random()<.09;
   const impact=(disruption?.11+Math.random()*.12:0.025+Math.random()*0.065)*(positive?1:-1)*surprise,previous=coin.price;
   coin.price=Math.max(coin.price*0.05,coin.price*(1+impact));coin.change=coin.price/(coin.open||previous)-1;
   const headlines=disruption?["[모의] 핵심 서비스 중단으로 투자 심리 급랭","[모의] 대규모 물량 잠금 해제 소식에 매도 집중"]:positive?["대형 기관의 매집 소식에 매수세 유입","생태계 확장 발표, 투자 심리 개선","주요 파트너십 공개로 거래량 급증","기술 업그레이드 기대감 확산"]:["대규모 물량 출회로 매도 압력 확대","규제 우려 확산, 위험자산 회피 심리","프로젝트 악재 보도로 투자 심리 위축","레버리지 청산 여파로 변동성 확대"];
   room.events.unshift({id:rand(6),text:coin.symbol+" · "+headlines[Math.floor(Math.random()*headlines.length)],t:now,sentiment:positive?"positive":"negative",impact});
   coin.high=Math.max(coin.high??coin.price,coin.price);coin.low=Math.min(coin.low??coin.price,coin.price);
   // Propagate only through relevant sectors. BTC already has its own delayed channel.
   const peers=coin.symbol==="BTC"?[]:room.coins.filter(item=>item!==coin&&item.symbol!=="BTC"&&sector(item.symbol)===sector(coin.symbol)&&Math.random()<.45).slice(0,3);
   for(const peer of peers){const beta=0.08+Math.random()*0.16,spill=impact*beta,oldPrice=peer.price;peer.price=Math.max(peer.price*0.05,peer.price*(1+spill));peer.change=peer.price/(peer.open||oldPrice)-1;peer.high=Math.max(peer.high??peer.price,peer.price);peer.low=Math.min(peer.low??peer.price,peer.price);}
   room.events=room.events.slice(0,20);
  }
  const nextRegime=marketCycle(room,now,trendState);
  advanceEconomy(room);
  exchangeEvents(room,now);
  simulateTraders(room,now,nextRegime);
  fundPositions(room,now);
  clearRisk(room);
  matchContracts(room);
  await this.matchOrders(room);sample(room,now);room.playerHistory??=[];
  const totals:Record<string,number>={};
  for(const p of [...Object.values(room.players),...Object.values(room.settings.aiRace?room.bots||{}:{})]){
   totals[p.userId]=equity(p,room.coins);
   if(!p.seed)p.floor=Math.min(p.floor??room.settings.startingCash,totals[p.userId]);
  }
  room.playerHistory.push({t:now,values:totals});if(room.playerHistory.length>500)room.playerHistory.shift();await this.persist(room);await this.state.storage.setAlarm(Math.min(room.endsAt??Infinity,now+interval(room)));}
 private async manage(room:Room,actor:Identity,b:{kind:string;symbol:string;amount:number;target:string;attempt:number;version:number;confirm:boolean;round:number;requestId:string;text:string;minutes:number;plan:string}){
  const {kind,amount,target,requestId}=b,now=Date.now(),log=room.audit??=[];
  if(room.status!=="running"||b.confirm!==true||room.startedAt!==b.round||b.version!==(room.controlVersion||0)||
   typeof requestId!=="string"||!requestId||requestId.length>64||log.some(x=>x.id===requestId))return fail("최신 운영 현황을 확인하세요.",409);
  let symbol=b.symbol,before=0,after=0,detail="",moves:Operation["moves"];
  const publish=(text:string,impact=0)=>{
   room.events.unshift({id:rand(8),t:now,text:"[모의 공시] "+symbol+" · "+text,impact,sentiment:impact<0?"negative":"positive"});
   room.events.length=Math.min(20,room.events.length);
  };
  if(kind==="cash"||kind==="bankruptcy"){
   const p=members(room).find(x=>x.userId===target);
   if(!p||p.out||b.attempt!==(p.retries||0))return fail("현재 참가 상태를 확인하세요.",409);
   before=p.cash;symbol="KRW";detail=p.username;
   const value=equity(p,room.coins);
   if(!Number.isFinite(value))return fail("자산 계산 오류");
   if(kind==="bankruptcy"){
    const denied=restartPlayer(room,p);if(denied)return denied;
   }else{
    const held=reservedContracts(room,target)+room.orders.filter(o=>o.userId===target&&o.side==="buy").reduce((v,o)=>v+o.price*o.remaining*(1+rate(room)),0);
    if(!Number.isSafeInteger(amount)||!amount||Math.abs(amount)>1e12||!Number.isSafeInteger((p.adjustment||0)+amount)||
     !Number.isFinite(held)||before+amount<held||before+amount>Number.MAX_SAFE_INTEGER||value+amount<=0)return fail("금액, 예약금 및 잔액을 확인하세요.");
    periodBaseline(room,now);
    p.cash+=amount;p.adjustment=(p.adjustment||0)+amount;
   }
   after=p.cash;
  }else if(kind==="regime"){
   if(!["auto","bull","bear","sideways","alt"].includes(symbol))return fail("장세를 확인하세요.");
   detail=(room.manualRegime||"auto")+" → "+symbol;
   if(symbol==="auto"){delete room.manualRegime;delete room.regimeUntil;delete room.season;room.regime="sideways"}
   else {delete room.season;room.regime=room.manualRegime=symbol;}
  }else if(kind==="theme"){
   if(!themes.includes(symbol)||!Number.isFinite(amount)||!amount||Math.abs(amount)>15||typeof b.text!=="string"||!b.text.trim()||b.text.length>120||/[<>]/.test(b.text))return fail("테마와 공시, 변동률을 확인하세요.");
   const assets=room.coins.filter(c=>symbol==="전체"||sector(c.symbol)===symbol);
   if(!assets.length)return fail("거래 중인 해당 테마 종목이 없습니다.");
   moves=assets.map(c=>({symbol:c.symbol,old:c.price,next:c.price*(1+amount/100)}));
   if(moves.some(m=>!(m.next>=.000001&&m.next<=1e12)))return fail("시세 허용 범위 초과");
   detail=b.text.trim();after=amount;
   for(const c of assets){
    const prev=c.price;c.price*=1+amount/100;c.change=c.price/(c.open||prev)-1;
    c.high=Math.max(c.high||prev,c.price);c.low=Math.min(c.low||prev,c.price);
    delete c.index;delete c.mid;delete c.imbalance;delete c.pool;delete c.futuresDepth;
   }
   room.quotes=room.quotes?.filter(q=>!assets.some(m=>m.symbol===q.symbol));
   room.theme=symbol;room.themeUntil=(room.tick||0)+12;
   publish(detail,amount/100);
   clearRisk(room);sample(room,now);
  }else if(kind==="notice"){
   if(!room.coins.some(c=>c.symbol===symbol)||typeof b.text!=="string"||!b.text.trim()||b.text.length>120||/[<>]/.test(b.text)||![-.06,-.01,0,.01,.06].includes(amount))return fail("공시 내용을 확인하세요.");
   detail=b.text.trim();after=amount;publish(detail,amount);
  }else if(kind==="cancelPlan"){
   const plan=room.plans?.find(x=>!x.done&&x.id===b.plan);
   if(!plan)return fail("종료된 일정입니다.",409);
   symbol=plan.symbol;before=plan.at;room.plans=room.plans!.filter(x=>x!==plan);
   publish((plan.kind==="list"?"상장":"상폐")+" 예정 취소");
  }else if(kind==="list"||kind==="delist"){
   const plans=room.plans??=[],active=room.coins.some(c=>c.symbol===symbol);
   if(!Number.isInteger(b.minutes)||b.minutes<1||b.minutes>1440||plans.some(x=>!x.done&&x.kind===kind)||
    (kind==="list"?active||!catalog.includes(symbol)||room.retired?.includes(symbol)||room.coins.length>=36:
     !active||protectedAsset(symbol)))return fail("종목 또는 기존 예약을 확인하세요.");
   after=now+b.minutes*60000;
   if(room.endsAt&&after>=room.endsAt)return fail("경기 종료 전으로 예약하세요.");
   plans.push({reason:kind==="delist"?delistReason:undefined,id:rand(8),symbol,kind,announced:now,due:(room.tick||0)+b.minutes*60000/interval(room),at:after});
   publish((kind==="list"?"상장 예정":"상폐 예정 · 매도 가능 · "+delistReason)+" · "+new Date(after+32400000).toISOString().slice(0,19).replace("T"," ")+" KST (유휴 시 연기)");
  }else return fail("지원하지 않는 작업입니다.");
  room.controlVersion=b.version+1;
  log.unshift({id:requestId,actor:actor.userId,code:room.code,at:now,kind,symbol,before,after,detail,moves,total:0,quantity:0});
  log.length=Math.min(100,log.length);
  await this.persist(room);
  return json({ok:true});
 }
 private async operate(room:Room,actor:Identity,b:{kind:string;symbol:string;amount:number;requestId:string;round:number}){
  const {kind,symbol,amount,requestId}=b,now=Date.now();
  const coin=room.coins.find(c=>c.symbol===symbol);
  if(room.status!=="running"||b.round!==room.startedAt)return fail("진행 중인 거래소를 확인하세요.",409);
  if(!coin||!["buy","sell","shift"].includes(kind)||!Number.isFinite(amount)||typeof requestId!=="string"||!requestId||requestId.length>64)return fail("운영 요청 오류");
  const log=room.audit??=[];
  if(log.some(x=>x.id===requestId)||now-(log[0]?.at||0)<750)return fail("중복 요청 또는 너무 빠른 변경입니다.",409);
  const before=coin.price;
  let total=0,quantity=0;
  if(kind==="shift"){
   if(Math.abs(amount)<.1||Math.abs(amount)>30)return fail("변동 폭은 0.1~30%입니다.");
   const next=before*(1+amount/100);
   if(!(next>=.000001&&next<=1e12))return fail("가격 범위 초과");
   coin.price=next;delete coin.mid;delete coin.imbalance;delete coin.index;coin.open??=before;coin.change=next/coin.open-1;
   coin.high=Math.max(coin.high??before,next);coin.low=Math.min(coin.low??before,next);
   clearRisk(room,symbol);
   delete coin.pool;delete coin.depth;delete coin.futuresDepth;
   if(room.quotes)room.quotes=room.quotes.filter(q=>q.symbol!==symbol);
   const id="sim-"+rand(8);
   const stories=amount>0?["기술 협력 발표에 매수 관심 확대","신규 결제망 도입 기대에 수요 증가","네트워크 개선 소식에 투자심리 회복","생태계 지원 계획 공개로 강세"]:
    ["출시 지연 우려에 투심 위축","네트워크 점검 장기화로 매도 압력","시장 유동성 경고에 위험 회피 확산","제휴 일정 재검토 소식에 약세"];
   room.events.unshift({id,t:now,text:"[모의 공시] "+symbol+" · "+stories[Math.floor(Math.random()*stories.length)],sentiment:amount>0?"positive":"negative",impact:amount/100});
   room.events.length=Math.min(room.events.length,20);
   room.reaction={id,symbol,at:now,direction:Math.sign(amount),remaining:8};
   sample(room,now);
  }else{
   if(!Number.isSafeInteger(amount)||amount<10000||amount>100000000000)return fail("주문 규모는 1만~1천억 원입니다.");
   // A finite, single-use counterparty. No funds enter the owner's wallet.
   const id="market-maker",size=amount/before;
   const maker:Player={userId:id,username:"AI 심해 대왕고래",cash:amount*1.2,holdings:{[symbol]:size},joinedAt:now,trades:0};
   const sweep:LimitOrder={id:rand(8),userId:id,symbol,side:kind==="buy"?"buy":"sell",quantity:size,remaining:size,price:before*(kind==="buy"?1.1:.9),createdAt:now+1};
   room.players[id]=maker;room.orders.push(sweep);
   total=await this.matchOrders(room,false,sweep,symbol);
   quantity=size-sweep.remaining;
   delete room.players[id];if(room.playerFills)delete room.playerFills[id];
   room.orders=room.orders.filter(o=>o!==sweep);
   if(!(total>0&&quantity>0))return fail("현재 체결 가능한 호가가 없습니다.",409);
  }
  if(!Number.isFinite(total+quantity)||!(coin.price>=.000001&&coin.price<=1e12))return fail("가격 범위 초과");
  const entry={id:requestId,actor:actor.userId,at:now,code:room.code,symbol,kind,before,after:coin.price,total,quantity};
  log.unshift(entry);log.length=Math.min(log.length,100);
  const flows=room.flows??=[];
  const key="whale-"+symbol+"-"+kind+"-"+Math.floor(now/10000);
  const recent=log.filter(x=>x.symbol===symbol&&x.kind===kind&&Math.floor(x.at/10000)===Math.floor(now/10000));
  const won=recent.reduce((v,x)=>v+x.total,0),units=recent.reduce((v,x)=>v+x.quantity,0);
  const fmt=(n:number)=>n.toLocaleString("ko-KR",{maximumFractionDigits:8});
  const impact=coin.price/before-1;
  const text=symbol+" · "+(kind==="shift"?"세력 영향 · 모의 시세 조정 "+(amount>0?"+":"")+amount+"% → "+fmt(coin.price)+"원":"AI 심해 대왕고래 등장 · "+(kind==="buy"?"대량 매수":"대량 매도")+" 약 "+fmt(Math.round(won))+"원 · 평균 "+fmt(won/units)+"원"+(recent.length>1?" ("+recent.length+"건 합산)":""));
  if(kind!=="shift")room.flows=[{id:key,text,t:now,impact,sentiment:(kind==="buy"||kind==="shift"&&amount>0)?"positive" as const:"negative" as const},...flows.filter(f=>f.id!==key)].slice(0,40);
  await this.persist(room);
  for(const ws of this.watchers)try{ws.send(JSON.stringify({settled:true,round:room.startedAt}))}catch{}
  return json({room:await this.publicRoom(room,actor.userId),notice:text});
 }
 async matchOrders(room:Room,matchMarket=true,sweep?:LimitOrder,only?:string){
  // Price-time match against the same resting quantities published to clients.
  let sweepTotal=0,executions=0;

  const opening:LimitOrder[]=[];
  const symbols=new Set(room.orders.map(o=>o.symbol));
  for(const coin of room.coins){
   if((only&&coin.symbol!==only)||!symbols.has(coin.symbol)||(!room.quotes&&!sweep&&!matchMarket))continue;
   coin.pool??=spotPool(room,coin);

   opening.push(...coin.pool);
  }
  if(matchMarket)for(const o of room.orders){
   const coin=room.coins.find(c=>c.symbol===o.symbol);
   if(coin&&(o.stop||o.take)&&triggered(o,coin.price)){
    o.automatic=true;delete o.stop;delete o.take;o.price=0;o.createdAt=Date.now()+1;
   }
  }
  // Match player limit orders first, honoring best price and resting-order time.
  const book=[...room.orders.filter(o=>!o.stop&&!o.take),...(room.quotes||[]),...opening];
  const buys=()=>book.filter(o=>o.side==="buy"&&o.remaining>1e-10).sort((a,b)=>b.price-a.price||a.createdAt-b.createdAt);
  const sells=()=>book.filter(o=>o.side==="sell"&&o.remaining>1e-10).sort((a,b)=>a.price-b.price||a.createdAt-b.createdAt);
  let matched=true;
  while(matched){
   matched=false;
   const resting=sells();
   outer: for(const buy of buys()){
    for(const sell of resting){
     if(only&&buy!==sweep&&sell!==sweep)continue;
     if((buy===sweep&&sell.price===0)||buy.symbol!==sell.symbol||buy.userId===sell.userId||buy.price+1e-10<sell.price)continue;
     if(room.bots?.[buy.userId]&&room.bots?.[sell.userId])continue;
     if(!room.players[buy.userId]&&!room.players[sell.userId])continue;
     const maker=sell.price===0||sell===sweep?buy:buy===sweep?sell:buy.createdAt<=sell.createdAt?buy:sell;
     const c=room.coins.find(x=>x.symbol===buy.symbol);
     if(!c)continue;
     const amount=fillSpot(room,c,buy,sell,maker,Math.min(buy.remaining,sell.remaining),Date.now());
     if(!amount)continue;
     executions++;
     if(buy===sweep||sell===sweep)sweepTotal+=amount;
     matched=true;break outer;
    }
   }
  }
  room.orders=room.orders.filter(o=>o.remaining>1e-10);
  room.fills=room.fills.slice(0,100);
  if(executions){
   clearRisk(room,only);
   if(!matchMarket&&room.history)sample(room,Date.now());
  }
  return sweepTotal;
 }
 private recentBreadth(room:Room){
  let up=0,down=0,count=0;
  for(const c of room.coins){
   const rows=room.bars?.[c.symbol+"/10"];
   if(!rows||rows.length<6)continue;
   const first=rows[rows.length-6][1];
   if(!(first>0))continue;
   count++;up+=+(c.price>first);down+=+(c.price<first);
  }
  return {up,down,count,minutes:room.season?Math.max(0,Math.floor(((room.tick||0)-room.season.start)*interval(room)/60000)):null};
 }
 async publicRoom(room:Room,userId:string){const p=room.players[userId];for(const player of Object.values(room.players)){player.avgCost??=Object.fromEntries(Object.entries(player.holdings).map(([sym])=>[sym,room.coins.find(c=>c.symbol===sym)?.price||0]));player.realizedPnl??=0;}const leaderboard=table(room);
 if(p&&room.status!=="finished")this.seenUntil.set(userId,Date.now()+18000);
 return {launch:launchView(room),online:this.onlineNames(room),chat:room.chat||[],publicMarket:!!room.publicMarket,fundingIn:480-(room.fundingSeconds||0),plans:(room.plans||[]).map(x=>({...x,name:assetNames[x.symbol],at:x.done?x.at:Math.max(x.at,Date.now()+Math.max(0,x.due-(room.tick||0)-1)*interval(room))})),retired:room.retired||[],serverTime:Date.now(),archiveFull:room.archiveFull,flows:(room.flows||[]).map(f=>({...f,text:f.text.replace("익명 초대형 고래","AI 심해 대왕고래")})),agents:Object.keys(room.bots||{}).length,revision:room.revision,awards:room.status==="finished"?awards(leaderboard):[],regime:room.regime,marketPhase:room.season?.phase,theme:room.theme,quotes:room.status==="running"?room.quotes?.filter(o=>o.remaining>1e-10).map(({symbol,price,side,remaining})=>({symbol,price,side,remaining})):[],code:room.code,hostId:room.operator===room.hostId&&userId!==room.operator?"":room.hostId,operator:room.operator===userId,status:room.status,deleteAt:room.deleteAt,stopped:room.stopped,createdAt:room.createdAt,startedAt:room.startedAt,endsAt:room.endsAt,history:room.history.slice(-240),events:room.events,books:room.status==="running"?room.coins.map(c=>visibleBook(room,c)):[],coins:room.coins.map(({pool,futuresDepth,mid,trendBase,previousSpot,imbalance,impulseAt,speculative,debutTick,auctionMid,...c})=>({...c,sector:sector(c.symbol),scheduled:room.plans?.some(x=>!x.done&&x.kind==="delist"&&x.symbol===c.symbol),warning:room.review===c.symbol,open:c.open??c.price,high:c.high??c.price,low:c.low??c.price,volume:c.volume||0,tickTrades:c.tickTrades||0})),settings:{...room.settings,feeBps:room.publicMarket?10:room.settings.feeBps,maxLeverage:100,maxPlayers:room.publicMarket?30:capacity(room.settings.maxPlayers)},players:members(room).map(x=>({username:x.username,wear:x.styles?.wear,joinedAt:x.joinedAt,trades:x.trades})),marketSummary:{recent:this.recentBreadth(room),totalVolume:room.coins.reduce((sum,c)=>sum+(c.volume||0)+(c.activity?.[5]||0),0),activeAssets:room.coins.filter(c=>(c.volume||0)>0).length,advancers:room.coins.filter(c=>c.change>0).length,decliners:room.coins.filter(c=>c.change<0).length,marketChange:room.coins.reduce((sum,c)=>sum+c.change,0)/Math.max(1,room.coins.length)*100},orders:room.orders.filter(o=>!o.stop&&!o.take&&o.price>0).map(o=>({id:o.id,symbol:o.symbol,side:o.side,price:o.price,remaining:o.remaining,createdAt:o.createdAt})),fills:room.fills.slice(0,30).map(f=>f.userId===room.operator?{...tape(f),username:"AI 심해 대왕고래"}:tape(f)),city:cityView(room,userId),economy:room.publicMarket?marketView(room,userId):undefined,me:p?{crossDue:p.crossDue,crossRisk:p.positions?.some(x=>x.cross)?poolRisk(room,p):undefined,ecoMark:p.ecoMark,port:p.port,styles:p.styles,prices:room.publicMarket?costs:undefined,flights:p.flights,spotResults:spotResults(p,room.playerFills?.[userId]||room.fills.filter(f=>f.userId===userId)),contractResults:contractResults(p),entries:p.entries||[],buyFees:p.buyFees||{},fundingLog:p.fundingLog||[],out:!!p.out,retries:p.retries||0,fees:p.fees||0,positions:groupedPositions(p,room.coins,room),settlements:p.settlements||[],cash:p.cash,contracts:(room.contracts||[]).filter(o=>o.owner===userId),availableCash:Math.max(0,p.cash-reservedContracts(room,userId)-room.orders.filter(o=>o.userId===userId&&o.side==="buy").reduce((sum,o)=>sum+o.price*o.remaining*(1+rate(room)),0)),availableHoldings:Object.fromEntries(Object.entries(p.holdings).map(([symbol,qty])=>[symbol,Math.max(0,qty-room.orders.filter(o=>o.userId===userId&&o.side==="sell"&&o.symbol===symbol).reduce((sum,o)=>sum+o.remaining,0))])),holdings:p.holdings,avgCost:p.avgCost||{},performanceHistory:[{t:Math.max(p.joinedAt,room.startedAt),value:room.settings.startingCash},...(room.playerHistory||[]).filter(x=>x.t>=Math.max(p.joinedAt,room.startedAt)).map(x=>({t:x.t,value:x.values[userId]??room.settings.startingCash})),{t:room.status==="finished"?(room.history.at(-1)?.t||Date.now()):Date.now(),value:equity(p,room.coins)}],realizedPnl:p.realizedPnl||0,unrealizedPnl:Object.entries(p.holdings).reduce((s,[sym,q])=>s+q*((room.coins.find(c=>c.symbol===sym)?.price||0)-(p.avgCost?.[sym]||0)),0)+marked(p,room.coins).reduce((sum,m)=>sum+m.pnl,0),fillCount:(room.playerFills?.[userId]||room.fills.filter(f=>f.userId===userId)).length,recentFills:(room.playerFills?.[userId]||room.fills.filter(f=>f.userId===userId)).slice(0,20).map(f=>({order:f.order,basis:f.basis,fee:f.fee,entryFee:f.entryFee,symbol:f.symbol,side:f.side,price:f.price,quantity:f.quantity,total:f.total,at:f.at})),trades:p.trades,total:equity(p,room.coins),orders:room.orders.filter(o=>o.userId===userId).map(o=>({stop:o.stop,take:o.take,id:o.id,symbol:o.symbol,side:o.side,price:o.price,remaining:o.remaining,createdAt:o.createdAt}))}:null,leaderboard};}
}



// Public simulation. Quotes are KRW per whole unit. Open buys are held in escrow,
// not spendable cash. Sell orders lock units without removing their valuation.
const products:[string,string,string,number,number,number][]=[
 ["WTI","원유","배럴",102000,.006,125],["GAS","천연가스","MMBtu",5100,.009,800],
 ["XAU","금","트로이온스",4600000,.002,10],["XAG","은","트로이온스",53000,.005,250],
 ["CU","구리","kg",14200,.005,1200],["LI","탄산리튬","kg",17300,.008,260],
 ["ND","산화네오디뮴","kg",94000,.007,50],["USD","미국 달러","USD",1410,.0015,40000],
 ["JPY","일본 엔","100엔 묶음",923,.002,15000],["EUR","유로","EUR",1590,.0018,20000]
];
const sites:[string,number,string][]=[
 ["해오름 정유",3200000,"원유 정제 마진 · 수출 환율"],["바다로 운송",1250000,"유가 · 가스 운송비"],
 ["청람 배터리",2100000,"리튬 · 희토류 · 엔화 부품"],["은하 광산",4800000,"금 · 은 · 구리 판매와 연료비"],
 ["하늘항 호텔",2850000,"유럽 관광 수요 · 냉난방비"],["역세권 원룸",1500000,"주거 · 낮은 공실 위험"],
 ["강변 상가",3600000,"상업 · 소비 경기에 민감"],["항만 물류센터",7200000,"산업 · 수출 경기와 연료비"]
];
type Depth=[number,number][];
type EconMarket={seq:number;cycle:number;demand:number;interest:number;event:string;offers:number[];
 quotes:{price:number;ref:number;history:number[];ask:Depth;bid:Depth;volume:number}[]};
type EOrder={id:number;i:number;buy:boolean;limit:number;left:number;held:number;gross:number};
type Site={complex?:number;land?:boolean;custom?:boolean;levy?:number;lastTax?:number;wear?:number;metro?:boolean;built?:boolean;lot?:number;ask?:number;debt:number;factor:number;i:number;basis:number;value:number;fund:number;policy:number;vacancy:number;income:number;cost:number;net:number;due:number};
type TaxSlip={at:number;cycle:number;lot:number;kind:string;bill:number;paid:number;due:number;before:number;after:number;gross:number};
function taxSlip(p:Player,e:EconMarket,lot:number,kind:string,bill:number,paid:number,before:number,gross=0){
 if(!p.port||p.userId.startsWith("@"))return;
 const rows=p.port.taxes??=[];
 rows.unshift({at:Date.now(),cycle:e.cycle,lot,kind,bill,paid,due:lot?0:p.port.taxDue||0,before,after:p.cash,gross});
 rows.length=Math.min(rows.length,60)
}
type RentReceipt={lot:number;cycle:number;at:number;kind:string;cash:number;income:number;cost:number;short:number};
function rentReceipt(e:EconMarket,p:Player,lot:number,kind:string,cash=0,income=0,cost=0,short=0){
 if(!p.port||p.userId.startsWith("@"))return;
 const rows=p.port.rents??=[];
 rows.unshift({lot,cycle:e.cycle,at:Date.now(),kind,cash,income,cost,short});
 // Keep a full hour for ordinary portfolios. Expose the cut boundary on larger ones.
 if(p.port.rentCut==null)p.port.rentCut=rows.length===241?rows[240].cycle:-1;
 const cap=Math.min(720,Math.max(240,p.port.sites.length*40));
 if(rows.length>cap){p.port.rentCut=rows[cap].cycle;rows.length=cap}
}
function rawLand(r:Room,n:number){
 const c=r.city!;
 if(!c.plots||n<145||n>=c.next||metroZone(c,n)>=0||c.vacant?.[n]||lotOwner(r,n)||
    c.investor?.lots.includes(n)||Object.values(c.sleep).some(v=>v.includes(n)))return;
 const block=c.blocks?.[n];
 if(block&&(block.sale||block.build||block.lease||block.store||block.family))return;
 const zone=district(c,n),factor=(.8+.04*zone)*1120;
 return {factor,value:Math.round(r.economy!.offers[5]*factor*(c.growth?.[zone]||1)),area:Math.round(factor*.5)}
}

type Portfolio={rentCut?:number;taxes?:TaxSlip[];rents?:RentReceipt[];taxDue?:number;taxPaid?:number;taxClock?:number;taxFloat?:number;routeUntil?:number;meals?:number;saving?:{principal:number;due:number;interest:number};seq:number;units:number[];basis:number[];orders:EOrder[];sites:Site[];log:(string|number)[][]};
const portfolio=():Portfolio=>({seq:0,units:products.map(()=>0),basis:products.map(()=>0),orders:[],sites:[],log:[]});
function quoteBook(ref:number,i:number){
 const side=(dir:number):Depth=>[1,2,3,4,5].map(n=>[Math.max(1,ref+dir*Math.ceil(ref*(i>=7?.00035:.001)*n)),Math.ceil(products[i][5]*n*(.7+Math.random()*.6))]);
 return {ask:side(1),bid:side(-1)}
}
function economy():EconMarket{
 return {seq:0,cycle:0,demand:1,interest:.035,event:"모의 경제 · 시장 개장",offers:sites.map(s=>s[1]),quotes:products.map((s,i)=>({price:s[3],ref:s[3],history:[s[3]],volume:0,...quoteBook(s[3],i)}))}
}
const ecoValue=(a:Portfolio,e:EconMarket)=>(a.saving?.principal||0)-(a.taxDue||0)+a.orders.reduce((v,o)=>v+o.held,0)+a.units.reduce((v,q,i)=>v+q*e.quotes[i].ref,0)+a.sites.reduce((v,s)=>v+s.fund+s.value-s.debt,0);
function ecoLog(a:Portfolio,...data:(number|string)[]){a.log.unshift([Date.now(),...data]);a.log.length=Math.min(40,a.log.length)}
const ecoFee=(gross:number)=>Math.ceil(gross/1000);
function releaseEco(p:Player,o:EOrder){
 if(o.held)flightTransfer(p,BigInt(o.held)*100n);
 p.port!.orders=p.port!.orders.filter(x=>x!==o)
}
type EcoLevel={row:[number,number];maker?:Player;order?:EOrder}
function levels(r:Room,e:EconMarket,id:string,i:number,buy:boolean){
 const book:EcoLevel[]=(buy?e.quotes[i].ask:e.quotes[i].bid).map(row=>({row}));
 for(const maker of Object.values(r.players)){
  if(maker.out||maker.userId===id||maker.userId===r.operator)continue;
  for(const order of maker.port?.orders||[])if(order.i===i&&order.buy!==buy&&order.left&&order.limit)
   book.push({row:[order.limit,order.left],maker,order})
 }
 return book.sort((a,b)=>(buy?1:-1)*(a.row[0]-b.row[0])||(a.order?.id??Infinity)-(b.order?.id??Infinity))
}
function marketView(r:Room,id:string){
 const e=r.economy??=economy();
 return {...e,quotes:e.quotes.map((q,i)=>{
  const side=(buy:boolean):Depth=>{
   const rows:Depth=[];
   for(const {row:[v,n]} of levels(r,e,id,i,buy)){
    if(!n)continue;
    const last=rows.at(-1);
    if(last&&last[0]===v)last[1]+=n;else rows.push([v,n])
   }
   return rows
  };
  return {...q,ask:side(true),bid:side(false)}
 })}
}
function postFill(p:Player,o:EOrder,count:number,amount:number){
 const a=p.port!,i=o.i;
 if(count){
  const fee=ecoFee(o.gross+amount)-ecoFee(o.gross);o.gross+=amount;
  if(o.buy){
   o.held-=amount+fee;
   a.basis[i]=(a.units[i]*a.basis[i]+amount+fee)/(a.units[i]+count);a.units[i]+=count
  }else{
   a.units[i]-=count;flightTransfer(p,BigInt(amount-fee)*100n)
  }
  p.lastFill=Date.now();
  ecoLog(a,products[i][1],o.buy?"매수":"매도",amount,count,fee,o.buy?0:amount-fee-count*a.basis[i]);
  if(!a.units[i])a.basis[i]=0
 }
 if(!o.left||!o.limit)releaseEco(p,o);
}
function executeEco(p:Player,e:EconMarket,o:EOrder,book?:EcoLevel[]){
 const q=e.quotes[o.i];
 let amount=0,count=0;
 for(const {row,maker,order} of book??(o.buy?q.ask:q.bid).map((row):EcoLevel=>({row}))){
  const price=row[0];
  if(!o.left||o.limit&&(o.buy?price>o.limit:price<o.limit))break;
  const n=Math.min(o.left,row[1]);if(!n)continue;
  row[1]-=n;o.left-=n;amount+=price*n;count+=n;q.price=price;q.volume+=n;
  if(maker&&order){
   order.left-=n;postFill(maker,order,n,n*price);maker.port!.seq++
  }
 }
 postFill(p,o,count,amount);return count
}
function creditRate(s:Site){return s.net<0||s.vacancy>.5?.10:s.fund-s.debt<s.value*.02?.15:.2}
function ecoAction(p:Player,e:EconMarket,b:any,free:number,r:Room){
 const a=p.port??portfolio(),i=b.i;
 if(p.out||b.seq!==a.seq||b.attempt!==(p.retries||0)||b.cycle!==e.cycle)return "계좌 또는 시세가 변경됐습니다. 다시 확인하세요.";
 if(!Number.isInteger(i)||i<0)return "대상을 확인하세요.";
 const debit=(n:number)=>Number.isSafeInteger(n)&&n>0&&n<=free&&flightTransfer(p,-BigInt(n)*100n);
 if(b.action==="deposit"){
  const n=b.qty,k=b.term;
  if(a.saving||![20,60,120].includes(k)||!Number.isSafeInteger(n)||n<10000||n>1e8||!debit(n))return "한 계좌당 1건 · 1만~1억 원, 사용 가능 잔액 확인";
  a.saving={principal:n,due:e.cycle+k,interest:Math.floor(n*e.interest*k/480*(k===120?1.1:1))};
  ecoLog(a,"한빛은행","예치",n)
 }else if(b.action==="redeem"&&a.saving){
  const n=a.saving.principal;cashMove(p,n);delete a.saving;ecoLog(a,"한빛은행","중도 해지 · 원금 반환",n)
 }else if(b.action==="cancel"){
  const o=a.orders.find(o=>o.id===i);if(!o)return "이미 처리된 주문입니다.";
  releaseEco(p,o);ecoLog(a,products[o.i][1],"잔량 취소",o.held,o.left)
 }else if(b.action==="buy"||b.action==="sell"){
  const buy=b.action==="buy",q=e.quotes[i],qty=b.qty,limit=b.limit;
  if(!q||!Number.isSafeInteger(qty)||qty<1||qty>1000000||!Number.isSafeInteger(limit)||limit<0||limit>1e9||limit&&Math.abs(limit/q.ref-1)>.8||a.orders.length>=12)return "정수 수량 1~100만, 지정가 기준 시세 ±80%, 미체결 최대 12건입니다.";
  if(!buy&&qty>a.units[i]-a.orders.reduce((v,o)=>v+(!o.buy&&o.i===i?o.left:0),0))return "매도 가능 수량 부족";
  let left=qty,gross=0;
  const book=levels(r,e,p.userId,i,buy);
  for(const {row:[price,size]} of book){const n=Math.min(left,size);gross+=n*price;left-=n}
  if(!limit&&!gross)return "호가 소진 · 다음 시세를 기다려 주세요.";
  if(limit)gross=limit*qty;
  const held=buy?gross+ecoFee(gross):0;
  if(held&&!debit(held))return "주문 가능 원화 부족";
  const o={i,id:++e.seq,limit,buy,left:qty,held,gross:0};
  p.port=a;a.orders.push(o);executeEco(p,e,o,book);
  if(o.left)ecoLog(a,products[i][1],limit?"지정가 대기":"잔량 취소",o.held,o.left)
 }else{
  const item=sites[i],s=a.sites.find(x=>x.i===i&&(i<5||x.lot===b.lot));if(!item)return "없는 매물입니다.";
  const factor=i<5?1:[.82,1,1.22][(i+Math.floor(e.cycle/20))%3],price=Math.round(e.offers[i]*factor),fund=Math.ceil(price*.05);
  if(b.action==="take"){
   if(i>=5)return "도시 지도에서 매물을 선택하세요.";
   if(s||!debit(price+fund))return "이미 보유 중이거나 운영금 포함 잔액 부족";
   a.sites.push({i,debt:0,factor,value:price,basis:price,fund,policy:0,vacancy:0,income:0,cost:0,net:0,due:e.cycle+20});
   ecoLog(a,item[0],"인수 및 운영금",price+fund)
  }else if(!s)return "미보유 매물입니다.";
  else if(s.land&&b.action!=="fund")return "빈 토지는 재건축 메뉴를 이용하세요.";
  else if(b.action==="sellSite"){
   if(s.ask)return "매물 등록을 먼저 취소하세요.";
   if(s.land)return "토지는 재건축 후 건물과 함께 매각하세요.";
   if(s.lot)preserveShell(r.city!,s);
   const paid=Math.max(0,Math.floor(s.value*.98)+s.fund-s.debt);
   flightTransfer(p,BigInt(paid)*100n);a.sites=a.sites.filter(x=>x!==s);ecoLog(a,item[0],"매각 · 운영금 포함",paid)
  }else if(b.action==="policy"&&[-1,0,1].includes(b.policy)){s.policy=b.policy;ecoLog(a,item[0],"가격 정책 변경",0)}
  else if(b.action==="borrow"||b.action==="repay"){
   const n=b.qty,borrow=b.action==="borrow";
   if(!Number.isSafeInteger(n)||n<1||(borrow?s.debt+n>Math.floor(s.value*creditRate(s))||s.fund+n>(s.metro?1e12:1e10):n>Math.min(s.fund,s.debt)))return "담보 한도 또는 상환 가능액을 확인하세요.";
   s.debt+=borrow?n:-n;s.fund+=borrow?n:-n;
   ecoLog(a,item[0],borrow?"운영 대출":"원금 상환",n)
  }
  else if(b.action==="fund"||b.action==="draw"){
   const n=b.qty,draw=b.action==="draw";
   if(!Number.isSafeInteger(n)||n<1||n>(s.metro?1e11:1e9)||(draw?n>s.fund-s.debt:s.fund+n>(s.metro?1e12:1e10)||!debit(n)))return "운영금 또는 잔액 확인 필요";
   if(draw)flightTransfer(p,BigInt(n)*100n);
   s.fund+=draw?-n:n;ecoLog(a,item[0],draw?"운영금 회수":"운영금 투입",n)
  }else return "잘못된 관리 요청";
 }
 a.seq++;p.port=a;return ""
}
function advanceEconomy(room:Room){
 if(!room.publicMarket||room.status!=="running")return;
 migrateCity(room);
 const e=room.economy??=economy(),rand=()=>Math.random()*2-1,clip=(v:number,l:number,h:number)=>Math.max(l,Math.min(h,v));
 e.cycle++;
 e.demand=clip(e.demand*.97+.03+rand()*.015+(room.regime==="bull"?.0008:room.regime==="bear"?-.0008:0),.68,1.32);
 e.interest=clip(e.interest*.99+.00035+rand()*.0006,.01,.09);
 const shock=Math.random()<.045?Math.floor(Math.random()*10):-1,move=rand()<0?-.035:.035;
 if(shock>=0)e.event="모의 · "+products[shock][1]+(move>0?" 수요 급증":" 공급 확대")+" · "+e.cycle+"회차";
 const usd=rand();
 e.quotes.forEach((q,i)=>{
  const flow=clip(q.price/q.ref-1,-.01,.01)*.22,vol=products[i][4];
  q.ref=q.price=Math.round(clip(q.ref*(1+vol*(rand()+.24*(i<7?e.demand-1:usd))+(shock===i?move:0)+flow),products[i][3]*.2,products[i][3]*5));
  q.history.push(q.price);if(q.history.length>60)q.history.shift();
  Object.assign(q,quoteBook(q.ref,i))
 });
 const players=Object.values(room.players).filter(p=>p.port&&!p.out).concat(firms64(room));
 if(e.cycle%20===0&&room.city?.growth){
  const c=room.city,activity=Array(6).fill(0);
  for(const [id,b] of Object.entries(c.blocks||{})){
   const z=district(c,+id);
   if(b.store&&!b.store.closed&&b.store.stock)activity[z]+=2;
   if(b.lease?.tenant||b.family)activity[z]++;
  }
  c.growth=c.growth!.map((g,z)=>g*.9+.1*clip(1+Math.min(.16,activity[z]*.008)+((c.purchase?.[z]??1)-1)*.32+((c.zones?.[z].flow||1)-1)*.18,.84,1.22))
 }
 const queue=players.flatMap(p=>p.port!.orders.map(o=>({o,p})));
 queue.sort(({o:a},{o:b})=>a.i-b.i||Number(a.buy)-Number(b.buy)||(a.buy?b.limit-a.limit:a.limit-b.limit)||a.id-b.id);
 for(const {o,p} of queue)executeEco(p,e,o);
 const k=e.quotes.map((q,i)=>q.ref/products[i][3]-1);
 const [oil,gas,gold,silver,cu,li,nd,dollar,yen,euro]=k;
 const spread=[.35*oil+.18*dollar,-.5*oil-.16*gas,-.25*li-.22*nd-.18*yen+.12*dollar,.25*gold+.2*silver+.28*cu-.22*oil,.28*euro-.22*gas,0,0,.14*dollar-.1*oil];
 const baseVac=[0,0,0,0,0,.05,.14,.1];
 e.offers=sites.map((item,i)=>Math.round(item[1]*clip(1+(e.demand-1)*(i===5?.25:.6)+.36*spread[i]-(e.interest-.035)*(i>=5?4:1),.35,2.4)));
 for(const [id,s] of Object.entries(room.city?.vacant||{})){
  s.value=Math.round(e.offers[s.i]*s.factor*(s.metro?(room.city?.growth?.[district(room.city,+id)]||1)*(1-(s.wear||0)):1))
 }
 for(const p of players){
  const a=p.port!;
  if(a.saving&&a.saving.due<=e.cycle){
   const d=a.saving;delete a.saving;cashMove(p,d.principal+d.interest);
   a.seq++;ecoLog(a,"한빛은행","만기 원리금 · 이자 "+d.interest.toLocaleString("ko-KR")+"원",d.principal+d.interest)
  }
  // Accrue per active cycle. The obligation stays with the owner even after sale.
  if(a.taxFloat||a.taxDue||a.sites.some(x=>x.lot)){
   const due=a.taxClock=(a.taxClock||0)+1;
   for(const x of a.sites)if(x.lot){
    const amount=levy64(x.value,x.i)/240;
    a.taxFloat=(a.taxFloat||0)+amount;x.levy=(x.levy||0)+amount;
    if(due>=20){x.lastTax=Math.round(x.levy);x.levy=0;if(x.lastTax)rentReceipt(e,p,x.lot,"보유세",0,0,x.lastTax)}
   }
   if(due>=20){
    a.taxClock=0;
    const bill=Math.round(a.taxFloat||0);
    a.taxFloat=0;a.taxDue=(a.taxDue||0)+bill;
    const before=p.cash;let pay=Math.min(a.taxDue,Math.floor(townCash(room,p)));
    if(pay&&cashMove(p,-pay)){a.taxDue-=pay;a.taxPaid=(a.taxPaid||0)+pay}else pay=0;
    if(bill||pay||a.taxDue)taxSlip(p,e,0,"보유세",bill,pay,before);
    if(bill||pay)ecoLog(a,"한빛시","보유세 부과 "+bill.toLocaleString("ko-KR")+"원 · 미납 "+a.taxDue.toLocaleString("ko-KR")+"원",-pay)
   }
  }
  for(const s of [...a.sites]){
   const i=s.i;
   if(s.metro&&!s.land&&s.due<=e.cycle)s.wear=Math.min(.18,(s.wear||0)+.00025);
   s.value=Math.round(e.offers[i]*s.factor*(s.metro?(room.city?.growth?.[district(room.city,s.lot!)]||1)*(1-(s.wear||0)):1));
   if(s.lot&&!s.metro&&s.factor<100&&s.ask){delete s.ask;room.city!.rev++;ecoLog(a,"HB-"+s.lot,"종전 소액권 등록 해제",0)}
   if(s.ask&&(s.ask<s.value*.98||s.ask>s.value*1.25)){delete s.ask;room.city!.rev++;ecoLog(a,"HB-"+s.lot,"시세 범위 이탈 · 등록 취소",0)}
   if(s.debt>0&&s.value*.98+s.fund<=s.debt){
    if(s.lot){if(!room.city!.blocks?.[s.lot]?.build)preserveShell(room.city!,s);clearBlock(room,s.lot);room.city!.rev++}a.sites=a.sites.filter(x=>x!==s);ecoLog(a,sites[i][0],"담보 부족 · 청산",0);continue
   }
   if(s.land){if(s.due<=e.cycle)s.due=e.cycle+20;continue}
   if(s.due>e.cycle)continue;
   s.due+=20;
   const property=i>=5,base=sites[i][1]*s.factor,d=e.demand-1;
   s.vacancy=clip(baseVac[i]-(s.metro?((room.city?.growth?.[district(room.city,s.lot!)]||1)-1)*.4:(s.factor-1)*.2)+s.policy*.095-(s.metro&&s.lot?((room.city?.purchase?.[district(room.city,s.lot)]??1)-1)*.24:0)-d*.55+rand()*.09,0,.95);
   const gross=base*(s.complex===1?.006:s.complex===2?.0057:property?.005:.012);
   if(s.complex){
    const traffic=room.city?.zones?.[district(room.city,s.lot!)]?.flow??1;
    s.vacancy=clip(s.vacancy+(1-traffic)*(s.complex===1?.54:.18),0,.95)
   }
   const sales=[oil*.85,0,dollar*.12,gold*.25+silver*.2+cu*.28,euro*.28,0,0,dollar*.14][i];
   s.income=Math.round(gross*clip(1+sales+d*(property?.3:.62)+rand()*.09,.1,3)*(1+s.policy*.09)*(1-s.vacancy));
   s.cost=Math.ceil(s.debt*e.interest/12)+Math.round(gross*clip((s.complex===1?.82:s.complex===2?.81:property?.79:.95)+sales-spread[i]+(e.interest-.035)*(property?7:2)+rand()*.07,.1,4));
   if(s.lot){
    const block=room.city?.blocks?.[s.lot];
    if(block?.lease||block?.store||block?.build||block?.family){
     // An owner-operated flagship occupies at most 10bn KRW of floor area.
     // Vacancies, market risk and building expenses apply to the remaining floors.
     const localUnit=s.metro&&s.lot<=144&&!block.build;
     const mixed=localUnit||s.metro&&block.store?.floor&&!block.lease&&!block.build&&!block.family&&base>1e10;
     if(mixed){
      const share=localUnit?Math.min(.1,50000000/base):1e10/base,interest=Math.ceil(s.debt*e.interest/12);
      s.income=Math.floor(s.income*(1-share));s.vacancy*=1-share;
      s.cost=interest+Math.ceil((s.cost-interest)*(1-share)+(localUnit?3000:5000000))
     }else{
     s.income=0;s.vacancy=block.family||block.store||block.lease?.tenant?0:1;
     s.cost=Math.ceil(s.debt*e.interest/12)+Math.ceil(base*.0005);
     }
    }
   }
   const profit=s.income-s.cost;
   s.net+=profit;s.fund+=profit;
   if(s.lot)rentReceipt(e,p,s.lot,"건물",0,s.income,s.cost);
   ecoLog(a,sites[i][0],property?"임대 결산":"사업 결산",profit);
   if(s.fund<0||s.fund+s.value*.98<=s.debt){if(s.lot){if(!room.city!.blocks?.[s.lot]?.build)preserveShell(room.city!,s);clearBlock(room,s.lot);room.city!.rev++}a.sites=a.sites.filter(x=>x!==s);ecoLog(a,sites[i][0],"운영금 부족 · 폐업",0)}
  }
 }
 advanceBlocks(room,e);markTown(room);
}


// Sparse registry. Ownership lives only on the owner's Site. Inactive titles
// remain unavailable until the archived portfolio returns or is retired.
type Household={cash:number;income:number;spend:number;district:number;name:string}
type Works={goods:number;until:number;built:number;last:number}
type City={purchase?:number[];versions?:Record<number,number>;vacant?:Record<number,Shell>;firms?:Player[];agency?:Player;drops?:Record<number,{period:number;count:number}>;works?:Record<number,Works>;metro?:number;growth?:number[];plots?:number;people?:Household[];investor?:{cash:number;lots:number[]};zones?:{budget:number;flow:number;text:string}[];blocks?:Record<number,CityBlock>;next:number;rev:number;sleep:Record<string,number[]>;sales:[number,number,number][]};
function migrateCity(r:Room){
 if(!r.publicMarket)return false;
 let changed=!r.city;
 const c=r.city??={next:145,rev:1,sleep:{},sales:[]};
 for(const p of Object.values(r.players))for(const s of p.port?.sites||[]){
  if(s.i>=5&&!s.lot){s.lot=c.next++;c.rev++;changed=true}
 }
 if(!c.plots){c.plots=c.next;c.next+=12;c.rev++;changed=true}
 if(!c.metro){c.metro=c.next;c.next+=432;c.growth=Array(6).fill(1);c.rev++;changed=true}
 if(!c.people){
  c.people=Array.from({length:24},(_,k)=>({district:k%6,name:"AI "+["단비","하람","모아","보리"][Math.floor(k/6)]+" "+(k%6+1),income:0,spend:0,cash:75000+5000*k}));
  changed=true
 }
 if(!c.agency){
  r.economy??=economy();
  const a=portfolio(),agency=c.agency={userId:"@local",username:"AI 한빛상회",cash:400000000000,port:a} as Player;
  c.zones??=Array.from({length:6},()=>({budget:300000,flow:1,text:"일상 소비"}));
  for(let d=0;d<6;d++)for(const kind of [6,6,5]){
   const n=Array.from({length:24},(_,i)=>24*d+24-i).find(k=>lotSpecs(k).i===kind&&!lotOwner(r,k)&&!c.investor?.lots.includes(k)&&!Object.values(c.sleep).some(ids=>ids.includes(k))&&!c.blocks?.[k]);
   if(!n)continue;
   const {i,factor}=lotSpecs(n),value=Math.round(r.economy.offers[i]*factor);
   const fund=Math.ceil(value*.05);
   if(!cashMove(agency,-value-fund))continue;
   a.sites.push({i,factor,value,basis:value,fund,metro:true,lot:n,debt:0,policy:0,vacancy:0,income:0,cost:0,net:0,due:r.economy.cycle+20});
   const z:CityBlock=(c.blocks??={})[n]={};
   if(i===6&&!a.sites.some(v=>district(c,v.lot!)===d&&c.blocks?.[v.lot!]?.store)){
    const t=z.store={scale:1,boss:agency.userId,name:"AI 골목식당 "+(d+1),kind:d%3,stock:40,level:1,price:0,hours:12,sign:d%3,due:r.economy.cycle+20,profit:0,sales:0,cost:0,tax:0,closed:false,age:0};
    agency.cash-=40*stockPrice(r.economy,t.kind);
    staff64(agency,t,d)
   }else agencyLease64(z,i,d)
  }
  c.firms=["AI 강변주택","AI 도심개발"].map((username,i)=>({username,userId:"@firm"+i,cash:65000000000,port:portfolio()} as Player));
  c.rev++;changed=true
 }
 return changed
}
function agencyLease64(z:CityBlock,i:number,d:number){
 z.lease={deposit:i===5?90000:180000,rent:(i===5?1100:1900)+(5-d)*120,term:12,due:0,left:0,apps:[]}
}
function staff64(a:Player,t:Outlet,d:number){
 const part=d%2===0,wage=part?2600:4800;
 if(!t.job&&!t.closed&&a.cash>=wage&&cashMove(a,-wage))t.job={start:[9,8,14,12,18,15][d],hours:part?4:8,wage,part,reserve:wage,due:0,apps:[]}
}
function firms64(r:Room){return r.city?.agency?[r.city.agency,...(r.city.firms||[])]:[]}
function cityActor(r:Room,id:string){return id==="@local"?r.city?.agency:r.players[id]}
type Shell=Pick<Site,"complex"|"i"|"factor"|"wear"|"built"|"custom"|"metro"|"value">;
function preserveShell(c:City,s:Site){
 if(!s.lot||s.land||(!s.metro&&s.factor<100))return;
 const {complex,i,factor,wear,built,custom,metro,value}=s;
 (c.vacant??={})[s.lot]={complex,i,factor,wear,built,custom,metro,value};
}
function cityView(r:Room,uid:string){
 if(!r.publicMarket||!r.city)return;
 const c=r.city,owned:[number,number,number,string,boolean,number,number,number,boolean?][]=[];
 for(const p of Object.values(r.players))for(const s of p.port?.sites||[]){
  if(s.lot)owned.push([s.lot,s.i,s.factor,p.userId===r.operator?"비공개":p.username,p.userId===uid,p.userId===r.operator?0:s.ask||0,s.value,s.wear||0])
 }
 for(const firm of firms64(r))for(const s of firm.port!.sites)owned.push([s.lot!,s.i,s.factor,firm.username,false,s.ask||0,s.value,s.wear||0,true]);
 const structures:Record<number,{complex?:number;land?:boolean;custom?:boolean;built?:boolean}>={};
 for(const p of [...Object.values(r.players),...firms64(r)])for(const s of p.port?.sites||[])if(s.lot&&(s.land||s.custom||s.built))structures[s.lot]={complex:s.complex,land:s.land,custom:s.custom,built:s.built};
 const plots:Record<number,{factor:number;value:number;area:number}>={};
 if(c.plots&&c.metro){
  for(let n=145;n<c.next;n++){
   if(n===c.metro){n+=431;continue}
   const entry=rawLand(r,n);if(entry)plots[n]=entry
  }
 }
 return {rawLots:plots,structures,vacant:c.vacant,versions:c.versions,nonce:r.players[uid]?.economyNonce||0,routes:cityRoutes(r,uid),works:c.works,pulse:districtPulse(c,r.economy?.cycle||0),metro:c.metro,growth:c.growth,people:c.people,plots:c.plots,investors:c.investor?.lots||[],zones:c.zones,blocks:publicBlocks(r,uid),rev:c.rev,owned,locked:Object.values(c.sleep).flat(),sales:c.sales}
}
function metroSpec(k:number){
 const z=Math.floor(k/72),j=k%72,t=(j*37+z*19)%71;
 const landmark=j===35,unit=j%12===0;
 const i=unit?5:landmark?6:[6,6,5,7,7,5][z]===6?(t%5===0?5:6):t%4===0?6:[6,6,5,7,7,5][z];
 const floors=unit?1:landmark?36+z*3:i===7?2+t%4:5+t%12;
 const area=unit?24+t%17:floors*(landmark?960:i===7?1200+t*12:240+t*4);
 const rate=[1.52,1.23,1.05,.86,.97,.76][z]*(j%6===2?1.12:1);
 const base=Math.round(area*(unit?5600000:i===7?1570000:i===6?3950000:2620000)*rate/10000)*10000;
 return {i,floors,area,base,landmark,unit,z,factor:base/[1500000,3600000,7200000][i-5]}
}
function metroZone(c:City,n:number){return c.metro&&n>=c.metro&&n<c.metro+432?Math.floor((n-c.metro)/72):-1}
function levy64(value:number,i:number){
 const base=value*(i===5?.6:.7);
 return i===5?Math.min(base,300000000)*.001+Math.max(0,base-300000000)*.003:base*(i===6?.0025:.002)
}
function lotSpecs(n:number){
 const z=Math.floor((n-1)/24),j=(n-1)%24;
 const i=5+(j%6<3?z%3:j%3),floors=(i===7?2:5)+j%(i===7?3:6),area=floors*((i===7?950:270)+j%5*55);
 const base=Math.max(3500000000,Math.round(area*[3100000,4500000,2150000][i-5]*[1.55,1.28,1,.89,1.06,.81][z]/10000)*10000);
 return {i,floors,area,z,factor:base/[1500000,3600000,7200000][i-5]}
}
function cityTrade(r:Room,p:Player,e:EconMarket,b:any,free:number){
 const c=r.city!,n=b.lot,a=p.port??portfolio();
 if(p.out||b.attempt!==(p.retries||0)||b.seq!==a.seq||b.cycle!==e.cycle||b.rev!==c.rev||
  !Number.isSafeInteger(n)||n<1||n>=c.next||Object.values(c.sleep).some(ids=>ids.includes(n)))return "거래 조건이 바뀌었습니다. 매물과 잔고를 다시 확인하세요.";
 const block=c.blocks?.[n];
 if(c.agency?.port?.sites.some(x=>x.lot===n))return "AI 한빛상회 임대 전용 건물입니다.";
 if(block?.build||block?.family)return "공사 또는 AI 임대 기간입니다.";
 if(block?.sale)return "입찰 중입니다.";
 if(block&&((block.store?.handover||block.store?.job||block.store?.late||block.store?.chain||Object.values(c.blocks||{}).some(x=>x.store?.chain?.hq===n))&&!block.lease?.tenant||block.lease&&!block.lease.tenant))return "공고 또는 직접 운영을 종료한 후 매매하세요.";
 if(block?.lease?.tenant===p.userId)return "본인 임차 계약을 먼저 종료하세요.";
 const seller=lotOwner(r,n);
 const old=seller?.port?.sites.find(s=>s.lot===n);
 if(old?.land)return "철거한 토지는 재건축이 필요합니다.";
 if(seller&&seller.userId===r.operator)return "거래 불가";
 if(b.action==="listLot"){
  if(!old||seller!==p)return "소유자만 등록할 수 있습니다.";
  if(!Number.isSafeInteger(b.price)||b.price!==0&&(b.price<old.value*.98||b.price>old.value*1.25))return "평가액의 98~125% 내에서 등록하세요.";
  if(b.price&&!old.metro&&old.factor<100)return "종전 이용권은 재무 탭에서 반환하세요.";
  old.ask=b.price;ecoLog(a,"HB-"+n,b.price?"매물 등록":"등록 취소",b.price)
 }else{
  const mz=metroZone(c,n);
  if(seller===p)return "이미 내 소유입니다.";
  if(old&&!old.ask)return "소유자가 매물로 등록하지 않았습니다.";
  const shell=c.vacant?.[n];
  if(!old&&!shell&&n>144&&mz<0)return "분양 대상이 아닙니다. 빈 부지는 신축 메뉴를 이용하세요.";
  if(old&&!old.metro&&old.factor<100)return "종전 소액 이용권은 시장에 반환만 가능합니다.";
  const {i,factor}=old||shell||(mz>=0?metroSpec(n-c.metro!):lotSpecs(n)),value=old?.value??shell?.value??Math.round(e.offers[i]*factor*(c.growth?.[district(c,n)]||1)),price=old?.ask||value;
  const fund=Math.ceil(value*.05),paid=Math.floor(price*.98)+(old?old.fund-old.debt:0);
  if(price!==b.price||price<value*.98||price>value*1.25)return "매매가가 바뀌었습니다. 다시 확인하세요.";
  if(paid<0)return "매도자 담보가 부족합니다.";
  if(price+fund>free||!flightTransfer(p,-BigInt(price+fund)*100n))return "매입가와 초기 운영금 5%를 합친 가용 현금이 필요합니다.";
  if(seller&&old){
   const other=seller.port!;
   other.sites=other.sites.filter(s=>s!==old);
   flightTransfer(seller,BigInt(paid)*100n);
   other.seq++;ecoLog(other,"HB-"+n,"매각 · 운영금 및 대출 정산 후",paid)
  }
  if(c.investor?.lots.includes(n)){c.investor.lots=c.investor.lots.filter(x=>x!==n);c.investor.cash+=price}
  if(block?.lease)delete block.lease.renew;
  if(block?.store&&!block.lease){delete block.store.dispatch;delete block.store.quote;delete block.store.promo;block.store.boss=p.userId;block.store.profit=0;block.store.tax=0;block.store.sales=0;block.store.cost=0}
  const source=old||shell;
  if(shell)delete c.vacant![n];
  a.sites.push({metro:source?source.metro:true,wear:source?.wear,built:source?.built,custom:source?.custom,complex:source?.complex,lot:n,i,factor,basis:price,value,fund,debt:0,policy:0,vacancy:0,income:0,cost:0,net:0,due:e.cycle+20});
  c.sales.unshift([n,price,Date.now()]);c.sales.length=Math.min(32,c.sales.length);
  ecoLog(a,"HB-"+n,"매입 · 운영금 포함",price+fund)
 }
 c.rev++;a.seq++;p.port=a;return ""
}

// Occupancy belongs to the lot, not the seller. No account keys leave this ledger.
type Tenure={deposit:number;rent:number;term:number;tenant?:string;due:number;left:number;renew?:boolean;apps:string[]}
type Tender={notice?:number;mode:"auction"|"offer";price:number;fund:number;due:number;buyer?:string}
type CityBlock={fresh?:boolean;build?:number;family?:{resident?:number;rent:number;left:number;due:number};sale?:Tender;lease?:Tenure;store?:Outlet}
function floorStats(cells:string,prior:string,kind:number,scale:number){
 const rate=[100,125,90,110,160,115,150,100][kind];
 const fees=[0,30,45,95,155].map(n=>n*rate*scale);
 const counts=[0,0,0,0,0],neighbors=(i:number)=>[i-6,i+6,i%6?i-1:-1,i%6<5?i+1:-1];
 let cost=0;
 for(let i=0;i<30;i++){
  const f=+cells[i];counts[f]++;
  if(cells[i]!==prior[i])cost+=fees[f]
 }
 const path=new Set([26]);
 for(const i of path)for(const q of neighbors(i))if(cells[q]==="0")path.add(q);
 const blocked=Array.from({length:30},(_,i)=>i).filter(i=>cells[i]==="0"?!path.has(i):!neighbors(i).some(j=>path.has(j)));
 const issue=cells[26]!=="0"||blocked.length?"입구에서 모든 빈칸과 각 시설 옆까지 통로를 연결하세요.":!counts[3]||!counts[4]||counts[1]+counts[2]<1?"카운터·설비와 좌석 또는 진열대가 필요합니다.":"";
 const retail=[2,3,5,6].includes(kind);
 const capacity=Math.min(34,counts[3]*10,counts[1]*(retail?2:4)+counts[2]*(retail?5:2));
 const service=Math.min(8,counts[4]*2+Math.min(2,counts[3]));
 const upkeep=(counts[1]+counts[2]*2+counts[3]*3+counts[4]*4)*50*scale;
 return {fees,blocked,issue,capacity,service,cost,upkeep}
}
type Promotion={mode:number;goal:number;sold:number;left:number;fee:number;receipts:number}
type Outlet={dispatch?:{pay:number;until:number};quote?:{price:number;until:number;id:number};promo?:Promotion;stars?:number;floor?:string;scale?:number;handover?:{target?:string;price:number;deposit:number;rent:number};late?:Job;chain?:{hq:number;active:boolean;left:number};plan?:number;boss:string;name:string;kind:number;stock:number;level:number;price:number;hours:number;sign:number;due:number;profit:number;sales:number;cost:number;tax:number;closed:boolean;age:number;job?:Job}
type Job={start?:number;hours?:number;resident?:number;ai?:string;part:boolean;wage:number;apps:string[];worker?:string;due:number;reserve:number}
const shops=["카페","음식점","편의점","의류점","호텔","운송사","전자공방","디자인실"];
function lotOwner(r:Room,n:number){for(const a of firms64(r))if(a.port!.sites.some(v=>v.lot===n))return a;return Object.values(r.players).find(p=>p.port?.sites.some(s=>s.lot===n))}
function townCash(r:Room,p:Player){
 return Math.max(0,p.cash-reservedContracts(r,p.userId)-r.orders.filter(o=>o.userId===p.userId&&o.side==="buy").reduce((sum,o)=>sum+o.remaining*o.price*(1+rate(r)),0))
}
function cashMove(p:Player,v:number){return Number.isSafeInteger(v)&&(v>=0||p.cash>=-v)&&flightTransfer(p,BigInt(v)*100n)}
function houseLog(p:Player,n:number,text:string,v:number){
 p.port??=portfolio();p.port.seq++;ecoLog(p.port,"HB-"+n,text,v)
}
function endJob(r:Room,n:number,t:Outlet,cycle:number,slot:"late"|"job"="job"){
 const j=t[slot];if(!j)return;
 const boss=cityActor(r,t.boss),worker=j.worker&&r.players[j.worker];
 const pay=worker||j.ai?Math.floor(j.reserve*Math.min(20,Math.max(0,cycle+20-j.due))/20):0;
 if(j.resident!=null&&r.city?.people)r.city.people[j.resident].cash+=pay;
 if(worker){cashMove(worker,pay);houseLog(worker,n,"퇴직 · 일할 지급",pay)}
 if(boss){cashMove(boss,j.reserve-pay);houseLog(boss,n,"채용 종료 · 예치금 반환",j.reserve-pay)}
 delete t[slot]
}
function closeOutlet(r:Room,n:number,z:CityBlock){
 const t=z.store;if(!t)return;
 endJob(r,n,t,r.economy!.cycle);endJob(r,n,t,r.economy!.cycle,"late");
 for(const block of Object.values(r.city?.blocks||{}))if(block.store?.chain?.hq===n)delete block.store.chain;
 const p=cityActor(r,t.boss);
 if(p)houseLog(p,n,"폐업 · 남은 재고 폐기",0);
 delete z.store
}
function endLease(r:Room,n:number,z:CityBlock,arrears=0){
 const l=z.lease;if(!l)return;
 const tenant=l.tenant&&r.players[l.tenant];
 if(tenant){
  closeOutlet(r,n,z);
  const owner=lotOwner(r,n),paid=owner?Math.min(arrears,l.deposit):0;
  if(owner&&arrears)rentReceipt(r.economy!,owner,n,"보증금 차감",paid,0,0,arrears-paid);
  if(owner&&paid){cashMove(owner,paid);houseLog(owner,n,"미납 임대료 회수",paid)}
  cashMove(tenant,l.deposit-paid);houseLog(tenant,n,"보증금 반환 · 미납 공제 후",l.deposit-paid)
 }
 delete z.lease
 const a=r.city?.agency?.port?.sites.find(v=>v.lot===n);
 if(a)agencyLease64(z,a.i,district(r.city!,n))
}
function refundBid(r:Room,n:number,z:CityBlock){
 const sale=z.sale;if(!sale)return;
 const buyer=sale.buyer&&r.players[sale.buyer];
 if(buyer){
  const total=sale.price+sale.fund;
  cashMove(buyer,total);houseLog(buyer,n,"입찰 예치금 반환",total)
 }
 delete z.sale;r.city!.rev++
}
function settleBid(r:Room,n:number,z:CityBlock,s:Site){
 const sale=z.sale!,buyer=sale.buyer&&r.players[sale.buyer];
 const a=buyer&&buyer.port,owner=lotOwner(r,n);
 if(!buyer||!a||!owner||buyer.out||buyer===owner||owner.out||
    sale.price<s.value*.98||sale.price>s.value*1.25||Math.floor(sale.price*.98)+s.fund<s.debt){
  refundBid(r,n,z);return false
 }
 const paid=Math.floor(sale.price*.98)+s.fund-s.debt;
 if(!cashMove(owner,paid)){refundBid(r,n,z);return false}
 if(s.debt)houseLog(owner,n,"매각대금에서 대출 원금 상환 (별도 현금 차감 없음)",0);
 owner.port!.sites=owner.port!.sites.filter(v=>v!==s);
 a.sites.push({metro:s.metro,wear:s.wear,built:s.built,custom:s.custom,complex:s.complex,lot:n,i:s.i,factor:s.factor,value:s.value,basis:sale.price,fund:sale.fund,debt:0,policy:0,vacancy:0,income:0,cost:0,net:0,due:r.economy!.cycle+20});
 if(z.lease)delete z.lease.renew;
 houseLog(owner,n,"협의·경매 매각 정산",paid);houseLog(buyer,n,"예치금으로 소유권 이전",sale.price);
 const c=r.city!;c.sales.unshift([n,sale.price,Date.now()]);c.sales.length=Math.min(c.sales.length,32);
 delete z.sale;c.rev++;return true
}
function clearBlock(r:Room,n:number){
 const z=r.city?.blocks?.[n];if(!z)return;
 const zone=r.city?.zones?.[district(r.city!,n)];if(z.family&&zone){
  const v=z.family.resident!=null&&r.city?.people?.[z.family.resident];
  if(v)v.cash+=z.family.left*z.family.rent;else zone.budget+=z.family.left*z.family.rent
 }
 refundBid(r,n,z);endLease(r,n,z);closeOutlet(r,n,z);delete r.city!.blocks![n];r.city!.rev++
}
function personalExit(r:Room,p:Player){
 if(!r.city)return;
 for(const [id,z] of Object.entries(r.city.blocks||{})){
  const n=+id;
  if(z.sale?.buyer===p.userId)refundBid(r,n,z);
  if(lotOwner(r,n)===p){clearBlock(r,n);continue}
  if(z.lease?.tenant===p.userId)endLease(r,n,z);
  if(z.store?.job?.worker===p.userId)endJob(r,n,z.store,r.economy!.cycle);
  if(z.store?.late?.worker===p.userId)endJob(r,n,z.store,r.economy!.cycle,"late");
  for(const x of [z.lease,z.store?.job,z.store?.late])if(x)x.apps=x.apps.filter(uid=>uid!==p.userId)
 }
 r.city.rev++;markTown(r)
}
function markTown(r:Room){
 if(!r.economy)return;
 for(const p of Object.values(r.players))if(p.port)p.ecoMark=ecoValue(p.port,r.economy);
 for(const z of Object.values(r.city?.blocks||{})){
  const l=z.lease,t=z.store;
  const bidder=z.sale?.buyer&&r.players[z.sale.buyer];
  if(bidder&&z.sale)bidder.ecoMark=(bidder.ecoMark||0)+z.sale.price+z.sale.fund;
  if(l?.tenant&&r.players[l.tenant])r.players[l.tenant].ecoMark=(r.players[l.tenant].ecoMark||0)+l.deposit;
  if(t&&r.players[t.boss])r.players[t.boss].ecoMark=(r.players[t.boss].ecoMark||0)+(t.job?.reserve||0)+(t.late?.reserve||0)+t.stock*500*(t.scale||1)
 }
}
function publicBlocks(r:Room,id:string){
 const name=(uid?:string)=>uid&&uid!==r.operator?cityActor(r,uid)?.username:undefined;
 return Object.fromEntries(Object.entries(r.city?.blocks||{}).filter(([,z])=>z.lease||z.store||z.sale||z.build||z.family).map(([n,z])=>{
  const l=z.lease,t=z.store,j=t?.job,own=lotOwner(r,+n)?.userId===id,run=t?.boss===id;
  const view=(j?:Job)=>j&&{start:j.start,hours:j.hours,part:j.part,wage:j.wage,worker:j.ai||name(j.worker),mine:j.worker===id,applied:j.apps.includes(id),apps:run?j.apps.map(name):[]};
  return [n,{fresh:z.fresh,build:z.build,family:z.family,sale:z.sale&&{...z.sale,buyer:name(z.sale.buyer),mine:z.sale.buyer===id},lease:l&&{deposit:l.deposit,rent:l.rent,term:l.term,due:l.due,left:l.left,renew:l.renew,tenant:name(l.tenant),mine:l.tenant===id,applied:l.apps.includes(id),apps:own?l.apps.map(name):[]},
   store:t&&{ai:t.boss==="@local",meal:t.kind<3&&!t.closed&&t.stock>0&&!t.handover&&t.boss!==r.operator&&(t.scale||1)===1?retailPrice(t):undefined,dispatch:t.dispatch&&t.dispatch.until>(r.economy?.cycle||0)&&!t.handover&&t.boss!==r.operator?t.dispatch:undefined,quote:t.quote&&t.quote.until>(r.economy?.cycle||0)&&t.stock>=10&&!t.handover&&t.boss!==r.operator?t.quote:undefined,handover:t.handover&&{...t.handover,target:undefined,direct:!!t.handover.target,eligible:!t.handover.target||t.handover.target===id,recipient:own&&t.handover.target?name(t.handover.target):undefined},stockOffer:t.handover?t.stock:undefined,name:t.name,boss:name(t.boss),mine:run,kind:t.kind,stars:t.stars||0,level:t.level,plan:t.plan||0,sign:t.sign,closed:t.closed,
   ...(run?{promo:t.promo,floor:t.floor,stock:t.stock,price:t.price,hours:t.hours,profit:t.profit,sales:t.sales,cost:t.cost,tax:t.tax,due:t.due}:{}),
   chain:t.chain,requests:run?Object.keys(r.city?.blocks||{}).map(Number).filter(k=>r.city!.blocks![k].store?.chain?.hq===+n):undefined,
   late:view(t.late),job:view(j)}}]

 }))
}
function retailPrice(t:Outlet){
 return (t.scale||1)*Math.round([1820,2020,1620,2130,2430,1910,2200,1860][t.kind]*(1+t.price*.15))
}
function cityRoutes(r:Room,uid:string){
 const c=r.city!,e=r.economy!,p=r.players[uid],period=Math.floor(e.cycle/20);
 const local=new Set<number>();
 for(const [id,b] of Object.entries(c.blocks||{})){
  if(b.lease?.tenant===uid||b.store?.job?.worker===uid||b.store?.late?.worker===uid)local.add(district(c,+id))
 }
 const fuel=Math.ceil(1200*clamp(e.quotes[0].ref/products[0][3],.75,2));
 return Array.from({length:6},(_,i)=>{
  const zone=c.zones?.[i],drop=c.drops?.[i],near=local.has(i);
  const cost=Math.max(100,fuel-(near?200:0)-(p?.port?.meals?900:0));
  const pay=Math.round(2800*clamp((zone?.flow||1)*e.demand,.75,1.4));
  return {near,cost,pay,left:Math.max(0,Math.min(2-(drop?.period===period?drop.count:0),Math.floor((zone?.budget||0)/pay)))}
 })
}
function townAction(r:Room,p:Player,b:any,free:number){
 const c=r.city!,e=r.economy!,n=b.lot,uid=p.userId,action=b.action;
 if(!Number.isSafeInteger(n)||n<1||p.out||b.rev!==c.rev||b.seq!==(p.port?.seq||0)||b.attempt!==(p.retries||0)||b.cycle!==e.cycle)return "조건 변경 · 다시 확인하세요.";
 if(action==="route"){
  const i=(n-1)/24;
  if(!Number.isInteger(i)||i>=6)return "배송 구역 확인";
  const route=cityRoutes(r,uid)[i],zone=c.zones?.[i],period=Math.floor(e.cycle/20);
  if(!zone||route.pay<=route.cost||!route.left||b.cost!==route.cost||b.pay!==route.pay||(p.port?.routeUntil||0)>e.cycle||free<route.cost||!cashMove(p,route.pay-route.cost))return "배송 마감 · 비용이나 배차 대기 시간을 확인하세요.";
  const drops=c.drops??={};if(drops[i]?.period!==period)drops[i]={period,count:0};
  drops[i].count++;zone.budget-=route.pay;
  const a=p.port??=portfolio();a.routeUntil=e.cycle+8;if(a.meals)a.meals--;
  houseLog(p,n,"주민 배송 · 운임 "+route.pay.toLocaleString("ko-KR")+"원 − 비용 "+route.cost.toLocaleString("ko-KR")+"원",route.pay-route.cost);
  c.rev++;return ""
 }
 if(action==="acquireLand"){
  const quote=rawLand(r,n);
  if(!quote||!b.guard||!b.confirm)return "부지 소유자 또는 계약 상태를 확인하세요.";
  const {factor,value}=quote,fund=Math.ceil(value*.05);
  if(b.cost!==value+fund||b.guard.value!==value)return "토지가 변동 · 새 견적을 확인하세요.";
  if(free<value+fund||townCash(r,p)<value+fund||!cashMove(p,-value-fund))return "토지대금과 운영금 잔액이 부족합니다.";
  const a=p.port??=portfolio();
  a.sites.push({lot:n,i:5,metro:true,land:true,custom:true,factor,value,fund,basis:value,policy:0,debt:0,vacancy:1,income:0,cost:0,net:0,due:e.cycle+20});
  c.rev++;houseLog(p,n,"토지 매입 · 운영금 포함",value+fund);return ""
 }
 if(action==="develop"){
  if(!rawLand(r,n))return "부지 소유자 또는 계약 상태를 확인하세요.";
  if(c.vacant?.[n])return "건물이 남아 있습니다. 매매 화면에서 매입하세요.";
  if(!c.plots||n<c.plots||n>=c.plots+12||lotOwner(r,n)||Object.values(c.sleep).some(ids=>ids.includes(n))||
    ![5,6,7].includes(b.kind))return "부지 또는 용도를 확인하세요.";
  const i=b.kind,factor=(.8+.04*((n-c.plots)%6))*[2800,4200,2100][i-5],value=Math.round(e.offers[i]*factor*(c.growth?.[district(c,n)]||1)),fund=Math.ceil(value*.05);
  const price=Math.ceil(value*(.4+.68*clipCost(e))),duration=[40,60,80][i-5];
  if(b.cost!==price+fund||townCash(r,p)<price+fund||!cashMove(p,-price-fund))return "비용 또는 잔액 변경";
  const a=(p.port??=portfolio());
  a.sites.push({metro:true,lot:n,i,factor,value,fund,basis:price,policy:0,debt:0,vacancy:1,income:0,cost:0,net:0,due:e.cycle+20});
  (c.blocks??={})[n]={build:e.cycle+duration,fresh:true};c.rev++;houseLog(p,n,"신축 · 부지 및 운영금 포함",price+fund);return ""
 }
 const owner=lotOwner(r,n),s=owner?.port?.sites.find(x=>x.lot===n);
 if(!owner||!s||owner.userId===r.operator)return "소유권 확인 필요";
 const slot=b.late===true?"late":"job";
 const own=owner===p,blocks=c.blocks??={},z=blocks[n]||{},l=z.lease,t=z.store,j=t?.[slot];
 const valid=(x:number,min:number,max:number)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
 const pick=(apps:string[])=>valid(b.index,0,apps.length-1)?r.players[apps[b.index]]:undefined;
 const spend=(x:number)=>townCash(r,p)>=x&&cashMove(p,-x);
 const error="조건, 권한, 신청 상태 또는 사용 가능 잔액을 확인하세요.";
 let text="",amount=0;
 if(action==="campus"){
  const other=p.port?.sites.find(x=>x.lot===b.target),k=n-c.metro!,j=b.target-c.metro!;
  const clear=(x:Site)=>{
   const block=blocks[x.lot!]||{};
   return x.land&&x.metro&&!x.debt&&x.fund>=Math.ceil(x.value*.015)&&!x.ask&&!block.sale&&!block.store&&!block.lease&&!block.family&&!block.build
  };
  if(!b.guard||b.confirm!==true||!own||!other||!clear(s)||!clear(other)||metroZone(c,n)<0||
    metroZone(c,b.target)!==metroZone(c,n)||metroSpec(k).unit||metroSpec(j).unit||
    !(Math.abs(k-j)===1&&Math.floor(k/4)===Math.floor(j/4)||Math.abs(k-j)===12&&Math.floor(k/36)===Math.floor(j/36)))
    return "도로로 나뉘지 않은 내 신시가지 빈 토지 두 곳과 각각 감정가의 1.5% 이상 운영금이 필요합니다.";
  const type=b.complex??0;
  if(!valid(type,0,2))return error;
  const area=[k,j].map(key=>{const m=metroSpec(key);return Math.round(m.area/m.floors)});
  if(area[0]+area[1]<[0,520,720][type])return "두 필지 합계 건축면적이 부족합니다.";
  const duration=[100,140,200][type];
  const pair=[s,other],base=pair.map((x,i)=>Math.ceil(x.value*[1.95,2.6,4.2][type]+area[i]*[0,8e6,23e6][type]));
  if(type&&pair.some((x,i)=>x.fund<Math.ceil((x.value+base[i])*.006)))return "준공 예상가의 0.6% 이상을 각 토지 운영금에 먼저 투입하세요.";
  const cost=Math.ceil((base[0]+base[1])*clipCost(e)*.95);
  if(b.value!==s.value||b.other!==other.value||b.cost!==cost||!spend(cost))return "토지 감정가·공사비 또는 가용 현금을 확인하세요.";
  pair.forEach((x,i)=>{
   const id=x.lot!,split=Math.floor(cost*(base[0]/(base[0]+base[1]))),share=i?cost-split:split;
   delete x.land;x.complex=type;x.custom=true;x.i=6;x.basis+=share;x.value+=base[i];
   x.factor=x.value/(e.offers[6]*(c.growth?.[district(c,id)]||1));
   x.due=e.cycle+20;blocks[id]={fresh:true,build:e.cycle+duration};
   houseLog(p,id,["복합상가","호텔 단지","초고층 복합시설"][type]+" 공동 시공 · 공사비 분담",share)
  });
  const versions=c.versions??={};versions[b.target]=(versions[b.target]||0)+1;
  c.rev++;return ""
 }
 if(action==="demolish"||action==="rebuild"){
  if(!own||!s.metro||metroZone(c,n)>=0&&metroSpec(n-c.metro!).unit)return "통건물 소유자만 가능합니다.";
  if(s.ask||z.sale||l||t||s.debt||z.build||z.family||s.fund<0)return "공사·임대·매장·고용·매물과 대출을 먼저 정리하세요.";
  if(!b.guard||b.confirm!==true)return "주소와 비용 확인이 필요합니다.";
  if(action==="demolish"){
   if(s.land)return "이미 철거한 토지입니다.";
   const cost=Math.ceil(s.value*.025);
   if(b.cost!==cost||!spend(cost))return "철거비 변경 또는 가용 현금 부족";
   const land=Math.round(s.value*.4);
   s.factor=land/(e.offers[s.i]*(c.growth?.[district(c,n)]||1));s.value=land;
   delete s.complex;s.land=true;s.built=false;s.wear=0;s.vacancy=1;s.income=s.cost=0;
   houseLog(p,n,"철거 · 토지와 운영금 유지",cost)
  }else{
   if(!s.land||![5,6,7].includes(b.kind))return "소유한 빈 토지와 신축 용도를 확인하세요.";
   const base=Math.ceil(s.value*[1.5,1.95,1.3][b.kind-5]),cost=Math.ceil(base*clipCost(e));
   if(b.cost!==cost||!spend(cost))return "재건축비 변경 또는 가용 현금 부족";
   delete s.land;s.custom=true;s.i=b.kind;s.basis+=cost;s.value+=base;
   s.factor=s.value/(e.offers[s.i]*(c.growth?.[district(c,n)]||1));
   s.due=e.cycle+20;blocks[n]={fresh:true,build:e.cycle+[40,60,80][b.kind-5]};
   houseLog(p,n,"재건축 착공 · 토지비 제외",cost)
  }
  c.rev++;return ""
 }
 if(s.land)return "빈 토지는 재건축 후 이용하세요.";
 if(s.ask&&own&&t?.boss===uid)return "매도를 먼저 취소하세요.";
 const sale=z.sale,scale=s.metro&&n>144?1000:1;
 if((action==="auction"||action==="invite"||action==="build")&&!s.metro&&s.factor<100)return "종전 이용권은 증축·신규 매매 불가";
 if(action==="build"&&metroZone(c,n)>=0&&metroSpec(n-c.metro!).unit)return "개별 호실은 증축할 수 없습니다.";
 if(z.build||z.family)return error;
 if(t?.handover){
  const deal=t.handover;
  if(own&&action==="cancelShopSale"){delete t.handover;c.rev++;houseLog(p,n,"양도 철회",0);return ""}
  if(deal.target&&(deal.target!==uid||!b.guard||b.confirm!==true))return "지정된 인수자만 최신 계약을 확인하고 인수할 수 있습니다.";
  if(own||action!=="buyShop"||s.ask||l||sale||t.job||t.late||s.fund<s.value*.015||
    Object.values(blocks).some(v=>v.lease?.tenant===uid)||!spend(deal.price+deal.deposit))return error;
  if(!cashMove(owner,deal.price))return "매도자 잔액 한도 초과";houseLog(owner,n,"영업권 매각",deal.price);
  z.lease={tenant:uid,term:12,left:12,rent:deal.rent,deposit:deal.deposit,apps:[],due:e.cycle+20};
  delete t.quote;delete t.dispatch;delete t.promo;t.boss=uid;t.sales=t.tax=t.cost=t.profit=0;t.closed=false;t.due=e.cycle+20;delete t.handover;
  houseLog(p,n,"영업권 매입 · 임대 보증금 포함",deal.price+deal.deposit);c.rev++;return ""
 }
 if(action==="listShop"&&t&&own&&!s.ask&&!l&&!sale&&!j&&!t.job&&!t.late&&!t.chain&&!Object.values(blocks).some(v=>v.store?.chain?.hq===n)){
  if(!valid(b.price,10000,(100000*t.level+t.stock*500)*(t.scale||1))||s.fund<s.value*.015)return error;
  const target=typeof b.recipient==="string"?Object.values(r.players).find(a=>a.username===b.recipient.trim()&&!a.out&&a!==p&&a.userId!==r.operator):undefined;
  if(b.recipient&&(!target||!b.guard||b.confirm!==true))return "접속 가능한 다른 참가자 닉네임을 확인하세요.";
  delete t.quote;delete t.dispatch;t.handover={target:target?.userId,price:b.price,rent:Math.ceil(s.value*.004),deposit:Math.ceil(s.value*.1)};
  t.closed=true;houseLog(p,n,"영업권 양도 공고 · 휴업",b.price);c.rev++;return ""
 }
 if(action==="repair"&&own&&s.metro&&!sale&&!s.ask&&(s.wear||0)>=.005){
  amount=Math.ceil(s.value*(s.wear||0)*1.4);
  if(!spend(amount))return error;
  s.wear=0;text="전면 보수 · 다음 시세부터 감가 해소"
 }else if(action==="build"&&own&&!s.built&&!s.ask&&!l&&!t&&!sale){
  amount=Math.ceil(s.value*.15*clipCost(e));if(!spend(amount))return error;
  z.build=e.cycle+40;text="증축 착공"
 }else if(action==="family"&&own&&(s.i===5||n<=144&&s.i===6)&&!l&&!t&&!s.ask&&!sale){
  const zone=c.zones?.[district(c,n)],rent=n<=144?Math.min(24000,Math.floor(s.value*.004)):Math.floor(s.value*.004);
  const resident=c.people?.findIndex((v,k)=>v.district===district(c,n)&&v.cash>=rent*3&&!Object.values(blocks).some(x=>x.family?.resident===k))??-1;
  if(!zone||zone.flow<.8||resident<0)return "이 구역의 AI 주거 수요 또는 가구 잔액이 부족합니다.";
  c.people![resident].cash-=rent*3;z.family={resident,rent,left:3,due:e.cycle+20};text="AI 가구 3회 계약"
 }else if(action==="workout"){
  // Optional debt exit. No legacy loan is enrolled and no tenant is displaced.
  if(!own||!b.guard||b.confirm!==true||!s.metro||s.debt<=0||s.debt!==b.guard.debt||s.value!==b.guard.value||
    !valid(b.bid,Math.ceil(s.value*.98),Math.floor(s.value*1.25))||s.ask||t||l||sale||z.family||z.build||s.fund<s.value*.01)
    return "대출이 있는 빈 건물·감정가 1% 이상의 운영금·시작가를 확인하세요.";
  z.sale={notice:e.cycle+20,mode:"auction",price:b.bid,fund:Math.ceil(s.value*.05),due:e.cycle+40};
  text="대출 정리 경매 예고 · 활성 5분 후 개시"
 }else if(action==="auction"||action==="bid"||action==="invite"){
  if(sale?.notice)return "채무 정리 유예 중입니다.";
  if(s.ask||t&&!l?.tenant||l&&!l.tenant||!valid(b.bid,Math.ceil(s.value*.98),Math.floor(s.value*1.25)))return error;
  if(action==="auction"||action==="invite"){
   if(!own||sale)return error;
   z.sale={mode:action==="invite"?"offer":"auction",due:e.cycle+20,price:b.bid,fund:Math.ceil(s.value*.05)};text=action==="invite"?"매수 제안 접수 시작":"공개 경매 개시"
  }else{
   if(!sale||own||uid===l?.tenant||sale.buyer===uid||(sale.mode==="offer"?!!sale.buyer:b.bid<sale.price+(sale.buyer?1:0)))return error;
   const fund=sale?.fund??Math.ceil(s.value*.05);amount=b.bid+fund;
   if(!spend(amount))return error;
   refundBid(r,n,z);
   z.sale={mode:sale.mode,due:sale.due,price:b.bid,fund,buyer:uid};text="매수금·운영금 예치"
  }
 }else if(sale&&action==="rejectBid"&&(own&&(sale.mode==="offer"||!sale.buyer)||sale.buyer===uid&&sale.mode==="offer")){
  refundBid(r,n,z);text="제안 철회 또는 거절"
 }else if(sale&&own&&sale.buyer&&action==="acceptBid"&&sale.mode==="offer"){
  text=settleBid(r,n,z,s)?"가격 협의 완료":"조건 변경으로 반환"
 }else if(sale&&["offerLease","openShop","extend"].includes(action)&&own)return error;
 else if(action==="offerLease"&&own&&!l&&!t&&!s.ask){
  if(s.fund<Math.ceil(s.value*.015)||!valid(b.deposit,1000,Math.floor(s.value*.85))||!valid(b.rent,0,Math.floor(s.value*.02))||![3,6,12].includes(b.term)||!b.rent&&b.deposit<s.value*.3)return error;
  z.lease={deposit:b.deposit,rent:b.rent,term:b.term,apps:[],due:0,left:0};text="임대 공고"
 }else if(action==="cancelLease"&&own&&l&&!l.tenant){delete z.lease;text="공고 취소"}
 else if(action==="applyLease"&&l&&!own&&!l.tenant&&!l.apps.includes(uid)&&!s.ask&&townCash(r,p)>=l.deposit){
  if(firms64(r).includes(owner)){
   if(Object.values(blocks).some(x=>x.lease?.tenant===uid)||!spend(l.deposit))return "다른 임차 계약이나 보증금을 확인하세요.";
   l.tenant=uid;l.left=l.term;l.apps=[];l.due=e.cycle+20;amount=l.deposit;text="AI 즉시 승인 · 보증금 예치"
  }else{l.apps.push(uid);text="임차 신청"}
 }else if(action==="withdrawLease"&&l?.apps.includes(uid)){l.apps=l.apps.filter(x=>x!==uid);text="신청 철회"}
 else if((action==="approveLease"||action==="rejectLease")&&own&&l&&!l.tenant&&!s.ask){
  const applicant=pick(l.apps);if(!applicant||applicant.out||applicant===owner||applicant.userId===r.operator)return error;
  if(action==="rejectLease"){l.apps.splice(b.index,1);text="임차 거절";houseLog(applicant,n,text,0)}
  else{
   if(s.fund<Math.ceil(s.value*.015)||Object.values(blocks).some(x=>x.lease?.tenant===applicant.userId)||townCash(r,applicant)<l.deposit||!cashMove(applicant,-l.deposit))return error;
   l.tenant=applicant.userId;l.apps=[];l.left=l.term;l.due=e.cycle+20;s.due=l.due;
   text="임대 계약";houseLog(applicant,n,"입주 · 보증금 예치",l.deposit)
  }
 }else if(action==="renew"&&l?.tenant===uid&&!l.renew){if(firms64(r).includes(owner)){if(l.left+l.term>24||free<l.rent)return error;l.left+=l.term;text="AI 갱신 승인"}else{l.renew=true;text="갱신 요청"}}
 else if(action==="extend"&&own&&l?.renew&&s.fund>=Math.ceil(s.value*.015)&&l.left+l.term<=24){l.left+=l.term;l.renew=false;text="갱신 승인";houseLog(r.players[l.tenant!],n,text,0)}
 else if(action==="moveOut"&&l?.tenant===uid&&!t){endLease(r,n,z,Math.ceil(l.rent*Math.max(0,20+l.due*-1+e.cycle)/20));text="퇴거 완료"}
 else if(action==="openShop"&&!t&&!s.ask&&s.i!==5&&(l?l.tenant===uid:own)){
  if(s.complex===1&&![0,1,4].includes(b.kind))return "호텔 단지는 숙박·카페·음식점만 가능합니다.";
  if(!valid(b.kind,s.i===6?0:5,s.complex===2?7:s.i===6?4:7)||typeof b.name!=="string"||!/^[-가-힣A-Za-z0-9 ]{2,16}$/.test(b.name.trim())||!spend(100000*scale))return error;
  z.store={scale,boss:uid,name:b.name.trim(),kind:b.kind,stock:30,level:1,price:0,hours:8,sign:0,due:e.cycle+20,profit:0,sales:0,cost:0,tax:0,closed:false,age:0};
  text="개업 · 재고 30개 포함";amount=100000*scale
 }else if(t&&action==="meal"&&t.boss!==uid&&!t.closed&&t.kind<3&&t.stock>=1&&!sale&&!s.ask&&scale===1){
  const shop=cityActor(r,t.boss);amount=retailPrice(t);
  const tax=Math.floor(amount*.04),royalty=t.chain?.active?Math.floor(amount*.05):0;
  const hq=t.chain?.active?blocks[t.chain.hq]?.store:undefined,partner=hq&&r.players[hq.boss];
  if(!shop||shop.out||t.boss===r.operator||p.port?.meals||amount!==b.cost||royalty&&(!partner||partner.out)||!spend(amount))return error;
  if(partner&&hq&&royalty){cashMove(partner,royalty);hq.profit+=royalty;houseLog(partner,n,"식사 가맹료",royalty)}
  const net=amount-tax-royalty,before=shop.cash;cashMove(shop,net);if(tax)taxSlip(shop,e,n,"방문 매출세",tax,tax,before,amount);t.stock--;t.profit+=net;
  houseLog(shop,n,"방문 매출 · 세금·가맹료 차감",net);
  (p.port??=portfolio()).meals=3;text="식사 · 배송 경비 3회 절감"
 }else if(t&&action==="rush64"&&t.boss===uid&&scale===1&&!s.ask&&!sale&&!t.closed&&t.stock<=290){
  const pay=10*stockPrice(e,t.kind)+3600;
  if(t.dispatch&&t.dispatch.until>e.cycle||b.pay!==pay||free<pay)return error;
  t.dispatch={pay,until:e.cycle+40};text="긴급 납품 요청 · 인도 시 결제"
 }else if(t&&action==="withdrawDispatch"&&t.boss===uid&&t.dispatch){
  delete t.dispatch;text="긴급 납품 철회"
 }else if(t&&action==="deliver"&&t.boss!==uid&&t.boss!==r.operator&&scale===1&&!s.ask&&!sale&&!t.closed&&t.stock<=290&&t.dispatch&&t.dispatch.until>e.cycle){
  const shop=r.players[t.boss],pay=t.dispatch.pay,fee=cityRoutes(r,uid)[district(c,n)].cost;
  const cost=stockPrice(e,t.kind)*10+fee;
  if(!shop||shop.out||b.cost!==cost||pay!==b.pay||pay<=cost||free<cost||(p.port?.routeUntil||0)>e.cycle||townCash(r,shop)<pay||!cashMove(shop,-pay))return error;
  cashMove(p,pay-cost);t.stock+=10;t.profit-=pay;delete t.dispatch;
  const a=p.port??=portfolio();a.routeUntil=e.cycle+8;if(a.meals)a.meals--;
  houseLog(shop,n,"긴급 입고 10개",-pay);amount=pay-cost;text="10개 납품 · 원가·운송비 차감"
 }else if(t&&t.boss===uid&&action==="unquote"&&t.quote){
  delete t.quote;text="도매 공급 철회"
 }else if(t&&t.boss===uid&&action==="quote"){
  const ref=stockPrice(e,t.kind)*10*scale;
  if(s.ask||sale||t.stock<10||t.quote&&t.quote.until>e.cycle||!valid(b.price,Math.ceil(ref*.7),Math.floor(ref*1.05)))return error;
  t.quote={price:b.price,until:e.cycle+80,id:c.rev+1};text="도매 10개 공급 등록"
 }else if(t&&t.boss===uid&&action==="wholesale"){
  if(!valid(b.branch,1,c.next-1)||s.ask||sale||t.stock>290||b.branch===n)return error;
  const from=blocks[b.branch],src=from?.store,q=src?.quote;
  const sourceSite=lotOwner(r,b.branch)?.port?.sites.find(v=>v.lot===b.branch);
  if(!sourceSite||sourceSite.ask||from.sale||!src||src.boss===uid||src.boss===r.operator||src.handover||src.stock<10||
     src.kind!==t.kind||(src.scale||1)!==scale||!q||q.until<=e.cycle||q.id!==b.quoteId||q.price!==b.price)return error;
  const seller=r.players[src.boss],fee=freight(c,e,b.branch,n)*scale;
  amount=q.price+fee;
  if(!seller||seller.out||b.cost!==amount||!Number.isFinite(seller.cash+q.price)||!spend(amount))return error;
  cashMove(seller,q.price);src.stock-=10;t.stock+=10;src.profit+=q.price;t.profit-=amount;delete src.quote;
  houseLog(seller,b.branch,"HB-"+n+"에 도매 10개 납품",q.price);
  text="HB-"+b.branch+"에서 10개 매입 · 운임 "+fee.toLocaleString("ko-KR")+"원 포함"
 }else if(t&&t.boss===uid&&action==="contribute"){
  const key=district(c,n)+(scale===1?0:6),w=c.works?.[key]||{goods:0,until:0,built:0,last:0};
  if(s.ask||sale||w.until>e.cycle||t.stock<10||b.goods!==w.goods)return error;
  t.stock-=10;w.goods+=10;w.last=n;text="공동 개발 · 재고 10개 기여";
  if(w.goods===60){w.goods=0;w.until=e.cycle+240;w.built++;text+=" · 준공"}
  (c.works??={})[key]=w
 }else if(t&&t.boss===uid&&action==="promote"){
  if(t.closed||t.promo?.left||!valid(b.mode,0,1)||!t.stock)return error;
  amount=(b.mode?6500:3000)*scale;
  if(b.cost!==amount||!spend(amount))return error;
  t.promo={mode:b.mode,goal:b.mode?50:28,left:4,sold:0,fee:amount,receipts:0};
  t.profit-=amount;text=b.mode?"광역 판촉 시작":"동네 판촉 시작"
 }else if(t&&t.boss===uid&&action==="fitout"){
  const prior=t.floor||"0".repeat(30);
  if(typeof b.floor!=="string"||b.floor.length!==30||!/^[0-4]+$/.test(b.floor)||b.floor===prior||b.prior!==prior)return error;
  const info=floorStats(b.floor,prior,t.kind,scale);
  if(info.issue)return info.issue;
  amount=info.cost;
  if(amount!==b.cost||amount&&!spend(amount))return error;
  t.floor=b.floor;text="매장 시설 시공"
 }else if(t&&t.boss===uid&&action==="decorate"){
  if(!valid(b.price,-1,1)||![6,8,12].includes(b.hours)||!valid(b.sign,0,3))return error;
  if(!valid(b.plan,0,63))return error;t.plan=b.plan;t.sign=b.sign;t.hours=b.hours;t.price=b.price;text="간판·영업 설정"
 }else if(t&&t.boss===uid&&action==="upgrade"&&t.level<5){
  amount=t.level*80000*scale;if(!spend(amount))return error;t.level++;text="설비 확장"
 }else if(t&&t.boss===uid&&action==="dispatch"){
  if(!valid(b.target,1,c.next-1)||n===b.target)return error;
  const dest=blocks[b.target]?.store,site=lotOwner(r,b.target)?.port?.sites.find(x=>x.lot===b.target);
  if(!site||site.ask||s.ask||dest?.handover||!dest||(dest.scale||1)!==scale||dest.boss!==uid||t.kind!==dest.kind||t.name!==dest.name||dest.stock>270||t.stock<30)return error;
  amount=freight(c,e,n,b.target)*scale;if(!spend(amount))return error;
  t.stock-=30;dest.stock+=30;t.profit-=amount;
  text="HB-"+b.target+" 재고 30개 발송 · 운송비";
  houseLog(p,b.target,"HB-"+n+" 재고 30개 입고",0)
 }else if(t&&t.boss===uid&&action==="produce"){
  const a=p.port!,i=[7,1,8,9,1,0,4,7][t.kind],qty=[20,6,32,18,6,1,2,20][t.kind]*scale,packs=t.kind===5?90:30;
  const reserved=a.orders.reduce((v,o)=>v+(!o.buy&&o.i===i?o.left:0),0);
  if(a.units[i]-reserved<qty||t.stock+packs>300)return error;
  amount=Math.round(a.basis[i]*qty);a.units[i]-=qty;if(!a.units[i])a.basis[i]=0;
  t.stock+=packs;t.profit-=amount;text=products[i][1]+" "+qty+products[i][2]+" → 재고 "+packs+"개"
 }else if(t&&t.boss===uid&&action==="supply"){
  amount=stockPrice(e,t.kind)*30*scale;
  if(t.stock>270||!spend(amount))return error;
  t.stock+=30;t.profit-=amount;text="상품 30개 조달"
 }else if(t&&t.boss===uid&&action==="pauseShop"){t.closed=!t.closed;text=t.closed?"휴업":"재개"}
 else if(t&&t.boss===uid&&action==="closeShop"){closeOutlet(r,n,z);text="폐업 완료"}
 else if(t&&t.boss===uid&&["affiliate","approveBrand","dropBrand"].includes(action)){
  if(!valid(b.branch,1,c.next-1)||b.branch===n)return error;
  const other=blocks[b.branch]?.store;
  if(!other||other.boss==="@local"||other.handover||other.kind!==t.kind||other.boss===uid||s.ask||lotOwner(r,b.branch)?.port?.sites.find(v=>v.lot===b.branch)?.ask)return error;
  if(action==="affiliate"){
   if(t.chain||other.chain||Object.values(blocks).some(x=>x.store?.chain?.hq===n))return error;
   t.chain={hq:b.branch,active:false,left:6};text="가맹 신청"
  }else if(action==="approveBrand"&&other.chain&&other.chain.hq===n&&!other.chain.active){
   other.chain.active=true;text="가맹 승인";houseLog(r.players[other.boss],b.branch,text,0)
  }else if(action==="dropBrand"&&other.chain?.hq===n){delete other.chain;text="가맹 해지"}
  else if(action==="dropBrand"&&t.chain?.hq===b.branch){delete t.chain;text="가맹 해지"}
  else return error
 }else if(t&&t.boss===uid&&!j&&action==="recruit"){
  const start=b.start??(slot==="late"?14:8),hours=b.hoursShift??(b.part?4:8);
  if(!valid(start,0,23)||!valid(hours,1,b.part?6:12)||start+hours>24||!valid(b.wage,1000*scale,30000*scale)||!spend(b.wage))return error;
  t[slot]={start,hours,wage:b.wage,part:b.part===true,apps:[],due:0,reserve:b.wage};text="채용 · 급여 예치";amount=b.wage
 }else if(t&&j&&!j.worker&&!j.ai&&t.boss===uid&&action==="aiHire"){
  if(j.wage<(j.part?2200:3600)*scale)return "AI 지원 최저 급여 미달";
  const resident=c.people?.findIndex((v,k)=>v.district===district(c,n)&&!Object.values(blocks).some(x=>[x.store?.job,x.store?.late].some(w=>w?.resident===k)))??-1;
  if(resident<0)return "이 구역에서 일할 AI가 없습니다.";
  j.resident=resident;j.ai=c.people![resident].name;j.due=e.cycle+20;j.apps=[];text="AI 채용"
 }else if(t&&j&&!j.worker&&!j.ai&&action==="applyJob"&&t.boss!==uid&&!j.apps.includes(uid)){
  if(t.boss==="@local"){
   if(Object.values(blocks).some(x=>x.store?.job?.worker===uid||x.store?.late?.worker===uid)||j.reserve<j.wage||t.closed)return "중복 근무 또는 채용 마감";
   j.worker=uid;j.apps=[];j.due=e.cycle+20;text="AI 즉시 채용 · 근무 시작"
  }else{j.apps.push(uid);text="입사 지원"}
 }else if(j&&action==="withdrawJob"&&j.apps.includes(uid)){j.apps=j.apps.filter(x=>x!==uid);text="지원 철회"}
 else if(t&&j&&!j.worker&&!j.ai&&t.boss===uid&&(action==="hire"||action==="rejectJob")){
  const worker=pick(j.apps);if(!worker||worker.out||worker.userId===r.operator||worker===p)return error;
  if(action==="rejectJob"){j.apps.splice(b.index,1);text="채용 거절"}
  else{
   if(Object.values(blocks).some(x=>x.store?.job?.worker===worker.userId||x.store?.late?.worker===worker.userId))return "이미 다른 곳에서 근무 중입니다.";
   j.worker=worker.userId;j.apps=[];j.due=e.cycle+20;text="채용 확정"
  }
  houseLog(worker,n,text,0)
 }else if(t&&j&&action==="endJob"&&(t.boss===uid||j.worker===uid)){endJob(r,n,t,e.cycle,slot);text="고용 종료"}
 else return error;
 if(t?.dispatch&&(t.closed||t.stock>290||t.handover||t.dispatch.until<=e.cycle))delete t.dispatch;
 if(t?.quote&&t.stock<10)delete t.quote;
 if(z.lease||z.store||z.sale||z.build||z.family)blocks[n]=z;else delete blocks[n];
 houseLog(p,n,text,amount);c.rev++;return ""
}
function freight(c:City,e:EconMarket,n:number,to:number){
 return Math.ceil((district(c,n)===district(c,to)?600:1600)*e.quotes[0].ref/products[0][3])
}
function stockPrice(e:EconMarket,k:number){
 const key=[7,1,8,9,1,0,4,7][k];
 return Math.max(600,Math.round(1000*(.6+.4*e.quotes[key].ref/products[key][3])))
}
function clipCost(e:EconMarket){return Math.max(.9,Math.min(1.4,.5+.5*e.quotes[4].ref/products[4][3]))}
function district(c:City,n:number){return metroZone(c,n)>=0?metroZone(c,n):c.plots&&n>=c.plots&&n<c.plots+12?(n-c.plots)%6:Math.floor((n-1)/24)%6}
// Neighbourhood preferences and employment affect demand, never booked sales.
function districtPulse(city:City,cycle:number){
 const links=Array(6).fill(0);
 for(const [id,b] of Object.entries(city.blocks||{})){
  const z=district(city,+id);
  links[z]+=Number(!!(b.family||b.lease?.tenant))+Number(!!(b.store?.job?.worker||b.store?.job?.ai))+Number(!!(b.store?.late?.worker||b.store?.late?.ai))
 }
 return links.map((count,z)=>{
  const event=(Math.floor(cycle/120)+z)%4;
  const demand=Array.from({length:8},(_,kind)=>{
   const fit=[7,0,2,6,5,1][z]===kind?10:0;
   return 96+fit+Math.min(9,count*2)+(kind%4===event?17:0)
  });
  const power=city.purchase?.[z]??1;
  for(let i=0;i<demand.length;i++)demand[i]=Math.round(demand[i]*power);
  return {power,event,count,demand,left:120-cycle%120}
 })
}
function advanceBlocks(r:Room,e:EconMarket){
 const city=r.city!;
 const zones=city.zones??=Array.from({length:6},()=>({budget:300000,flow:1,text:"일상 소비"}));
 if(e.cycle%20===0){
  for(const [idx,firm] of (city.firms||[]).entries()){
   const a=firm.port!;
   for(const s of a.sites){
    const n=s.lot!,z=(city.blocks??={})[n]??={},d=district(city,n);
    if(z.lease?.tenant)continue;
    if(a.taxDue||s.fund<s.value*.02||e.cycle%100===20){
     delete z.lease;s.ask=Math.round(s.value*(idx?1.025:1));city.rev++
    }else if(!z.lease){
     delete s.ask;agencyLease64(z,s.i,d);
     if(!idx)z.lease={deposit:850000,rent:0,term:12,due:0,left:0,apps:[]};
     city.rev++
    }
   }
   if(a.taxDue||firm.cash<8e9||Math.random()>.32)continue;
   const candidates=Object.values(r.players).flatMap(p=>(p.port?.sites||[]).filter(s=>s.ask&&s.ask<=s.value*1.005&&s.factor>=100&&s.lot&&s.lot<=144&&!city.blocks?.[s.lot]?.store&&!city.blocks?.[s.lot]?.lease&&s.i===5+idx));
   const listed=candidates[Math.floor(Math.random()*candidates.length)];
   const n=listed?.lot||1+Math.floor(Math.random()*144),spec=lotSpecs(n);
   if(!listed&&(lotOwner(r,n)||spec.i!==5+idx||city.investor?.lots.includes(n)))continue;
   const price=listed?.ask||Math.round(e.offers[spec.i]*spec.factor*(city.growth?.[district(city,n)]||1));
   if(price<firm.cash*.75)cityTrade(r,firm,e,{lot:n,action:"buyLot",seq:a.seq,cycle:e.cycle,rev:city.rev,attempt:0,price},firm.cash)
  }
  const investor=city.investor??={cash:24000000,lots:[]};
  // A single bounded market maker acquires only vacant municipal parcels.
  if(!city.agency&&investor.lots.length<5&&Math.random()<.32){
   const lot=1+Math.floor(Math.random()*144),{i,factor}=lotSpecs(lot),cost=Math.round(e.offers[i]*factor);
   if(zones[Math.floor((lot-1)/24)].flow>1&&cost<=investor.cash&&!lotOwner(r,lot)&&!investor.lots.includes(lot)&&!Object.values(city.sleep).some(ids=>ids.includes(lot))){
    investor.lots.push(lot);investor.cash-=cost;city.rev++
   }
  }
  for(const zone of zones){
   const event=Math.random();
   zone.text=event<.12?"지역 축제":event<.24?"도로 공사":"일상 소비";
   zone.flow=(event<.12?1.35:event<.24?.67:1)*(.9+Math.random()*.2);
   zone.budget=Math.min(1650000,Math.floor(zone.budget*.88)+Math.round(145000*zone.flow*e.demand))
  }
 }
 if(e.cycle%20===0&&city.people){
  const spend=Array(6).fill(0),entries=Object.values(city.blocks||{});
  for(const [k,h] of city.people.entries()){
   const zone=zones[h.district],job=entries.some(z=>z.store?.job?.resident===k||z.store?.late?.resident===k);
   const housed=entries.some(z=>z.family?.resident===k);
   // One commuting household per district. Local employment replaces outside wages.
   const commuter=k>=18&&!job;
   h.income=Math.round((commuter?1250000:job?3500:6500+k%4*700)*zone.flow*e.demand);
   if(commuter)h.income=Math.min(Math.max(0,5000000-h.cash),Math.round(h.income*.52)); // after off-map living expenses
   h.cash+=h.income;
   h.spend=Math.max(0,Math.min(1800000-zone.budget,Math.floor(h.cash*.15),Math.round((housed?11500:8400)*(1+k%3*.09)*zone.flow)));
   h.cash-=h.spend;zone.budget+=h.spend;spend[h.district]+=h.spend
  }
  // Local purchasing power responds gradually to actual household spending.
  city.purchase=spend.map((paid,z)=>(city.purchase?.[z]??1)*.75+.25*clamp(.72+paid/120000,.78,1.22))
 }
 const blocks=city.blocks;if(!blocks)return;
 const agent=city.agency;
 if(agent&&e.cycle%20===0)for(const s of agent.port!.sites){
  const n=s.lot!,d=district(city,n),t=blocks[n]?.store;
  
  if(t?.boss!=="@local")continue;
  const cost=30*stockPrice(e,t.kind);
  if(t.stock<=15&&agent.cash>=cost&&cashMove(agent,-cost)){t.stock+=30;t.profit-=cost}
  if(t.stock&&zones[d].flow>.6)staff64(agent,t,d)
 }
 // One active-store census per cycle. A closed branch contributes neither competition nor reach.
 let pulse:ReturnType<typeof districtPulse>|undefined;
 const competition=new Map<string,number>(),brands=new Map<string,Set<number>>();
 const brand=(t:Outlet)=>JSON.stringify([t.boss,t.kind,t.name]);
 for(const [id,b] of Object.entries(blocks)){
  const t=b.store;if(!t||t.closed||!t.stock)continue;
  const area=district(city,+id),key=area+"/"+t.kind;
  competition.set(key,(competition.get(key)||0)+1);
  const k=brand(t),reach=brands.get(k)||new Set<number>();reach.add(area);brands.set(k,reach)
 }
 for(const [id,z] of Object.entries(blocks)){
  const n=+id,l=z.lease,s=lotOwner(r,n)?.port?.sites.find(x=>x.lot===n);let owner=lotOwner(r,n);
  if(!owner||!s){clearBlock(r,n);continue}
  if(z.build&&z.build<=e.cycle){
   if(z.fresh){delete z.fresh;delete z.build;houseLog(owner,n,"신축 준공",0);city.rev++;continue}
   s.built=true;s.factor*=1.12;s.value=Math.round(s.value*1.12);delete z.build;
   houseLog(owner,n,"증축 완료 · 가치 기준 +12%",0);city.rev++
  }
  if(z.family&&z.family.due<=e.cycle){
   const f=z.family;if(!cashMove(owner,f.rent))continue;rentReceipt(e,owner,n,"AI 월세",f.rent);houseLog(owner,n,"AI 가구 임대료",f.rent);f.due+=20;
   if(!--f.left)delete z.family;city.rev++
  }
  if(z.sale?.notice){
   if(!s.debt||s.value*.98>z.sale.price||s.value*1.25<z.sale.price){
    refundBid(r,n,z);houseLog(owner,n,"채무 정리 예고 취소 · 상환 또는 가격 변경",0)
   }else if(z.sale.notice<=e.cycle){
    delete z.sale.notice;city.rev++;houseLog(owner,n,"채무 정리 경매 개시",0)
   }
  }
  if(z.sale&&z.sale.due<=e.cycle){
   if(z.sale.mode==="auction"&&z.sale.buyer)settleBid(r,n,z,s);else refundBid(r,n,z);owner=lotOwner(r,n)!
  }
  const t=z.store;
  if(t){
   const p=cityActor(r,t.boss);
   if(!p){closeOutlet(r,n,z);continue}
   for(const slot of ["job","late"] as const){const j=t[slot];
   if(j&&(j.worker||j.ai)&&j.due<=e.cycle){
    const worker=j.worker?r.players[j.worker]:undefined;
    if(worker||j.ai){
     if(j.resident!=null&&city.people)city.people[j.resident].cash+=j.reserve;
     if(worker){cashMove(worker,j.reserve);houseLog(worker,n,"급여 지급",j.reserve)}
     houseLog(p,n,"급여 비용",-j.reserve);t.profit-=j.reserve;
     j.reserve=0;
     if(townCash(r,p)>=j.wage&&cashMove(p,-j.wage)){j.reserve=j.wage;j.due+=20}
     else {delete t[slot];r.city!.rev++}
    }else endJob(r,n,t,e.cycle,slot)
   }}
   if(t.due<=e.cycle){
    t.due+=20;
    const promo=t.promo?.left?t.promo:null;
    if(promo)promo.left--;
    if(!t.closed){
     const rivals=competition.get(district(city,n)+"/"+t.kind)||0;
     const reach=brands.get(brand(t))?.size||1;
     const layout=t.floor?floorStats(t.floor,t.floor,t.kind,t.scale||1):null;
     const zone=zones[district(city,n)],service=layout?.service??(t.plan||0).toString(2).split("1").length-1;
     const hq=t.chain?.active?blocks[t.chain.hq]?.store:undefined;
     const franchisor=hq&&!hq.closed&&r.players[hq.boss];
     const staffing=[t.job,t.late].reduce((v,j)=>{
      if(!j||!j.worker&&!j.ai)return v;
      const start=j.start??8,h=j.hours??(j.part?4:8);
      const busy=[0,1,4].includes(t.kind)?11:15;
      return v+(j.part?2:5)*Math.min(1.25,h/(j.part?4:8))*(start<=busy&&busy<start+h?1.15:.8)
     },0);
     const local=(pulse??=districtPulse(city,e.cycle))[district(city,n)];
     const works=city.works?.[district(city,n)+(s.metro&&n>144?6:0)];
     const amenity=works&&works.until>e.cycle?1.12+Math.min(4,local.count)*.01:1;
     const campaign=promo?(promo.mode?1.38:1.18):1;
     const demand=local.demand[t.kind]/100*amenity*campaign*(1+.025*(t.stars||0))*(franchisor?1.12:1)*(1+.03*Math.min(3,reach-1))*zone.flow*e.demand*(.72+Math.random()*.55)*(1-t.price*.24)*(s.metro?Math.min(1.8,(s.value/1e10)**.2):s.factor**.4)*(1+Math.min(20,t.age)*.008)/(1+.22*Math.max(0,rivals-1));
     const scale=t.scale||1;
     const ticket=retailPrice(t);
     const units=Math.min(t.stock,Math.floor(zone.budget*scale/ticket),layout?.capacity??(4+(6-service)*3+t.level),Math.floor((3+service+t.level*2+staffing)*t.hours/8*demand));
     const gross=units*ticket;
     const energy=(layout?.upkeep||0)+scale*Math.ceil((100+t.kind*8)*t.hours*(e.quotes[1].ref/products[1][3])+t.level*400);
     const royalty=franchisor?Math.floor(gross*.05):0,tax=Math.floor(gross*.04),delta=gross-energy-tax-royalty;
     if(townCash(r,p)+delta<0){t.closed=true;houseLog(p,n,"비용 부족 · 휴업",0)}
     else{
      if(franchisor&&hq&&t.chain){
       if(royalty){cashMove(franchisor,royalty);hq.profit+=royalty;houseLog(franchisor,t.chain.hq,"HB-"+n+" 가맹료 수입",royalty);houseLog(p,n,"영업 현금흐름 중 가맹료",-royalty)}
       if(!--t.chain.left){delete t.chain;city.rev++}
      }
      if(promo){promo.sold+=units;promo.receipts+=gross}
      zone.budget-=gross/scale;t.stock-=units;if(t.stock<10)delete t.quote;t.age++;t.sales=gross;t.cost=energy;t.tax=tax;
      const before=p.cash;t.profit+=delta;cashMove(p,delta);if(tax)taxSlip(p,e,n,"영업 매출세",tax,tax,before,gross);houseLog(p,n,"영업 현금흐름",delta)
     }
    }
    if(promo&&!promo.left){
     const success=promo.sold>=promo.goal;
     if(success)t.stars=Math.min(4,(t.stars||0)+1);
     houseLog(p,n,"판촉 "+(success?"달성":"종료")+" · "+promo.sold+"개 판매",0)
    }
   }
  }
  if(l?.tenant&&l.due<=e.cycle){
   const tenant=r.players[l.tenant];
   if(!tenant||townCash(r,tenant)<l.rent){if(!tenant)rentReceipt(e,owner,n,"계약 종료",0,0,0,l.rent);endLease(r,n,z,l.rent);r.city!.rev++;continue}
   if(!cashMove(tenant,-l.rent))continue;
   if(!cashMove(owner,l.rent)){cashMove(tenant,l.rent);continue}
   rentReceipt(e,owner,n,l.rent?"월세":"전세",l.rent);
   houseLog(tenant,n,"임차료",-l.rent);houseLog(owner,n,"임대료",l.rent);
   l.due+=20;
   if(--l.left<=0){endLease(r,n,z);r.city!.rev++}
  }
 }
}
