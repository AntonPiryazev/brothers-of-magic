// Audio sprite, offset in seconds, duration and the corresponding caption.
export const takes={
 "walk": [3,0,6.8,"Привет, Джон! Я Огонёк! Я помогу тебе добраться до крыши. Пойди к креслу!"],
 "jump": [0,6.62,3.9,"Прыгни на кресло! В воздухе держи курс на сиденье."],
 "lift": [0,10.94,4.9,"Видишь золотое перо? Подними мебель левитацией и дождись, пока она замрёт."],
 "run": [0,16.26,5,"Ух, далековато! Разгонись до голубой полоски и прыгни у края!"],
 "spell": [0,21.68,4.6,"Видишь красную вспышку? Обезвредь ловушку заклинанием, пока она готовится!"],
 "book": [4, 0.0, 7.44, "Вихрь питается магией трёх зачарованных книг! Сними с них печати, и проход откроется!"],
 "valve": [4, 7.5, 7.44, "Котёл переполняется! Скорее поднимайся выше и перекрой три вентиля!"],
 "pool": [0,36.04,3.6,"Заморозь лужу и прыгай на лёд, пока он крепкий!"],
 "potion": [0,40.06,3.9,"Зелёное зелье усилит прыжок! С труб прыгай прямо на котёл."],
 "shield": [1,0,4.8,"Осторожно, луч! Перед прыжком подними купол и проскочи сквозь него!"],
 "orbit": [4, 15.0, 7.44, "Он сбил расположение планет! Восстанови их порядок, чтобы вернуть звёздный мост!"],
 "boss": [1,9.74,5.4,"Ой-ой! У Дрызда целых два меча! Двигайся вбок и удерживай кнопку атаки."],
 "break": [1,15.56,3.9,"Слышишь треск? Доски вот-вот рухнут. Не задерживайся!"],
 "blink": [1,19.88,4.1,"Полка мигает! Дождись, пока она снова появится, и прыгай."],
 "secret": [1,24.4,4.2,"Руна ведёт к тайнику. Прочитай свиток, и он останется в журнале!"],
 "flood": [1,29.02,3.9,"Зелье поднимается! Скорее к вентилям!"],
 "storm": [1,33.34,3.4,"Балки рушатся! Беги к окну!"],
 "vortex": [1,37.16,3.5,"Книжный вихрь! Ищи книги с печатью!"],
 "stars": [1,41.08,3.8,"Планеты сбились с пути! Скорее к механизму!"],
 "bridge": [1,45.3,3.8,"Берегись, шкаф падает! Он станет мостом."],
 "yay": [1,49.52,1.75,"Вот это прыжок!"],
 "good": [1,51.69,1.85,"Отлично получилось!"],
 "smart": [1,53.96,2.05,"А ты быстро учишься!"],
 "try": [1,56.43,4.05,"Не торопись, Джон! Дождись подходящего момента и прыгай."],
 "camera": [2,0,3.9,"Поверни камеру! Видишь, куда прыгать дальше?"],
 "ice": [2,4.32,4.45,"Останови опору магией льда. Потом прыгай!"],
 "dash": [2,9.19,4.9,"Сначала разбег и прыжок. А теперь, в воздухе, сделай рывок!"],
 "seal": [4, 22.5, 7.44, "Чердак рушится! Скорее снимай печать и выбирайся на крышу!"],
 "slick": [2,19.53,3.9,"Ой, меня заносит! Шагни назад, чтобы затормозить."],
 "broom": [2,23.85,3.9,"Метла заметила нас! Прыгай, когда она пролетит мимо."],
 "door": [2,28.17,3.5,"Дверца распахнётся! Подожди, пока она закроется."],
 "fall": [2,32.09,3.8,"Сверху что-то падает! Сначала дай обломкам упасть."],
 "fire": [2,36.31,4,"Не обожгись! Прыгай, когда огонь погаснет."],
 "fly": [2,40.73,3.9,"Эти книги кусаются! Дай книге пролететь над полкой."],
 "wall": [2,45.05,3.7,"Путь закрыт! Сначала сними барьер заклинанием."],
 "steam": [2,49.17,3.9,"Труба дрожит! Подожди, пока пар рассеется."],
 "flask": [2,53.49,4,"Колба сейчас взорвётся! Пережди вспышку."],
 "acid": [2,57.91,3.9,"Осторожно, яд! Обезвредь ловушку заранее."],
 "swing": [2,62.23,4.1,"Котёл качается! Прыгай, когда он пойдёт к тебе."],
 "bite": [2,66.75,3.8,"У сундука зубы! Дождись, пока он захлопнет крышку."],
 "wind": [2,70.97,3.9,"Ветер сдует нас с балки! Пережди порыв."],
 "ray": [2,75.29,4,"Луч вот-вот вспыхнет! Укройся под куполом."]
}

// Decode on demand at voice bandwidth. Audio sources stop at the exact end
// of their line, even if a phone drops frames or goes to sleep.
const bank=new Map()
export function narrator(ctx,canSpeak,mouth){
 let serial=0,source,frame,gain
 function stop(){
   serial++;cancelAnimationFrame(frame)
   if(source){source.stop();source.disconnect();source=null}
   gain?.disconnect();mouth(0)
 }
 async function speak(key,text){
   stop()
   const id=serial,ac=ctx()
   if(!ac||!canSpeak()||!takes[key]){
     const end=performance.now()+Math.min(5300,text.length*59)
     function mime(t){
       if(t>=end){mouth(0);return}
       mouth(.4+.37*Math.sin(t*.023));frame=requestAnimationFrame(mime)
     }
     frame=requestAnimationFrame(mime);return
   }
   const [file,start,seconds]=takes[key]
   if(!bank.has(file))bank.set(file,fetch(new URL('./spark'+file+'.mp3',import.meta.url))
     .then(r=>r.arrayBuffer()).then(raw=>new OfflineAudioContext(1,1,24000).decodeAudioData(raw)))
   try{
     const sample=await bank.get(file)
     if(id!==serial||!canSpeak())return
     source=ac.createBufferSource();source.buffer=sample
     gain=ac.createGain()
     gain.gain.value=canSpeak()
     source.connect(gain).connect(ac.destination)
     const begin=ac.currentTime,data=sample.getChannelData(0)
     source.onended=()=>{if(serial===id){source=null;gain?.disconnect();cancelAnimationFrame(frame);mouth(0)}}
     source.start(0,start,seconds)
     function lip(){
       if(!canSpeak()){stop();return}
       gain.gain.value=canSpeak()
       const j=Math.floor((start+ac.currentTime-begin)*sample.sampleRate)
       let sum=0
       for(let i=j;i<j+630;i+=6)sum+=Math.abs(data[i]||0)
       mouth(Math.min(1,sum*.17));frame=requestAnimationFrame(lip)
     }
     lip()
   }catch{bank.delete(file);if(id===serial)mouth(0)}
 }
 return {speak,stop,get playing(){return !!source}}
}
