import assert from 'node:assert/strict'
import {modes,snapshot,recover} from './difficulty.js'
import {room,spawn,step,move,animate} from './climb.js'
import {prepare,beginEvent,armFlood,inflow,questTick,questPlatform,interact,turnPlanet,atticStage,castPower} from './quest.js'
import {Training} from './lessons.js'

function floor(n,mode){
 const m=prepare(room(n,mode)),h=spawn(m),q=m.quest
 const events=[]
 beginEvent(m,h)
 function wait(frames){
   for(let j=0;j<frames;j++){
     h.time+=step
     questTick(m,h,step,e=>events.push(e))
   }
 }
 function land(i){
   const p=m.route[i]
   Object.assign(h,{last:i,ground:p,x:p.x,y:p.y,z:p.z})
 }
 function checkSave(){
   const data=JSON.parse(JSON.stringify(snapshot(m,h.last)))
   const next=prepare(room(n,mode)),hero=spawn(next)
   recover(next,hero,data)
   assert.deepEqual(JSON.parse(JSON.stringify(snapshot(next,hero.last))),data)
   let restarted=false
   move(next,hero,0,0,step,e=>{if(e==='scene')restarted=true})
   assert(!restarted)
 }
 return {m,h,q,wait,land,checkSave,events}
}
for(const mode of modes){
 {
   const {m,q,h,land,wait,checkSave}=floor(1,mode)
   for(const i of q.tasks){
     wait(220)
     assert(m.vortex.on&&!m.route[20].on)
     land(i)
     assert.equal(interact(m,h),'book')
     assert(!interact(m,h))
     checkSave()
   }
   wait(190)
   assert(m.vortex.on&&!m.route[20].on)
   checkSave()
   wait(10)
   assert(!m.vortex.on&&m.route[20].on)
   checkSave()
 }
 {
   const {m,q,h,land,wait,events,checkSave}=floor(2,mode)
   const mentor=new Training()
   mentor.bind(m,h)
   q.scene=.8
   armFlood(q)
   assert.equal(q.leak,null)
   q.scene=0
   assert.equal(mentor.lesson(),'valve')
   wait(1200)
   assert.equal(q.leak,null)
   mentor.acknowledge('valve')
   armFlood(q)
   wait(599)
   assert(q.leak<0&&q.level<0&&!events.length)
   armFlood(q)
   wait(2)
   assert.deepEqual(events,['spill'])
   wait(210)
   assert(q.level<0)
   wait(10)
   assert(q.level>0)
   const rates=[]
   for(const i of q.tasks){
     land(i)
     const old=q.level
     wait(120)
     const gain=q.level-old
     assert(Math.abs(gain-.155*inflow(q)*mode.event)<1e-8)
     rates.push(gain)
     assert.equal(interact(m,h),'valve')
     assert(!interact(m,h))
     checkSave()
   }
   const peak=q.level
   wait(1)
   assert(q.level>0&&q.level<peak&&m.route[20].on)
   assert(rates[0]>rates[1]&&rates[1]>rates[2]&&rates[2]>0)
   wait(240)
   assert(q.level<0)
   assert.deepEqual(events,['spill'])
   mentor.bind(m,spawn(m))
   assert.notEqual(mentor.lesson(),'valve')
 }
 {
   const {m,h,q,land,wait,events,checkSave}=floor(3,mode)
   land(9)
   function bridgeClosed(){
     for(const p of m.route.slice(13,15)){
       animate(p,h.time,false)
       questPlatform(m,h,p,step)
       assert(!p.on)
     }
     assert(!m.route[20].on)
   }
   wait(120)
   bridgeClosed()
   for(let j=0;j<3;j++){
     while(q.planets[j])turnPlanet(q,j)
     checkSave()
   }
   wait(210)
   assert(q.aligned&&q.rebuilt>0&&q.rebuilt<1)
   bridgeClosed()
   checkSave()
   wait(240)
   assert.equal(q.rebuilt,1)
   assert.deepEqual(events,['restored'])
   assert(m.route[20].on)
   checkSave()
 }
 {
   const {m,h,q,land,wait,events,checkSave}=floor(4,mode)
   for(const i of [4,5,9,10,12,14,15,19]){
     land(i)
     wait(1500)
     assert.equal(atticStage(q),1+Math.floor(i/5))
     assert(Object.keys(q.lost).every(key=>Number(key)<i-1))
     if(i===12){
       assert(!m.route[20].on)
       for(const spell of q.seal){
         wait(960)
         castPower(m,h,spell)
         checkSave()
       }
     }
     checkSave()
   }
   assert.deepEqual(events,['crumble','crumble','crumble'])
   assert(m.route[20].on&&Object.keys(q.lost).length>0)
   land(4)
   wait(2)
   assert.equal(atticStage(q),4)
   assert.deepEqual(q.lost,{})
 }
 console.log(mode.name,'— преграды, таймеры и восстановление событий проверены')
}
