import assert from 'node:assert/strict'
import {lessons,Training,message} from './lessons.js'
import {modes} from './difficulty.js'
import {room,spawn} from './climb.js'
import {prepare,interact,castPower} from './quest.js'
import {save,readSave} from './journey.js'
import {takes} from './sparkVoice.js'
import {statSync} from 'node:fs'

globalThis.localStorage={getItem(k){return this[k]},setItem(k,v){this[k]=v}}
for(const id of Object.keys(lessons))assert.equal(message(id,true).clip,id)
for(const [id,[file,start,len,text]] of Object.entries(takes)){
 assert.ok(text&&start>=0&&len>0,id)
 assert.ok(statSync('spark'+file+'.mp3').size/8000>=start+len-.04,id)
}
for(const mode of modes){
 const guide=new Training()
 function setup(n){
   const m=prepare(room(n,mode)),h=spawn(m)
   guide.bind(m,h)
   const stand=i=>{
     const g=m.route[i]
     Object.assign(h,{last:i,ground:g,x:g.x,y:g.y,z:g.z})
     guide.observe(false)
   }
   return {m,h,stand}
 }
 const first=setup(0)
 const h=first.h
 assert.equal(guide.lesson(),'walk')
 guide.acknowledge('walk')
 h.z-=.53
 guide.complete('walk')
 assert.equal(guide.lesson(),'jump')
 guide.acknowledge('jump')
 const unfinished=new Training(guide.state)
 unfinished.bind(first.m,h)
 assert.equal(unfinished.pending.key,'jump')
 assert.equal(unfinished.lesson(),undefined)
 for(let j=1;j<=5;j++){
   h.ground=null
   guide.observe(false)
   assert.equal(guide.lesson(),undefined)
   assert.equal(guide.failures,j-1)
   first.stand(0)
   assert.equal(guide.failures,j)
   if(j===3)assert.equal(guide.extra().key,'again')
   if(j===5)assert.equal(guide.extra().key,'detail')
 }
 h.ground=null
 guide.observe(false)
 first.stand(1)
 guide.complete('jump')
 assert.equal(guide.misses.size,0)
 assert.equal(guide.lesson(false),'lift')
 guide.acknowledge('lift')
 castPower(first.m,h,0)
 assert.equal(guide.essential().key,'raising')
 guide.complete('lift')
 first.stand(2)
 assert.equal(guide.lesson(),'run')
 save(mode,0,{floor:0,stop:0},guide.state)
 const loaded=new Training(readSave().training)
 assert.deepEqual(loaded.state,guide.state)
 loaded.bind(first.m,h)
 first.stand(0)
 assert.ok(!loaded.lesson())
 const b=setup(1)
 b.stand(mode.books[0])
 assert.equal(guide.lesson(),'book')
 assert.equal(guide.essential().keys,'cast')
 assert.equal(interact(b.m,b.h),'book')
 b.stand(6)
 assert.equal(guide.lesson(false),'ice')
 const lab=setup(2)
 lab.stand(6)
 assert.equal(guide.lesson(),'valve')
 interact(lab.m,lab.h)
 assert.equal(guide.lesson(false),'pool')
 lab.stand(17)
 assert.equal(guide.lesson(false),'dash')
 lab.h.ground=null
 assert.equal(guide.essential().keys,'3')
 const sky=setup(3)
 sky.stand(15)
 assert.equal(guide.lesson(false),'shield')
 sky.stand(9)
 assert.equal(guide.essential().key,'orbit')
 const loft=setup(4)
 loft.stand(12)
 assert.equal(guide.lesson(false),'seal')
 for(const k of mode.seal){
   loft.h.time+=8
   assert.equal(guide.essential().keys,String(k+1))
   castPower(loft.m,loft.h,k)
 }
 assert.equal(loft.m.quest.keys,mode.seal.length)
 loft.h.ground.warning=true
 loft.h.ground.trap='break'
 assert.equal(guide.danger().key,'break')
 setup(5)
 assert.equal(guide.lesson(false),'boss')
 guide.acknowledge('boss')
 setup(5)
 assert.ok(!guide.lesson())
 console.log(mode.name,'— маршрут, обучение, повторные попытки, магия и сохранение проверены')
}
