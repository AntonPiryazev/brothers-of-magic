import {grading} from './optics.js'
import {stage,duration} from './staging.js?v=11'
import {anchor,rests,snapshot,recover,bossHealth,volley} from './difficulty.js?v=11'
import {dialogue} from './voices.js?v=11'
import {beginEvent,atticStage,prepare,castPower,interact} from './quest.js?v=11'
import {panel} from './hud.js?v=12'
import {trapSound} from './effects.js?v=4'
import {paintScene} from './canvas.js?v=12'
import * as T from './three.js'
import {room,spawn,move,inside,boom,clamp,names,step,targetFor,activate,speed} from './climb.js?v=11'
import {buildManor} from './manor.js?v=12'
const {sin,cos,hypot,PI}=Math,$=s=>document.querySelector(s),V=T.Vector3
const delta=(x,y)=>Math.atan2(sin(y-x),cos(y-x))
// Crossfade two independently looping tracks. Pausing also silences event music.
const tracks=new Map()
function score(index,on,dt){
 for(const [id,m] of tracks){
   if(!on){if(!m.paused)m.pause();continue}
   if(id!==index){
     m.volume=Math.max(0,m.volume-dt*.42)
     if(!m.volume&&!m.paused)m.pause()
   }
 }
 if(!on)return
 if(!tracks.has(index)){
   let audio=new Audio(new URL('./'+index+'.mp3',import.meta.url))
   audio.loop=true;audio.volume=0;tracks.set(index,audio)
 }
 let m=tracks.get(index)
 m.volume=Math.min([.41,.29,.34,.45,.26,.4,.4,.38,.35,.32][index],m.volume+dt*.32)
 if(m.paused&&!m.pending){m.pending=true;m.play().catch(()=>{}).finally(()=>m.pending=false)}
}
export function house(api){
 const {rank,mentor}=api
 let checkpoint,sequence=0,warning=false
 const {cam,rend,hero,boss,canvas,tone,show,finish,spell}=api
 let map,h,view,yaw=0,pitch=.32,manual=0,dist=5.6,smoothY=0,nextYaw=0,clock=0,drag,acc=0,cd=0,shots=[],bossHP=6,enemy=1.6,won=0
 let quality=1,wasFire=false,castQueued=false
 const grade=grading(rend)
 const touch=matchMedia('(pointer:coarse)').matches
 const qualityMenu=$('#quality')
 try{quality=Number(localStorage.getItem('john-detail')??(touch?1:2))}catch{}
 if(![0,1,2].includes(quality))quality=1
 qualityMenu.value=quality
 // Lower the drawing buffer only after sustained pressure. Never change
 // the camera, simulation step, or the user's selected material profile.
 let scale=1,frames=0,elapsed=0
 const pixelRatio=()=>Math.min(devicePixelRatio,[.78,1.08,1.5][quality])*scale
 function adapt(d){
   if(!rend.isWebGLRenderer||d<=0)return
   elapsed+=d
   if(++frames<54)return
   const frame=elapsed/frames,slow=touch?.036:.024,fast=touch?.023:.0176
   const next=frame>slow?Math.max(.7,scale-.1):frame<fast?Math.min(1,scale+.05):scale
   if(Math.abs(next-scale)>.01){
     scale=next
     rend.setPixelRatio(pixelRatio())
   }
   elapsed=frames=0
 }
 function tune(){
   scale=1;frames=elapsed=0
   if(rend.isWebGLRenderer){
     rend.setPixelRatio(pixelRatio())
     rend.shadowMap.enabled=quality>0
   }
   if(quality<2)grade?.release()
   view?.quality(quality)
   hero.actor.detail(quality>1);boss.actor.detail(quality>1)
 }
 qualityMenu.onchange=()=>{
   quality=Number(qualityMenu.value);tune()
   try{localStorage.setItem('john-detail',String(quality))}catch{}
 }
 window.addEventListener('resize',tune)
 const blocks=()=>map.blocks.concat(view.walls)
 let scene=0,nextCrack=0,queue=[],nextStep=0,nextAmbience=0,shake=0,death=0
 const seen=new Set(),voice=dialogue({...api,sound:()=>api.sound()&&!mentor.speaking})
 let cues={},pace=0,stride=0,slip=0,lastAir=0,lastJump=0,lastCall=-5
 const age=key=>clock-(cues[key]??-20)
 const mark=key=>cues[key]=clock
 const ui=panel({testing:api.testing,power,skip,tone,say,resetInput:api.resetInput})
 function sound(dt=0){
   let q=map.quest,n=map.n,index=n
   if(q?.event>=0){
     if(n===0&&q.bridge>=0&&h.time-q.bridge<5)index=4
     if(n===1&&q.dispersion<1)index=9
     if(n===2&&q.done.length<q.tasks.length)index=6
     if(n===3&&!q.aligned)index=7
     if(n===4)index=8
   }
   let on=api.sound()&&!ui.busy()&&!mentor.locked
   score(index,on,typeof dt==='number'?dt:0)
 }
 $('#listen').onclick=()=>{
   if(!scene)return
   api.unlock();scene=duration(map.n);voice.play(map.n,9)
 }
 function power(k){if(!map.roof&&!scene&&!death&&!won&&!ui.busy()&&!mentor.locked)queue.push(k)}
 function skip(){
   if(!scene&&!map.quest?.scene)return
   scene=0;map.quest.scene=0;ui.hide();voice.stop();boss.visible=false;boss.rotation.z=0
   shake=.26;h.buffer=0;castQueued=false
   effect(['break','fly','flask','ray','junk'][map.n])
   if(map.n>0){
     checkpoint.seenFloors=[...seen]
     api.save(checkpoint)
   }
   if(map.n!==2)mentor.eventsAfterScene()
 }
 function effect(trap,at=h){if(api.sound())trapSound(api.audio(),{x:at.x,y:at.y,z:at.z,trap,stage:'strike',hot:true},h)}
 function action(){
   let a=interact(map,h)
   if(!a)return false
   mentor.action(a)
   mark("use");voice.play(a==="scroll"?"found":"solved",3)
   if(a==='scroll'){ui.collect('s');ui.journal(map.n)}
   else if(a==='orbit')ui.puzzle()
   else{
     let k=map.quest.done.length,total=map.quest.tasks.length
     say(a==='book'?(k===total?'Галерея открыта!':'Книги  '+k+' / '+total):(k===total?'Зелье отступает!':'Вентили  '+k+' / '+total),1.8)
     effect(a==='book'?'turn':'metal');tone(430,800+120*k,.25)
   }
   return true
 }
 function say(text,life=3){mentor.note(text,life)}
 function hud(){
   show(h.life,map.roof,bossHP)
   $('#chap').textContent=map.roof?'ГЛАВА 01  ·  КРЫША':'ЭТАЖ  '+(map.n+1)+'  /  5'
   $('#title').textContent=map.roof?'Дрызд':names[map.n]
   $('#goal').textContent=map.roof?'Уклоняйся и бей заклинанием':'Дом Джона: путь на крышу'
   $('#progress').style.setProperty('--climb',h.last*5+'%')
   $('#progress').hidden=map.roof
 }
 function enter(n,saved,arrival=false){
   sequence=0;warning=false
   checkpoint=saved||{floor:anchor(rank,n),stop:0}
   for(const i of checkpoint.seenFloors||[])if(i>0)seen.add(i)
   nextCrack=0
   cues={};pace=stride=slip=lastAir=death=0;mark('enter')
   $('#knocked').hidden=true
   view?.dispose()
   voice.stop();scene=0;ui.hide();queue=[];castQueued=wasFire=false;nextStep=nextAmbience=shake=0
   map=prepare(room(n,rank));map.finale=0;map.stage=stage(map);view=buildManor(map)
   view.live.add(hero,boss);tune();boss.visible=map.roof
   hero.scale.setScalar(.835)
   boss.rotation.z=0;boss.scale.setScalar(1.43);boss.position.set(0,0,-6);boss.rotation.y=PI
   h=spawn(map);ui.bind(map,h);hero.rotation.y=0
   yaw=nextYaw=manual=smoothY=0;pitch=map.roof?.46:.36;dist=6
   cd=0;shots=[];bossHP=bossHealth(rank,0);enemy=1.9*rank.boss.interval;won=0
   if(checkpoint.stop){
     recover(map,h,checkpoint)
     seen.add(n)
     aim();yaw=nextYaw;h.dir=yaw;smoothY=h.y
   }
   mentor.bind(map,h)
   if(n&&!map.roof&&!checkpoint.stop){
     beginEvent(map,h)
     if(!seen.has(n)){map.quest.scene=.0001;event('scene')}
   }
   if(map.roof&&arrival){
     map.finale=1.65;boss.visible=false;api.resetInput();effect('break')
   }
   api.save(checkpoint)
   hud();sound()
   if(n){tone(510,1170,.47);$('#veil').animate([{backgroundColor:'#fff1bcbb'},{backgroundColor:'transparent'}],{duration:540})}
 }
 function aim(){
   if(map.roof)return
   let i=Math.floor(h.last/5)
   nextYaw=-PI*.5*i
   if(h.last%5===0)manual=0
 }
 function damage(fall=false){
   if(death||won||(!fall&&h.immune>0))return
   h.immune=1.6;tone(174,38,.36);h.life=Math.max(0,h.life-(fall?1:rank.damage))
   $('#veil').animate([{boxShadow:'inset 0 0 100px #ff255b'},{boxShadow:'inset 0 0 0 transparent'}],{duration:490})
   mark('hit');voice.play(fall?'land':'hurt',5)
   if(!h.life){
     mentor.fatal()
     $('#knocked img+img').hidden=!map.roof
     $('#knocked').lastChild.textContent=map.roof?'Дрызд одолел Джона · Ещё попытка':'Джон упал · Возвращение к началу этажа'
     death=.66;mark('dead');api.resetInput();hud()
     if(!map.roof)$('#knocked').lastChild.textContent='Возвращение · Этаж '+(checkpoint.floor+1)
     $('#knocked').hidden=false;return
   }
   if(fall)say('Сильный удар при падении',1.25)
   hud()
 }
 function event(e,p){
   if(e==='scene'){
     if(!seen.has(map.n)){
       seen.add(map.n);scene=duration(map.n);ui.show();boss.visible=true;api.resetInput()
       tone(80,370,.53);voice.play(map.n,9)
     }
     return
   }
   if(e==='bonus'){if(p.bonus===1){ui.collect('r');mark('pickup');voice.play('found',3)};return}
   if(e==='collapse'){effect('break');mentor.bridge();return}
   if(e==='flood')return damage()
   if(e==='exit')return enter(map.n+1,null,true)
   if(e==='spill'){mentor.eventsAfterScene();effect('flask');tone(160,84,.58);return}
   if(e==='restored'){tone(490,1210,.62);say('Механизм восстановлен. Звёздный мост открыт!');return}
   if(e==='crumble'){effect('junk');shake=.19;return}
   if(e==='fall'||e==='hit')return damage(e==='fall')
   if(e==='jump'){
     mark('jump')
     if(clock-lastJump>2){voice.play((h.last%2)?'effort':'hop');lastJump=clock}
     return tone(220,560,.18)
   }
   if(e==='potion'){mark('pickup');voice.play('wonder',3);return tone(530,1330,.5)}
   if(e==='land'){
     hud();aim()
     if(rank.id===0&&p.i>checkpoint.stop&&rests[map.n].includes(p.i)){
       checkpoint=snapshot(map,p.i);checkpoint.seenFloors=[...seen];api.save(checkpoint)
       tone(520,1150,.5);say('✦  Контрольная точка  ✦')
     }
     if(p.i===0){manual=0;nextYaw=0}
     tone(124,67,.08)
   }
 }
 function cast(bad=false,angle=0){
   if(bad){
     mark('enemyCast')
     if(clock-lastCall>4){voice.play(bossHP>=5?'laugh':'shoot',2);lastCall=clock}
   }else{mark('cast');cues.style=0}
   let source=bad?boss.position:new V(h.x,h.y,h.z)
   let o=source.clone();o.y+=bad?1.36:1.24
   let goal,target
   if(map.roof){
     goal=bad?new V(h.x,h.y+.82,h.z):boss.position.clone().add(new V(0,1.15,0))
     if(!bad)goal.x=3.65*sin((h.time+Math.min(.9,o.distanceTo(goal)/18))*1.27)
   }else{
     target=targetFor(map,h)
     goal=target?new V(target.x,target.y+.54,target.z):o.clone().add(new V(-sin(h.dir),0,-cos(h.dir)))
   }
   const m=spell(view.live,bad);m.position.copy(o);view.trail(m,bad);cues[bad?"orb":"bolt"]=m
   shots.push({m,bad,target,v:goal.sub(o).normalize().applyAxisAngle(new V(0,1,0),angle).multiplyScalar(bad?5.8*rank.boss.speed:18),ttl:2.4})
   tone(bad?300:740,bad?74:240)
 }
 function combat(dt,fire){
   if(map.roof){
     boss.position.set(3.65*sin(h.time*1.27),.25+.17*sin(h.time*3),-6)
     boss.rotation.y=Math.atan2(boss.position.x-h.x,boss.position.z-h.z)
     enemy-=dt
     if(!warning&&enemy<rank.boss.windup){
       warning=true;tone(240,680,rank.boss.windup)
       mentor.alert('Дрызд готовит удар!')
     }
     if(enemy<0){
       for(const angle of volley(rank,0,sequence++))cast(true,angle)
       warning=false;enemy=1.72*rank.boss.interval
     }
   }
   cd-=dt
   if(castQueued||fire&&(map.roof||!wasFire)){
     if(!action()&&cd<=0){cast();cd=map.roof?.43:.52*rank.cool}
   }
   castQueued=false
   wasFire=fire
   for(let s of [...shots]){
     let p=s.m.position,t=s.target
     if(t)s.v.set(t.x-p.x,t.y+.54-p.y,t.z-p.z).normalize().multiplyScalar(18)
     p.addScaledVector(s.v,dt);s.ttl-=dt
     if(t&&hypot(t.x-p.x,t.z-p.z,t.y+.54-p.y)<.42){
       activate(t,h.time);mentor.action("spell");s.ttl=0;tone(460,920,.22)
       say(t.arcane?'Опора активна 6 секунд':'Ловушка ненадолго заморожена',1.28)
     }else if(s.bad&&hypot(h.x-p.x,h.z-p.z)<.56&&p.y>h.y&&p.y<h.y+1.94){
       s.ttl=0;damage()
     }else if(map.roof&&!s.bad&&hypot(boss.position.x-p.x,boss.position.z-p.z)<.93&&p.y<3.4){
       s.ttl=0;bossHP--;mentor.hit();mark('enemyHit')
       if(!bossHP)voice.play('loss',8)
       else if(bossHP===1)voice.play('panic',5)
       else if(bossHP===3||bossHP===5)voice.play('ouch',4)
       hud();tone(500,950,.16)
       if(!bossHP){won=1.4;say('Дрызд побеждён!');return}
     }
     if(s.ttl<=0||Math.max(Math.abs(p.x),Math.abs(p.z))>map.bound||(!t&&map.blocks.some(b=>b.on&&p.y<b.y&&p.y>b.y-b.h&&inside(b,p.x,p.z)))){
       s.m.removeFromParent();shots=shots.filter(a=>a!==s)
     }
   }
 }
 function tick(dt,input){
   if(ui.busy())return
   if(death){
     clock+=dt;death-=dt
     if(death<=0){enter(checkpoint.floor,checkpoint);say('Возвращение к контрольной точке');voice.play('back',4)}
     return
   }
   if(scene){
     const before=map.quest.scene
     scene-=dt
     map.quest.scene=1-scene/duration(map.n)
     if(map.n&&before<.56&&map.quest.scene>=.56){
       effect(['','fly','flask','ray','junk'][map.n]);tone(850,95,.42)
     }
     if(scene<=0)skip()
     return
   }
   // The first active frame must present the valve lesson before accepting input.
   if(map.n===2&&map.quest.leak===null&&input.flight==null)return
   if(map.finale>0){
     const old=map.finale
     map.finale=Math.max(0,map.finale-dt)
     if(old>.9&&map.finale<=.9)effect('junk')
     if(!map.finale){boss.visible=true;api.resetInput();h.buffer=0;castQueued=false}
     return
   }
   clock+=dt;shake=Math.max(0,shake-dt)
   if(won){
     boss.position.x+=dt*6;boss.position.y+=dt*3;boss.rotation.y+=dt*5
     if((won-=dt)<=0){won=1e6;finish(ui.stats());voice.play('win',9)}
     return
   }
   let {x,z,fire,turn}=input
   if(turn){mentor.action("camera");yaw+=turn*dt*2.15;manual=Infinity}
   manual-=dt

   const r=Math.max(1,hypot(x,z))
   const old=map
   const dx=(x*cos(yaw)+z*sin(yaw))/r,dz=(z*cos(yaw)-x*sin(yaw))/r,q=map.quest
   for(let k of queue){
     const result=castPower(map,h,k,dx,dz)
     if(result&&q.cast!==h.time)say(result,1.3)
     if(q.cast===h.time&&q.fx===k){
       mentor.success(k)
       cues.bolt=null;mark('cast');cues.style=k+1
       voice.play(['lift','ice','dash','shield'][k],3)
       tone([338,1380,560,245][k],[1190,620,66,890][k],[.52,.36,.19,.61][k])
       if(k===2)effect('dash')
     }
   }
   queue.length=0
   move(map,h,dx,dz,dt,event,input.flight)
   if(old!==map||scene||death)return
   mentor.step(input.flight!=null)
   if(h.ground&&lastAir<0){mark('land');cues.hard=lastAir < -12.7}
   lastAir=h.vy
   if(map.n===4&&h.time>=nextCrack){
     let phase=atticStage(q)
     effect(phase<2?'crackle':phase<4?'break':'junk')
     nextCrack=h.time+(5.2-phase*.91)/rank.event
   }
   if(q&&q.absorb>h.time-dt*1.1)tone(972,190,.32)
   if(q?.bridge>=0&&(h.time-q.bridge)*rank.event>=1.8&&!q.crash){q.crash=true;effect('break');shake=.38}
   if(h.ground&&(x||z)&&h.time>nextStep){
     nextStep=h.time+.32
     effect(['planet','gear','pipe','orbit','duct','pot'].includes(h.ground.kind)?'metal':'step')
   }
   if(q&&h.time>nextAmbience){
     nextAmbience=h.time+1.55
     effect(['crackle','turn','steam','metal','wind'][map.n],map.n===0?map.route[8]:{x:0,y:3,z:-2})
     if(map.n===1&&q.dispersion<1)effect('turn')
     if(map.n===4&&atticStage(q)>=3)effect('break')
   }
   if(manual<=0&&!map.roof)yaw+=delta(yaw,nextYaw)*(1-Math.exp(-dt*5.7))
   for(let p of map.route){
     if(p.frozen>h.time&&p.frozen-h.time<.95&&p.alerted!==p.frozen){p.alerted=p.frozen;tone(1050,390,.26)}
     if(!p.trap)continue
     if(p.stage!==p.sounded&&p.stage!=='idle'&&api.sound())trapSound(api.audio(),p,h)
     p.sounded=p.stage
   }
   combat(dt,fire)
   const speedNow=movementRatio(h)
   pace+=(speedNow-pace)*(1-Math.exp(-dt*13))
   stride+=dt*(5+pace*9)
   let offBalance=h.ground?.slick&&h.vx*dx+h.vz*dz<.2&&speedNow>.3||h.ground?.trap==='break'&&h.ground.warning
   slip+=((offBalance?1:0)-slip)*(1-Math.exp(-dt*12))
   hero.rotation.y+=delta(hero.rotation.y,h.dir)*(1-Math.exp(-dt*19))
 }
 function movementRatio(h){return Math.min(1,hypot(h.vx,h.vz)/speed)}
 function act(){
   let a=scene?map.quest.scene||.001:0,t=scene?duration(map.n)-scene:clock
   $('#listen').hidden=!scene||voice.available
   const win=won>0&&won<2?1.4-won:0
   if(hero.visible)hero.actor.pose({t,run:pace,phase:stride,air:!h.ground,vy:h.vy,jump:age('jump'),land:age('land'),hard:cues.hard,
     hit:age('hit'),cast:age('cast'),style:cues.style,enter:age('enter'),dead:age('dead'),pickup:age('pickup'),use:age('use'),win,slip,speech:voice.mouth(0)})
   hero.actor.link(age('cast'),cues.bolt,t)
   if(boss.visible){
     boss.actor.detail(scene?quality>0:quality>1)
     boss.actor.pose({t,scene:a,run:scene||won?0:Math.abs(cos(h.time*1.27)),hit:age('enemyHit'),cast:age('enemyCast'),
       hp:bossHP,win,dodge:scene?0:sin(h.time*1.27),speech:voice.mouth(1)})
     boss.actor.link(age('enemyCast'),cues.orb,t)
   }
 }
 function camera(d){
   if(map.finale>0){
     const k=1-map.finale/1.65
     hero.visible=true
     cam.position.set(5.1-1.4*k,2.65+.35*k,3.5)
     cam.lookAt(0,1.24,8.35);cam.fov=cam.aspect<1?79:59;cam.updateProjectionMatrix()
     return
   }
   if(scene&&map.n>0){
     const a=map.quest.scene,{actor,aim,eye,wide}=map.stage
     const move=map.n===3?clamp((a-.13)/.3,0,1):clamp((a-.29)/.42,0,1),blend=move*move*(3-2*move)
     const k=clamp(Math.min(a*10,(.84-a)*9),.001,1)
     hero.visible=false
     boss.scale.setScalar(1.43*k);boss.position.set(...actor)
     boss.position.y+=.13*Math.abs(sin(19*a))+.9*(1-k)
     boss.rotation.set(0,Math.atan2(actor[0]-eye[0],actor[2]-eye[2])+sin(8*a)*.22+(1-k)*4,.07*sin(22*a))
     cam.position.set(...eye).lerp(new V(...wide),blend)
     const goal=new V(...aim)
     if(map.n===3)goal.lerp(new V(12,14,4.6),.54)
     cam.lookAt(new V(...actor).add(new V(0,1.78,0)).lerp(goal,.8*blend))
     cam.fov=(cam.aspect<1?79:54)+blend*12
     cam.updateProjectionMatrix()
     return
   }
   if(scene){
     let a=map.quest.scene,k=Math.max(.001,Math.min(1,a*8,(.77-a)*10)),base=map.y*.56
     boss.scale.setScalar(1.47*k)
     boss.position.set(0,base+1.86*(1-k)+.14*Math.abs(sin(19*a)),-5)
     boss.rotation.y=PI+.29*sin(a*7)+(1-k)*4;boss.rotation.z=.09*sin(a*23)

     hero.visible=false
     cam.position.set(1.7-3*a,base+1.8,cam.aspect<1?1.12:-.17-a*.37)
     cam.lookAt(0,base+2.09,-5);cam.fov=56
     if(a>.74){
       const n=map.n,top=[2.5,8,2,6,map.y-2][n]
       cam.position.set(n===4?4:5,top+3,n===4?-1:7)
       cam.lookAt(0,top,n===4?8:-1.6);cam.fov=62
     }
     cam.updateProjectionMatrix();return
   }
   smoothY+=(h.y-smoothY)*(1-Math.exp(-d*12))
   smoothY=clamp(smoothY,h.y-.52,h.y+.45)
   let o=new V(h.x,smoothY+1.63,h.z),v=new V(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
   let side=new V(cos(yaw),0,-sin(yaw))
   let solids=blocks()
   o.addScaledVector(side,boom(solids,o,side,map.roof?0:Math.min(.7,cam.aspect*.58)))
   let len=boom(solids,o,v,map.roof?7.4:5.25)
   dist=Math.min(len,dist+(len-dist)*(1-Math.exp(-d*8)))
   cam.position.copy(o).addScaledVector(v,Math.max(.001,dist))
   cam.position.y+=shake*.12*sin(clock*81)
   cam.rotation.set(-pitch,yaw,0,'YXZ')
   cam.fov=(cam.aspect<1?80:65)+Math.max(0,3.8-dist)*5
   cam.updateProjectionMatrix()
   hero.visible=dist>1.46
 }
 function down(e){if(scene||drag||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}
 function pan(e){
   if(!drag||drag.id!==e.pointerId)return
   if(e.clientX!==drag.x||e.clientY!==drag.y)mentor.action("camera")
   yaw-=(e.clientX-drag.x)*.006
   pitch=clamp(pitch+(e.clientY-drag.y)*.005,-.7,1.22);manual=Infinity
   drag.x=e.clientX;drag.y=e.clientY
 }
 canvas.onpointerdown=down;canvas.onpointermove=pan;canvas.onlostpointercapture=()=>drag=null
 document.addEventListener('visibilitychange',sound)
 enter(api.start??0,api.saved)
 return {
   busy:()=>ui.busy()||mentor.locked,get floor(){return map.n},get won(){return won>0},
   key(e){
     if(scene&&['Enter','Space'].includes(e.code)){if(!e.repeat)skip();return true}
     if(e.code==='KeyJ'){if(!e.repeat)ui.journal();return true}
     if(/^Digit[1-4]$/.test(e.code)){if(!e.repeat)power(+e.code.slice(-1)-1);return true}
   },
   frame(d,input,paused){
     const blocked=paused||ui.busy()||document.hidden
     paused=blocked||mentor.locked
     sound(d)
     if(!paused){
       adapt(d)
       if(input.jump&&!scene&&!map.finale)h.buffer=.18
       if(input.tap&&!scene&&!map.finale)castQueued=true
       acc+=d
       while(acc>=step){tick(step,input);acc-=step}
     }
     hero.position.set(h.x,h.y,h.z)
     let under=map.blocks.filter(p=>p.on&&p.y<h.y+.025&&inside(p,h.x,h.z)).sort((a,b)=>b.y-a.y)[0]
     let meter=$('#stride')
     meter.hidden=map.roof
     let run=movementRatio(h)
     meter.style.setProperty('--run',run*100+'%')
     meter.classList.toggle('ready',run>.92)
     view.shadow.visible=!!under
     if(under)view.shadow.position.set(h.x,under.y+.05,h.z)
     voice.update(d,paused,won>2);ui.update();camera(paused?0:d)
     mentor.guide(cam,blocked||!!scene||!!map.finale||!!won||!!death||(!map.n&&map.quest.event<0),input.flight!=null)
     if(mentor.locked){h.buffer=0;castQueued=false;queue.length=0}
     act();view.render(h.time,h,cam)
     if(!rend.isWebGLRenderer)paintScene(canvas,view.scene,cam)
     else if(quality===2&&grade)grade.draw(view.scene,cam,map.n)
     else rend.render(view.scene,cam)
   },
   dispose(){grade?.dispose();ui.dispose();voice.stop();hero.actor.dispose();boss.actor.dispose();window.removeEventListener('resize',tune);$('#stride').hidden=true
     qualityMenu.onchange=null;document.removeEventListener('visibilitychange',sound);score(-1,false);view.dispose();canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=null;$('#progress').hidden=true}
 }
}
