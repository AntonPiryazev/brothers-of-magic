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
function mesh(p,geo,col,x,y,z,w,h,d,map=null,lit=false){
 let mat=reuse('m'+col+'-'+map?.id+'-'+lit,()=>new (lit?T.MeshBasicMaterial:T.MeshLambertMaterial)({color:col,map}))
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
   const key=o.geometry.id+'-'+o.material.map?.id+'-'+o.material.type
   if(!lists.has(key))lists.set(key,[])
   lists.get(key).push(o)
 })
 for(let a of lists.values()){
   if(a.length<2)continue
   let f=a[0],mat=reuse('white'+f.material.type+f.material.map?.id,()=>{let m=f.material.clone();m.color.set(0xffffff);return m})
   let m=new T.InstancedMesh(f.geometry,mat,a.length)
   a.forEach((v,i)=>{m.setMatrixAt(i,inv.clone().multiply(v.matrixWorld));m.setColorAt(i,v.material.color);v.removeFromParent()})
   m.castShadow=f.castShadow;m.receiveShadow=true;p.add(m)
 }
}
function book(p,x,y,z,w,d,h,i){
 let c=covers[i%6],q=group(p,x,y,z)
 for(let k of [-1,1])box(q,c,0,k*h*.43,0,w,h*.16,d)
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
 drum(g,c,0,.21,0,.215,.38,.87,8);drum(g,c,0,.48,0,.094,.36,1,8)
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
 beam(p,c,0,-h/2,0,w,h,d)
 beam(p,wood,0,-h-.04,0,w*.94,.08,d*.95)
 box(p,brass,0,-h*.68,0,w+.022,.036,d+.022)
}
function platform(p,b,n){
 let {kind:k,width:w,length:d,h,i}=b,r=w/2,l=d/2,c=colors[n],a=light[n]
 switch(k){
 case 'chair':
   for(let s of [-1,1])for(let t of [-1,1])drum(p,wood,s*r*.78,-.60,t*l*.73,.112,.56,1.5)
   beam(p,honey,0,-.39,0,w,.2,d)
   box(p,c,0,-.16,0,w-.12,.32,d-.08)
   for(let s of [-1,1]){
     drum(p,oak,s*(r-.13),-.04,0,.14,d).rotation.x=PI/2
     ball(p,brass,s*(r-.13),-.04,l,.15)
   }
   beam(p,oak,0,.59,-l,w,2,.22)
   box(p,c,0,.66,-l+.1,w-.3,1.55,.29)
   ball(p,c,0,1.34,-l+.08,1).scale.set(r-.15,.52,.18)
   for(let x of [-.65,0,.65])for(let y of [.5,1.05])ball(p,brass,x,y,-l+.25,.055)
   for(let s of [-1,1]){drum(p,honey,s*(r-.09),.65,-l,.093,1.98);ball(p,brass,s*(r-.09),1.69,-l,.14)}
   break
 case 'wardrobe':case 'drawers':case 'chest':
   beam(p,wood,0,-h/2,0,w-.16,h-.18,d-.23)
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
   let rad=k==='scope'?.53:.4
   for(let z of k==='scope'?[0]:[-.65,0,.65]){
     drum(p,k==='scope'?ink:copper,0,-rad,z,rad,w).rotation.z=PI/2
     for(let x of [-r+.08,0,r-.08])drum(p,brass,x,-rad,z,rad+.05,.16).rotation.z=PI/2
     if(k==='scope')for(let s of [-1,1]){
       drum(p,a,s*r,-rad,0,.47,.03,1,18,true).rotation.z=PI/2
       line(p,honey,[0,-.66,0],[s,-b.y,s*.65],.11)
     }
   }
   break
 case 'gear':case 'orbit':
   drum(p,0x63518b,0,-.2,0,r*.87,.32,1,24)
   for(let t of [.4,.8,.93])circle(p,brass,0,-.06,0,r*t,.062)
   if(k==='gear')for(let j=0;j<14;j++)box(p,brass,r*.915*sin(j*tau/14),-.18,r*.915*cos(j*tau/14),.29,.34,.34).rotation.y=j*tau/14
   for(let j=0;j<6;j++)jewel(p,a,r*.6*sin(j*PI/3),-.05,r*.6*cos(j*PI/3),.084)
   break
 case 'planet':
   ball(p,[0xab5490,0x436ecb,0x179ba8][i%3],0,-.88,0,r).scale.y=.87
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
 for(let side=0;side<4;side++){
   let p=group(base);p.rotation.y=(1-side)*PI/2;p.translateZ(-12)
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
 for(let b of map.blocks.filter(p=>p.ceiling||p.kind==='exit')){
   beam(base,wood,b.x,b.y-b.h/2,b.z,b.w,b.h,b.d)
   for(let j=-b.w/2+.5;j<b.w/2;j++)beam(base,oak,b.x+j,H-.36,b.z,.96,.04,b.d)
 }
 for(let x of [-5.93,6.63])beam(base,brass,x,H-.18,9,.12,.4,6)
 beam(base,honey,.35,H-.16,6,12.6,.37,.16)
 if(n<4){
   // Through the opening the player sees the next storey's landing.
   const landing=group(base,0,H,0)
   for(let i=0;i<4;i++){
     let q=group(landing);q.rotation.y=i*PI/2;q.translateZ(-12)
     beam(q,[0x23504b,0x226173,0x333662,0x493349][n],0,9,-.15,24,18,.3)
     windowBay(q,n+1,4.9)
     for(let x of [-11.6,-8,-3.3,3.3,8,11.6])beam(q,wood,x,9,.17,.4,18,.38)
     for(let y of [.24,9,17.8])beam(q,honey,0,y,.19,24,.25,.4)
     for(let x of [-5.62,5.62])box(q,0xffffff,x,4.65,.18,2.4,4,.09,fabric(n+1))
   }
   beam(landing,wood,0,18,0,24,.28,24)
   box(landing,0xffffff,0,.026,0,10,.03,11.8,fabric(n+1))
   circle(landing,light[n+1],-8.5,.04,8.5,1.34,.024)
   for(let s of [-1,1])candle(landing,-6.45,.04,8.5+1.88*s)
 }
 if(n===4){
   for(let j=-10;j<=10;j+=4)for(let s of [-1,1])beam(base,wood,j,H-1.6,s*11.4,.3,.34,2.2).rotation.x=s*.65
   for(let s of [-1,1])beam(base,honey,-6,H+1.54,8.5+s*2,.24,3.4,.28)
   beam(base,honey,-6,H+3.16,8.5,.26,.34,4.5)
 }
}
function interior(base,live,map,anim){
 const {n,y:H}=map
 for(let j=0;j<32;j++)for(let k=0;k<4;k++){
   let b=beam(base,[oak,0x985938,0xab6942,0x955033][(j+3*k)%4],(k-1.5)*6,-.16,(j-15.5)*.75,5.982,.32,.737)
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
   jewel(g,0xff558d,.35,0,0,.086);anim.push(t=>{g.rotation.y=t*.27+j;g.position.y=2+j*.42+.21*sin(t+j)})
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
   anim.push(t=>{g.rotation.y=.6*t+j;g.position.y=3+j*.84+.34*sin(t+j)})
 }
 if(n===2){
   cauldron(group(base,0,1.75,-1.7),1.48,0x37ffaf)
   node(live,new T.PointLight(0x49ffbe,24,9),0,2.4,-1.7)
   for(let j=0;j<7;j++){
     let mist=node(live,new T.Sprite(reuse('vapour'+j,()=>new T.SpriteMaterial({map:glow,color:0x84ffdb,transparent:true,depthWrite:false}))))
     anim.push(t=>{let f=(j/7+t*.27)%1;mist.position.set(sin(t+j)*f,2+f*3,-1.7+cos(j)*.34);mist.scale.setScalar(1.7+f*2.6);mist.material.opacity=.39*(1-f)})
   }
   for(let j=0;j<12;j++){let m=ball(live,0x81ffcd,.83*sin(j),2,-1.7+.82*cos(j),.13,true)
     anim.push(t=>{let u=(t*.56+j*.19)%1;m.position.y=1.69+u*2;m.scale.setScalar(.155*(1-u))})}
 }
 if(n===3){
   // A brass refractor on a three-legged mount.
   let scope=group(base,0,2.4,-1.7)
   for(let j=0;j<3;j++)line(scope,honey,[0,0,0],[1.35*sin(tau*j/3),-1.42,1.35*cos(tau*j/3)],.11)
   let tube=group(scope);tube.rotation.z=-1.05
   drum(tube,ink,0,.2,0,.32,4,1.86)
   for(let y of [-1.77,-.44,.28,1.47,2.16])drum(tube,brass,0,y,0,.51+y*.071,.155)
   drum(tube,light[n],0,2.25,0,.53,.04,1,20,true)
   anim.push(t=>scope.rotation.y=.35*sin(t*.4))
   drum(base,brass,0,.56,-1.7,1.56,1.12,.68)
   ball(base,gold,0,5.1,-1.7,.74,true);halo(base,0xff9834,0,5.1,-1.7,5)
   for(let j=0;j<5;j++){
     let g=group(live,0,5.1,-1.7),r=1.5+j*.7;g.rotation.z=j*.32
     circle(g,brass,0,0,0,r,.009);ball(g,covers[j],r,0,0,.27+j*.06)
     anim.push(t=>g.rotation.y=t*.6/(1+.43*j)+j)
   }
   for(let j=0;j<17;j++){
     const coord=i=>[4*cos(i*.8),H-2.8+sin(i*1.4),4*sin(i*.8)]
     jewel(base,cream,...coord(j),.12);line(base,light[n],coord(j),coord(j+1),.017)
   }
 }
 if(n===4){
   let g=group(base,0,0,-1.7)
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
function trap(root,p,anim){
 const k=p.trap,g=group(root),danger=0xff3757
 let warning=group(root,0,.063)
 circle(warning,danger,0,0,0,.91,.048)
 for(let j=0;j<6;j++)jewel(warning,danger,.87*sin(j*PI/3),.12,.87*cos(j*PI/3),.082)
 halo(warning,danger,0,.34,0,3)
 if(k==='broom'){
   line(g,oak,[-1.28,0,0],[.69,0,0],.065)
   drum(g,honey,1,0,0,.31,.89,.34).rotation.z=PI/2
   drum(g,brass,.71,0,0,.205,.12).rotation.z=PI/2
 }else if(k==='fly'||k==='fall')book(g,0,0,0,1.25,1,.29,0)
 else if(k==='junk'){drum(g,wood,0,0,0,.52,1.2);for(let y of [-.47,.47])drum(g,brass,0,y,0,.54,.11)}
 else if(k==='door'||k==='bite'){
   let main=group(root,0,0,-p.length/2)
   if(k==='door'){
     beam(main,wood,0,.76,-.38,2.65,1.59,.48)
     for(let s of [-1,1]){
       let hinge=group(main,s*1.25,0,-.08)
       ornate(hinge,-s*.62,.78,.01,1.21,1.48,oak)
       anim.push(()=>hinge.rotation.y=p.hot?s*1.56*sin(PI*p.progress):0)
     }
   }
   if(k==='bite')for(let j=-4;j<=4;j++)drum(g,cream,j*.266,-.12,.02,.14,.27,0,5).rotation.x=PI
   if(k==='bite')beam(g,oak,0,0,0,2.52,.17,1.46)
   for(let s of [-1,1])ball(g,danger,s*.42,.12,.43,.126,true)
 }else if(k==='acid')drum(g,0x98ff39,0,.03,0,1.18,.06,1,17,true)
 else if(k==='swing')cauldron(g,.67,0xff6824)
 else if(k==='ray'||k==='wall'){
   for(let j=0;j<(k==='ray'?1:5);j++)box(g,danger,0,.6+j*.4,0,.11,.09,p.length+.5,null,true)
   for(let s of [-1,1])jewel(g,danger,0,.6,s*p.length*.52,.24)
 }else if(k==='wind'){
   for(let j=0;j<6;j++)box(g,light[4],sin(j*3),.33+j*.23,cos(j),.042,.042,1.1,null,true)
 }else if(k==='flask'||k==='fire'||k==='steam'){
   if(k==='flask')bottle(root,0,0,-.8,0xff4047)
   if(k==='fire')for(let s of [-1,1])candle(root,s*.77,0,-.68)
   for(let j=0;j<8;j++){
     let c=k==='steam'?0xcaffff:j%2?0xffbe30:0xff5244
     jewel(g,c,.58*sin(j),.5+.32*sin(2*j),.61*cos(j),.28)
   }
   halo(g,0xff8653,0,.54,0,3.8)
 }
 if(k==='break')for(let j=-1;j<=1;j++)beam(g,oak,j*.68,-.19,0,.64,.26,p.length).rotation.x=.74*j
 const ghost=group(root)
 if(['break','blink'].includes(k))for(let s of [-1,1])box(ghost,light[3],0,-.09,s*p.length*.47,p.width,.032,.03,null,true)
 anim.push(t=>{
   const f=p.progress
   warning.visible=p.warning;warning.rotation.y=3*t;warning.scale.setScalar(1+.12*sin(18*t))
   g.visible=p.hot&&p.on;ghost.visible=!p.on
   if(k==='fall'||k==='junk'){g.position.y=(1-f)*4;g.rotation.z=t*4}
   if(k==='fly'||k==='broom')g.position.set(0,.64,(f-.5)*5)
   if(k==='swing')g.position.set(0,1.27+.32*cos(2*PI*f),2*cos(PI*f))
   if(k==='door'||k==='bite'){g.position.set(0,.7,-.39);g.rotation.x=-.8*sin(PI*f)}
   if(k==='steam'||k==='flask'||k==='fire'){g.scale.y=.5+sin(PI*f)*1.3;g.rotation.y=t*4}
   if(k==='wind')g.position.z=(t*5%3)-1.5
   if(k==='break'){
     g.position.y=-Math.min(7,(t-p.broken)**2*8)
     g.rotation.z=(t-p.broken)*2
     g.visible=p.hot&&t-p.broken<.9
   }
 })
}
export function buildManor(map){
 let n=map.n,scene=new T.Scene(),base=group(scene),live=group(scene),anim=[]
 scene.background=vista(n)
 scene.fog=new T.FogExp2([0xfbc88d,0x438572,0x38ada9,0x5952a9,0x603868,0x604984][n],map.roof?.024:.017)
 const sun=node(scene,new T.DirectionalLight(n===0?0xffe6ad:light[n],n===0?2.16:1.75),8,22,6)
 sun.target.position.set(0,map.y*.42,0);scene.add(sun.target)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-19,right:19,bottom:-19,top:19,near:.3,far:56})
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
 if(map.roof)rooftop(base,live,anim)
 else interior(base,live,map,anim)
 for(let p of map.route.slice(1,-1)){
   let moving=['book','slide','gear','orbit','pot','planet'].includes(p.kind)||['break','blink'].includes(p.trap)
   let root=group(moving?live:base,p.x,p.y,p.z);root.rotation.y=p.a
   platform(root,p,n)
   if(moving){batch(root);anim.push(()=>{root.position.set(p.x,p.y,p.z);root.rotation.y=p.a+p.turn;root.visible=p.on})}
   if(p.trap){
     let q=group(live,p.x,p.y,p.z);q.rotation.y=p.a
     anim.push(()=>q.position.set(p.x,p.y,p.z));trap(q,p,anim)
   }
   if(['shelf','beam','gallery','slide','clock','duct','rack','case','sill'].includes(p.kind)){
     let q=group(base,p.x,p.y,p.z);q.rotation.y=p.a
     for(let s of [-1,1])beam(q,wood,s*.9,-.21,-2.16,.19,.25,2.7)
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
   if(n===4&&p.kind==='beam'&&p.i<15){
     for(let s of [-1,1])line(base,honey,[p.x+s*cos(p.a)*1.13,p.y-.3,p.z-s*sin(p.a)*1.13],[p.x+s*cos(p.a)*1.13,map.y,p.z-s*sin(p.a)*1.13],.038)
   }
   if(n===2&&p.i===9){
     let g=group(live,p.x,p.y+1,p.z);bottle(g,0,0,0,0x62ff91,1.25);halo(g,0x60ff84,0,.4,0,2)
     anim.push((t,h)=>{g.visible=h.last<9;g.position.y=p.y+.58+.17*sin(3*t)})
   }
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
 const walls=map.roof?[]:[0,1,2,3].map(i=>({x:[-12,0,12,0][i],z:[0,-12,0,12][i],w:i%2?26:2,d:i%2?2:26,y:map.y+3,h:map.y+4,on:true}))
 return {scene,live,shadow,walls,render(t,h){
   magic.position.set(h.x+.4,h.y+1.85,h.z+.47);magic.intensity=5.1+sin(t*3)
   dust.position.y=h.y;dust.rotation.y=t*.07
   flame.scale.y=1+.22*sin(t*16)
   for(let fn of anim)fn(t,h)
 },dispose(){sun.shadow.dispose();geom.dispose();scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}}
}
