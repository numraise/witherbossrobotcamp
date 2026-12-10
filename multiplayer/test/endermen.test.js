const {test}=require('node:test'),assert=require('node:assert/strict');
const {createGame,performAction,tick,adminCommand,getGame}=require('../server');const {summonEndermen,tickEndermen}=require('../endermen');
const setup=()=>{const g=createGame();g.phase='playing';const p={id:'p',kind:'player',connected:true,hp:300,maxHp:300,power:20,x:0,z:0,y:0,vy:0,attackAt:0,superAt:0,rank:1};g.players.set(p.id,p);return {g,p};};
test('summon creates exactly ten 150 HP enemies and blocks duplicate swarms',()=>{const {g}=setup();assert.equal(summonEndermen(g,1000).ok,true);assert.equal(g.endermen.length,10);assert.ok(g.endermen.every(e=>e.hp===150));assert.equal(g.boss.chargedUntil,11000);assert.equal(summonEndermen(g,12000).ok,false);g.endermen.forEach(e=>e.hp=0);assert.equal(summonEndermen(g,12000).ok,true);g.startup={};assert.equal(summonEndermen(g,15000).ok,false);});
test('charged boss immune to all player hits for exactly ten seconds including split bodies',()=>{for(const name of ['attack','super','power']){const {g,p}=setup();summonEndermen(g,1000);g.endermen.forEach(e=>{e.hp=0;});g.boss.split=true;assert.equal(performAction(g,p,name,10999).ok,false);assert.equal(g.boss.hp,3000);assert.equal(performAction(g,p,name,11000).ok,true);assert.ok(g.boss.hp<3000);}});
test('players damage minions; demo protects them; swarm pursues and attacks living players',()=>{const {g,p}=setup();summonEndermen(g,1000);const e=g.endermen[0];e.x=1;e.z=0;assert.equal(performAction(g,p,'attack',2000).ok,true);assert.equal(e.hp,130);assert.equal(g.boss.hp,3000);assert.equal(p.targetBody,e.id);g.demo=true;performAction(g,p,'attack',2700);assert.equal(e.hp,130);g.demo=false;e.x=10;const old=e.x;let hits=0;tickEndermen(g,4000,.1,()=>hits++);assert.ok(e.x<old);e.x=1;e.y=0;tickEndermen(g,5000,.1,()=>hits++);assert.ok(hits>0);const count=hits;g.boss.hidden=true;tickEndermen(g,7000,.1,()=>hits++);assert.equal(hits,count);});
test('pause preserves shield duration and restart clears swarm',()=>{adminCommand('restart',1000);const g=getGame();assert.equal(adminCommand('enderman',1000).ok,true);adminCommand('pause',2000);adminCommand('resume',7000);assert.equal(g.boss.chargedUntil,16000);adminCommand('restart',8000);assert.equal(getGame().endermen.length,0);assert.equal(getGame().boss.chargedUntil,undefined);});

test('all attack types prioritize distant Endermen after shield expires and never spill damage onto boss',()=>{
 for(const name of ['attack','super','power']){
  const {g,p}=setup();summonEndermen(g,1000);g.endermen.forEach((e,i)=>{e.hp=i<2?1:0;e.x=i?60:40;e.z=0;});
  assert.equal(performAction(g,p,name,12000).ok,true);assert.equal(p.targetBody,'ender-0');assert.equal(g.endermen[0].hp,0);assert.equal(g.boss.hp,3000);assert.equal(g.scores.size,0);
  assert.equal(performAction(g,p,name,40000).ok,true);assert.equal(p.targetBody,'ender-1');assert.equal(g.endermen[1].hp,0);assert.equal(g.boss.hp,3000);
  assert.equal(performAction(g,p,name,70000).ok,true);assert.equal(p.targetBody,'boss');assert.ok(g.boss.hp<3000);
 }
});
test('normal attacks prioritize minions even when boss is hidden, flying or out of range',()=>{
 const {g,p}=setup();summonEndermen(g,1000);g.boss.hidden=true;g.boss.altitude=12;g.boss.x=-76;p.x=76;assert.equal(performAction(g,p,'attack',12000).ok,true);assert.ok(p.targetBody.startsWith('ender-'));assert.equal(g.boss.hp,3000);
});
