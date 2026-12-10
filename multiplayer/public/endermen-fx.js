// Shared geometry and instancing keep ten summoned enemies inexpensive on phones.
export function createEndermenFx(T,scene,camera){
 const root=new T.Group();root.name='charged-endermen';scene.add(root);
 const bodies=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),100);
 const charge=new T.InstancedMesh(new T.TorusGeometry(1,.035,4,24),new T.MeshBasicMaterial({color:0x9b79ff,transparent:true,opacity:.8,depthWrite:false}),42);
 const bars=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x65ffba,side:T.DoubleSide,depthTest:false}),10);
 const backs=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x461847,side:T.DoubleSide,depthTest:false}),10);
 backs.renderOrder=2;bars.renderOrder=3;
 for(const m of [bodies,charge,backs,bars]){m.frustumCulled=false;m.count=0;root.add(m);}const d=new T.Object3D(),q=new T.Quaternion(),color=new T.Color(),v=new T.Vector3(),axis=new T.Vector3(0,1,0);
 const parts=[[0,3.7,0,.9,1.6,.55,0x201929],[0,5,0,1.05,1,.85,0x17121e],[-.65,3,0,.28,2.7,.3,0x292033],[.65,3,0,.28,2.7,.3,0x292033],[-.25,1.3,0,.3,2.6,.32,0x211928],[.25,1.3,0,.3,2.6,.32,0x211928],[-.24,5,.44,.36,.15,.04,0xf5aaff],[.24,5,.44,.36,.15,.04,0xf5aaff],[-.24,5,.47,.12,.15,.03,0xb529ff],[.24,5,.47,.12,.15,.03,0xb529ff]];
 return {update(s,ground){if(!s){root.visible=false;return;}root.visible=['playing','paused'].includes(s.phase);if(!root.visible)return;const time=s.serverTime/1000;let n=0,r=0,h=0;
 for(const e of (s.endermen||[]).filter(e=>e.hp>0).slice(0,10)){const target=s.fighters.find(p=>p.id===e.targetId);q.setFromAxisAngle(axis,target?Math.atan2(target.x-e.x,target.z-e.z):0);const y=ground(80+e.x,80+e.z)+e.y;const swing=Math.sin(time*14+ n)*.5;
 for(let j=0;j<parts.length;j++){const p=parts[j];v.set(p[0],p[1],p[2]);if(j>=2&&j<=5)v.z+=(j%2?1:-1)*swing*(s.serverTime<(e.attackUntil||0)?2:1);v.applyQuaternion(q);d.position.set(80+e.x+v.x,y+v.y,80+e.z+v.z);d.quaternion.copy(q);d.scale.set(p[3],p[4],p[5]);d.updateMatrix();bodies.setMatrixAt(n,d.matrix);bodies.setColorAt(n++,color.setHex(s.serverTime<e.hurtUntil?0xff264f:p[6]));}
 for(let j=0;j<3;j++){d.position.set(80+e.x,y+2+j*1.3,80+e.z);d.rotation.set(Math.PI/2+Math.sin(time*5+j)*.2,0,time+j);d.scale.setScalar(1.15);d.updateMatrix();charge.setMatrixAt(r++,d.matrix);}
 d.quaternion.copy(camera.quaternion);d.position.set(80+e.x,y+6,80+e.z);d.scale.set(2,.18,1);d.updateMatrix();backs.setMatrixAt(h,d.matrix);d.position.add(v.set(0,0,.02).applyQuaternion(camera.quaternion));d.scale.x=2*e.hp/e.maxHp;d.updateMatrix();bars.setMatrixAt(h++,d.matrix);
 }
 if(s.serverTime<(s.boss.chargedUntil||0))for(const b of s.boss.bodies||[s.boss])for(let j=0;j<3;j++){d.position.set(80+b.x,ground(80+b.x,80+b.z)+(s.boss.altitude||0)+6,80+b.z);d.rotation.set(time+j, j*Math.PI/3,time*.7);d.scale.setScalar((s.boss.giant?14:8)*(1+Math.sin(time*8)*.04));d.updateMatrix();charge.setMatrixAt(r++,d.matrix);}
 bodies.count=n;charge.count=r;bars.count=backs.count=h;for(const m of [bodies,charge,bars,backs])m.instanceMatrix.needsUpdate=true;if(bodies.instanceColor)bodies.instanceColor.needsUpdate=true;
 }};
}
