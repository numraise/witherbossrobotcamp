const {test}=require('node:test'),assert=require('node:assert/strict');
const {createGame,tick,performAction,bossBodies,getGame,adminCommand}=require('../server');const {tickSkulls}=require('../skull-bombs');
const player=(id,hp=300)=>({id,kind:'player',model:'warden2',connected:true,hp,maxHp:300,power:20,x:3,y:0,z:0,vy:0,lastInput:0,attackAt:0,superAt:0});
test('volleys target every living connected player once; rage adds scatter with bounded projectiles',()=>{
 const g=createGame();g.boss.split=true;for(let i=0;i<4;i++)g.players.set('p'+i,player('p'+i));g.players.set('dead',player('dead',0));g.players.set('offline',{...player('offline'),connected:false});const bodies=bossBodies(g.boss),random=()=>.5;
 tickSkulls(g,1000,bodies,()=>{},random);assert.equal(g.boss.skullNext.boss,7000);
 tickSkulls(g,7000,bodies,()=>{},random);assert.equal(g.skulls.length,4);assert.equal(new Set(g.skulls.map(b=>b.targetId)).size,4);assert.equal(new Set(g.skulls.map(b=>b.bodyId)).size,4);assert.ok(g.skulls.every(b=>b.startAt===7000));
 g.boss.hp=750;tickSkulls(g,7100,bodies,()=>{},random);assert.equal(g.boss.skullRaging,false);
 g.boss.hp=749;tickSkulls(g,7200,bodies,()=>{},random);assert.ok(g.boss.skullNext.boss<=7450);tickSkulls(g,7450,bodies,()=>{},random);assert.equal(g.skulls.filter(b=>b.startAt===7450).length,8);assert.equal(g.skulls.filter(b=>b.targetId===null).length,4);assert.ok(g.boss.skullNext.boss<=8450);
 for(let now=7500;now<30000;now+=50){tickSkulls(g,now,bodies,()=>{},random);assert.ok(g.skulls.length<=48);}
 g.boss.hidden=true;const sequence=g.skullSequence;tickSkulls(g,40000,bodies,()=>{},random);assert.equal(g.skullSequence,sequence);
});
test('skulls can be dodged; Guard reduces one impact; pause freezes and restart clears bombs',()=>{
 const g=createGame();g.phase='playing';g.boss.nextAttack=999999;const a=player('a'),b=player('b');b.x=20;a.guardUntil=5000;g.players.set(a.id,a);g.players.set(b.id,b);g.skulls=[{id:1,to:{x:3,y:1,z:0},startAt:1000,impactAt:2000,endAt:2650,damage:20,impacted:false}];tick(g,2000,.05);assert.equal(a.hp,293);assert.equal(b.hp,300);tick(g,2050,.05);assert.equal(a.hp,293);tick(g,2700,.05);assert.equal(g.skulls.length,0);
 adminCommand('restart',1000);const live=getGame();live.skulls=[{startAt:1000,impactAt:2000,endAt:2600}];live.boss.skullNext={boss:5000};adminCommand('pause',1500);tick(live,9000,.05);assert.equal(live.skulls.length,1);adminCommand('resume',4500);assert.equal(live.skulls[0].impactAt,5000);assert.equal(live.boss.skullNext.boss,8000);adminCommand('restart',5000);assert.deepEqual(getGame().skulls,[]);
});
test('strictly below 20% HP grants exactly +20% normal and super damage without stacking',()=>{
 for(const hp of [61,60,59,1]){const g=createGame();g.phase='playing';const p=player('p',hp),boost=hp<60?1.2:1;assert.equal(performAction(g,p,'attack',1000).ok,true);assert.ok(Math.abs(g.boss.hp-(3000-20*boost))<1e-9);assert.equal(performAction(g,p,'super',1000).ok,true);assert.ok(Math.abs(g.boss.hp-(3000-140*boost))<1e-9);assert.equal(p.power,20);p.hp=300;assert.equal(performAction(g,p,'attack',2000).ok,true);assert.ok(Math.abs(g.boss.hp-(2980-140*boost))<1e-9);p.hp=0;assert.equal(performAction(g,p,'attack',3000).ok,false);}
});
test('boss Walk is 3 blocks/sec and Run/Giant are 20 blocks/sec',()=>{
 for(const [mode,speed] of [['walk',3],['run',20],['giant',20]]){const g=createGame();g.phase='playing';g.boss.mode=mode;g.players.set('target',{...player('target'),x:20,z:0});g.boss.nextAttack=1e12;tick(g,1000,.1);assert.ok(Math.abs(g.boss.x-speed*.1)<1e-9);}
});
test('boss pursues automatically, retargets living players and freezes on pause',()=>{
 const g=createGame();g.phase='playing';g.boss.nextAttack=1e12;const a={...player('a'),x:20},b={...player('b'),x:-30};g.players.set('a',a);g.players.set('b',b);tick(g,1000,.1);assert.equal(g.boss.targetPlayer,'a');assert.equal(g.boss.x,.8);a.hp=0;tick(g,1100,.1);assert.equal(g.boss.targetPlayer,'b');assert.equal(g.boss.x,0);g.phase='paused';tick(g,1200,.1);assert.equal(g.boss.x,0);g.phase='playing';b.connected=false;tick(g,1300,.1);assert.equal(g.boss.targetPlayer,null);assert.equal(g.boss.x,0);
});
test('skulls curve toward nearby flying target then lock destination before impact',()=>{
 const g=createGame(),p={...player('a'),y:12,x:9};g.players.set('a',p);g.boss.skullNext={boss:1e12};g.skulls=[{id:1,targetId:'a',from:{x:0,y:6,z:0},to:{x:3,y:1,z:0},startAt:0,impactAt:2000,endAt:2650,damage:20}];tickSkulls(g,1000,bossBodies(g.boss),()=>{});assert.ok(g.skulls[0].to.y>1);assert.ok(g.skulls[0].to.x>3);const x=g.skulls[0].to.x;tickSkulls(g,1800,bossBodies(g.boss),()=>{});assert.equal(g.skulls[0].to.x,x);
});
