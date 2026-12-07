// Round records survive death and expired reconnect reservations.
function recordPlayer(g,p){
 if(!p.id||p.kind!=='player')return null;
 let row=g.scores.get(p.id);
 if(!row){row={id:p.id,name:p.name,team:p.team,slot:p.slot,normalHits:0,superHits:0,score:0};g.scores.set(p.id,row);}
 row.model=p.model;row.x=p.x;row.y=p.y;row.z=p.z;
 row.remainingHp=Math.max(0,p.hp||0);
 return row;
}
function liveScores(g){
 for(const p of g.players.values())recordPlayer(g,p);
 return [...g.scores.values()].map(row=>({...row,healthScore:(row.remainingHp||0)/5,totalScore:Math.round(((row.remainingHp||0)/5+row.score)*1e6)/1e6}));
}
function leaderboard(g){
 let lastScore=null,place=0;
 return liveScores(g).sort((a,b)=>b.totalScore-a.totalScore||(a.slot??0)-(b.slot??0)).map((row,i)=>{if(row.totalScore!==lastScore)place=i+1;lastScore=row.totalScore;return {...row,place};});
}
function finishVictory(g,now){
 if(g.phase!=='playing'||g.boss.hp>0)return;
 g.leaderboard=leaderboard(g);g.phase='won';g.endedAt=now;
 g.boss.special=null;g.boss.warningUntil=0;g.boss.attackFxUntil=0;g.skulls=[];
 for(const p of g.players.values()){p.input={x:0,z:0};p.knockback=null;}
}
module.exports={recordPlayer,leaderboard,liveScores,finishVictory};
