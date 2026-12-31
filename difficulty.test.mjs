import assert from 'node:assert/strict'
import {modes,anchor,bossHealth,volley,fredStep,rests} from './difficulty.js'
import {room,spawn,animate,step} from './climb.js'
import {turnPlanet,prepare,castPower,ready} from './quest.js'
import {save,readSave} from './journey.js'

const data=new Map()
globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
for(const mode of modes){
 let warnings=0
 const id=mode.id
 assert.deepEqual([0,1,2,3,4,5].map(i=>anchor(mode,i)),id===3?[0,0,2,2,4,5]:[0,1,2,3,4,5])
 for(let n=0;n<6;n++){
   save(mode,0,{floor:n,stop:0})
   assert.deepEqual(readSave(),{rank:id,level:0,point:{floor:n,stop:0}})
   const m=prepare(room(n,mode)),h=spawn(m)
   assert.equal(h.life,[6,5,3,2][id])
   if(m.roof)continue
   assert.equal(m.helpers.length,id?0:2)
   assert.equal(rests[n].length,3)
   const q=m.quest
   if(n===1||n===2)assert.equal(q.tasks.length,id+2)
   if(n===3){
     // All 64 arrangements, including incorrect player inputs, must be solvable.
     for(let state=0;state<64;state++){
       q.planets=[state%4,(state>>2)%4,state>>4]
       for(let j=0;j<3;j++)for(let k=0;k<4&&q.planets[j];k++)turnPlanet(q,j)
       assert.deepEqual(q.planets,[0,0,0])
     }
   }
   if(n===4){
     h.ground=m.route[12]
     for(let k of q.seal){
       const count=q.keys
       castPower(m,h,k===0?1:0)
       assert.equal(q.keys,count)
       h.time=Math.max(h.time,q.cool[k])
       assert(ready(m,h,k));castPower(m,h,k)
       assert.equal(q.keys,count+1)
     }
   }
   for(const p of m.route.filter(p=>p.trap)){
     let warned=0,hit=false,restored=false
     for(let j=1;j<2000;j++){
       animate(p,step*j,true,true)
       if(p.warning)warned++
       if(warned>=60&&p.hot)hit=true
       if(hit&&p.recover){restored=true;break}
     }
     assert(restored,mode.name+' '+n+' '+p.i+' '+p.trap)
     warnings++
   }
 }
 for(const level of [0,1]){
   assert.equal(bossHealth(mode,level),[[5,6,8,9],[8,10,13,15]][level][id])
   for(let j=0;j<4;j++)assert(volley(mode,level,j).includes(0))
 }
 for(let i=1;i<10;i++){
   const a=fredStep(mode,i-1),b=fredStep(mode,i)
   const gap=(key,width)=>Math.max(0,Math.abs(a[key]-b[key])-(a[width]+b[width])/2)
   assert(Math.hypot(gap('x','w'),gap('z','d'))<6)
 }
 save(mode,1,10)
 assert.deepEqual(readSave(),{rank:id,level:1,point:10})
 console.log(mode.name,warnings,'warnings, puzzles, health, saves, volleys OK')
}
