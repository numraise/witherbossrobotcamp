const {tickAirDrops}=require('./air-drops');
const {scaleBossHealth}=require('./boss-health');
const {summonEndermen,tickEndermen}=require('./endermen');
const {beginRoundReady,markRoundReady,waitForRoundReady}=require('./round-ready');
const {tickAutoFight}=require('./auto-fight');
const {recordPlayer,liveScores,leaderboard,finishVictory}=require('./leaderboard');
const {tickSkulls}=require('./skull-bombs');
const express=require('express'), http=require('http'), {Server}=require('socket.io'), crypto=require('crypto'), path=require('path'), fs=require('fs');
const app=express(), server=http.createServer(app), io=new Server(server,{maxHttpBufferSize:4096});
app.use((req,res,next)=>{if(req.path.endsWith('.html')||(req.path.endsWith('.js')&&!req.path.startsWith('/vendor/')))res.set('Cache-Control','no-store');next();});
app.get('/',(req,res)=>res.redirect('/player'));
app.get('/player',(req,res)=>res.redirect('/minecraft-world.html?multiplayer=1&quality=low'));
app.get('/admin',(req,res)=>res.redirect('/minecraft-world.html?multiplayer=1&quality=low&admin=1'));
app.get('/minecraft-world.html',(req,res)=>res.sendFile(path.join(__dirname,'../minecraft-world.html')));
app.use('/vendor',express.static(path.join(__dirname,'public/vendor'),{maxAge:'7d'}));
app.use('/models',express.static(path.join(__dirname,'../models')));app.use('/sounds',express.static(path.join(__dirname,'../sounds')));app.use(express.static(path.join(__dirname,'public')));
const keyPath=path.join(__dirname,'.admin-key');
if(!fs.existsSync(keyPath)){try{fs.writeFileSync(keyPath,crypto.randomBytes(32).toString('hex'),{mode:0o600,flag:'wx'});}catch(e){if(e.code!=='EEXIST')throw e;}}
const adminKey=fs.readFileSync(keyPath,'utf8').trim();
const adminSockets=new Set();
const {loadRoster,getRosterStatus}=require('./sheet-roster');let rosterLoading=false,rosterCheckedAt=0,rosterPromise=null;let sheetRoster=null,sheetError='กำลังโหลด Google Sheet';
app.get('/roster',async(req,res)=>{res.set('Cache-Control','no-store');if(require.main===module&&game.phase==='lobby'&&!game.players.size&&Date.now()-rosterCheckedAt>10000)refreshRoster(false);res.json({teams:sheetRoster||[],error:sheetError,...getRosterStatus()});});
function applyTeam(p,t){if(t)Object.assign(p,{team:t.team,rank:t.rank,name:t.name,model:t.model,hp:t.life,maxHp:t.life,power:t.power});return p;}
async function refreshRoster(blocking=true){if(rosterPromise){if(blocking)rosterLoading=true;return rosterPromise;}rosterLoading=blocking;rosterPromise=(async()=>{try{const fresh=await loadRoster();if(blocking||rosterLoading||(game.phase==='lobby'&&!game.players.size)){sheetRoster=fresh;sheetError=null;}return true;}catch(e){sheetError=e.message;return false;}finally{rosterCheckedAt=Date.now();rosterLoading=false;rosterPromise=null;}})();return rosterPromise;}
const models=['zombie2','skeleton2','creeper2','warden2','irongolem2','wolf','fox','agent','witch2','bee2','enderman','piglinbrute2','mutantzombie','mutantdrowned','horrorwarden','chickenjockey','witherboss','enderdragon','chicken','evoker2','vindicator2'];
const flyingModels=new Set(['enderdragon','witherboss','bee2']);
const cleanName=s=>String(s||'').replace(/[<>\x00-\x1f]/g,'').trim().slice(0,16)||'Player';
function fighter(id,kind,index,name){const a=index*Math.PI*2/4;return {id,kind,name,model:models[index%models.length],x:Math.cos(a)*17,z:Math.sin(a)*17,y:0,vy:0,hp:kind==='player'?300:100,maxHp:kind==='player'?300:100,attackAt:0,superAt:0,input:{x:0,z:0,attack:false,jump:false,super:false},lastInput:0,connected:true};}
function createGame(){return {roundId:crypto.randomUUID(),demo:false,demoEndedAt:0,autoFight:{enabled:false,difficulty:'moderate',nextAt:0},drops:[],pickups:[],nextDropAt:0,endermen:[],scores:new Map(),leaderboard:[],endedAt:0,skulls:[],craters:[],phase:'lobby',players:new Map(),ai:[],boss:{x:0,z:0,hp:3000,maxHp:3000,nextAttack:0,warningUntil:0,hidden:false,altitude:0,special:null},pausedAt:0,lastActive:Date.now()};}
let game=createGame();
function bossBodies(b){return (b.split?[[0,0],[-16,0],[8,14],[8,-14]]:[[0,0]]).map(([dx,dz],i)=>({id:i?'boss'+i:'boss',x:Math.max(-76,Math.min(76,b.x+dx)),z:Math.max(-76,Math.min(76,b.z+dz)),altitude:b.altitude||0}));}
function snap(){return {roundId:game.roundId,startup:game.startup||null,endermen:game.endermen||[],drops:game.drops||[],pickups:game.pickups||[],roster:sheetRoster,rosterLoading,rosterStatus:getRosterStatus(),autoFight:game.autoFight,demo:game.demo,demoEndedAt:game.demoEndedAt,scores:liveScores(game),leaderboard:game.leaderboard,skulls:game.skulls,superRange:20,craters:game.craters,phase:game.phase,players:game.players.size,host:[...game.players.values()].filter(p=>p.connected).sort((a,b)=>a.slot-b.slot)[0]?.id||null,fighters:[...game.players.values(),...game.ai].map(({team,rank,power,slot,id,kind,name,model,x,y,z,hp,maxHp,connected,superAt,superFxUntil,attackFxUntil,hurtFxUntil,guardUntil,guardAt,powerAt,powerFxUntil,targetBody})=>({team,rank,power,slot,id,kind,name,model,x,y,z,hp,maxHp,connected,superAt,superFxUntil,attackFxUntil,hurtFxUntil,guardUntil,guardAt,powerAt,powerFxUntil,targetBody,awakened:hp>0&&hp<maxHp*.2})),boss:{...game.boss,bodies:bossBodies(game.boss),x:game.boss.x,z:game.boss.z,hp:game.boss.hp,maxHp:game.boss.maxHp,warning:!!game.boss.warningUntil,warningUntil:game.boss.warningUntil,hidden:game.boss.hidden,altitude:game.boss.altitude,special:game.boss.special},endedAt:game.endedAt,presentationTime:Date.now(),serverTime:game.endedAt||game.pausedAt||Date.now()};}
function reply(cb,result){if(typeof cb==='function')cb(result);}
io.on('connection',socket=>{
 socket.on('join',(data,cb)=>{if(rosterLoading)return reply(cb,{error:'กำลังอัปเดตทีมจาก Google Sheet กรุณาลองอีกครั้ง'});if(socket.data.player)return reply(cb,{error:'เชื่อมต่อแล้ว'});if(!data||typeof data!=='object')return reply(cb,{error:'ข้อมูลไม่ถูกต้อง'});
 let p=typeof data.token==='string'?[...game.players.values()].find(p=>p.token===data.token&&!p.connected&&Date.now()-p.disconnectedAt<60000):null;
 if(!p && typeof data.token==='string')return reply(cb,{error:'หมดเวลาจองที่นั่ง กรุณาเข้าเล่นใหม่'});
 if(!p){if(!sheetRoster&&require.main===module)return reply(cb,{error:sheetError||'ชีตยังไม่พร้อม'});if(game.players.size>=4)return reply(cb,{error:'ผู้เล่นครบ 4 คนแล้ว'});if(game.phase==='won'||game.phase==='lost')return reply(cb,{error:'เกมจบแล้ว โปรดรอเริ่มรอบใหม่'});if(!Number.isInteger(data.rank)||data.rank<1||data.rank>4)return reply(cb,{error:'กรุณาเลือก Rank 1–4'});const slot=data.rank-1;if([...game.players.values()].some(p=>p.slot===slot))return reply(cb,{error:'Rank นี้มีผู้เล่นแล้ว กรุณาเลือก Rank อื่น'});p=fighter(crypto.randomUUID(),'player',slot,cleanName(data.name));if(models.includes(data.model))p.model=data.model;p.slot=slot;p.rank=data.rank;applyTeam(p,sheetRoster?.[slot]);p.token=crypto.randomBytes(24).toString('hex');game.players.set(p.id,p);}
 recordPlayer(game,p);p.connected=true;if(['playing','paused'].includes(game.phase))scaleBossHealth(game);p.socketId=socket.id;p.lastInput=0;socket.data.player=p.id;game.lastActive=Date.now();reply(cb,{id:p.id,slot:p.slot,team:p.team,rank:p.rank,mob:sheetRoster?.[p.slot]?.mob,token:p.token});io.emit('state',snap());});
 socket.on('admin-auth',(key,cb)=>{const a=Buffer.from(typeof key==='string'?key:'');const b=Buffer.from(adminKey);if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return reply(cb,{ok:false,message:'ลิงก์ผู้ดูแลไม่ถูกต้อง'});socket.data.admin=true;adminSockets.add(socket.id);reply(cb,{ok:true});socket.emit('state',snap());});
 socket.on('admin-command',async(command,cb)=>{if(!socket.data.admin)return reply(cb,{ok:false,message:'เฉพาะผู้ดูแล'});if(command==='select-characters'&&require.main===module){adminCommand(command,Date.now());const refresh=refreshRoster();io.emit('state',snap());await refresh;reply(cb,{ok:!sheetError,message:sheetError});io.emit('state',snap());return;}if(command==='restart'&&require.main===module){if(!await refreshRoster())return reply(cb,{ok:false,message:'เริ่มใหม่ไม่ได้: '+sheetError});}const result=adminCommand(command,Date.now());if(result.ok&&command==='restart')beginRoundReady(game);reply(cb,result);io.emit('state',snap());});
 socket.on('round-ready',roundId=>{markRoundReady(game,socket.data.player,roundId);});
 socket.on('start',(_unused,cb)=>reply(cb,{ok:false,message:'เฉพาะผู้ดูแล'}));
 socket.on('input',data=>{const p=game.players.get(socket.data.player);if(!p||!data||typeof data!=='object')return;let x=Number(data.x),z=Number(data.z);if(!Number.isFinite(x)||!Number.isFinite(z))return;const len=Math.hypot(x,z);if(len>1){x/=len;z/=len;}p.input={x,z,fly:data.fly===1?1:data.fly===-1?-1:0,attack:data.attack===true,jump:data.jump===true,super:data.super===true};p.lastInput=Date.now();});
 socket.on('action',(name,cb)=>{const p=game.players.get(socket.data.player);const result=performAction(game,p,name,Date.now());if(result.ok&&['attack','super','power'].includes(name)){const stamp=p[name==='power'?'powerFxUntil':name==='super'?'superFxUntil':'attackFxUntil'];io.emit('player-attack',{id:p.id,name,stamp,targetBody:p.targetBody,roundId:game.roundId});}reply(cb,result);});
 socket.on('disconnect',()=>{adminSockets.delete(socket.id);const p=game.players.get(socket.data.player);if(!p||p.socketId!==socket.id)return;p.connected=false;p.disconnectedAt=Date.now();p.input={x:0,z:0,attack:false,jump:false,super:false};game.lastActive=Date.now();});
});
function shiftTimers(g,amount){
 if(g.nextDropAt)g.nextDropAt+=amount;for(const d of g.drops||[])for(const k of ['spawnAt','expiresAt'])d[k]+=amount;for(const e of g.pickups||[])for(const k of ['startAt','until'])e[k]+=amount;
 const shift=(o,key)=>{if(o[key])o[key]+=amount;};if(g.startup)shift(g.startup,'countdownAt');shift(g.autoFight,'nextAt');
 for(const p of [...g.players.values(),...g.ai])for(const key of ['attackAt','superAt','attackFxUntil','superFxUntil','hurtFxUntil','guardUntil','guardAt','powerAt','powerFxUntil'])shift(p,key);
 for(const hit of Object.values(g.boss.hits||{}))shift(hit,'until');
 for(const e of g.endermen||[])for(const key of ['attackAt','attackUntil','hurtUntil'])shift(e,key);
 for(const key of ['nextAttack','warningUntil','chargedUntil','upPowerUntil','burnUntil'])shift(g.boss,key);
 for(const p of g.players.values())if(p.knockback)p.knockback.until+=amount;
 for(const key of Object.keys(g.boss.skullNext||{}))g.boss.skullNext[key]+=amount;for(const bomb of g.skulls||[])for(const key of ['startAt','impactAt','endAt'])bomb[key]+=amount;
 if(g.boss.special)for(const key of ['startAt','impactAt','endAt'])shift(g.boss.special,key);
}
function adminCommand(command,now){
 if(command==='secret-half'){
  if(!['playing','paused'].includes(game.phase)||game.startup||game.boss.hp<=0)return {ok:false,message:'ใช้ได้ขณะมีรอบเกมที่พร้อมแล้ว'};
  game.boss.hp/=2;game.boss.burnUntil=(game.pausedAt||now)+3000;
  return {ok:true};
 }

 if(command==='uppower'){
  if(game.phase!=='playing'||game.startup||game.boss.hidden||game.boss.hp<=0)return {ok:false,message:'ใช้ UpPower ได้ขณะเกมเริ่มและบอสปรากฏตัว'};
  if(game.boss.special||now<(game.boss.upPowerUntil||0))return {ok:false,message:'รอท่าปัจจุบันจบก่อน'};
  game.boss.hp+=1000;game.boss.maxHp=Math.max(game.boss.maxHp,game.boss.hp);game.boss.upPowered=true;game.boss.upPowerUntil=now+3000;game.boss.warningUntil=0;game.boss.nextAttack=now+8000;game.autoFight.nextAt=now+11000;
  return {ok:true};
 }

 if(command==='enderman')return summonEndermen(game,now);
 if(command==='auto-fight'){game.autoFight.enabled=!game.autoFight.enabled;game.autoFight.nextAt=now+5000;return {ok:true};}
 if(['auto-easy','auto-moderate','auto-hard'].includes(command)){game.autoFight.difficulty=command.slice(5);game.autoFight.nextAt=now+5000;return {ok:true};}
 if(command==='demo'){game.demo=!game.demo;game.demoEndedAt=game.demo?0:now;return {ok:true};}
 if(command==='select-characters'){const demo=game.demo,autoFight={...game.autoFight,nextAt:now+5000};game=createGame();game.demo=demo;game.autoFight=autoFight;for(const socket of io.sockets.sockets.values())delete socket.data.player;return {ok:true};}
 if(command==='start'){if(game.phase!=='lobby')return {ok:false,message:'เกมเริ่มแล้ว'};game.phase='playing';scaleBossHealth(game);game.boss.nextAttack=now+5000;return {ok:true};}
 if(command==='restart'){const players=game.players,demo=game.demo,autoFight={...game.autoFight,nextAt:now+5000};game=createGame();game.demo=demo;game.autoFight=autoFight;game.players=players;for(const p of players.values()){const f=fighter(p.id,'player',p.slot,p.name);Object.assign(p,{x:f.x,z:f.z,y:0,vy:0,hp:300,maxHp:300,attackAt:0,superAt:0,attackFxUntil:0,superFxUntil:0,hurtFxUntil:0,guardUntil:0,guardAt:0,powerAt:0,powerFxUntil:0,input:f.input,lastInput:0,knockback:null,targetBody:null});applyTeam(p,sheetRoster?.[p.slot]);}game.phase='playing';scaleBossHealth(game);game.boss.nextAttack=now+5000;return {ok:true};}
 if(command==='pause'){if(game.phase!=='playing')return {ok:false,message:'เกมยังไม่ได้เล่น'};game.phase='paused';game.pausedAt=now;return {ok:true};}
 if(command==='resume'){if(game.phase!=='paused')return {ok:false,message:'เกมไม่ได้พักอยู่'};shiftTimers(game,now-game.pausedAt);game.pausedAt=0;game.phase='playing';for(const p of game.players.values())p.lastInput=0;return {ok:true};}
 if(['won','lost'].includes(game.phase))return {ok:false,message:'เกมจบแล้ว โปรดเริ่มรอบใหม่'};
 if(game.boss.special?.type==='blackhole'&&['walk','run','giant','fly'].includes(command))return {ok:false,message:'รอ Black Hole จบก่อนเปลี่ยนการเคลื่อนที่'};
 if(command==='split'){if(game.boss.special)return {ok:false,message:'รอท่าไม้ตายจบก่อนแยกหรือรวมร่าง'};if(!['playing','paused'].includes(game.phase))return {ok:false,message:'เริ่มเกมก่อน'};game.boss.split=!game.boss.split;return {ok:true};}
 if(['walk','run','giant'].includes(command)){game.boss.mode=game.boss.mode===command?'idle':command;game.boss.giant=game.boss.mode==='giant';game.boss.altitude=game.boss.mode==='walk'?0:game.boss.mode==='idle'?0:12;return {ok:true};}
 if(command==='hide'||command==='fly'){if(game.phase!=='playing'&&game.phase!=='paused')return {ok:false,message:'เริ่มเกมก่อน'};if(command==='hide'){game.boss.hidden=!game.boss.hidden;if(game.boss.hidden)cancelBossAttacks(game,now);else{game.boss.nextAttack=now+5000;game.boss.skullNext={boss:now+4000};game.boss.skullRaging=game.boss.hp<game.boss.maxHp*.25;}}else game.boss.altitude=game.boss.altitude?0:12;return {ok:true};}
 if(['star','nether','blackhole','blastskull'].includes(command)){const result=castBossSpecial(game,command,now);if(result.ok)game.autoFight.nextAt=game.boss.special.endAt+8000;return result;}
 return {ok:false,message:'คำสั่งไม่ถูกต้อง'};
}
function castBossSpecial(g,command,now){if(now<(g.boss.upPowerUntil||0))return {ok:false,message:'รอ UpPower จบก่อน'};if(g.startup)return {ok:false,message:'รอผู้เล่นพร้อมและนับถอยหลังก่อน'};if(g.phase!=='playing'||g.boss.hp<=0)return {ok:false,message:'ใช้ได้ขณะเกมดำเนินอยู่'};if(g.boss.hidden)return {ok:false,message:'บอสหายตัวอยู่ จึงโจมตีไม่ได้'};if(g.boss.special)return {ok:false,message:'รอท่าปัจจุบันจบก่อน'};g.boss.special={type:command,startAt:now,impactAt:now+3000,endAt:now+(command==='blackhole'?5500:command==='blastskull'?6000:4500),impacted:false,x:g.boss.x,z:g.boss.z,previousAltitude:g.boss.altitude,originY:g.boss.altitude||0,origins:command==='blackhole'?[{id:'boss',x:g.boss.x,z:g.boss.z}]:bossBodies(g.boss)};if(command==='blackhole'){g.boss.altitude=Math.max(12,g.boss.altitude);g.boss.warningUntil=0;}return {ok:true};}
const agile=p=>p.kind==='player'&&[3,4].includes(p.rank??(p.slot+1));
function awakened(p){return p.kind==='player'&&p.hp>0&&p.maxHp>0&&p.hp<p.maxHp*.2;}
function performAction(g,p,name,now){
 if(now<(g.boss.upPowerUntil||0))return {ok:false,message:'ถูก UpPower หยุดไว้ 3 วินาที'};
 if(g.startup)return {ok:false,message:'กำลังเตรียมรอบใหม่ รอนับถอยหลังจบก่อน'};
 if(!p||!p.connected)return {ok:false,message:'ยังไม่ได้เชื่อมต่อ'};
 if(g.phase!=='playing')return {ok:false,message:'รอผู้จัดกดเริ่มเกมก่อน'};
 if(p.hp<=0)return {ok:false,message:'ตัวละครหมดพลังแล้ว'};
 if(name==='guard'){if(now<(p.guardAt||0))return {ok:false,message:'Guard ยังไม่พร้อม'};p.guardAt=now+15000;p.guardUntil=now+5000;return {ok:true};}
 if(name==='jump'){if(flyingModels.has(p.model))return {ok:false,message:'ใช้ปุ่มบินขึ้นและบินลง'};if(p.y>0||p.vy>0)return {ok:false,message:'รอลงพื้นก่อนกระโดด'};p.vy=agile(p)?26:7.5;return {ok:true};}
 if(name!=='attack'&&name!=='super'&&name!=='power')return {ok:false,message:'คำสั่งไม่ถูกต้อง'};
 if(g.boss.hp<=0)return {ok:false,message:'บอสตายแล้ว'};
 const minions=(g.endermen||[]).filter(e=>e.hp>0).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z));
 if(!minions.length&&g.boss.hidden)return {ok:false,message:'บอสหายตัวอยู่'};
 if(!minions.length&&name==='attack'&&g.boss.altitude>0&&p.y<.5)return {ok:false,message:'กระโดดก่อนโจมตีบอสที่ลอยอยู่'};
 const body=bossBodies(g.boss).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];
 const ultimate=name==='power',special=name==='super'||ultimate,distance=Math.hypot(p.x-body.x,p.z-body.z),range=special?20:80,next=ultimate?(p.powerAt||0):special?p.superAt:p.attackAt;
 if(now<next)return {ok:false,message:special?`ท่าไม้ตายพร้อมใน ${Math.ceil((next-now)/1000)} วินาที`:'รอสักครู่ก่อนโจมตีอีกครั้ง'};
 if(distance>=range&&(special||!minions.length))return {ok:false,message:special?'ท่าไม้ตายต้องอยู่ภายในวงแดงของบอส (ระยะน้อยกว่า 20 บล็อก)':'เป้าหมายอยู่นอกสนามโจมตี'};
 const damage=(ultimate?(p.power||20)*15:special?(p.power||20)*6:(p.power||20))*(awakened(p)?1.2:1);
 if(minions.length){
  const target=minions[0],victims=special?minions.filter(e=>Math.hypot(e.x-target.x,e.z-target.z)<20):[target];
  for(const e of victims){if(!g.demo)e.hp=Math.max(0,e.hp-damage);e.hurtUntil=now+600;}
  p.targetBody=target.id;
  if(ultimate){p.powerAt=now+20000;p.powerFxUntil=now+2200;}else if(special){p.superAt=now+12000;p.superFxUntil=now+700;}else{p.attackAt=now+600;p.attackFxUntil=now+350;}
  return {ok:true}; // Even the hit killing the last minion never spills damage onto the boss.
 }
 if(now<(g.boss.chargedUntil||0))return {ok:false,message:'บอสมีโล่ Charged! รอโล่หมดก่อนโจมตีบอส'};
 const score=recordPlayer(g,p);if(score&&!g.demo){score[special?'superHits':'normalHits']++;score.score+=special?10:1;}
 p.targetBody=body.id;g.boss.hits??={};g.boss.hits[body.id]={until:now+350,x:p.x,y:p.y,z:p.z};if(!g.demo)g.boss.hp=Math.max(0,g.boss.hp-(ultimate?(p.power||20)*15:special?(p.power||20)*6:(p.power||20))*(awakened(p)?1.2:1));if(ultimate){p.powerAt=now+20000;p.powerFxUntil=now+2200;}else if(special){p.superAt=now+12000;p.superFxUntil=now+700;}else{p.attackAt=now+600;p.attackFxUntil=now+350;}finishVictory(g,now);return {ok:true};
}
function cancelBossAttacks(g,now){const b=g.boss;b.upPowerUntil=0;if(b.special?.type==='blackhole')b.altitude=b.special.previousAltitude??0;b.special=null;b.warningUntil=0;b.attackFxUntil=0;b.nextAttack=now+5000;b.skullNext={boss:now+4000};g.skulls=[];for(const p of [...g.players.values(),...g.ai])p.knockback=null;}
function hurt(p,damage,b,now,demo=false){if(b.hidden)return;if(!demo)p.hp=Math.max(0,p.hp-damage*(b.giant?2:1)*(now<(p.guardUntil||0)?.35:1));p.hurtFxUntil=now+650;}
function tick(g,now,dt){if(g.phase==='playing'&&g.boss.hp<=0){finishVictory(g,now);return;}for(const [id,p] of g.players)if(!p.connected&&now-p.disconnectedAt>=60000){recordPlayer(g,p);g.players.delete(id);};if(g.phase!=='playing')return;if(waitForRoundReady(g,now))return;
 const all=[...g.players.values(),...g.ai],b=g.boss;if(b.hidden)cancelBossAttacks(g,now);tickAutoFight(g,now,castBossSpecial);if(now>=(b.upPowerUntil||0)&&!['blackhole','blastskull'].includes(b.special?.type)){
 const targets=all.filter(p=>p.hp>0&&p.connected).sort((a,c)=>Math.hypot(a.x-b.x,a.z-b.z)-Math.hypot(c.x-b.x,c.z-b.z));
 const target=targets[0];if(target){b.targetPlayer=target.id;const d=Math.hypot(target.x-b.x,target.z-b.z),step=Math.min(Math.max(0,d-6),(b.mode==='walk'?3:['run','giant'].includes(b.mode)?20:8)*dt);if(d>.001){b.x+=(target.x-b.x)/d*step;b.z+=(target.z-b.z)/d*step;}}else b.targetPlayer=null;
 }if(!b.hidden&&!b.warningUntil&&!b.special&&now>=b.nextAttack)b.warningUntil=now+2000;
 if(b.special&&!b.special.impacted&&b.special.type!=='blackhole')b.special.origins=bossBodies(b);
 if(b.special&&now>=b.special.impactAt&&!b.special.impacted){for(const p of all){if(p.hp<=0||(b.special.type==='blastskull'&&Math.hypot(p.x-b.special.x,p.z-b.special.z)>50))continue;if(b.special.type==='blastskull'){b.special.hitIds??=[];b.special.hitIds.push(p.id);}hurt(p,b.special.type==='star'?p.hp*.1:b.special.type==='blackhole'?22.5:b.special.type==='blastskull'?30:15,b,now,g.demo);if(b.special.type==='blackhole'){const angle=(p.slot??0)*Math.PI/2+Math.PI/4;p.knockback={vx:Math.cos(angle)*22,vz:Math.sin(angle)*22,vy:12,until:now+1200};}}for(const o of b.special.type==='blastskull'?[]:b.special.origins||[{x:b.x,z:b.z}])g.craters.push({x:o.x,z:o.z,radius:22,depth:9});if(g.craters.length>30)g.craters.splice(0,g.craters.length-30);if(b.special.type==='blastskull'){b.skullNext??={};b.skullNext.boss=now;}b.special.impacted=true;}if(b.special&&now>=b.special.endAt){if(b.special.type==='blackhole')b.altitude=b.special.previousAltitude||0;b.special=null;b.nextAttack=now+5000;}
 if(b.special?.type==='blastskull'&&b.special.impacted){const sp=b.special;sp.hitIds??=[];for(const p of all){if(p.hp>0&&!sp.hitIds.includes(p.id)&&Math.hypot(p.x-sp.x,p.z-sp.z)<=50){hurt(p,30,b,now,g.demo);sp.hitIds.push(p.id);}}}
 for(const p of all){if(p.hp<=0||now<(b.upPowerUntil||0))continue;
 if(b.special?.type==='blackhole'&&!b.special.impacted){const k=Math.min(1,dt*3.5);p.x+=(b.special.x-p.x)*k;p.z+=(b.special.z-p.z)*k;p.y+=(6-p.y)*k;p.vy=0;continue;}
 if(p.knockback&&now<p.knockback.until){const k=p.knockback;p.x=Math.max(-78,Math.min(78,p.x+k.vx*dt));p.z=Math.max(-78,Math.min(78,p.z+k.vz*dt));k.vy-=18*dt;p.y=Math.max(0,p.y+k.vy*dt);p.vy=k.vy;continue;}p.knockback=null;
 let dx=b.x-p.x,dz=b.z-p.z,dist=Math.hypot(dx,dz)||1;
 if(p.kind==='ai'){if(b.hidden){if(!p.search||Math.hypot(p.x-p.search.x,p.z-p.search.z)<1)p.search={x:Math.random()*48-24,z:Math.random()*48-24};const d=Math.hypot(p.search.x-p.x,p.search.z-p.z)||1;p.x+=(p.search.x-p.x)/d*3*dt;p.z+=(p.search.z-p.z)/d*3*dt;continue;}if(b.altitude>0&&p.y===0&&now>=(p.jumpAt||0)){p.vy=7.5;p.jumpAt=now+1500;}if(b.warningUntil&&dist<12){p.x-=dx/dist*6*dt;p.z-=dz/dist*6*dt;}else if(!b.warningUntil&&!b.special&&dist>6){p.x+=dx/dist*3*dt;p.z+=dz/dist*3*dt;}if(!b.warningUntil&&!b.special&&dist<7.5&&(!b.altitude||p.y>.5)&&now>=p.attackAt){if(!g.demo&&now>=(b.chargedUntil||0))b.hp=Math.max(0,b.hp-(p.power||5));p.attackFxUntil=now+350;p.attackAt=now+1300+(Number(p.id.slice(2))%5)*90;}}
 else if(p.connected&&now-p.lastInput<500){p.x=Math.max(-78,Math.min(78,p.x+p.input.x*(agile(p)?36:18)*dt));p.z=Math.max(-78,Math.min(78,p.z+p.input.z*(agile(p)?36:18)*dt));}
 if(flyingModels.has(p.model)){p.vy=0;if(p.kind==='player'&&p.connected&&now-p.lastInput<500)p.y=Math.max(0,Math.min(24,p.y+(p.input.fly||0)*18*dt));else if(p.kind==='ai'&&!b.hidden)p.y+=Math.sign((b.altitude||2)-p.y)*Math.min(3*dt,Math.abs((b.altitude||2)-p.y));}else if(p.y>0||p.vy>0){p.vy-=18*dt;p.y=Math.max(0,p.y+p.vy*dt);if(p.y===0)p.vy=0;}}
 if(b.warningUntil&&now>=b.warningUntil){for(const p of all)if(p.hp>0&&bossBodies(b).some(body=>Math.hypot(p.x-body.x,p.z-body.z)<20)&&p.y<1.3){hurt(p,25,b,now,g.demo);}b.attackFxUntil=now+700;b.warningUntil=0;b.nextAttack=now+(b.giant?2500:5000);}
 tickEndermen(g,now,dt,hurt);
 if(b.hp>0&&!b.hidden)tickSkulls(g,now,bossBodies(b),(p,d,source,t)=>hurt(p,d,source,t,g.demo));
 tickAirDrops(g,now);
 if(b.hp<=0)finishVictory(g,now);else if(all.length&&all.every(p=>p.hp<=0)){g.phase='lost';g.endedAt=now;g.leaderboard=leaderboard(g);}if(g.phase!=='playing'){b.special=null;g.skulls=[];}}
setInterval(()=>{const now=Date.now();if(!adminSockets.size&&![...game.players.values()].some(p=>p.connected)&&now-game.lastActive>120000)game=createGame();tick(game,now,.05);io.volatile.emit('state',snap());},50).unref();
if(require.main===module){refreshRoster().then(()=>{game=createGame();server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Game server ready; sheet: '+(sheetError||'OK')));});}
module.exports={server,io,tick,performAction,createGame,getGame:()=>game,adminCommand,bossBodies};
