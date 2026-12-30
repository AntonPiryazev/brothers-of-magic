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
 {4:'broom',7:'door',11:'fall',14:'fire',18:'broom'},
 {3:'fly',6:'blink',9:'wall',11:'fly',14:'blink',17:'wall'},
 {3:'steam',5:'flask',7:'acid',11:'swing',13:'steam',15:'flask',17:'acid',19:'swing'},
 {4:'ray',7:'ray',10:'ray',13:'blink',14:'blink',16:'ray',18:'ray'},
 {2:'bite',5:'junk',7:'break',9:'wind',10:'bite',11:'break',13:'junk',15:'break',16:'wind',17:'break',19:'junk'}
]
export const R=.30, HEIGHT=1.96, WALL=12, step=1/120
const {sin,cos,abs,hypot,PI}=Math
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
export const depth=(kind,y)=>({chair:.88,drawers:y,wardrobe:Math.min(y,3.8),case:Math.min(5,y),rack:Math.min(4,y),desk:y,mantel:y,barrel:Math.min(1.7,y),chest:Math.min(1.5,y),books:Math.min(y,1.42),clock:2.6,gear:.37,orbit:.38,planet:1.75,pot:1.48,lamp:1.45,scope:1.1,pipe:.85,duct:.58,book:.29}[kind]||.34)
export function room(n){
 const roof=n===5, blocks=[], route=[], extra=[], add=o=>{blocks.push(o);return o}
 const solid=(x,y,z,w,h,d)=>{let b=add({x,y,z,w,h,d,on:true});extra.push(b);return b}
 const floor=add({x:0,y:0,z:0,w:24,h:.4,d:24,on:true,i:0,kind:'floor'})
 route.push(floor)
 let y=0
 if(!roof){
 paths[n].split(' ').forEach((kind,j)=>{
   const i=j+1,side=Math.floor(j/5),s=-8.5+3.4*(i-side*5)
   const x=[-8.5,s,8.5,-s][side],z=[-s,-8.5,s,8.5][side]
   y+=i>15?1.12:i===10&&n===2?2.75:i===1?.88:i===2?.82:i===3?1.14:[.74,.85,.91,1,.96][n]
   const round=['planet','pot','gear','orbit','lamp','barrel'].includes(kind)
   const w=[2.82,2.65,2.52,2.30,2.4][n]-(kind==='plank'?.18:0)
   const d=round?w:kind==='beam'||kind==='plank'?w*.74:w*.95
   const a=(1-side)*PI/2
   const p=add({i,x,y,z,X:x,Z:z,Y:y,w:side%2?w:d,d:side%2?d:w,h:depth(kind,y),width:w,length:d,a,side,kind,round,on:true,trap:dangers[n][i],silenced:0,broken:0,turn:0})
   route.push(p)
 })
 // Raised back of the armchair, spines at the back edge of the shelves.
 for(const p of route){
   if(!['chair','shelf'].includes(p.kind))continue
   const back=p.kind==='chair',offset=p.length/2-(back?.04:.23)
   let w=p.width*.92,d=back?.25:.43
   solid(p.x-sin(p.a)*offset,p.y+(back?1.67:.78),p.z-cos(p.a)*offset,p.side%2?w:d,back?1.67:.78,p.side%2?d:w)
 }
 y+=1.12
 // A real cutout above the final four jumps. The far lip is the new floor.
 add({x:0,z:-3,y,w:24,d:18,h:.35,on:true,ceiling:true})
 add({x:9.35,z:9,y,w:5.3,d:6,h:.35,on:true,ceiling:true})
 const lip=add({x:-9,z:9,y,w:6,d:6,h:.35,on:true,i:20,kind:'exit'})
 route.push(lip)
 solid(0,1.45,3.6,3,1.45,3.6) // shattered staircase
 if(n===0)solid(0,1.05,-1.7,3.15,1.05,1.9)
 if(n===2)solid(0,1.75,-1.7,3.15,1.75,3.15)
 if(n===3)solid(0,3.4,-1.7,3.5,3.4,3.15)
 if(n===4)solid(0,2.2,-1.7,3,2.2,2)
 }else for(let x of [-7,7])for(let z of [-5,5])solid(x,3.2,z,1.8,3.2,1.8)
 return {n,route,blocks,extra,y,roof}
}
export function inside(p,x,z,r=0){
 return p.round?hypot(x-p.x,z-p.z)<p.w/2+r:abs(x-p.x)<p.w/2+r&&abs(z-p.z)<p.d/2+r
}
export function animate(p,t,standing){
 const k=p.kind,phase=t*1.6+p.i,period=p.trap==='blink'?5.4:4.7
 const f=(t+p.i*.83)%period
 p.warning=f>period-2.05&&f<=period-1.12
 p.hot=f>period-1.12
 p.progress=clamp((f-period+1.12)/1.12,0,1)
 if(p.silenced>t)p.warning=p.hot=false
 if(p.trap==='break'){
   if(standing&&!p.broken&&p.silenced<=t)p.broken=t+1.45
   if(t>p.broken+2||p.silenced>t)p.broken=0
   p.warning=p.broken>t;p.hot=!!p.broken&&!p.warning
 }
 p.on=!((p.trap==='blink'||p.trap==='break')&&p.hot)
 if(k==='slide'||k==='book'||k==='pot'||k==='planet'){
   const shift=sin(phase)*(k==='planet'?1.16:k==='pot'?.72:.58)
   p.x=p.X+sin(p.a)*shift;p.z=p.Z+cos(p.a)*shift
   if(k==='planet'||k==='book')p.y=p.Y+.19*sin(phase*.9)
 }
 if(k==='gear'||k==='orbit')p.turn=t*(k==='orbit'?1.05:-.68)
}
export function spawn(map){
 const a=map.roof
 return {x:a?0:-8.5,z:a?7:8.5,y:0,vy:0,ground:map.route[0],last:0,life:5,grace:.12,buffer:0,boost:0,immune:0,dir:0,time:0}
}
export function danger(p,h){
 if(!p.hot||!p.trap||!p.on)return false
 const y=h.y-p.y,dx=h.x-p.x,dz=h.z-p.z,u=dx*cos(p.a)-dz*sin(p.a),v=dx*sin(p.a)+dz*cos(p.a)
 if(abs(u)>p.width/2+.24||abs(v)>p.length/2+.24||y<-.34)return false
 const f=p.progress
 switch(p.trap){
 case 'wind':return 'push'
 case 'fall':case 'junk':return f>.48&&f<.91&&hypot(u,v)<.95&&y<4*(1-f)+.25
 case 'fly':case 'broom':return abs(v-(f-.5)*5)<.44&&y<.93
 case 'swing':return abs(v-2*cos(PI*f))<.8&&y<1.32
 case 'door':case 'bite':return y<1.02&&v<.6
 case 'acid':return y<.15
 case 'wall':return y<2.1
 case 'ray':return abs(u)<.38&&y<.76
 default:return hypot(u,v)<1.1&&y<1.45
 }
}
export function move(map,h,dx,dz,dt,event=()=>{}){
 const prev=h.ground,t=h.time+=dt
 h.immune-=dt;h.grace-=dt;h.boost-=dt
 for(const p of map.route.slice(1,-1)){
   let {x,y,z,turn}=p
   animate(p,t,p===prev)
   if(p===prev&&p.on){
     const u=h.x-x,v=h.z-z,b=p.turn-turn
     h.x=p.x+u*cos(b)+v*sin(b);h.z=p.z+v*cos(b)-u*sin(b);h.y+=p.y-y
   }
   if(danger(p,h)==='push'){dx+=sin(p.a)*.7;dz+=cos(p.a)*.7}
 }
 if(h.buffer>0&&h.grace>0){
   h.vy=h.boost>0?12.55:8.82;h.buffer=h.grace=0;event('jump')
 }
 h.buffer-=dt
 if(dx||dz)h.dir=Math.atan2(-dx,-dz)
 const speed=5.45
 for(const [key,val] of [['x',dx],['z',dz]]){
   const old=h[key],limit=WALL-(map.roof?.75:1.48)
   h[key]=clamp(old+val*speed*dt,-limit,limit)
   for(const p of map.blocks){
     if(!p.on||p.y<=h.y+.005||p.y-p.h>=h.y+HEIGHT-.001||!inside(p,h.x,h.z,R))continue
     if(p.round){
       let k=(p.w/2+R)/Math.max(.001,hypot(h.x-p.x,h.z-p.z))
       h.x=p.x+(h.x-p.x)*k;h.z=p.z+(h.z-p.z)*k
     }else{
       let ax=p.w/2+R-abs(h.x-p.x),az=p.d/2+R-abs(h.z-p.z)
       let side=ax<az?'x':'z'
       h[side]=p[side]+(h[side]<p[side]?-1:1)*((side==='x'?p.w:p.d)/2+R)
     }
   }
 }
 const old=h.y
 h.vy-=21*dt;h.y+=h.vy*dt;h.ground=null
 for(const p of map.blocks){
   if(!p.on||!inside(p,h.x,h.z,R-.002))continue
   if(old>=p.y-.01&&h.y<=p.y&&h.vy<=0){
     h.y=p.y;h.vy=0;h.ground=p;h.grace=.115
   }else if(old+HEIGHT<=p.y-p.h+.01&&h.y+HEIGHT>=p.y-p.h&&h.vy>0){
     h.y=p.y-p.h-HEIGHT;h.vy=0
   }
 }
 const g=h.ground
 if(g&&g!==prev&&g.i!==undefined){
   if(g.i===20){event('exit');return}
   if(g.i>h.last){h.last=g.i;event('land',g)}
   if(g.i===0&&h.last>0){event('fall');return}
   if(map.n===2&&g.i>=10)h.boost=0
   if(map.n===2&&g.i===9){h.boost=5;event('potion')}
 }
 if(map.n===2&&g?.i===9)h.boost=5
 if(h.y<map.route[h.last].y-4.1){event('fall');return}
 if(h.immune<=0)for(let p of map.route)if(p.trap&&danger(p,h)===true){event('hit',p);break}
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
