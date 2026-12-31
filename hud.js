import {lore,spells,subtitles,turnPlanet,ready} from './quest.js?v=8'
const $=s=>document.querySelector(s)
const icons=[
 'M5 26L21 10M11 20C3 8 20 4 28 4Q28 25 11 20M15 16H24M18 13V8M5 13V5M2 9H8',
 'M16 2V30M11 6L16 10L21 6M11 26L16 22L21 26M4 9L28 23M4 23L28 9M9 6L10 13L4 15M23 26L22 19L28 17M23 6L22 13L28 15M9 26L10 19L4 17',
 'M3 16H11M6 9H13M4 23H10M21 3L11 18H18L13 29L29 12H21Z',
 'M16 3Q20 7 28 8Q28 23 16 29Q4 23 4 8Q10 7 16 3ZM16 10L20 16L16 22L12 16Z'
]
const colors=['#ffd580','#9cfaff','#eda4ff','#92ffbf']
const intro=['Подними мебель с пером','Останови опору или ловушку','Ускорься один раз за прыжок','Временная защита от огня и лучей']
const store='john-vault-1'
export function panel({power,skip,tone,say,resetInput,testing}){
 let found=new Set(),m,h
 try{found=new Set(JSON.parse(localStorage.getItem(store)||'[]'))}catch{}
 const host=document.createElement('section')
 host.id='magic'
 host.innerHTML='<div id="powers"></div><button id="journal" title="Журнал · J"></button><div id="cue"></div><div id="scene" hidden><div><img class="medal" src="portrait1.webp?v=6" alt=""><strong>Дрызд</strong><span></span></div><button id="listen" hidden>▶ Со звуком</button><button id="skip">Пропустить ›</button></div><dialog id="pages"></dialog>'
 document.body.append(host)
 const pages=$('#pages'),bar=$('#powers'),cue=$('#cue'),scene=$('#scene')
 const touch=matchMedia('(pointer:coarse)').matches,f=touch?'✦':'F'
 const action=i=>touch?spells[i]:(i+1)+' · '+spells[i]
 const buttons=icons.map((d,i)=>{
   let b=document.createElement('button')
   b.title=spells[i]+' · '+intro[i];b.setAttribute('aria-label',spells[i])
   b.style.setProperty('--ink',colors[i])
   b.innerHTML='<svg viewBox="0 0 32 32"><path d="'+d+'"/></svg><i>'+(i+1)+'</i><em></em>'
   b.onpointerdown=e=>{e.preventDefault();power(i)}
   b.onclick=e=>{if(!e.detail)power(i)}
   bar.append(b);return b
 })
 const count=type=>lore.filter((_,i)=>found.has(type+i)).length
 const stats=()=>'Руны '+count('r')+'/5  ·  Свитки '+count('s')+'/5'
 function refresh(){
   $('#journal').textContent='ᛟ '+count('r')+'/5  ·  ☷'
   $('#journal').setAttribute('aria-label','Журнал. '+stats())
 }
 function collect(type){
   let id=type+m.n
   if(!found.has(id)){
     found.add(id);refresh();m.quest.loot=h.time
     if(!testing())try{localStorage.setItem(store,JSON.stringify([...found]))}catch{}
     tone(615,1560,.49)
     say(type==='r'?'Древняя руна  ·  '+count('r')+' / 5':'Свиток «'+lore[m.n][0]+'»')
   }
   m.quest[type]=true
 }
 function open(title,body){
   resetInput()
   pages.innerHTML='<small>'+title+'</small>'+body+'<button id="back">Вернуться</button>'
   $('#back').onclick=()=>pages.close()
   if(!pages.open)pages.showModal()
 }
 function journal(selected){
   if(!scene.hidden)return
   const i=selected??lore.findIndex((a,k)=>found.has('s'+k))
   open('Журнал Джона','<h2>'+stats()+'</h2><div id="scrolls">'+lore.map(([label],j)=>'<button '+(found.has('s'+j)?'':'disabled')+' class="'+(i===j?'chosen':'')+'">'+(j+1)+'  ·  '+(found.has('s'+j)?label:'Свиток не найден')+(found.has('r'+j)?'  ᛟ':'')+'</button>').join('')+'</div><p>'+(i<0?'У четвёртой опоры каждого этажа поверни к центру зала. Ищи золотую руну.':lore[i][1])+'</p>')
   $('#scrolls').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>journal(j))
 }
 function puzzle(){
   let q=m.quest
   open('Звёздный замок','<h2>Парад планет</h2><p>Поворачивай орбиты. Поставь все три планеты под золотыми звёздами.'+(q.rank>=2?' Левое и среднее кольца также поворачивают соседнее справа.':q.rank===0?' Нажми один раз на крайние кольца.':'')+'</p><div id="orbits">'+q.planets.map((a,i)=>'<button aria-label="Орбита '+(i+1)+'"><span></span></button>').join('')+'</div>')
   const orbits=Array.from($('#orbits').querySelectorAll('button'))
   orbits.forEach((b,i)=>{
     let spin=q.planets[i]
     const draw=()=>{b.firstChild.style.transform='rotate('+spin*90+'deg)';b.classList.toggle('aligned',!q.planets[i])}
     draw()
     b.onclick=()=>{
       spin++;let ok=turnPlanet(q,i);draw()
       orbits.forEach((el,j)=>{
         el.firstChild.style.transform='rotate('+q.planets[j]*90+'deg)'
         el.classList.toggle('aligned',!q.planets[j])
       });tone(400+i*160,ok?1480:720,.25)
       if(ok){q.fade=h.time+1;pages.close();say('Механизм восстановлен. Звёздный мост открыт!')}
     }
   })
 }
 $('#skip').onclick=skip
 $('#journal').onclick=()=>journal()
 function hint(q){
   let g=h.ground,i=g?.i,next=m.route[h.last+1]
   if(g?.bonus===1&&m.mode.id<3)return !q.branch[1].on?action(0):'Прыгни к тайнику'
   if(g?.bonus===2)return f+' · Прочитать свиток'
   if(q.tasks.includes(i)&&!q.done.includes(i))return f+(m.n===1?' · Зажги книгу':' · Перекрой вентиль')+'  '+q.done.length+'/'+q.tasks.length
   if(m.n===3&&i>=9&&i<=12&&!q.aligned)return f+' · Совмести планеты'
   if(m.n===4&&i===12&&q.keys<q.seal.length)return 'Печать '+(q.keys+1)+'/'+q.seal.length+'  ·  '+action(q.seal[q.keys])
   if(next?.long&&!q.spent)return g?'Разбег + прыжок + '+action(2):action(2)
   if(next?.ward&&!q.barrier)return q.shield>h.time?'Прыгай сквозь луч!':action(3)+' перед прыжком'
   if(!g)return ''
   if(next?.ice&&!next.on)return action(1)+' · Лужа'
   if(g.ice)return 'Лёд · '+Math.ceil(g.frozen-h.time)+' с'
   if(next?.lift&&!next.on)return next.raised==null?action(0):'Поднимается…'
   if(m.mode.id>=2)return ''
   if(i===4&&!q.r)return 'К центру зала  ·  Тайник ᛟ'
   if(i===11&&m.n===0&&!next.on)return 'Шкаф падает!'
   if(m.n===2&&q.event>=0&&q.done.length<q.tasks.length)return 'До зелья  '+Math.max(0,h.y-q.level).toFixed(1)+' м  ·  Вентили '+q.done.length+'/'+q.tasks.length
   if(m.n===4&&i>=14)return 'Беги к окну!'
   if(!m.mode.id&&next){
     if(next.trap==='break')return 'Хрупкая опора · Не задерживайся'
     if(next.warning)return 'Подожди, пока ловушка сработает'
     if(next.trap)return f+' · Обезвредь ловушку перед прыжком'
     if(next.i===20)return 'Прыгни в проём наверху'
     return 'Разбегись до голубой полоски и прыгни у края'
   }
   return ''
 }
 return {collect,journal,stats,puzzle,busy:()=>pages.open,
   bind(map,hero){
     m=map;h=hero;refresh();bar.hidden=m.roof;scene.hidden=true;cue.textContent=''
     if(!m.roof)for(let type of ['r','s'])m.quest[type]=found.has(type+m.n)
   },
   teach(){if(m.n<4)say(action(m.n)+'  ·  '+intro[m.n],5);else if(!m.roof)say('Совмести заклинания, чтобы открыть чердачное окно')},
   show(){scene.hidden=false;$('#scene span').textContent=subtitles[m.n];host.classList.add('cinema')},
   hide(){scene.hidden=true;host.classList.remove('cinema')},
   update(){
     if(m.roof)return
     let q=m.quest,info=hint(q)
     let goal=['Найди путь мимо сломанной лестницы','Зачарованные книги  '+q.done.length+' / '+q.tasks.length,'Вентили  '+q.done.length+' / '+q.tasks.length,q.aligned?'Перейди звёздный мост':'Восстанови парад планет',q.keys===q.seal.length?'Доберись до окна':'Печать чердака  '+q.keys+' / '+q.seal.length][m.n]
     if($('#goal').textContent!==goal)$('#goal').textContent=goal
     if(cue.textContent!==info)cue.textContent=info
     buttons.forEach((b,i)=>{
       let locked=i>m.n,d=q.cool[i]-h.time
       b.disabled=locked
       b.classList.toggle('dim',!ready(m,h,i))
       b.classList.toggle('active',i===3&&q.shield>h.time)
       let label=locked?'×':d>0?Math.ceil(d):''
       if(b.lastChild.textContent!==String(label))b.lastChild.textContent=label
     })
   },dispose(){pages.close();host.remove()}
 }
}
