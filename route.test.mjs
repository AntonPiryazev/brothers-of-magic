import {HEIGHT,room,move,spawn,step,range,inside,animate,boom,danger,targetFor,activate} from './climb.js'
import assert from 'node:assert/strict'
const {hypot}=Math
// Search take-off points and wait times from each actual landing. No
// teleports or per-jump respawns. Keep the successful input sequence.

function trial(n,phase=0){
 let m=room(n),h=spawn(m),inputs=[]
 h.time=phase
 for(let i=1;i<=20;i++){
 let best,base=m.route[i-1]
 for(let wait of [0,32,62,88,117,166,224,279,356,428]){
 if(wait>120&&base.trap==='break')break
 for(let edge of [.14,.025,-.09,.32,.5]){
 let M=structuredClone(m),H={...h,ground:M.route[i-1]},p=M.route[i],a=H.ground,bad=false,hit=false,jumped=false,finished=false,path=[],cast=null
 let events=(e)=>{if(e==='hit'||e==='fall')hit=true;if(e==='exit')finished=true}
 for(let j=0;j<620;j++){
   let x=p.x,z=p.z
   if(i===20){x=-11.75;z=12}
   else if(!jumped){let b=structuredClone(p);animate(b,H.time+.73,false);x=b.x;z=b.z}
   let dx=x-H.x,dz=z-H.z,r=hypot(dx,dz)||.001
   dx/=r;dz/=r
   let fire=j===0&&!!targetFor(M,H)
   if(j===0&&fire)cast=targetFor(M,H)
   if(j===34&&cast)activate(cast,H.time)
   let jump=false
   if(!jumped&&j>=wait){
     if((i===1?r<=3.55:!inside(a,H.x+dx*edge,H.z+dz*edge))){jump=true;H.buffer=.15;jumped=true}
   }
   if(jumped&&!finished&&p.slick&&r<1.53){dx=dz=0}
   if(j<wait||finished){dx=dz=0}
   if(jumped&&!finished&&H.ground===p)finished=true
   path.push([dx,dz,jump,fire])
   move(M,H,dx,dz,step,events)
   if(hit){bad=true;break}
   if(finished&&i===20)break
   if(finished&&hypot(H.vx,H.vz)<.05)break
   if(jumped&&H.ground&&H.ground!==p){bad=true;break}
   if(H.y<a.y-.25||!jumped&&j>wait+140){bad=true;break}
 }
 if(!bad&&finished&&(H.ground===p||i===20)){
   let score=hypot(p.x-H.x,p.z-H.z)+wait*.001
   if(!best||score<best.score)best={score,m:M,h:H,path}
 }
 }
 if(best&&best.score<.52)break
 }
 assert(best,'No route found on floor '+(n+1)+' jump '+i)
 m=best.m;h=best.h;inputs.push(best.path)
 }
 console.log('Floor',n+1,'phase',phase,inputs.length,'jumps OK')
 return inputs
}

const replay=Array.from({length:5},(_,i)=>trial(i))
if(process.argv.includes('--phases'))for(let i=0;i<5;i++)for(let ph of [.57,1.36,2.4,3.8])trial(i,ph)
if(process.env.REPLAY){
 const fs=await import('node:fs')
 fs.writeFileSync(process.env.REPLAY,JSON.stringify(replay))
}
// Exercise live cycles separately from the traversal with frozen hazards.
let count=0
for(let n=0;n<5;n++){
 const map=room(n)
 assert.equal(map.route.length,21)
 for(const p of map.route.filter(p=>p.trap)){
   let warned=false,active=false,restored=false,recover=false; p.until=20
   for(let j=1;j<=1400;j++){
     animate(p,j*step,true,true)
     if(p.warning)warned=true
     let hit=danger(p,{x:p.x,y:p.y,z:p.z})
     if(warned&&(!p.on||hit))active=true
     if(active&&p.recover)recover=true
     if(recover&&p.stage==='idle'&&p.on){restored=true;break}
   }
   assert(restored,'missing phase '+p.trap)
   p.silenced=18;animate(p,14,false)
   assert(p.on&&!p.hot&&!p.warning)
   count++
 }
 const h=spawn(map)
 h.x=0;h.z=-5;h.y=map.y-2.7;h.vy=9
 for(let j=0;j<20;j++)move(map,h,0,0,step)
 assert(h.y+1.96<=map.y-.35+.001)
 const wall=boom(map.blocks,{x:0,y:2,z:-5},{x:0,y:1,z:0},40)
 assert(Math.abs(wall-(map.y-2-.35-.14))<1e-6)
 for(let p of map.route.filter(p=>['gear','orbit','slide','planet','book','pot','lamp'].includes(p.kind))){
   let h=spawn(map);p.silenced=20
   Object.assign(h,{x:p.x+.3,z:p.z,y:p.y,ground:p,last:p.i})
   for(let j=0;j<200;j++)move(map,h,0,0,step)
   assert.equal(h.ground,p)
   assert(Math.abs(Math.hypot(h.x-p.x,h.z-p.z)-.3)<.001)
 }
}
console.log(count,'hazards: warning, active, reset and freeze')
const lounge=room(0),h=spawn(lounge)
for(let j=0;j<300;j++)move(lounge,h,0,-1,step)
assert(!inside(lounge.route[1],h.x,h.z,.29))
assert.equal(h.y,0)
assert(boom(lounge.blocks,{x:-12,y:.65,z:11.85},{x:0,y:0,z:-1},6)<3.5)
const lab=room(2),mage=spawn(lab),ledge=lab.route[9]
Object.assign(mage,{x:ledge.x,y:ledge.y,z:ledge.z,ground:ledge,last:9})
move(lab,mage,0,0,step)
assert(mage.boost>0)
const roof=room(5),j=spawn(roof)
for(let i=0;i<600;i++)move(roof,j,0,1,step)
assert(j.z<12&&j.y===0)
console.log('Platform transport, camera, ceilings, chair, potion and roof OK')
for(let n=0;n<5;n++){
 const m=room(n)
 let gaps=[]
 for(const p of m.route.slice(2)){
   const a=m.route[p.i-1],dx=Math.abs(a.x-p.x),dz=Math.abs(a.z-p.z)
   const gap=hypot(Math.max(0,dx-(a.round?0:a.w/2)-(p.round?0:p.w/2)),Math.max(0,dz-(a.round?0:a.d/2)-(p.round?0:p.d/2)))-(a.round?a.w/2:0)-(p.round?p.w/2:0)
   gaps.push(100*gap/range(p.y-a.y,p.y-a.y>2))
 }
 const mean=gaps.reduce((a,b)=>a+b)/gaps.length
 assert(Math.round(mean)>=[50,60,70,80,85][n])
 assert(Math.max(...gaps)<96)
 console.log('Mean clear gap %',Math.round(mean))
 for(const p of m.route.filter(p=>p.arcane)){
   animate(p,.8,false);assert(!p.on)
   activate(p,1);animate(p,1.01,false);assert(p.on)
   animate(p,8,false);assert(!p.on)
 }
 // Fall onto a previously visited object and then the floor.
 let a=m.route[2],f=spawn(m)
 Object.assign(f,{x:a.x,y:a.y+6,z:a.z,last:7,ground:null,grace:0})
 for(let i=0;i<110;i++)move(m,f,0,0,step)
 assert.equal(f.ground,a);assert.equal(f.last,2)
 f.x=-6;f.z=-5
 for(let i=0;i<120;i++)move(m,f,0,0,step)
 assert.equal(f.y,0);assert.equal(f.last,0);assert.equal(f.x,-6)
 for(let p of m.route.filter(p=>p.trap==='break')){
   animate(p,1,true);animate(p,2.7,true);assert(!p.on)
   assert(room(n).route[p.i].on)
 }
}
function coast(p){
 let m=room(2),f=spawn(m)
 Object.assign(f,{x:p.x,y:p.y,z:p.z,last:p.i,ground:m.route[p.i],vx:3})
 for(let j=0;j<20;j++)move(m,f,0,0,step)
 return f.vx
}
assert(coast(lab.route[7])>coast(lab.route[6]))
console.log('Spell activation, lower landings, reset and grip OK')
function launch(v){
 const m=room(0),j=spawn(m)
 Object.assign(j,{x:4,z:0,buffer:.18,vx:v})
 do move(m,j,1,0,step);while(j.vy>0||j.y>1)
 return j.x-4
}
assert(launch(0)<2.2)
assert(Math.abs(launch(5.45)-range(1))<.001)
for(let n=0;n<5;n++){
 const m=room(n)
 // The next-but-one support is out of ordinary jumping range even at
 // the corners. The boosted launch is only available from the potion pipe.
 for(let i=1;i<19;i++){
   let a=m.route[i],b=m.route[i+2]
   const clear=hypot(Math.max(0,Math.abs(a.x-b.x)-(a.w+b.w)/2),Math.max(0,Math.abs(a.z-b.z)-(a.d+b.d)/2))
   assert(clear>range(b.y-a.y,n===2&&i===9)+.45)
 }
 for(let p of m.route.filter(p=>p.trap&&!p.arcane&&p.trap!=='break')){
   activate(p,4);animate(p,6.61,false,true)
   assert(p.warning&&!p.hot)
 }
}
console.log('Run-up, skipped jumps and post-freeze warning OK')

// A neutral developer axis must hover, whereas omitting it restores gravity.
for(let n=0;n<6;n++){
 const map=room(n),h=spawn(map)
 const fly=(axis,ticks)=>{for(let i=0;i<ticks;i++)move(map,h,0,0,step,undefined,axis)}
 h.buffer=.18
 fly(1,60)
 assert(Math.abs(h.y-3.5)<.001)
 const top=h.y
 fly(0,120)
 assert.equal(h.y,top)
 fly(-1,30)
 assert(Math.abs(h.y-1.75)<.001)
 fly(null,70)
 assert.equal(h.ground,map.route[0])
 assert.equal(h.y,0)
 h.x=4;h.z=0
 fly(1,570)
 assert(n===5?h.y===12:Math.abs(h.y-(map.y-.35-HEIGHT))<.001)
 fly(-1,600)
 assert.equal(h.y,0)
}
console.log('Flight, hover, ceiling, descent and gravity OK')
