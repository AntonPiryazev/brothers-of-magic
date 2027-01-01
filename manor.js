import {stage,duration} from './staging.js?v=11'
import {atticStage,clamp01,inflow} from './quest.js?v=11'
import * as T from './three.js'
const {sin,cos,PI}=Math, tau=2*PI
const oak=0x8c4930,wood=0x55293a,ebony=0x351e35,honey=0xc37a3c,brass=0xe6a24c,gold=0xffdb82,cream=0xffedb5,ink=0x211936,copper=0xc75d31
const colors=[0xb53f45,0x047968,0x137789,0x5741a0,0x563447,0x44326c]
const light=[0xffd77d,0x79ffcb,0x63ffe9,0x8ccfff,0xcbacff,0xd398ff]
const covers=[0x88314e,0x197275,0xbd6937,0x483768,0x28476a,0x822932]
const V=T.Vector3,cache=new Map()
function reuse(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key)}
function paint(key,w,h,draw){
 return reuse(key,()=>{
   let c=document.createElement('canvas');c.width=w;c.height=h
   draw(c.getContext('2d'),w,h)
   let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 })
}
const grain=paint('wood',256,256,(c,w,h)=>{
 c.fillStyle='#ffedda';c.fillRect(0,0,w,h)
 for(let i=0;i<100;i++){
   c.strokeStyle=i%4?'#6a210e16':'#ffffff88';c.lineWidth=1+Math.random()*3;c.beginPath()
   for(let x=0;x<=w;x+=4)c.lineTo(x,i*2.6+sin(i+x/43)*3+sin(x/20+i*.1)*2)
   c.stroke()
 }
})
function star(c,x,y,r,t=4){
 c.beginPath()
 for(let j=0;j<t*2;j++){let a=j*PI/t,v=j%2?r*.29:r;c.lineTo(x+sin(a)*v,y-cos(a)*v)}
 c.closePath();c.fill()
}
function fabric(n){
 return paint('carpet'+n,512,512,c=>{
   c.fillStyle='#'+colors[n].toString(16).padStart(6,'0');c.fillRect(0,0,512,512)
   c.strokeStyle='#ffce79';c.fillStyle='#ffc674'
   for(let i of [9,20,45]){c.lineWidth=i===20?6:2;c.strokeRect(i,i,512-2*i,512-2*i)}
   c.translate(256,256)
   for(let j=0;j<4;j++){for(let i=-208;i<=208;i+=16)star(c,i,222,5);star(c,179,179,26);c.rotate(PI/2)}
   for(let r of [112,139,145]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
   for(let j=0;j<16;j++){star(c,0,126,9);c.rotate(PI/8)}
   star(c,0,0,109,8);c.fillStyle='#7d334b';star(c,0,0,58,8)
 })
}
function vista(n){
 return paint('sky'+n,768,1024,(c,w,h)=>{
   let g=c.createLinearGradient(0,0,0,h)
   let sky=[['#449ce8','#ffefae'],['#093549','#c2fcbc'],['#07576c','#68fff8'],['#0b114b','#aa76f5'],['#221d56','#95529a'],['#1b1039','#ac68b7']][n]
   g.addColorStop(0,sky[0]);g.addColorStop(.75,sky[1]);c.fillStyle=g;c.fillRect(0,0,w,h)
   c.fillStyle='#fff9cd'
   if(n>0)for(let j=0;j<250;j++)star(c,Math.random()*768,Math.random()*700,Math.random()*6)
   c.beginPath();c.arc(490,315,86,0,tau);c.fill()
   if(n!==3)for(let i=0;i<42;i++){
     c.fillStyle=n===0?'#fff9e186':n>=4?'#36245088':'#9de2dc38'
     c.beginPath();c.ellipse(Math.random()*w,100+sin(i*7)*94+i*11,170,50,0,0,tau);c.fill()
   }
   for(let i=0;i<3;i++){
     c.fillStyle=n===0?['#96bbc5','#5f95a4','#366f7a'][i]:['#494883','#303965','#232344'][i]
     c.beginPath();c.moveTo(0,h)
     for(let x=0;x<850;x+=60)c.lineTo(x,650+i*125+sin(x*.012+i)*82+cos(x*.051)*39)
     c.lineTo(850,h);c.fill()
     if(i===1)for(let x of [70,150,205,620,698]){
       let y=524+sin(x)*100;c.fillRect(x,y,74,340)
       c.beginPath();c.moveTo(x-9,y);c.lineTo(x+37,y-145);c.lineTo(x+83,y);c.fill()
       c.save();c.fillStyle='#ffeab9';for(let j=0;j<4;j++)c.fillRect(x+32,y+24+j*50,11,26);c.restore()
     }
   }
 })
}
const glow=paint('halo',128,128,c=>{
 let g=c.createRadialGradient(64,64,0,64,64,64)
 for(let [k,v] of [[0,'#fff'],[.27,'#ffffff70'],[1,'#ffffff00']])g.addColorStop(k,v)
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
function node(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
const group=(p,...a)=>node(p,new T.Group(),...a)
// Shared reflection probe with two strips of tall windows and a warm hearth.
const probe=paint('probe',512,256,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h)
 for(let [t,col] of [[0,'#67749c'],[.32,'#ffeaca'],[.49,'#6c4a5e'],[.52,'#39243e'],[.85,'#d58c59'],[1,'#362140']])g.addColorStop(t,col)
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let x of [18,31,44,260,280,300,460]){c.fillStyle='#fffcde';c.fillRect(x,36,9,92)}
})
probe.mapping=T.EquirectangularReflectionMapping
const metals=new Set([copper,brass,gold])
const velvet=paint('damask',256,256,(c,w,h)=>{
 c.fillStyle='#faeeee';c.fillRect(0,0,w,h)
 for(let i=0;i<7;i++)for(let j=0;j<7;j++){
   let x=i*48+(j%2)*24,y=j*44
   let g=c.createRadialGradient(x,y,0,x,y,23)
   g.addColorStop(0,'#350020c9');g.addColorStop(1,'#7c275000')
   c.fillStyle=g;c.fillRect(x-24,y-24,48,48)
   c.strokeStyle='#4b14342b';c.beginPath();c.moveTo(x-24,y+44);c.lineTo(x,y);c.lineTo(x+24,y+44);c.stroke()
 }
})
function cushion(p,col,x,y,z,w,h,d,map=grain,curve=.12){
 let geo=reuse('fillet'+curve,()=>{
   let g=new T.BoxGeometry(1,1,1,4,4,4),pos=g.attributes.position
   for(let j=0;j<pos.count;j++){
     let v=new V().fromBufferAttribute(pos,j),core=v.clone().clampScalar(-.5+curve,.5-curve)
     let point=v.sub(core).normalize().multiplyScalar(curve).add(core)
     pos.setXYZ(j,point.x,point.y,point.z)
   }
   g.computeVertexNormals();return g
 })
 return mesh(p,geo,col,x,y,z,w,h,d,map)
}
function lathe(p,key,profile,col,x,y,z,r,h){
 const geo=reuse(key,()=>new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),key==='flacon'?9:16))
 return mesh(p,geo,col,x,y,z,r,h,r)
}
function curve(p,key,c,pts,r){
 const g=reuse('spline'+key,()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),20,r,7,false))
 return mesh(p,g,c,0,0,0,1,1,1)
}
function crest(p,y,z,r,c){
 circle(p,brass,0,y,z,r,.082,false)
 for(let i=0;i<4;i++){
   let a=i*PI/2
   box(p,c,sin(a)*r*.58,y+cos(a)*r*.58,z,r*.17,r*.72,.038).rotation.z=-a
 }
 jewel(p,gold,0,y,z+.04,r*.34)
}
function chair(p,w,d){
 let r=w/2,l=d/2
 cushion(p,wood,0,-.32,0,w,.27,d)
 cushion(p,brass,0,-.28,0,w+.022,.074,d+.03)
 cushion(p,0xc43b4b,0,-.12,.03,w-.25,.31,d-.03,velvet,.23)
 cushion(p,oak,0,.68,-l,w,2.1,.34)
 cushion(p,brass,0,.72,-l+.08,w-.17,2.01,.36)
 cushion(p,0xac2449,0,.71,-l+.17,w-.28,1.9,.45,velvet,.22)
 for(let k=0;k<3;k++)for(let j=-1;j<2;j++)ball(p,brass,j*.56+(k%2?.2:0),.44+k*.43,-l+.412,.052)
 for(let s of [-1,1]){
   let x=s*(r-.099)
   for(let a of [-1,1]){
     lathe(p,'turned',[[.7,0],[1,.09],[.65,.21],[.54,.48],[1,.73],[.88,1]],oak,x*.9,-.88,a*(l-.27),.155,.53)
     drum(p,brass,x*.9,-.81,a*(l-.27),.12,.058)
   }
   cushion(p,0x972343,x,.1,0,.32,.5,d,velvet,.24)
   drum(p,oak,x,.32,0,.162,d+.06,1,16).rotation.x=PI/2
   circle(p,brass,x,.32,l+.049,.13,.18,false)
   jewel(p,gold,x,.32,l+.069,.065)
   drum(p,wood,x,.67,-l,.125,2.2);ball(p,brass,x,1.8,-l,.15)
   for(let y of [.29,1.54])drum(p,brass,x,y,-l,.15,.105)
 }
 curve(p,'throne',honey,[[-1.28,1.64,-l],[-.65,1.8,-l],[0,2.06,-l],[.65,1.8,-l],[1.28,1.64,-l]],.095)
 crest(p,1.81,-l+.075,.234,0xffbb60)
}
function chest(p,b,anim){
 const w=b.length,d=b.width,h=b.h,r=w/2,l=d/2
 let base=group(p),lid=group(p,0,-.22,-l)
 cushion(base,ebony,0,-h/2-.116,0,w,h-.23,d)
 for(let j=0;j<4;j++)beam(base,j%2?honey:oak,0,-.245-(j+.5)*(h-.28)/4,0,w+.008,(h-.28)/4-.018,d+.03)
 cushion(lid,oak,0,.109,l,w+.02,.235,d+.07)
 for(let s of [-1,1]){
   let x=s*r*.69
   for(let z of [-l,l]){
     box(base,brass,x,-h*.55,z,.118,h-.18,.104)
     for(let j of [.37,.76])ball(base,gold,x,-h*j,z*1.065,.044)
   }
   box(lid,brass,x,.118,l,.13,.257,d+.113)
   beam(base,wood,s*r,-h*.57,0,.096,h-.24,d)
   circle(base,brass,s*(r+.069),-.56,0,.132,.21,false).rotation.y=PI/2
 }
 box(lid,brass,0,0,d+.066,.38,.38,.084).rotation.z=PI/4
 circle(lid,gold,0,0,d+.13,.116,.22,false)
 ball(lid,ink,0,0,d+.14,.053)
 const jaw=group(p,0,-.23,0)
 box(jaw,0x310c25,0,0,0,w*.96,.05,d*.94)
 const teeth=group(lid),eyes=group(lid)
 for(let j=-4;j<=4;j++){
   let x=j*w*.099
   drum(teeth,cream,x,-.107,d-.08,.09,.26,0,7).rotation.z=PI
   drum(jaw,cream,x,.089,l-.06,.082,.2,0,7)
 }
 for(let s of [-1,1]){
   let x=s*r*.46
   ball(eyes,0xff3411,x,.11,d+.06,.117,true).scale.set(.148,.065,.065)
   halo(eyes,0xff381a,x,.11,d+.09,.63)
   box(eyes,ink,x,.117,d+.135,.032,.105,.034)
 }
 for(let part of [base,lid,teeth,jaw,eyes])batch(part)
 anim.push(t=>{
   const f=b.progress,open=b.warning?.18*b.charge:b.hot?.18+.92*Math.sin(Math.min(1,f*1.85)*PI*.98):b.recover?.23*(1-b.cooling):0
   lid.rotation.x=-open
   lid.rotation.z=b.warning?.045*sin(t*39)*b.charge:0
   eyes.visible=b.warning||b.hot||b.recover
   jaw.visible=teeth.visible=open>.11
   base.position.y=b.hot?.09*sin(f*PI):0
 })
}
function mesh(p,geo,col,x,y,z,w,h,d,map=null,lit=false){
 let mat=reuse('m'+col+'-'+map?.id+'-'+lit,()=>!lit&&metals.has(col)?
   new T.MeshStandardMaterial({color:col,map,envMap:probe,envMapIntensity:1.55,metalness:.67,roughness:.27}):
   new (lit?T.MeshBasicMaterial:T.MeshLambertMaterial)({color:col,map}))
 let m=node(p,new T.Mesh(geo,mat),x,y,z);m.scale.set(w,h,d);m.castShadow=!lit;m.receiveShadow=true;return m
}
const box=(p,c,x,y,z,w,h,d,map,lit)=>mesh(p,reuse('b',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,map,lit)
const beam=(p,c,x,y,z,w,h,d)=>box(p,c,x,y,z,w,h,d,grain)
const drum=(p,c,x,y,z,r,h,t=1,s=16,lit=false)=>mesh(p,reuse('d'+t+'-'+s,()=>new T.CylinderGeometry(t,1,1,s)),c,x,y,z,r,h,r,null,lit)
const ball=(p,c,x,y,z,r,lit=false)=>mesh(p,reuse('s',()=>new T.SphereGeometry(1,10,7)),c,x,y,z,r,r,r,null,lit)
const jewel=(p,c,x,y,z,r)=>mesh(p,reuse('j',()=>new T.OctahedronGeometry()),c,x,y,z,r,r*1.52,r,null,true)
function circle(p,c,x,y,z,r,b=.034,flat=true){
 let m=mesh(p,reuse('c'+b,()=>new T.TorusGeometry(1,b,6,40)),c,x,y,z,r,r,r)
 if(flat)m.rotation.x=PI/2;return m
}
function line(p,c,a,b,r=.04){
 const u=new V(...a),v=new V(...b),mid=u.clone().lerp(v,.5)
 const m=drum(p,c,...mid.toArray(),r,u.distanceTo(v),1,8)
 m.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return m
}
function halo(p,col,x,y,z,r){
 let m=node(p,new T.Sprite(reuse('halo'+col,()=>new T.SpriteMaterial({map:glow,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))),x,y,z)
 m.scale.setScalar(r);return m
}
// Share mesh data across copies and collapse the static architecture by geometry and texture.
function batch(p){
 let lists=new Map()
 p.updateMatrixWorld(true)
 const inv=p.matrixWorld.clone().invert()
 p.traverse(o=>{
   if(!o.isMesh)return
   const key=o.geometry.id+'-'+o.material.map?.id+'-'+o.material.type+'-'+o.material.roughness+'-'+o.castShadow
   if(!lists.has(key))lists.set(key,[])
   lists.get(key).push(o)
 })
 for(let a of lists.values()){
   if(a.length<2)continue
   let f=a[0],mat=reuse('white'+f.material.type+f.material.roughness+'-'+f.material.map?.id,()=>{let m=f.material.clone();m.color.set(0xffffff);return m})
   let m=new T.InstancedMesh(f.geometry,mat,a.length)
   a.forEach((v,i)=>{m.setMatrixAt(i,inv.clone().multiply(v.matrixWorld));m.setColorAt(i,v.material.color);v.removeFromParent()})
   m.castShadow=f.castShadow;m.receiveShadow=true;p.add(m)
 }
}
function book(p,x,y,z,w,d,h,i){
 let c=covers[i%6],q=group(p,x,y,z)
 for(let k of [-1,1])cushion(q,c,0,k*h*.43,0,w,h*.16,d,null)
 for(let s of [-1,1])for(let t of [-1,1])box(q,brass,s*w*.439,h*.51,t*d*.391,w*.085,.018,d*.143)
 for(let k of [-1,0,1])box(q,0xd7aa75,0,k*h*.19,0,w*.955,.01,d*.965)
 box(q,cream,0,0,0,w*.95,h*.8,d*.96)
 box(q,c,0,0,d*.47,w,h,d*.115)
 for(let a of [-1,1])box(q,brass,a*w*.36,0,d*.531,w*.04,h,.015)
}
function rows(p,y,z,w,count=8){
 for(let j=0;j<count;j++){
   let h=.48+.22*(1+sin(y+j*14)),x=(j-(count-1)/2)*w/count
   box(p,covers[(j+Math.floor(Math.abs(y)*6))%6],x,y+h/2,z,w/count-.023,h,.45)
   for(let k of [.14,.78])box(p,brass,x,y+h*k,z+.23,w/count-.05,.035,.02)
 }
}
function bottle(p,x,y,z,c,s=1){
 let g=group(p,x,y,z);g.scale.setScalar(s)
 let glass=lathe(g,'flacon',[[0,0],[.77,0],[1,.12],[.98,.37],[.76,.49],[.36,.55],[.36,.67]],c,0,0,0,.24,1)
 glass.material=reuse('glass'+c,()=>new T.MeshStandardMaterial({color:c,roughness:.12,metalness:.19,envMap:probe,envMapIntensity:1.9,emissive:c,emissiveIntensity:.23}))
 drum(g,brass,0,.67,0,.117,.08,1,8);drum(g,oak,0,.76,0,.08,.105,1,8)
 box(g,cream,0,.26,.23,.17,.13,.02);box(g,0xffffff,-.085,.325,.174,.034,.085,.025,null,true)
}
function candle(p,x,y,z){
 drum(p,brass,x,y+.04,z,.2,.08);drum(p,cream,x,y+.26,z,.104,.4)
 jewel(p,0xffdb6a,x,y+.6,z,.107);halo(p,0xff8528,x,y+.61,z,1.3)
}
function ornate(p,x,y,z,w,h,c){
 beam(p,c,x,y,z,w,h,.14)
 for(let s of [-1,1]){
   beam(p,honey,x+s*(w/2-.08),y,z+.09,.07,h-.12,.06)
   beam(p,honey,x,y+s*(h/2-.08),z+.09,w-.12,.07,.06)
 }
 box(p,brass,x,y,z+.095,.23,.23,.07).rotation.z=PI/4
}
function cauldron(p,r,c){
 drum(p,ink,0,-r*.87,0,r*.63,r*.6,1.52)
 drum(p,ebony,0,-r*.41,0,r*.96,r*.34,.86)
 circle(p,brass,0,-.17,0,r*.85,.09)
 drum(p,c,0,-.065,0,r*.77,.11,1,26,true)
 for(let k of [-1,1])circle(p,brass,k*r*.92,-.42,0,.21,.23,false)
}
function surface(p,w,d,c=oak,h=.24){
 cushion(p,c,0,-h/2,0,w,h,d)
 cushion(p,wood,0,-h-.04,0,w*.94,.08,d*.95)
 box(p,brass,0,-h*.68,0,w+.022,.036,d+.022)
}
function platform(p,b,n){
 let {kind:k,width:w,length:d,h,i}=b,r=w/2,l=d/2,c=colors[n],a=light[n]
 switch(k){
 case 'chair':chair(p,w,d);break
 case 'wardrobe':case 'drawers':case 'chest':
   cushion(p,wood,0,-h/2,0,w-.16,h-.18,d-.23)
   for(let side of [-1,1]){
     let panel=group(p,side*(r-.07),-h/2,0);panel.rotation.y=side*PI/2
     ornate(panel,0,0,0,d-.21,h-.45,oak);crest(panel,0,.17,.29,honey)
     for(let j of [-1,1])drum(p,honey,side*(r-.11),-h/2,j*(l-.1),.115,h-.17)
   }
   surface(p,w,d,k==='chest'?oak:honey)
   beam(p,oak,0,-h+.09,0,w,.17,d)
   if(k==='wardrobe'){
     for(let s of [-1,1]){
       ornate(p,s*w*.222,-h*.52,l-.12,w*.43,h-.66,oak)
       ball(p,gold,s*.16,-h*.5,l+.07,.087)
     }
   }else if(k==='drawers'){
     for(let j=0;j<3;j++){ornate(p,0,-.52-.41*j,l-.1,w-.26,.38,oak);for(let s of [-1,1])ball(p,gold,s*.75,-.53-.41*j,l+.08,.07)}
   }else{
     for(let s of [-1,1])box(p,brass,s*r*.65,-h/2,0,.13,h+.02,d+.02)
     box(p,brass,0,-.32,l,.46,.49,.11);ball(p,ink,0,-.36,l+.05,.075)
   }
   break
 case 'desk':
   surface(p,w,d,honey,.15)
   for(let s of [-1,1])for(let t of [-1,1]){drum(p,wood,s*r*.82,-h*.58,t*l*.8,.102,h*.84,1.47);ball(p,honey,s*r*.82,-.68,t*l*.8,.13)}
   box(p,c,0,.005,0,w*.76,.012,d*.69,fabric(n))
   if(n===2)bottle(p,-.88,0,-.82,a)
   else {drum(p,cream,-.83,.112,-.76,.115,.74).rotation.x=PI/2;drum(p,brass,-.83,.112,-.76,.13,.10).rotation.x=PI/2}
   break
 case 'books':case 'book':
   let m=k==='book'?1:Math.round(h/.3)
   for(let j=0;j<m;j++)book(p,0,-(j+.5)*h/m,0,w,d,h/m,j+i)
   break
 case 'rack':case 'case':
   beam(p,ebony,0,-h/2,-l+.09,w-.1,h,.18)
   for(let s of [-1,1])beam(p,oak,s*(r-.1),-h/2,0,.165,h,d)
   surface(p,w,d)
   for(let j=1.48;j<h;j+=1.17){
     beam(p,honey,0,-j-.08,0,w,.16,d)
     if(k==='rack')for(let q=-2;q<=2;q++)bottle(p,.465*q,-j,l-.36,[0x39e799,0xdd4e72,0x76adff,0xffb937,0xbd67ee][q+2],.87)
     else rows(p,-j,l-.32,w-.35)
   }
   break
 case 'mantel':
   surface(p,w,d,honey)
   beam(p,0x9b5142,0,-h/2,-.18,w-.23,h-.25,d-.49)
   box(p,ink,0,-h+1,l-.36,w*.7,2,.12)
   for(let j=0;j<9;j++)box(p,0xeb7240,(j-4)*.21,-h+.48,l-.24,.19,.61+sin(j*3)*.42,.23,null,true)
   for(let s of [-1,1])for(let j=.24;j<h-.36;j+=.46)box(p,0xac6850,s*(r-.23),-h+j,l-.2,.44,.43,.43)
   for(let j=0;j<7;j++)box(p,0xf5b476,1.02*cos(PI*j/6),-h+1.79+.78*sin(PI*j/6),l-.18,.44,.48,.41).rotation.z=PI*j/6
   halo(p,0xff7615,0,-h+.7,l,4)
   break
 case 'clock':
   surface(p,w,d,honey)
   beam(p,wood,0,-1.34,0,w-.27,2.4,d-.18)
   drum(p,cream,0,-1.39,l,.97,.15,1,32).rotation.x=PI/2;circle(p,brass,0,-1.39,l+.1,.985,.085,false)
   for(let j=0;j<12;j++)box(p,wood,.79*sin(j*PI/6),-1.39+.79*cos(j*PI/6),l+.09,.065,.185,.05).rotation.z=-j*PI/6
   for(let [x,y] of [[.45,.42],[-.65,.3]])line(p,ebony,[0,-1.39,l+.13],[x,y-1.39,l+.13],.05)
   ball(p,brass,0,-1.39,l+.15,.1);break
 case 'barrel':
   drum(p,oak,0,-h/2,0,r*.93,h,1,12)
   for(let j of [.1,.5,.9])drum(p,brass,0,-h*j,0,r*.966,.106,1,12)
   for(let j=0;j<12;j++)beam(p,honey,r*.91*sin(j*PI/6),-h/2,r*.91*cos(j*PI/6),.046,h,.046)
   circle(p,honey,0,-.05,0,r*.91,.06);break
 case 'pot':cauldron(p,r,0x53ffb7);break
 case 'lamp':
   drum(p,brass,0,-.15,0,r,.26,.96,12)
   drum(p,a,0,-.76,0,.51,.95,1.93,8,true)
   drum(p,brass,0,-1.33,0,.21,.28,2.8)
   for(let j=0;j<8;j++)line(p,wood,[.51*sin(j*PI/4),-1.25,.51*cos(j*PI/4)],[sin(j*PI/4),-.24,cos(j*PI/4)],.055)
   halo(p,a,0,-1.1,0,3);break
 case 'scope':case 'pipe':
   let rad=k==='scope'?.53:.29
   for(let z of k==='scope'?[0]:[-.46,0,.46]){
     drum(p,k==='scope'?ink:copper,0,-rad,z,rad,w).rotation.z=PI/2
     for(let x of [-r+.08,0,r-.08])drum(p,brass,x,-rad,z,rad+.05,.16).rotation.z=PI/2
     if(k==='scope')for(let s of [-1,1]){
       drum(p,a,s*r,-rad,0,.47,.03,1,18,true).rotation.z=PI/2
       line(p,honey,[0,-.66,0],[s,-b.y,s*.65],.11)
     }
   }
   break
 case 'gear':case 'orbit':
   drum(p,0x3e3966,0,-.2,0,r*.87,.32,1,32)
   drum(p,copper,0,-.06,0,r*.43,.115,1,20)
   for(let j=0;j<8;j++){
     let a=tau*j/8
     cushion(p,brass,r*.59*sin(a),-.074,r*.59*cos(a),.105,.09,r*.57,null).rotation.y=a
     drum(p,gold,r*.78*sin(a),-.022,r*.78*cos(a),.043,.05,1,6)
   }
   jewel(p,light[n],0,.04,0,.146)
   circle(p,gold,0,-.23,0,r*.98,.043)
   for(let t of [.4,.8,.93])circle(p,brass,0,-.06,0,r*t,.062)
   if(k==='gear')for(let j=0;j<14;j++)box(p,brass,r*.915*sin(j*tau/14),-.18,r*.915*cos(j*tau/14),.29,.34,.34).rotation.y=j*tau/14
   for(let j=0;j<6;j++)jewel(p,a,r*.6*sin(j*PI/3),-.05,r*.6*cos(j*PI/3),.084)
   break
 case 'planet':
   let planet=ball(p,[0xab5490,0x436ecb,0x179ba8][i%3],0,-.88,0,r)
   planet.scale.y=.87
   for(let j of [-.6,-.4,.15,.34])circle(p,j<0?0xb480cd:0x79cfff,0,-.88+.87*j,0,r*Math.sqrt(1-j*j),.034)
   circle(p,gold,0,-.85,0,r*1.25,.077).rotation.x=1.3
   drum(p,brass,0,-.065,0,r*.91,.13,1,24);circle(p,a,0,.01,0,r*.78)
   break
 case 'bridge':
   box(p,0x546acb,0,-.14,0,w,.26,d)
   for(let x of [-.84,0,.84])jewel(p,cream,x,0,0,.096)
   for(let z of [-l,l])box(p,a,0,-.09,z,w,.11,.08,null,true)
   break
 case 'duct':case 'plank':case 'beam':case 'gallery':
   for(let j=0;j<4;j++)beam(p,k==='duct'?0x586673:j%2?oak:honey,0,-.16,(j-1.5)*d/4,w,.32,d/4-.023)
   for(let s of [-1,1])box(p,k==='duct'?copper:wood,s*(r-.18),-.16,0,.13,.34,d+.035)
   break
 default:
   surface(p,w,d,honey)
   for(let s of [-1,1])line(p,wood,[s*r*.77,-.32,l*.63],[s*r*.77,-1.45,-l],.09)
   if(k==='shelf'||k==='slide')rows(p,.005,-l+.23,w*.86)
 }
 if(!['book','planet','pot','orbit','gear','scope','pipe'].includes(k)){
   // Small brass inlays catch light along the climb without arrows.
   for(let s of [-1,1])box(p,gold,s*w*.335,.017,d*.302,.13,.022,.13,null,true).rotation.y=PI/4
 }
}
function windowBay(q,n,y){
 const p=group(q,0,y,.12),w=4.8,h=n===3?8:5.7
 box(p,0xffffff,0,0,0,w,h,.14,vista(n),true)
 for(let s of [-1,1]){
   beam(p,honey,s*w/2,0,.13,.24,h+.6,.3)
   beam(p,oak,0,s*h/2,.12,w+.68,.3,.48)
   beam(p,wood,s*.88,0,.13,.083,h,.14)
   beam(p,wood,0,s*h*.27,.13,w,.09,.16)
   beam(p,brass,s*(w/2-.49),h/2-.48,.16,.13,1.42,.15).rotation.z=s*.785
   if(n<3){
     const shade=colors[n]
     for(let j=0;j<4;j++)drum(p,shade,s*(w/2+.24-j*.22),0,.29,.238,h+.11,1.32,10)
     box(p,brass,s*(w/2-.09),-.8,.29,1.09,.22,.59)
   }
 }
 jewel(p,gold,0,h*.27,.23,.2)
}
function walls(base,map){
 let {n,y:H}=map
 const skin=group(base);skin.scale.set(1.4,1,1.4)
 for(let side=0;side<4;side++){
   let p=group(skin);p.rotation.y=(1-side)*PI/2;p.translateZ(-12)
   for(let j=0;j<24;j++){
     let col=[0x9c5e40,0x23504b,0x226173,0x333662,0x493349][n]
     beam(p,col,0,(j+.5)*H/24,-.14,24,H/24-.016,.28)
   }
   for(let x of [-11.7,-8,-3.3,3.3,8,11.7]){
     beam(p,wood,x,H/2,.13,.47,H,.44)
     beam(p,oak,x,H/2,.33,.31,H,.14)
     for(let y of [.5,H*.5,H-.56])box(p,brass,x,y,.23,.58,.13,.57)
   }
   for(let y of [.28,H*.5,H-.28])beam(p,wood,0,y,.12,24,.35,.42)
   for(let x of [-5.64,5.64]){
     let q=group(p,x)
     if(n===1||n===2){
       beam(q,ebony,0,H/2,.16,4.27,H,.31)
       for(let j=0;j<H-1;j+=n===1?1.2:2.4){
         beam(q,oak,0,j,.47,4.3,.15,.91)
         if(n===1)rows(q,j+.09,.61,4.1,14)
         else for(let a=-1;a<=1;a++)bottle(q,1.3*a,j+.09,.56,covers[(a+2+Math.floor(j))%6],1.2)
       }
     }else{
       for(let y of [H*.25,H*.75]){
         let banner=group(q,0,y,.2)
         box(banner,0xffffff,0,0,0,2.4,4,.09,fabric(n))
         for(let s of [-1,1])drum(banner,brass,0,s*2,0,.10,2.95).rotation.z=PI/2
       }
     }
   }
   for(let y of [H*.25,H*.75])windowBay(p,n,y)
   for(let x of [-10.1,10.1])for(let y of [H*.23,H*.7]){
     if(n===2){
       if(y>H*.5)continue
       drum(p,copper,x,H/2,.43,.21,H)
       for(let j=1;j<H;j+=2.8)drum(p,brass,x,j,.43,.26,.18)
     }else{
       beam(p,oak,x,y,.47,2,.15,1.06)
       if(n===0||n===1)rows(p,y+.08,.45,1.9,6)
       if(n===4){
         for(let j=0;j<=6;j++)line(p,0xae9bbd,[x-1,y+1.9,.45],[x+cos(j*.26)*2-1,y+1.9-2*sin(j*.26),.45],.014)
         for(let v of [.55,1,1.5,1.92])line(p,0xae9bbd,[x-1+v,y+1.9,.45],[x-1,y+1.9-v,.45],.015)
       }
       candle(p,x,y+.095,.83)
     }
   }
 }
 skin.traverse(o=>o.castShadow=false)
 for(let b of map.blocks.filter(p=>p.ceiling||p.kind==='exit')){
   beam(base,wood,b.x,b.y-b.h/2,b.z,b.w,b.h,b.d).castShadow=false
   for(let j=-b.w/2+.5;j<b.w/2;j++)beam(base,oak,b.x+j,H-.36,b.z,.96,.04,b.d).castShadow=false
 }
 for(let x of [-10.8,9.3])beam(base,brass,x,H-.18,12.4,.12,.4,8.8)
 beam(base,honey,-.75,H-.16,8,20.1,.37,.16)
 if(n<4){
   // Through the opening the player sees the next storey's landing.
   const landing=group(skin,0,H,0)
   for(let i=0;i<4;i++){
     let q=group(landing);q.rotation.y=i*PI/2;q.translateZ(-12)
     beam(q,[0x23504b,0x226173,0x333662,0x493349][n],0,9,-.15,24,18,.3)
     windowBay(q,n+1,4.9)
     for(let x of [-11.6,-8,-3.3,3.3,8,11.6])beam(q,wood,x,9,.17,.4,18,.38)
     for(let y of [.24,9,17.8])beam(q,honey,0,y,.19,24,.25,.4)
     for(let x of [-5.62,5.62])box(q,0xffffff,x,4.65,.18,2.4,4,.09,fabric(n+1))
   }
   beam(landing,wood,0,18,0,24,.28,24).castShadow=false
   box(landing,0xffffff,0,.026,0,10,.03,11.3,fabric(n+1)).castShadow=false
   circle(landing,light[n+1],-8.5,.04,8.5,1.34,.024)
   for(let s of [-1,1])candle(landing,-8.12,.04,8.5+1.88*s)
 }
 if(n===4){
   for(let j=-10;j<=10;j+=4)for(let s of [-1,1])beam(skin,wood,j,H-1.6,s*11.4,.3,.34,2.2).rotation.x=s*.65
   for(let s of [-1,1])beam(base,honey,-10.8,H+1.54,12+s*2,.24,3.4,.28)
   beam(base,honey,-10.8,H+3.16,12,.26,.34,4.5)
 }
}
function interior(base,live,map,anim){
 const {n,y:H}=map
 let boards=group(base);boards.scale.set(1.4,1,1.4)
 for(let j=0;j<32;j++)for(let k=0;k<4;k++){
   let b=beam(boards,[oak,0x985938,0xab6942,0x955033][(j+3*k)%4],(k-1.5)*6,-.16,(j-15.5)*.75,5.982,.32,.737)
   if(n>0)b.material=reuse('floor'+n+((j+k)%2),()=>new T.MeshLambertMaterial({color:[oak,0x625048,0x425560,0x403864,0x563e43][n],map:grain}))
 }
 box(base,0xffffff,0,.018,0,10,.032,13,fabric(n))
 walls(base,map)
 for(let j=0;j<5;j++)beam(base,oak,0,.145*(j+1),5-j*.69,3-.05*j,.29*(j+1),.68)
 for(let s of [-1,1]){
   line(base,wood,[1.36*s,.78,5.25],[1.36*s,2.12,2.08],.105)
   for(let j=0;j<5;j++)drum(base,honey,1.36*s,.45+.31*j,5-j*.69,.081,.87)
 }
 for(let j=0;j<5;j++){
   let g=group(live,sin(j*2.7),2+j*.42,1.92-j*.21)
   beam(g,oak,0,0,0,1.37,.19,.55).rotation.z=j*1.41
   jewel(g,0xff558d,.35,0,0,.086);anim.push(t=>{g.visible=n!==2||!map.quest.scene;g.rotation.y=t*.27+j;g.position.y=2+j*.42+.21*sin(t+j)})
 }
 if(n===0){
   surface(group(base,0,1.05,-1.7),3.15,1.9,honey)
   for(let s of [-1,1])for(let k of [-1,1])drum(base,wood,1.35*s,.43,-1.7+.75*k,.13,.86)
   book(base,.39,1.17,-1.6,1.1,.85,.23,3)
   for(let x of [-1.12,-.78,1.22])candle(base,x,1.05,-1.8)
   let fire=node(live,new T.PointLight(0xff8734,12,8),-1,2,-1.5)
   anim.push(t=>fire.intensity=10+2*sin(13*t)+sin(18*t))
 }
 if(n===1){
   for(let j=0;j<12;j++){
     let g=group(base,3.7*sin(j*PI/6),.07,3.7*cos(j*PI/6));g.rotation.y=j*PI/6
     for(let s of [-1,1])box(g,light[1],s*.11,0,0,.058,.02,.56,null,true).rotation.y=s*.52
     box(g,light[1],0,0,.18,.38,.02,.06,null,true)
   }
 }
 if(n===1)for(let j=0;j<15;j++){
   let g=group(live,4*sin(j),3+j*.84,4*cos(j))
   if(j%2)book(g,0,0,0,1.02,.76,.17,j)
   else {drum(g,cream,0,0,0,.14,1.2);drum(g,brass,0,0,0,.15,.14);g.rotation.z=1}
   batch(g)
   anim.push(t=>{
     let a=t*.6+j+(map.quest?.event>=0?(t-map.quest.event)*1.3*(1-map.quest.dispersion):0)
     g.rotation.y=a;g.position.set(4*sin(a),3+j*.84+.34*sin(t+j),4*cos(a))
   })
 }
 if(n===2){
   for(let j=0;j<7;j++){
     let mist=node(live,new T.Sprite(reuse('vapour'+j,()=>new T.SpriteMaterial({map:glow,color:0x84ffdb,transparent:true,depthWrite:false}))))
     anim.push(t=>{let f=(j/7+(t+map.quest.scene*duration(n))*.27)%1;mist.position.set(sin(t+j)*f,2+f*3,-1.7+cos(j)*.34);mist.scale.setScalar(1.7+f*2.6);mist.material.opacity=.39*(1-f)*inflow(map.quest)})
   }
   for(let j=0;j<12;j++){let m=ball(live,0x81ffcd,.83*sin(j),2,-1.7+.82*cos(j),.13,true)
     anim.push(t=>{let u=((t+map.quest.scene*duration(n))*.56+j*.19)%1;m.position.y=1.69+u*2;m.scale.setScalar(.155*(1-u)*inflow(map.quest))})}
 }
 if(n===3){
   // A brass refractor on a three-legged mount.
   let scope=group(live,0,2.4,-1.7)
   for(let j=0;j<3;j++)line(scope,honey,[0,0,0],[1.35*sin(tau*j/3),-1.42,1.35*cos(tau*j/3)],.11)
   let tube=group(scope);tube.rotation.z=-1.05
   drum(tube,ink,0,.2,0,.32,4,1.86)
   for(let y of [-1.77,-.44,.28,1.47,2.16])drum(tube,brass,0,y,0,.51+y*.071,.155)
   drum(tube,light[n],0,2.25,0,.53,.04,1,20,true)
   anim.push(t=>scope.rotation.y=.35*sin(t*.4))
   drum(base,brass,0,.56,-1.7,1.56,1.12,.68)
   ball(base,gold,0,5.1,-1.7,.74,true);halo(base,0xff9834,0,5.1,-1.7,5)
   for(let j=0;j<17;j++){
     const coord=i=>[4*cos(i*.8),H-2.8+sin(i*1.4),4*sin(i*.8)]
     jewel(base,cream,...coord(j),.12);line(base,light[n],coord(j),coord(j+1),.017)
   }
 }
 if(n===4){
   let g=group(live,0,0,-1.7);anim.push(t=>{g.scale.y=1+.049*sin(t*4);g.rotation.z=.038*cos(t*3)})
   beam(g,wood,0,1,0,2.4,2,1.7)
   for(let j=-6;j<=6;j++)drum(g,0xb9a7a5,j*.2,1.08,0,1+sin(j)*.04,2.16,.85).scale.x=.22
   circle(g,brass,0,2.28,0,.61,.09,false).rotation.z=.22
 }
}
function rooftop(base,live,anim){
 for(let j=0;j<36;j++)for(let k=0;k<24;k++){
   let m=box(base,[0x614269,0x50335b,0x804858,0x6a3b62][(k+j*3)%4],k-11.5+j%2*.35,-.118,(j-17.5)*.6667,.985,.18,.69);m.rotation.x=-.077
 }
 for(let x of [-7,7])for(let z of [-5,5]){
   for(let j=0;j<10;j++)for(let k of [-1,1])box(base,j%2?0x79415a:0x9a5354,x+k*.448,.15+j*.3,z,.885,.286,1.78)
   box(base,ebony,x,3.1,z,2.09,.24,2.09)
   drum(base,ink,x,3.23,z,.65,.08)
 }
 for(let j=0;j<42;j++){
   let g=group(base,30*sin(j*2.4),-6+sin(j)*6,30*cos(j*2.4))
   drum(g,0x292041,0,-10,0,2.4,20,1,8)
   drum(g,0x3c214f,0,3.2,0,2.87,6.4,0,8)
   for(let k=0;k<8;k++)box(g,cream,2.25*sin(k*PI/4),-1.5,2.25*cos(k*PI/4),.47,.96,.44,null,true)
 }
 for(let r of [4.1,4.42])circle(base,0xebaa65,0,.03,0,r,.009)
 for(let j=0;j<16;j++)jewel(base,light[4],4.24*sin(j*PI/8),.05,4.24*cos(j*PI/8),.14)
}
function broom(g){
 curve(g,'broomshaft',oak,[[-1.42,.09,.04],[-1.18,.19,0],[-.85,.13,0],[.1,0,0],[.7,0,0]],.064)
 for(let j=0;j<7;j++){
   let x=-1.24+j*.05
   drum(g,j%2?brass:wood,x,.17,0,.085,.044).rotation.z=PI/2-.14
 }
 jewel(g,0x8cfff9,-1.42,.09,0,.112);halo(g,0x40f8ff,-1.42,.1,0,.91)
 for(let j=0;j<37;j++){
   let a=j*2.4,r=.14+.25*(j%7)/6
   line(g,[0xf7b143,0x9a4e23,0xcc752b,0xffdc83][j%4],[.44,.064*sin(a),.064*cos(a)],[1.39+.12*sin(j*91),r*sin(a)-.11,r*cos(a)],.045)
 }
 for(let x of [.55,.69,.78])drum(g,brass,x,-.02,0,.19,.067).rotation.z=PI/2
 batch(g)
}
function grimoire(g,updates){
 const halves=[]
 drum(g,wood,0,0,0,.112,1.08).rotation.x=PI/2
 for(let s of [-1,1]){
   let cover=group(g)
   cushion(cover,0x803472,.444*s,-.076,0,.89,.108,1.16,null)
   for(let j=0;j<5;j++)box(cover,j%2?cream:0xe9c575,s*.433,j*.021,0,.789-j*.012,.021,1.07-j*.009)
   for(let z of [-.47,.47])box(cover,gold,.748*s,.02,z,.16,.18,.14)
   for(let j=0;j<6;j++)box(cover,0x8a5045,.427*s,.106,j*.106-.29,.38+.115*sin(j),.009,.014)
   jewel(cover,0x55ffdf,s*.45,.156,.35,.098)
   circle(cover,brass,s*.45,.125,.35,.159,.079)
   halves.push(cover);batch(cover)
 }
 let page=group(g)
 box(page,cream,.404,.119,0,.764,.018,.973)
 for(let j=0;j<4;j++)box(page,0x9a6b60,.41,.13,j*.13-.27,.42,.009,.017)
 batch(page)
 halo(g,0x2dffbd,0,.19,0,1.67)
 updates.push((t,p)=>{
   halves[0].rotation.z=-.34-.18*sin(12*t)
   halves[1].rotation.z=.34+.18*sin(12*t)
   page.rotation.z=.51+2.08*((t*2.4)%1)
   g.rotation.x=.22+.29*sin(t*5)
 })
}
function steamRig(g,updates){
 const valve=group(g,0,.16,-.45)
 for(let z of [-.52,.52]){
   drum(g,copper,0,-.17,z,.192,.42)
   for(let y of [-.21,-.055]){
     drum(g,brass,0,y,z,.265,.083)
     for(let j=0;j<6;j++)drum(g,ebony,.214*sin(j*PI/3),y+.036,z+.214*cos(j*PI/3),.038,.052,1,6)
   }
   drum(g,ink,0,.043,z,.13,.024)
   line(g,copper,[0,-.35,z],[.85,-.35,z],.086)
 }
 circle(valve,0xb32c41,0,0,0,.241,.15)
 for(let j=0;j<3;j++)box(valve,brass,0,0,0,.46,.046,.039).rotation.y=j*PI/3
 batch(valve)
 updates.push((t,p)=>{valve.rotation.y=3.1*(p.charge-p.cooling);valve.position.x=p.warning?.043*sin(t*70):0})
}
function trap(root,p,anim){
 const k=p.trap,g=group(root),danger=0xff5140,updates=[]
 const alert=group(root,0,.063),remnant=group(root)
 const load=group(root),w=p.width,d=p.length
 const frost=group(root,0,.052)
 if(p.trap!=='break'&&!p.arcane){
   for(let j=0;j<6;j++)jewel(frost,0x79faff,.41*w*sin(j*PI/3),0,.41*d*cos(j*PI/3),.055)
   batch(frost)
 }
 for(let j=0;j<4;j++){
   let q=group(alert,(j%2?1:-1)*w*.36,.064,(j<2?1:-1)*d*.35)
   jewel(q,danger,0,0,0,.084);halo(q,0xff172d,0,0,0,.92)
 }
 batch(alert)
 if(p.arcane||k==='blink'||k==='break'){
   for(let s of [-1,1]){
     box(remnant,p.arcane?0x4efffc:0x9d8eff,0,-.055,s*d*.47,w,.027,.031,null,true)
     box(remnant,p.arcane?0x4efffc:0x9d8eff,s*w*.47,-.055,0,.031,.027,d,null,true)
   }
   if(p.arcane){
     let sigil=group(remnant,0,.51,0)
     for(let j=0;j<2;j++)box(sigil,0x8befff,0,0,0,.076,.86,.076,null,true).rotation.z=j*PI/2
     circle(sigil,0x7affff,0,0,0,.5,.047,false)
     jewel(sigil,cream,0,0,0,.172);halo(sigil,0x41eefa,0,0,0,2.1)
     updates.push(t=>{sigil.rotation.y=t*1.6;sigil.position.y=.57+.12*sin(t*3)})
   }
 }
 
 if(k==='broom')broom(g)
 if(k==='fly'||k==='fall')grimoire(g,updates)
 if(['broom','fly','fall'].includes(k)){
   const tail=[]
   for(let i=0;i<14;i++)tail.push(jewel(root,i%2?0x88ffec:gold,0,0,0,.033))
   updates.push((t,b)=>{
     const f=b.progress,side=-2.5*cos(PI*f)
     if(k==='fall'){
       g.position.y=4*(1-f)+.14;g.rotation.z=3.4*f
     }else{
       g.position.set(.13*sin(PI*f),.76+.18*sin(PI*2*f),side)
       g.rotation.z=.27*sin(PI*2*f)
       g.rotation.y=.27+.41*sin(PI*f)+b.cooling*PI
     }
     if(b.warning)g.position.y+=.14*sin(t*16)
     for(let j=0;j<tail.length;j++){
       let m=tail[j],u=Math.max(0,f-.014*j)
       m.visible=b.hot&&u>0&&j<detailCount
       m.position.set(.28*sin(23*t+j),k==='fall'?4*(1-u):.74+.18*sin(j*6.7+t*16),k==='fall'?.26*cos(j):-2.5*cos(PI*u))
       m.scale.setScalar(.078*(1-j/16))
     }
   })
 }
 if(k==='steam'){
   steamRig(load,updates)
   updates.push((t,b)=>{load.position.x=b.warning?.033*sin(t*53):0})
 }
 if(k==='door'){
   const cupboard=group(load,0,0,-d*.48)
   beam(cupboard,wood,0,.76,-.38,w,1.59,.48)
   for(let s of [-1,1]){
     let hinge=group(cupboard,s*w*.475,0,-.08)
     ornate(hinge,-s*w*.235,.78,.01,w*.46,1.48,oak)
     ball(hinge,gold,-s*w*.396,.74,.15,.087)
     batch(hinge)
     updates.push((t,b)=>hinge.rotation.y=s*(b.warning?.059*sin(t*45):b.hot?1.63*sin(PI*b.progress*.83):b.recover?.83*(1-b.cooling):0))
   }
 }
 if(k==='junk'){
   beam(g,oak,0,0,0,2.4,.42,.45)
   for(let x of [-.86,.86])box(g,ink,x,0,0,.14,.45,.48)
   updates.push((t,b)=>{g.position.y=4*(1-b.progress)+.2;g.rotation.z=b.progress*4})
 }
 if(k==='swing'){
   cauldron(g,.68,0xff8437)
   let pivot=group(root,0,3.8,0)
   for(let s of [-1,1])line(pivot,brass,[s*.61,0,0],[s*.61,-3,0],.028)
   updates.push((t,b)=>{
     const z=2*cos(PI*b.progress)
     g.position.set(0,3.82-Math.sqrt(7.5-z*z),z)
     pivot.rotation.x=-Math.asin(z/3);pivot.visible=g.visible
   })
 }
 if(k==='fire')for(let s of [-1,1])candle(load,s*.68,0,-.62)
 if(k==='flask'){
   const flask=group(load,0,0,-.57)
   bottle(flask,0,.02,0,0xff354b,1.23)
   updates.push((t,b)=>{flask.visible=!b.hot;flask.rotation.z=b.warning?.11*sin(41*t):0;flask.scale.setScalar(b.recover?b.cooling:1)})
 }
 if(['steam','fire','flask','acid'].includes(k)){
   const steam=k==='steam',acid=k==='acid'
   if(acid)drum(g,0x8ddd15,0,.03,0,1,.05,1,23,true).scale.set(w*.48,.05,d*.46)
   let motes=[]
   for(let j=0;j<14;j++){
     let c=steam?0xf2fbff:acid?0xb3ff4d:j%2?0xff4a17:0xffdd52
     let m=steam?node(g,new T.Sprite(reuse('cloud'+j,()=>new T.SpriteMaterial({map:glow,color:c,depthWrite:false,transparent:true})))):jewel(g,c,0,0,0,.12)
     motes.push(m)
   }
   updates.push((t,b)=>{
     for(let j=0;j<motes.length;j++){
       let m=motes[j],u=(b.progress*1.9+j*.263)%1,a=j*2.39
       m.visible=j<detailCount
       m.position.set(.54*cos(a)*(.52+u),u*(acid?.36:1.9),.61*sin(a))
       m.scale.setScalar((steam?1.27+u:acid?.071:.235)*Math.max(.01,1-b.cooling))
       if(!steam&&!acid)m.scale.y*=1.6
       if(steam)m.material.opacity=(1-u*.74)*.89
     }
   })
 }
 if(k==='magic'){
   ball(g,0xff4294,0,0,0,.39,true)
   circle(g,gold,0,0,0,.53,.054,false);halo(g,0xce366b,0,0,0,2.1)
   for(let j=0;j<6;j++)jewel(g,cream,.52*sin(j*PI/3),.52*cos(j*PI/3),0,.085)
   updates.push((t,b)=>{g.position.y=.78+Math.sin(b.progress*PI)*.21;g.rotation.z=t*4})
 }
 if(k==='ray'||k==='wall'){
   let rotors=[]
   for(let s of [-1,1]){
     let q=group(load,0,.61,s*d*.51)
     drum(q,brass,0,-.315,0,.087,.73)
     jewel(q,light[3],0,0,0,.16)
     let rotor=group(q);rotors.push(rotor)
     circle(rotor,brass,0,0,0,.28,.13,false)
     for(let j=0;j<4;j++)jewel(rotor,0xe962ff,.277*sin(j*PI/2),.277*cos(j*PI/2),0,.053)
     batch(rotor)
   }
   for(let j=0;j<(k==='ray'?1:5);j++){
     box(g,0xff2452,0,.61+j*.39,0,.125,.105,d+.11,null,true)
     box(g,0xffebba,.017,.644+j*.39,0,.135,.043,d+.11,null,true)
     halo(g,0xff284a,0,.6+j*.39,0,1.29)
   }
   updates.push((t,b)=>{rotors.forEach((v,j)=>v.rotation.z=t*(j?1:-1)*2+b.charge*3);g.scale.x=.93+.21*sin(34*t)})
 }
 if(k==='wind'){
   for(let i=0;i<8;i++){
     let q=curve(g,'wind',0x98baff,[[0,0,-.8],[.09,.1,0],[0,0,.76],[-.16,-.02,1],[0,.1,.79]],.016)
     q.position.set(.77*sin(i*35),.27+i*.21,.48*cos(i))
   }
   updates.push((t,b)=>g.position.z=(b.progress*3%1)*3-1.5)
 }
 if(k==='break'){
   let cracks=group(load)
   for(let j=-1;j<=1;j++){
     line(cracks,ink,[-w*.49,.04,j*.3],[-.21,.04,j*.32+.19],.029)
     line(cracks,ink,[-.21,.04,j*.32+.19],[.03,.04,j*.32-.11],.029)
     line(cracks,ink,[.03,.04,j*.32-.11],[w*.48,.04,j*.32+.06],.029)
     beam(g,oak,j*w*.31,-.17,0,w*.29,.29,d).rotation.x=.64*j
   }
   batch(cracks)
   updates.push((t,b)=>{
     cracks.visible=b.warning;cracks.scale.x=.26+.74*b.charge
     g.position.y=-Math.min(11,b.progress*b.progress*25);g.rotation.z=b.progress*4
     g.visible=b.hot&&b.progress<.64
   })
 }
 if(!['door','flask','break','wall','ray','steam'].includes(k))batch(load)
 if(!['broom','fly','fall','steam','acid','fire','flask'].includes(k))batch(g)
 let detailCount=14
 anim.push((t,h,quality)=>{
   const distance=Math.hypot(p.x-h.x,p.y-h.y,p.z-h.z)
   root.visible=distance<[12,16,20][quality]&&(!p.gate||p.on||p.trap==='steam')
   if(!root.visible)return
   detailCount=[5,9,14][quality]
   remnant.visible=!p.on;frost.visible=p.silenced>t
   alert.visible=p.on&&(p.warning||p.arcane&&p.until-t<1.3)
   alert.position.y=.091+.08*sin(21*t)
   g.visible=p.hot||p.recover||p.warning&&['broom','fly','fall','junk','swing'].includes(k)
   if(p.warning)g.scale.setScalar(.04+.96*p.charge)
   else g.scale.setScalar(p.recover?1-p.cooling:1)
   for(let f of updates)f(t,p)
 })
}
// Cost of a swarm is one draw call. Reuse a transform for every particle.
function swarm(root,count,shape,color,anim,update){
 const mat=reuse('swarm'+color,()=>new T.MeshBasicMaterial({color}))
 const geo=reuse('swarmGeo'+shape,()=>shape==='spark'?new T.OctahedronGeometry():new T.BoxGeometry())
 const cloud=node(root,new T.InstancedMesh(geo,mat,count)),o=new T.Object3D()
 cloud.frustumCulled=false;cloud.instanceMatrix.setUsage(T.DynamicDrawUsage)
 anim.push((t,h,quality)=>{
   cloud.count=Math.floor(count*[.45,.75,1][quality])
   for(let j=0;j<cloud.count;j++){
     o.rotation.set(0,0,0);o.scale.setScalar(.06)
     update(o,j,t,h,cloud)
     if(!cloud.visible)return
     o.updateMatrix();cloud.setMatrixAt(j,o.matrix)
   }
   cloud.instanceMatrix.needsUpdate=true
 })
 return cloud
}
// Small animated props share geometry. Preserve each original transform for
// animation, and upload the visible transforms together once per frame.
function combineProps(root,anim){
 const bins=new Map()
 root.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.material.transparent||o.material.envMap||o.material.map)return
   const key=o.geometry.id+'-'+o.material.type
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(o)
 })
 const packs=[]
 for(const [key,items] of bins){
   if(items.length<4)continue
   const first=items[0],mat=reuse('prop'+first.material.type,()=>{
     const m=first.material.clone();m.color.set(0xffffff);return m
   })
   const pack=node(root,new T.InstancedMesh(first.geometry,mat,items.length))
   pack.frustumCulled=false;pack.instanceMatrix.setUsage(T.DynamicDrawUsage)
   for(let o of items)o.layers.disable(0)
   packs.push({pack,items})
 }
 anim.push((t,h,quality)=>{
   root.updateMatrixWorld(true)
   for(const {pack,items} of packs){
     let i=0
     for(let o of items){
       let p=o
       while(p!==root&&p.visible)p=p.parent
       if(p!==root)continue
       const pos=o.matrixWorld.elements
       if(quality===0&&h.y>0&&Math.abs(pos[13]-h.y)>15)continue
       pack.setMatrixAt(i,o.matrixWorld);pack.setColorAt(i++,o.material.color)
     }
     pack.visible=i>0;pack.count=i
     if(i){pack.instanceMatrix.needsUpdate=true;pack.instanceColor.needsUpdate=true}
   }
 })
}
function adventure(map,live,anim,sun){
 const {quest:q,n,route:r,y:H}=map
 const ice=0x8cfaff,amber=0xffc252,rose=0xff497e
 const sat=x=>Math.min(1,Math.max(0,x))
 const dome=group(live)
 let glass=ball(dome,ice,0,0,0,1.32,true)
 glass.material=reuse('dome',()=>new T.MeshBasicMaterial({color:0x86ffe2,transparent:true,opacity:.19,depthWrite:false}))
 let trim=group(dome)
 for(let s of [-1,1])circle(trim,0x93ffd0,0,s*.14,0,1.31,.012)
 for(let j=0;j<12;j++){
   let a=j*PI/6,g=group(trim,1.31*sin(a),0,1.31*cos(a));g.rotation.y=a
   jewel(g,0xbaffd1,0,0,0,.074)
 }
 batch(trim)
 const hit=halo(dome,0xb0fff1,0,0,0,4)
 anim.push((t,h)=>{
   dome.visible=q.shield>t;dome.position.set(h.x,h.y+1,h.z)
   trim.rotation.y=t*1.1;trim.rotation.z=.27*sin(t*3)
   hit.visible=t-q.absorb<.26
   dome.scale.setScalar(.94+sat((q.shield-t)*3)*.06+sat(1-(t-q.absorb)*4)*.22)
 })
 swarm(live,32,'spark',0xfedbff,anim,(o,j,t,h,c)=>{
   let f=(j*.618+t*1.3)%1,a=j*2.39+t*6,age=t-q.cast
   c.visible=age<1||t-q.loot<.83
   if(!c.visible)return
   if(t-q.loot<.83){
     let u=t-q.loot;o.position.set(h.x+sin(a)*u*2,h.y+u*3+f,h.z+cos(a)*u*2)
   }else if(q.fx<2){
     const b=q.focus===-1?q.branch[1]:r[q.focus]
     o.position.set(h.x+f*(b.x-h.x)+.18*sin(a),h.y+1.35+f*(b.y-h.y-1.1)+.21*cos(a),h.z+f*(b.z-h.z)+.16*cos(a))
   }else if(q.fx===2){
     c.visible=age<.52;o.position.set(h.x-q.dx*3*f+.25*sin(a),h.y+1+sin(a)*.6,h.z-q.dz*3*f+.25*cos(a));o.scale.setScalar(.126*(1-f))
   }else o.position.set(h.x+1.22*sin(a),h.y+2*f,h.z+1.22*cos(a))
 })
 for(let b of q.branch){
   let g=group(live)
   if(b.bonus===1){
     book(g,0,-.16,0,b.w,b.d,.3,n);batch(g)
     let rune=group(g,0,.85,0)
     for(let s of [-1,1]){
       box(rune,amber,s*.14,0,0,.056,.79,.063,null,true).rotation.z=s*.48
       box(rune,amber,s*.14,.25,0,.053,.39,.066,null,true).rotation.z=-s*.85
     }
     circle(rune,gold,0,.08,0,.51,.035,false);halo(rune,amber,0,.1,0,2.4)
     anim.push(t=>{rune.visible=!q.r;rune.rotation.y=t*1.8;rune.position.y=.9+.15*sin(t*3)})
   }else{
     // Sliding portrait, bookcase or cupboard hiding the scroll.
     surface(g,b.w,b.d,colors[n],.23)
     let back=group(g,1.16,0,0);back.rotation.y=-PI/2
     ornate(back,0,1,0,2.48,2.08,wood)
     let door=group(back,0,1,.28)
     ornate(door,0,0,0,2.12,1.82,colors[n])
     if(n===1){rows(door,-.75,.28,1.81);rows(door,.08,.28,1.81)}
     else{circle(door,brass,0,0,.15,.65,.055,false);crest(door,0,.22,.46,gold)}
     batch(door)
     if(n===2||n===4){
       let boxBase=group(back,0,.26,.56)
       cushion(boxBase,oak,0,0,0,1.22,.49,.65)
       for(let s of [-1,1])box(boxBase,brass,s*.41,0,0,.09,.51,.68)
       box(boxBase,gold,0,.09,.36,.19,.23,.05)
       let lid=group(boxBase,0,.25,-.32)
       cushion(lid,honey,0,.09,.32,1.26,.24,.68)
       anim.push((t,h)=>lid.rotation.x=-1.52*sat((3-Math.hypot(b.x-h.x,b.y-h.y,b.z-h.z))/2))
     }
     let roll=group(back,0,.94,.18)
     drum(roll,cream,0,0,0,.137,1.07);drum(roll,rose,0,0,0,.15,.176)
     for(let s of [-1,1])drum(roll,gold,0,s*.54,0,.166,.06)
     halo(roll,amber,0,0,.07,1.72)
     anim.push((t,h)=>{
       const f=sat((4-Math.hypot(b.x-h.x,b.y-h.y,b.z-h.z))/2)
       door.position.x=f*1.94;roll.position.z=.18+f*.68;roll.rotation.z=.35+sin(t)*.19;roll.visible=!q.s
     })
   }
   anim.push((t,h,quality)=>{
     g.position.set(b.x,b.y,b.z)
     g.visible=quality>0||Math.hypot(h.x-b.x,h.y-b.y,h.z-b.z)<16
   })
 }
 for(const p of [...r.slice(1,-1),...q.branch]){
   if(p.lift){
     let feather=group(live)
     box(feather,gold,0,0,0,.05,.97,.05,null,true)
     for(let j=0;j<6;j++)for(let s of [-1,1])box(feather,amber,.088*s,j*.107-.18,0,.216,.054,.04,null,true).rotation.z=s*.57
     halo(feather,amber,0,0,0,1.63);batch(feather)
     anim.push(t=>{feather.visible=!p.on;feather.position.set(p.x,p.y+.83+.13*sin(t*4),p.z);feather.rotation.set(0,t,.56)})
   }
   if(p.ward){
     let ward=group(live,p.x,p.y,p.z);ward.rotation.y=p.a
     for(let y of [.36,.88,1.4]){
       box(ward,rose,0,y,0,.068,.07,p.d+1,null,true)
       for(let s of [-1,1])jewel(ward,rose,0,y,s*(p.d+1)/2,.145)
     }
     halo(ward,rose,0,.78,0,3.8);batch(ward)
     anim.push(t=>{ward.visible=!q.barrier;ward.position.y=p.y+.14*sin(t*6)})
   }
   if(p.ice){
     let vat=group(live,p.x,p.y-.075,p.z)
     box(vat,0x79ec47,0,0,0,p.w,.066,p.d,null,true)
     for(let s of [-1,1])beam(vat,brass,0,0,s*p.d/2,p.w,.09,.08)
     let sheet=box(vat,ice,0,.06,0,p.w,.055,p.d,null,true)
     anim.push(t=>sheet.scale.x=p.w*sat((4.4*map.mode.duration-p.frozen+t)*5)*sat((p.frozen-t)*4))
   }
   if(q.tasks.includes(p.i)||n===3&&p.i===9||n===4&&p.i===12){
     let mark=group(live)
     if(n===1){book(mark,0,0,0,.84,.64,.24,p.i);mark.rotation.x=.8}
     if(n===2){
       circle(mark,0xdd4621,0,0,0,.42,.12,false)
       drum(mark,brass,0,0,0,.112,.32).rotation.x=PI/2
       for(let k=0;k<3;k++)box(mark,copper,0,0,0,.75,.054,.071).rotation.z=k*PI/3
     }
     if(n>2)for(let k=0;k<3;k++){
       let orbit=group(mark);orbit.rotation.x=k*.86
       circle(orbit,gold,0,0,0,.52,.045,false);jewel(orbit,[amber,ice,rose][k],.52,0,0,.114)
     }
     halo(mark,amber,0,0,0,map.mode.id?1.88:3.26);batch(mark)
     anim.push(t=>{
       mark.visible=!(q.done.includes(p.i)||q.aligned||q.keys===q.seal.length)
       mark.position.set(p.x-.62*sin(p.a),p.y+1.09+.13*sin(3*t),p.z-.62*cos(p.a))
       if(n===2){mark.rotation.y=p.a+PI/2;mark.rotation.z=t*.64}
       else mark.rotation.y=t
     })
   }
 }
 // Crystals cluster on the edges, then flicker before thawing.
 swarm(live,22,'spark',ice,anim,(o,j,t,h,c)=>{
   const p=r.find(b=>b.frozen>t);c.visible=!!p
   if(!p)return
   const a=j*2.4,f=p.frozen-t
   o.position.set(p.x+.43*p.w*sin(a),p.y+.15+.09*sin(t*5+j),p.z+.43*p.d*cos(a))
   o.scale.set(.084,.27*sat((4.4-f)*4)*(f<1?.59+.4*sin(24*t):1),.084)
 })
 const [ax,ay,az]=map.stage?.actor||[0,H*.56,-5]
 const glyph=group(live,ax,ay+1.95,az-.7)
 for(let k of [1.73,2.03])circle(glyph,brass,0,0,0,k,.012,false)
 for(let j=0;j<18;j++)jewel(glyph,0xb6ff36,1.87*sin(j*tau/18),1.87*cos(j*tau/18),0,.085)
 halo(glyph,0x8424cc,0,0,0,6);batch(glyph)
 anim.push(()=>{glyph.visible=q.scene>.42&&q.scene<.76;glyph.rotation.z=q.scene*3})
 swarm(live,62,'spark',0x83ff49,anim,(o,j,t,h,c)=>{
   let a=q.scene||0,u=(j*.618+a*3)%1,k=j*2.4+a*7
   c.visible=a>.42&&a<.76
   o.position.set(ax+(1.52+u*.44)*sin(k),ay+u*4,az-.45+.48*cos(k))
   o.scale.setScalar(.024+.017*sin(k*2))
   if(!n&&a>.47&&j%2){
     const f=(t+3*a+j*.047)%1
     o.position.set(.17*sin(46*f),H*.56+1.6-(H*.56-.16)*f,-3.62+f*2.77)
     o.scale.set(.046,.239,.04)
   }
 })
 scenery(map,live,anim,sun)
}
function scenery(map,live,anim,sun){
 const {quest:q,n,route:r,y:H}=map
 const elapsed=t=>q.event<0?-1:q.scene?(q.scene-.72)*4.35:(t-q.event)*map.mode.event+1.23
 const sat=x=>Math.min(1,Math.max(0,x))
 
 if(n<=1||n===4){
   let pet=group(live,-9,1,1)
   ball(pet,n===4?ink:colors[1],0,0,0,.32)
   for(let s of [-1,1]){
     jewel(pet,gold,s*.125,.08,.28,.05)
     if(n===4)for(let k=0;k<4;k++)line(pet,ink,[0,0,0],[s*.65,-.17,(k-1.5)*.29],.041)
     else drum(pet,honey,s*.19,.28,0,.13,.33,.06)
   }
   batch(pet)
   anim.push((t,h)=>{
     pet.position.y=(n===4?3.5+2.7*sin(t*1.6):.4+.22*Math.abs(sin(4*t)))
     pet.position.x=-10+sat((5-Math.hypot(h.x+10,h.z-1))/2)*3;pet.rotation.y=Math.atan2(h.x-pet.position.x,h.z-1)
   })
 }
 if(n===0){
   const stair=group(live)
   for(let j=0;j<12;j++)beam(stair,oak,0,1.66+j*.31,1.6-j*.68,2.78,.21,.65)
   for(let s of [-1,1])line(stair,honey,[1.34*s,2.38,1.6],[1.34*s,5.83,-5.95],.068)
   batch(stair)
   anim.push(t=>{stair.visible=elapsed(t)<.05})
   swarm(live,79,'wood',honey,anim,(o,j,t,h,c)=>{
     let u=elapsed(t);c.visible=u>=.05&&u<1.6
     o.position.set(3*u*sin(j),1.64+(j%12)*.31+u*2-5*u*u,1.6-(j%12)*.68+u*cos(j))
     o.scale.set(.74,.14,.29);o.rotation.set(j*u,0,u*6)
   })
   const pot=group(live,-.47,1.98,-1.7)
   ball(pot,cream,0,0,0,.38);drum(pot,brass,0,.31,0,.26,.09)
   ball(pot,gold,0,.42,0,.085);circle(pot,honey,-.35,0,0,.24,.14,false)
   curve(pot,'spout',cream,[[.25,0,0],[.5,.04,0],[.66,.25,0],[.82,.31,0]],.081);batch(pot)
   const tea=drum(live,0xac5b20,.32,1.51,-1.7,.027,.58)
   anim.push(t=>{pot.rotation.z=-.42-.35*sin(t);tea.visible=sin(t)>.38;tea.position.y=1.58-.13*sin(t)})
   for(let j=0;j<3;j++){
     let cup=group(live);drum(cup,cream,0,0,0,.123,.23,1.24);drum(cup,honey,0,.12,0,.146,.016)
     drum(cup,cream,0,-.135,0,.24,.044);circle(cup,brass,.163,.03,0,.072,.16,false)
     anim.push(t=>cup.position.set(j?.88*sin(t+j*2):.34,1.46+.085*sin(t*2+j),j?-1.03+.16*cos(t+j):-1.7))
     let flame=group(live);candle(flame,0,0,0)
     anim.push(t=>flame.position.set(-6+.51*sin(t+j),4+j*2+.28*cos(t+j),4-j*3))
   }
   let brush=group(live);broom(brush)
   anim.push(t=>{brush.position.set(-7+1.8*sin(t),1.46,6);brush.rotation.z=-1.24+.23*sin(5*t)})
   for(let j=0;j<2;j++){
     let pic=group(live,-15.08,4.35+4*j,4.3-j*9);pic.rotation.y=PI/2
     ornate(pic,0,0,0,2.5,3.2,0x51304f)
     ball(pic,honey,0,0,.04,.96);drum(pic,ink,0,.89,.26,.97,.14)
     for(let s of [-1,1]){
       ball(pic,cream,s*.37,.03,.87,.23)
       let eye=ball(pic,ink,s*.37,.04,1.05,.096)
       anim.push((t,h)=>{eye.position.x=s*.37+.105*Math.tanh((pic.position.z-h.z)*.41);eye.position.y=.045+.092*Math.tanh(h.y-pic.position.y+1)})
     }
   }
   const b=r[12]
   for(let j=0;j<[4,6,8,10][map.mode.id];j++){
     let g=group(live);book(g,0,0,0,.64,.48,.13,j);batch(g)
     anim.push(t=>{let u=(t-q.bridge)*map.mode.event-.83-j*.078;g.visible=q.bridge>=0&&u>0&&u<2
       g.position.set(b.x-u*(1+j*.31),b.y+1.6+u*2-5*u*u,b.z+sin(j)*u*2);g.rotation.set(u*j,1,u*2)})
   }
   swarm(live,64,'spark',cream,anim,(o,j,t,h,c)=>{
     let u=(t-q.bridge)*map.mode.event-1.77;c.visible=q.bridge>=0&&u>0&&u<1.3
     o.position.set(b.x+sin(j*3.4)*u*2,b.y+u*(1+j%4)*.43,b.z+cos(j)*u*2)
     o.scale.setScalar(.095*(1.3-u))
   })
 }
 if(n===1){
   for(let j=0;j<2;j++){
     let g=group(live),turn=[];grimoire(g,turn)
     anim.push(t=>{turn.forEach(fn=>fn(t*.49));g.position.set(-8+sin(t+j*PI),4+j*2+.36*sin(t*2),1-j*4+cos(t));g.rotation.y=t*.6})
     let roll=group(live,8,7+j*5,-3)
     box(roll,cream,0,0,0,1.2,1.75,.026)
     for(let s of [-1,1])drum(roll,honey,0,s*.87,0,.148,1.47).rotation.z=PI/2
     crest(roll,0,.066,.38,0x60ffe8)
     anim.push(t=>{roll.scale.y=.61+.37*sin(t+j);roll.rotation.y=sin(.7*t+j)})
   }
   for(let j=0;j<6;j++){
     const star=group(live,15.18,5+j*2,3*sin(j))
     star.rotation.y=-PI/2;crest(star,0,0,.71,light[1]);batch(star)
     anim.push(t=>star.scale.setScalar(.51+.49*sin(j+t)))
   }
 }
 if(n===2){
   const burst=halo(live,0xacff57,0,2,-1.7,9)
   let stir=group(live,0,2,-1.7);beam(stir,honey,.51,.5,0,.115,2.3,.12).rotation.z=-.29
   anim.push(t=>{let a=elapsed(t);burst.visible=a>0&&a<1;burst.scale.setScalar(6*(1-sat(a)));stir.rotation.y=t*3;stir.visible=a<.1})
   swarm(live,80,'spark',0xbdff47,anim,(o,j,t,h,c)=>{
     let u=q.scene?(q.scene-.56)*duration(n):t-q.event+duration(n)*.44;c.visible=u>=0&&u<2
     const a=j*2.39,d=.8+u*(1+j%4)
     o.position.set(sin(a)*d,1.9+u*(j%6+3)-u*u*5,-1.7+cos(a)*d)
     o.scale.setScalar(.071*(1-sat(u/2)))
   })
   for(let j=0;j<3;j++){
     let x=-9+j*.56
     let tube=drum(live,light[n],x,6,-9,.19,11)
     tube.material=reuse('pipeglass',()=>new T.MeshStandardMaterial({color:0x9cffef,transparent:true,opacity:.32,depthWrite:false,envMap:probe}))
     for(let y of [.5,6,11.5])drum(live,copper,x,y,-9,.23,.25)
     let flask=group(live);bottle(flask,0,0,0,0xd956ff,1.67)
     let orb=ball(flask,light[n],0,.27,0,.295,true)
     orb.material=reuse('brew'+j,()=>new T.MeshBasicMaterial())
     anim.push(t=>{flask.visible=!q.scene;flask.position.set(3*sin(t+j*2),3.7+.3*sin(3*t+j),-1.7+3*cos(t+j*2));orb.material.color.setHSL((t*.17+j*.38)%1,.87,.61)})
   }
   swarm(live,33,'spark',light[n],anim,(o,j,t)=>{if(q.done.includes(q.tasks[j%3])){o.scale.setScalar(0);return}o.position.set(-9+j%3*.56,.5+(t*3*inflow(q)+j*.62)%11,-9);o.scale.set(.115,.28,.115)})
 }
 if(n===3){
   swarm(live,48,'spark',0xaffeef,anim,(o,j,t)=>{
     let f=(t*.24-j*.002+1)%1;o.position.set((f-.5)*34,18-5*f,-14.5);o.scale.setScalar(.192*(1-j/49))
   })

 }
 if(n===4){
   const mirror=group(live,-9,2,3);mirror.scale.y=1.4
   circle(mirror,brass,0,0,0,1,.095,false)
   let pane=ball(mirror,0xc490ea,0,0,0,.974);pane.scale.z=.086
   pane.material=reuse('magicMirror',()=>new T.MeshStandardMaterial({color:0x9769fa,envMap:probe,metalness:.78,roughness:.18}))
   let toy=group(live,-7,.58,4);ball(toy,oak,0,0,0,.42);ball(toy,honey,0,.53,0,.34)
   for(let s of [-1,1]){ball(toy,oak,s*.26,.78,0,.155);ball(toy,ink,s*.13,.56,.27,.055);ball(toy,honey,s*.33,-.26,0,.234)}
   batch(toy)
   anim.push(t=>{mirror.rotation.y=.25*sin(t*2);toy.rotation.z=.24*sin(t*3)})
 }
 if(n)sabotage(map,live,anim,sun)
}

// The same points drive the cinematic camera and the spell impact.
// All progress derives from the simulation or the paused cutscene cursor.
function sabotage(map,live,anim,sun){
 const {quest:q,n,route:r,y:H,mode}=map
 const sat=clamp01
 const seconds=duration(n)
 const sceneTime=t=>q.scene?q.scene*seconds:t+seconds
 const impact=()=>q.scene?sat((q.scene-.49)*7):1
 const {actor,aim}=stage(map)
 const from=new V(...actor).add(new V(0,1.8,0)),to=new V(...aim)
 const flash=halo(live,0xc0ff6b,...aim,6)
 anim.push(()=>{flash.visible=q.scene>.52&&q.scene<.73;flash.scale.setScalar(8*(1-sat((q.scene-.56)*6)))})
 swarm(live,56,'spark',0xc6ff7f,anim,(o,j,t,h,c)=>{
   c.visible=q.scene>.4&&q.scene<.68
   const f=sat((q.scene-.4)*6-j*.009)
   o.position.lerpVectors(from,to,f)
   o.position.y+=.21*sin(j*.8+q.scene*39)
   o.position.x+=.12*cos(j+q.scene*56);o.scale.setScalar(.095)
 })
 if(n===1){
   const centre=new V(...aim)
   const powerSteps=[1,.76,.49,.49]
   const strength=()=>powerSteps[q.done.length]*(1-q.dispersion)*impact()
   const core=halo(live,0x65ffcf,...aim,8)
   const storm=group(live,...aim)
   for(let j=0;j<5;j++){
     let ring=circle(storm,j%2?0xa9ffe3:gold,0,j*.63-1,0,1.2+j*.4,.014)
     ring.rotation.z=j*.83;ring.rotation.y=.17
   }
   const count=[9,12,15,18][mode.id]
   for(let j=0;j<count;j++){
     const g=group(live)
     book(g,0,0,0,.92,.62,.175,j);batch(g)
     anim.push(t=>{
       const u=sceneTime(t)*mode.event,a=j*2.39+u*(1.8-.22*q.done.length),v=(j*.618+.07*u)%1
       const fade=sat((strength()-j/count*.87)*5)
       g.visible=fade>0
       const d=(1.34+2.35*v)*(.4+.6*strength())
       g.scale.setScalar(fade)
       g.position.set(centre.x+d*sin(a),H-3.85+4.4*v-5*q.dispersion**2,centre.z+d*cos(a))
       g.rotation.set(.33*sin(a*3),-a,.6*sin(a))
     })
   }
   for(let k=0;k<2;k++)swarm(live,95,k?'spark':'paper',k?0x92ffdc:cream,anim,(o,j,t,h,c)=>{
     const u=sceneTime(t)*mode.event,f=(j*.618+u*.16)%1,a=j*2.4+u*2.3,d=(1+3.1*f)*(.47+.53*strength())
     c.visible=strength()>0
     o.position.set(centre.x+d*sin(a),H-4.9+f*5.4-5*q.dispersion**2,centre.z+d*cos(a))
     o.rotation.set(j+a,a,.57*sin(a));o.scale.set(k?.1:.46,k?.1:.03,k?.1:.34).multiplyScalar(strength())
   })
   // Luminous ribbons arc inwards before climbing to the ceiling.
   for(const [j,i] of q.tasks.entries()){
     const p=r[i],a=new V(),mid=new V(0,H*.76,-3+j*3)
     swarm(live,116,'spark',[0xffda73,0x7afffa,0xd7acff][j],anim,(o,k,t,h,c)=>{
       c.visible=!q.done.includes(i)&&strength()>0
       const f=(k*.618+sceneTime(t)*.23)%1
       a.set(p.x-.62*sin(p.a),p.y+1.09,p.z-.62*cos(p.a))
       o.position.copy(a).multiplyScalar((1-f)**2).addScaledVector(mid,2*f*(1-f)).addScaledVector(centre,f*f)
       o.position.y+=.18*sin(f*38-t*4);o.position.x+=.17*cos(f*36-t*4)
       o.scale.setScalar(.048+.067*Math.max(0,sin(f*27-t*13)))
     })
   }
   anim.push(t=>{
     const u=sceneTime(t),power=strength()
     storm.visible=core.visible=power>0
     storm.rotation.y=u*3;storm.rotation.z=.21*sin(u*3)
     storm.scale.setScalar(power)
     core.scale.setScalar(power*(8+sin(u*6)));sun.intensity=1.75+power*(.31*sin(u*3)-.26)
   })
 }
 if(n===2){
   const liquid=group(live,0,0,-1.7)
   const pool=drum(liquid,0x279b6e,0,-.12,0,25,.24,1,48,true)
   pool.material=reuse('flood',()=>new T.MeshStandardMaterial({color:0x30b37d,emissive:0x10573f,metalness:.31,roughness:.22,envMap:probe}))
   for(let j=0;j<6;j++)circle(liquid,0x81ffaf,0,.016,0,1+j*2.7,.004)
   const flow=()=>q.leak>0?inflow(q):0
   const spread=()=>q.level>=0?1:sat(q.leak/1.8)
   const source=group(live,0,1.75,-1.7)
   cauldron(source,1.48,0x37ffaf)
   const glowPot=halo(source,0x65ff9a,0,.2,0,4)
   const lightPot=node(live,new T.PointLight(0x49ff94,25,11),0,2.4,-1.7)
   anim.push(t=>{
     const a=sceneTime(t),f=impact()*inflow(q)
     source.rotation.z=f*.052*sin(a*31);source.position.y=1.75+.036*f*sin(a*47)
     glowPot.scale.setScalar(2+f*(2+sin(a*8)))
     lightPot.intensity=20+f*(50+12*sin(a*10))
     lightPot.position.y=Math.max(2.4,q.level+.72)
     liquid.visible=spread()>0&&(flow()>0||q.level>=0)
     liquid.position.y=Math.max(.039,q.level)
     liquid.scale.set(spread(),1,spread())
   })
   for(const [j,i] of q.tasks.entries()){
     const p=r[i],pipe=group(live,p.x,p.y-.34,p.z)
     const dx=-sin(p.a),dz=-cos(p.a)
     line(pipe,copper,[0,0,0],[1.3*dx,0,1.3*dz],.12)
     const cap=jewel(pipe,0x67ffb5,dx,0,dz,.19)
     const jet=group(live,0,0,-1.7)
     jet.rotation.y=j*tau/3+.36
     const edge=drum(jet,0x60ff80,0,.91,1.52,.11,1.95,1.7,10,true)
     edge.rotation.x=-.25
     const arc=ball(jet,0x60ff80,0,1.75,1.23,.23,true)
     arc.scale.z=.43
     const run=box(jet,0x8dff90,0,.036,2,.56,.05,1,null,true)
     anim.push(t=>{
       const active=!q.done.includes(i)
       cap.visible=active
       jet.visible=active&&q.leak>0&&q.level<1.88
       run.scale.z=14*sat(q.leak/1.65);run.position.z=1.64+run.scale.z/2
       edge.scale.x=.12+.03*sin(t*16+j)
     })
   }
   swarm(live,120,'spark',0xabffae,anim,(o,j,t,h,c)=>{
     c.visible=spread()>0&&(flow()>0||q.level>=0)
     const f=(j*.37+t*.8)%1
     o.position.set(spread()*15*sin(j*3.2),Math.max(0,q.level)+.54*f,-1.7+spread()*15*cos(j*.79))
     o.scale.setScalar(.14*(1-f))
   })
   for(let j=0;j<8;j++){
     const mist=halo(live,0x8cfff3,0,0,0,1)
     anim.push(t=>{
       const u=sceneTime(t),f=(u*.46+j/8)%1
       mist.position.set(sin(j*2.4)*(1+f),Math.max(1.7,q.level)+2.5*f,-1.7+cos(j)*(1+f))
       mist.scale.setScalar(impact()*inflow(q)*1.75*sin(PI*f))
     })
   }
 }
 if(n===3){
   const centre=new V(...aim),energy=halo(live,0xc1dbff,...aim,4)
   ball(live,gold,...aim,.52,true)
   const chaos=()=>impact()*q.planets.reduce((count,angle)=>count+(angle!==0),0)/3
   for(let j=0;j<3;j++){
     const g=group(live,...aim),radius=1.26+j*.86
     circle(g,brass,0,0,0,radius,.022)
     const orb=group(g,radius,0,0)
     ball(orb,[0xe88838,0x69beff,0xd89ce8][j],0,0,0,.32+j*.07)
     circle(orb,cream,0,0,0,.46+j*.07,.026).rotation.z=.34
     const settled=halo(orb,0x81fff0,0,0,0,1.55)
     anim.push(t=>{
       const u=sceneTime(t),broken=q.planets[j]!==0
       const a=broken?impact():Math.max(0,1-(t-(q.corrected?.[j]??-1))*1.6)
       const parade=q.rebuilt
       g.rotation.set(.27+j*.21+a*sin(u*2+j),a*cos(u*3+j),a*.84*sin(u*3*mode.event+j))
       const origin=q.corrected?.[j]
       const phase=(broken||origin==null?u:seconds+origin)*(1.52+j*.33)
       g.rotation.y+=a*Math.atan2(sin(phase),cos(phase))+tau*sat((parade-.16)*2.6)
       orb.position.x=radius+a*.45*sin(u*4+j)
       settled.visible=!broken||impact()<.5
     })
   }
   const bridgeGlow=group(live)
   for(const index of [13,14]){
     const p=r[index]
     halo(bridgeGlow,0x829aff,p.x,p.y+.13,p.z,3.2)
     for(const side of [-1,1])box(bridgeGlow,0xadfaff,p.x+side*p.w*.48,p.y+.02,p.z,.042,.04,p.d,null,true)
   }
   anim.push(()=>bridgeGlow.visible=q.scene>0&&q.scene<.56||q.rebuilt===1&&r[13].on&&r[14].on)
   const target=new V(r[13].x,r[13].y,r[13].z)
   swarm(live,68,'spark',0x97eaff,anim,(o,j,t,h,c)=>{
     const v=q.rebuilt,f=(j*.618+t*1.9)%1
     c.visible=v>.35&&v<1
     o.position.copy(centre).lerp(target,f)
     o.position.y+=sin(f*PI)*2+.14*sin(j)
     o.scale.setScalar(.09)
   })
   swarm(live,113,'spark',gold,anim,(o,j,t,h,c)=>{
     const u=sceneTime(t),k=q.scene?sat((q.scene-.52)*3):1
     c.visible=chaos()>0||k>0&&k<1
     if(k<1){
       const p=r[13+j%2]
       o.position.set(p.x+sin(j*2.7)*(.58+k*4),p.y+(j%8)*k-9*k*k,p.z+cos(j)*(.5+k*4))
       o.scale.setScalar(.123*(1-k))
     }else{
       o.position.set(centre.x+3*sin(j+u),centre.y+2*cos(j*2+u),centre.z+2*sin(j))
       o.scale.setScalar(.084*chaos())
     }
   })
   const bolt=group(live,...aim)
   for(let j=0;j<12;j++)line(bolt,light[3],[.22*sin(j*2.3),j*.31,0],[.22*sin((j+1)*2.3),(j+1)*.31,0],.042)
   batch(bolt)
   anim.push(t=>{
     const a=sceneTime(t)
     bolt.visible=chaos()>0&&(a*mode.event)%1.55<.48*chaos()
     bolt.rotation.set(.2,a*5,a*2);sun.intensity=bolt.visible?2.45:1.75
     energy.scale.setScalar(2.2+chaos()*sin(a*8)+3*sin(PI*q.rebuilt))
   })
 }
 if(n===4){
   for(let j=0;j<9;j++){
     const joist=beam(live,oak,0,0,0,5.6,.34,.45)
     anim.push((t,h)=>{
       const phase=atticStage(q),u=sceneTime(t)*mode.event
       const f=(u*.21+j*.618)%1
       const falling=phase>1&&j<(phase-1)*3
       joist.position.set(8*cos(j*3.6),H-.65-(falling?f*f*H:0),8*sin(j*3.6))
       joist.rotation.z=falling?f*2.2:.043*sin(u*3+j)
       joist.scale.x=3+phase
     })
   }
   swarm(live,172,'wood',0xc39265,anim,(o,j,t,h,c)=>{
     const phase=atticStage(q),u=sceneTime(t),a=(u*mode.event*.44+j*.19)%1
     c.visible=impact()>0
     const size=j%4<phase ? .051*phase : 0
     o.position.set(12*sin(j*2.4)+a*2,Math.min(H,h.y+6)-a*7,12*cos(j))
     o.scale.set(size,.55*size,2.7*size);o.rotation.set(a*4,u+j,0)
     if(q.scene){o.position.copy(to);o.position.x+=sin(j)*3;o.position.y-=a*6}
   })
   // The dust advances with the player. These cosmetic fragments never collide.
   swarm(live,71,'spark',0xf3dbbb,anim,(o,j,t,h,c)=>{
     const f=(j*.618+sceneTime(t)*mode.event*.32)%1
     c.visible=impact()>0
     o.position.set(h.x+sin(2.4*j)*3+f,h.y+5-5*f,h.z+cos(j)*3)
     o.scale.setScalar((.01+.005*atticStage(q))*sin(PI*f))
   })
   const strut=group(live,...aim)
   beam(strut,honey,0,0,0,6,.37,.45)
   for(let j=0;j<6;j++)line(strut,ink,[-.6+j*.19,.19-j*.063,.23],[-.41+j*.19,.127-j*.063,.23],.038)
   anim.push(t=>strut.rotation.z=impact()*(.29+.023*sin(sceneTime(t)*5)))
 }
}

function roofEscape(map,live,anim){
 const frame=group(live,0,0,9.8)
 // The dormer folds into the attic before the arena becomes playable.
 for(const side of [-1,1]){
   const slope=group(frame,side*1.04,3.04,0)
   for(let j=0;j<4;j++)for(let k=0;k<4;k++){
     const tile=box(slope,[0x614269,0x804858,0x50335b][(j+k)%3],(j-1.5)*.64,.1,(k-1.5)*.59,.67,.13,.61)
     tile.rotation.z=-side*.11
   }
   for(const z of [-1.12,1.12])beam(slope,honey,0,-.08,z,2.72,.25,.19)
   batch(slope)
   anim.push(()=>{
     const u=Math.max(0,1.65-map.finale-(side===1?.49:.32))
     slope.rotation.z=side*(-.54+u*1.34)
     slope.rotation.x=.45*u
     slope.position.y=3.04-6*u*u
   })
   for(const z of [-.88,.88]){
     const post=group(frame,side*1.84,1.21,z)
     beam(post,oak,0,0,0,.26,2.53,.29)
     beam(post,honey,-side*.54,.76,0,1.58,.16,.22).rotation.z=-side*.85
     for(const y of [-.86,.91])box(post,brass,0,y,0,.29,.12,.32)
     batch(post)
     anim.push(()=>{
       const u=Math.max(0,1.65-map.finale-.22+z*.13)
       post.position.y=1.21-4.9*u*u
       post.rotation.z=side*u*1.65
     })
   }
 }
 anim.push(()=>frame.visible=map.finale>0)
 swarm(live,95,'wood',0xd1ae85,anim,(o,j,t,h,c)=>{
   c.visible=map.finale>0
   const u=1.65-map.finale
   o.position.set(2*sin(j)*u,Math.max(0,4*u-3*u*u)+.64*cos(j),9.8+1.7*cos(j)*u)
   o.scale.setScalar(.13*satRoof(map.finale))
 })
}
const satRoof=u=>Math.min(1,u*2)

export function buildManor(map){
 let n=map.n,scene=new T.Scene(),base=group(scene),live=group(scene),anim=[]
 scene.background=vista(n)
 scene.fog=new T.FogExp2([0xfbc88d,0x438572,0x38ada9,0x5952a9,0x603868,0x604984][n],map.roof?.024:.017)
 const sun=node(scene,new T.DirectionalLight(n===0?0xffe6ad:light[n],n===0?2.16:1.75),15,34,11)
 sun.target.position.set(0,map.y*.42,0);scene.add(sun.target)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-25,right:25,bottom:-26,top:26,near:.3,far:76})
 sun.shadow.normalBias=.036;sun.shadow.bias=-.0005
 scene.add(new T.HemisphereLight(n===0?0xfff0d7:0xc2dcff,n===0?0xe59a88:0x9e7199,n===0?1.64:1.36))
 node(scene,new T.DirectionalLight(0xffc190,.61),-6,5,-4)
 const magic=node(scene,new T.PointLight(light[n],13,6))
 if(n>=4){
   const flash=group(live)
   for(let i=0;i<6;i++)line(flash,0xdbedff,[4+sin(i*4),15-i*2,-20],[4+sin((i+1)*4),13-i*2,-20],.115)
   anim.push(t=>{flash.visible=t%6.73<.14||t%6.73>.29&&t%6.73<.37})
 }
 if(n>=4)anim.push(t=>sun.intensity=1.6+(t%6.73<.14||t%6.73>.29&&t%6.73<.37?3.5:0))
 if(map.roof){rooftop(base,live,anim);roofEscape(map,live,anim)}
 else interior(base,live,map,anim)
 for(const b of map.helpers||[]){
   const foot=group(base,b.x,b.y,b.z)
   platform(foot,{...b,i:2},n)
   circle(foot,gold,0,.026,0,.46,.028)
 }
 for(let p of map.route.slice(1,-1)){
   let moving=p.drift||p.lift||p.locked||p.gate||p.ice||p.ward||p.bridge||n===4&&p.i>=5||p.arcane||p.kind==='chest'||['lamp','book','slide','gear','orbit','pot','planet'].includes(p.kind)||['break','blink'].includes(p.trap)
   let root=group(moving?live:base,p.x,p.y,p.z);root.rotation.y=p.a
   if(p.kind==='chest'){
     let front=group(root);front.rotation.y=-PI/2
     chest(front,p,anim)
   }
   else if(p.bridge){
     // The back panel becomes a walkable surface after the hinge reaches horizontal.
     let cupboard=group(root,-p.width/2,-p.h/2,0)
     cupboard.rotation.set(0,PI/2,PI/2,'ZXY')
     platform(cupboard,{...p,kind:'wardrobe',width:p.length,length:p.h,h:p.width},n)
   }else platform(root,p,n)
   if(p.kind==='orbit'){
     for(let j=0;j<2;j++){
       let ring=circle(live,j?brass:copper,p.x,p.y-.33,p.z,p.width*(.56+.07*j),.024)
       anim.push(t=>{ring.rotation.x=PI/2+.24*sin(t*2+j*PI);ring.rotation.z=p.turn})
     }
   }
   if(p.slick){
     for(let j=-2;j<=2;j++)box(root,0xa0f6ff,j*.286,.031,.05,.028,.012,p.length*.55,null,true).rotation.y=-.32
   }
   if(n===4&&p.kind==='beam'&&!p.trap){
     line(root,ink,[-.48,.01,-.4],[-.12,.01,.11],.018)
     line(root,ink,[-.12,.01,.11],[.13,.01,.07],.019)
     line(root,ink,[.13,.01,.07],[.23,.01,.39],.017)
   }
   if(moving){if(p.kind!=='chest')batch(root);anim.push(time=>{root.position.set(p.x,p.y,p.z);root.rotation.y=p.a+p.turn;root.visible=!!(p.on||p.lift||p.falling||p.bridge)
     if(p.lift&&p.i===2)root.scale.y=p.y/p.Y
     if(p.falling){root.position.y-=p.falling**2*5;root.rotation.z=p.falling*1.52}
     else if(p.bridge){
       let a=map.quest.bridge<0?0:Math.min(1,(time-map.quest.bridge)*map.mode.event/1.8)
       let angle=PI*.5*(1-a*a)
       root.rotation.z=angle
       root.position.z+=p.width*.5*(Math.cos(angle)-1)
       root.position.y+=p.width*.5*Math.sin(angle)
     }else root.rotation.z=0
     if(p.trap==='break'&&p.warning)root.position.y+=.041*sin(p.charge*81)*p.charge
     if(p.trap==='blink'||p.trap==='break')root.scale.y=p.recover?.06+.94*p.cooling:1
     if(n===3&&p.kind==='bridge'){
       const q=map.quest
       const grow=q.scene?clamp01((.74-q.scene)*5):clamp01((q.rebuilt-.46-(p.i-13)*.12)*2.5)
       if(q.scene||q.rebuilt<1){
         root.visible=grow>0;root.scale.setScalar(grow);root.position.y-=1-grow
       }else root.scale.setScalar(1)
     }
     if(n===4&&p.kind==='beam'&&!p.falling)root.rotation.z=.016*sin(time*2.7+p.i)
   })}
   if(p.trap||p.arcane){
     let q=group(live,p.x,p.y,p.z);q.rotation.y=p.a
     anim.push(()=>q.position.set(p.x,p.y,p.z));trap(q,p,anim)
   }
   if(['shelf','beam','gallery','slide','clock','duct','rack','case','sill'].includes(p.kind)){
     let q=group(base,p.x,p.y,p.z);q.rotation.y=p.a
     for(let s of [-1,1])beam(q,wood,s*p.width*.32,-.24,-2.96,.19,.21,4.46)
   }
   if(['lamp','pot'].includes(p.kind)){
     for(let s of [-1,1]){
       let x=p.X+s*cos(p.a)*p.width*.48,z=p.Z-s*sin(p.a)*p.width*.48
       let strap=line(live,brass,[x,p.y-.29,z],[x,map.y,z],.024)
       anim.push(()=>{
         let a=new V(x+p.x-p.X,p.y-.29,z+p.z-p.Z),b=new V(x,map.y,z)
         strap.position.copy(a).lerp(b,.5);strap.scale.y=a.distanceTo(b)
         strap.quaternion.setFromUnitVectors(new V(0,1,0),b.sub(a).normalize())
       })
     }
   }
   if(n===4&&p.kind==='beam'&&p.i<15&&!p.locked&&!p.ward){
     for(let s of [-1,1])line(base,honey,[p.x+s*cos(p.a)*1.13,p.y-.3,p.z-s*sin(p.a)*1.13],[p.x+s*cos(p.a)*1.13,map.y,p.z-s*sin(p.a)*1.13],.038)
   }
   if(n===2&&p.i===9){
     let g=group(live,p.x,p.y+1,p.z);bottle(g,0,0,0,0x62ff91,1.25);halo(g,0x60ff84,0,.4,0,2)
     anim.push((t,h)=>{g.visible=h.last<9;g.position.y=p.y+.58+.17*sin(3*t)})
   }
 }
 if(map.quest){
   const props=group(live)
   adventure(map,props,anim,sun)
   combineProps(props,anim)
 }
 const candles=[]
 base.traverse(o=>{if(o.isSprite&&o.material.color.getHex()===0xff8528)candles.push(o)})
 anim.push(t=>candles.forEach((v,i)=>v.scale.setScalar(1.33+.18*sin(12*t+i)+.1*sin(19*t+i*2))))
 batch(base)
 const vertices=new Float32Array(220*3)
 for(let j=0;j<vertices.length;j++)vertices[j]=(Math.random()-.5)*22
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(vertices,3))
 const dust=node(live,new T.Points(geom,reuse('dust'+n,()=>new T.PointsMaterial({color:light[n],size:.063,transparent:true,opacity:.83}))))
 const shadow=drum(live,ink,0,0,0,.46,.014)
 shadow.material=reuse('shade',()=>new T.MeshBasicMaterial({color:0x231331,opacity:.44,transparent:true}))
 const flame=group(live)
 if(n===0){
   const b=map.route[8];flame.position.set(b.x,.51,b.z+1)
   for(let j=0;j<8;j++)jewel(flame,j%2?0xffae2b:0xffec63,.74*sin(j),.34,0,.23)
   node(flame,new T.PointLight(0xff8822,22,7),0,.46,.62)
 }
 const walls=map.roof?[]:[0,1,2,3].map(i=>({x:[-16.8,0,16.8,0][i],z:[0,-16.8,0,16.8][i],w:i%2?35:3,d:i%2?3:35,y:map.y+3,h:map.y+4,on:true}))
 let quality=1,lastShadow=-10
 const trails=new Map()
 return {scene,live,shadow,walls,quality(q){
   quality=q;geom.setDrawRange(0,[60,133,220][q])
   sun.castShadow=q>0;sun.shadow.autoUpdate=q===2;sun.shadow.needsUpdate=true
   const size=q===2?1536:768
   if(sun.shadow.mapSize.x!==size){
     sun.shadow.map?.dispose();sun.shadow.map=null
     sun.shadow.mapSize.set(size,size)
   }
 },trail(m,bad){
   let dots=[]
   for(let j=0;j<[3,6,9][quality];j++)dots.push(jewel(m,bad?(j%2?0x9cff66:0xa450ed):j%2?0xa9ffff:0xffcc66,0,0,0,.05))
   trails.set(m,{dots,bad,last:m.position.clone()})
 },render(t,h){
   if(quality===1&&t-lastShadow>.085){sun.shadow.needsUpdate=true;lastShadow=t}
   magic.position.set(h.x+.4,h.y+1.85,h.z+.47);magic.intensity=5.1+sin(t*3)
   if(map.quest?.scene&&map.quest.scene<.74){
     const pos=map.stage?.actor||[0,map.y*.56,-5];magic.position.set(pos[0]-1.1,pos[1]+2.9,pos[2]+2.16);magic.intensity=8+2.3*sin(38*map.quest.scene);magic.color.set(0xffedda)
   }else if(map.roof){
     magic.position.set(3.65*sin(t*1.27),2.82,-4);magic.intensity=7;magic.color.set(0xc6ff9c)
   }else magic.color.set(light[n])
   dust.position.y=h.y;dust.rotation.y=t*.07
   flame.scale.y=1+.22*sin(t*16)
   for(let fn of anim)fn(t,h,quality)
   for(let [m,a] of trails){
     if(!m.parent){trails.delete(m);continue}
     let v=a.last.sub(m.position).normalize()
     a.dots.forEach((b,j)=>{
       b.position.copy(v).multiplyScalar(.16*(j+1))
       b.position.y+=.077*sin(t*18+j)
       if(a.bad){b.position.x+=.145*cos(t*31+j*4);b.position.y+=.085*sin(t*47+j*3)}
       b.scale.setScalar(.098*(1-j/a.dots.length))
     })
     a.last.copy(m.position)
   }
 },dispose(){sun.shadow.dispose();geom.dispose();scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}}
}
