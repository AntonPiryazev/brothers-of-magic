import {armFlood} from './quest.js?v=11'
import {Vector3} from './three.js'
import {lessons,Training,message,line,events,optionalLesson,pausesGame} from './lessons.js?v=11'
import {narrator} from './sparkVoice.js?v=11'
import {ember} from './ember.js?v=12'

const $=s=>document.querySelector(s)
const labels={move:'W A S D',forward:'W',jump:'Пробел',cast:'F',turn:'Q / E',1:'1',2:'2',3:'3',4:'4'}
const fingers={move:'Стик',forward:'Стик ↑',jump:'↑',cast:'✦',turn:'Проведи по экрану',1:'Перо',2:'Снежинка',3:'Молния',4:'Щит'}
const mobile=matchMedia('(pointer:coarse), (max-width:760px)')
const prefs='brothers-spark-v1'
const taught=['lift','ice','dash','shield','seal','boss']
function control(key){
 if(key==='move'||key==='forward')return $('#pad')
 if(key==='jump')return $('#jump')
 if(key==='cast')return $('#fire')
 if(+key)return $('#powers button:nth-child('+key+')')
}
function keys(steps='',highlight=false){
 if(!steps)return ''
 return steps.split(' ').map((step,i)=>step.split('+').map(k=>{
   const button=control(k)
   if(highlight&&(i===0||k==='jump'&&step.includes('+'))&&(mobile.matches||+k))button?.classList.add('sparkKey')
   const icon=mobile.matches&&+k?button?.querySelector('svg')?.outerHTML||'':''
   return '<kbd>'+icon+(mobile.matches?fingers:labels)[k]+'</kbd>'
 }).join('<span>+</span>')).join('<span>→</span>')
}
function clearKeys(){document.querySelectorAll('.sparkKey').forEach(el=>el.classList.remove('sparkKey'))}

export function companion(api){
 const settings={voice:true,volume:.85,extra:true}
 try{Object.assign(settings,JSON.parse(localStorage.getItem(prefs)||'{}'))}catch{}
 let tutor=new Training(),forced,until=0,notice,reminder,hiddenTimer
 let version='',turn=0,playedAt=0,origin
 document.body.insertAdjacentHTML('beforeend',`
 <dialog id="firstTime" aria-label="Знакомство с механикой"></dialog>
 <aside id="spark" hidden>${ember()}<div class="speech">
 <div class="spName">Огонёк <span id="spTopic"></span></div>
 <div id="spLine" aria-live="polite"></div><div class="spActions">
 <div id="spKeys"></div><button id="gotIt">Понятно</button></div></div></aside>
 <svg id="spPath" aria-hidden="true" hidden><path/><ellipse rx="25" ry="9"/><path d="M-9 -32L0 -22L9 -32"/></svg>
 <dialog id="school" aria-label="Обучение">
 <div class="spName">✦ Огонёк ✦</div><h2>Обучение</h2>
 <label>Озвучивание помощника<input type="checkbox" id="spVoice" role="switch"></label>
 <label>Громкость голоса <input type="range" min="0" max="100" step="5" id="spVolume"></label>
 <label>Дополнительные подсказки<input type="checkbox" id="spExtra" role="switch"></label>
 <div id="spLimit"></div><h3>Открытые уроки</h3>
 <div id="spList"></div><div id="spReview"></div>
 <button id="spReturn">Назад</button></dialog>`)
 const el=$('#spark'),dialog=$('#firstTime'),ok=$('#gotIt'),lib=$('#school'),path=$('#spPath')
 const voice=narrator(api.audio,()=>settings.voice&&api.audible()&&settings.volume,v=>el.style.setProperty('--talk',v))
 const extra=()=>settings.extra&&tutor.rank<3
 function save(){api.persist(tutor.state)}
 function inputs(key){
   if(key==='seal')return (tutor.m?.quest?.seal||api.seal()).map(k=>k+1).join(' ')
   return lessons[key]?.[2]
 }
 function lessonKeys(key,highlight=false){
   if(key!=='walk')return keys(inputs(key),highlight)
   const pair=(control,label)=>{
     const cap=mobile.matches?keys(control,highlight):'<kbd>'+(control==='move'?'WASD':'пробел')+'</kbd>'
     return '<span>'+cap+' — '+label+'</span>'
   }
   return pair('move','движение,')+pair('jump','прыжок.')
 }
 function hide(now=false){
   if(!version&&(!now||el.hidden))return
   clearKeys();path.setAttribute('hidden','')
   clearTimeout(hiddenTimer);voice.stop();version=''
   document.body.classList.remove('guided')
   el.classList.remove('arrive')
   if(now){el.hidden=true;return}
   el.classList.add('depart')
   hiddenTimer=setTimeout(()=>{if(!version)el.hidden=true},340)
 }
 function show(msg,full=false){
   const code=[msg.key,msg.text,msg.keys,mobile.matches,full].join('|')
   if(code===version)return
   clearTimeout(hiddenTimer)
   const appear=!version
   version=code
   el.hidden=false;el.classList.remove('depart')
   if(appear)el.classList.add('arrive')
   el.dataset.tone=msg.tone||'blue'
   el.dataset.pose=({again:'think',detail:'think',try:'think',vortex:'wow',boss:'wow'}[msg.key])||({magic:'cast',gold:'point',red:'fear',green:'happy'}[msg.tone]||'talk')
   $('#spTopic').textContent=full?lessons[msg.key][0]:''
   $('#spLine').textContent=msg.text
   clearKeys()
   $('#spKeys').innerHTML=full?lessonKeys(msg.key,true):keys(msg.keys,true)
   ok.hidden=!full
   document.body.classList.add('guided')
   voice.speak(msg.clip,msg.text)
 }
 function teach(key){
   api.clear()
   const success=notice?.tone==='green'?notice.text:''
   forced=key
   if(notice?.priority!==3)notice=null
   path.setAttribute('hidden','')
   dialog.append(el);show(message(key,true),true)
   if(success){
     const reaction=document.createElement('span')
     reaction.className='wellDone'
     reaction.textContent=success
     $('#spTopic').append(reaction)
   }
   dialog.showModal();ok.focus({preventScroll:true})
 }
 dialog.oncancel=e=>e.preventDefault()
 ok.onclick=()=>{
   if(!forced)return
   tutor.acknowledge(forced)
   if(forced==='valve')armFlood(tutor.m.quest)
   save()
   dialog.close();document.body.append(el)
   show(message(forced));forced=null
   api.clear()
 }
 function archive(){
   hide(true)
   const list=$('#spList'),review=$('#spReview')
   list.replaceChildren();review.replaceChildren()
   const ids=[...tutor.seen]
   if(tutor.m)for(const id of taught.slice(0,tutor.m.n+1))if(id!=='ice'&&!ids.includes(id))ids.push(id)
   if(!ids.length)review.textContent='Здесь появятся пройденные уроки.'
   for(const id of ids){
     const b=document.createElement('button')
     b.textContent=lessons[id][0]
     b.onclick=()=>{
       for(const item of list.children)item.setAttribute('aria-pressed',String(item===b))
       const entry=message(id,true)
       review.innerHTML='<div>'+entry.text+'</div><div class="spActions">'+lessonKeys(id)+'</div>'
       review.scrollIntoView({block:'nearest'});voice.speak(id,entry.text)
     }
     list.append(b)
   }
   $('#spVoice').checked=settings.voice
   $('#spVolume').value=Math.round(settings.volume*100)
   const expert=tutor.rank===3
   $('#spExtra').checked=!expert&&settings.extra;$('#spExtra').disabled=expert
   $('#spLimit').textContent=expert?'На уровне «Архимаг» доступны только обязательные уроки.':''
   lib.showModal();lib.scrollTop=0
 }
 $('#learn').onclick=archive
 lib.oninput=()=>{
   settings.voice=$('#spVoice').checked
   settings.volume=+$('#spVolume').value/100
   if(!$('#spExtra').disabled)settings.extra=$('#spExtra').checked
   if(!settings.voice)voice.stop()
   if(!settings.extra&&notice&&(optionalLesson(notice.key)||events.includes(notice.key)||['unlock','danger'].includes(notice.key)))notice=null
   try{localStorage.setItem(prefs,JSON.stringify(settings))}catch{}
 }
 $('#spReturn').onclick=()=>lib.close()
 lib.onclose=()=>voice.stop()
 document.addEventListener('visibilitychange',()=>{if(document.hidden)voice.stop()})
 function tell(msg,duration=2.2,priority=1){
   if(!tutor.h||forced)return
   if(notice&&until>tutor.h.time&&notice.priority>priority)return
   notice={...msg,priority};until=tutor.h.time+duration
 }
 function praise(jump=false){
   const id=(jump?['yay','smart','good']:['good','smart'])[turn++%(jump?3:2)]
   tell(line(id,'green'),2.05,2)
 }
 function done(key){
   if(!tutor.complete(key))return
   save();praise(key==='jump'||key==='run')
 }
 function bind(m,h){
   tutor.bind(m,h);notice=null;forced=null;reminder=null
   playedAt=-5
   origin={x:h.x,z:h.z};hide(true)
   if(extra()&&m.n&&m.n<4&&!tutor.seen.has(taught[m.n])&&!tutor.observed.has(taught[m.n]))
     tell({key:'unlock',tone:'magic',text:'Новая магия · '+lessons[taught[m.n]][0],keys:String(m.n+1)},2.3)
 }
 function action(k){
   if(k==='orbit')return
   if(k==='scroll')k='secret'
   if(k==='spell'&&notice&&optionalLesson(notice.key))notice=null
   done(k)
 }
 function success(id){
   const {h,m}=tutor
   if(m.n===4&&h.last===12){
     if(m.quest.keys===m.quest.seal.length)done('seal')
   }else if(id===1&&m.route[m.quest.focus]?.ice){
     tutor.seen.add('pool')
     if(tutor.observed.has('ice'))tutor.complete('ice')
     done('pool')
   }
   else done(taught[id])
 }
 function eventsAfterScene(){
   if(tutor.m.n===2&&tutor.seen.has('valve'))armFlood(tutor.m.quest)
   if(extra()&&tutor.m.n>0)tell(line(events[tutor.m.n],'red'),4.15,3)
 }
 function follow(cam){
   const {h,target:p}=tutor
   if(!path.hasAttribute('hidden'))path.setAttribute('hidden','')
   if(!p||!h.ground||forced||!extra()||tutor.failures<3||!p.on||h.ground.bonus)return
   cam.updateMatrixWorld()
   const loc=(x,y,z)=>new Vector3(x,y,z).project(cam)
   const a=loc(h.x,h.y+.1,h.z),b=loc(p.x,p.y+.13,p.z)
   if(Math.abs(b.x)>.97||Math.abs(b.y)>.94||b.z>1||b.z<0)return
   const x=(b.x+1)*innerWidth/2,y=(1-b.y)*innerHeight/2
   path.removeAttribute('hidden')
   for(const node of [path.children[1],path.children[2]])node.setAttribute('transform','translate('+x+' '+y+')')
   const dots=path.firstElementChild
   dots.setAttribute('d','M'+(a.x+1)*innerWidth/2+' '+(1-a.y)*innerHeight/2+' Q'+((a.x+b.x+2)*innerWidth/4)+' '+(y-innerHeight*.19)+' '+x+' '+y)
   dots.style.opacity=tutor.failures>=5?1:0
 }
 function guide(cam,blocked,flight){
   const {m,h,rank}=tutor,t=h.time
   if(forced)return
   if(!blocked&&m.n===2&&(flight||tutor.seen.has('valve')))armFlood(m.quest)
   if(blocked||flight){hide(true);return}
   if(notice&&t>=until)notice=null
   if(tutor.pending?.key==='walk'&&Math.hypot(h.x-origin.x,h.z-origin.z)>.22)done('walk')
   if(tutor.pending?.key==='orbit'&&m.quest.aligned)done('orbit')
   const fresh=tutor.lesson(extra())
   if(fresh){
     if(optionalLesson(fresh)){
       // Variants of known traps give advance notice without stopping a jump.
       if(!notice||notice.priority<3){
         tutor.seen.add(fresh);save()
         tell(message(fresh,true),4.3,2)
       }
     }else if(pausesGame(fresh)){
       teach(fresh);return
     }
   }
   const urgent=extra()&&tutor.danger()
   const next=tutor.essential()
   const pending=tutor.pending?.at===h.last?tutor.pending.key:null
   let msg=notice
   if(urgent&&(!msg||msg.priority<3)&&(!next||['near','vanish','thaw','break'].includes(urgent.key))){
     if(['near','thaw','vanish','break'].includes(urgent.key)||!msg||!optionalLesson(msg.key))msg=urgent
   }
   else if(next&&(pending||extra()||next.key.startsWith('seal'))&&(!msg||msg.priority<2))msg=next
   if(!urgent&&extra()&&tutor.failures>=3&&h.ground&&(!next||next.key==='dash')&&(msg?.priority??0)<3)msg=tutor.extra()
   if(!msg&&pending)msg=message(pending)
   if(!msg&&extra()){
     const hint=tutor.extra()
     if(hint){
       const id=tutor.spot+hint.key+tutor.failures
       if(reminder!==id&&!tutor.shown.has(id)&&t-playedAt>[1.8,3,5][rank]){
         reminder=id;tutor.shown.add(id);playedAt=t
       }
       if(reminder===id&&(t-playedAt<3.6||tutor.failures>=3))msg=hint
     }
   }
   if(msg)show(msg);else hide()
   follow(cam)
 }
 return {
   bind,action,success,guide,eventsAfterScene,archive,
   get state(){return tutor.state},
   get speaking(){return voice.playing},
   get locked(){return !!forced},
   load(saved){tutor=new Training(saved)},
   stop(){hide(true);if(dialog.open)dialog.close();document.body.append(el);forced=null},
   step(flight){
     const {h,pending}=tutor
     const landed=tutor.observe(flight)
     if(landed==='success'){
       if(notice&&optionalLesson(notice.key))notice=null
       const crossing=tutor.crossing
       if(crossing&&h.last>crossing.at){
         tutor.crossing=null
         done(crossing.key)
       }else if(pending&&h.last>pending.at){
         if(pending.key==='potion')done('potion')
         else tutor.pending=null
       }else if(extra()&&!tutor.rank&&h.last%5===0)praise(true)
     }
     if(landed==='failed'&&extra()&&tutor.failures>=3)playedAt=-10
   },
   fatal(){tutor.fail()},
   bridge(){if(extra())tell(line('bridge','gold'),3.6,3)},
   hit(){done('boss')},
   alert(text){if(extra())tell({key:'danger',text,tone:'red'},1,4)},
   note(text,seconds=2){tell({key:'note',text,tone:'blue'},seconds)}
 }
}
