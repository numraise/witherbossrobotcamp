const {test}=require('node:test'),assert=require('node:assert/strict');
const {createGame,performAction,tick,adminCommand,getGame}=require('../server');
const {recordPlayer,leaderboard}=require('../leaderboard');
const player=(id,slot)=>({id,slot,name:id,kind:'player',connected:true,hp:300,maxHp:300,x:3,z:0,y:0,vy:0,attackAt:0,superAt:0,lastInput:0,input:{x:0,z:0}});
test('score accepted hits only, retain dead and disconnected, stop on lethal hit',()=>{
 const g=createGame();g.phase='playing';const a=player('a',0),b=player('b',1),c=player('c',2);for(const p of [a,b,c]){g.players.set(p.id,p);recordPlayer(g,p);}
 assert.equal(performAction(g,a,'attack',1000).ok,true);assert.equal(performAction(g,a,'attack',1001).ok,false);
 b.x=25;assert.equal(performAction(g,b,'super',1000).ok,false);b.x=3;assert.equal(performAction(g,b,'super',1000).ok,true);b.hp=0;
 c.connected=false;c.disconnectedAt=0;tick(g,61000,.05);assert.equal(g.players.has('c'),false);assert.equal(leaderboard(g).length,3);
 g.boss.hp=10;g.boss.special={type:'star',impactAt:62000,endAt:64000};g.skulls=[{}];assert.equal(performAction(g,a,'attack',62000).ok,true);
 assert.equal(g.phase,'won');assert.equal(g.boss.special,null);assert.deepEqual(g.skulls,[]);assert.deepEqual(g.leaderboard.map(p=>[p.id,p.score]),[['a',2],['c',0],['b',10]]);
 assert.deepEqual(g.leaderboard.map(p=>p.totalScore),[62,60,10]);assert.equal(g.leaderboard.find(p=>p.id==='b').healthScore,0);
 const hp=a.hp,x=a.x;tick(g,63000,1);assert.equal(a.hp,hp);assert.equal(a.x,x);assert.equal(performAction(g,a,'super',63000).ok,false);assert.equal(g.scores.get('a').score,2);
});
test('ties share rank and restarting resets round records',()=>{
 const g=getGame();for(const p of [player('x',0),player('y',1)]){g.players.set(p.id,p);recordPlayer(g,p);}assert.deepEqual(leaderboard(g).map(r=>r.place),[1,1]);g.scores.get('x').score=20;adminCommand('restart',1000);assert.equal(getGame().scores.size,0);assert.deepEqual(getGame().leaderboard,[]);assert.equal(getGame().phase,'playing');
});

test('health bonus uses remaining HP divided by five and final totals freeze',()=>{
 const g=createGame();g.phase='playing';const a=player('a',0),b=player('b',1);a.hp=101.5;b.hp=50;for(const p of [a,b])g.players.set(p.id,p);
 performAction(g,b,'super',1000);g.boss.hp=1;performAction(g,a,'attack',2000);
 assert.deepEqual(g.leaderboard.map(r=>[r.id,r.totalScore]),[['a',21.3],['b',20]]);a.hp=0;assert.equal(g.leaderboard[0].remainingHp,101.5);
});

test('movement reaches all four physical field edges without exceeding them',()=>{
 for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]){const g=createGame();g.phase='playing';g.boss.nextAttack=1e12;g.boss.skullNext={boss:1e12};const p=player('edge',0);p.x=p.z=0;p.hp=1e6;p.input={x,z};g.players.set(p.id,p);for(let i=0;i<400;i++){p.lastInput=1000+i*50;tick(g,p.lastInput,.05);}assert.equal(p.x,x*78);assert.equal(p.z,z*78);}
});
test('every admin special provides three seconds before impact',()=>{
 for(const command of ['star','nether','blackhole']){adminCommand('restart',1000);assert.equal(adminCommand(command,2000).ok,true);assert.equal(getGame().boss.special.impactAt-2000,3000);}
});
