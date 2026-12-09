export function indicatorPosition(width,height,w,h,obstacles){
 const safe=(x,y)=>x-w/2>=8&&x+w/2<=width-8&&y-h/2>=8&&y+h/2<=height-8&&!obstacles.some(r=>x+w/2+8>r.left&&x-w/2-8<r.right&&y+h/2+8>r.top&&y-h/2-8<r.bottom);
 const cx=width/2,cy=height/2;if(safe(cx,cy))return {x:cx,y:cy};let best=null,distance=Infinity;for(let y=h/2+8;y<=height-h/2-8;y+=24)for(let x=w/2+8;x<=width-w/2-8;x+=24){const d=(x-cx)**2+(y-cy)**2;if(d<distance&&safe(x,y)){best={x,y};distance=d;}}return best;
}
export function demoText(state,now){
 if(state?.demo)return 'Demo';
 const elapsed=now-(state?.demoEndedAt||0);
 if(!state?.demoEndedAt||elapsed<0||elapsed>=4000)return '';
 return String(3-Math.floor(elapsed/1000));
}
export function createDemoIndicator(){
 const style=document.createElement('style');style.textContent=`#demo-indicator{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:116;pointer-events:none;color:#3e9fff;font:900 32px system-ui;text-shadow:0 2px 4px #00162e,0 0 12px #78c4ff;background:#06182cb8;border:1px solid #67b8ff80;border-radius:10px;padding:2px 15px}#demo-indicator[hidden]{display:none}#demo-indicator.demo{animation:demo-pulse .85s ease-in-out infinite alternate}#demo-indicator.countdown{font-size:48px;min-width:72px;text-align:center}@keyframes demo-pulse{from{opacity:1}to{opacity:.3}}@media(prefers-reduced-motion:reduce){#demo-indicator.demo{animation:none}}`;document.head.append(style);
 const node=document.createElement('div');node.id='demo-indicator';node.hidden=true;node.setAttribute('role','status');document.body.append(node);let state=null,received=0,layoutAt=-Infinity;
 function render(){const text=demoText(state,(state?.presentationTime||state?.serverTime||0)+performance.now()-received);node.hidden=!text;if(node.textContent!==text){node.textContent=text;layoutAt=-Infinity;}node.className=state?.demo?'demo':'countdown';if(text&&performance.now()-layoutAt>250){layoutAt=performance.now();const obstacles=[...document.querySelectorAll('button,#coop-pad')].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height);const rect=node.getBoundingClientRect(),position=indicatorPosition(innerWidth,innerHeight,rect.width,rect.height,obstacles);if(position){node.style.left=position.x+'px';node.style.top=position.y+'px';}else node.hidden=true;}}
 addEventListener('resize',()=>{layoutAt=-Infinity;render();});
 setInterval(render,100);
 return {update(s){state=s;received=performance.now();render();}};
}
