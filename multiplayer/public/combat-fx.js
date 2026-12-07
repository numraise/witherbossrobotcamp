// A bounded, reused mesh pool: no particle allocations during combat.
export function createCombatFx(THREE, scene, model, mobile=false) {
 const dragon=model==='enderdragon', wither=model==='witherboss', sonic=model==='warden2'||model==='horrorwarden';
 const color=dragon?0xff761d:wither?0x9b50ff:sonic?0x38ecff:0x67ffd1;
 const root=new THREE.Group();root.name='combat-'+model;root.visible=false;scene.add(root);
 const geo=new THREE.IcosahedronGeometry(1,0),ringGeo=new THREE.TorusGeometry(1,.09,4,24);
 const hot=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.85,depthWrite:false});
 const poison=new THREE.MeshBasicMaterial({color:dragon?0x9aff45:0xe2c9ff,transparent:true,opacity:.6,depthWrite:false});
 const core=new THREE.MeshBasicMaterial({color:0xffefae});
 const count=mobile?10:16,parts=[];
 for(let i=0;i<count;i++){const m=new THREE.Mesh(sonic?ringGeo:geo,i%3===0?poison:hot);root.add(m);parts.push(m);}
 const ball=new THREE.Mesh(geo,core);root.add(ball);
 const impact=new THREE.Mesh(ringGeo,hot);root.add(impact);const muzzleFlash=new THREE.Mesh(ringGeo,poison);root.add(muzzleFlash);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const context=canvas.getContext('2d');const gradient=context.createRadialGradient(32,32,1,32,32,32);gradient.addColorStop(0,'#fff');gradient.addColorStop(.25,'#fffc');gradient.addColorStop(1,'#fff0');context.fillStyle=gradient;context.fillRect(0,0,64,64);
 const glowTexture=new THREE.CanvasTexture(canvas),glowMaterial=new THREE.SpriteMaterial({map:glowTexture,color,transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending});
 const glow=new THREE.Sprite(glowMaterial);root.add(glow);const outer=new THREE.Mesh(ringGeo,poison);root.add(outer);
 const start=new THREE.Vector3(),end=new THREE.Vector3(),direction=new THREE.Vector3(),side=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
 let age=99,duration=.72,special=false,powered=false,active=false;
 const pose={pitch:0,roll:0,lift:0,lunge:0,active:false,mouth:0};
 function trigger(isSuper,elapsed=0){powered=isSuper==='power';special=!!isSuper;duration=powered?2.2:special?1.65:.72;root.userData.attack=powered?'power':special?'super':'attack';age=elapsed;active=age<duration;}
 function update(dt,source,target,visible=true,muzzle=null){
  age+=Math.min(.05,Math.max(0,dt));active=active&&age<duration&&visible;root.visible=active;
  pose.pitch=pose.roll=pose.lift=pose.lunge=pose.mouth=0;pose.active=active;
  if(!active)return pose;
  const t=age/duration,wind=Math.min(1,t/.2),strike=Math.sin(Math.PI*Math.max(0,Math.min(1,(t-.2)/.8)));
  pose.pitch=dragon?(.24*(1-wind)-.32*strike):(-.32*(1-wind)+.55*strike);
  pose.roll=dragon?0:Math.sin(t*Math.PI*2)*.28;
  pose.lift=special?Math.sin(t*Math.PI)*.8:Math.sin(t*Math.PI)*.12;
  pose.mouth=dragon?Math.sin(t*Math.PI)*.65:0;
  pose.lunge=strike*(dragon?.45:special?1.25:.8);
  start.copy(source).addScaledVector(up,sonic?2.8:1.9);end.copy(target);
  if(muzzle)start.copy(muzzle);direction.copy(end).sub(start).normalize();start.addScaledVector(direction,muzzle?.25:dragon?2.1:.8);
  side.crossVectors(direction,up).normalize();if(side.lengthSq()<.01)side.set(1,0,0);
  const travel=Math.max(0,Math.min(1,(t-.18)/.65));
  muzzleFlash.visible=t<.42;muzzleFlash.position.copy(start);muzzleFlash.lookAt(end);muzzleFlash.scale.setScalar((special?2:1.2)*Math.sin(Math.min(1,t/.42)*Math.PI));ball.visible=!sonic;ball.position.lerpVectors(start,end,travel);ball.scale.setScalar(special?.85:.65);
  impact.visible=t>.72;impact.position.copy(end);impact.lookAt(start);impact.scale.setScalar((special?4:1.6)*Math.max(0,(t-.72)/.28));
  glow.position.copy(ball.position);glow.scale.setScalar(special?4.2:2.6);glowMaterial.opacity=.55*Math.sin(t*Math.PI);outer.visible=impact.visible;outer.position.copy(impact.position);outer.quaternion.copy(impact.quaternion);outer.scale.copy(impact.scale).multiplyScalar(1.35);
  hot.opacity=.8*(t>.8?(1-t)/.2:1);poison.opacity=hot.opacity*.7;
  parts.forEach((m,i)=>{
   m.visible=t>.16;
   if(special){
    const f=((t-.16)*2.8+i/count)%1,spread=(dragon?1.8:sonic?1.2:.9)*f;
    m.position.lerpVectors(start,end,f).addScaledVector(side,Math.sin(i*2.4+age*8)*spread).addScaledVector(up,Math.cos(i*2.4+age*8)*spread*.6);
    m.scale.setScalar(sonic?.35+f*1.8:.16+f*(dragon?1.05:.6));
   }else{
    const f=Math.max(0,travel-i*.035);m.position.lerpVectors(start,end,f);m.scale.setScalar(Math.max(.1,.5-i*.03));
   }
   if(t>.78){const a=i*2.399,r=(t-.78)*(special?15:7);m.position.copy(end).addScaledVector(side,Math.cos(a)*r).addScaledVector(up,Math.sin(a)*r*.7);m.scale.multiplyScalar(Math.max(0,(1-t)/.22));}
   m.rotation.set(age*4+i,age*3,0);if(sonic)m.lookAt(end);
  });
  if(powered){
   const tint=dragon?0xb5ff35:wither?0xe547ff:sonic?0x00faff:0x168cff;hot.color.setHex(tint);glowMaterial.color.setHex(tint);
   muzzleFlash.scale.multiplyScalar(1.8);ball.scale.multiplyScalar(2.2);glow.scale.multiplyScalar(1.7);impact.scale.multiplyScalar(1.8);outer.scale.multiplyScalar(1.8);
   parts.forEach((m,i)=>{m.scale.multiplyScalar(1.65);if(sonic){m.lookAt(end);m.scale.multiplyScalar(1.5);}else if(!dragon&&!wither){m.position.y+=Math.sin(i*1.8+age*12)*1.5;m.scale.y*=2.5;}else if(wither){m.position.addScaledVector(side,Math.sin(age*10+i)*1.4);}});
   pose.pitch*=1.4;pose.lunge*=1.4;
  }else{hot.color.setHex(color);glowMaterial.color.setHex(color);}
  return pose;
 }
 function dispose(){scene.remove(root);geo.dispose();ringGeo.dispose();hot.dispose();poison.dispose();core.dispose();glowTexture.dispose();glowMaterial.dispose();}
 return {trigger,update,dispose,root};
}

export function createBossImpact(THREE,scene){
 const root=new THREE.Group();root.name='boss-impact-wave';root.visible=false;scene.add(root);
 const mat=new THREE.MeshBasicMaterial({color:0xbb66ff,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
 const geometry=new THREE.RingGeometry(.86,1,48),rings=[];
 for(let i=0;i<2;i++){const mesh=new THREE.Mesh(geometry,mat);mesh.rotation.x=-Math.PI/2;root.add(mesh);rings.push(mesh);}
 const shardGeometry=new THREE.OctahedronGeometry(.28),shards=[];for(let i=0;i<12;i++){const mesh=new THREE.Mesh(shardGeometry,mat);root.add(mesh);shards.push(mesh);}
 let age=2,radius=10;
 return {hide(){age=2;root.visible=false;},dispose(){scene.remove(root);geometry.dispose();shardGeometry.dispose();mat.dispose();},trigger(x,y,z,size,color){root.position.set(x,y+.2,z);radius=size;age=0;mat.color.setHex(color);root.visible=true;},update(dt){age+=Math.min(.1,dt);root.visible=age<1;if(!root.visible)return;mat.opacity=(1-age)*.85;rings.forEach((ring,i)=>{ring.scale.setScalar(Math.max(.01,age-i*.1)*radius);ring.position.y=i*.6;});shards.forEach((shard,i)=>{const a=i*Math.PI/6;shard.position.set(Math.cos(a)*radius*age,Math.sin(age*Math.PI)*(2+i%3),Math.sin(a)*radius*age);shard.rotation.set(age*5,i,age*3);shard.scale.set(1,2,1);});}};
}
