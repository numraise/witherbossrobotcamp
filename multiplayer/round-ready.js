// A restart must wait for rendered player frames, not a fixed server-side delay.
function beginRoundReady(g){g.startup={ready:[],countdownAt:0};}
function markRoundReady(g,id,roundId){if(g.startup&&g.roundId===roundId&&g.players.get(id)?.connected&&!g.startup.ready.includes(id))g.startup.ready.push(id);}
function waitForRoundReady(g,now){
 const gate=g.startup;if(!gate)return false;
 const players=[...g.players.values()].filter(p=>p.connected);
 if(!players.length||players.some(p=>!gate.ready.includes(p.id))){gate.countdownAt=0;return true;}
 if(!gate.countdownAt){gate.countdownAt=now+3000;return true;}
 if(now<gate.countdownAt)return true;
 g.startup=null;g.boss.nextAttack=now+5000;g.boss.skullNext={boss:now+4000};g.autoFight.nextAt=now+5000;
 return false;
}
module.exports={beginRoundReady,markRoundReady,waitForRoundReady};
