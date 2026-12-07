export function createBlackHoleFx(THREE,scene){
 const root=new THREE.Group();root.name='black-hole';root.visible=false;scene.add(root);
 const hole=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),new THREE.MeshBasicMaterial({color:0x030008}));root.add(hole);
 const ringMaterial=new THREE.MeshBasicMaterial({color:0xc372ff,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending});
 const ringGeometry=new THREE.TorusGeometry(1.4,.12,6,48),rings=[];
 for(let i=0;i<3;i++){const m=new THREE.Mesh(ringGeometry,ringMaterial);m.rotation.x=Math.PI/2+i*.35;root.add(m);rings.push(m);}
 const dustGeometry=new THREE.OctahedronGeometry(.17),dust=[];for(let i=0;i<24;i++){const m=new THREE.Mesh(dustGeometry,ringMaterial);root.add(m);dust.push(m);}
 return {update(sp,time,ground){root.visible=sp?.type==='blackhole';if(!root.visible)return;const t=(time-sp.startAt)/1000,age=(time-sp.impactAt)/1000,burst=age>=0;root.position.set(80+sp.x,ground(80+sp.x,80+sp.z)+6,80+sp.z);const size=burst?Math.max(0,6.5-age*12):1.2+t*1.65;hole.visible=!burst;hole.scale.setScalar(size);ringMaterial.opacity=burst?Math.max(0,1-age/2.5):.85;rings.forEach((m,i)=>{m.scale.setScalar(burst?4+age*(8+i*2):size*(1+i*.15));m.rotation.z=t*(i%2?1:-1);});dust.forEach((m,i)=>{const f=((i/24-t*.6)%1+1)%1,a=i*2.399+t*2,r=burst?age*15+2:2+f*18;m.position.set(Math.cos(a)*r,Math.sin(a*2)*(burst?age*3:f*6),Math.sin(a)*r);m.rotation.set(t*3,a,0);m.scale.setScalar(burst?Math.max(0,2-age*.6):.5+f);});}};
}
