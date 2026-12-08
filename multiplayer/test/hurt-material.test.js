const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('hurt effect preserves live boss texture references across repeated enraged/reset transitions',async()=>{
 const THREE=await import('data:text/javascript;base64,'+fs.readFileSync(require.resolve('../public/vendor/three/build/three.module.js')).toString('base64'));
 const {createHurtFx}=await import('data:text/javascript;base64,'+fs.readFileSync(require.resolve('../public/hurt-fx.js')).toString('base64'));
 const texture=new THREE.Texture(),material=new THREE.MeshStandardMaterial({map:texture});
 material.userData.bloodOriginal={map:texture,color:material.color.clone(),emissive:material.emissive.clone(),intensity:0};
 const holder=new THREE.Group(),group=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(4,6,4),material);holder.add(mesh);group.add(holder);const actor={holder,group,isBoss:true},fx=createHurtFx(THREE,actor);fx.update(null,0,()=>0);
 assert.equal(mesh.material.onBeforeCompile,THREE.Material.prototype.onBeforeCompile);
 for(let i=0;i<3;i++){mesh.material.map=null;fx.before();fx.update({until:1000+i*2000,x:0,y:0,z:0},800+i*2000,()=>0);mesh.material.map=mesh.material.userData.bloodOriginal.map;assert.equal(mesh.material.map,texture);assert.ok(mesh.material.map.isTexture);fx.before();fx.update(null,2000+i*2000,()=>0);assert.equal(group.userData.hurtActive,false);assert.ok(Number.isFinite(holder.rotation.x));}
});
test('native hurt flashes only struck boss part, all player parts, then restores textures and poses',async()=>{
 const THREE=await import('data:text/javascript;base64,'+fs.readFileSync(require.resolve('../public/vendor/three/build/three.module.js')).toString('base64'));
 const {createHurtFx}=await import('data:text/javascript;base64,'+fs.readFileSync(require.resolve('../public/hurt-fx.js')).toString('base64'));
 for(const isBoss of [true,false]){const group=new THREE.Group(),holder=new THREE.Group(),texture=new THREE.Texture();group.add(holder);for(const x of [-3,3]){const mesh=new THREE.Mesh(new THREE.BoxGeometry(2,4,2),new THREE.MeshStandardMaterial({map:texture,color:0x222222}));mesh.position.x=x;holder.add(mesh);}const fx=createHurtFx(THREE,{group,holder,isBoss});fx.update({until:1000,x:-86,z:-75,y:0},800,()=>0);assert.equal(holder.children.filter(m=>m.material.map===null).length,isBoss?1:2);assert.notEqual(holder.rotation.x,0);fx.before();fx.update(null,2000,()=>0);assert.equal(holder.rotation.x,0);assert.ok(holder.children.every(m=>m.material.map===texture&&m.material.color.getHex()===0x222222));}
});
