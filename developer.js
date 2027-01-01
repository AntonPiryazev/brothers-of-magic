import {modes} from './difficulty.js?v=11'
import {names} from './climb.js?v=11'

// Temporary playtest controls. A normal visit never mounts the developer UI.
const $=s=>document.querySelector(s)
const stops=[
 names.map((name,i)=>[i,i===5?'Крыша · Дрызд':(i+1)+' · '+name]),
 [[0,'Верхний этаж · Начало спуска'],[5,'Середина спуска · Контрольная точка'],[10,'Первый этаж · Дрызд']]
]

export function developer({current,travel,clearInput}){
 let active=new URLSearchParams(location.search).get('dev')==='1'
 let dialog,button,flying=false,from
 const held=new Map()
 const up=$('#jump')
 function mount(){
   if(dialog)return
   button=document.createElement('button')
   button.id='devButton'
   button.title='Панель разработчика · F2'
   button.setAttribute('aria-label','Панель разработчика')
   button.textContent='DEV'
   $('nav').prepend(button)
   button.onclick=open
   up.insertAdjacentHTML('beforebegin','<button id="descend" aria-label="Снизиться" hidden>↓</button> ')
   dialog=document.createElement('dialog')
   dialog.id='devPanel'
   dialog.setAttribute('aria-labelledby','devTitle')
   dialog.innerHTML=`
     <button id="devClose" aria-label="Закрыть">×</button>
     <h2 id="devTitle">Панель разработчика</h2>
     <div class="devFields">
       <label>Уровень<select id="devLevel">
         <option value="0">1 · Дом Джона</option>
         <option value="1">2 · Дом Фреда</option>
       </select></label>
       <label>Этаж<select id="devFloor"></select></label>
     </div>
     <label class="devRank">Сложность<select id="devMode">${modes.map(m=>'<option value="'+m.id+'">'+m.name+'</option>').join('')}</select></label>
     <label class="devSwitch">Полёт персонажа<input type="checkbox" role="switch" id="devFly"></label>
     <div class="devHelp">Пробел — вверх, Shift — вниз. На экране удерживай ↑ или ↓. Отпусти, чтобы зависнуть.</div>
     <button id="devApply"></button>
     <div class="devNote">Находки в режиме тестирования не сохраняются</div>`
   document.body.append(dialog)
   const level=$('#devLevel'),floor=$('#devFloor'),fly=$('#devFly')
   level.onchange=()=>{
     floor.replaceChildren(...stops[+level.value].map(([i,title])=>new Option(title,i)))
     if(+level.value===from.level)floor.value=from.stop
     floor.onchange()
   }
   floor.onchange=()=>{
     $('#devApply').textContent=from.rank!==+$('#devMode').value?'Перезапустить локацию':changed()?'Перейти':'Продолжить'
   }
   $('#devMode').onchange=floor.onchange
   function changed(){return from.rank!==+$('#devMode').value||from.level!==+level.value||from.stop!==+floor.value}
   $('#devClose').onclick=()=>dialog.close()
   $('#devApply').onclick=()=>{
     flying=fly.checked
     document.body.classList.toggle('flying',flying)
     button.textContent=flying?'DEV ↑':'DEV'
     $('#descend').hidden=!flying
     up.setAttribute('aria-label',flying?'Подняться':'Прыжок')
     dialog.close()
     clearInput()
     if(changed())travel(+level.value,+floor.value,+$('#devMode').value)
   }
   for(const [b,amount] of [[up,1],[$('#descend'),-1]]){
     b.addEventListener('pointerdown',e=>{
       if(!flying)return
       b.setPointerCapture(e.pointerId)
       held.set(e.pointerId,amount)
     })
     for(const type of ['pointerup','pointercancel','lostpointercapture']){
       b.addEventListener(type,e=>held.delete(e.pointerId))
     }
   }
 }
 function open(){
   if(document.querySelector('dialog[open]'))return
   active=true
   mount()
   clearInput()
   from=current()
   $('#devMode').value=from.rank
   $('#devLevel').value=from.level
   $('#devLevel').onchange()
   $('#devFly').checked=flying
   dialog.showModal()
 }
 window.addEventListener('keydown',e=>{
   if(e.code!=='F2')return
   e.preventDefault()
   if(!e.repeat)dialog?.open?dialog.close():open()
 })
 return {
   start(){if(active)open()},
   get active(){return active},
   get paused(){return !!dialog?.open},
   get flying(){return flying},
   release(){held.clear()},
   axis(keys){
     if(!flying)return null
     let rise=!!keys.Space,descend=!!(keys.ShiftLeft||keys.ShiftRight)
     for(const value of held.values())if(value>0)rise=true;else descend=true
     return Number(rise)-Number(descend)
   }
 }
}
