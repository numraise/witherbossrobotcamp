export function demoText(state,now){
 if(state?.demo)return 'Demo';
 const elapsed=now-(state?.demoEndedAt||0);
 if(!state?.demoEndedAt||elapsed<0||elapsed>=4000)return '';
 return String(3-Math.floor(elapsed/1000));
}
export function createDemoIndicator(){
 const style=document.createElement('style');style.textContent=`#demo-indicator{position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:116;pointer-events:none;color:#3e9fff;font:900 32px system-ui;text-shadow:0 2px 4px #00162e,0 0 12px #78c4ff;background:#06182cb8;border:1px solid #67b8ff80;border-radius:10px;padding:2px 15px}#demo-indicator[hidden]{display:none}#demo-indicator.demo{animation:demo-pulse .85s ease-in-out infinite alternate}#demo-indicator.countdown{font-size:48px;min-width:72px;text-align:center}@keyframes demo-pulse{from{opacity:1}to{opacity:.3}}@media(prefers-reduced-motion:reduce){#demo-indicator.demo{animation:none}}`;document.head.append(style);
 const node=document.createElement('div');node.id='demo-indicator';node.hidden=true;node.setAttribute('role','status');document.body.append(node);let state=null,received=0;
 function render(){const text=demoText(state,(state?.presentationTime||state?.serverTime||0)+performance.now()-received);node.hidden=!text;if(node.textContent!==text)node.textContent=text;node.className=state?.demo?'demo':'countdown';}
 setInterval(render,100);
 return {update(s){state=s;received=performance.now();render();}};
}
