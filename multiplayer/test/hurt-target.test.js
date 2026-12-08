const {test}=require('node:test'),assert=require('node:assert/strict');
const {createGame,performAction,bossBodies}=require('../server');
test('each split body accepts every attack and reports only the nearest body hit',()=>{
 for(const action of ['attack','super','power'])for(let index=0;index<4;index++){
 const g=createGame();g.phase='playing';g.boss.split=true;const body=bossBodies(g.boss)[index];
 const p={id:'p',kind:'player',connected:true,model:'warden2',hp:300,maxHp:300,power:20,x:body.x+1,y:3,z:body.z,attackAt:0,superAt:0,hurtFxUntil:1600};g.players.set(p.id,p);
 assert.equal(performAction(g,p,action,1000).ok,true);assert.equal(p.targetBody,body.id);assert.ok(g.boss.hp<3000);assert.deepEqual(Object.keys(g.boss.hits),[body.id]);assert.deepEqual(g.boss.hits[body.id],{until:1350,x:p.x,y:3,z:p.z});
 // Being hurt never blocks another ready attack type.
 if(action==='attack')assert.equal(performAction(g,p,'super',1001).ok,true);
 }
});
test('rejected hits cannot create a damage flash',()=>{const g=createGame();g.phase='playing';g.boss.hidden=true;const p={id:'p',connected:true,hp:100,x:0,y:1,z:0};assert.equal(performAction(g,p,'attack',1000).ok,false);assert.equal(g.boss.hits,undefined);});
