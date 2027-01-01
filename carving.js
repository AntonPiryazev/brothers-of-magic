// Display meshes only. Units, positions and solid contact surfaces live in climb.js.
import * as T from './three.js'
const {sin,cos,PI}=Math
// Indexed parametric patch. Choose a consistent winding for each face.
export function patch(n,m,fn,reverse=false){
 const positions=[],uv=[],indices=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/m,k=positions.length/3
   positions.push(...fn(u,v));uv.push(u,v)
   if(i*j){
     let a=k-n-2,b=a+1,c=k-1
     if(reverse)indices.push(a,c,b,c,k,b)
     else indices.push(a,b,c,c,b,k)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
export function carved(profile,depth,bevel=.014){
 const path=new T.Shape(profile.map(([x,y])=>new T.Vector2(x,y)))
 const g=new T.ExtrudeGeometry(path,{depth,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel,bevelEnabled:bevel>0})
 return g.translate(0,0,-depth*.5)
}
export function arch(h){
 // Lancet head with a continuous reveal
 const base=h*.5-1.68,points=[[-2.4,-h*.5],[2.4,-h*.5]]
 for(let j=0;j<=24;j++){
   const a=j*PI/24
   points.push([2.4*cos(a),base+1.68*sin(a)**1.37])
 }
 const g=new T.ShapeGeometry(new T.Shape(points.map(p=>new T.Vector2(...p))))
 const {position:p,uv}=g.attributes
 for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/4.8+.5,p.getY(i)/h+.5)
 return g
}
export function drape(side){
 // Weighted pleats converge at the tie-back then flare out below it.
 return patch(26,16,(u,v)=>{
   const tie=Math.exp(-((v-.38)**2)/.024)
   const phase=2*PI*(u*5+.05*sin(6*v+side))
   const x=2.84-u*(1.18-.7*tie+.13*cos(v*5.7))
   return [side*x,v-.5+.022*cos(phase)*Math.pow(1-v,4),.18*cos(phase)*(1-.62*tie)+.14*sin(v*PI)]
 },side===1)
}
export function upholstery(){
 return patch(36,32,(u,v)=>{
   const x=u-.5,y=v-.5,p=4*PI*x,q=4*PI*y
   const seams=Math.sin(p+q)**2*Math.sin(p-q)**2
   const gather=.052*Math.sin(PI*u)*Math.sin(PI*v)
   return [x,v-.5+.096*Math.cos(x*PI)*v**3,.034+gather+.043*Math.sqrt(seams)-.033*(1-seams)**8]
 })
}
// Spine bulges out of a flat case binding. Low LOD keeps the hardcover silhouette.
export function spine(){
 const g=new T.BoxGeometry(1,1,1,4,1,1),p=g.attributes.position
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i)
   if(z>0)p.setZ(i,z+.115*(1-4*x*x))
 }
 g.computeVertexNormals()
 return g
}
export function page(){
 return patch(7,3,(u,v)=>[u-.5,.36*sin(u*PI*1.6)+.13*cos(v*PI),v-.5],true)
}
export function stave(){
 const a=PI/14
 return patch(3,6,(u,v)=>{
   const angle=(2*u-1)*a*.985,r=.884+.103*sin(PI*v)
   return [r*sin(angle),v-1,r*cos(angle)]
 })
}
export function shingle(){
 // Interlocking pan tile with a rolled lip. Keep the highest edge below y=0.
 const g=new T.BoxGeometry(1,1,1,6,1,1),p=g.attributes.position
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
   p.setXYZ(i,x*(.962+.034*z),y*.055+.044*cos(x*PI*2)-.047*z,z-.045*x*x)
 }
 g.computeVertexNormals()
 return g
}
export function torn(){
 const g=new T.BoxGeometry(1,1,1,1,1,8),p=g.attributes.position
 for(let j=0;j<p.count;j++){
   const x=p.getX(j),z=p.getZ(j)
   if(x>0)p.setX(j,.32+.18*cos((z+.5)*23)+.049*p.getY(j))
 }
 g.computeVertexNormals()
 return g
}
export function cinder(){
 const g=new T.SphereGeometry(1,9,7),p=g.attributes.position
 for(let j=0;j<p.count;j++){
   let t=p.getY(j)*.5+.5,w=.96-.77*t*t
   p.setXYZ(j,p.getX(j)*w+.37*t*t,p.getY(j),p.getZ(j)*w+.18*sin(t*7))
 }
 g.computeVertexNormals()
 return g
}
export function cover(){
 // Rounded corners, heavy cloth gathering in folds at the foot of the cabinet.
 return patch(72,20,(u,v)=>{
   const a=u*2*PI,p=sin(a),q=cos(a),edge=v**8
   const x=Math.sign(p)*Math.abs(p)**.45,z=Math.sign(q)*Math.abs(q)**.45
   const fold=.078*sin(14*a+.89*v)+.033*sin(27*a-2*v)
   const f=(1-edge)*(1+.123*(1-v)**3+fold*(1-v))
   return [1.32*x*f,.012+v*2.166+.093*sin(15*a)*(1-v)**3+.035*edge,1.04*z*f]
 })
}
export function net(){
 // Tensioned radial threads and bowed arcs with a few missing segments.
 const lines=[]
 for(let j=0;j<=10;j++){
   const to=(k,r)=>[r*cos(k*PI/20),-r*sin(k*PI/20),.028*sin(k*13+r)]
   lines.push(...to(j,0),...to(j,2))
   if(j===10)break
   for(let k=1;k<=8;k++){
     if((j+3*k)%17===0)continue
     const r=.238*k
     lines.push(...to(j,r),...to(j+.5,r*.95),...to(j+.5,r*.95),...to(j+1,r))
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(lines,3))
 return g
}
export function wheel(teeth){
 // Cut teeth and six counterweight openings through a single brass casting.
 const shape=new T.Shape()
 for(let j=0;j<teeth;j++)for(const [k,r] of [[0,.89],[.17,1],[.55,1],[.73,.89]]){
   const a=(j+k)*2*PI/teeth
   shape[j===0&&k===0?'moveTo':'lineTo'](cos(a)*r,sin(a)*r)
 }
 shape.closePath()
 for(let i=0;i<6;i++){
   const hole=new T.Path(),a=i*PI/3
   hole.absarc(cos(a)*.56,sin(a)*.56,.198,0,PI*2)
   shape.holes.push(hole)
 }
 const hole=new T.Path()
 hole.absarc(0,0,.166,0,PI*2);shape.holes.push(hole)
 return new T.ExtrudeGeometry(shape,{depth:.116,bevelSegments:1,bevelSize:.014,bevelThickness:.017,curveSegments:5}).translate(0,0,-.058)
}
