import {takes} from './sparkVoice.js?v=11'

// Controls inside one group are held together. A space separates ordered steps.
export const lessons={
 walk:['Первые шаги','Подойди к креслу','move','blue'],
 jump:['Прыжок','Шагни вперёд и прыгни на кресло','forward forward+jump','gold'],
 lift:['Левитация','Подними предмет с пером','1','magic'],
 run:['Прыжок с разбега','Разгонись и прыгни у края','forward forward+jump','gold'],
 camera:['Поворот камеры','Поверни камеру','turn','blue'],
 spell:['Обычное заклинание','Обезвредь ловушку','cast','gold'],
 ice:['Заморозка','Останови опору и прыгни','2 jump','magic'],
 book:['Книги с печатью','Зажги печать','cast','gold'],
 valve:['Вентили','Перекрой вентиль','cast','gold'],
 pool:['Ледяная переправа','Заморозь лужу и прыгни','2 jump','magic'],
 potion:['Зелье прыгучести','Прыгни с труб на котёл','forward+jump','gold'],
 dash:['Магический рывок','Прыгни и сделай рывок в воздухе','forward+jump 3','magic'],
 shield:['Защитный купол','Включи купол перед лучом','4 jump','magic'],
 orbit:['Парад планет','Открой звёздный замок','cast','gold'],
 seal:['Печать чердака','Сними печать по порядку','','magic'],
 boss:['Бой с Дрыздом','Двигайся и удерживай атаку','move+cast','red'],
 secret:['Тайники','Прочитай свиток','cast','gold'],
 slick:['Скользкие опоры','Тормози встречным движением','move','gold'],
 break:['Хрупкие доски','Доски трещат! Прыгай!','forward+jump','red'],
 blink:['Исчезающие полки','Дождись появления опоры','jump','red'],
 broom:['Живая метла','Пропусти метлу','cast','red'],
 door:['Дверца шкафа','Подожди, пока дверца закроется','cast','red'],
 fall:['Падающие предметы','Пережди обвал','cast','red'],
 fire:['Пламя','Дождись, пока погаснет огонь','cast','red'],
 fly:['Летающие книги','Пропусти летящую книгу','cast','red'],
 wall:['Магическая преграда','Сними барьер','cast','red'],
 steam:['Горячий пар','Дай пару рассеяться','cast','red'],
 flask:['Взрыв колбы','Пережди вспышку','cast','red'],
 acid:['Ядовитая лужа','Обезвредь ловушку','cast','red'],
 swing:['Подвесные котлы','Прыгай навстречу котлу','jump','gold'],
 bite:['Живой сундук','Дождись закрытия крышки','cast','red'],
 wind:['Порывы ветра','Пережди порыв ветра','cast','red'],
 ray:['Энергетический луч','Подними купол','4','red']
}
const hazard=k=>({junk:'fall',magic:'ray'}[k]||k)
const spells=['lift','ice','dash','shield']
// These variants all use the previously introduced wait-or-disarm mechanic.
const variants=new Set(['broom','door','fall','fire','fly','flask','acid','steam','swing','wall','ray','bite'])
export const optionalLesson=key=>variants.has(key)
// Only these introductions may stop the clock. Short cues share some of
// the old IDs with retired dialogs, so their text and controls stay intact.
const pauses=new Set(['walk','lift','spell','book','valve','pool','potion','dash','shield','orbit','seal'])
export const pausesGame=key=>pauses.has(key)
export const events=['bridge','vortex','flood','stars','storm']
export function message(key,full=false){
 const [,short,keys,tone]=lessons[key]
 return {key,text:full?takes[key][3]:short,keys,tone,clip:full?key:null}
}
export function line(key,tone='blue',keys=''){
 return {key,clip:key,text:takes[key][3],tone,keys}
}
const variations=[
 ['Тут нужен разбег! Прыгай у края.','Держи направление до приземления.'],
 ['Подожди, пока опора приблизится.','Прыгай, когда цель движется к тебе.'],
 ['Не спеши! Пережди вспышку.','Сначала дай ловушке сработать.']
]
export class Training {
 constructor(saved={}){
   const valid=arr=>Array.isArray(arr)?arr.filter(k=>Object.hasOwn(lessons,k)):[]
   this.seen=new Set(valid(saved.seen).filter(k=>pausesGame(k)||optionalLesson(k)))
   this.observed=new Set([...valid(saved.observed),...valid(saved.seen)].filter(k=>!pausesGame(k)&&!optionalLesson(k)))
   this.done=new Set(valid(saved.done))
   this.misses=new Map()
   const task=saved.practice
   if(task&&pausesGame(task.key)&&this.seen.has(task.key)&&!this.done.has(task.key)&&Number.isInteger(task.at))
     this.practice=task
 }
 get state(){return {seen:[...this.seen],done:[...this.done],observed:[...this.observed],...(this.practice?{practice:this.practice}:{})}}
 bind(m,h){
   this.m=m;this.h=h;this.attempt=null;this.pending=null;this.lastGround=h.ground
   this.shown=new Set();this.presentedAt=null;this.crossing=null
   if(this.practice?.floor===m.n&&this.practice.rank===m.mode.id)this.pending=this.practice
 }
 get target(){return this.m.route[this.h.last+1]}
 get spot(){return this.m.n+'-'+(this.h.last+1)}
 get failures(){return this.misses.get(this.spot)||0}
 get rank(){return this.m?.mode.id??1}
 // Keep first-success reactions independent of dialogs and reminders.
 watch(key){
   if(this.observed.has(key))return
   this.observed.add(key)
   this.presentedAt=this.spot
   if(['jump','run','break','blink','slick','wind'].includes(key))
     this.crossing={key,at:this.h.last}
 }
 acknowledge(key){
   if(!pausesGame(key))return
   this.seen.add(key)
   this.presentedAt=this.spot
   this.practice=this.pending={key,at:this.h.last,floor:this.m.n,rank:this.rank}
 }
 complete(key){
   const first=!this.done.has(key)
   if(this.pending?.key===key)this.pending=null
   if(this.practice?.key===key)this.practice=null
   if(!this.seen.has(key)&&!this.observed.has(key))return false
   this.done.add(key)
   return first
 }
 fail(){
   if(!this.attempt)return
   const {spot}=this.attempt
   this.misses.set(spot,(this.misses.get(spot)||0)+1)
   this.attempt=null
 }
 // Observe actual contact changes, including jumps back onto the same surface.
 observe(flight){
   const h=this.h,g=h.ground,before=this.lastGround
   this.lastGround=g
   if(this.m.roof||flight){this.attempt=null;return}
   if(before&&!g&&before.i!==undefined){
     this.attempt={spot:this.m.n+'-'+(before.i+1),from:before.i}
   }
   if(!g||!this.attempt)return
   this.presentedAt=null
   const {from,spot}=this.attempt
   if(g.bonus||g.helper){this.attempt=null;return}
   if(h.last>from){
     this.misses.delete(spot)
     this.attempt=null
     return 'success'
   }
   this.fail()
   return 'failed'
 }
 // First exposure takes precedence over optional chatter, never over a cutscene.
 lesson(extras=true){
   const {m,h,target:p}=this,q=m.quest,g=h.ground,i=g?.i
   if(!g)return
   const fresh=k=>k&&!this.seen.has(k)&&!this.observed.has(k)
   if(m.roof)return this.watch('boss')
   if(g.bonus===2)return !q.s?this.watch('secret'):undefined
   if(!p||i===undefined)return
   if(!m.n&&!i){
     if(fresh('walk'))return 'walk'
     if(fresh('jump')&&Math.hypot(p.x-h.x,p.z-h.z)<4.42)return this.watch('jump')
   }
   // No two consecutive popups on one landing. A newly unlocked gate is an exception.
   if(m.n===2&&q.event>=0&&!q.scene&&fresh('valve'))return 'valve'
   const task=m.n===1?'book':'valve'
   if(q.tasks.includes(i)&&!q.done.includes(i)&&fresh(task))return task
   if(m.n===3&&i>=9&&i<=12&&!q.aligned&&fresh('orbit'))return 'orbit'
   if(m.n===4&&i===12&&fresh('seal'))return 'seal'
   if(p.lift&&p.raised==null&&fresh('lift'))return 'lift'

   if(p.ice&&fresh('pool')&&p.frozen<=h.time&&q.done.includes(6))return 'pool'
   if(this.presentedAt===this.spot)return
   if(m.n===0&&i===2&&fresh('run'))return this.watch('run')
   if(m.n===0&&i===5&&fresh('camera'))return this.watch('camera')
   if(m.n===2&&i===9&&fresh('potion'))return 'potion'
   if(p.long&&fresh('dash'))return 'dash'
   if(m.n>=3&&(p.ward||['ray','magic'].includes(p.trap))&&fresh('shield'))return 'shield'
   if(m.n===1&&['slide','book','lamp'].includes(p.kind)&&(!p.gate||q.done.includes(i))&&fresh('ice'))return this.watch('ice')
   if(p.slick&&!p.ice&&fresh('slick'))return this.watch('slick')
   if(p.trap&&p.trap!=='break'&&fresh('spell')&&!p.gate&&!p.lift&&!p.ice)return 'spell'
   const risk=hazard(p.trap)
   if(!fresh(risk)||!lessons[risk]||p.silenced>h.time)return
   if(optionalLesson(risk))return extras&&this.rank<2?risk:undefined
   this.watch(risk)
 }
 essential(){
   const {m,h,target:p}=this,g=h.ground,i=g?.i,q=m.quest,t=h.time
   if(m.roof)return
   if(g?.bonus===2&&!q.s)return message('secret')
   if(g?.bonus===1&&q.branch[1].lift&&!q.branch[1].on)return q.branch[1].raised==null?message('lift'):{key:'raising',tone:'magic',text:'Тайник поднимается…'}
   if(!p||g?.bonus)return
   if(q.tasks.includes(i)&&!q.done.includes(i))return message(m.n===1?'book':'valve')
   if(m.n===3&&i>=9&&i<=12&&!q.aligned)return message('orbit')
   if(m.n===4&&i===12&&q.keys<q.seal.length){
     const key=q.seal[q.keys]
     return {key:'seal'+q.keys,tone:'magic',text:'Печать · '+(q.keys+1)+' из '+q.seal.length+' · '+lessons[spells[key]][0],keys:String(key+1)}
   }
   if(p.lift&&!p.on)return p.raised==null?message('lift'):{key:'raising',tone:'magic',text:'Подожди, пока опора поднимется'}
   if(p.ice&&!p.on)return p.frozen>t?{key:'freezing',tone:'magic',text:'Лёд застывает…'}:message('pool')
   if(p.ice&&p.on&&g)return {key:'cross',tone:'magic',text:'Прыгай на лёд!',keys:'forward+jump'}
   if(p.ward&&!q.barrier)return q.shield>t?{key:'through',tone:'gold',text:'Теперь прыгай сквозь луч!',keys:'forward+jump'}:message('shield')
   if(p.long&&!q.spent)return g?message('dash'):{key:'now',tone:'magic',text:'Сейчас! Рывок!',keys:'3'}
 }
 danger(){
   const {h,target:p,m}=this,g=h.ground
   if(m.roof)return
   if(g?.trap==='break'&&g.warning)return message('break')
   if(g?.ice&&g.frozen-h.time<1.6)return {key:'thaw',text:'Лёд тает! Прыгай!',keys:'forward+jump',tone:'red'}
   if(g?.warning&&g.trap&&g.trap!=='blink')return {key:'near',tone:'red',text:'Ловушка под ногами! Уходи!',keys:'move'}
   if(g?.warning&&g.trap==='blink')return {key:'vanish',text:'Полка исчезает! Прыгай!',tone:'red',keys:'forward+jump'}
   if(g?.bonus||!p||p.silenced>h.time||!p.trap||!g||!p.on&&p.trap!=='blink')return
   if(p.trap==='blink'&&!p.on)return message('blink')
   if(p.warning||p.hot){
     if(p.trap==='break')return
     if(['magic','fire','ray'].includes(p.trap)&&m.quest.shield>h.time)return
     if(p.hot)return {key:'wait',tone:'red',text:'Стой! Пережди удар.'}
     return message(hazard(p.trap))
   }
 }
 extra(){
   const {m,h,target:p,failures:f}=this,g=h.ground,i=g?.i
   if(!p||!g)return
   if(f>=3){
     const moving=['lamp','book','pot','planet','slide'].includes(p.kind)||p.drift
     const risk=p.trap&&p.trap!=='break'&&p.silenced<=h.time
     if(p.long)return {key:'dashHelp',text:f>=5?'У края прыгни вперёд. На вершине прыжка сделай рывок к опоре.':'Рывок даст больше дальности на вершине прыжка.',keys:'forward+jump 3',tone:'magic'}
     if(f===3&&moving)return line('try','gold','forward+jump')
     if(f>=5)return {key:'detail',tone:'gold',text:risk?'Погаси ловушку. Затем разбегись и прыгни с края.':moving?'Целься в ближний край. Прыгай, когда опора идёт к тебе.':'Начни у дальнего края. Когда полоска станет голубой, прыгай.',keys:(risk?'cast ':'')+'forward+jump'}
     return {key:'again',tone:'gold',text:variations[risk?2:moving?1:0][f%2],keys:'forward+jump'}
   }
   if(this.rank>=2)return
   if(m.n===2&&m.quest.level>=0&&m.quest.done.length<m.quest.tasks.length&&h.y-m.quest.level<2)
     return {key:'hurry',tone:'red',text:'Зелье уже у ног! Скорее к вентилям!'}
   if(g.bonus===1)return {key:'alcove',tone:'gold',text:'Прыгай к тайнику в центре зала!',keys:'forward+jump'}
   if(i===4&&!m.quest.r)return {key:'rune',tone:'gold',text:'В стороне от пути спрятана руна. Посмотри в центр зала!',keys:'turn'}
   if(i===19)return {key:'exit',tone:'gold',text:m.n===4?'Прыгай в чердачное окно!':'Видишь проём? Тебе туда!',keys:'forward+jump'}
   if(g.slick)return message('slick')
   if(p.trap==='break')return {key:'weak',tone:'gold',text:'Впереди хрупкие доски. Не стой на них!'}
   if(!this.rank&&p.trap&&p.silenced<=h.time&&p.on&&p.trap!=='break')return message('spell')
   if(!this.rank&&i&&i%5===0)return message('camera')
   if(p.Y-h.y>1.3||p.drift)return message('run')
 }
}
