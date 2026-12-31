import * as T from './three.js'
import {Cut,joint,mix,sat,spline} from './atelier.js'
import {animateActor,magic} from './acting.js'
const {cos,sin,PI,abs,pow}=Math,tau=2*PI
const gold=0xffc257,shine=0xffea97,ink=0x221631,hide=0x65342a,cream=0xffebc3
function head(r){
 const {evil:e,skin,hair}=r
 const rig=r.head=joint(r.chest,0,e?.732:.684,e?-.127:-.026)
 const face=new Cut(rig),locks=new Cut(rig)
 const W=e?.226:.287,D=e?.231:.257
 face.form(skin,[[-(e?.325:.267),.021,.031,0,-.071],[-.236,W*.54,D*.62,0,-.058],[-.159,W*.82,D*.87,0,-.023],[-.065,W,D],[.044,W*.988,D*.97],[.173,W*.954,D*.925],[.262,W*.71,D*.72],[.317,.005,.005]],26,16,
  (p,a,v)=>{p[3]*=.87+.2*sin(v*PI);return p})
 for(const s of [-1,1]){
   face.oval(skin,s*W,-.034,0,.061,.092,.048,-s*.43)
   face.oval(e?0xb06256:0xd57658,s*(W+.012),-.035,-.038,.036,.055,.019,-s*.4,9,6)
   if(e){
     face.strand(skin,[[s*.21,-.064,0,.057],[s*.276,-.007,.003,.042],[s*.318,.062,.015,0]],9)
     face.strand(0xad674d,[[s*.119,-.128,-.204,.002],[s*.155,-.094,-.177,.006],[s*.182,-.074,-.134,0]])
   }else for(let j=0;j<3;j++)face.oval(0xc57042,s*(.148+j*.023),-.09+.017*(j%2),-.213+j*.017,.007,.006,.008,0,6,4)
   const eye=joint(rig,s*(e?.094:.111),e?.012:.002,e?-.208:-.228)
   eye.rotation.y=-s*.32
   const lid=new Cut(eye),h=e?.054:.076,w=e?.072:.078
   lid.oval(0x592c31,0,.007,0,w+.006,h+.008,.026)
   lid.oval(0xfff8de,0,0,-.006,w,h,.032)
   lid.finish()
   let pupil=joint(eye,-s*.011,0,-.037),iris=new Cut(pupil)
   iris.oval(0x20182b,0,0,0,.044,h*.8,.012,0,14)
   iris.oval(e?0xbdff48:0x16989c,0,-.002,-.006,.038,h*.714,.013,0,14)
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
 face.finish()
 r.lips=joint(rig,0,e?-.17:-.154,e?-.23:-.248)
 let mouth=new Cut(r.lips)
 for(let row=0;row<3;row++){
   mouth.surface([0x551b25,0xffefd7,0xea7169][row],14,2,(u,v)=>{
     let x=2*u-1,p=1-x*x
     const y=[-.029+v*.046,.003+v*.012,-.026+v*.007][row]
     return [x*(e?.14:.099),p*y+.033*x*x-(e?.025:.009)*x,x*x*(e?.047:.025)-row*.0018]
   },true,false)
 }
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
   locks.strand(j%3===0?(e?0x483049:0xa44b25):hair,[[s*.127,.276,c*.133,.085],[s*R*.86,.188,c*D*.95,.082],[s*R,.118+(y-.1)*.52,c*(D+.015),back?.044:.077],[s*(R+.014)+.044*cos(a),y,c*(D+.035),0]],8,8,.78)
 }
 if(!e){
   for(let j=0;j<3;j++){
     let x=.16-j*.087
     locks.strand(j===1?0x9b4423:hair,[[x+.06,.229,-.127,.059],[x,.21,-.218,.066],[x-.072,.169,-.248,.04],[x-.16,.129+j*.024,-.251,.001]],9,8,.65)
   }
 }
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
   brim.oval(e?0x8bff46:0x48edff,0,.1,s*.341,.035,.048,.023)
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
function outfit(r){
 const {evil:e,base,shade,accent,root,skin}=r
 r.hip=joint(root,0,e?.822:.696,0)
 const body=r.chest=joint(r.hip,0,e?.144:.126,0),coat=new Cut(body)
 coat.form(base,[[-.128,.237,.17],[0,.204,.144],[.21,.233,.158],[.343,e?.282:.266,.17],[.416,.188,.139],[.429,.088,.084]],22,11)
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
 for(let j=0;j<7;j++){
   let x=(j-3)*.07
   tails.star(e?0x71ec83:shine,x,-.065-.1*abs(sin(j*2.7)),.38-x*x*.97,j===3?.092:.021)
 }
 for(let s of [-1,1])tails.strand(accent,[[0,-.204,.38,.006],[s*.12,-.114,.373,.009],[s*.121,.026,.354,.007],[s*.04,.118,.328,.001]],5,9)
 r.cloth=tails.finish();r.rest=r.cloth.geometry.attributes.position.array.slice()
 r.bag=joint(body,-.223,.012,.018)
 let bag=new Cut(r.bag)
 bag.form(0x8c492b,[[-.224,.01,.015],[-.19,.079,.106],[-.072,.083,.114],[.002,.048,.101],[.018,.006,.02]],12,8)
 bag.oval(hide,-.046,-.06,0,.052,.086,.114)
 bag.oval(gold,-.098,-.091,0,.011,.025,.023)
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
 boot.form(e?0x30202d:hide,[[-L,.074,.087],[-L+.032,.079,.108],[-.124,.069,.069],[-.027,.092,.102],[.021,.096,.088]],12,7)
 boot.form(0x985032,[[-.075,.095,.099],[-.019,.109,.108],[-.005,.081,.084]],12,4)
 for(let [y,c,w] of [[-.069,accent,.097],[-L+.045,0x331c25,.086]])boot.form(c,[[y,w,w],[y+.021,w,w]],12,1)
 let floor=L+(e?.084:.094)
 boot.form(e?0x362032:0x7b402c,[[-floor,.082,.135,0,-.044],[-floor+.027,.104,.163,0,-.059],[-floor+.086,.096,.152,0,-.056],[-floor+.134,.074,.074],[-floor+.14,.01,.01]],13,7)
 boot.form(0x23182b,[[-floor-.001,.085,.149,0,-.056],[-floor+.027,.104,.164,0,-.058]],12,2)
 if(e)boot.strand(0x30202d,[[0,-floor+.066,-.129,.087],[0,-floor+.051,-.224,.061],[s*.019,-floor+.069,-.321,.027],[s*.014,-floor+.13,-.356,0]])
 boot.oval(gold,s*.082,-L+.04,-.026,.018,.026,.034)
 boot.finish()
 const len=e?.327:.26,arm=joint(r.chest,s*.256,.343,0),fore=joint(arm,0,-len,0),hand=joint(fore,0,-len,.002)
 let sleeve=new Cut(arm)
 sleeve.form(base,[[-len-.045,.044,.067],[-len,.081,.085],[-.063,.104,.115],[.018,.092,.101],[.067,.01,.015]],12,8)
 sleeve.form(shade,[[-.111,.125,.129],[-.046,.134,.136],[.035,.112,.123],[.079,.066,.081],[.087,.002,.001]],14,7)
 sleeve.form(accent,[[-.124,.124,.127],[-.106,.13,.134]],14,2)
 sleeve.finish()
 let cuff=new Cut(fore)
 cuff.form(base,[[-len+.014,.119,.122],[-len+.082,.097,.097],[-.088,.077,.081],[0,.086,.084],[.034,.033,.04]],13,7)
 for(let y of [.014,.061])cuff.form(accent,[[y-len,.127-y*.3,.127-y*.3],[y-len+.015,.126-y*.3,.126-y*.3]],13,1)
 cuff.oval(cream,0,-len+.014,0,.09,.044,.093)
 cuff.finish()
 let palm=new Cut(hand)
 palm.oval(skin,0,-.05,0,.065,.09,.064)
 palm.oval(skin,-s*.039,-.055,-.05,.035,.041,.046,.37)
 for(let k=0;k<4;k++){
   let y=-.015-k*.029
   if(s===-1&&k===0&&e)continue
   palm.strand(skin,[[.038*s,y,-.007,.019],[.043*s,y,-.059,.019],[-.009*s,y,-.074,.016],[-.032*s,y,-.051,.008]],6,5)
 }
 palm.finish()
 if(e&&s===-1){
   r.finger=joint(hand,0,-.018,-.028);let finger=new Cut(r.finger)
   finger.strand(skin,[[0,0,0,.023],[0,-.072,-.037,.018],[0,-.157,-.032,.015],[0,-.172,-.033,0]]);finger.finish()
 }
 r.limbs.push({s,thigh,leg,arm,fore,hand})
 if(s===1)implement(r,hand,len)
}
function implement(r,hand,len){
 const e=r.evil,rod=r.rod=joint(hand,.012,-.066,-.053),b=new Cut(rod)
 const wood=e?[[0,-.66,0,.008],[.041,-.34,.011,.034],[0,0,0,.033],[-.017,.33,.041,.031],[.024,.626,.015,.045],[-.036,.881,0,.054],[.066,1.083,0,.054],[0,1.192,0,.028]]:[[0,-.14,0,.024],[0,.012,0,.027],[.013,.29,0,.017],[0,.53,0,.021]]
 b.strand(e?0x69412e:0x944923,wood,10,24)
 for(let j=0;j<3;j++)b.strand(j===1?0x47202a:0xaa6741,wood.map(([x,y,z,w],k)=>[x+w*cos(j*2+k),y,z+w*sin(j*2+k),.006]),5,17)
 for(let y of [-.103,.084,.122])b.oval(gold,0,y,0,.039,.017,.041,0,9,4)
 const h=e?1.215:.59
 for(let s of [-1,1]){
   b.strand(e?0x523133:gold,[[0,h-.178,0,.033],[s*.092,h-.094,0,.027],[s*.109,h+.023,.006,.017],[s*.077,h+.111,.013,.001]],8,8)
 }
 b.finish()
 const jewel=new Cut(rod)
 jewel.form(e?0x83ff36:0x87faff,[[h-.126,0,0],[h-.016,.077,.07],[h+.052,.064,.06],[h+.157,.003,.003]],6,5)
 jewel.star(0xffffff,0,h,-.073,.04)
 jewel.finish(true);r.tip=joint(rod,0,h,0)
}
export function player(evil=false){
 const r={evil,root:new T.Group(),limbs:[],eyes:[],skin:evil?0xd39b76:0xffbd8a,hair:evil?0x291832:0x722e1a,
 base:evil?0x532478:0x2457cb,shade:evil?0x241439:0x183384,accent:evil?0x36b682:gold}
 outfit(r);head(r);limbs(r,-1);limbs(r,1);magic(r)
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
