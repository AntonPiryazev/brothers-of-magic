import {modes,layout} from './difficulty.js?v=11'
import {questTick,questPlatform,effectiveTime,repel} from './quest.js?v=11'
// Coordinates are local to the current storey. The landing seals behind John.
export const names=['Жилая комната','Волшебная библиотека','Лаборатория зелий','Астрономическая башня','Чердак','Крыша']
const paths=[
 'chair drawers wardrobe shelf books shelf shelf mantel shelf clock shelf beam lamp beam beam beam shelf beam beam',
 'desk books books case case slide slide book book shelf book lamp lamp shelf gallery gallery gallery beam gallery',
 'desk barrel barrel rack rack rack pipe pipe pipe pot pot pipe pot pot duct duct pipe duct duct',
 'desk scope scope gear gear gear orbit orbit gear planet planet planet bridge bridge planet gear beam beam beam',
 'chest chest wardrobe wardrobe beam beam plank beam beam chest plank beam beam beam plank beam plank beam sill'
]
const dangers=[
 {4:'broom',7:'door',9:'break',11:'fall',14:'fire',18:'broom'},
 {3:'fly',6:'blink',9:'wall',11:'fly',14:'blink',16:'break',17:'wall'},
 {3:'steam',5:'flask',7:'acid',11:'swing',13:'steam',15:'flask',17:'acid',19:'swing'},
 {4:'ray',7:'ray',10:'ray',13:'blink',14:'blink',16:'ray',18:'ray'},
 {2:'bite',5:'junk',7:'break',9:'wind',10:'bite',11:'break',13:'junk',15:'break',16:'wind',17:'break',19:'junk'}
]
export const R=.30, HEIGHT=1.96, WALL=16.8, step=1/120
const {sin,cos,abs,hypot,PI}=Math
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
export const depth=(kind,y)=>({chair:.88,drawers:y,wardrobe:Math.min(y,3.8),case:Math.min(5,y),rack:Math.min(4,y),desk:y,mantel:y,barrel:Math.min(1.7,y),chest:Math.min(1.5,y),books:Math.min(y,1.42),clock:2.6,gear:.37,orbit:.38,planet:1.75,pot:1.48,lamp:1.45,scope:1.1,pipe:.85,duct:.58,book:.29}[kind]||.34)
// The range uses the same discrete integrator as the character, including
// the partial last tick at the apex. All dimensions below are world units.
export const speed=5.45, gravity=21, jump=8.82, boostJump=12.55
export function range(rise,boost=false){
 let y=0,peak=0,t=0,v=boost?boostJump:jump
 do{v-=gravity*step;y+=v*step;peak=Math.max(y,peak);t+=step}while(v>0||y>rise)
 return rise>peak?0:t*speed
}
const rises=[
 [.88,.95,1.31,.86,1.17, .95,1.23,.84,1.18,1.06, 1.26,.94,1.14,1.04,1.21, 1.17,1.28,1.01,1.21,1.08],
 [.88,1.14,1.32,.94,1.23, .95,1.15,1.01,1.18,1.2, 1.06,1.15,.98,1.24,1.21, 1.12,1.32,.96,1.28,1.21],
 [.88,1.13,1.32,1.07,1.18, 1.29,.94,1.37,1.06,2.88, 1.08,1.19,1.1,.98,1.24, 1.31,1.04,1.33,.99,1.2],
 [.88,1.3,1.07,1.35,1.09, 1.32,.98,1.38,1.14,1.03, 1.12,1.06,1.19,1.33,1.03, 1.16,1.36,1.13,1.27,1.12],
 [.88,1.33,1.16,1.42,1.1, 1.25,1.16,1.44,.98,1.23, 1.15,1.27,1.13,1.36,1.17, 1.27,1.09,1.38,1.19,1.28]
]
// Radial offsets pull the corner landings inward. Alternate the lines of
// approach independently on each storey so the player must steer in flight.
const inset=[
 [0,.16,-.32,.4,.48, .1,-.38,.35,.76,.4, -.4,.51,-.22,.58,.54, -.35,.42,-.22,.32],
 [0,-.55,.56,-.39,.65, -.59,.44,-.58,.42,.45, -.63,.35,-.18,.83,.66, -.44,.7,-.51,.48],
 [0,.64,-.53,.81,.45, -.54,.56,-.68,.73,.46, -.23,.92,-.34,.4,.52, -.64,.86,-.43,.54],
 [0,-.68,.75,-.53,.58, -.6,.75,-.6,.64,.41, -.36,.27,-.67,.67,.64, -.6,.75,-.48,.67],
 [0,.75,-.74,.64,.46, -.65,.7,-.69,.67,.54, -.57,.81,-.65,.73,.48, -.66,.78,-.59,.66]
]
export function room(n,mode=modes[1]){
 const roof=n===5, blocks=[], route=[], extra=[], add=o=>{blocks.push(o);return o}
 const solid=(x,y,z,w,h,d)=>{let b=add({x,y,z,w,h,d,on:true});extra.push(b);return b}
 const bound=roof?12:WALL
 const floor=add({x:0,y:0,z:0,w:bound*2,h:.4,d:bound*2,on:true,i:0,kind:'floor'})
 route.push(floor)
 let y=0
 if(!roof){
 paths[n].split(' ').forEach((kind,j)=>{
   const i=j+1,side=Math.floor(j/5),slot=i-side*5
   const corner=slot===5
   const round=['planet','pot','gear','orbit','lamp','barrel'].includes(kind)
   const narrow=['beam','duct','plank','bridge','pipe'].includes(kind)
   const width=[2.74,2.31,2.08,1.79,1.66][n]+(corner?.10:0)+(i%3===0?.12:i%4===0?-.06:0)
   const depthTop=round?width:narrow?[1.88,1.63,1.47,1.22,1.09][n]:width*.96
   const {w,d,lateral}=layout(mode,n,i,kind,corner,side,width,depthTop,inset[n][j]*(corner?.62:1))
   const nominal=[0,-7.2,-2.4,2.4,7.2,12][slot]
   const s=nominal+(corner?-lateral:([0,.08,-.06,.04,-.04][slot])*(side%2?-1:1))
   const r=12-lateral,x=[-r,s,r,-s][side],z=[-s,-r,s,r][side]
   y+=rises[n][j]
   const a=(1-side)*PI/2
   const arcane=(n===1&&i===10)||(n===3&&i===14)||(n===4&&i===14)
   const slick=(n===2&&[7,8,16].includes(i))||(n===4&&i===6)
   const p=add({tempo:mode.tempo,i,x,y,z,X:x,Z:z,Y:y,w:side%2?w:d,d:side%2?d:w,h:depth(kind,y),width:w,length:d,a,side,kind,round,arcane,slick,on:!arcane,until:0,stage:'idle',trap:dangers[n][i],silenced:0,broken:0,turn:0})
   route.push(p)
 })
 // Raised back of the armchair, spines at the back edge of the shelves.
 for(const p of route){
   if(!['chair','shelf','slide'].includes(p.kind))continue
   const back=p.kind==='chair',offset=p.length/2-(back?.04:.23)
   let w=p.width*.92,d=back?.25:.43
   p.back=solid(p.x-sin(p.a)*offset,p.y+(back?1.67:.78),p.z-cos(p.a)*offset,p.side%2?w:d,back?1.67:.78,p.side%2?d:w)
   p.back.on=p.on
 }
 y+=rises[n][19]
 // The sides of the actual ceiling leave only the last four landings open.
 add({x:0,z:-4.4,y,w:33.6,d:24.8,h:.35,on:true,ceiling:true})
 add({x:13.05,z:12.4,y,w:7.5,d:8.8,h:.35,on:true,ceiling:true})
 const lip=add({x:-13.8,z:12.4,y,w:6,d:8.8,h:.35,on:true,i:20,kind:'exit'})
 route.push(lip)
 for(let j=0;j<5;j++)solid(0,.29*(j+1),5-j*.69,3-.05*j,.29*(j+1),.68)
 if(n===0)solid(0,1.05,-1.7,3.15,1.05,1.9)
 if(n===2)solid(0,1.75,-1.7,3.15,1.75,3.15)
 if(n===3)solid(0,3.4,-1.7,3.5,3.4,3.15)
 if(n===4)solid(0,2.2,-1.7,3,2.2,2)
 }else for(let x of [-7,7])for(let z of [-5,5])solid(x,3.2,z,1.8,3.2,1.8)
 return {n,route,blocks,extra,y,roof,bound,mode}
}
export function inside(p,x,z,r=0){
 return p.round?hypot(x-p.x,z-p.z)<p.w/2+r:abs(x-p.x)<p.w/2+r&&abs(z-p.z)<p.d/2+r
}
export function animate(p,t,standing,near=false,motion=t){
 const tempo=p.tempo||1
 motion*=tempo
 const k=p.kind,phase=motion*1.52+p.i,period=p.trap==='blink'?4.4:4.85
 let u=p.silenced>0?((t-p.silenced)*tempo+.95)%period-.95:(t*tempo+p.i*.83)%period-1.6
 let prep=.87,attack=1.07*Math.sqrt(tempo),recover=.66
 if(p.trap==='bite'){
   if(!p.trigger&&near&&t>p.silenced)p.trigger=t
   u=p.trigger?(t-p.trigger)*tempo:-1
   if(u>3.9)p.trigger=0
 }
 if(p.trap==='break'){
   if(standing&&!p.trigger)p.trigger=t
   u=p.trigger?(t-p.trigger)*tempo:-1
   prep=1.54;attack=1.72;recover=.54
   if(u>=prep+attack+recover)p.trigger=0
 }
 if(!p.trap||p.silenced>t)u=-1
 p.warning=u>=0&&u<prep
 p.hot=u>=prep&&u<prep+attack
 p.recover=u>=prep+attack&&u<prep+attack+recover
 p.stage=p.warning?'prepare':p.hot?'strike':p.recover?'recover':'idle'
 p.charge=clamp(u/prep,0,1)
 p.progress=clamp((u-prep)/attack,0,1)
 p.cooling=clamp((u-prep-attack)/recover,0,1)
 p.on=(!p.arcane||p.until>t)&&!(['blink','break'].includes(p.trap)&&(p.hot||p.recover&&p.cooling<.85))
 if(p.drift||['slide','book','pot','planet','lamp'].includes(k)){
   const swing=k==='pot'||k==='lamp'
   const shift=sin(phase)*(tempo<1?.68:k==='slide'&&tempo>1?.8:1)*(p.drift?.33:k==='planet'?.88:swing?.84:k==='slide'?.42:.68)
   p.x=p.X+sin(p.a)*shift;p.z=p.Z+cos(p.a)*shift
   p.y=p.Y+(swing?.17*shift*shift:(k==='slide'?.11:.22)*sin(phase*.83))
   if(k==='slide'||k==='planet'){
     const along=k==='slide'?.12:.26
     p.x+=cos(p.a)*along*cos(phase)
     p.z-=sin(p.a)*along*cos(phase)
   }
 }
 if(p.back){
   let offset=p.length/2-(k==='chair'?.04:.23)
   p.back.x=p.x-sin(p.a)*offset;p.back.z=p.z-cos(p.a)*offset
   p.back.y=p.y+p.back.h;p.back.on=p.on
 }
 if(k==='gear'||k==='orbit')p.turn=motion*(k==='orbit'?1.05:-.68)
}
export function activate(p,t){
 if(p.arcane){p.until=t+6.5;p.silenced=t+2.6}
 else if(p.trap!=='break'){p.silenced=t+2.6;p.trigger=0}
}
export function targetFor(map,h){
 const close=p=>hypot(h.x-p.x,h.z-p.z,h.y-p.y)<7.8
 const next=map.route[h.last+1]
 if(next?.arcane&&close(next)&&next.until-h.time<2.5)return next
 if(next?.trap&&next.trap!=='break'&&close(next)&&next.silenced<h.time)return next
 const here=h.ground
 if(here?.trap&&here.trap!=='break'&&here.silenced<h.time)return here
}
export function spawn(map){
 const a=map.roof
 return {x:a?0:-12,z:a?7:11.85,y:0,vy:0,vx:0,vz:0,cap:0,apex:0,ground:map.route[0],last:0,life:map.mode.hearts,grace:.12,buffer:0,boost:0,immune:0,dir:0,time:0}
}
export function danger(p,h){
 if(!p.hot||!p.trap||!p.on)return false
 const y=h.y-p.y,dx=h.x-p.x,dz=h.z-p.z,u=dx*cos(p.a)-dz*sin(p.a),v=dx*sin(p.a)+dz*cos(p.a)
 if(abs(u)>p.width/2+.24||abs(v)>p.length/2+.24||y<-.34)return false
 const f=p.progress
 switch(p.trap){
 case 'wind':return y<2.4?'push':false
 case 'fall':case 'junk':return f>.48&&f<.91&&hypot(u,v)<.95&&y<4*(1-f)+.25
 case 'fly':case 'broom':return abs(v+2.5*cos(PI*f))<.55&&y<.93
 case 'swing':return abs(v-2*cos(PI*f))<.8&&y<1.32
 case 'door':return y<1.02&&v<.6
 case 'bite':return y<1.02&&f>.22&&f<.72
 case 'acid':return y<.15
 case 'wall':return y<2.1
 case 'ray':return abs(u)<.38&&y<.76
 default:return hypot(u,v)<1.1&&y<1.45
 }
}
// A null flight axis preserves normal physics. Zero holds altitude.
export function move(map,h,dx,dz,dt,event=()=>{},flight=null){
 const flying=flight!==null
 const prev=h.ground,t=h.time+=dt
 if(map.quest)questTick(map,h,dt,event)
 h.immune-=dt;h.grace-=dt;h.boost-=dt
 for(const p of map.route.slice(1,-1)){
   let {x,y,z,turn}=p
   animate(p,t,p===prev,hypot(h.x-p.x,h.z-p.z,h.y-p.y)<4.4,map.quest?effectiveTime(p,t,dt):t)
   if(map.quest)questPlatform(map,h,p,dt)
   if((p===prev||p.back&&p.back===prev)&&p.on){
     const u=h.x-x,v=h.z-z,b=p.turn-turn
     h.x=p.x+u*cos(b)+v*sin(b);h.z=p.z+v*cos(b)-u*sin(b);h.y+=p.y-y
   }
   if(danger(p,h)==='push'){h.vx+=sin(p.a)*31*dt;h.vz+=cos(p.a)*31*dt}
 }
 if(flying)h.buffer=h.grace=0
 if(h.buffer>0&&h.grace>0){
   if(!prev&&map.route[h.last].on&&abs(h.y-map.route[h.last].y)<.09)h.y=map.route[h.last].y
   h.vy=h.boost>0?boostJump:jump
   // Launch speed is earned on the ground. Steering in midair cannot create a sprint.
   h.cap=map.roof?speed:Math.max(3.32,Math.min(speed,hypot(h.vx,h.vz)))
   h.buffer=h.grace=0;event('jump')
 }
 h.buffer-=dt
 if(dx||dz)h.dir=Math.atan2(-dx,-dz)
 const grounded=prev?.on&&h.vy<=0
 const cap=flying?8:grounded||map.roof?speed:h.cap||3.32
 let ax=dx*cap-h.vx,az=dz*cap-h.vz
 const accel=grounded?(prev.slick?(dx||dz?18:6.7):(dx||dz)?27:43):16
 const f=flying||map.roof?1:Math.min(1,accel*dt/(hypot(ax,az)||1))
 h.vx+=ax*f;h.vz+=az*f
 const q=map.quest,extra=q?.dash?Math.min(dt,q.dash)*9:0
 if(extra)q.dash=Math.max(0,q.dash-dt)
 for(const key of ['x','z']){
   const limit=map.bound-(map.roof?.75:1.66)
   h[key]=clamp(h[key]+h['v'+key]*dt+(extra?extra*q['d'+key]:0),-limit,limit)
   for(const p of map.blocks){
     if((h.grace>0&&p.i===h.last&&h.y>p.y-.09)||!p.on||p.y<=h.y+.005||p.y-p.h>=h.y+HEIGHT-.001||!inside(p,h.x,h.z,R))continue
     if(p.round){
       let k=(p.w/2+R)/Math.max(.001,hypot(h.x-p.x,h.z-p.z))
       h.x=p.x+(h.x-p.x)*k;h.z=p.z+(h.z-p.z)*k
     }else{
       let ax=p.w/2+R-abs(h.x-p.x),az=p.d/2+R-abs(h.z-p.z)
       let side=ax<az?'x':'z'
       h['v'+side]=0
       h[side]=p[side]+(h[side]<p[side]?-1:1)*((side==='x'?p.w:p.d)/2+R)
     }
   }
 }
 const old=h.y
 if(flying)h.vy=flight*7
 else h.vy-=gravity*dt
 h.y+=h.vy*dt;h.ground=null
 if(flying)h.y=Math.min(map.roof?12:map.y+2,h.y)
 for(const p of map.blocks){
   if(!p.on||!inside(p,h.x,h.z,.105))continue
   if(old>=p.y-.01&&h.y<=p.y&&h.vy<=0){
     h.y=p.y;h.vy=0;h.ground=p;h.grace=.052
   }else if(old+HEIGHT<=p.y-p.h+.01&&h.y+HEIGHT>=p.y-p.h&&h.vy>0){
     h.y=p.y-p.h-HEIGHT;h.vy=0
   }
 }
 if(flying){h.vy=0;h.apex=h.y;h.cap=speed}
 else h.apex=Math.max(h.apex,h.y)
 const g=h.ground
 if(g){
   const drop=h.apex-h.y;h.apex=h.y
   if(g!==prev){
     if(g.i===20){event('exit');return}
     if(g.bonus)event('bonus',g)
     else if(g.i!==undefined&&g.i!==h.last){h.last=g.i;event('land',g)}
     else if(g.i===undefined&&g.y<map.route[h.last].y){
       h.last=map.route.findLast(p=>p.y<=g.y)?.i||0
       event('land',map.route[h.last])
     }
     if(map.n===2&&g.i===9){h.boost=5;event('potion')}
     else h.boost=0
     if(drop>4.65&&!map.roof){event('fall',g);return}
   }
   if(map.n===2&&g.i===9)h.boost=5
 }
 if(h.immune<=0)for(let p of map.route)if(p.trap&&danger(p,h)===true){if(!repel(map,h,p.trap))event('hit',p);break}
}
// Clip the entire camera boom against expanded solid bounds.
export function boom(blocks,o,v,len){
 for(let p of blocks){
   if(!p.on)continue
   let near=0,far=len
   for(let axis of ['x','y','z']){
     let d=axis==='x'?p.w:axis==='z'?p.d:p.h
     let a=p[axis]-(axis==='y'?d:d/2)-.14-o[axis],b=a+d+.28
     let u=v[axis]||1e-10
     near=Math.max(near,Math.min(a/u,b/u));far=Math.min(far,Math.max(a/u,b/u))
   }
   if(near<=far)len=near
 }
 return len
}
