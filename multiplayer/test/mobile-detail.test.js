const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const load=p=>import('data:text/javascript;base64,'+fs.readFileSync(require.resolve(p)).toString('base64'));
test('mobile detail preserves geometry, textures, rig and shared material identity',async()=>{
 const T=await load('../public/vendor/three/build/three.module.js');
 const {optimizeMobileDetail}=await load('../public/mobile-detail.js');
 const texture=new T.Texture(),geometry=new T.BoxGeometry(),source=new T.MeshStandardMaterial({map:texture,emissiveMap:texture,emissive:0x334455,alphaTest:.4});
 const root=new T.Group(),a=new T.SkinnedMesh(geometry,source),b=new T.Mesh(geometry,source);root.add(a,b);const bone=new T.Bone();a.add(bone);a.bind(new T.Skeleton([bone]));const skeleton=a.skeleton;
 optimizeMobileDetail(T,root);
 assert.ok(a.material.isMeshLambertMaterial);assert.equal(a.material,b.material);assert.equal(a.geometry,geometry);assert.equal(a.skeleton,skeleton);assert.equal(a.material.map,texture);assert.equal(a.material.emissiveMap,texture);assert.equal(a.material.alphaTest,.4);assert.equal(a.material.emissive.getHex(),0x334455);assert.equal(a.castShadow,false);
});
