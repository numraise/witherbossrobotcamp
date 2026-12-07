const {test,after}=require('node:test'),assert=require('node:assert/strict');
const {io:client}=require('socket.io-client');const {server,io,getGame,tick}=require('../server');const clients=[];
after(()=>{clients.forEach(c=>c.disconnect());io.close();server.close();});
test('rank selection is atomic, unordered, reserved on disconnect and reclaimable with token',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const connect=()=>new Promise(r=>{const c=client(url,{transports:['websocket'],reconnection:false});clients.push(c);c.on('connect',()=>r(c));});
 const join=(c,data)=>new Promise(r=>c.emit('join',data,r));const a=await connect(),b=await connect();
 for(const rank of [undefined,0,5,'3',1.5])assert.ok((await join(a,{rank})).error);
 const results=await Promise.all([join(a,{rank:3}),join(b,{rank:3})]);assert.equal(results.filter(r=>r.id).length,1);assert.equal(getGame().players.size,1);
 const winner=results[0].id?a:b,loser=winner===a?b:a,claim=results.find(r=>r.id);assert.equal(claim.slot,2);assert.equal(claim.rank,3);
 assert.ok((await join(loser,{rank:4})).id);winner.disconnect();await new Promise(r=>setTimeout(r,30));
 const c=await connect();assert.ok((await join(c,{rank:3})).error);assert.equal((await join(c,{token:claim.token})).id,claim.id);
 c.disconnect();await new Promise(r=>setTimeout(r,30));tick(getGame(),Date.now()+61000,.05);
 const d=await connect();assert.ok((await join(d,{rank:3})).id);assert.equal(new Set([...getGame().players.values()].map(p=>p.slot)).size,getGame().players.size);
});
