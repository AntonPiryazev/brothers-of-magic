import {trapFor} from './difficulty.js?v=11'
// Save only the event state at checkpoints. Rebuild meshes and collisions on entry.
const {hypot,sin,cos,min,max,PI}=Math
export const spells=['Левитация','Заморозка','Рывок','Купол']
export const recharge=[1.25,3,0,4.5]
export const subtitles=[
 'Ну что, Джон? Посмотрим, как ты прыгаешь!',
 'Посмотрим, как ты выберешься из моей маленькой книжной бури!',
 'Добавим немного огонька! Надеюсь, ты умеешь плавать!',
 'Кто сказал, что звёзды сегодня на твоей стороне?',
 'Достаточно игр! Похороню тебя под твоей собственной крышей!'
]
export const scenes=[0,0,0,0,0]
export const lore=[
 ['Пятно на потолке','Когда Фред впервые поднял чайник в воздух, Джон забыл закрыть крышку. С тех пор над столом цветёт крошечный чайный куст. Часы уверяют, что он отстаёт от весны ровно на семь минут.'],
 ['Имя в переплёте','На полях старого букваря два десятка раз выведено одно имя — Дрызд. Рядом другой рукой приписано «Вернись домой, ученик. Книги ещё помнят тебя».'],
 ['Светлячки в банке','Изумрудное зелье светится от смеха крошечных огневиков. Если выпустить их на волю, они укажут дорогу к ближайшему тайнику. Только не щекочи их рядом с открытым котлом.'],
 ['Погасшая орбита','Пожиратель начал с малых звёзд. Никто не замечал их исчезновения, пока однажды маяк на севере не зажёгся посреди дня. Фред всё ещё ищет потерянное созвездие.'],
 ['Два ключа','Старый мастер выковал два ключа из осколка одной кометы. Джону достался тот, что открывает путь вверх. Ключ Фреда поворачивается в другую сторону. Вместе они отпирают дверь, которой нет на карте.']
]
export const clamp01=v=>max(0,min(1,v))
export function prepare(m){
 if(m.roof)return m
 const {n,route:r,mode}=m
 const q=m.quest={cool:[0,0,0,0],shield:0,dash:0,spent:false,barrier:false,absorb:-5,
   tasks:n===1?mode.books:n===2?mode.valves:[],done:[],planets:[...mode.planets],seal:mode.seal,rank:mode.id,aligned:false,corrected:{},
   keys:0,event:-1,scene:0,clock:0,peak:0,lost:{},dispersion:0,rebuilt:0,leak:null,level:-1,bridge:-1,cast:-5,fx:0,loot:-5}
 if(n===1){
   const lip=r[20]
   lip.on=false
   m.vortex={x:lip.x,y:lip.y+4,z:lip.z,w:lip.w,d:lip.d,h:5,on:true}
   m.blocks.push(m.vortex)
 }
 for(let p of r.slice(1,-1)){
   if(n===2&&[4,8].includes(p.i))p.trap='steam'
   if(n===4&&p.i===18)p.trap='fire'
   if(n===3&&p.i===11)p.trap='magic'
   p.trap=trapFor(mode,n,p.i,p.trap)
   if(n===1&&p.i===[-1,15,15,19][mode.id])p.trap='fly'
   p.drift=mode.id>=2&&p.i===[6,13,16,17,13][n]
   if(p.arcane){p.arcane=false;p.on=true}
   p.gate=q.tasks.includes(p.i-1)
   p.lift=(n===0&&mode.lift.includes(p.i))||(n===4&&p.i===4)
   p.ice=n===2&&p.i===7
   p.ward=(n===3&&p.i===16)||(n===4&&p.i===9)
   p.bridge=n===0&&p.i===12
   p.locked=(n===1&&p.i===10)||(n===3&&[13,14].includes(p.i))||(n===4&&p.i===14)
   p.long=n>=2&&(p.i===(n===2?18:8)||mode.id===3&&p.i=== (n===2?14:18))
   p.charge=p.cooling=p.progress=0
   p.frozen=0;p.stopped=0
   if(p.long){
     // Move the opposite banks apart, leaving a runway on each side.
     let before=r[p.i-1]
     for(let [b,v] of [[before,mode.id===0?-.46:-.55],[p,mode.id===0?1.02:mode.id===1?1.12:.94]]){
       b.x=b.X+=v*cos(p.a);b.z=b.Z-=v*sin(p.a)
     }
   }
   if(p.lift){p.low=p.Y-(p.i===2?1.18:2.46);p.y=p.low}
   if(p.bridge||p.locked||p.gate||p.lift||p.ice||p.ward)p.on=false
   if(p.back)p.back.on=p.on
 }
 // Optional stepping stones keep the same quest indices and cannot unlock gates.
 m.helpers=[]
 if(mode.id===0)for(let i of [5,16]){
   const a=r[i],b=r[i+1],kind=['books','book','duct','gear','plank'][n]
   const helper={kind,x:(a.X+b.X)/2,z:(a.Z+b.Z)/2,y:(a.Y+b.Y)/2,
     w:1.55,d:1.55,width:1.55,length:1.55,h:.37,on:true,a:0,round:kind==='gear',helper:true}
   m.blocks.push(helper);m.helpers.push(helper)
 }
 // The alcove is reached from the fourth landing. It never advances the spiral.
 const origin=r[4]
 q.branch=[1,2].map(j=>{
   let b={bonus:j,x:origin.x+j*4.25,z:origin.z+(j===1?.89:0),y:origin.Y+j*.81,
     w:j===1?1.88:2.68,d:j===1?1.84:2.58,h:.32,on:true}
   if(j===2&&[0,1,4].includes(n)){b.lift=true;b.Y=b.y;b.low=b.y-2.25;b.y=b.low;b.on=false}
   m.blocks.push(b);return b
 })
 return m
}
export function ready(m,h,k){
 const q=m.quest
 return q&&k<=m.n&&q.cool[k]<=h.time&&(k!==2||(!q.spent&&!h.ground&&h.y>0))
}
export function castPower(m,h,k,dx=0,dz=0){
 const q=m.quest,t=h.time
 if(!q||k>m.n)return 'Это заклинание пока закрыто'
 if(!ready(m,h,k))return k===2?'Рывок доступен один раз в воздухе':'Заклинание восстанавливается'
 let next=m.route[h.last+1],here=h.ground
 let msg=''
 if(m.n===4&&here?.i===12&&q.keys<q.seal.length&&k!==2){
   if(k!==q.seal[q.keys])return 'Механизм ждёт другое заклинание'
   q.keys++;q.focus=12
   msg=q.keys===q.seal.length?'Печать снята!':'Печать  '+q.keys+' / '+q.seal.length
   if(k===3)q.shield=t+2.55*m.mode.duration
 }else if(k===0){
   const b=here?.bonus===1?q.branch[1]:next
   if(!b?.lift||b.raised!=null||hypot(b.x-h.x,b.z-h.z)>7.1)return 'Подойди к предмету с золотыми перьями'
   b.raised=t;q.focus=b.bonus?-1:b.i
   msg='Левитация'
 }else if(k===1){
   const b=[next,here].find(p=>p&&p.frozen<=t&&p.trap!=='break'&&
     (p.ice||p.trap||['lamp','book','slide','pot','planet','gear','orbit'].includes(p.kind))&&hypot(h.x-p.x,h.z-p.z)<7.3)
   if(!b)return 'Рядом нет цели для заморозки'
   b.frozen=t+4.4*m.mode.duration;b.silenced=b.frozen;b.trigger=0;q.focus=b.i
   msg=b.ice?'Лёд · '+(4.4*m.mode.duration-.2).toFixed(1)+' с':'Заморозка'
 }else if(k===2){
   const len=hypot(dx,dz)
   q.dx=len>.15?dx/len:-sin(h.dir);q.dz=len>.15?dz/len:-cos(h.dir)
   q.spent=true;q.dash=m.mode.id===0?.224:.205
 }else{
   q.shield=t+2.55*m.mode.duration
   msg='Купол поднят'
 }
 q.cool[k]=t+recharge[k]*m.mode.cool;q.cast=t;q.fx=k
 return msg
}
export function interact(m,h){
 const q=m.quest,i=h.ground?.i
 if(!q)return
 if(h.ground?.bonus===2)return 'scroll'
 if(q.tasks.includes(i)&&!q.done.includes(i)){
   q.done.push(i)
   return m.n===1?'book':'valve'
 }
 if(m.n===3&&[9,10,11,12].includes(i)&&!q.aligned)return 'orbit'
}
export function turnPlanet(q,i){
 const before=q.planets.slice()
 q.planets[i]=(q.planets[i]+1)%4
 if(q.rank>=2&&i<2)q.planets[i+1]=(q.planets[i+1]+(q.rank===3?1:2))%4
 q.planets.forEach((value,k)=>{if(!value&&before[k])q.corrected[k]=q.clock})
 q.aligned=q.planets.every(x=>x===0)
 if(!q.aligned)q.rebuilt=0
 return q.aligned
}
export function effectiveTime(p,t,dt){
 if(t<p.frozen)p.stopped+=dt
 return t-p.stopped
}
export function beginEvent(m,h){
 if(!m.quest||m.quest.event>=0)return
 m.quest.event=h.time
}
// Negative time is the warning period. The clock stays disarmed through
// the cutscene and the first valve lesson, including an indefinite pause.
export function armFlood(q){
 if(q.leak===null&&q.event>=0&&!q.scene)q.leak=-5
}
export const inflow=q=>[1,.61,.23,0][q.done.length]
export const atticStage=q=>Math.min(4,1+Math.floor(q.peak/5))
export function questTick(m,h,dt,event){
 const q=m.quest,t=h.time
 if(!q)return
 if(h.ground){q.spent=false;q.dash=0}
 if(q.event<0&&h.last>=scenes[m.n]){beginEvent(m,h);event('scene')}
 if(q.scene)return
 q.clock=t
 if(m.n===0&&h.last>=11&&q.bridge<0){q.bridge=t;event('collapse')}
 if(m.n===1){
   if(q.done.length===3)q.dispersion=min(1,q.dispersion+dt/1.65)
   m.route[20].on=q.dispersion>=1
   m.vortex.on=!m.route[20].on
 }
 if(m.n===2&&q.leak!==null){
   const was=q.leak
   q.leak+=dt
   if(was<0&&q.leak>=0)event('spill')
   const rate=inflow(q)
   if(!rate)q.level=max(-1,q.level-dt*1.25)
   else if(q.leak>=1.8)q.level=min(m.y+.25,max(0,q.level)+dt*.155*m.mode.event*rate)
   if(h.y<q.level-.07&&h.immune<=0)event('flood')
 }
 if(m.n===3&&q.aligned&&q.rebuilt<1){
   q.rebuilt=min(1,q.rebuilt+dt/1.85)
   if(q.rebuilt===1)event('restored')
 }
 // A dash over a locked landing must not bypass the floor objective.
 if(m.n===2)m.route[20].on=q.done.length===q.tasks.length
 if(m.n===3)m.route[20].on=q.rebuilt===1
 if(m.n===4)m.route[20].on=q.keys===q.seal.length
 if(m.n===4&&h.ground?.i===h.last){
   const old=atticStage(q)
   q.peak=max(q.peak,h.last)
   if(old!==atticStage(q))event('crumble')
   // A retreat reopens the return path. No unvisited landing is timed.
   for(const i of [5,7,11,13,15,16,17]){
     if(h.last<=i+1)delete q.lost[i]
     else if(q.peak>=10&&h.last>=i+2&&q.lost[i]==null)q.lost[i]=t
   }
 }
 let b=q.branch[1]
 if(b.lift&&b.raised!=null)lift(b,t)
}
function lift(p,t){
 const u=clamp01((t-p.raised)/1.08)
 p.y=p.low+(p.Y-p.low)*u*u*(3-2*u)
 p.on=u>=.99
}
export function questPlatform(m,h,p,dt){
 const q=m.quest,t=h.time
 if(!q)return
 if(p.lift){
   if(p.raised==null){p.on=false;p.y=p.low}
   else lift(p,t)
 }
 if(p.gate&&!q.done.includes(p.i-1))p.on=false
 if(p.ice)p.on=t<p.frozen-.001&&p.frozen-t<4.4*m.mode.duration-.2&&q.done.includes(6)
 if(p.bridge)p.on=q.bridge>=0&&(t-q.bridge)*m.mode.event>=1.8
 if(p.locked&&!(m.n===1?q.done.length===q.tasks.length:m.n===3?q.rebuilt>=1:q.keys===q.seal.length))p.on=false
 if(p.ward){
   if(!q.barrier&&q.shield>t&&hypot(h.x-p.x,h.z-p.z)<3.05){
     q.barrier=true;q.absorb=t
   }
   p.on=q.barrier
 }
 if(m.n===2&&p.trap==='steam'&&p.i!==4&&q.done.includes(p.i===3?2:p.i===8?6:12)){p.hot=p.warning=false;p.stage="idle"}
 if(m.n===1&&q.event>=0&&p.kind==='book'){
   p.x+=.24*(1-q.dispersion)*sin((t-p.stopped)*m.mode.event*2.1+p.i)
   p.z+=.24*(1-q.dispersion)*cos((t-p.stopped)*m.mode.event*2.1+p.i)
 }
 if(m.n===3&&q.event>=0){
   if(!q.aligned&&p.i===1)q.spin=(q.spin||0)+dt*m.mode.event
   if(p.kind==='orbit'||p.kind==='gear')p.turn+=(p.kind==='gear'?-1:1)*((p.spin||0))
   if(!q.aligned&&t>=p.frozen&&(p.kind==='gear'||p.kind==='orbit'))p.spin=(p.spin||0)+dt*m.mode.event*(1.07+.45*sin(t*2.7))
   if(p.kind==='planet'){
     const amp=q.aligned?max(0,(q.fade??0)-t):1
     p.x+=(m.mode.id?.34:.17)*amp*sin(3*m.mode.event*(t-p.stopped)+p.i)
     p.z+=(m.mode.id?.36:.18)*amp*cos(2.4*m.mode.event*(t-p.stopped)+p.i)
   }
 }
 if(m.n===4){
   p.falling=0
   if(q.lost[p.i]!=null){
     const u=(t-q.lost[p.i])*m.mode.event
     if(u<1){p.warning=true;p.charge=u}
     else {p.on=false;p.hot=p.warning=false;p.falling=u<3?u-1:0}
   }
 }
 if(p.back){p.back.on=p.on;p.back.y=p.y+p.back.h}
}
export function repel(m,h,trap){
 let q=m.quest
 if(!q||q.shield<=h.time||!['fire','ray','wall','magic'].includes(trap))return false
 if(h.time-q.absorb>.24)q.absorb=h.time
 return true
}
