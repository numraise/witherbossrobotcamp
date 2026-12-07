// Offline synthesized battle score with bounded voices and a persistent mute control.
export function createBattleAudio(){
 let ctx,master,noiseBuffer,enabled=localStorage.getItem('battle-sound')!=='off',phase='lobby',beat=0,voices=0;
 function tone(freq,end,duration,volume=.1,type='sine',delay=0){
  if(!ctx||ctx.state!=='running'||!enabled||document.hidden||voices>=24)return;
  const at=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();voices++;
  o.type=type;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),at+duration);
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.015);g.gain.exponentialRampToValueAtTime(.0001,at+duration);
  o.connect(g);g.connect(master);o.start(at);o.stop(at+duration+.02);o.onended=()=>{voices--;o.disconnect();g.disconnect();};
 }
 function noise(duration=.15,volume=.1,frequency=1800){
  if(!ctx||ctx.state!=='running'||!enabled||document.hidden||voices>=24)return;
  if(!noiseBuffer){noiseBuffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;}
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),at=ctx.currentTime;source.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.setValueAtTime(frequency,at);filter.frequency.exponentialRampToValueAtTime(100,at+duration);gain.gain.setValueAtTime(volume,at);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);source.connect(filter);filter.connect(gain);gain.connect(master);voices++;source.start();source.stop(at+duration);source.onended=()=>{voices--;source.disconnect();filter.disconnect();gain.disconnect();};
 }
 async function unlock(){if(!enabled)return;try{if(!ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;ctx=new Audio();master=ctx.createGain();master.gain.value=.35;master.connect(ctx.destination);}await ctx.resume();}catch{}}
 const button=document.createElement('button');button.id='battle-sound';button.style.cssText='position:fixed;left:12px;bottom:155px;z-index:99;border:1px solid #ffffff66;border-radius:8px;padding:8px;background:#152339cc;color:white;touch-action:manipulation';
 function label(){button.textContent=enabled?'🔊 เสียง: เปิด':'🔇 เสียง: ปิด';button.setAttribute('aria-pressed',String(enabled));}
 button.onclick=()=>{enabled=!enabled;localStorage.setItem('battle-sound',enabled?'on':'off');if(master)master.gain.value=enabled?.35:0;if(enabled)unlock();label();};label();document.body.append(button);
 addEventListener('pointerdown',unlock);addEventListener('keydown',unlock);document.addEventListener('visibilitychange',()=>{if(master)master.gain.value=document.hidden||!enabled?0:.35;});
 // Original 176 BPM minor-key instrumental: bass, arpeggio, melody and drums.
 const melody=[69,72,76,79,76,72,74,76,67,71,74,77,74,71,72,74,65,69,72,76,72,69,71,72,64,68,71,74,71,68,67,68];
 const roots=[38,38,34,37],hz=midi=>440*2**((midi-69)/12);
 setInterval(()=>{
  if(phase!=='playing'||document.hidden||!enabled||ctx?.state!=='running')return;
  const step=beat%32,root=roots[Math.floor(step/8)],note=hz(melody[step]);
  tone(note,note,.16,.065,'triangle');tone(note*2,note*2,.1,.012,'sine');
  const bass=hz(root);tone(bass,bass,.16,beat%2===0?.14:.07,'triangle');if(beat%8===0){tone(hz(root+24),hz(root+24),.55,.04,'sawtooth');tone(hz(root+31),hz(root+31),.55,.025,'triangle');}
  const arp=hz(root+12+[0,7,12,7][beat%4]);tone(arp,arp,.13,.023,'square');
  if(beat%2===0||beat%8===7)tone(180,30,.22,.32);if(beat%8===0){tone(hz(root+12),hz(root+12),.65,.065,'sawtooth');tone(hz(root+19),hz(root+19),.65,.04,'triangle');noise(.25,.1,4000);}if(beat%16>=14){tone(hz(root+36+(beat%2)*3),hz(root+36+(beat%2)*3),.09,.035,'square');noise(.06,.07,3200);}
  if(beat%4===2){noise(.12,.12,2600);tone(170,80,.1,.06);}
  noise(.035,beat%2?.025:.015,6500);beat++;
 },60000/176/2);

 return {setPhase:p=>{phase=p;},play(kind,model=''){
  if(phase!=='playing')return;
  if(kind==='attack'){noise(model==='enderdragon'?.38:.1,.12,model==='enderdragon'?1200:3500);tone(model==='warden2'?130:420,model==='warden2'?650:65,.28,.13,model==='enderdragon'?'sawtooth':'square');}
  if(kind==='super'){noise(.9,.18,2400);tone(90,650,.6,.12,'sawtooth');tone(650,45,.9,.18,'triangle',.25);tone(150,40,.6,.16,'sine',.5);}
  if(kind==='meteor-charge'){noise(2.7,.12,650);tone(38,155,2.8,.16,'triangle');tone(76,310,2.8,.045,'sawtooth');}if(kind==='charge'){tone(65,330,1.4,.1,'sawtooth');tone(130,660,1.4,.035,'triangle');}
  if(kind==='impact'){noise(.7,.28,1800);tone(180,25,.8,.3);tone(75,28,1.1,.15,'triangle');}
  if(kind==='hurt'){noise(.1,.1,900);tone(200,55,.18,.08,'square');}if(kind==='jump')tone(180,460,.18,.06,'square');if(kind==='guard'){tone(660,990,.25,.06,'triangle');tone(990,660,.3,.04,'sine');}
 }};
}
