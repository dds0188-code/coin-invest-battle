import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const port = 8787;
const base = `http://127.0.0.1:${port}`;
const stateDir = await mkdtemp(join(tmpdir(), "coin-battle-do-"));
const child = spawn(process.execPath, ["node_modules/wrangler/bin/wrangler.js", "dev", "--local","--inspector-port","9231", "--ip", "127.0.0.1", "--port", String(port), "--persist-to", stateDir, "--log-level", "error"], { stdio: ["ignore", "pipe", "pipe"] });
let logs = "";
child.stdout.on("data", chunk => { logs += chunk.toString(); });
child.stderr.on("data", chunk => { logs += chunk.toString(); });

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    if (child.exitCode !== null) throw new Error("Wrangler dev exited early: " + logs);
    try {
      const response = await fetch(base + "/", { signal: AbortSignal.timeout(1000) });
      if (response.ok) return;
    } catch {}
    await delay(500);
  }
  throw new Error("Wrangler dev did not become ready: " + logs);
}
async function call(path, { token, method = "GET", body } = {}) {
  const response = await fetch(base + "/api" + path, {
    method,
    headers: { "content-type": "application/json", ...(token ? { authorization: "Bearer " + token } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(15000)
  });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
}
function ok(result, label) {
  assert.equal(result.status, 200, label + " failed (" + result.status + "): " + JSON.stringify(result.data));
  return result.data;
}

try {
  await waitForServer();
  const suffix = Math.random().toString(36).slice(2, 9);
  const accounts = await Promise.all(Array.from({ length: 6 }, async (_, index) => {
    const username = `qa${suffix}${index}`;
    const password = "TestOnly-" + Math.random().toString(36) + "-A9!";
    const result = ok(await call("/auth/register", { method: "POST", body: { username, password } }), "register " + index);
    return { username, password, token: result.token, user: result.user };
  }));
  const startingCash = 10_000_000;
  const created = ok(await call("/rooms", { token: accounts[0].token, method: "POST", body: { maxPlayers: 5, startingCash, duration: 1800, allowLateJoin: true } }), "create room");
  const code = created.room.code;
  assert.equal(created.room.players.length, 1, "host should be the first participant");

  const joins = await Promise.all(accounts.slice(1, 5).map(account => call(`/rooms/${code}/join`, { token: account.token, method: "POST", body: {} })));
  joins.forEach((result, index) => ok(result, "concurrent join " + (index + 2)));
  const fullRoom = ok(await call(`/rooms/${code}`, { token: accounts[0].token }), "room state after joins");
  assert.equal(fullRoom.room.players.length, 5, "room must contain exactly five players");

  const sixthJoin = await call(`/rooms/${code}/join`, { token: accounts[5].token, method: "POST", body: {} });
  assert.equal(sixthJoin.status, 409, "sixth player must be rejected");
  assert.match(sixthJoin.data.error || "", /정원|5명/, "sixth-player rejection should explain room capacity");

  assert.equal((await call(`/rooms/${code}`, {token:accounts[5].token})).status, 403, "non-member must not read room state");
  assert.equal(fullRoom.room.playerFills, undefined, "raw private execution history must not be exposed");
  assert.equal(fullRoom.room.playerHistory, undefined, "raw private equity history must not be exposed");

  const hostVisits = ok(await call("/room-history",{token:accounts[0].token}),"host room history").rooms;
  assert.ok(hostVisits.some(v=>v.code===code&&v.isHost===true),"created rooms must be stored");
  const memberVisits = ok(await call("/room-history",{token:accounts[1].token}),"member room history").rooms;
  assert.ok(memberVisits.some(v=>v.code===code&&v.isHost===false),"joined rooms must be stored");
  assert.equal(ok(await call("/room-history",{token:accounts[5].token}),"outsider room history").rooms.length,0);
  assert.equal((await call(`/rooms/${code}/remember`,{token:accounts[5].token,method:"POST",body:{}})).status,403,"legacy restore cannot bypass membership");
  assert.equal((await call("/auth/room-history/remember",{method:"POST",body:{identity:accounts[5].user,visit:{code}}})).status,404,"internal history writes cannot be exposed through auth");
  assert.equal((await call("/room-history")).status,401,"room history requires authentication");
  const otherRoom = ok(await call("/rooms",{token:accounts[1].token,method:"POST",body:{startingCash,maxPlayers:1,duration:60}}),"second room").room;
  const secondLogin = ok(await call("/auth/login",{method:"POST",body:{username:accounts[1].username,password:accounts[1].password}}),"another session").token;
  const acrossSessions=ok(await call("/room-history",{token:secondLogin}),"same account other session").rooms;
  assert.deepEqual(new Set(acrossSessions.map(v=>v.code)),new Set([code,otherRoom.code]),"account should keep multiple room entries across sessions");
  await call(`/rooms/${code}/join`,{token:secondLogin,method:"POST",body:{}});
  assert.equal(ok(await call("/rooms",{token:secondLogin}),"reopen room history").rooms.length,2,"reentry must not duplicate entries");
  assert.equal(ok(await call(`/rooms/${code}/remember`,{token:secondLogin,method:"POST",body:{}}),"restore prior member").ok,true);

  const buys = await Promise.all(accounts.slice(0, 5).map(account => call(`/rooms/${code}/trade`, { token: account.token, method: "POST", body: { symbol: "BTC", side: "buy", quantity: 0.001 } })));
  buys.forEach((result, index) => ok(result, "simultaneous market buy " + index));
  const afterBuys = await Promise.all(accounts.slice(0, 5).map(account => call(`/rooms/${code}`, { token: account.token })));
  afterBuys.forEach((result, index) => {
    const room = ok(result, "player state " + index).room;
    const execution = buys[index].data.executed;
    assert.ok(Math.abs((room.me.holdings.BTC || 0) - 0.001) < 1e-10, "player " + index + " BTC holding mismatch");
    assert.ok(Math.abs(room.me.cash - (startingCash - execution.total)) < 0.01, "player " + index + " cash debit mismatch");
    assert.ok(Math.abs(execution.total - execution.price * 0.001) < 0.01, "player " + index + " fill total mismatch");
  });

  const personalAfterBuys = ok(await call("/rooms/" + code, { token: accounts[2].token }), "personal fills after buy").room.me;
  assert.equal(personalAfterBuys.fillCount, 1, "personal ledger should record the market buy");
  assert.ok(Math.abs(personalAfterBuys.avgCost.BTC - afterBuys[2].data.room.coins.find(coin => coin.symbol === "BTC").price) < 0.01, "average cost should persist after refresh");
  const partialSale = ok(await call("/rooms/" + code + "/trade", { token: accounts[2].token, method: "POST", body: { symbol: "BTC", side: "sell", quantity: 0.0005 } }), "partial sale for realized PnL");
  assert.ok(Number.isFinite(partialSale.room.me.realizedPnl), "partial sale should calculate realized PnL");
  assert.equal(partialSale.room.me.fillCount, 2, "personal ledger should retain both sides of trading");

  const currentPrice = afterBuys[0].data.room.coins.find(coin => coin.symbol === "BTC").price;
  const sellPrice = currentPrice * 1.02;
  const buyPrice = currentPrice * 1.04;
  ok(await call(`/rooms/${code}/order`, { token: accounts[0].token, method: "POST", body: { symbol: "BTC", side: "sell", quantity: 0.001, price: sellPrice } }), "resting sell order");
  ok(await call(`/rooms/${code}/order`, { token: accounts[1].token, method: "POST", body: { symbol: "BTC", side: "buy", quantity: 0.001, price: buyPrice } }), "crossing buy order");
  const sellerState = ok(await call(`/rooms/${code}`, { token: accounts[0].token }), "seller state after match").room;
  const buyerState = ok(await call(`/rooms/${code}`, { token: accounts[1].token }), "buyer state after match").room;
  assert.ok(sellerState.me.cash > startingCash - currentPrice * 0.001, "seller did not receive limit-order proceeds");
  assert.ok(Math.abs(buyerState.me.holdings.BTC - 0.002) < 1e-10, "buyer did not receive matched BTC");
  assert.equal(sellerState.orders.length, 0, "matched limit orders should be removed");
  assert.ok(sellerState.fills.filter(fill => fill.symbol === "BTC").length >= 4, "both sides of the match should be recorded");

  const racePrice = buyerState.coins.find(coin => coin.symbol === "BTC").price;
  const raceQuantity = (startingCash / racePrice) * 0.6;
  const overspendRace = await Promise.all([0, 1].map(() => call(`/rooms/${code}/trade`, { token: accounts[4].token, method: "POST", body: { symbol: "BTC", side: "buy", quantity: raceQuantity } })));
  assert.equal(overspendRace.filter(result => result.status === 200).length, 1, "exactly one competing oversized buy should succeed");
  assert.equal(overspendRace.filter(result => result.status !== 200).length, 1, "the second competing buy should be rejected");
  const raceState = ok(await call(`/rooms/${code}`, { token: accounts[4].token }), "balance after overspend race").room;
  assert.ok(raceState.me.cash >= -1e-7, "concurrent trades must never make cash negative");

  const verifications = await Promise.all(accounts.slice(0, 5).map(account => call("/auth/verify", { token: account.token, method: "POST", body: {} })));
  verifications.forEach((result, index) => {
    const data = ok(result, "reconnect verification " + index);
    assert.equal(data.userId, accounts[index].user.id, "reconnect must restore the correct identity");
  });

  const pendingSellPrice = raceState.coins.find(coin => coin.symbol === "BTC").price * 1.1;
  ok(await call(`/rooms/${code}/order`, { token: accounts[2].token, method: "POST", body: { symbol: "BTC", side: "sell", quantity: 0.0001, price: pendingSellPrice } }), "pending order before finish");
  const beforeFinish = ok(await call(`/rooms/${code}`, { token: accounts[0].token }), "state before finish").room;
  assert.equal(beforeFinish.orders.length, 1, "test pending order should remain open");
  ok(await call(`/rooms/${code}/finish`, { token: accounts[0].token, method: "POST", body: {} }), "finish match");
  const rejectedTrade = await call(`/rooms/${code}/trade`, { token: accounts[2].token, method: "POST", body: { symbol: "BTC", side: "buy", quantity: 0.001 } });
  assert.equal(rejectedTrade.status, 409, "finished match must reject trades");
  const finishedState = ok(await call(`/rooms/${code}`, { token: accounts[0].token }), "finished room state").room;
  assert.equal(finishedState.status, "finished");
  assert.equal(finishedState.orders.length, 0, "finishing a match must clear resting orders");

  ok(await call(`/rooms/${code}/reset`, { token: accounts[0].token, method: "POST", body: {} }), "reset match");
  const resetStates = await Promise.all(accounts.slice(0, 5).map(account => call(`/rooms/${code}`, { token: account.token })));
  resetStates.forEach((result, index) => {
    const room = ok(result, "reset player state " + index).room;
    assert.equal(room.status, "running");
    assert.equal(room.players.length, 5);
    assert.equal(room.me.cash, startingCash);
    assert.deepEqual(room.me.holdings, {});
    assert.equal(room.me.trades, 0);
    assert.equal(room.me.orders.length, 0);
    assert.equal(room.fills.length, 0);
  });

  const waiting = ok(await call("/rooms", {token:accounts[0].token, method:"POST", body:{startingCash,maxPlayers:2.9,duration:120,allowLateJoin:false}}), "closed room waiting").room;
  assert.equal(waiting.settings.maxPlayers,2);
  assert.equal(waiting.status,"waiting"); assert.equal(waiting.endsAt,null);
  const waitingCode=waiting.code;
  assert.equal((await call(`/rooms/${waitingCode}/trade`,{token:accounts[0].token,method:"POST",body:{symbol:"BTC",side:"buy",quantity:0.001}})).status,409);
  ok(await call(`/rooms/${waitingCode}/join`,{token:accounts[1].token,method:"POST",body:{}}),"join before start");
  assert.equal((await call(`/rooms/${waitingCode}/start`,{token:accounts[1].token,method:"POST",body:{}})).status,403);
  const started=ok(await call(`/rooms/${waitingCode}/start`,{token:accounts[0].token,method:"POST",body:{}}),"host start").room;
  assert.equal(started.status,"running");assert.ok(started.endsAt>Date.now());
  assert.equal((await call(`/rooms/${waitingCode}/start`,{token:accounts[0].token,method:"POST",body:{}})).status,409);
  assert.equal((await call(`/rooms/${waitingCode}/join`,{token:accounts[2].token,method:"POST",body:{}})).status,409);
  assert.equal((await call(`/rooms/${waitingCode}/finish`,{token:accounts[0].token})).status,405);
  const action=(name,index)=>call(`/rooms/${waitingCode}/${name}`,{token:accounts[index].token,method:"POST",body:{}});
  assert.equal((await action("delete",0)).status,409);
  assert.equal(ok(await action("finish",0),"manual stop").room.stopped,true);
  assert.equal((await action("delete",1)).status,403);
  ok(await action("delete",0),"host delete");
  for(const index of [0,1]){
    for(const path of ["/rooms","/room-history"]){
      const list=ok(await call(path,{token:accounts[index].token}),"after delete").rooms;
      assert.ok(list.some(item=>item.code===code));
      assert.ok(!list.some(item=>item.code===waitingCode));
    }
    for(const name of ["join","remember","reset"])assert.equal((await action(name,index)).status,404);
  }
  const short=ok(await call("/rooms",{token:accounts[0].token,method:"POST",body:{startingCash,duration:1,maxPlayers:1}}),"deadline room").room;
  await delay(1200);
  assert.equal((await call(`/rooms/${short.code}/trade`,{token:accounts[0].token,method:"POST",body:{symbol:"BTC",side:"buy",quantity:0.001}})).status,409,"no trading after deadline even before alarm");
  assert.equal(ok(await call(`/rooms/${short.code}`,{token:accounts[0].token}),"deadline state").room.status,"finished");

  console.log(JSON.stringify({
    result: "PASS",
    mode: "local Wrangler + Durable Objects (isolated test storage; production untouched)",
    roomCode: code,
    registeredSyntheticAccounts: 6,
    concurrentJoins: 4,
    playerCount: 5,
    sixthPlayerRejected: sixthJoin.status,
    simultaneousMarketBuys: buys.length,
    limitOrderMatching: "PASS",
    concurrentOverspendRace: overspendRace.map(result => result.status),
    reconnects: verifications.length,
    finishTradeLock: rejectedTrade.status,
    resetBalances: resetStates.length,
    productionDataTouched: false
  }, null, 2));
} catch (error) {
  console.error("INTEGRATION TEST FAILED:", error);
  console.error(logs);
  process.exitCode = 1;
} finally {
  child.kill("SIGTERM");
  await delay(300);
  await rm(stateDir, { recursive: true, force: true });
}

