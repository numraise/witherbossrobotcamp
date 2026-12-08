// Use standard Three.js materials: no custom shader variants on mobile GPUs.
export function createHurtFx(THREE,actor){
 let holder=null,stamp=0,kick=0,selected=null;const meshes=[],saved=[];
 function restore(){for(const s of saved){const m=s.m;if(s.color)m.color.copy(s.color);if(s.emissive)m.emissive.copy(s.emissive);m.emissiveIntensity=s.intensity;if(m.map!==s.map){m.map=s.map;m.needsUpdate=true;}}saved.length=0;}
 function install(){if(!actor.holder||holder===actor.holder)return;restore();holder=actor.holder;meshes.length=0;holder.traverse(o=>{if(!o.isMesh)return;const clone=m=>{const next=m.clone();next.userData={...m.userData};return next;};o.material=Array.isArray(o.material)?o.material.map(clone):clone(o.material);meshes.push(o);});}
 return {before(){restore();if(holder&&kick)holder.rotation.x-=kick;kick=0;},update(event,time,ground){install();if(!holder)return;const remaining=event?.until?event.until+250-time:0;actor.group.userData.hurtActive=remaining>0;if(remaining<=0)return;
 if(stamp!==event.until){stamp=event.until;selected=null;if(actor.isBoss){actor.group.updateWorldMatrix(true,true);const source=new THREE.Vector3(80+event.x,ground(80+event.x,80+event.z)+(event.y||0)+2,80+event.z);const target=actor.group.position.clone().add(new THREE.Vector3(0,5,0)),dir=target.sub(source).normalize();selected=new THREE.Raycaster(source,dir).intersectObject(holder,true)[0]?.object; // Only the struck model part flashes.
 if(!selected){let distance=Infinity;for(const mesh of meshes){const box=new THREE.Box3().setFromObject(mesh),d=box.distanceToPoint(source);if(d<distance){distance=d;selected=mesh;}}}}}
 const strength=Math.min(1,remaining/180);for(const mesh of actor.isBoss?(selected?[selected]:[]):meshes)for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material]){saved.push({m,color:m.color?.clone(),emissive:m.emissive?.clone(),intensity:m.emissiveIntensity,map:m.map});if(m.map){m.map=null;m.needsUpdate=true;}m.color?.setRGB(1,.025,.015);m.emissive?.setRGB(1,.01,.005);if(m.emissive)m.emissiveIntensity=1.4*strength;}
 const duration=actor.isBoss?600:900,age=Math.max(0,Math.min(1,(duration-remaining)/duration));kick=Math.sin(age*Math.PI*4)*(actor.isBoss?.08:.32)*(1-age);holder.rotation.x+=kick;
 }};
}
