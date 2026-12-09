const {test}=require('node:test'),assert=require('node:assert/strict');
const {io:connect}=require('socket.io-client');
const {server,io,getGame}=require('../server');
test('accepted touch actions send a reliable attack event; rejected actions do not',async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const client=connect('http://127.0.0.1:'+server.address().port,{transports:['websocket']});
 try{
 await new Promise(r=>client.on('connect',r));
 const joined=await client.emitWithAck('join',{rank:1});assert.ok(joined.id);
 const g=getGame(),p=g.players.get(joined.id);g.phase='playing';p.x=3;p.z=0;g.boss.nextAttack=Date.now()+999999;
 const events=[];client.on('player-attack',event=>events.push(event));
 const hp=g.boss.hp;assert.equal((await client.emitWithAck('action','attack')).ok,true);
 assert.equal(events.length,1);assert.equal(events[0].id,p.id);assert.equal(events[0].stamp,p.attackFxUntil);assert.equal(events[0].roundId,g.roundId);assert.ok(g.boss.hp<hp);
 assert.equal((await client.emitWithAck('action','attack')).ok,false);assert.equal(events.length,1);
 }finally{client.disconnect();await new Promise(r=>io.close(r));}
});
