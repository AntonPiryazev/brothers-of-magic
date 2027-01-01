import * as T from './three.js'
import {Cut,joint,mix,sat,spline} from './atelier.js?v=12'
import {animateActor,magic} from './acting.js?v=12'
import {shortSword} from './swords.js?v=12'
const {cos,sin,PI,abs,pow}=Math,tau=2*PI
const gold=0xffc257,shine=0xffea97,ink=0x221631,hide=0x65342a,cream=0xffebc3
function head(r){
 const {evil:e,skin,hair}=r
 const rig=r.head=joint(r.chest,0,e?.732:.684,e?-.127:-.026)
 rig.scale.setScalar(e?.949:.91)
 const face=new Cut(rig,1),locks=new Cut(rig,2)
 const W=e?.226:.287,D=e?.231:.257
 face.form(skin,[[-(e?.325:.267),.021,.031,0,-.071],[-.236,W*.54,D*.62,0,-.058],[-.159,W*.82,D*.87,0,-.023],[-.065,W,D],[.044,W*.988,D*.97],[.173,W*.954,D*.925],[.262,W*.71,D*.72],[.317,.005,.005]],36,24,
  (p,a,v)=>{
   // Sculpt zygoma, eye sockets, temples, philtrum and a rounded chin.
   const x=abs(p[0]),y=p[1],front=Math.max(0,cos(a))
   const mound=(u,h,w,d)=>Math.exp(-((x-u)**2/w**2+(y-h)**2/d**2))*front
   const cheek=mound(.16,-.087,.094,.069),orbit=mound(.106,.011,.078,.048)
   p[2]+=.022*orbit-.018*cheek-.018*mound(0,-.214,.079,.047)-.013*mound(.015,-.121,.009,.023)-.013*mound(.097,.086,.093,.028)
   p[0]*=1-.047*mound(.19,-.177,.072,.062)
   p[3]*=.9+.17*sin(v*PI)-.18*orbit+.05*cheek
   return p
  })
 for(const s of [-1,1]){
   face.oval(skin,s*W,-.034,0,.061,.092,.048,-s*.43)
   face.oval(e?0xb06256:0xd57658,s*(W+.012),-.035,-.038,.036,.055,.019,-s*.4,9,6)
   face.strand(skin,[[s*(W+.009),-.084,-.044,.004],[s*(W+.039),-.026,-.058,.01],[s*(W+.024),.023,-.046,.011],[s*(W-.018),.02,-.045,.002]],6,8)
   face.strand(e?0xa86652:0xde8e63,[[s*.064,-.048,-(D+.003),0],[s*.13,-.071,-(D-.017),.004],[s*.181,-.045,-(D-.054),0]],5,6)
   if(e){
     face.strand(skin,[[s*.21,-.064,0,.057],[s*.276,-.007,.003,.042],[s*.318,.062,.015,0]],9)
     face.strand(0xad674d,[[s*.119,-.128,-.204,.002],[s*.155,-.094,-.177,.006],[s*.182,-.074,-.134,0]])
   }else for(let j=0;j<3;j++)face.oval(0xc57042,s*(.148+j*.023),-.09+.017*(j%2),-.213+j*.017,.007,.006,.008,0,6,4)
   const eye=joint(rig,s*(e?.094:.111),e?.012:.002,e?-.208:-.228)
   eye.rotation.y=-s*.32
   const lid=new Cut(eye,1),h=e?.048:.065,w=e?.067:.072
   eye.scale.x=.94
   lid.oval(0x592c31,0,.007,0,w+.006,h+.008,.026)
   lid.oval(0xfff8de,0,0,-.006,w,h,.032)
   lid.strand(0x592c31,[[-w,0,-.009,.003],[-w*.57,h*.8,-.02,.007],[.008,h,-.017,.008],[w*.73,h*.65,-.014,.006],[w*1.1,.008,-.008,0]],6,9)
   lid.finish()
   let pupil=joint(eye,-s*.011,0,-.037),iris=new Cut(pupil)
   iris.oval(0x20182b,0,0,0,.044,h*.8,.012,0,14)
   iris.oval(e?0xbdff48:0x16989c,0,-.002,-.006,.038,h*.714,.013,0,14)
   iris.surface((u,v)=>e?0xd4e96e:0x58dac2,20,1,(u,v)=>{
     const r=.027+.006*v+.002*sin(u*tau*7)
     return [sin(u*tau)*r,h*.61*cos(u*tau)*r/.033,-.018,.66-.32*cos(u*tau)+.13*sin(u*tau*7)]
   })
   iris.oval(0x1b1128,0,.007,-.014,.026,h*.53,.009)
   iris.oval(0xffffff,.013,.025,-.023,.013,.015,.006,0,8,5)
   iris.oval(0xffffb3,-.017,-.022,-.021,.005,.005,.005,0,6,4)
   iris.finish(true)
   const brow=joint(rig,s*(e?.095:.113),.101,e?-.222:-.239),b=new Cut(brow)
   b.strand(e?ink:0x602617,[[-s*.076,-.008,-.011,.011],[-s*.046,.003,-.008,e?.014:.019],[s*.019,.016,.009,.014],[s*.069,.013,.033,.009],[s*.099,e?.042:-.006,.059,0]],7,11)
   b.finish()
   r.eyes.push({s,eye,pupil,brow})
 }
 if(e){
   face.form(0xd58b6a,[[-.128,.004,.004,0,-.425],[-.09,.043,.052,0,-.385],[-.049,.057,.091,0,-.311],[.04,.024,.044,0,-.226],[.085,.016,.02,0,-.196]],14,10)
   for(let s of [-1,1])face.oval(0x995148,s*.043,-.092,-.325,.012,.007,.016)
 }else face.form(0xffaa78,[[-.106,.013,.015,0,-.264],[-.085,.047,.034,0,-.269],[-.057,.032,.025,0,-.261],[.016,.021,.012,0,-.242]],14,9)
 if(!e)for(let s of [-1,1]){
   face.oval(0xf4a373,s*.032,-.082,-.266,.019,.016,.018,0,8,5)
   face.oval(0x9e543d,s*.026,-.092,-.279,.009,.004,.006,s*.25,7,4)
 }
 face.finish()
 r.lips=joint(rig,0,e?-.17:-.154,e?-.242:-.266)
 let mouth=new Cut(r.lips,1)
 for(let row=0;row<3;row++){
   mouth.surface([0x551b25,0xffefd7,0xea7169][row],14,2,(u,v)=>{
     let x=2*u-1,p=1-x*x
     const y=[-.029+v*.046,.003+v*.012,-.026+v*.007][row]
     return [x*(e?.14:.099),p*y+.033*x*x-(e?.025:.009)*x,x*x*(e?.049:.022)-row*.0018]
   },true,false)
 }
 for(let d of [-1,1])mouth.surface(d===1?(e?0x9c5042:0xb95e50):(e?0xb67459:0xe98a6e),16,3,(u,v)=>{
   let x=u*2-1,k=1-x*x
   return [x*(e?.14:.099),.033*x*x-(e?.025:.009)*x+k*(d===1?.014+.011*v-.005*Math.cos(x*13):-.026-.013*v),x*x*(e?.049:.022)-k*.006*sin(v*PI)]
 },d>0,false)
 r.mouth=mouth.finish();r.mouthRest=r.mouth.geometry.attributes.position.array.slice()
 if(e){
   for(let s of [-1,1]){
     locks.strand(hair,[[.045*s,-.239,-.154,.047],[.035*s,-.3,-.183,.043],[.005,-.36,-.205,.023],[-.042,-.411,-.236,.001]],9,10)
     locks.strand(0x493152,[[s*.085,-.219,-.157,.022],[s*.077,-.268,-.18,.025],[s*.038,-.308,-.199,0]])
   }
 }
 // Layered tapered locks leave a clear window for the brows and catchlights.
 for(let j=0;j<18;j++){
   let a=tau*(j+.45)/18,s=sin(a),c=-cos(a),back=c<-.55
   const y=back?.146+.042*sin(j*4):-.099+.066*sin(j*3.46)+.094*Math.min(0,-c)
   const R=W+.012
   for(let l of [-1,1]){
     const dx=l*.022*cos(a),dz=l*.022*sin(a)
     locks.strand(e?(j%2?0x493953:0x605064):(j%2?0xae542a:0x54211b),[
       [s*R*.85+dx,.215,c*D+dz,.003],[s*(R+.06)+dx,.161,c*(D+.074)+dz,.009],
       [s*(R+.05)+dx,.08+y*.44,c*(D+.063)+dz,.006],[s*(R+.008)+.036*cos(a),y+.008,c*(D+.038),0]
     ],4,5,.58)
   }
   locks.strand(j%3===0?(e?0x483049:0xa44b25):hair,[[s*.127,.276,c*.133,.085],[s*R*.86,.188,c*D*.95,.082],[s*R,.118+(y-.1)*.52,c*(D+.015),back?.044:.077],[s*(R+.014)+.044*cos(a),y,c*(D+.035),0]],8,8,.78)
 }
 if(!e){
   for(let j=0;j<3;j++){
     let x=.16-j*.087
     locks.strand(j===1?0x9b4423:hair,[[x+.06,.229,-.127,.059],[x,.21,-.218,.066],[x-.072,.169,-.248,.04],[x-.16,.129+j*.024,-.251,.001]],9,8,.65)
   }
 }
 if(e)for(let i=-2;i<=2;i++)locks.strand(i%2?0x593858:ink,[[i*.021,-.245,-.199,.007],[i*.02,-.295,-.224,.013],[i*.012,-.351,-.226,.009],[-.038+i*.011,-.408,-.236,0]],5,6)
 locks.finish()
 hat(r)
}
function hat(r){
 const {head,evil:e,base,accent,shade}=r
 const cap=joint(head,0,.218,0),brim=new Cut(cap),crown=new Cut(cap)
 const w=e?.532:.503
 function brimShape(p,a,v){
   p[1]+=(.043*sin(a+.84)+.024*cos(3*a)+(e?.024*sin(7*a):0))*(.2+.8*abs(p[0]/w))+.028*cos(a)
   if(e){let f=1-.067*pow(Math.max(0,cos(11*a)),14);p[0]*=f;p[2]*=f}
   return p
 }
 brim.form(shade,[[-.029,.19,.19],[-.026,w*.82,w*.77],[0,w,w*.96],[.034,w*.983,w*.94],[.041,.318,.316]],48,9,brimShape)
 brim.form(e?0x96619c:gold,[[-.002,w,w*.961],[.009,w*1.011,w*.973],[.023,w*1.004,w*.962]],48,3,brimShape)
 const rings=e?[[0,.326,.313],[.14,.28,.266,-.021],[.277,.235,.212,-.069],[.43,.152,.162,-.076],[.58,.121,.121,.004],[.64,.077,.081,.148],[.619,.054,.06,.298],[.522,.034,.037,.393],[.428,0,0,.365]]:[[0,.325,.31],[.128,.294,.276],[.284,.205,.211,.024],[.409,.163,.145,.05],[.522,.098,.1,.015],[.594,.063,.066,-.062],[.603,.043,.035,-.169],[.554,0,0,-.248]]
 function wrinkle(p,a,v){
   let fold=sin(5*a+v*5)*.021+.025*sin(16*v-2*a)
   p[0]*=1+fold;p[2]*=1+fold;p[3]+=.12*sin(5*a+v*5);return p
 }
 function stitch(a,v,offset=.003){
   const [y,w,d,x]=spline(rings.map(([y,w,d,x=0])=>[y,w,d,x]),v)
   return wrinkle([x+sin(a)*(w+offset),y,-cos(a)*(d+offset),1],a,v)
 }
 crown.form(base,rings,28,21,wrinkle)
 for(let [y,rad,col,h] of [[.055,.33,e?0x17112a:0x412357,.093],[.05,.338,accent,.022],[.146,.302,accent,.021]]){
   brim.form(col,[[y,rad,rad*.96,-y*.1],[y+h,rad-h*.34,(rad-h*.34)*.96,-(y+h)*.1]],32,2,(p,a)=>{p[1]+=.019*sin(a);return p})
 }
 for(let s of [-1,1]){
   brim.star(e?0xc58553:gold,0,.1,s*.321,.106,.1,4)
   brim.oval(e?0x8bff46:0x48edff,0,.1,s*.341,.035,.048,.023,0,10,6)
   let center=s<0?0:PI
   if(e){
     const patch=(u,v,d)=>stitch(center+.58*(u-.5)+.07*v,.179+.105*v+.016*u,d)
     crown.surface(0x75466c,6,5,(u,v)=>patch(u,v,.006),true,false)
     for(let j=0;j<4;j++)for(let v of [0,1]){
       let u=.09+.26*j
       crown.strand(0xe4b687,[[...patch(u,v-.095,.01).slice(0,3),.005],[...patch(u+.046,v+.095,.01).slice(0,3),.005]],5,2)
     }
   }else{
     for(let j=0;j<5;j++){
       let v=.21+j*.056,a=center+.81*sin(j*1.72)
       const pos=stitch(a,v,.004)
       crown.star(j%2?shine:gold,...pos.slice(0,3),j%2?.019:.031,a*.25)
     }
   }
 }
 brim.finish();r.hat=crown.finish()
 r.hatRest=r.hat.geometry.attributes.position.array.slice()
}
function pleats(p,a,v){
 const k=sin(9*a+2.3*v)*.038+.043*cos(5*a-v*4)+.051*sin(18*v+2*cos(a))*(1-v)
 p[0]*=1+k;p[2]*=1+k;p[3]*=1+1.68*k
 return p
}
function outfit(r){
 const {evil:e,base,shade,accent,root,skin}=r
 r.hip=joint(root,0,e?.822:.696,0)
 const body=r.chest=joint(r.hip,0,e?.144:.126,0),coat=new Cut(body)
 coat.form(base,[[-.128,.237,.17],[0,.204,.144],[.21,.233,.158],[.343,e?.282:.266,.17],[.416,.188,.139],[.429,.088,.084]],26,13,pleats)
 coat.form(skin,[[.349,.109,.106],[.547,.101,.091,0,-.041]],12,3)
 coat.form(e?0x202031:cream,[[.015,.022,.021,0,-.132],[.27,.14,.046,0,-.139],[.382,.17,.069,0,-.112],[.409,.09,.04,0,-.126]],14,6)
 for(let s of [-1,1]){
   let seam=[[s*.011,.016,-.157,.01],[s*.084,.206,-.172,.017],[s*.169,.328,-.144,.035],[s*.198,.387,-.102,.017]]
   coat.strand(accent,seam,7,9)
   coat.strand(e?0x1e654b:0x273988,[[0,.326,-.194,.036],[s*.117,.364,-.165,.068],[s*.182,.417,-.011,.086],[s*.144,.417,.126,.069],[0,.412,.153,.063]],9,12,.76)
   if(e)coat.strand(shade,[[s*.122,.359,.081,.099],[s*.245,.446,.14,.091],[s*.31,.575,.129,.054],[s*.36,.687,.084,0]],10,9,.63)
 }
 coat.star(gold,0,.323,-.236,.079,.03)
 coat.oval(e?0x72fc95:0x3ddddf,0,.321,-.247,.037,.046,.017)
 for(let j=0;j<3;j++)coat.oval(gold,0,.11+j*.061,-.175-j*.006,.014,.014,.01,0,7,5)
 // Cast brass clasp, belt and sash.
 for(let [y,col,w,h] of [[-.052,hide,.236,.127],[-.046,0xaf6939,.238,.012],[.056,0xb37449,.236,.012]]){
   coat.form(col,[[y,w,.176],[y+h,w-.002,.173]],22,2,(p,a)=>{p[1]+=.022*sin(a);return p})
 }
 coat.oval(gold,0,.01,-.182,.087,.068,.017)
 coat.oval(0x592529,0,.01,-.194,.061,.045,.009)
 coat.star(accent,0,.01,-.207,.046,0)
 for(let s of [-1,1]){
   coat.strand(0xd39847,[[s*.023,.32,-.218,.005],[s*.118,.31,-.183,.006],[s*.174,.36,-.16,.007],[s*.193,.413,-.062,.004]],5,8)
   coat.strand(hide,[[s*.126,-.041,-.152,.016],[s*.125,.004,-.163,.015],[s*.125,.069,-.143,.016]],6,5)
   coat.oval(gold,s*.125,.027,-.17,.009,.009,.005,0,6,3)
 }
 coat.finish()
 const tails=new Cut(body),hem=e?-.817:-.414
 function robe(u,v,d=0){
   let a=.39-.26*v+(tau-.78+.52*v)*u,fold=sin(a*9+v)*.022+cos(a*5-v)*.019
   let R=mix(e?.373:.349,.218,v)+(fold+d)*(1-.68*v)
   let height=hem+(e?.092*Math.sin(13*a)+.035*sin(29*a):.053*cos(2*a))+.083*cos(a)
   return [sin(a)*R,mix(height,-.015,v),-cos(a)*R*.77+.047*(1-v),.86+fold*5+.09*v]
 }
 tails.surface(base,48,9,(u,v)=>robe(u,v),true,false)
 for(let v of [.038,.104])tails.surface(v<.05?accent:gold,48,1,(u,k)=>robe(u,v+k*.023,.009),true,false)
 for(let s of [0,1])tails.surface(accent,1,9,(k,v)=>robe(abs(s-.009*k),v,.01),true,false)
 // Gathered cape anchored at the shoulders. The embroidered lining follows the cloth.
 function cloak(u,v,d=0){
   let k=u*2-1,w=.223+.177*(1-v),l=sin(k*PI*3.5)*.032
   return [k*w,mix(hem-.108+.112*k*k+(e?.062*cos(k*17):0),.395,v),
    .21+.2*(1-v)-.133*k*k+l*(1-.5*v)+d,.94+l*5-.11*k*k]
 }
 tails.surface(e?0x301b49:0x224db8,30,11,(u,v)=>cloak(u,v),false,false)
 for(let v of [.027,.079])tails.surface(v<.05?accent:e?0x6bb78d:gold,30,1,(u,k)=>cloak(u,v+.012*k,.006),false,false)
 for(let s of [0,1])tails.surface(accent,1,10,(k,v)=>cloak(abs(s-.016*k),v,.006),false,false)
 // Raised goldwork. Each point lies on the underlying pleat, including the hem.
 function braid(fn,count,thickness,color){
   tails.surface(color,count,1,(u,v)=>{
     let [x,y]=fn(u),[a,b]=fn(u+.001),h=thickness*(v-.5)/Math.hypot(a-x,b-y)
     return cloak(x+(b-y)*h,y-(a-x)*h,.01)
   },false,false)
 }
 for(let s of [-1,1]){
   braid(u=>[.5+s*.184*sin(PI*u)**2,.31+u*.4],28,.013,accent)
   braid(u=>[.5+s*(.155*sin(PI*u)+.033*sin(tau*u)),.344+u*.339],22,.006,shine)
 }
 for(let j=-3;j<=3;j++){
   let x=.5+j*.108,y=.514-.068*abs(j),w=j===0?.12:.033
   tails.surface(e?0x81d9a1:shine,16,3,(u,v)=>{
     let a=tau*u,r=Math.round(u*16)%2?.25:Math.round(u*16)%4?.56:1
     return cloak(x+sin(a)*v*w*r,y+cos(a)*v*w*r*.77,.014+.005*(1-v))
   })
 }
 for(let j=0;j<19;j++)braid(v=>[(j+.5+v*.41)/20,.05+.017*v],2,.006,shine)
 r.cloth=tails.finish();r.rest=r.cloth.geometry.attributes.position.array.slice()
 r.bag=joint(body,-.223,.012,.018)
 let bag=new Cut(r.bag)
 bag.form(0x8c492b,[[-.224,.01,.015],[-.19,.079,.106],[-.072,.083,.114],[.002,.048,.101],[.018,.006,.02]],12,8)
 bag.oval(hide,-.046,-.06,0,.052,.086,.114)
 bag.oval(gold,-.098,-.091,0,.011,.025,.023)
 bag.strand(0xb67c48,[[-.055,-.078,-.1,.004],[-.079,-.106,-.074,.006],[-.084,-.125,0,.005],[-.079,-.106,.074,.006],[-.055,-.078,.1,.004]],5,11)
 bag.finish()
 r.vials=joint(body,.245,.023,.041)
 let flasks=new Cut(r.vials)
 for(let s of [-1,1]){
   let z=s*.061
   flasks.form(s<0?0x35dbe0:0xc781fc,[[-.194,.005,.005,0,z],[-.167,.052,.051,0,z],[-.091,.045,.046,0,z],[-.068,.022,.021,0,z],[-.022,.025,.026,0,z]],9,8)
   flasks.oval(gold,0,-.045,z,.038,.019,.038,0,8,4)
   flasks.oval(0xbdeeff,.043,-.119,z,.012,.024,.01,0,6,4)
 }
 flasks.finish()
}
function limbs(r,s){
 const {evil:e,base,shade,accent,skin}=r
 const L=e?.369:.301
 const thigh=joint(r.hip,s*(e?.102:.123),0,0),leg=joint(thigh,0,-L,0)
 let pants=new Cut(thigh)
 pants.form(0x27253f,[[-L-.054,.04,.05],[-L,.081,.077],[-.157,.095,.102],[.038,.105,.106]],10,7);pants.finish()
 let boot=new Cut(leg)
 boot.form(e?0x30202d:hide,[[-L,.074,.087],[-L+.032,.079,.108],[-.124,.069,.069],[-.027,.092,.102],[.021,.096,.088]],14,9,pleats)
 boot.form(0x985032,[[-.075,.095,.099],[-.019,.109,.108],[-.005,.081,.084]],12,4)
 for(let [y,c,w] of [[-.069,accent,.097],[-L+.045,0x331c25,.086]])boot.form(c,[[y,w,w],[y+.021,w,w]],12,1)
 let floor=L+(e?.084:.094)
 boot.form(e?0x362032:0x7b402c,[[-floor,.082,.135,0,-.044],[-floor+.027,.104,.163,0,-.059],[-floor+.086,.096,.152,0,-.056],[-floor+.134,.074,.074],[-floor+.14,.01,.01]],13,7)
 boot.form(0x23182b,[[-floor-.001,.085,.149,0,-.056],[-floor+.027,.104,.164,0,-.058]],12,2)
 if(e)boot.strand(0x30202d,[[0,-floor+.066,-.129,.087],[0,-floor+.051,-.224,.061],[s*.019,-floor+.069,-.321,.027],[s*.014,-floor+.13,-.356,0]])
 boot.oval(gold,s*.082,-L+.04,-.026,.018,.026,.034)
 boot.strand(0xb7734a,[[s*.081,-floor+.029,.023,.004],[s*.094,-floor+.03,-.103,.005],[s*.062,-floor+.03,-.185,.004],[0,-floor+.03,-.222,.003]],5,9)
 boot.finish()
 const len=e?.327:.26,arm=joint(r.chest,s*.256,.343,0),fore=joint(arm,0,-len,0),wrist=joint(fore,0,-len-(e?.066:0),.002),hand=e?joint(wrist,0,.055,.052):wrist
 let sleeve=new Cut(arm)
 sleeve.form(base,[[-len-.045,.044,.067],[-len,.081,.085],[-.063,.104,.115],[.018,.092,.101],[.067,.01,.015]],14,10,pleats)
 sleeve.form(shade,[[-.111,.125,.129],[-.046,.134,.136],[.035,.112,.123],[.079,.066,.081],[.087,.002,.001]],14,7)
 sleeve.form(accent,[[-.124,.124,.127],[-.106,.13,.134]],14,2)
 sleeve.finish()
 let cuff=new Cut(fore)
 cuff.form(base,[[-len+.014,.119,.122],[-len+.082,.097,.097],[-.088,.077,.081],[0,.086,.084],[.034,.033,.04]],16,10,pleats)
 for(let y of [.014,.061])cuff.form(accent,[[y-len,.127-y*.3,.127-y*.3],[y-len+.015,.126-y*.3,.126-y*.3]],13,1)
 cuff.oval(cream,0,-len+.014,0,.09,.044,.093)
 cuff.finish()
 let palm=new Cut(hand,1)
 palm.form(skin,[[-.124,.016,.02],[-.108,.049,.044],[-.048,.059,.055],[.008,.05,.038],[.033,.043,.039]],12,8)
 // Opposed thumb. Each finger curls over the grip with its own knuckle and nail.
 palm.strand(skin,[[-s*.018,-.015,.009,.031],[-s*.046,-.032,-.022,.031],[-s*.053,-.056,-.056,.023],[-s*.032,-.066,-.079,.018],[-s*.016,-.073,-.077,.003]],8,9)
 palm.oval(e?0xbc8568:0xffccad,-s*.035,-.065,-.093,.012,.009,.005,-s*.4,7,4)
 for(let k=0;k<4;k++){
   let y=-.015-k*.029,r=[.017,.018,.016,.014][k],l=k===3?.013:0
   palm.strand(skin,[[.031*s,y+.004,.016,r*1.27],[.052*s,y,-.021,r*1.15],[.043*s,y,-.066+l,r],[.017*s,y-.003,-.084+l,r*.96],[-.014*s,y-.005,-.079+l,r*.86],[-.034*s,y,-.056+l,r*.62],[-.033*s,y,-.049+l,0]],7,9)
 }
 palm.finish()
 const blade=e?shortSword(hand):null
 r.limbs.push({s,thigh,leg,arm,fore,hand,wrist,blade})
 if(!e&&s===1)wand(r,hand)
}
function wand(r,hand){
 const rod=r.rod=joint(hand,.012,-.066,-.053),b=new Cut(rod)
 const wood=[[0,-.14,0,.024],[0,.012,0,.027],[.013,.29,0,.017],[0,.53,0,.021]]
 b.strand(0x944923,wood,10,24)
 for(let j=0;j<3;j++)b.strand(j===1?0x47202a:0xaa6741,wood.map(([x,y,z,w],k)=>[x+w*cos(j*2+k),y,z+w*sin(j*2+k),.006]),5,17)
 for(let y of [-.103,.084,.122])b.oval(gold,0,y,0,.039,.017,.041,0,9,4)
 const h=.59
 for(let s of [-1,1]){
   b.strand(gold,[[0,h-.178,0,.033],[s*.092,h-.094,0,.027],[s*.109,h+.023,.006,.017],[s*.077,h+.111,.013,.001]],8,8)
 }
 b.finish()
 const jewel=new Cut(rod)
 jewel.form(0x87faff,[[h-.126,0,0],[h-.016,.077,.07],[h+.052,.064,.06],[h+.157,.003,.003]],6,5)
 jewel.star(0xffffff,0,h,-.073,.04)
 jewel.finish(true);r.tip=joint(rod,0,h,0)
}
export function player(evil=false){
 const r={evil,root:new T.Group(),limbs:[],eyes:[],skin:evil?0xd39b76:0xffbd8a,hair:evil?0x291832:0x722e1a,
 base:evil?0x532478:0x2457cb,shade:evil?0x241439:0x183384,accent:evil?0x36b682:gold}
 outfit(r);head(r);limbs(r,-1);limbs(r,1)
 // Dryzd casts into the air between his hands. Neither sword carries effects.
 if(evil)r.tip=joint(r.chest,0,.21,-.91)
 magic(r)
 r.root.actor=r
 r.root.name=evil?'Дрызд':'Джон'
 let last
 r.detail=high=>{
   if(last===high)return
   last=high
   r.root.traverse(o=>{if(o.full)o.geometry=high?o.full:o.low})
 }
 r.dispose=()=>r.root.traverse(o=>{
   if(o.full){o.full.dispose();o.low.dispose()}
   if(o.isPoints){o.geometry.dispose();o.material.dispose()}
   if(o.isSprite)o.material.dispose()
 })
 r.pose=(state)=>animateActor(r,state)
 r.pose({t:0})
 return r.root
}
