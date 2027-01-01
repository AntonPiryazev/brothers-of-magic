import {player} from './players.js?v=12'
import {flatActor} from './canvas.js?v=12'
import {modes,bossHealth,fredStep,volley} from './difficulty.js?v=11'
import {journey,save} from './journey.js?v=11'
let rank=modes[1],sequence=0,warning=false
let bossSpell=-10,bossHit=-10
import {companion} from './spark.js?v=12'
import {house} from './house.js?v=12'
import {developer} from './developer.js?v=11'
let john,castTap=false
import * as T from './three.js'
const $=s=>document.querySelector(s),canvas=$('canvas'),rend=(canvas.getContext('webgl2',{antialias:true})||canvas.getContext('webgl',{antialias:true}))?new T.WebGLRenderer({canvas,antialias:true}):software(),scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.05,110),PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,V=T.Vector3
function resize(){cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?72:54;cam.updateProjectionMatrix();rend.setPixelRatio(Math.min(devicePixelRatio,1.6));rend.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
function texture(fn,w=256,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const glow=texture(c=>{let g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'white');g.addColorStop(.25,'#ffffff66');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,256,256)})
scene.background=texture((c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);['#221657','#7153bc','#ff9eae','#6645aa','#382670'].forEach((a,i)=>g.addColorStop([0,.21,.38,.55,1][i],a));c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<850;i++){c.fillStyle='#fffb';c.fillRect(Math.random()*w,Math.random()*h*.36,2,2)}c.drawImage(glow.image,1260,-100,720,640);c.fillStyle='#fff3c3';c.beginPath();c.arc(1620,220,66,0,7);c.fill()},2048,1200)
scene.fog=new T.FogExp2(0x9861c9,.032)
scene.add(new T.HemisphereLight(0xffeeff,0xd398ff,1.65))
let sun=new T.DirectionalLight(0xffdea6,2);sun.position.set(6,10,-4);scene.add(sun)
let rim=new T.DirectionalLight(0x8dbaff,1);rim.position.set(-5,5,4);scene.add(rim)
let world,build,hero,boss,portal,shadow,platforms,traps,shots,flakes,level,time,life,mode,ground,last,cp,vy,grace,buffer,imm,cool,enemyHP,delay,expire,walk,escape
let keys={},joy=[0,0],casting=false,enabled=true,ctx
const gold=0xffaf39,light=0xffe399,cyan=0x65ffff,dark=0x281e48,stone=0x635487,red=0xff3262
function add(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
const group=(p,...a)=>add(p,new T.Group(),...a),mats={},geos={}
function mesh(p,k,make,col,x,y,z,a,b,d,lit=false){let id=col+'-'+lit;let mat=mats[id]??=lit?new T.MeshBasicMaterial({color:col}):new T.MeshStandardMaterial({color:col,flatShading:true});let m=add(p,new T.Mesh(geos[k]??=make(),mat),x,y,z);m.scale.set(a,b,d);return m}
const box=(p,c,x,y,z,w,h,d,l)=>mesh(p,'b',()=>new T.BoxGeometry(),c,x,y,z,w,h,d,l),
cone=(p,c,x,y,z,r,h,t=1,n=12,l)=>mesh(p,'c'+t+'_'+n,()=>new T.CylinderGeometry(t,1,1,n),c,x,y,z,r,h,r,l),
gem=(p,c,x,y,z,r,l=true)=>mesh(p,'g',()=>new T.OctahedronGeometry(),c,x,y,z,r,r*1.65,r,l),
ring=(p,c,x,y,z,r,w=.035)=>{let m=mesh(p,'r'+w,()=>new T.TorusGeometry(1,w,6,40),c,x,y,z,r,r,r,true);m.rotation.x=PI/2;return m}
function aura(p,c,x,y,z,r){let s=add(p,new T.Sprite(mats['a'+c]??=new T.SpriteMaterial({map:glow,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false})),x,y,z);s.scale.setScalar(r);return s}
function batch(){let map={};build.updateMatrixWorld();build.traverse(m=>{if(m.isMesh)(map[m.geometry.id+'-'+m.material.id]??=[]).push(m)});for(let a of Object.values(map)){let m=new T.InstancedMesh(a[0].geometry,a[0].material,a.length);a.forEach((v,i)=>m.setMatrixAt(i,v.matrixWorld));world.add(m)}build.traverse(m=>{if(m.isSprite)add(world,m.clone(),...m.getWorldPosition(new V()).toArray()).scale.copy(m.scale)});world.remove(build)}
function wizard(bad=false){
let p=group(world),c=bad?0x801342:level?0x098976:0x264ad2,trim=bad?red:gold
for(let s of [-1,1]){let leg=group(p,s*.16,.42,0);box(leg,0x38213c,0,-.21,-.05,.23,.36,.33);cone(leg,trim,0,-.13,0,.131,.06);cone(p,c,s*.36,.82,0,.15,.46,.74).rotation.z=s*.28}
cone(p,c,0,.65,0,.47,.86,.54);cone(p,trim,0,.27,0,.47,.07,.95);cone(p,0x562136,0,.77,0,.355,.11,.95)
cone(p,0x161330,0,1.26,0,.34,.52,.9)
for(let s of [-1,1])gem(p,bad?red:light,s*.12,1.26,-.32,.052)
cone(p,bad?0x22132c:0xff6321,0,1.05,0,.415,.19,.95)
box(p,bad?0x170e28:0xff7627,-.19,.84,.39,.2,.62,.07).rotation.z=-.42
cone(p,c,0,1.52,0,.71,.12,.89,16);cone(p,trim,0,1.475,0,.712,.032,1,16)
cone(p,c,0,1.85,0,.47,.63,.36);cone(p,trim,0,1.68,0,.437,.13,.86)
cone(p,c,.11,2.24,0,.185,.39,0).rotation.z=-.75
gem(p,light,0,1.9,.305,.08)
if(bad)for(let s of [-1,1])cone(p,red,s*.45,1.85,0,.155,.74,0).rotation.z=-s*.55
cone(p,0x6a371c,.56,.91,0,.046,1.66);for(let y of [.23,1.55,1.69])cone(p,gold,.56,y,0,.086,.088)
gem(p,bad?red:cyan,.56,1.93,0,.142);aura(p,bad?red:cyan,.56,1.93,0,.85)
return p}
function lamp(p,x,y,z){cone(p,dark,x,y+.33,z,.21,.65,.76,6);cone(p,gold,x,y+.65,z,.25,.12);gem(p,light,x,y+.99,z,.16);aura(p,0xff8822,x,y+1,z,1.8)}
function floor(x,y,z,w,d,i){
let p=group(build,x,y,z);platforms.push({x,y,z,w,d})
box(p,dark,0,-.51,0,w-.24,.68,d-.24);box(p,0x92613f,0,-.29,0,w,.08,d);box(p,stone,0,-.145,0,w+.08,.22,d+.08)
let a=Math.ceil(w/1.6),b=Math.ceil(d/1.6)
for(let j=0;j<a;j++)for(let k=0;k<b;k++)box(p,[0x9486ab,0x8879a5,0xa499b9][(j+k*2)%3],(j+.5)*w/a-w/2,-.045,(k+.5)*d/b-d/2,w/a-.03,.09,d/b-.03)
for(let s of [-1,1]){
box(p,light,s*(w/2-.16),.012,0,.027,.02,d-.26,true);box(p,light,0,.012,s*(d/2-.16),w-.26,.02,.027,true)
for(let t of [-1,1]){let u=s*(w/2-.24),v=t*(d/2-.24);box(p,gold,u,-.22,v,.54,.48,.54);box(p,light,u,.033,v,.27,.03,.27,true).rotation.y=.785}
if(!i||i===10)lamp(p,s*(w/2-.43),0,-d/2+.5)
}
if(i&&i<10){gem(p,cyan,0,-.48,d/2,.15);aura(p,cyan,0,-.48,d/2,.95);for(let s of [-1,1])box(p,cyan,s*.23,.025,0,.56,.02,.105,true).rotation.y=-s*.55}
if(!i||i===10||i===5){let r=i===10?3:i===5?1.12:1.75;ring(p,light,0,.024,0,r,.012);ring(p,light,0,.02,0,r*.86,.01);for(let n=0;n<12;n++){let u=n*PI/6;box(p,light,r*.93*cos(u),.028,r*.93*sin(u),.105,.02,.105,true).rotation.y=u+.78}for(let n=0;n<2;n++){let m=cone(p,light,0,.018,0,r*.86,.009,1,3,true);m.material=mats.wire??=new T.MeshBasicMaterial({color:light,wireframe:true});m.rotation.y=n*PI}}
}
function hall(){
for(let s of [-1,1]){
for(let j=0;j<9;j++){
let z=2-j*6.4,y=level?-9:0
if(level?j>=2:j<7){
let p=group(build,s*7.7,y,z);p.rotation.y=-s*PI/2
box(p,0x443663,0,1.8,-.4,6.42,20,.62)
box(p,dark,0,4,.02,5.7,10,.5)
for(let k=0;k<8;k++){
box(p,0x855047,0,k*1.14-.78,.35,5.8,.14,.67)
for(let l=0;l<19;l++){let h=.45+Math.random()*.5;box(p,[0x872d50,0x305587,0x775389,0x358080,0xb46a44][Math.floor(Math.random()*5)],(l-9)*.29,k*1.14-.7+h/2,.397,.26,h,.39)}
}
for(let x of [-2,0,2]){box(p,0xffbb79,x,10,.01,1.27,2.4,.15,true);box(p,0xffbb79,x,11.15,.01,.9,.9,.15,true).rotation.z=.785;box(p,dark,x,10,.122,.07,3,.1);box(p,dark,x,10,.122,1.36,.1,.1)}
cone(p,dark,3,-.5,.58,.67,25,1,8)
for(let h of [0,4,8,12]){cone(p,stone,3,h,.58,.84,.42,1,8);cone(p,gold,3,h+.24,.58,.84,.08,1,8)}
let h=(level?9-j:j)+2
box(p,level?0x076073:0x752886,3,h+2,1.31,1.5,4,.055);for(let t of [-1,1])box(p,gold,3+t*.69,h+2,1.35,.055,4,.04)
gem(p,light,3,h+1.3,1.37,.31);lamp(p,3,h-1.6,1.62)
}
let x=s*(12+Math.random()*12),h=Math.random()*12-3
cone(build,0x392952,x,h-14,z-12,3,28,1,8);cone(build,0x382057,x,h+3,z-12,3.55,7,0,8);cone(build,gold,x,h+6.6,z-12,.12,2)
for(let k=0;k<7;k++)for(let n=0;n<8;n++){let a=(n+.5)*PI/4;box(build,light,x+2.8*sin(a),h-1-k*2,z-12+2.8*cos(a),.45,1,.28,true).rotation.y=a}
}}
}
function updateHUD(){
$('#name').textContent=level?'Фред':'Джон';$('#hat').setAttribute('fill',level?'#159f88':'#4776ee')
$('#chap').textContent='ГЛАВА 0'+(level+1)
$('#title').textContent=mode==='boss'?'Дрызд':level?'Дом Фреда':'Дом Джона'
$('#goal').textContent=mode==='boss'?'Уклоняйся и бей заклинанием':mode==='portal'?'Войди в портал':level?'Спустись на первый этаж':'Поднимись на крышу'
$('#enemyFace').hidden=mode!=='boss';$('#hp').hidden=mode!=='boss';$('#bar').style.width=100*enemyHP/bossHealth(rank,level)+'%'
$('#life').innerHTML=Array.from({length:rank.hearts},(_,i)=>'<svg viewBox="0 0 24 22"><defs><linearGradient id="heart'+i+'"><stop offset="'+T.MathUtils.clamp(life-i,0,1)+'" stop-color="#fb365e"/><stop offset="0" stop-color="#271736"/></linearGradient></defs><path stroke="#ffce87" stroke-width="1.4" fill="url(#heart'+i+')" d="M12 21C9 18 1 13 1 7Q2 -3 12 4Q22 -3 23 7C23 13 15 18 12 21Z"/><path stroke="#fff9" fill="none" stroke-width="2" d="M5 8Q5 4 9 6"/></svg>').join('')
}
function say(s){$('#toast').textContent=s;expire=time+2.2}
function clearInput(){
 keys={};casting=false;joy=[0,0];buffer=0;castTap=false
 $('#stick').style.transform=''
 dev.release()
}
const dev=developer({
 current:()=>({rank:rank.id,level,stop:john?john.floor:cp===10?10:cp>=5?5:0}),
 travel:(n,f,id)=>{rank=modes[id];reset(n,f)},clearInput
})
let currentPoint
const mentor=companion({
 seal:()=>rank.seal,
 audio:()=>ctx,audible:()=>enabled&&!!ctx&&!document.hidden,clear:clearInput,
 persist:()=>{if(currentPoint!=null)record(currentPoint)}
})
const menu=journey((profile,saved)=>{
 if(!saved?.restart)mentor.load(saved?.training)
 const n=saved?.restart?level:saved?.level??0
 rank=profile
 if(dlg.open)dlg.close()
 reset(n,n?saved?.point??0:saved?.point?.floor??0,n?null:saved?.point)
})
function record(point){
 currentPoint=point
 if(!dev.active)save(rank,level,point,mentor.state)
}
function reset(n,start=0,saved){
mentor.stop()
sequence=0;warning=false
clearInput()
$('#knocked').hidden=true
$('#toast').textContent=''
if(!john)boss?.actor?.dispose();john?.dispose();john=null;bossHit=bossSpell=-10;$('#triumph').hidden=true;buffer=0;castTap=false
if(rend.shadowMap){rend.shadowMap.enabled=!n;rend.shadowMap.type=T.PCFSoftShadowMap}
document.body.classList.toggle('john',!n)
cam.rotation.set(0,0,0,'XYZ');resize()
if(world){world.traverse(v=>{if(v.isInstancedMesh)v.dispose()});scene.remove(world)}
world=group(scene);build=group(world);level=n;time=0;life=rank.hearts;enemyHP=bossHealth(rank,n);mode='run';platforms=[];traps=[];shots=[];cp=0;cool=walk=0;casting=false;keys={};joy=[0,0]
if(!n){
 hero=player();boss=player(true)
 john=house({mentor,start,saved,rank,save:record,testing:()=>dev.active,cam,rend,hero,boss,canvas,unlock(){enabled=true;init();$("#waves").setAttribute("d","M15 8Q19 12 15 16M18 5Q25 12 18 19")},audible:()=>enabled&&!!ctx&&!document.hidden,tone:beep,audio:()=>ctx,
 sound:()=>enabled&&!!ctx&&!dlg.open&&!menu.open&&!dev.paused&&!document.hidden,
 show:(hp,roof,enemy)=>{life=hp;mode=roof?'boss':'run';enemyHP=enemy;updateHUD()},
 spell:(p,bad)=>{let m=group(p),c=bad?0xa9ff34:cyan;gem(m,c,0,0,0,.205);aura(m,bad?0x972dff:cyan,0,0,0,1.28);return m},
 resetInput:clearInput,
 finish:stats=>{$('#triumph').hidden=false;modal('Дом Джона пройден',stats+'. Дрызд кричит «Ты мне за это ответишь!» и улетает на соседнюю крышу. Джон улыбается. «Есть! Фред, теперь ты!»','Играть за Фреда',()=>reset(1));$('#retry').hidden=false}})
 return
}

for(let i=0;i<10;i++){
let {x,y,z,w,d}=fredStep(rank,i)
floor(x,y,z,w,d,i)
if(rank.fred.includes(i)){
let q=group(world,x,y+.55,z),type=(i===6||i===2)?1:n&&i===8?2:0
if(type===1){box(q,red,0,0,0,w,.115,.12,true);for(let a of [-1,1])gem(q,red,a*w/2,0,0,.24)}
else{gem(q,red,0,0,0,.38);ring(q,0xff8a66,0,0,0,.55,.06).rotation.x=.6;aura(q,red,0,0,0,2)}
traps.push({q,x,y,z,type})
}}
let y=n?-9.1:9.1
floor(0,y,-50,13,11,10);hall();batch()
hero=wizard();boss=player(true);world.add(boss);boss.scale.setScalar(1.48);boss.position.set(0,y,-53);boss.rotation.y=PI
portal=group(world,0,y+1.65,-53);portal.visible=false
for(let j=0;j<3;j++)ring(portal,[cyan,0xce7aff,light][j],0,0,0,1.45+j*.13).rotation.x=0
aura(portal,0x62edff,0,0,0,6);for(let i=0;i<12;i++)gem(portal,light,1.6*sin(i*PI/6),1.6*cos(i*PI/6),0,.105)
shadow=cone(world,0x281339,0,0,0,.45,.012);shadow.material=mats.sh??=new T.MeshBasicMaterial({color:0x240e48,transparent:true,opacity:.48})
flakes=group(world);for(let i=0;i<85;i++)gem(flakes,i%3?light:cyan,Math.random()*13-6.5,Math.random()*9-3,-Math.random()*19+4,.016+Math.random()*.018)
cp=start;record(cp)
if(cp===10){mode='boss';delay=1.3*rank.boss.interval}
respawn();height=hero.position.y;imm=0;say('');updateHUD()
}
function respawn(){let a=platforms[cp];hero.position.set(a.x,a.y,a.z+(cp===10?3:0));last=ground=cp;vy=buffer=0;grace=.12;imm=1.2}
function beep(f,end,d=.16){
if(!enabled||!ctx)return;let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.value=.08;g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ctx.destination);o.start();o.stop(t+d)}
function hurt(fall=false){if(!fall&&imm>0)return
if(mode==='portal'){respawn();return}
life=Math.max(0,life-(fall?1:rank.damage));imm=1.35;beep(190,42,.35)
if(!life){life=rank.hearts;enemyHP=bossHealth(rank,level);delay=time+1.3*rank.boss.interval;warning=false;sequence=0;shots.forEach(s=>world.remove(s.m));shots=[];say('Возвращение к контрольной точке');fall=true}
if(fall)respawn();updateHUD()}
function bolt(bad,angle=0){
if(bad)bossSpell=time
let a=bad?boss:hero,b=bad?hero:boss,m=group(world),c=bad?0xabff39:cyan
gem(m,c,0,0,0,.205);aura(m,c,0,0,0,1.2)
m.position.copy(a.position);m.position.y+=bad?1:1.55
let v=b.position.clone().sub(a.position);v.y=0
if(!bad&&mode==='boss'){v.x+=Math.cos(time*1.27)*Math.min(1.9,v.length()*.19)}if(!bad&&mode!=='boss')v.set(-sin(hero.rotation.y),0,-cos(hero.rotation.y))
if(!v.length())v.z=1
v.normalize().applyAxisAngle(new V(0,1,0),angle).multiplyScalar(bad?6*rank.boss.speed:17)
shots.push({m,v,bad,ttl:2.6});beep(bad?300:720,bad?74:240)
}
function tick(dt){
time+=dt;imm-=dt;cool-=dt;buffer-=dt;grace-=dt
if(time>expire)$('#toast').textContent=''
let p=hero.position,a=platforms[10]
if(mode==='escape'){
boss.position.x+=dt*6;boss.position.y+=dt*3;boss.rotation.y+=dt*5
if(time>escape)modal('Побег Дрызда','Джон ранил помощника Пожирателя, но Дрызд успел перелететь на крышу соседнего дома. Теперь за ним отправляется Фред.','Играть за Фреда',()=>reset(1))
return}
let x=joy[0]+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),z=joy[1]+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),r=Math.max(1,Math.hypot(x,z))
if(!dev.flying&&buffer>0&&grace>0){vy=9.6;ground=-1;grace=buffer=0;beep(270,810,.25)}
p.x+=x/r*6.9*dt;p.z+=z/r*6.9*dt
if(cp===10){p.x=T.MathUtils.clamp(p.x,-6,6);p.z=T.MathUtils.clamp(p.z,-55,-45)}
else if(dev.flying){p.x=T.MathUtils.clamp(p.x,-6,6);p.z=T.MathUtils.clamp(p.z,-55,3)}
if(x||z)hero.rotation.y=Math.atan2(-x,-z)
walk+=dt*13;hero.children[0].rotation.x=ground<0?.65:(x||z)?sin(walk)*.7:0;hero.children[1].rotation.x=-hero.children[0].rotation.x
hero.visible=imm<=0||sin(time*28)>-.3
let old=p.y
if(dev.flying){
 vy=0;grace=buffer=0
 p.y=T.MathUtils.clamp(p.y+dev.axis(keys)*7*dt,a.y,cp===10?a.y+9:8)
 // Use the surface below Fred for fall recovery when switching flight off.
 const below=platforms.findIndex(f=>abs(p.x-f.x)<=f.w/2+.1&&abs(p.z-f.z)<=f.d/2+.1&&p.y>=f.y)
 if(below>=0)last=below
}else{vy-=24*dt;p.y+=vy*dt}
ground=-1;shadow.visible=false
for(let [i,f] of platforms.entries()){
if(abs(p.x-f.x)>f.w/2+.1||abs(p.z-f.z)>f.d/2+.1)continue
if(old>=f.y-.001){shadow.visible=true;shadow.position.set(p.x,f.y+.056,p.z)
if(vy<=0&&p.y<=f.y){p.y=f.y;vy=0;ground=i;grace=.11;last=i
if(i>cp&&(rank.id===0?[2,4,7]:rank.id===3?[]:[5]).includes(i)){cp=i;record(cp);life=rank.hearts;say('✦  Контрольная точка  ✦');beep(520,1150,.5);updateHUD()}
if(i===10&&cp!==10){cp=10;record(cp);mode='boss';life=rank.hearts;delay=time+1.3*rank.boss.interval;shots.forEach(s=>world.remove(s.m));shots=[];updateHUD();say('Дрызд · Помощник Пожирателя')}
}}}
if(!dev.flying&&(p.y<platforms[last].y-4||p.z>3.6))hurt(true)
const trapClock=time*rank.tempo
for(let {q,x,y,z,type} of traps){
if(type===1){q.position.z=z+sin(trapClock*2)*.75;q.position.y=y+.34;if(abs(p.x-x)<2&&abs(p.z-q.position.z)<.27&&abs(p.y-y)<.46)hurt()}
else{q.position.x=x+sin(trapClock*2.35+z)*1.48;q.position.y=y+.6+(type===2?.55*sin(trapClock*4):0);q.rotation.y=trapClock*4;if(Math.hypot(p.x-q.position.x,p.z-z)<.7&&abs(p.y+.5-q.position.y)<1)hurt()}}
if(mode==='boss'){
boss.position.x=sin(time*1.27)*3.65;boss.position.y=a.y+.2+.18*sin(time*3)
if(!warning&&time>delay-rank.boss.windup){warning=true;beep(260,620,rank.boss.windup)}
if(time>delay){
 for(const a of volley(rank,1,sequence++))bolt(true,a)
 warning=false;delay=time+1.27*rank.boss.interval
}}
if((keys.KeyF||casting)&&cool<=0){bolt(false);cool=.43}
for(let s of [...shots]){
let u=s.m.position;u.addScaledVector(s.v,dt);s.ttl-=dt
if(s.bad&&Math.hypot(u.x-p.x,u.z-p.z)<.53&&u.y>p.y&&u.y<p.y+2){hurt();s.ttl=0}
if(!s.bad&&mode==='boss'&&Math.hypot(u.x-boss.position.x,u.z-boss.position.z)<.93){
s.ttl=0;enemyHP--;bossHit=time;beep(500,950)
if(!enemyHP){mode=level?'portal':'escape';escape=time+1.25;portal.visible=!!level;boss.visible=!level;shots.forEach(t=>{t.ttl=0;t.bad=false});say(level?'Дрызд повержен!':'Дрызд ускользает!')}
updateHUD()}
if(s.ttl<=0){world.remove(s.m);shots.splice(shots.indexOf(s),1)}}
if(mode==='portal'){portal.rotation.z=time;if(Math.hypot(p.x,p.z+53)<1.55)modal('За порталом','Братья победили Дрызда. Впереди их ждёт сам Пожиратель. Третий уровень в разработке.','В главное меню',()=>menu.home())}
}
let dlg=$('dialog')
function modal(title,msg,button,action){
clearInput()
$('#currentRank').textContent='Сложность · '+rank.name
$('#learn').hidden=$('#changeRank').hidden=!!action
$('#headline').textContent=title;$('#story').textContent=msg;$('#go').textContent=button;$('#retry').hidden=!!action
$('#go').onclick=()=>{dlg.close();action?.()};dlg.showModal()}
dlg.oncancel=e=>{e.preventDefault();if(!$('#retry').hidden&&!john?.won)dlg.close()}
$('#pause').onclick=()=>modal('Пауза',!level?'В разделе «Обучение» можно повторить уроки Огонька и настроить его голос. Найденные свитки хранятся в журнале.':'Прыгай между плитами по светящимся стрелкам. Перепрыгивай красные лучи и обходи кристаллы. В бою удерживай F или ✦ для атаки.','Продолжить')
$('#changeRank').onclick=()=>menu.choose(rank)
$('#retry').onclick=()=>{dlg.close();reset(level)}
$('#sound').onclick=()=>{enabled=!enabled;$('#waves').setAttribute('d',enabled?'M15 8Q19 12 15 16M18 5Q25 12 18 19':'M16 9L22 15M22 9L16 15');beep(540,830)}
function init(){ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()}
onkeydown=e=>{if(dlg.open||menu.open||dev.paused||john?.busy()||e.code==='F2')return;init();if(john?.key(e)){e.preventDefault();return}if(e.code==='Escape'){e.preventDefault();return $('#pause').click()}if(john&&e.code==='KeyF'&&!e.repeat)castTap=true;if(e.code==='Space'){e.preventDefault();if(!e.repeat&&!dev.flying)buffer=.18}keys[e.code]=1}
onkeyup=e=>keys[e.code]=0
onblur=clearInput
onpointerdown=init
$('#jump').onpointerdown=()=>{if(!dev.flying)buffer=.18;}
$('#fire').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);casting=true;if(john)castTap=true}
$('#fire').onlostpointercapture=()=>casting=false
let pad=$('#pad')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return;let b=pad.getBoundingClientRect(),x=e.clientX-b.x-56,z=e.clientY-b.y-56,r=Math.max(32,Math.hypot(x,z));joy=[x/r,z/r];$('#stick').style.transform='translate('+x/r*32+'px,'+z/r*32+'px)'}
pad.onlostpointercapture=()=>{joy=[0,0];$('#stick').style.transform=''}
let height=0
if(dev.active){reset(0);dev.start()}else menu.home()
let prev=performance.now()
function frame(t){
let d=Math.min(.09,(t-prev)/1000);prev=t
if(menu.open){requestAnimationFrame(frame);return}
if(john){
 const input={x:joy[0]+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),
 z:joy[1]+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),
 flight:dev.axis(keys),jump:buffer>0,tap:castTap,turn:(keys.KeyQ?1:0)-(keys.KeyE?1:0),fire:keys.KeyF||casting}
 buffer=0;castTap=false;john.frame(d,input,dlg.open||dev.paused);requestAnimationFrame(frame);return
}
if(!dlg.open&&!menu.open&&!dev.paused){for(let left=d;left>0&&!dlg.open;left-=.008)tick(Math.min(.008,left))}
let p=hero.position,battle=cp===10
const targetHeight=dev.flying?p.y:platforms[last].y+Math.max(0,p.y-platforms[last].y)*.36
height+=(targetHeight-height)*(1-Math.exp(-d*9))
cam.position.set(p.x*(battle?.52:.81),height+(battle?6.7:level?6.1:5),battle?Math.max(-44,p.z+7):p.z+7)
cam.rotation.x=battle?-.53:level?-.49:-.375
flakes.position.set(p.x,p.y+sin(time*.7)*.7,p.z)
if(boss.visible){
 const active=mode==='boss'
 boss.actor.detail(false)
 boss.actor.pose({t:time,hp:enemyHP,hit:time-bossHit,cast:time-bossSpell,run:active?.52*abs(cos(time*1.27)):0,dodge:active?sin(time*1.27):0})
}
rend.render(scene,cam);requestAnimationFrame(frame)}
requestAnimationFrame(frame)
function software(){
const c=canvas.getContext('2d')
let w,h,f
function proj(x,y,z){let a=-cam.rotation.x,d=cam.position.z-z,b=cam.position.y-y,k=f/Math.max(.5,d*cos(a)+b*sin(a));return [w/2+(x-cam.position.x)*k,h/2+(b*cos(a)-d*sin(a))*k,k]}
function poly(col,...pts){c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()}
function rect(col,x,y,a,b){c.fillStyle=col;c.fillRect(x,y,a,b)}
function oval(col,x,y,a,b,stroke=0){c.beginPath();c.ellipse(x,y,abs(a),abs(b),0,0,7);if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}}
function grad(x,y,a,b,...colors){let g=c.createLinearGradient(x,y,a,b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function star(x,y,r,col){poly(col,[x,y-r],[x+r*.2,y-r*.2],[x+r*.7,y],[x+r*.2,y+r*.2],[x,y+r],[x-r*.2,y+r*.2],[x-r*.7,y],[x-r*.2,y-r*.2])}
function shine(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');oval(g,x,y,r,r)}
let yellow='#ffd26d',blue='#6bfaff'
function figure(obj,bad){
let {x,y,z}=obj.position,[u,v,k]=proj(x,y,z);if(!obj.visible||k<0)return
if(bad)return flatActor(c,obj,u,v,k*obj.scale.x,0)
c.save();c.translate(u,v);c.scale(k*obj.scale.x/100,k*obj.scale.x/100)
let base=bad?'#ae2457':level?'#138b85':'#3456d5',edge=bad?'#420f37':level?'#063846':'#23195f',tip=bad?'#ff3656':blue,cloth=grad(-44,0,44,0,edge,base,base,edge)
for(let s of [-1,1]){oval('#21152f',s*17,-12+sin(obj.children[0].rotation.x)*s*10,13,13);oval(cloth,s*36,-79,14,24)}
poly(cloth,[-26,-111],[26,-111],[45,-31],[0,-21],[-45,-31]);poly(yellow,[-45,-35],[0,-25],[45,-35],[45,-30],[0,-20],[-45,-30])
star(0,-57,16,yellow);oval('#180f32',0,-126,34,36)
if(bad||cos(obj.rotation.y)<0)for(let s of [-1,1])oval(bad?tip:yellow,s*13,-122,4,8)
poly('#ed5123',[-19,-104],[-34,-69],[-59,-60],[-42,-56],[-44,-48],[-23,-59],[4,-99])
oval('#ff8429',0,-101,38,12)
oval(edge,0,-144,67,16);oval(yellow,0,-150,68,16);oval(cloth,0,-154,67,16)
poly(cloth,[-46,-155],[-13,-213],[12,-230],[42,-217],[19,-213],[44,-155])
poly(yellow,[-41,-165],[38,-165],[43,-154],[-46,-154]);star(0,-182,11,yellow);star(10,-205,5,yellow)
if(bad)for(let s of [-1,1])poly('#ff4058',[s*49,-153],[s*59,-208],[s*29,-154])
rect('#713941',52,-172,8,157);rect(yellow,52,-172,3,155);rect(yellow,46,-171,20,7)
shine(56,-192,42,tip+'99');poly(tip,[56,-215],[69,-192],[56,-170],[43,-192]);poly('#fff9',[56,-215],[56,-170],[43,-192])
c.restore()}
function render(){
f=h*.5/Math.tan(cam.fov*PI/360);c.drawImage(scene.background.image,0,0,w,h)
for(let j=0;j<20;j++){let x=w*j/19,y=h*(.28+.07*sin(j*74));rect('#483582',x-45,y,90,h);poly('#332362',[x-54,y],[x,y-110],[x+54,y]);for(let i=0;i<5;i++)rect('#ffba89',x-5,y+18+i*39,10,19)}
for(let j=8;j>=0;j--)for(let s of [-1,1]){
if(level?j<2:j>=7)continue
let z=2-j*6.4,y=level?-9:0,P=(v,t,x=7)=>proj(s*x,v+y,z+t)
if(z-3>cam.position.z-1)continue
let end=Math.min(3.2,cam.position.z-z-1)
function side(col,b,t,l=-3.2,r=end){poly(col,P(b,l),P(t,l),P(t,r),P(b,r))}
side('#281945',-8,12)
for(let i=0;i<10;i++){
let b=i*1.14-1
for(let n=0;n<21;n++){let l=-3.2+n*.3;if(l+.3>end)break
side(['#713556','#4d4284','#39386c','#924655','#28627a'][(i+n*7+j)%5],b,b+.82+.16*sin(n*21+i),l,l+.26);side('#cd925766',b+.17,b+.21,l,l+.26)}
side('#794769',b-.1,b);side('#c78568',b-.04,b)}
let t=(level?9-j:j)+2
side('#44316a',-8,12,-3.2,-2.16);side('#684b91',-8,12,-2.9,-2.55)
for(let b of [0,4,8,12])side('#d7995c',b,b+.12,-3.2,-2)
side('#9d2872',t,t+3.8,-3.2,-1.7)
let [u,v,k]=P(t+1,-2.44);star(u,v,k*.53,yellow)
;[u,v,k]=P(t-.6,-2.44,6.6);if(k>0){shine(u,v,k*1.7,'#ff9b37aa');oval('#fff3ab',u,v,k*.15,k*.34)}
}
rect(grad(0,0,0,h,'#6434ac33','#bc83ed33','#38246888'),0,0,w,h)
for(let i=10;i>=0;i--){
let {x,y,z,w:W,d:D}=platforms[i];if(z>cam.position.z-1.6||z<cam.position.z-34)continue
let a=W/2,b=D/2,P=(l,t,o=0)=>proj(x+l,y+o,z+t)
function tile(col,l,r,t,q){poly(col,P(l,t),P(r,t),P(r,q),P(l,q))}
function strip(col,t,q){poly(col,P(-a,b,t),P(a,b,t),P(a,b,q),P(-a,b,q))}
strip('#352353',0,-.8);strip('#df9344',-.24,-.31);strip('#725084',0,-.23)
for(let s of [-1,1])poly('#473067',P(s*a,-b),P(s*a,b),P(s*a,b,-.8),P(s*a,-b,-.8))
tile('#4c3669',-a,a,-b,b)
let nx=Math.ceil(W/1.6),nz=Math.ceil(D/1.6)
for(let l=0;l<nx;l++)for(let m=0;m<nz;m++)tile(['#a491c4','#9484b7','#8e7cb2'][(l+m)%3],-a+l*W/nx+.012,-a+(l+1)*W/nx-.012,-b+m*D/nz+.012,-b+(m+1)*D/nz-.012)
for(let s of [-1,1]){tile(yellow,-a,a,s*b-s*.13,s*b-s*.17);tile(yellow,s*a-s*.13,s*a-s*.17,-b,b)
for(let t of [-1,1])tile('#e49443',s*a,s*(a-.44),t*b,t*(b-.44))
if(!i||i===10){let [u,v,k]=P(s*(a-.42),-b+.5);rect('#472442',u-.19*k,v-.78*k,.38*k,.78*k);rect(yellow,u-.25*k,v-.8*k,.5*k,.1*k);shine(u,v-k,k,'#ff9b1bcc');star(u,v-k,k*.35,'#fffada')}}
let [u,v,k]=P(0,0)
if(i%5===0){let r=k*(i===5?1.24:i?3:1.75),q=r*(cam.position.y-y)*k/f
for(let n of [1,.85])oval('#ffe5a0',u,v,r*n,q*n,2)
for(let j=0;j<12;j++)star(u+.92*r*sin(j*PI/6),v+.92*q*cos(j*PI/6),r*.054,'#fff5b4')}
else{poly(blue,P(0,-.42),P(.55,.12),P(.55,.36),P(0,-.13),P(-.55,.36),P(-.55,.12));let [l,t,m]=P(0,b,-.48);shine(l,t,m*.5,'#36faff99');star(l,t,m*.29,blue)}
if(shadow.visible&&abs(shadow.position.y-y)<.1){let [l,t,m]=proj(...shadow.position.toArray());oval('#27134e80',l,t,m*.49,m*.21)}
if(i===10){figure(boss,true);if(portal.visible){let [l,t,m]=proj(...portal.position.toArray());shine(l,t,3*m,'#72ffffdd');for(let r of [1.4,1.58,1.7])oval(blue,l,t,r*m,r*m,4)}}
for(let tr of traps)if(tr.y===y){let [l,t,m]=proj(...tr.q.position.toArray());shine(l,t,1.1*m,'#ff2449aa');if(tr.type===1)rect('#ff254e',l-m*a,t-m*.08,m*W,m*.16);else{star(l,t,m*.78,'#ff194e');oval('#ff9687',l,t,m*.54,m*.28,2)}}
}
for(let s of shots){let [l,t,m]=proj(...s.m.position.toArray());if(m>0){shine(l,t,m*.75,s.bad?'#9b37ffcc':'#55ffffcc');oval(s.bad?'#aeff36':blue,l,t,m*.18,m*.18)}}
for(let i=0;i<68;i++)star(w*(.5+.49*sin(i*983)),h*(.5+.46*cos(i*63+time*.13)),1+2*abs(sin(i+time)),'#fff1a7')
figure(hero,false)}
return {render,setPixelRatio(){},setSize(a,b){canvas.width=w=a;canvas.height=h=b}}
}

