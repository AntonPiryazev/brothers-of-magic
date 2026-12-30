import {room,move,spawn,step,animate,inside,danger,boom,clamp} from './climb.js'
import assert from 'node:assert/strict'
for(let n=0;n<5;n++){
 let count=0
 for(let run=0;run<10;run++){
 const map=room(n),h=spawn(map)
 h.time=run*.6
 let done=false
 function event(e,p){
   if(e==='exit')done=true
   if(e==='fall')throw Error(JSON.stringify({n,run,h,p:map.route[h.last+1]}))
 }
 for(let i=1;i<=20;i++){
   let p=map.route[i],a=map.route[i-1]
   if(p.trap)p.silenced=h.time+3
   const dest=i===20?{x:-8.5,z:8.5}:p
   h.buffer=.17
   for(let j=0;j<170;j++){
     let x=dest.x-h.x,z=dest.z-h.z,r=Math.max(.08,Math.hypot(x,z))
     move(map,h,x/r,z/r,step,event)
     if(done||h.ground===p)break
     if(j===169)throw Error(JSON.stringify({n,run,i,x:h.x,y:h.y,z:h.z,g:h.ground?.i,dx:x,dz:z,ty:p.y}))
   }
   count++
 }
 assert(done)
 }
 console.log(n,count,'successful jumps')
}

// Exercise live cycles separately from the traversal with frozen hazards.
let count=0
for(let n=0;n<5;n++){
 const map=room(n)
 assert.equal(map.route.length,21)
 for(const p of map.route.filter(p=>p.trap)){
   let warned=false,active=false,restored=false
   for(let j=1;j<=1400;j++){
     animate(p,j*step,true)
     if(p.warning)warned=true
     let hit=danger(p,{x:p.x,y:p.y,z:p.z})
     if(warned&&(!p.on||hit))active=true
     if(active&&p.on&&!p.hot){restored=true;break}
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
 for(let p of map.route.filter(p=>['gear','orbit','slide','planet','book','pot'].includes(p.kind))){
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
assert(boom(lounge.blocks,{x:-8.5,y:.65,z:8.5},{x:0,y:0,z:-1},6)<2)
const lab=room(2),mage=spawn(lab),ledge=lab.route[9]
Object.assign(mage,{x:ledge.x,y:ledge.y,z:ledge.z,ground:ledge,last:9})
move(lab,mage,0,0,step)
assert(mage.boost>0)
const roof=room(5),j=spawn(roof)
for(let i=0;i<600;i++)move(roof,j,0,1,step)
assert(j.z<12&&j.y===0)
console.log('Platform transport, camera, ceilings, chair, potion and roof OK')
