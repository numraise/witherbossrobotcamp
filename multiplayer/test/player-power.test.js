const {test}=require('node:test'),assert=require('node:assert/strict');
const {createGame,performAction,getGame,adminCommand}=require('../server');
const player=model=>({id:model,kind:'player',model,connected:true,hp:300,maxHp:300,power:20,x:10,y:1,z:0,attackAt:0,superAt:0,slot:0});
test('all four characters power hits for 2.5x super, scores 10, has independent 20s cooldown',()=>{
 for(const model of ['enderdragon','witherboss','warden2','mutantdrowned']){const g=createGame();g.phase='playing';const p=player(model);g.players.set(p.id,p);assert.equal(performAction(g,p,'power',1000).ok,true);assert.equal(g.boss.hp,2700);assert.equal(g.scores.get(p.id).score,10);assert.equal(p.powerAt,21000);assert.equal(performAction(g,p,'power',20999).ok,false);assert.equal(performAction(g,p,'super',1100).ok,true);assert.equal(g.boss.hp,2580);assert.equal(performAction(g,p,'power',21000).ok,true);assert.equal(g.boss.hp,2280);}
});
test('power enforces red ring, visibility, life and phase without consuming cooldown',()=>{
 const g=createGame(),p=player('warden2');g.phase='playing';p.x=20;assert.equal(performAction(g,p,'power',1000).ok,false);p.x=19.9;g.boss.hidden=true;assert.equal(performAction(g,p,'power',1000).ok,false);g.boss.hidden=false;p.hp=0;assert.equal(performAction(g,p,'power',1000).ok,false);p.hp=300;g.phase='paused';assert.equal(performAction(g,p,'power',1000).ok,false);assert.equal(p.powerAt,undefined);
});
test('power cooldown shifts during pause and resets on restart',()=>{
 adminCommand('restart',1000);const g=getGame(),p=player('warden2');g.players.set(p.id,p);performAction(g,p,'power',1000);adminCommand('pause',1500);adminCommand('resume',4500);assert.equal(p.powerAt,24000);adminCommand('restart',5000);assert.equal(p.powerAt,0);assert.equal(p.powerFxUntil,0);
});
test('all players can use super and power inside any boss ring at any height or giant size',()=>{
 for(const model of ['enderdragon','witherboss','warden2','mutantdrowned'])for(const name of ['super','power'])for(const giant of [false,true])for(const altitude of [0,12,24])for(const y of [0,6,24])for(const split of [false,true]){
  const g=createGame();g.phase='playing';Object.assign(g.boss,{giant,altitude,split});const p=player(model);p.y=y;p.x=split?-16:19;p.z=0;assert.equal(performAction(g,p,name,1000).ok,true,JSON.stringify({model,name,giant,altitude,y,split}));assert.ok(g.boss.hp<3000);
 }
});
