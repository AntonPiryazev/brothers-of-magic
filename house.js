import {trapSound} from './effects.js'
import {paintScene} from './canvas.js?v=2'
import * as T from './three.js'
import {room,spawn,move,inside,boom,clamp,names,step,targetFor,activate,speed} from './climb.js?v=3'
import {buildManor} from './manor.js?v=3'
const {sin,cos,hypot,PI}=Math,$=s=>document.querySelector(s),V=T.Vector3
const delta=(x,y)=>Math.atan2(sin(y-x),cos(y-x))
const music=new Audio()
music.loop=true
let track=-1
function score(index,on){
 if(index!==track){
   track=index
   music.pause()
   if(index>=0){music.src=new URL('./'+index+'.mp3',import.meta.url);music.volume=[.41,.29,.34,.45,.26][index]}
 }
 if(!on)music.pause()
 else if(music.paused)music.play().catch(()=>{})
}
export function house(api){
 const {cam,rend,hero,boss,canvas,tone,show,finish,spell}=api
 let map,h,view,yaw=0,pitch=.32,manual=0,dist=5.6,smoothY=0,nextYaw=0,clock=0,expire=0,drag,acc=0,walk=0,cd=0,shots=[],bossHP=6,enemy=1.6,won=0
 let lesson='',lastSound=false,quality=1,wasFire=false,castQueued=false
 const touch=matchMedia('(pointer:coarse)').matches
 const qualityMenu=$('#quality')
 try{quality=Number(localStorage.getItem('john-detail')??(touch?1:2))}catch{}
 if(![0,1,2].includes(quality))quality=1
 qualityMenu.value=quality
 function tune(){
   if(rend.isWebGLRenderer){
     rend.setPixelRatio(Math.min(devicePixelRatio,[.78,1.1,1.6][quality]))
     rend.shadowMap.enabled=quality>0
   }
   view?.quality(quality)
 }
 qualityMenu.onchange=()=>{
   quality=Number(qualityMenu.value);tune()
   try{localStorage.setItem('john-detail',String(quality))}catch{}
 }
 window.addEventListener('resize',tune)
 const blocks=()=>map.blocks.concat(view.walls)
 const sound=()=>{let on=api.sound();if(on!==lastSound){lastSound=on;score(Math.min(4,map.n),on)}}
 function say(text,life=3){$('#toast').textContent=text;expire=clock+life}
 function hud(){
   show(h.life,map.roof,bossHP)
   $('#chap').textContent=map.roof?'ГЛАВА 01  ·  КРЫША':'ЭТАЖ  '+(map.n+1)+'  /  5'
   $('#title').textContent=map.roof?'Дрызд':names[map.n]
   $('#goal').textContent=map.roof?'Уклоняйся и бей заклинанием':'Дом Джона: путь на крышу'
   $('#progress').style.setProperty('--climb',h.last*5+'%')
   $('#progress').hidden=map.roof
 }
 function enter(n){
   view?.dispose()
   map=room(n);view=buildManor(map);tune()
   view.live.add(hero,boss);boss.visible=map.roof
   hero.scale.setScalar(.85);hero.traverse(o=>{if(o.isMesh)o.castShadow=true})
   boss.scale.setScalar(1.43);boss.position.set(0,0,-6);boss.rotation.y=PI
   h=spawn(map);hero.rotation.y=0
   yaw=nextYaw=manual=smoothY=0;pitch=map.roof?.46:.36;dist=6
   cd=0;shots=[];bossHP=6;enemy=1.9;won=0;lesson=''
   hud();lastSound=api.sound();score(Math.min(n,4),lastSound)
   say(['Дрызд разрушил лестницу! Разбегись и прыгни на кресло.','Следи за полками. Они мигают перед исчезновением.','Найди зелёное зелье на трубах.','Рассчитай прыжок с вращающегося кольца.','Берегись сундуков и треснувших досок!','Дрызд  ·  Помощник Пожирателя'][n],4.6)
   if(n){tone(510,1170,.47);$('#veil').animate([{backgroundColor:'#fff1bcbb'},{backgroundColor:'transparent'}],{duration:540})}
 }
 function aim(){
   if(map.roof)return
   let i=Math.floor(h.last/5)
   nextYaw=-PI*.5*i
   if(h.last%5===0)manual=0
 }
 function damage(fall=false){
   if(won||(!fall&&h.immune>0))return
   h.immune=1.6;tone(174,38,.36);h.life--
   $('#veil').animate([{boxShadow:'inset 0 0 100px #ff255b'},{boxShadow:'inset 0 0 0 transparent'}],{duration:490})
   if(!h.life){enter(map.n);say('Возвращение к началу этажа');return}
   if(fall)say('Сильный удар при падении',1.25)
   hud()
 }
 function event(e,p){
   if(e==='exit')return enter(map.n+1)
   if(e==='fall'||e==='hit')return damage(e==='fall')
   if(e==='jump')return tone(220,560,.18)
   if(e==='potion')return tone(530,1330,.5)
   if(e==='land'){
     hud();aim()
     if(p.i===0){manual=0;nextYaw=0;say('Вернись к началу у первой опоры.');return}
     if(map.route[p.i+1]?.arcane)say((touch?'Коснись ✦':'Нажми F')+' — активируй опору с голубыми рунами.',4)
     if(p.slick)say('Скользко! Тормози встречным движением.',2.1)
     if(p.trap==='break')say('Доски трещат! Прыгай!',1.28)
     if(!map.n){
       if(p.i===1)say('Разбегись до голубой полоски и прыгай у края.',3.1)
       if(p.i===2)say((touch?'Кнопка ✦':'Нажми F')+' временно обезвредит ближайшую ловушку.',4)
       if(p.i===5)say(touch?'Поверни камеру пальцем.':'Поверни камеру мышью с зажатой кнопкой.')
     }
     if(map.n===2&&p.i===10)say('Высота взята! Прыжок снова обычный.',1.8)
     if(p.i===16&&!p.slick&&p.trap!=='break')say(map.n===4?'Выберись через чердачное окно.':'За балками — проход в потолке.')
     tone(124,67,.08)
   }
 }
 function cast(bad=false){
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
   const m=spell(view.live,bad);m.position.copy(o);view.trail(m,bad)
   shots.push({m,bad,target,v:goal.sub(o).normalize().multiplyScalar(bad?5.8:18),ttl:2.4})
   tone(bad?300:740,bad?74:240)
 }
 function combat(dt,fire){
   if(map.roof){
     boss.position.set(3.65*sin(h.time*1.27),.25+.17*sin(h.time*3),-6)
     boss.rotation.y=Math.atan2(boss.position.x-h.x,boss.position.z-h.z)
     if((enemy-=dt)<0){cast(true);enemy=1.72}
   }
   if((cd-=dt)<=0&&(castQueued||fire&&(map.roof||!wasFire))){cast();cd=map.roof?.43:.52}
   castQueued=false
   wasFire=fire
   for(let s of [...shots]){
     let p=s.m.position,t=s.target
     if(t)s.v.set(t.x-p.x,t.y+.54-p.y,t.z-p.z).normalize().multiplyScalar(18)
     p.addScaledVector(s.v,dt);s.ttl-=dt
     if(t&&hypot(t.x-p.x,t.z-p.z,t.y+.54-p.y)<.42){
       activate(t,h.time);s.ttl=0;tone(460,920,.22)
       say(t.arcane?'Опора активна 6 секунд':'Ловушка ненадолго заморожена',1.28)
     }else if(s.bad&&hypot(h.x-p.x,h.z-p.z)<.56&&p.y>h.y&&p.y<h.y+1.94){
       s.ttl=0;damage()
     }else if(map.roof&&!s.bad&&hypot(boss.position.x-p.x,boss.position.z-p.z)<.93&&p.y<3.4){
       s.ttl=0;bossHP--;hud();tone(500,950,.16)
       if(!bossHP){won=1.4;say('Дрызд побеждён!');return}
     }
     if(s.ttl<=0||Math.max(Math.abs(p.x),Math.abs(p.z))>map.bound||(!t&&map.blocks.some(b=>b.on&&p.y<b.y&&p.y>b.y-b.h&&inside(b,p.x,p.z)))){
       s.m.removeFromParent();shots=shots.filter(a=>a!==s)
     }
   }
 }
 function tick(dt,input){
   clock+=dt
   if(won){
     boss.position.x+=dt*6;boss.position.y+=dt*3;boss.rotation.y+=dt*5
     if((won-=dt)<=0){won=1e6;finish()}
     return
   }
   if(clock>expire)$('#toast').textContent=''
   let {x,z,fire,turn}=input
   if(turn){yaw+=turn*dt*2.15;manual=Infinity}
   manual-=dt

   const r=Math.max(1,hypot(x,z))
   const old=map
   move(map,h,(x*cos(yaw)+z*sin(yaw))/r,(z*cos(yaw)-x*sin(yaw))/r,dt,event)
   if(old!==map)return
   if(manual<=0&&!map.roof)yaw+=delta(yaw,nextYaw)*(1-Math.exp(-dt*5.7))
   for(let p of map.route){
     if(p.arcane&&p.until>h.time&&p.until-h.time<1.3&&p.alerted!==p.until&&hypot(h.x-p.x,h.z-p.z,h.y-p.y)<6){
       p.alerted=p.until;tone(880,290,.39)
     }
     if(!p.trap)continue
     if(p.stage!==p.sounded&&p.stage!=='idle'&&api.sound())trapSound(api.audio(),p,h)
     p.sounded=p.stage
   }
   combat(dt,fire)
   if(h.boost>0&&lesson!==Math.ceil(h.boost)){
     lesson=Math.ceil(h.boost);say('Зелье прыгучести  ·  '+lesson+' с',1)
   }
   walk+=dt*13
   hero.rotation.y+=delta(hero.rotation.y,h.dir)*(1-Math.exp(-dt*19))
   hero.children[0].rotation.x=!h.ground ? .64:(x||z)?sin(walk)*.71:0
   hero.children[1].rotation.x=-hero.children[0].rotation.x
 }
 function camera(d){
   smoothY+=(h.y-smoothY)*(1-Math.exp(-d*12))
   smoothY=clamp(smoothY,h.y-.52,h.y+.45)
   let o=new V(h.x,smoothY+1.63,h.z),v=new V(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
   let side=new V(cos(yaw),0,-sin(yaw))
   let solids=blocks()
   o.addScaledVector(side,boom(solids,o,side,map.roof?0:Math.min(.7,cam.aspect*.58)))
   let len=boom(solids,o,v,map.roof?7.4:5.25)
   dist=Math.min(len,dist+(len-dist)*(1-Math.exp(-d*8)))
   cam.position.copy(o).addScaledVector(v,Math.max(.001,dist))
   cam.rotation.set(-pitch,yaw,0,'YXZ')
   cam.fov=(cam.aspect<1?80:65)+Math.max(0,3.8-dist)*5
   cam.updateProjectionMatrix()
   hero.visible=dist>1.46&&(h.immune<0||sin(clock*26)>-.4)
 }
 function down(e){if(drag||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}
 function pan(e){
   if(!drag||drag.id!==e.pointerId)return
   yaw-=(e.clientX-drag.x)*.006
   pitch=clamp(pitch+(e.clientY-drag.y)*.005,-.7,1.22);manual=Infinity
   drag.x=e.clientX;drag.y=e.clientY
 }
 canvas.onpointerdown=down;canvas.onpointermove=pan;canvas.onlostpointercapture=()=>drag=null
 document.addEventListener('visibilitychange',sound)
 enter(0)
 return {
   frame(d,input,paused){
     sound()
     if(!paused){
       if(input.jump)h.buffer=.18
       if(input.tap)castQueued=true
       acc+=d
       while(acc>=step){tick(step,input);acc-=step}
     }
     hero.position.set(h.x,h.y,h.z)
     let under=map.blocks.filter(p=>p.on&&p.y<h.y+.025&&inside(p,h.x,h.z)).sort((a,b)=>b.y-a.y)[0]
     let meter=$('#stride')
     meter.hidden=map.roof
     let run=Math.min(1,hypot(h.vx,h.vz)/speed)
     meter.style.setProperty('--run',run*100+'%')
     meter.classList.toggle('ready',run>.92)
     view.shadow.visible=!!under
     if(under)view.shadow.position.set(h.x,under.y+.05,h.z)
     camera(d);view.render(h.time,h);if(rend.isWebGLRenderer)rend.render(view.scene,cam);else paintScene(canvas,view.scene,cam)
   },
   dispose(){window.removeEventListener('resize',tune);$('#stride').hidden=true
     qualityMenu.onchange=null;document.removeEventListener('visibilitychange',sound);score(-1,false);view.dispose();canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=null;$('#progress').hidden=true}
 }
}
