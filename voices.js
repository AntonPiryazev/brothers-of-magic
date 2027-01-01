import {subtitles} from './quest.js?v=11'
// Shared recordings, scheduled in AudioContext time. Offsets exclude the next take.
const cues={
 hop:[0,.32,1.08,'Хоп!'],effort:[0,1.84,2.52,'Ха!'],hurt:[0,3.26,4.04,'Ай!'],land:[0,4.88,5.68,'Ух!'],
 lift:[0,6.45,7.44,'Вверх!'],ice:[0,8.25,9.34,'Замри!'],dash:[0,9.95,10.94,'Вжух!'],shield:[0,11.67,12.58,'Щит!'],
 found:[0,13.23,14.26,'Ага!'],solved:[0,15.08,16.3,'Получилось!'],win:[0,17,19.5,'Есть! Фред, теперь ты!'],
 back:[0,20.27,21.7,'Ещё раз!'],wonder:[0,22.17,24.4,'Вот это да!'],
 laugh:[1,25,27.14,'Ха-ха-ха!'],ouch:[1,27.87,28.83,'Ах!'],shoot:[1,29.4,30.47,'Лови!'],
 panic:[1,31.08,32.65,'Ой-ой-ой!'],loss:[1,33.42,36.1,'Ты мне за это ответишь!']
}
;[[.12,3.94],[0,5.36],[5.4,10.76],[10.8,16.26],[16.3,21.76]].forEach(([a,b],i)=>cues[i]=[1,a,b,subtitles[i]])
const bytes=['john','dryzd','taunts'].map(key=>fetch(new URL('./'+key+'.mp3',import.meta.url)).then(r=>r.arrayBuffer()).catch(()=>null))
const buffers=[]
export function dialogue(api){
 let active,ctx,source,started,available=false
 const caption=document.querySelector('#caption')
 function stop(){
   if(source){source.stop();source.disconnect();source=null}
   active=null;caption.hidden=true
 }
 function play(key,priority=1){
   if(active?.key==='loss'&&key==='win'){active.follow=true;return}
   if(active&&priority<active.priority)return
   stop()
   let [actor,a,b,text]=cues[key]
   const scene=typeof key==='number',rate=scene?(key===0?1.09:Math.max(1,(b-a)/5.5)):1
   active={key,actor,bank:scene&&key>0?2:actor,a,b,rate,scene,priority,duration:(b-a)/rate,age:0}
   if(!scene){
     caption.textContent=text;caption.classList.toggle('villain',!!actor);caption.hidden=false
   }
 }
 function update(dt,paused,finished){
   let on=finished?api.audible():api.sound()
   if(finished)paused=document.hidden
   if(!ctx&&api.audio()){
     ctx=api.audio()
     bytes.forEach(async(p,i)=>{
       if(buffers[i])return
       let file=await p
       if(file)try{buffers[i]=await ctx.decodeAudioData(file.slice(0))}catch{}
     })
   }
   available=!!(ctx?.state==='running'&&on)
   if(!active)return
   if((!available||paused)&&source){source.stop();source.disconnect();source=null}
   if(paused)return
   const c=active
   if(available&&!source&&buffers[c.bank]&&c.age<c.duration-.04){
     source=ctx.createBufferSource();source.buffer=buffers[c.bank]
     source.playbackRate.value=c.rate
     const g=ctx.createGain();g.gain.value=c.scene?.94:.72
     source.connect(g).connect(ctx.destination)
     started=ctx.currentTime-c.age
     source.start(0,c.a+c.age*c.rate,c.b-c.a-c.age*c.rate)
   }
   c.age+=dt
   if(c.age>Math.max(c.duration,.78)){stop();if(c.follow)play('win',9)}
 }
 function mouth(n){
   if(!active||active.actor!==n)return 0
   if(!source)return .48+.38*Math.sin(active.age*28)
   const b=source.buffer,a=b.getChannelData(0),j=Math.floor((active.a+(ctx.currentTime-started)*active.rate)*b.sampleRate)
   let weight=0
   for(let k=j;k<j+512;k+=4)weight+=Math.abs(a[k]||0)
   return Math.min(1,weight*.1)
 }
 return {play,update,mouth,stop,get available(){return available}}
}
