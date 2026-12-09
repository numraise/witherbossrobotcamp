const {test}=require('node:test'),assert=require('node:assert/strict');
const {adminCommand,getGame,tick}=require('../server');
test('hiding cancels all special attacks and pending skulls across all bodies without harming players',()=>{
 for(const special of ['star','nether','blackhole','blastskull'])for(const phase of ['playing','paused']){
 adminCommand('select-characters',1000);adminCommand('start',1000);const g=getGame();g.boss.split=true;
 for(let i=0;i<4;i++)g.players.set('p'+i,{id:'p'+i,kind:'player',model:'warden2',connected:true,hp:300,maxHp:300,x:i,y:0,z:0,vy:0,input:{x:1,z:0},lastInput:1000});
 assert.ok(adminCommand(special,1100).ok);g.boss.warningUntil=1200;g.boss.attackFxUntil=2000;g.skulls=[{impactAt:1200,to:{x:0,y:1,z:0}}];if(phase==='paused')adminCommand('pause',1150);
 assert.ok(adminCommand('hide',1199).ok);assert.equal(g.boss.special,null);assert.equal(g.boss.warningUntil,0);assert.equal(g.boss.attackFxUntil,0);assert.deepEqual(g.skulls,[]);if(special==='blackhole')assert.equal(g.boss.altitude,0);
 if(phase==='paused')adminCommand('resume',1200);for(const command of ['star','nether','blackhole','blastskull'])assert.equal(adminCommand(command,1300).ok,false);
 for(const p of g.players.values())p.lastInput=1300;
 for(let now=1300;now<20000;now+=50)tick(g,now,.05);
 assert.ok([...g.players.values()].every(p=>p.hp===300));assert.deepEqual(g.craters,[]);assert.deepEqual(g.skulls,[]);assert.equal(g.boss.warningUntil,0);assert.ok(g.players.get('p0').x>0);
 assert.ok(adminCommand('hide',20000).ok);assert.equal(g.boss.hidden,false);assert.ok(adminCommand('nether',20001).ok);tick(g,23001,.05);assert.ok([...g.players.values()].every(p=>p.hp<300));
 }
});
