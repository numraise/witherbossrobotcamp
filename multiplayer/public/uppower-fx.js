export function createUpPowerFx(T,scene){
 const root=new T.Group();root.name='boss-uppower';root.visible=false;scene.add(root);
 const beams=new T.InstancedMesh(new T.CylinderGeometry(.05,.22,1,5),new T.MeshBasicMaterial({color:0xff65e8,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}),48);beams.frustumCulled=false;root.add(beams);
 const core=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xffc3f6,wireframe:true,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}));root.add(core);
 const d=new T.Object3D(),dir=new T.Vector3(),up=new T.Vector3(0,1,0);
 return {update(s,ground){const remaining=(s?.boss.upPowerUntil||0)-(s?.serverTime||0);root.visible=!!s&&remaining>0&&['playing','paused'].includes(s.phase)&&!s.boss.hidden;if(!root.visible)return;const t=(3000-remaining)/1000,scale=s.boss.giant?2:1;root.position.set(80+s.boss.x,ground(80+s.boss.x,80+s.boss.z)+(s.boss.altitude||0)+6*scale,80+s.boss.z);core.scale.setScalar((3+Math.sin(t*18)*.6)*scale);core.rotation.set(t,t*2,t*.5);
 for(let i=0;i<48;i++){const y=1-2*(i+.5)/48,a=i*2.399963+t*1.7,r=Math.sqrt(1-y*y);dir.set(Math.cos(a)*r,y,Math.sin(a)*r);const length=(12+18*(.5+.5*Math.sin(t*9+i)))*scale;d.position.copy(dir).multiplyScalar(length/2);d.quaternion.setFromUnitVectors(up,dir);d.scale.set(1,length,1);d.updateMatrix();beams.setMatrixAt(i,d.matrix);}beams.instanceMatrix.needsUpdate=true;
 }};
}
