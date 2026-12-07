// Four reusable cinematic meteor rigs. Borrow real sky planets during each cast.
export function createPlanetSlam(THREE,scene,camera,sources=[],mobile=false){
 const count=mobile?12:20,geometry=new THREE.SphereGeometry(1,24,16),shardGeometry=new THREE.IcosahedronGeometry(1,0);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);gradient.addColorStop(0,'#fff');gradient.addColorStop(.25,'#fff9');gradient.addColorStop(1,'#fff0');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);const texture=new THREE.CanvasTexture(canvas);
 const fallback=new THREE.MeshStandardMaterial({color:0x553829,roughness:1,emissive:0xc04407,emissiveIntensity:.7});
 const trailMaterial=new THREE.MeshBasicMaterial({color:0xff8d23,transparent:true,opacity:.7,depthWrite:false});
 const rockMaterial=new THREE.MeshStandardMaterial({color:0x73513d,roughness:1,emissive:0xff4800,emissiveIntensity:.5});
 const ringGeo=new THREE.RingGeometry(.92,1,64),dummy=new THREE.Object3D(),start=new THREE.Vector3(),end=new THREE.Vector3(),direction=new THREE.Vector3();
 const rigs=Array.from({length:4},(_,index)=>{
  const root=new THREE.Group();root.name='planet-slam-'+index;root.visible=false;scene.add(root);
  const planet=new THREE.Mesh(geometry,fallback);root.add(planet);
  const glowMat=new THREE.SpriteMaterial({map:texture,color:0xff8520,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending});const glow=new THREE.Sprite(glowMat);root.add(glow);
  const trail=new THREE.InstancedMesh(shardGeometry,trailMaterial,count),debris=new THREE.InstancedMesh(shardGeometry,rockMaterial,count);trail.frustumCulled=debris.frustumCulled=false;root.add(trail,debris);
  const ringMat=new THREE.MeshBasicMaterial({color:0xffc87e,transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}),rings=[];
  for(let i=0;i<2;i++){const ring=new THREE.Mesh(ringGeo,ringMat);ring.rotation.x=-Math.PI/2;root.add(ring);rings.push(ring);}
  const dustMat=new THREE.SpriteMaterial({map:texture,color:0xb19980,transparent:true,opacity:.3,depthWrite:false}),dust=[];
  for(let i=0;i<6;i++){const puff=new THREE.Sprite(dustMat);root.add(puff);dust.push(puff);}
  return {root,planet,glow,trail,debris,rings,ringMat,dust,dustMat,source:null,sourceVisible:true,start:new THREE.Vector3(),ground:0};
 });
 let cast=null,lastAge=10;
 function restore(){for(const r of rigs){if(r.source)r.source.visible=r.sourceVisible;r.source=null;r.root.visible=false;}}
 function begin(sp,ground){restore();cast=sp.startAt;camera.updateMatrixWorld();const ranked=sources.map(source=>{const world=source.getWorldPosition(new THREE.Vector3()),screen=world.clone().project(camera);return {source,world,score:Math.abs(screen.x)+Math.abs(screen.y-.5)+(screen.z>1?100:0)};}).sort((a,b)=>a.score-b.score);
  (sp.origins||[{x:sp.x,z:sp.z}]).forEach((o,i)=>{const r=rigs[i];if(!r)return;const candidate=ranked[i];r.ground=ground(80+o.x,80+o.z);if(candidate){r.source=candidate.source;r.sourceVisible=r.source.visible;r.start.copy(candidate.world);r.source.visible=false;if(!r.planet.userData.skyMaterial&&r.source.material?.isShaderMaterial){r.planet.material=r.source.material.clone();r.planet.userData.skyMaterial=true;}if(r.planet.material.uniforms){for(const key of ['seed','stellar'])if(r.source.material.uniforms[key])r.planet.material.uniforms[key].value=r.source.material.uniforms[key].value;}const box=r.source.geometry.boundingSphere;if(!box)r.source.geometry.computeBoundingSphere();r.radius=Math.min(24,r.source.geometry.boundingSphere.radius);}else{r.start.set(80+o.x-90+i*35,r.ground+125,80+o.z-100);r.radius=15;}});
 }
 return {update(sp,time,ground){if(sp?.type!=='star'){if(cast!==null)restore();cast=null;lastAge=10;return;}if(cast===null)begin(sp,ground);else cast=sp.startAt;const t=(time-sp.startAt)/1000,duration=(sp.impactAt-sp.startAt)/1000,age=(time-sp.impactAt)/1000;lastAge=age;
  (sp.origins||[{x:sp.x,z:sp.z}]).forEach((o,i)=>{const r=rigs[i];if(!r)return;r.root.visible=true;if(age<0)r.ground=ground(80+o.x,80+o.z);const k=Math.pow(Math.max(0,Math.min(1,(t/duration-.12)/.88)),2.5),radius=r.radius+(6-r.radius)*k;start.copy(r.start);end.set(80+o.x,r.ground+6,80+o.z);r.planet.visible=age<0;r.planet.position.lerpVectors(start,end,k);r.planet.position.y+=Math.sin(k*Math.PI)*18;r.planet.scale.setScalar(radius);r.planet.rotation.set(t*.4,t*.6+i,0);if(r.planet.material.uniforms?.time)r.planet.material.uniforms.time.value=t;
   r.glow.position.copy(age<0?r.planet.position:end);r.glow.scale.setScalar(age<0?radius*(2.6+k*1.5):12+Math.max(0,age)*30);r.glow.material.opacity=age<0?.35+k*.35:Math.max(0,.9-age*1.8);
   r.trail.visible=age<0&&k>.03;direction.copy(start).sub(end).normalize();for(let j=0;j<count;j++){const f=j/count;dummy.position.copy(r.planet.position).addScaledVector(direction,(radius+f*(15+k*45)));dummy.position.x+=Math.sin(j*2.4+t*7)*f*3;dummy.position.z+=Math.cos(j*2.4+t*7)*f*3;dummy.scale.setScalar((1-f)*(radius*.5+1));dummy.rotation.set(t+j,j,t*2);dummy.updateMatrix();r.trail.setMatrixAt(j,dummy.matrix);}r.trail.instanceMatrix.needsUpdate=true;
   r.debris.visible=age>=0;for(let j=0;j<count;j++){const a=j*2.399,speed=9+(j%5)*3,at=Math.max(0,age);dummy.position.set(end.x+Math.cos(a)*speed*at,r.ground+Math.max(.1,(10+j%4*3)*at-9*at*at),end.z+Math.sin(a)*speed*at);dummy.scale.setScalar((.4+j%3*.3)*Math.max(0,1-at/1.6));dummy.rotation.set(j+at*5,at*3,j);dummy.updateMatrix();r.debris.setMatrixAt(j,dummy.matrix);}r.debris.instanceMatrix.needsUpdate=true;
   r.ringMat.opacity=age<0?.4:Math.max(0,.95-age*.6);r.rings.forEach((ring,j)=>{ring.position.set(end.x,r.ground+.25+j*.4,end.z);ring.scale.setScalar(age<0?(j?22:radius*1.4):Math.max(.1,age-j*.08)*30);});r.dustMat.opacity=age<0?0:Math.max(0,.35-age*.2);r.dust.forEach((puff,j)=>{const a=j*Math.PI/3,radius=6+Math.max(0,age)*13;puff.position.set(end.x+Math.cos(a)*radius,r.ground+Math.max(0,age)*5,end.z+Math.sin(a)*radius);puff.scale.setScalar(5+Math.max(0,age)*9);});
  });
 },get shake(){return lastAge>=0&&lastAge<.65?(1-lastAge/.65)*.32:0;}};
}
