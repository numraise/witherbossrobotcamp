const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('coop terrain keeps every exposed face and removes buried faces in one draw per tile',async()=>{
 const THREE=await import('data:text/javascript;base64,'+fs.readFileSync(require.resolve('../public/vendor/three/build/three.module.js')).toString('base64'));
 const html=fs.readFileSync(path.join(__dirname,'../../minecraft-world.html'),'utf8'),start=html.indexOf('function rebuildWorld()'),end=html.indexOf('/* สร้างโลกใหม่ทั้งชุด',start),code=html.slice(start,end);
 const N=3,MAXY=3,voxels=new Uint8Array(27).fill(1),vkey=(x,y,z)=>x+N*(z+N*y),getBlock=(x,y,z)=>x<0||y<0||z<0||x>=N||y>=MAXY||z>=N?0:voxels[vkey(x,y,z)],worldGroup=new THREE.Group(),mat=new THREE.MeshBasicMaterial();
 const run=new Function('THREE','worldGroup','boxGeo','waterMat','BLOCKS','voxels','vkey','getBlock','N','MAXY',`let worldMeshes=[];const coopMode=true,AIR=0,WATER=2;${code};return ()=>{rebuildWorld();return worldMeshes;};`)(THREE,worldGroup,new THREE.BoxGeometry(1,1,1),mat,{1:{mats:[mat,mat,mat,mat,mat,mat]}},voxels,vkey,getBlock,N,MAXY);
 let meshes=run();assert.equal(meshes.length,1);assert.equal(meshes[0].geometry.index.count,54*6);assert.equal(meshes[0].geometry.groups.length,0);assert.ok(meshes[0].geometry.index.count/3<meshes[0].userData.originalCubeTriangles);
 voxels[vkey(1,2,1)]=0;meshes=run();assert.equal(worldGroup.children.length,1);assert.equal(meshes[0].geometry.index.count,58*6);assert.ok([...meshes[0].geometry.attributes.position.array].every(Number.isFinite));
});
