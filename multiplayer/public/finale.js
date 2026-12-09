// Presentation runs on a separate clock: combat and final scores remain frozen.
export function createFinale(THREE,scene,camera,entities,audio){
 const root=new THREE.Group();root.name='victory-explosion';scene.add(root);root.visible=false;
 const material=new THREE.MeshBasicMaterial({color:0xce65ff,transparent:true,opacity:.6,wireframe:true,depthWrite:false,blending:THREE.AdditiveBlending});
 const shell=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),material);root.add(shell);
 const bits=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xe5a6ff}),160);root.add(bits);const dummy=new THREE.Object3D();bits.frustumCulled=false;
 const caption=document.createElement('div');caption.id='finale-caption';caption.style.cssText='position:fixed;bottom:8%;left:10%;right:10%;text-align:center;color:#ffe7a8;font:bold 22px system-ui;text-shadow:0 2px 6px black;z-index:105;pointer-events:none';caption.hidden=true;document.body.append(caption);
 let state=null,key='',start=0,from=new THREE.Vector3(),hidden=new Map(),blasted=false,ready=false;
 const restore=()=>{for(const [o,visible]of hidden)o.visible=visible;hidden.clear();root.visible=false;caption.hidden=true;document.body.classList.remove('finale-playing');blasted=false;ready=false;};
 return {get ready(){return ready;},receive(s){state=s;if(!['won','lost'].includes(s.phase)){if(key)restore();key='';return;}const next=s.roundId+':'+s.phase;if(key!==next){restore();key=next;start=performance.now()-Math.max(0,(s.presentationTime||s.serverTime)-(s.endedAt||s.serverTime));from.copy(camera.position);}},frame(now){
 if(!key||!state)return;const lost=state.phase==='lost',age=(now-start)/1000;ready=age>=(lost?8:5);document.body.classList.toggle('finale-playing',!ready);caption.hidden=ready;caption.textContent=lost?'WITHER STORM · โลกนี้เป็นของข้า!':`🏆 ${state.leaderboard?.[0]?.name||'ผู้ชนะ'} · อันดับ 1`;
 const actor=entities.get(lost?'boss':state.leaderboard?.[0]?.id);if(!actor)return;actor.group.visible=true;
 // Reveal the winning boss even if the last command made it invisible.
 if(lost&&actor.holder)actor.holder.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material]){m.opacity=1;m.depthWrite=true;}});
 actor.group.updateWorldMatrix(true,true);const box=new THREE.Box3().setFromObject(actor.holder||actor.group),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
 const face=center.clone();face.y=box.min.y+size.y*.72;// Player models present their face on local -Z; the boss finale keeps its own view.
 const angle=actor.group.rotation.y+(lost?0:Math.PI);const distance=Math.max(5,size.y*.9,size.x*.48)/Math.min(1,camera.aspect);
 const target=face.clone().add(new THREE.Vector3(Math.sin(angle)*distance,size.y*.08,Math.cos(angle)*distance));const t=Math.min(1,age/2),ease=t*t*(3-2*t);camera.position.lerpVectors(from,target,ease);camera.lookAt(face);
 if(lost&&age>=2.5){root.visible=true;root.position.copy(center);const burst=Math.max(0,age-3.5);shell.scale.setScalar(burst?3+burst*75:2+(age-2.5)*4);material.opacity=burst?Math.max(0,.7-burst*.16):.65;
 for(let i=0;i<160;i++){const a=i*2.399,r=burst*(20+i%31),y=Math.sin(i*1.7)*r;dummy.position.set(Math.cos(a)*r,y,Math.sin(a)*r);dummy.rotation.set(age+i,age*.7,i);dummy.scale.setScalar(1+(i%4));dummy.updateMatrix();bits.setMatrixAt(i,dummy.matrix);}bits.instanceMatrix.needsUpdate=true;
 if(burst>0&&!blasted){blasted=true;audio.play('impact');}
 // Erase the arena progressively as the shockwave reaches each terrain tile.
 if(burst>0){const terrain=scene.getObjectByName('arena-terrain');for(const tile of terrain?.children||[]){tile.computeBoundingSphere?.();const pos=tile.boundingSphere?.center||tile.geometry?.boundingSphere?.center||tile.position;if(Math.hypot(pos.x-center.x,pos.z-center.z)<burst*85){if(!hidden.has(tile))hidden.set(tile,tile.visible);tile.visible=false;}}
 if(burst>2)for(const o of scene.children){if(o===root||o.isLight||o.name.startsWith('fighter-'))continue;if(!hidden.has(o))hidden.set(o,o.visible);o.visible=false;}}
 }
 }};
}
