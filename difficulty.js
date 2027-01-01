// The same profile is passed to the renderer, physics, puzzles and both encounters.
// Keep data serializable: route tests fork the entire simulation with structuredClone.
export const modes=['Ученик','Колдун','Магистр','Архимаг'].map((name,id)=>{
 const pick=(...values)=>values[id]
 return {
   name,id,hearts:pick(6,5,3,2),size:pick(1.25,1,.85,.7),
   tempo:pick(.7,1,1.25,1.5),event:pick(.7,1,1.2,1.4),
   damage:pick(.5,1,1.25,1.5),cool:pick(.7,1,1.25,1.5),duration:pick(1.38,1,.94,.88),
   seal:pick([0,3],[0,1,3],[1,0,3,0],[0,1,0,3,0]),
   books:[2,5,8],
   valves:[2,6,12],
   planets:pick([3,0,3],[1,3,2],[2,1,1],[1,2,1]),
   lift:pick([2,13],[2,5,13],[2,5,9,13],[2,5,9,13,16]),
   fred:pick([3,6,8],[2,3,6,8,9],[2,3,4,6,8,9],[1,2,3,4,6,7,8,9]),
   boss:{health:pick(.75,1,1.25,1.5),speed:pick(.77,1,1.13,1.25),interval:pick(1.48,1,.86,.75),
     windup:pick(.8,.55,.44,.36),opening:pick(1.8,1,.83,.66),combos:pick([1],[1],[1,3],[3,1,5,1])}
 }
})
export const bossHealth=(mode,level)=>Math.ceil((level?10:6)*mode.boss.health)
export function volley(mode,level,index){
 const seq=mode.boss.combos
 const count=level&&mode.id===1?3:seq[index%seq.length]
 return Array.from({length:count},(_,j)=>(j-(count-1)/2)*(count===5?.23:.35))
}
export function fredStep(mode,i){
 const track=[0,1,3,.6,-2,-3,0,2.6,1,-1.5]
 const x=track[i]*[.74,1,1.12,1.19][mode.id]
 const z=i?-5.25-(i-1)*4.65+(i%2===0?.34:-.34)*[.58,0,-.52,-.72][mode.id]:0
 return {x,z,y:-.91*i,w:i?(i===5?4.6:3.65)*mode.size:7,d:i?3.35*mode.size:6}
}
// Narrow selected ledges across the path; keep enough runway along the jump.
export function layout(mode,n,i,kind,corner,side,w,d,lateral){
 const a=mode.id, factor=mode.size
 if(a===1)return {w,d,lateral}
 const cross=[1.23,1,.86,.74][a],along=[1.23,1,.976,.957][a]
 const thin=['beam','plank','duct','gallery','shelf'].includes(kind)
 const round=['planet','pot','gear','orbit','lamp','barrel'].includes(kind)
 if(round)w=d=w*(a===0?1.22:a===2?.96:.935)
 else {
   w*=along
   d*=corner?along:thin?factor:cross
 }
 // Leave both ends of a dash, the potion jump and the moving landings room to brake.
 if(a>1&&n>=2&&[7,8,9,10,17,18].includes(i)){w+=.11;d+=.12}
 if(a>1&&n>=3)lateral*=.93
 if(a>1&&[5,6,9,10,14,15,16].includes(i)){w+=.18;d+=.14;lateral*=.85}
 if(a>1&&((n===2&&[10,11].includes(i))||(n===1&&[6,7].includes(i)))){w+=.14;d+=.14}
 if(a===0)lateral*=.56
 else if(!corner&&![1,2,4,6,7,8,9,10,11,17,18,19].includes(i)){
   lateral+=(i%2?1:-1)*(a===3?.28:.15)
 }
 return {w,d,lateral}
}
const harder=[
 {6:'fall',16:'broom'}, {4:'fly',13:'fly'}, {14:'swing',16:'flask'},
 {6:'ray',15:'ray'}, {3:'junk',18:'fire'}
]
const extreme=[
 {3:'fire',17:'break'}, {12:'wall',15:'blink',18:'break'}, {9:'steam',18:'acid'},
 {3:'ray',12:'ray',17:'break'}, {6:'break',18:'junk'}
]
export function trapFor(mode,n,i,base){
 if(mode.id===3&&n===1&&i===6)return undefined
 if(!mode.id&&[3,6,9,10,11,14,16,17,18].includes(i))return undefined
 return (mode.id===3&&extreme[n][i])||(mode.id>=2&&harder[n][i])||base
}
export const rests=[[4,10,14],[4,9,15],[4,9,14],[4,9,12],[4,9,14]]
export function anchor(mode,floor){
 return mode.id===3&&floor<5?floor-floor%2:floor
}
export function snapshot(m,i){
 const q=m.quest
 return {floor:m.n,stop:i,done:[...q.done],lift:m.route.filter(p=>p.raised!=null).map(p=>p.i),
   aligned:q.aligned,keys:q.keys,barrier:!!q.barrier,
   ...(m.n?{story:{clock:q.clock,level:q.level,leak:q.leak,planets:[...q.planets],
     rebuilt:q.rebuilt,corrected:{...q.corrected},fade:q.fade,dispersion:q.dispersion,peak:Math.max(i,q.peak),lost:{...q.lost}}}:{})}
}
export function recover(m,h,data){
 const q=m.quest,p=m.route[data.stop]
 q.done=q.tasks.filter(i=>data.done.includes(i))
 // Older apprentice checkpoints used two seals and two valves. A passed gate
 // counts as solved, even if its old checkpoint predates the third goal.
 if(m.n){
   const state=data.story
   q.event=0
   if(state){
     h.time=q.clock=state.clock
     q.level=state.level;q.leak=state.leak
     q.planets=[...state.planets];q.corrected={...state.corrected};q.fade=state.fade
     q.rebuilt=state.rebuilt;q.dispersion=state.dispersion
     q.peak=state.peak;q.lost={...state.lost}
   }else{
     q.done=q.tasks.filter(i=>i<data.stop||data.done.includes(i))
     q.peak=data.stop
     if(data.aligned)q.rebuilt=1
     if(q.done.length===3)q.dispersion=1
   }
   if(m.n===2&&q.level>=p.y)q.level=p.y-.25
 }
 q.aligned=!!data.aligned
 if(q.aligned)q.planets.fill(0)
 q.keys=data.keys;q.barrier=!!data.barrier
 for(const a of m.route)if(a.lift&&data.lift.includes(a.i)){a.raised=-3;a.on=true;a.y=a.Y}
 if(m.n===0&&p.i>=12){q.bridge=0;q.crash=true;h.time=3}
 if(m.n===2&&p.i===9)h.boost=5
 p.on=true
 Object.assign(h,{x:p.x,y:p.y,z:p.z,apex:p.y,last:p.i,ground:p,immune:2.5})
}
