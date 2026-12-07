// Reused purple rune rings and orbiting crystals, enabled only at low boss HP.
export function createEnchantmentFx(THREE,parent,options={}){
 const radius=options.radius||13,height=options.height||16;
 const g=new THREE.Group();g.name=options.name||'wither-enchanted';g.visible=false;parent.add(g);
 const material=new THREE.MeshBasicMaterial({color:0xb76dff,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending});
 const geometry=new THREE.TorusGeometry(radius,.1,4,40),rings=[];
 for(let i=0;i<2;i++){const ring=new THREE.Mesh(geometry,material);ring.rotation.x=Math.PI/2+i*.3;g.add(ring);rings.push(ring);}
 const crystalGeometry=new THREE.OctahedronGeometry(.45),crystals=[];
 for(let i=0;i<10;i++){const c=new THREE.Mesh(crystalGeometry,material);g.add(c);crystals.push(c);}
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=64;const ctx=canvas.getContext('2d');ctx.font='bold 28px sans-serif';ctx.textAlign='center';ctx.fillStyle='#f2caff';ctx.shadowColor='#aa45ff';ctx.shadowBlur=10;ctx.fillText(options.label||'✦ ENCHANTED ✦',128,42);
 const label=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),transparent:true,depthWrite:false}));label.position.y=height;label.scale.set(radius*.7,radius*.175,1);g.add(label);
 return {update(time,active){g.visible=!!active;if(!g.visible)return;material.opacity=.5+.25*Math.sin(time*3);rings.forEach((r,i)=>{r.position.y=height*(.18+i*.42)+Math.sin(time*2+i)*.4;r.rotation.z=time*(i?-.8:.8);});crystals.forEach((c,i)=>{const a=i*Math.PI/5+time;c.position.set(Math.cos(a)*radius,height*(.18+(i%3)*.2)+Math.sin(time*2+i)*.5,Math.sin(a)*radius);c.rotation.set(time,a,time*.5);});}};
}
