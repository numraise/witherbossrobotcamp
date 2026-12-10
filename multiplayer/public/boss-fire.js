export function createBossFire(T,scene){
 const fire=new T.InstancedMesh(new T.ConeGeometry(1,1,5),new T.MeshBasicMaterial({color:0xff9b35,transparent:true,opacity:.9,depthWrite:false,toneMapped:false}),384);fire.name='boss-secret-fire';fire.frustumCulled=false;fire.visible=false;scene.add(fire);
 const d=new T.Object3D(),color=new T.Color();
 return {update(s,ground){fire.visible=!!s&&s.boss.hp>0&&s.serverTime<(s.boss.burnUntil||0)&&['playing','paused'].includes(s.phase);if(!fire.visible)return;const time=s.serverTime*.001,scale=s.boss.giant?2:1;let index=0;
 for(const body of (s.boss.bodies||[s.boss]).slice(0,4)){const y=ground(80+body.x,80+body.z)+(s.boss.altitude||0);for(let i=0;i<96;i++){const phase=(time*1.2+i*.618)%1,a=i*2.399+Math.sin(time*3+i)*.12,r=(4+Math.sin(i*3)*2)*(1-phase*.35);d.position.set(80+body.x+Math.cos(a)*r*scale,y+(phase*15)*scale,80+body.z+Math.sin(a)*r*scale);d.rotation.set(Math.sin(time*5+i)*.25,a,Math.cos(time*4+i)*.2);d.scale.setScalar(scale*(.5+Math.sin(Math.PI*phase)*.8));d.scale.y*=2.5;d.updateMatrix();fire.setMatrixAt(index,d.matrix);color.setHSL(.02+phase*.12,1,.52+phase*.2);fire.setColorAt(index++,color);}}
 fire.count=index;fire.instanceMatrix.needsUpdate=true;if(fire.instanceColor)fire.instanceColor.needsUpdate=true;
 }};
}
