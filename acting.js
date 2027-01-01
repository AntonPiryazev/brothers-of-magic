import * as T from './three.js'
import {Cut,joint,mix,sat} from './atelier.js?v=12'
const {sin,cos,abs,min,max,PI,exp}=Math,tau=2*PI
const smooth=x=>sat(x)**2*(3-2*sat(x))
const arc=t=>sin(PI*sat(t))
const cue=(t,a,b,fade=.1)=>smooth((t-a)/fade)*smooth((b-t)/fade)
const beat=(t,d)=>t<0?0:arc(t/d)
let haze,dot
function texture(soft){
 const c=document.createElement('canvas');c.width=c.height=64
 const a=c.getContext('2d'),g=a.createRadialGradient(32,32,1,32,32,31)
 for(let [u,k] of [[0,1],[.22,soft?.63:1],[.58,soft?.14:.86],[1,0]])g.addColorStop(u,'rgba(255,255,255,'+k+')')
 a.fillStyle=g;a.fillRect(0,0,64,64)
 return new T.CanvasTexture(c)
}
function motes(parent,n,color,size,smoke=false){
 const geom=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(3*n),3)
 geom.setAttribute('position',pos)
 const m=new T.PointsMaterial({color,map:smoke?haze:dot,transparent:true,size,depthWrite:false,blending:smoke?T.NormalBlending:T.AdditiveBlending})
 const cloud=new T.Points(geom,m)
 cloud.frustumCulled=false;cloud.visible=false;parent.add(cloud)
 return (power,step)=>{
   cloud.visible=power>.003
   if(!cloud.visible)return
   for(let j=0;j<n;j++)step(pos,j)
   pos.needsUpdate=true;m.opacity=power
 }
}
export function magic(r){
 haze??=texture(true);dot??=texture(false)
 const e=r.evil,tip=r.tip
 const glow=new T.Sprite(new T.SpriteMaterial({map:haze,color:e?0x97ff13:0x42dbff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 tip.add(glow)
 const ring=joint(tip),sigil=new Cut(ring)
 for(let j=0;j<2;j++){
   let c=j?(e?0x9efd32:0xffdd72):(e?0xb364ff:0x81faff)
   sigil.surface(c,40,1,(u,v)=>{
     let a=u*tau,d=.23+j*.103+v*.01+(e?.024*sin(a*7):0)
     return [d*sin(a),d*cos(a),0]
   })
   for(let k=0;k<8;k++){
     let a=k*PI/4+j*.17
     sigil.star(c,.28*sin(a),.28*cos(a),0,j?.012:.031,-a)
   }
 }
 sigil.finish(true)
 const ray=motes(r.root,22,e?0xb3ff53:0xffeba5,.061)
 const a=new T.Vector3(),v=new T.Vector3(),inv=new T.Matrix4()
 r.link=(age,shot,t)=>{
   if(!shot?.parent||age<0||age>.24||!r.root.visible){ray(0);return}
   r.root.updateMatrixWorld(true)
   inv.copy(r.root.matrixWorld).invert()
   a.setFromMatrixPosition(tip.matrixWorld).applyMatrix4(inv)
   v.copy(shot.position).applyMatrix4(inv)
   ray(1-age/.24,(p,j)=>{
     let u=j/21,k=t*17+u*13,d=sin(u*PI)*(e?.11:.056)
     p.setXYZ(j,mix(a.x,v.x,u)+d*cos(k),mix(a.y,v.y,u)+d*sin(k),mix(a.z,v.z,u))
   })
 }
 const trail=motes(tip,23,e?0xc1ff27:0xa8ffff,.048)
 const sparks=motes(r.root,42,e?0x9bff32:0xffdf75,.04)
 const smoke=e?motes(r.root,32,0x6220aa,.96,true):null
 const flash=e?motes(tip,32,0xc3ff5e,.046):null
 r.effects=(t,k,portal,style)=>{
   glow.visible=!e||k>.003
   glow.scale.setScalar(.41+.08*sin(t*7)+k*.68)
   glow.material.color.set(e?0x97ff13:[0x48cbff,0xffdb55,0xb8ffff,0xc68bff,0x51ffbf][style]||0x48cbff)
   ring.visible=k>.03
   ring.rotation.set(e?.3*sin(13*t):.11,0,(e?-4:2)*t)
   ring.scale.setScalar(k*(e?1.4:1))
   trail(k,(p,j)=>{
     let v=(j*.618+t*1.23)%1,a=j*2.39+t*6,d=.21*(1-v)
     p.setXYZ(j,d*sin(a),d*cos(a),-.66*v)
   })
   sparks(portal,(p,j)=>{
     let u=(t*.83+j*.374)%1,a=3.12*j+t*8,d=.41+.28*sin(PI*u)
     p.setXYZ(j,d*cos(a),u*2.48,d*sin(a))
   })
   smoke?.(portal*.74,(p,j)=>{
     let u=(t*.61+j*.45)%1,a=2.4*j-t*6,d=.41+.3*cos(u*tau)
     p.setXYZ(j,d*sin(a),2.52*u,d*cos(a))
   })
   flash?.(k,(p,j)=>{
     let v=j/32,y=v*1.27-1.22,a=5*v+Math.floor(t*22)*.9
     p.setXYZ(j,.097*sin(a*5)+.052*sin(j*7+a),y,.065*cos(a*9))
   })
 }
}
// Timings are visual only. Character transforms are local to the collision proxy.
export function animateActor(r,{t,run=0,phase=t*11,air=false,vy=0,jump=10,land=10,hard=false,hit=10,cast=10,
 style=0,pickup=10,use=10,enter=10,dead=10,win=0,scene=0,speech=0,hp=6,dodge=0,slip=0,portrait=false}){
 const e=r.evil,sway=sin(phase),breath=sin(t*3.1)
 const strike=beat(hit,.48),floor=beat(land,hard?.51:.32),takeoff=beat(jump,.21)
 const die=dead<.68?smooth(dead/.59):0,revive=beat(enter,.68)
 const dt=r.time==null||r.time>t?1:t-r.time
 r.time=t
 const ease=1-exp(-dt*22)
 r.up=mix(r.up||0,air?smooth((vy+4)/9):0,ease)
 r.down=mix(r.down||0,air?smooth((-vy-1)/7):0,ease)
 const jumpUp=r.up,fall=r.down
 const celebrate=win?cue(win,0,1.42,.25):0,panic=e?max(celebrate,strike*(hp<3?1:.4)):0
 const grin=e?cue(scene,.16,.43,.075):0,mock=e?cue(scene,.28,.59,.085):0
 const guard=e?cue(scene,.035,.23,.055):0,point=mock
 const curse=e?cue(scene,.42,.76,.096):0
 const windup=beat(cast,.22),attack=max(curse,cast<.71?cue(cast,.05,.69,.14):0)
 const grab=max(beat(pickup,.59),beat(use,.7)),dash=style===3?attack:0
 const angry=e&&hp<=2&&!win?1:0
 const focus=max(attack,sat(run)*.7,slip)
 const look=sin(t*1.4)*(.5+.5*cos(t*.85))*(1-focus)
 const lean=e?.205:.013
 // Body follows a turn before the free end of the cape. Only the rig
 // moves, camera and collision proxy remain independent of inertia.
 const heading=r.root.rotation.y,dy=heading-(r.lastHeading??heading)
 if(dt>0){
   const rate=dt>.12?0:Math.atan2(sin(dy),cos(dy))/dt
   r.bank=mix(r.bank??0,Math.tanh(rate*.14),1-exp(-dt*9))
   r.lastHeading=heading
 }
 const turn=r.bank||0
 const speed=e?run*.74:run
 const walk=abs(sway)*speed
 const leap=jumpUp+fall
 const swing=sin(phase-.28)*speed,roll=.031*swing
 r.hip.position.x=.018*swing
 r.hip.position.z=.036*floor-.017*walk
 r.hip.position.y=(e?.822:.696)+.043*walk-.085*takeoff-.14*floor*(hard?1.6:1)-die*.5+.014*breath+.083*grin*abs(sin(t*16))+.06*celebrate*sin(10*t)
 r.hip.rotation.set(0,sway*.112*speed,-.06*sway*speed-.36*die+.046*turn)
 r.chest.rotation.set(-lean-.22*speed-.24*floor-.23*grab+.28*strike-.24*jumpUp-.41*dash-.32*die+.27*grin+.061*grin*sin(22*t),
    -.17*swing+.153*turn+.23*attack-.3*mock+.27*dodge,-.105*turn+roll+.13*slip-.18*strike+.19*dodge+celebrate*.1*sin(t*10))
 r.head.rotation.set(lean*.53+.12*speed+.096*jumpUp-.16*fall-.22*die+.087*grin+.035*sin(2*t)+.042*speech-.1*angry,
    portrait?0:.24*turn+.31*look-.16*attack-.22*dodge+.26*mock,-.053*look+(e?.094:.027)+.076*mock-.15*strike)
 for(let {s,thigh,leg,arm,fore,hand,wrist} of r.limbs){
   const stride=s*sway
   const legLift=max(0,s*sin(phase+.85))*speed
   thigh.rotation.set(speed*(stride*.74+.15)+takeoff*.54+floor*.64+jumpUp*(s>0?.99:.21)+fall*(.29-s*.27)+.86*die,0,s*(.064+.093*fall))
   leg.rotation.x=-.082-.74*legLift-.89*floor-.58*takeoff-jumpUp*(s>0?.77:1.04)-fall*.38-die*1.38
   leg.rotation.z=s*.054*legLift
   let x=.14-.68*s*swing+.036*breath+.21*grab+.12*leap+.64*strike+.7*floor
   let z=.233+.11*speed+.13*grab+1.02*fall+.39*jumpUp+.89*slip+.18*grin
   let elbow=.31+.51*speed-.13*s*swing+.14*breath+.37*grab
   if(e){
     // Raise both blades to guard, then emphasise the taunt with the left.
     const lift=portrait?.79:guard*.85
     x=.105+.16*lift+.21*strike+.093*angry-.31*stride*speed
     z=.26+(.15+.09*sin(t*16+s))*grin+.11*speed+.37*panic+.09*s*dodge-.13*lift
     elbow=1.02+.59*lift+.17*speed+.1*breath+.21*grin
     if(s<0){
       x=mix(x,1.15+.095*sin(t*9),point);elbow=mix(elbow,.45,point)
     }
     x=mix(x,.67,attack);elbow=mix(elbow,.88,attack)
     z+=.31*attack
   }else{
     x-=celebrate*.29;z+=celebrate*(1.98+.24*sin(t*14))
     if(s<0)x+=.74*grab+.21*jumpUp
   }
   if(!e&&(s>0||style===4||style===1)){
     let target=[1.36,1.07,1.31,-.34,.67][style]||1.3
     x=mix(x,target,attack)-.21*windup;z+=([.1,.37,.11,.44,1.43][style]||.12)*attack
     elbow=mix(elbow,.18+.12*(style===1),attack)+windup*.49
   }
   arm.rotation.set(x,s*(-.09+.18*grab),s*z,'ZXY')
   fore.rotation.x=elbow
   if(e){
     // The fist rotates with its hilt. Compensate for elbow flexion so the
     // edges stay outside the silhouette of the face during locomotion.
     const tilt=portrait?-.18:-.32-.28*speed+.11*stride*speed+.11*guard-.63*attack-(s<0?.85*point:0)
     const spread=portrait?.162:.41+.19*grin-.16*guard+.14*panic+.09*sin(t*3+s)
     const grip=wrist.quaternion.copy(fore.quaternion).premultiply(arm.quaternion).invert()
     grip.multiply((r.orient??=new T.Quaternion()).setFromEuler((r.angle??=new T.Euler()).set(tilt,s*(.22+.08*breath),-s*spread,'ZXY')))
   }else{
     hand.rotation.y=s*(.11+.45*grab+.12*attack+.1*swing)
     hand.rotation.z=s*(.13*windup+.1*floor)
     if(s>0){
       const grip=r.rod.quaternion.copy(hand.quaternion).premultiply(fore.quaternion).premultiply(arm.quaternion).invert()
       const tilt=.08-1.23*attack+.76*attack*(style===1||style===4)
       grip.multiply((r.orient??=new T.Quaternion()).setFromEuler((r.angle??=new T.Euler()).set(tilt-.12*windup,0,-.17-.09*breath)))
     }
   }
 }
 r.bag.rotation.x=.25*speed*sway+.15*leap;r.vials.rotation.x=-.35*speed*sway-.14*leap
 const blink=1-.93*Math.pow(max(0,cos(t*2.37+.82)),250)
 const shock=max(fall,panic,strike,revive*.46)
 for(let {s,eye,pupil,brow} of r.eyes){
   eye.scale.y=max(.055,(portrait?1:blink)*(1-.19*focus-.48*grin-.25*angry+.16*shock-.91*die))
   eye.rotation.z=s*(e?.21:.045)*(.91+focus-shock)
   pupil.position.x=-s*.009+.014*look+.004*turn
   pupil.scale.setScalar(1-.27*shock)
   brow.position.y=(e?.085:.103)+.028*shock-.018*focus+.013*s*mock-.015*angry+.009*look*s
   brow.rotation.z=s*((e?.24:.045)+.21*focus+.27*angry-.31*shock+.12*grin)
 }
 r.lips.scale.set(1+.17*grin-.33*shock-.24*focus,1+1.21*speech+.73*grin+.71*shock+.43*celebrate-.55*focus,1)
 r.lips.rotation.z=e?.041*sin(2*t):-.03*strike
 const mouth=r.mouth.geometry.attributes.position
 const emotion=.018*celebrate+.013*grin-.044*shock-.022*focus-.035*angry
 for(let j=0;j<mouth.array.length;j+=3){
   const f=r.mouthRest[j]/(e?.14:.099)
   mouth.array[j+1]=r.mouthRest[j+1]+emotion*f*f
 }
 mouth.needsUpdate=true
 const cloth=r.cloth.geometry.attributes.position,hat=r.hat.geometry.attributes.position
 const drag=speed*.135+leap*.093+dash*.24+floor*.1
 for(let j=0;j<cloth.array.length;j+=3){
   let x=r.rest[j],y=r.rest[j+1],z=r.rest[j+2],f=sat((.36-y)*(e?.85:1.19))
   const billow=sin(phase-1.6*f+5*x)*speed
   const wave=sin(4*t+9*x-4*y)*.018+billow*.054
   x-=turn*f*.114
   cloth.array[j]=x+wave*f*f
   cloth.array[j+1]=y+f*f*(drag*.53+wave*.32+billow*.022)
   cloth.array[j+2]=z+f*f*(drag*(z>0?1.45:.36)+wave)
 }
 cloth.needsUpdate=true
 for(let j=0;j<hat.array.length;j+=3){
   let y=r.hatRest[j+1],f=sat((y-.18)*2.1)**2
   hat.array[j]=r.hatRest[j]+f*(.021*breath+.06*swing-.066*turn+.057*strike)
   hat.array[j+1]=y+f*(.05*floor-.07*takeoff+.023*walk)
   hat.array[j+2]=r.hatRest[j+2]+f*(drag*.57+.03*sin(t*3))
 }
 hat.needsUpdate=true
 r.effects(t,attack,e?attack:max(revive,die,celebrate*.3),style)
 r.frame=air?1:attack>.25?2:0
}
