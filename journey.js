import {modes,rests} from './difficulty.js?v=11'
import {names} from './climb.js?v=11'
const key='brothers-journey-v1'
export function save(rank,level,point,training){
 try{
   localStorage.setItem(key,JSON.stringify({rank:rank.id,level,point,training}))
 }catch{}
}
export function readSave(){
 try{
   let {rank,level,point,training}=JSON.parse(localStorage.getItem(key))
   if(!Number.isInteger(rank)||!modes[rank]||![0,1].includes(level))return
   if(level)return [0,2,4,5,7,10].includes(point)?{rank,level,point,...(training?{training}:{})}:null
   const {floor,stop,done,lift,keys}=point
   if(!Number.isInteger(floor)||!names[floor])return
   if(stop!==0&&(rank!==0||!rests[floor]?.includes(stop)||!Array.isArray(done)||!Array.isArray(lift)||!Number.isInteger(keys)))return
   return {rank,level,point,...(training?{training}:{})}
 }catch{}
}
const cards=[
 ['#86ffbd','#116143','Лёгкий','Широкие опоры, частые сохранения и подробные подсказки.',
 'M18 82L65 32M27 67Q14 17 81 12L75 35L58 42L71 42Q62 67 27 67ZM36 57L37 39M45 48L56 48'],
 ['#93dcff','#1754ad','Обычный','Точный разбег, магия и сохранение на каждом этаже.',
 'M16 77L56 37L63 44L23 84ZM28 65L35 72M53 40L60 47M71 8L75 24L91 28L75 32L71 48L67 32L51 28L67 24ZM32 15V37M21 26H43M69 59V79M59 69H79'],
 ['#ffd181','#9a490e','Сложный','Узкие опоры, быстрые ловушки и связанные механизмы.',
 'M51 87C22 85 11 57 29 34Q30 49 37 50Q33 35 53 10Q53 28 66 40L70 28C96 58 77 84 51 87ZM51 86Q30 76 52 50Q71 77 51 86Z'],
 ['#ff9992','#821d36','Экстремальный','Два сердца, хрупкие опоры и сохранение через этаж.',
 'M31 67C5 60 14 14 50 14C86 14 95 60 69 67L66 82H34ZM28 41L44 48Q40 64 28 54ZM72 41L56 48Q60 64 72 54ZM50 56L46 65H54ZM44 73V81M56 73V81']
]
function crest(i){
 return `<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor">
 <circle cx="50" cy="50" r="48" stroke-dasharray="1 5" opacity=".8"/>
 <circle cx="50" cy="50" r="44" opacity=".42"/>
 <path d="${cards[i][4]}" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round" fill="currentColor" fill-rule="evenodd" fill-opacity=".16"/></svg>`
}
const $=s=>document.querySelector(s)
export function journey(start){
 const box=document.createElement('dialog')
 box.id='journey'
 document.body.append(box)
 let back
 const show=html=>{
   box.innerHTML='<section>'+html+'</section>'
   if(!box.open)box.showModal()
   box.scrollTop=0
 }
 const play=(id,saved)=>{
   box.close()
   start(modes[id],saved)
   $('#veil').animate([{backgroundColor:'#100c26'},{backgroundColor:'transparent'}],{duration:480})
 }
 function home(){
   back=null
   const saved=readSave()
   show(`<div class="brand"><div class="filigree">✦</div><h1>Братья<br>маги</h1><div class="filigree">✧</div>
   ${saved?`<button id="resume" class="sun">Продолжить</button>
     <div id="savePlace">${modes[saved.rank].name} · ${saved.level?'Дом Фреда':names[saved.point.floor]}</div>`:''}
   <button id="newGame" class="${saved?'':'sun'}">Новая игра</button></div>`)
   if(saved)$('#resume').onclick=()=>play(saved.rank,saved)
   $('#newGame').onclick=()=>choose()
 }
 function choose(current){
   let picked=current?.id??1
   back=current?()=>box.close():home
   show(`<div id="choose"><h1 id="chooseTitle">Выбери сложность</h1>
   <div id="ranks" role="group" aria-labelledby="chooseTitle">${modes.map(({name,id:i,hearts})=>{
     const [light,dark,desc,copy]=cards[i]
     return `<button class="rank" data-rank="${i}" style="--shine:${light};--hue:${dark}">
       <span class="rankTag">${i===1?'Рекомендуем':desc}</span>
       ${crest(i)}<strong>${name}</strong>
       <span class="pips" aria-label="${i+1} из 4">${'◆'.repeat(i+1)}<span>${'◇'.repeat(3-i)}</span></span>
       <span class="copy">${copy}</span><span class="hearts" aria-label="Здоровье ${hearts}">${'♥'.repeat(hearts)}</span>
     </button>`
   }).join('')}</div>
   <div id="rankWarning" role="status"></div>
   <div class="choices"><button id="rankBack">Назад</button><button id="rankStart" class="sun"></button></div></div>`)
   const buttons=[...box.querySelectorAll('.rank')]
   const select=i=>{
     picked=i
     buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
     $('#rankStart').textContent=current?(i===current.id?'Продолжить':'Перезапустить уровень'):'Начать игру'
     $('#rankWarning').textContent=current?(i!==current.id?'Смена сложности вернёт тебя в начало текущего уровня. Найденные руны и свитки останутся.':'Текущая сложность · '+current.name):readSave()?'Новая игра заменит контрольную точку. Коллекция останется.':''
   }
   buttons.forEach((b,j)=>b.onclick=()=>select(j))
   select(picked)
   $('#rankBack').onclick=back
   $('#rankStart').onclick=()=>{
     if(picked===current?.id)return back()
     play(picked,current?{restart:true}:null)
   }
 }
 box.oncancel=e=>{e.preventDefault();back?.()}
 return {home,choose,get open(){return box.open}}
}
