// Short, spatial effects follow simulation transitions. Reuse the game's
// AudioContext, and one unpitched noise buffer, even for overlapping jets.
let noise
export function trapSound(ctx,p,h){
 if(!ctx||ctx.state!=='running')return
 const distance=Math.hypot(p.x-h.x,p.y-h.y,p.z-h.z)
 if(distance>8.5)return
 const volume=.24/(1+distance*.34),start=ctx.currentTime
 const out=ctx.createStereoPanner()
 out.pan.value=Math.max(-.8,Math.min(.8,(p.x-h.x)/8))
 out.connect(ctx.destination)
 if(!noise){
   noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
   let a=noise.getChannelData(0)
   for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1
 }
 function voice(at,d,f,to,g,type='bandpass'){
   let src,tail,freq,t=start+at
   if(type==='sine'||type==='triangle'){
     src=tail=ctx.createOscillator();src.type=type;freq=src.frequency
   }else{
     src=ctx.createBufferSource();src.buffer=noise
     tail=ctx.createBiquadFilter();tail.type=type;freq=tail.frequency
     src.connect(tail)
   }
   freq.setValueAtTime(f,t);freq.exponentialRampToValueAtTime(to,t+d)
   let amp=ctx.createGain(),v=amp.gain
   v.setValueAtTime(.0001,t);v.linearRampToValueAtTime(g*volume,t+Math.min(.035,d*.12))
   v.exponentialRampToValueAtTime(.0001,t+d)
   tail.connect(amp).connect(out);src.start(t);src.stop(t+d+.01)
 }
 const k=p.trap
 if(k==='step'){voice(0,.12,340,65,.4,'lowpass');return}
 if(k==='metal'){voice(0,.12,650,126,.23);voice(0,.27,970,874,.065,'sine');return}
 if(k==='crackle'||k==='turn'){
   for(let j=0;j<7;j++)voice(j*.081,k==='turn'?.18:.047,2150+j*300,500,.17)
   return
 }
 if(k==='dash'){voice(0,.33,2600,100,.87);return}
 if(p.stage==='recover'){voice(0,.35,720,130,.34);return}
 if(p.stage==='prepare'){
   if(k==='break'||k==='bite'||k==='door'){
     for(let i=0;i<5;i++)voice(i*(k==='break'?.29:.14),.17,1420-i*110,96,.86)
   }else if(k==='steam'||k==='fire'||k==='flask'){
     for(let j=0;j<4;j++)voice(j*.19,.28,450,2950,.48+j*.22)
   }else{
     voice(0,.43,250,560,.46,'triangle');voice(.42,.46,390,880,.53,'triangle')
   }
 }else if(p.hot){
   if(k==='broom'||k==='fly'||k==='wind'){
     voice(0,1.27,230,2100,1.25);voice(.42,.85,2100,190,1.56)
     if(k==='fly')for(let i=0;i<7;i++)voice(i*.09,.11,4800,790,.54)
   }else if(['steam','acid','fire','flask'].includes(k)){
     voice(0,1.37,4600,550,1.72,'lowpass');voice(.24,1.17,3150,1200,1.33)
     if(k==='flask')for(let j=0;j<5;j++)voice(j*.053,.43,2400+j*300,750,.38,'sine')
   }else if(['ray','blink','wall','magic'].includes(k)){
     voice(0,1.06,1330,115,.55,'triangle');voice(.24,.84,210,740,.54,'sine')
   }else{
     let at=k==='junk'||k==='fall'?.68:k==='bite'?.39:0
     voice(at,.5,935,64,1.7,'lowpass');voice(at,.42,143,42,.95,'triangle')
     if(k==='break')for(let i=0;i<7;i++)voice(i*.08,.16,2800,160,.8)
   }
 }
}
