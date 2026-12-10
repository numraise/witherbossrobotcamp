const {test}=require('node:test'),assert=require('node:assert/strict');
const {getGame,adminCommand,tick,performAction}=require('../server');
function start(){adminCommand('restart',1000);const g=getGame();g.players.clear();for(let i=0;i<4;i++)g.players.set('p'+i,{id:'p'+i,kind:'player',rank:i+1,connected:true,hp:300,maxHp:300,x:20+i,z:20,y:4,vy:3,model:'enderdragon',lastInput:2000,input:{x:1,z:1,fly:1}});return g;}
test('UpPower heals exactly 1000, tints boss, freezes all players for 3s and prevents duplicate casts',()=>{
 const g=start();assert.equal(adminCommand('uppower',2000).ok,true);assert.equal(g.boss.hp,4000);assert.equal(g.boss.maxHp,4000);assert.equal(g.boss.upPowered,true);assert.equal(adminCommand('uppower',2100).ok,false);assert.equal(adminCommand('star',2100).ok,false);
 const before=[...g.players.values()].map(p=>[p.x,p.y,p.z]);tick(g,4999,.05);assert.deepEqual([...g.players.values()].map(p=>[p.x,p.y,p.z]),before);
 for(const p of g.players.values())for(const action of ['attack','super','power','guard','jump'])assert.equal(performAction(g,p,action,4999).ok,false);
 for(const p of g.players.values())p.lastInput=5000;tick(g,5000,.05);assert.ok(g.players.get('p0').x>before[0][0]);
});
test('pause shifts UpPower, restart clears color and lock, and invalid phases reject activation',()=>{
 const g=start();adminCommand('uppower',2000);adminCommand('pause',2500);assert.equal(adminCommand('uppower',2600).ok,false);adminCommand('resume',7500);assert.equal(g.boss.upPowerUntil,10000);adminCommand('restart',8000);assert.equal(getGame().boss.upPowered,undefined);assert.equal(getGame().boss.upPowerUntil,undefined);getGame().startup={};assert.equal(adminCommand('uppower',8001).ok,false);delete getGame().startup;getGame().boss.hidden=true;assert.equal(adminCommand('uppower',8002).ok,false);
});
