// Weighted placement changes opportunity, never ownership or attack points.
function chooseDropPlayer(g,players,sample,health){
 if(!health)return players[Math.min(players.length-1,Math.floor(sample*players.length))];
 const scores=players.map(p=>(g.scores.get(p.id)?.score||0)+p.hp/5),lead=Math.max(...scores,1);
 const weights=players.map((p,i)=>1+3*(1-Math.min(1,p.hp/p.maxHp))+2*Math.max(0,(lead-scores[i])/lead));
 let remaining=sample*weights.reduce((a,b)=>a+b,0);for(let i=0;i<players.length;i++){remaining-=weights[i];if(remaining<0)return players[i];}return players[players.length-1];
}
const dropHeight=(item,now)=>Math.max(0,32*(1-(now-item.spawnAt)/3000));
function tickAirDrops(g,now,rng=Math.random){
 if(g.phase!=='playing'||g.startup||g.boss.hp<=0)return;
 g.drops??=[];g.pickups??=[];g.pickups=g.pickups.filter(e=>e.until>now);
 const players=[...g.players.values()].filter(p=>p.connected&&p.hp>0);
 g.drops=g.drops.filter(d=>d.expiresAt>now);
 if(!players.length)return;
 if(!g.nextDropAt)g.nextDropAt=now+8000;
 if(now>=g.nextDropAt){g.nextDropAt=now+8000+rng()*6000;if(g.drops.length<6){const sample=rng(),a=rng()*Math.PI*2,radiusSample=rng(),roll=rng(),health=roll<.8,p=chooseDropPlayer(g,players,sample,health),r=health?6+radiusSample*8:8+radiusSample*18,heal=roll<.45?100:roll<.7?300:500;g.dropSequence=(g.dropSequence||0)+1;g.drops.push({id:g.roundId+'-drop-'+g.dropSequence,type:roll>=.8?'sword':'health',amount:roll>=.8?300:heal,x:Math.max(-74,Math.min(74,p.x+Math.cos(a)*r)),z:Math.max(-74,Math.min(74,p.z+Math.sin(a)*r)),spawnAt:now,expiresAt:now+33000});}}
 if(now<(g.boss.upPowerUntil||0))return;
 for(const d of g.drops){const y=dropHeight(d,now);const candidates=players.filter(p=>p.hp>0&&Math.hypot(p.x-d.x,p.z-d.z)<3&&Math.abs(p.y-y)<3&&(d.type==='sword'||p.hp<p.maxHp)).sort((a,b)=>Math.hypot(a.x-d.x,a.z-d.z)-Math.hypot(b.x-d.x,b.z-d.z));const p=candidates[0];if(!p)continue;
 let amount=0;if(d.type==='health'){amount=Math.min(d.amount,p.maxHp-p.hp);p.hp+=amount;}else{amount=g.demo?0:Math.min(300,g.boss.hp);g.boss.hp-=amount;g.boss.hits??={};g.boss.hits.boss={until:now+500,x:p.x,y:p.y,z:p.z};}
 g.pickups.push({id:d.id,playerId:p.id,type:d.type,amount,x:p.x,y:p.y,z:p.z,targetX:g.boss.x,targetY:g.boss.altitude||0,targetZ:g.boss.z,startAt:now,until:now+2000});d.collected=true;
 if(g.boss.hp<=0)break;
 }
 g.drops=g.drops.filter(d=>!d.collected);g.pickups=g.pickups.slice(-8);
}
module.exports={tickAirDrops,dropHeight,chooseDropPlayer};
