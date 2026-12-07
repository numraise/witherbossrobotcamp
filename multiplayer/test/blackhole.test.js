const {test}=require('node:test'),assert=require('node:assert/strict');
const {createGame,tick,performAction,bossBodies,adminCommand,getGame}=require('../server');
const player=(id,x,z)=>({id:'p'+id,slot:id,rank:id+1,kind:'player',model:id<2?'enderdragon':'warden2',connected:true,hp:300,maxHp:300,x,z,y:0,vy:0,lastInput:0,input:{x:0,z:0},attackAt:0,superAt:0});
test('black hole lifts all players, bursts once and scatters flyers and walkers in four directions',()=>{
 const g=createGame();g.phase='playing';g.boss.nextAttack=99999;g.boss.altitude=12;g.boss.special={type:'blackhole',x:0,z:0,startAt:1000,impactAt:5000,endAt:7500,previousAltitude:0};
 for(let i=0;i<4;i++)g.players.set('p'+i,player(i,i%2?20:-20,i<2?20:-20));
 for(let t=1000;t<5000;t+=50)tick(g,t,.05);
 for(const p of g.players.values()){assert.ok(Math.hypot(p.x,p.z)<.1);assert.ok(p.y>5.9);}
 const first=[...g.players.values()][0];first.guardUntil=6000;tick(g,5000,.05);assert.equal(first.hp,300-22.5*.35);assert.equal([...g.players.values()][1].hp,277.5);
 for(let t=5050;t<6000;t+=50)tick(g,t,.05);
 const quadrants=new Set([...g.players.values()].map(p=>Math.sign(p.x)+','+Math.sign(p.z)));assert.equal(quadrants.size,4);assert.ok([...g.players.values()].every(p=>Math.hypot(p.x,p.z)>15&&p.y>0));assert.equal(first.hp,300-22.5*.35);
 tick(g,7500,.05);assert.equal(g.boss.special,null);assert.equal(g.boss.altitude,0);
});
test('all four boss bodies can deal damage and receive supers near their own circle',()=>{
 for(const body of bossBodies({x:0,z:0,split:true})){const g=createGame();g.phase='playing';g.boss.split=true;const p=player(2,body.x,body.z);g.players.set(p.id,p);assert.equal(performAction(g,p,'super',1000).ok,true);assert.equal(p.targetBody,body.id);assert.equal(g.boss.hp,2880);g.boss.warningUntil=2000;tick(g,2000,.05);assert.equal(p.hp,275);}
});
test('admin split preserves HP; black hole respects pause and restart clears forces',()=>{
 adminCommand('restart',1000);const g=getGame();g.boss.hp=1234;assert.equal(adminCommand('split',1000).ok,true);assert.equal(bossBodies(g.boss).length,4);adminCommand('split',1000);assert.equal(bossBodies(g.boss).length,1);assert.equal(g.boss.hp,1234);
 const p=player(0,20,20);g.players.set(p.id,p);assert.equal(adminCommand('blackhole',1000).ok,true);assert.equal(adminCommand('star',1100).ok,false);assert.equal(adminCommand('run',1100).ok,false);adminCommand('pause',2000);tick(g,3000,.05);assert.equal(p.x,20);adminCommand('resume',4000);assert.equal(g.boss.special.impactAt,6000);assert.equal(g.boss.special.endAt,8500);p.knockback={until:10000,vx:10,vz:10,vy:10};adminCommand('restart',4500);assert.equal(getGame().boss.special,null);assert.equal(getGame().boss.split,undefined);assert.equal(p.knockback,null);
});

test('split B and V cast from four bodies and destroy four wider terrain areas once',()=>{
 for(const command of ['star','nether']){adminCommand('restart',1000);const g=getGame();g.players.clear();adminCommand('split',1000);assert.equal(adminCommand(command,1000).ok,true);assert.equal(g.boss.special.origins.length,4);assert.equal(adminCommand('split',1001).ok,false);const impact=g.boss.special.impactAt;tick(g,impact,.05);assert.equal(g.craters.length,4);assert.equal(new Set(g.craters.map(c=>c.x+','+c.z)).size,4);assert.ok(g.craters.every(c=>c.radius===22&&c.depth===9));tick(g,impact+50,.05);assert.equal(g.craters.length,4);}
});
test('Blast Skull hits only within 50 blocks once, with Guard and three-second warning',()=>{
 adminCommand('restart',1000);const g=getGame();g.players.clear();for(const [slot,x] of [[0,49],[1,50],[2,51]]){const p=player(slot,x,0);p.connected=true;g.players.set(p.id,p);}const first=[...g.players.values()][0];first.guardUntil=5000;assert.equal(adminCommand('blastskull',1000).ok,true);assert.equal(g.boss.special.impactAt,4000);tick(g,3999,0);assert.equal(first.hp,300);tick(g,4000,0);assert.equal(first.hp,289.5);assert.equal([...g.players.values()][1].hp,270);assert.equal([...g.players.values()][2].hp,300);tick(g,4001,0);assert.equal(first.hp,289.5);assert.equal(g.craters.length,0);
});
test('flying players entering an active Blast radius take its area hit once',()=>{
 const g=createGame();g.phase='playing';g.boss.nextAttack=1e12;g.boss.skullNext={boss:1e12};g.boss.special={type:'blastskull',x:0,z:0,startAt:0,impactAt:3000,endAt:6000,impacted:true,hitIds:[]};const p=player(0,51,0);p.y=20;p.connected=true;g.players.set(p.id,p);tick(g,3500,0);assert.equal(p.hp,300);p.x=49;tick(g,3550,0);assert.equal(p.hp,270);tick(g,3600,0);assert.equal(p.hp,270);
});
