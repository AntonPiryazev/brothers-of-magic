import {modes,rests,snapshot,recover} from './difficulty.js'
const profile=modes[Number(process.env.RANK??1)]
import {armFlood,prepare,interact,turnPlanet,castPower,repel,ready} from './quest.js'
import {room,move,spawn,step,range,inside,animate,boom,danger,targetFor,activate} from './climb.js'
import assert from 'node:assert/strict'
const {hypot}=Math
// Search take-off points and wait times from each actual landing. No
// teleports or per-jump respawns. Keep the successful input sequence.

function trial(n,phase=0,secret=false){
 let m=prepare(room(n,profile)),h=spawn(m),inputs=[]
 h.time=phase
 if(n===2){m.quest.event=phase;armFlood(m.quest)}
 const stop=(M,i)=>i>20?M.quest.branch[i-21]:M.route[i]
 const order=secret?[1,2,3,4,21,22,21,4,5]:Array.from({length:20},(_,i)=>i+1)
 let from=0
 for(let i of order){
 let best,base=stop(m,from)
 for(let wait of [0,32,62,88,117,166,224,279,356,428,12,46,74,103,141,188,253,314,381,478]){
 if(n===4&&i===13)wait=Math.max(wait,profile.id===3?460:270)
 if(wait>120&&base.trap==='break')break
 for(let edge of [.14,.025,-.09,.32,.5,-.14]){
 let M=structuredClone(m),H={...h,ground:stop(M,from)},p=stop(M,i),a=H.ground,bad=false,hit=false,jumped=false,finished=false,path=[],cast=null
 let events=(e)=>{if(e==='flood'||e==='hit'||e==='fall')hit=true;if(e==='exit')finished=true}
 for(let j=0;j<960;j++){
   let x=p.x,z=p.z
   if(i===20){x=-11.75;z=12}
   else if(!jumped&&i<20){let b=structuredClone(p);animate(b,H.time+.73,false);x=b.x;z=b.z}
   let dx=x-H.x,dz=z-H.z,r=hypot(dx,dz)||.001
   dx/=r;dz/=r
   let actions=[],task=j===0&&interact(M,H)
   if(task==='scroll')task=null
   if(task==='orbit')for(let k=0;k<3;k++)while(M.quest.planets[k])turnPlanet(M.quest,k)
   if(!j&&p.lift&&p.raised==null)actions.push(0)
   if(!j&&(p.ice||profile.id>1&&task&&p.trap&&n===1))actions.push(1)
   if(!j&&(p.ward||p.trap==='magic'||(n===4&&p.trap==='fire')))actions.push(3)
   if(n===4&&i===13){
     const key=M.quest.seal[M.quest.keys]
     if(key!=null&&ready(M,H,key))actions.push(key)
   }
   if(p.long&&jumped&&!H.ground&&!M.quest.spent&&H.vy<4.8)actions.push(2)
   for(let k of actions)castPower(M,H,k,dx,dz)
   let fire=j===0&&from!==22&&(!!task||!!targetFor(M,H))
   if(j===0&&fire&&!task)cast=targetFor(M,H)
   if(j===34&&cast)activate(cast,H.time)
   if(j===wait&&wait>120&&p.ward&&ready(M,H,3)){castPower(M,H,3);actions.push(3)}
   let jump=false
   if(!jumped&&j>=wait){
     if((i===1?r<=(profile.id>1?4.12:3.55):!inside(a,H.x+dx*edge,H.z+dz*edge))){jump=true;H.buffer=.15;jumped=true}
   }
   if(jumped&&!finished&&(p.slick||a.bonus)&&r<(p.slick?1.53:.99)){dx=dz=0}
   if(j<wait||finished){dx=dz=0}
   if(jumped&&!finished&&H.ground===p)finished=true
   path.push([dx,dz,jump,fire,actions])
   move(M,H,dx,dz,step,events)
   if(hit){bad=true;break}
   if(finished&&i===20)break
   if(finished&&hypot(H.vx,H.vz)<.05)break
   if(jumped&&H.ground&&H.ground!==p){bad=true;break}
   if(H.y<Math.min(a.y,p.y)-.25||!jumped&&j>wait+140){bad=true;break}
 }
 if(!bad&&finished&&(H.ground===p||i===20)){
   let score=hypot(p.x-H.x,p.z-H.z)+wait*.001
   if(!best||score<best.score)best={score,m:M,h:H,path}
 }
 }
 if(best&&best.score<.52)break
 }
 assert(best,'No route found on floor '+(n+1)+' jump '+i)
 from=i;m=best.m;h=best.h;inputs.push(best.path)
 if(process.argv.includes('--recover')&&!profile.id&&rests[n].includes(i)){
   const saved=JSON.parse(JSON.stringify(snapshot(m,i)))
   m=prepare(room(n,profile));h=spawn(m);recover(m,h,saved)
   for(let j=0;j<20;j++)move(m,h,0,0,step)
   assert.equal(h.ground,m.route[i],'Lost checkpoint on '+n+' / '+i)
 }
 }
 console.log('Floor',n+1,'phase',phase,inputs.length,'jumps OK')
 return inputs
}

if(process.env.RANK){
 let failures=0, traces=[]
 for(let n=0;n<5;n++){
   if(process.env.FLOORS&&!process.env.FLOORS.includes(String(n+1)))continue
   for(const ph of process.argv.includes('--phases')?[0,.57,1.36,2.4,3.8]:[Number(process.env.PHASE||0)]){
     try{const path=trial(n,ph,!!process.env.SECRET);if(!ph)traces[n]=path}catch(e){console.error(profile.name,ph,e.message);failures++}
   }
 }
 if(process.env.REPLAY&&!failures)(await import('node:fs')).writeFileSync(process.env.REPLAY,JSON.stringify(traces))
 process.exit(failures?1:0)
}
const replay=Array.from({length:5},(_,i)=>trial(i))
const detours=Array.from({length:5},(_,n)=>trial(n,0,true))
if(process.argv.includes('--phases'))for(let i=0;i<5;i++)for(let ph of [.57,1.36,2.4,3.8])trial(i,ph)
if(process.env.REPLAY){
 const fs=await import('node:fs')
 fs.writeFileSync(process.env.REPLAY,JSON.stringify(replay))
 fs.writeFileSync(process.env.REPLAY+'.detours',JSON.stringify(detours))
}

// Check whether important state is actually consumed rather than just displayed.
for(let n=0;n<5;n++){
 let m=prepare(room(n)),h=spawn(m),q=m.quest
 for(let k=n+1;k<4;k++)assert(!ready(m,h,k))
 for(let i of q.tasks){
   h.ground=m.route[i]
   assert(!m.route[i+1].on)
   assert(interact(m,h));assert(!interact(m,h))
 }
 assert.equal(q.tasks.length,q.done.length)
 if(n>=2){
   const b=m.route.find(o=>o.long),a=m.route[b.i-1]
   const gap=hypot(Math.max(0,Math.abs(a.x-b.x)-(a.w+b.w)/2),Math.max(0,Math.abs(a.z-b.z)-(a.d+b.d)/2))
   assert(gap>range(b.y-a.y)+.5)
   h.ground=null;h.y=1
   castPower(m,h,2,1,0);assert(q.dash>0&&!ready(m,h,2));castPower(m,h,2,-1,0);assert.equal(q.dx,1)
   h.ground=m.route[0];h.y=0;move(m,h,0,0,step);assert(!q.spent)
 }
 if(n>=3){
   castPower(m,h,3)
   for(let trap of ['ray','wall','fire','magic'])assert(repel(m,h,trap))
   for(let trap of ['fall','break','wind','acid'])assert(!repel(m,h,trap))
   h.time+=3;assert(!repel(m,h,'ray'))
 }
 let clean=prepare(room(n))
 assert.equal(clean.quest.event,-1);assert.equal(clean.quest.done.length,0)
 assert(!clean.quest.keys&&!clean.quest.aligned&&!clean.quest.spent)
 assert(!clean.route.some(o=>o.raised!=null||o.falling||o.frozen))
}
for(let [n,i] of [[1,6],[1,8],[2,11],[3,4],[3,8],[3,10]]){
 let m=prepare(room(n)),h=spawn(m),p=m.route[i]
 h.x=p.x;h.y=p.y;h.z=p.z;h.last=i-1
 castPower(m,h,1)
 for(let j=0;j<2;j++)move(m,h,0,0,step)
 let pos=()=>[p.x,p.z,p.y,p.turn],frozen=pos()
 for(let j=0;j<480;j++)move(m,h,0,0,step)
 assert.deepEqual(pos(),frozen)
 for(let j=0;j<88;j++)move(m,h,0,0,step)
 assert.notDeepEqual(pos(),frozen)
}
for(let n=0;n<5;n++){
 let m=prepare(room(n)),h=spawn(m),q=m.quest,scenes=0,hits=0
 h.last=[11,5,5,3,14][n]
 const run=count=>{for(let j=0;j<count;j++)move(m,h,0,0,step,e=>{if(e==='scene')scenes++;if(e==='flood')hits++})}
 run(30)
 if(!n)assert(!m.route[12].on)
 run(720)
 assert.equal(scenes,1)
 if(!n)assert(m.route[12].on)
 if(n===2){
   assert.equal(q.level,-1);armFlood(q);run(599);assert.equal(q.level,-1)
   run(360);assert(q.level>0&&hits);q.done.push(2,6,12);run(180);assert(q.level<0)
 }
 if(n===4){assert(!m.route[15].falling);assert.equal(q.lost[15],undefined)}
}
console.log('Abilities, gates, events and recovery OK')
