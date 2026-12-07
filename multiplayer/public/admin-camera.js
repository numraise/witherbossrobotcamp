export function frameBattle(THREE,s,camera,ground){
 const points=s.fighters.filter(p=>p.kind==='player'&&p.hp>0).map(p=>new THREE.Vector3(80+p.x,ground(80+p.x,80+p.z)+p.y+3,80+p.z));
 for(const b of s.boss.bodies||[s.boss])points.push(new THREE.Vector3(80+b.x,ground(80+b.x,80+b.z)+(s.boss.altitude||0)+(s.boss.giant?14:7),80+b.z));
 const box=new THREE.Box3().setFromPoints(points).expandByScalar(7),sphere=box.getBoundingSphere(new THREE.Sphere());
 const halfY=THREE.MathUtils.degToRad(camera.fov||60)/2,halfX=Math.atan(Math.tan(halfY)*(camera.aspect||1)*.55);
 const distance=Math.max(25,sphere.radius*1.5/Math.sin(Math.min(halfY,halfX))/Math.hypot(1,.45));
 sphere.center.y+=sphere.radius*.15;
 return {x:sphere.center.x,z:sphere.center.z,y:sphere.center.y,distance};
}

export function framePlayerBattle(THREE,player,boss,camera){
 const scale=boss.giant?2:1;
 const box=new THREE.Box3(new THREE.Vector3(boss.x-12*scale,boss.y,boss.z-12*scale),new THREE.Vector3(boss.x+12*scale,boss.y+14*scale,boss.z+12*scale));
 for(const b of boss.bodies||[]){box.expandByPoint(new THREE.Vector3(b.x-12*scale,b.y,b.z-12*scale));box.expandByPoint(new THREE.Vector3(b.x+12*scale,b.y+14*scale,b.z+12*scale));}box.expandByPoint(new THREE.Vector3(player.x-(boss.playerRadius||4),player.y,player.z-(boss.playerRadius||4)));box.expandByPoint(new THREE.Vector3(player.x+(boss.playerRadius||4),player.y+(boss.playerHeight||8),player.z+(boss.playerRadius||4))).expandByScalar(1);
 if(boss.bounds&&!boss.bounds.isEmpty())box.copy(boss.bounds);
 const center=box.getCenter(new THREE.Vector3()),probe=camera.clone(),point=new THREE.Vector3();
 const yaw=boss.yaw??Math.atan2(player.x-boss.x,player.z-boss.z);
 function fits(distance){probe.position.set(player.x+Math.sin(yaw)*distance,Math.max(player.y+distance*.55,center.y+5),player.z+Math.cos(yaw)*distance);probe.lookAt(center);probe.updateMatrixWorld();for(const body of boss.actorBoxes?.length?boss.actorBoxes:[box])for(const x of [body.min.x,body.max.x])for(const y of [body.min.y,body.max.y])for(const z of [body.min.z,body.max.z]){point.set(x,y,z).project(probe);if(point.z< -1||point.z>1||Math.abs(point.x)>.85||Math.abs(point.y)>.55)return false;}return true;}
 let lo=3,hi=20;while(!fits(hi)&&hi<2000)hi*=2;for(let i=0;i<12;i++){const mid=(lo+hi)/2;if(fits(mid))hi=mid;else lo=mid;}
 return {center,distance:hi};
}
