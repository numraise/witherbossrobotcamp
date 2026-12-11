// Increase only when the round gains simultaneous participants; never heal on reconnect.
function scaleBossHealth(g){
 const count=Math.max(1,Math.min(4,[...g.players.values()].filter(p=>p.connected).length));
 const previous=g.boss.healthPlayers||1;
 if(count>previous){const extra=(count-previous)*3000;g.boss.hp+=extra;g.boss.maxHp+=extra;}
 g.boss.healthPlayers=Math.max(previous,count);
}
module.exports={scaleBossHealth};
