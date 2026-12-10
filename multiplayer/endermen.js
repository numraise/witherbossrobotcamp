function summonEndermen(g,now){
 if(g.phase!=='playing'||g.startup||g.boss.hp<=0||g.boss.hidden)return {ok:false,message:'ใช้ได้เมื่อเกมเริ่มและบอสปรากฏตัว'};
 if((g.endermen||[]).some(e=>e.hp>0)||now<(g.boss.chargedUntil||0))return {ok:false,message:'กำจัด Enderman ชุดเดิมก่อนเรียกใหม่'};
 g.boss.chargedUntil=now+10000;
 g.endermen=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5;return {id:'ender-'+i,x:Math.max(-76,Math.min(76,g.boss.x+Math.cos(a)*9)),z:Math.max(-76,Math.min(76,g.boss.z+Math.sin(a)*9)),y:0,hp:150,maxHp:150,attackAt:now+1200,hurtUntil:0};});return {ok:true};
}
function tickEndermen(g,now,dt,hurt){
 if(g.phase!=='playing'||g.startup||g.boss.hidden||g.boss.hp<=0)return;
 const players=[...g.players.values()].filter(p=>p.connected&&p.hp>0);
 for(const e of g.endermen||[]){if(e.hp<=0)continue;const p=players.slice().sort((a,b)=>Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z))[0];if(!p)continue;
 e.targetId=p.id;const d=Math.hypot(p.x-e.x,p.z-e.z),step=Math.min(Math.max(0,d-2),12*dt);if(d){e.x+=(p.x-e.x)/d*step;e.z+=(p.z-e.z)/d*step;}e.y=Math.max(0,e.y+Math.sign(p.y-e.y)*Math.min(Math.abs(p.y-e.y),14*dt));
 if(d<3.5&&Math.abs(p.y-e.y)<3&&now>=e.attackAt){hurt(p,8,g.boss,now,g.demo);e.attackAt=now+1100;e.attackUntil=now+400;}
 }
}
module.exports={summonEndermen,tickEndermen};
