import assert from 'node:assert/strict'
import {lessons,Training,message,pausesGame,optionalLesson} from './lessons.js'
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
const paused=['walk','lift','spell','book','valve','pool','potion','dash','shield','orbit','seal']
assert.deepEqual(Object.keys(lessons).filter(pausesGame),paused)
assert.equal(message('walk',true).text,'Привет, Джон! Я Огонёк! Я помогу тебе добраться до крыши. Пойди к креслу!')
for(const mode of modes){
 // A save from before the change can contain a retired lesson in progress.
 for(const key of ['jump','run','camera','break','blink','ice','slick','wind','secret','boss']){
   const old=new Training({seen:['walk',key],practice:{key,at:0,floor:0,rank:mode.id}})
   const room0=prepare(room(0,mode))
   old.bind(room0,spawn(room0))
   assert.equal(old.pending,null)
   assert.ok(!old.lesson())
   old.acknowledge(key)
   assert.ok(!old.pending)
 }
 // After first encounters, re-entering any storey must not block play again.
 const returning=new Training({seen:paused})
 for(let n=0;n<=5;n++){
   const map=prepare(room(n,mode)),hero=spawn(map)
   returning.bind(map,hero)
   for(const g of [...map.route,...(map.quest?.branch||[])]){
     Object.assign(hero,{ground:g,last:g.i??4,x:g.x,y:g.y,z:g.z})
     const id=returning.lesson()
     assert.ok(!id||optionalLesson(id),mode.name+' '+n+' '+g.i+' '+id)
   }
 }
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
 assert.ok(!guide.lesson())
 assert.equal(guide.pending,null)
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
 assert.ok(guide.complete('jump'))
 assert.equal(guide.misses.size,0)
 assert.equal(guide.lesson(false),'lift')
 guide.acknowledge('lift')
 const unfinished=new Training(guide.state)
 unfinished.bind(first.m,h)
 assert.equal(unfinished.pending.key,'lift')
 assert.equal(unfinished.lesson(),undefined)
 castPower(first.m,h,0)
 assert.equal(guide.essential().key,'raising')
 guide.complete('lift')
 first.stand(2)
 assert.ok(!guide.lesson())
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
 assert.ok(!guide.lesson(false))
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
 assert.ok(!guide.lesson(false))
 assert.ok(guide.complete('boss'))
 setup(5)
 assert.ok(!guide.lesson())
 console.log(mode.name,'— маршрут, обучение, повторные попытки, магия и сохранение проверены')
}
