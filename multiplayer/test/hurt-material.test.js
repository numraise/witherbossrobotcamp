const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('hurt effect preserves live boss texture references across repeated enraged/reset transitions',async()=>{
 const THREE=await import('data:text/javascript;base64,'+fs.readFileSync(require.resolve('../public/vendor/three/build/three.module.js')).toString('base64'));
 const {createHurtFx}=await import('data:text/javascript;base64,'+fs.readFileSync(require.resolve('../public/hurt-fx.js')).toString('base64'));
 const texture=new THREE.Texture(),material=new THREE.MeshStandardMaterial({map:texture});
 material.userData.bloodOriginal={map:texture,color:material.color.clone(),emissive:material.emissive.clone(),intensity:0};
 const holder=new THREE.Group(),group=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(4,6,4),material);holder.add(mesh);group.add(holder);const actor={holder,group,isBoss:true},fx=createHurtFx(THREE,actor);fx.update(null,0,()=>0);
 for(let i=0;i<3;i++){mesh.material.map=null;fx.before();fx.update({until:1000+i*2000,x:0,y:0,z:0},800+i*2000,()=>0);mesh.material.map=mesh.material.userData.bloodOriginal.map;assert.equal(mesh.material.map,texture);assert.ok(mesh.material.map.isTexture);fx.before();fx.update(null,2000+i*2000,()=>0);assert.equal(group.userData.hurtActive,false);assert.ok(Number.isFinite(holder.rotation.x));}
});
