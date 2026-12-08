const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
test('admin auto fit centers and fills usable screen while containing all visible actors',async()=>{
 const load=p=>import('data:text/javascript;base64,'+fs.readFileSync(require.resolve(p)).toString('base64'));
 const T=await load('../public/vendor/three/build/three.module.js'),{frameAdminBattle}=await load('../public/admin-camera.js');
 for(const [w,h] of [[1920,1080],[1280,720],[844,390]])for(const giant of [1,2])for(const split of [false,true])for(const angle of [0,1.2,3]){
 const actors=[];for(let i=0;i<(split?4:1);i++){const group=new T.Group(),holder=new T.Mesh(new T.BoxGeometry(14*giant,20*giant,10*giant));group.position.set(i*16,15,0);group.add(holder);actors.push({group,holder});}for(let i=0;i<4;i++){const group=new T.Group(),holder=new T.Mesh(new T.BoxGeometry(3,6,3));group.position.set(i*10-15,i*7,12);group.add(holder);actors.push({group,holder});}
 const c=new T.PerspectiveCamera(60,w/h,.1,5000),left=100,right=w-200,top=60,bottom=h-20;
 const fit=frameAdminBattle(T,c,actors,{width:w,height:h,left,right,top,bottom,orbit:angle});let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(const a of actors){const b=new T.Box3().setFromObject(a.holder);for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){const p=new T.Vector3(x,y,z).project(c),px=(p.x+1)*w/2,py=(1-p.y)*h/2;assert.ok(px>=left&&px<=right&&py>=top&&py<=bottom);minX=Math.min(minX,px);maxX=Math.max(maxX,px);minY=Math.min(minY,py);maxY=Math.max(maxY,py);}}
 assert.ok(Math.max((maxX-minX)/(right-left),(maxY-minY)/(bottom-top))>.6,JSON.stringify({w,h,giant,split,angle,coverage:Math.max((maxX-minX)/(right-left),(maxY-minY)/(bottom-top))}));const center=fit.center.clone().project(c);assert.ok(Math.abs((center.x+1)*w/2-(left+right)/2)<.01);assert.ok(Math.abs((1-center.y)*h/2-(top+bottom)/2)<.01);
 }
});
