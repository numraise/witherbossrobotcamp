// Synchronized volleys: one shot per living player, rotating across boss bodies.
function tickSkulls(g,now,bodies,hurt,random=Math.random){
 const b=g.boss;b.skullNext??={};g.skulls??=[];
 const raging=b.hp>0&&b.hp<b.maxHp*.25;
 const interval=()=>raging?650+random()*350:4000+random()*4000;
 if(raging&&!b.skullRaging)b.skullNext.boss=Math.min(b.skullNext.boss||now,now+250);
 b.skullRaging=raging;
 if(!b.skullNext.boss)b.skullNext.boss=now+interval();
 const targets=[...g.players.values()].filter(p=>p.hp>0&&p.connected);
 if(now>=b.skullNext.boss&&!b.hidden&&!b.special&&targets.length&&b.hp>0&&bodies.length){
  b.skullNext.boss=now+interval();
  const shots=targets.map(p=>({id:p.id,x:p.x,y:p.y+1,z:p.z}));
  if(raging)for(let i=0;i<4;i++)shots.push({id:null,x:random()*148-74,y:1,z:random()*148-74});
  for(const [i,target] of shots.entries()){
   const body=bodies[((g.skullVolley||0)+i)%bodies.length];
   if(g.skulls.length>=48)break;
   g.skullSequence=(g.skullSequence||0)+1;const travel=1200+random()*1000;
   g.skulls.push({id:g.skullSequence,bodyId:body.id,targetId:target.id,raging,from:{x:body.x,y:(b.altitude||0)+6,z:body.z},to:{x:target.x,y:target.y,z:target.z},startAt:now,impactAt:now+travel,endAt:now+travel+650,impacted:false,damage:b.giant?40:20});
  }
  g.skullVolley=(g.skullVolley||0)+1;
 }
 for(const bomb of g.skulls){if(now<bomb.impactAt||bomb.impacted)continue;bomb.impacted=true;for(const p of g.players.values()){if(p.hp>0&&p.connected&&Math.hypot(p.x-bomb.to.x,p.y+1-bomb.to.y,p.z-bomb.to.z)<4)hurt(p,bomb.damage,{giant:false},now);}}
 g.skulls=g.skulls.filter(bomb=>now<bomb.endAt);
}
module.exports={tickSkulls};
