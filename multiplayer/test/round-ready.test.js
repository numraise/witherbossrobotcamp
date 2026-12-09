const {test}=require('node:test'),assert=require('node:assert/strict');
const {createGame,tick,performAction}=require('../server');
const {beginRoundReady,markRoundReady,waitForRoundReady}=require('../round-ready');
function setup(){const g=createGame();g.phase='playing';for(const id of ['a','b'])g.players.set(id,{id,connected:true,hp:300,x:3,z:0,y:0});g.autoFight.enabled=true;beginRoundReady(g);return g;}
test('restart waits indefinitely for every connected rendered client then counts down',()=>{
 const g=setup();markRoundReady(g,'a','old-round');assert.deepEqual(g.startup.ready,[]);
 markRoundReady(g,'a',g.roundId);tick(g,10000,.05);assert.equal(g.boss.x,0);assert.equal(g.boss.special,null);assert.equal(g.skulls.length,0);assert.equal(g.players.get('a').hp,300);assert.equal(performAction(g,g.players.get('a'),'attack',10000).ok,false);
 markRoundReady(g,'b',g.roundId);assert.equal(waitForRoundReady(g,20000),true);assert.equal(waitForRoundReady(g,22999),true);assert.equal(waitForRoundReady(g,23000),false);assert.equal(g.startup,null);assert.equal(g.boss.skullNext.boss,27000);assert.equal(g.autoFight.nextAt,28000);
});
test('disconnected clients do not block; a newly connected client cancels the countdown',()=>{
 const g=setup();markRoundReady(g,'a',g.roundId);g.players.get('b').connected=false;waitForRoundReady(g,1000);assert.equal(g.startup.countdownAt,4000);g.players.get('b').connected=true;waitForRoundReady(g,2000);assert.equal(g.startup.countdownAt,0);
});
