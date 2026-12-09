// Low-cost voxel silhouettes: batched boxes, no skeletal skinning or texture downloads.
export function createMobileModel(THREE,name,targetH=3,lenCap=7){
 const holder=new THREE.Group(),body=new THREE.Group();holder.add(body);const parts=[];const black=0x171b29,purple=0x9667e8,cyan=0x56e8e1;
 function batch(parent,boxes){const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshLambertMaterial(),boxes.length),dummy=new THREE.Object3D(),color=new THREE.Color();for(let i=0;i<boxes.length;i++){const [x,y,z,w,h,d,c]=boxes[i];dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.setHex(c));}mesh.instanceMatrix.needsUpdate=true;mesh.frustumCulled=false;parent.add(mesh);return mesh;}
 const cubes=[];const box=(x,y,z,w,h,d,c)=>cubes.push([x,y,z,w,h,d,c]);
 function head(x,y,z,size,c,eyes=purple){const front=name==='witherstorm'?1:-1;box(x,y,z,size,size,size,c);for(const side of [-1,1])box(x+side*size*.24,y+size*.1,z+front*size*.51,size*.2,size*.16,.09,eyes);box(x,y-size*.23,z+front*size*.51,size*.45,size*.09,.1,0x3c263f);}
 if(name==='witherstorm'){
 box(0,7,0,7,8,5,black);box(0,3,0,4,4,3,0x282036);head(0,12,-1,4.2,black,0xe7b4ff);head(-5,10,-.3,2.8,black);head(5,10,-.3,2.8,black);box(0,7,2.55,1.6,1.6,.15,0xffdd69);
 for(const side of [-1,1])for(const row of [0,1]){const arm=new THREE.Group();arm.position.set(side*3,8-row*5,0);body.add(arm);const blocks=[];for(let i=0;i<7;i++)blocks.push([side*i*1.15,Math.sin(i*.6+row)*2,-i*.35,Math.max(.4,1.2-i*.1),Math.max(.4,1.2-i*.1),1,black]);batch(arm,blocks);parts.push({g:arm,side,kind:'tentacle',phase:row*2});}
 for(let i=0;i<18;i++){const a=i*2.399;box(Math.cos(a)*(3+i%3),2+i%9,Math.sin(a)*3,.35,.35,.35,0x373144);}
 }else if(name==='enderdragon'){
 box(0,2,0,2.2,2,5,black);head(0,2.4,-3.6,1.8,black,0xdf6aff);box(0,2,-4.7,1.3,.7,1.5,black);for(const side of [-1,1]){box(side*.6,3.6,-3.5,.3,1.1,.3,0xb4b6cb);for(const z of [-1.5,1.5])box(side*1.1,.8,z,.7,1.5,.8,black);const wing=new THREE.Group();wing.position.set(side,2.6,0);body.add(wing);batch(wing,[[side*2,0,.3,4,.2,3.4,0x292235],[side*4.5,0,1,1.5,.15,2.1,0x292235],[side*2,.15,-1.3,4,.2,.2,0x777085]]);parts.push({g:wing,side,kind:'wing'});}for(let i=0;i<5;i++)box(0,2-i*.14,3+i*.9,1-i*.13,.8-i*.1,1,black);
 }else if(name==='witherboss'){
 box(0,3,0,.8,4,1,black);box(0,4,0,5,.6,.8,black);head(0,6,0,2,black,0xd8e9ef);head(-2.7,4.8,0,1.6,black,0xd8e9ef);head(2.7,4.8,0,1.6,black,0xd8e9ef);for(let i=0;i<3;i++)box(0,2+i*.8,-.2,2,.25,.7,0x45505d);
 }else{
 const warden=name==='warden2',c=warden?0x123e45:0x267c78;box(0,3,0,warden?3.5:2.2,3,1.5,c);head(0,5.7,0,warden?2.6:1.8,c,warden?0x092b35:0xe3dca0);for(const side of [-1,1]){box(side*.75,.75,0,1,1.5,1.1,c);const arm=new THREE.Group();arm.position.set(side*(warden?2.1:1.6),4,0);body.add(arm);batch(arm,[[0,-1,0,.9,3,1,c]]);parts.push({g:arm,side,kind:'arm'});if(warden){box(side*1.7,6.1,0,.5,1.7,.5,cyan);box(side*2,6.8,0,.9,.35,.4,cyan);}}if(warden)for(let i=0;i<3;i++)box(0,2.7+i*.6,-.8,1.6,.22,.1,cyan);else{box(0,3.1,-.8,1.3,1.7,.1,0x5ea394);box(.4,5.8,-.95,.4,.5,.1,0xd9d5b6);}
 }
 batch(body,cubes);body.updateWorldMatrix(true,true);const bounds=new THREE.Box3().setFromObject(body),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3()),scale=Math.min(targetH/size.y,lenCap/Math.max(size.x,size.z));body.scale.setScalar(scale);body.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);let attacking=false;
 holder.userData.mobileModel=name;
 return {holder,setMotion(state){attacking=state==='attack';},animator(t){for(const p of parts){if(p.kind==='wing')p.g.rotation.z=p.side*Math.sin(t*5)*.3;else if(p.kind==='tentacle')p.g.rotation.z=p.side*Math.sin(t*2+p.phase)*.15;else p.g.rotation.x=attacking?-.9+Math.sin(t*15)*.35:Math.sin(t*4)*.2*p.side;}}};
}
