import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(resolve(root, "public/index.html"), "utf8");
const server = readFileSync(resolve(root, "src/index.ts"), "utf8");
const capacitySelect = html.match(/<select id="maxplayers">([\s\S]*?)<\/select>/);
if (!capacitySelect) throw new Error("Room capacity selector is missing.");
const capacityOptions = [...capacitySelect[1].matchAll(/<option(?:\s+selected)?>(\d+)<\/option>/g)].map(match => Number(match[1]));
if (capacityOptions.length !== 10 || capacityOptions.some((value, index) => value !== index + 1) || !/<option selected>5<\/option>/.test(capacitySelect[1])) {
  throw new Error("Room capacity selector must offer 1–10 players and default to 5.");
}
if (!server.includes("capacity(settings?.maxPlayers??5)")) {
  throw new Error("Server room creation must clamp configured capacity.");
}
if (!server.includes("!i.admin&&(room.publicMarket?members(room).length>=30:members(room).length>=capacity(room.settings.maxPlayers)")) {
  throw new Error("Server room joining must enforce the participant cap excluding the operator.");
}

const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
if (scripts.length === 0) throw new Error("No inline application script found.");
for (const [index, match] of scripts.entries()) {
  try { new Function(match[1]); }
  catch (error) { throw new Error("Inline script " + (index + 1) + " has a syntax error: " + error.message); }
}
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicates.length) throw new Error("Duplicate HTML ids: " + [...new Set(duplicates)].join(", "));
const source = scripts.map(match => match[1]).join("\\n");
if (source.includes('$("ordertype").onchange();')) {
  throw new Error("Do not invoke the order-type change handler before assigning it.");
}
for (const id of ["buy", "sell", "submittrade", "finish", "reset"]) {
  if (!source.includes('$("' + id + '").onclick=')) {
    throw new Error("Missing interactive handler for #" + id + ".");
  }
}
for (const [label, fragment] of [
  ["account ID index write", '["account-id:"+account.id]:account'],
  ["direct session account lookup", 'this.state.storage.get<Account>("account-id:"+s.userId)'],
  ["legacy account index migration", 'this.state.storage.put("account-id:"+a.id,a)'],
  ["room collision guard", 'this.state.storage.get<Room>("room"))return fail("방 코드가 이미 사용 중입니다.",409)'],
  ["room code collision retry", "for(let attempt=0;attempt<5;attempt++)"],
  ["manual finish clears resting orders", 'room.status="finished";room.orders=[];'],
  ["automatic finish clears resting orders", 'if(room.endsAt&&now>=room.endsAt){room.status="finished";room.orders=[];']
]) {
  if (!server.includes(fragment)) throw new Error("Missing server regression guard: " + label);
}
if (!html.includes("시세 15초 / 동기화 5초")) {
  throw new Error("Market refresh/sync label must advertise 15-second prices and five-second room sync.");
}
for (const [label, fragment] of [
  ["five-second room polling", "setInterval(refresh,5000)"],
  ["hidden-tab polling pause", 'document.addEventListener("visibilitychange"'],
  ["single-flight refresh", "if(!roomCode||refreshing||document.hidden)return"],
  ["finished-match trade lock", 'const tradingEnabled=room.status==="running"']
]) {
  if (!source.includes(fragment)) throw new Error("Missing UI regression guard: " + label);
}
for (const [label, fragment] of [
  ["average cost basis", "avgCost[buy.symbol]=(buyerQty*buyerCost+amount)/(buyerQty+qty)"],
  ["realized profit and loss", "realizedPnl=(seller.realizedPnl||0)+(price-(seller.avgCost?.[sell.symbol]||price))*qty"],
  ["player equity history", "room.playerHistory.push({t:now,values:"],
  ["market volume accounting", "tradedCoin.volume=(tradedCoin.volume||0)+amount"],
  ["public portfolio analytics", "unrealizedPnl:Object.entries(p.holdings)"],
  ["per-player performance series", "performanceHistory:[{t:Math.max(p.joinedAt,room.startedAt),value:room.settings.startingCash}"],
  ["personal execution ledger", "recentFills:(room.playerFills?.[userId]||room.fills.filter(f=>f.userId===userId))"],
  ["market breadth summary", "marketChange:room.coins.reduce"],
  ["news sentiment metadata", "sentiment:positive?\"positive\":\"negative\""],
  ["legacy cost basis migration", "player.avgCost??=Object.fromEntries"],
  ["persisted legacy cost basis migration", "if(!player.avgCost){player.avgCost=Object.fromEntries"],
  ["per-player durable fill ledger", "room.playerFills??={}"],
  ["bounded personal fill history", "if(personal.length>500)personal.length=500"],
  ["personal fill count", "fillCount:(room.playerFills?.[userId]"]
]) {
  if (!server.includes(fragment)) throw new Error("Missing portfolio/market feature: " + label);
}
for (const [label, fragment] of [
  ["portfolio analytics panel", 'id="portfolioMetrics"'],
  ["equity performance chart", 'id="performanceChart"'],
  ["market volume column", "<th>전체 / 유저<br>거래대금</th>"],
  ["escaped player names", "esc(x.username)"],
  ["aggregated order book", "const groupedLevels=Object.values"],
  ["best bid and ask spread", "호가 스프레드"],
  ["portfolio allocation", 'id="allocation"'],
  ["personal trade history panel", 'id="myfills"']
]) {
  if (!html.includes(fragment)) throw new Error("Missing UI feature: " + label);
}
console.log("UI syntax OK: " + scripts.length + " script block(s), " + ids.length + " unique element IDs; multiplayer/auth regression guards OK.");

