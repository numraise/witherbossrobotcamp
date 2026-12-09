const {test,after}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {io:connect}=require('socket.io-client'),{server,io,getGame}=require('../server');const clients=[];
after(()=>{clients.forEach(c=>c.disconnect());io.close();server.close();});
test('admin reselection stops game, clears all four claims and invalidates old reconnect tokens',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port,request=(c,e,data)=>new Promise(r=>c.emit(e,data,r));
 async function client(){const c=connect(url,{transports:['websocket'],reconnection:false});clients.push(c);await new Promise(r=>c.on('connect',r));return c;}
 const admin=await client();assert.ok((await request(admin,'admin-auth',fs.readFileSync(path.join(__dirname,'../.admin-key'),'utf8').trim())).ok);
 const players=await Promise.all([client(),client(),client(),client()]),claims=[];for(let i=0;i<4;i++)claims.push(await request(players[i],'join',{rank:i+1}));
 assert.equal((await request(players[0],'admin-command','select-characters')).ok,false);assert.equal(getGame().players.size,4);
 for(const phase of ['playing','paused','won','lost']){getGame().phase=phase;getGame().boss.special={type:'blackhole'};const oldRound=getGame().roundId;assert.ok((await request(admin,'admin-command','select-characters')).ok);assert.equal(getGame().phase,'lobby');assert.notEqual(getGame().roundId,oldRound);assert.equal(getGame().players.size,0);assert.equal(getGame().scores.size,0);assert.equal(getGame().boss.special,null);
 assert.ok((await request(players[0],'join',{token:claims[0].token})).error);for(let i=0;i<4;i++){const r=await request(players[i],'join',{rank:4-i});assert.ok(r.id);assert.equal(r.rank,4-i);claims[i]=r;}}
});
