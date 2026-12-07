// Two hundred skulls, rendered in three instanced draws.
export function createBlastSkull(T,scene){
 const root=new T.Group();root.name='blast-skull-storm';root.visible=false;scene.add(root);
 const cube=new T.BoxGeometry(1,1,1),count=200,dummy=new T.Object3D();
 const heads=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0x362143}),count),eyes=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0x9cffe0}),count*2),jaws=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0x795c8d}),count);for(const m of [heads,eyes,jaws]){m.frustumCulled=false;root.add(m);}
 const ring=new T.Mesh(new T.RingGeometry(49.5,50,96),new T.MeshBasicMaterial({color:0xa477ff,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;root.add(ring);
 function matrix(mesh,i,x,y,z,sx,sy,sz){dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(0,0,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);}
 return {update(sp,time,ground){root.visible=sp?.type==='blastskull';if(!root.visible)return;root.position.set(80+sp.x,ground(80+sp.x,80+sp.z)+(sp.originY||0),80+sp.z);const t=(time-sp.startAt)/1000,burst=Math.max(0,(time-sp.impactAt)/1000);ring.position.y=.2-(sp.originY||0);for(let i=0;i<count;i++){const a=i*2.399+t*(1.6+(i%3)*.2),r=burst?Math.min(50,8+burst*26+(i%7)*3):5+(i%20)*.6,x=Math.cos(a)*r,z=Math.sin(a)*r,y=burst?2+(i%7)*1.4:3+(i/count)*22+Math.sin(a*2)*2;matrix(heads,i,x,y,z,1.1,1,.85);matrix(jaws,i,x,y-.55,z,.75,.3,.65);for(let j=0;j<2;j++)matrix(eyes,i*2+j,x+(j?.28:-.28),y+.12,z+.46,.22,.23,.09);}for(const m of [heads,eyes,jaws])m.instanceMatrix.needsUpdate=true;}};
}
