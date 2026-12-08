// Per-actor shader uniforms avoid tinting shared GLB materials or other clones.
export function createHurtFx(THREE,actor){
 const strength={value:0},point={value:new THREE.Vector3()},radius={value:actor.isBoss?5.5:10000};
 let holder=null,stamp=0,kick=0;const localHit=new THREE.Vector3();
 function install(){if(!actor.holder||holder===actor.holder)return;holder=actor.holder;holder.traverse(o=>{if(!o.isMesh)return;const patch=source=>{const m=source.clone(),previous=source.onBeforeCompile;
 // Material.clone JSON-copies userData; keep live texture/Color references intact.
 if(source.userData.bloodOriginal)m.userData.bloodOriginal=source.userData.bloodOriginal;
 m.onBeforeCompile=shader=>{previous?.call(m,shader);shader.uniforms.hurtStrength=strength;shader.uniforms.hurtPoint=point;shader.uniforms.hurtRadius=radius;shader.vertexShader='varying vec3 hurtWorld;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nhurtWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;');shader.fragmentShader='varying vec3 hurtWorld; uniform float hurtStrength; uniform vec3 hurtPoint; uniform float hurtRadius;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','float hurtMask = (1.0-smoothstep(hurtRadius*.65,hurtRadius,distance(hurtWorld,hurtPoint)))*hurtStrength; outgoingLight=mix(outgoingLight,vec3(2.0,0.025,0.015),hurtMask);\n#include <opaque_fragment>');};m.customProgramCacheKey=()=> 'actor-hurt-v1';return m;};o.material=Array.isArray(o.material)?o.material.map(patch):patch(o.material);});}
 return {before(){if(holder&&kick)holder.rotation.x-=kick;kick=0;},update(event,time,ground){install();if(!holder)return;const remaining=event?.until?event.until+250-time:0;strength.value=remaining>0?Math.min(1,remaining/180):0;actor.group.userData.hurtActive=remaining>0;
 if(remaining<=0)return;
 if(stamp!==event.until){stamp=event.until;actor.group.updateWorldMatrix(true,true);const box=new THREE.Box3().setFromObject(holder),center=box.getCenter(new THREE.Vector3());point.value.copy(center);if(actor.isBoss){const source=new THREE.Vector3(80+event.x,ground(80+event.x,80+event.z)+(event.y||0)+2,80+event.z);const dir=actor.group.position.clone().add(new THREE.Vector3(0,5,0)).sub(source).normalize();const hit=new THREE.Raycaster(source,dir).intersectObject(holder,true)[0];point.value.copy(hit?.point||box.clampPoint(source,new THREE.Vector3()));radius.value=5.5*actor.group.scale.x;}localHit.copy(actor.group.worldToLocal(point.value.clone()));}
 point.value.copy(actor.group.localToWorld(localHit.clone()));
 // Add a short flinch to the existing attack pose, without movement/input locks.
 const duration=actor.isBoss?600:900,age=Math.max(0,Math.min(1,(duration-remaining)/duration));kick=Math.sin(age*Math.PI*4)*(actor.isBoss?.08:.32)*(1-age);holder.rotation.x+=kick;
 }};
}
