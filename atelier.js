// Parametric surfaces in joint space. All tailoring on a joint shares one indexed mesh.
import * as T from './three.js'
const {sin,cos,PI,max,min,abs}=Math,tau=PI*2
export const mix=(a,b,t)=>a+(b-a)*t, sat=x=>min(1,max(0,x))
export function joint(parent,x=0,y=0,z=0){
 const o=new T.Group()
 parent.add(o);o.position.set(x,y,z);return o
}
const color=new T.Color(),up=new T.Vector3(0,1,0),front=new T.Vector3(0,0,1)
let mat,light
function fabric(){
 // Fine cross-woven thread and subtle mottling, tiled in garment coordinates.
 const n=128,a=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
   let x=i%n,y=i>>7,v=244+5*sin((x+y)*PI*.5)+3*cos((x-y)*PI*.125)+3*sin(x*PI*.0625)*sin(y*PI*.03125)
   a.set([v,v,v,255],4*i)
 }
 const t=new T.DataTexture(a,n,n);t.wrapS=t.wrapT=T.RepeatWrapping
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
export function spline(rows,v){
 const k=sat(v)*(rows.length-1),i=min(rows.length-2,Math.floor(k)),t=k-i
 return rows[i].map((b,j)=>{
   let a=rows[max(0,i-1)][j],c=rows[i+1][j],d=rows[min(rows.length-1,i+2)][j]
   return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
 })
}
export class Cut{
 constructor(parent){
   this.parent=parent;this.p=[];this.c=[];this.i=[];this.low=[];this.uv=[];this.seams=[]
 }
 surface(c,n,m,fn,flip=false,closed=true){
   const start=this.p.length/3
   // Coarser index buffer for small screens and distant actors. Keep all silhouette seams.
   for(let y=0;y<m;){
     const y1=min(m,y+(m>=5?2:1))
     for(let x=0;x<n;){
       const x1=min(n,x+(n>=8&&m>2?2:1))
       const a=start+y*(n+1)+x,b=a+x1-x,e=start+y1*(n+1)+x,d=e+x1-x
       if(flip)this.low.push(a,e,b,b,e,d)
       else this.low.push(a,b,e,b,d,e)
       x=x1
     }
     y=y1
   }
   for(let j=0;j<=m;j++){
     let v=j/m
     for(let k=0;k<=n;k++){
       let u=k/n,[x,y,z,shade=1]=fn(u,v)
       color.set(typeof c==='function'?c(u,v):c).multiplyScalar(shade)
       this.p.push(x,y,z);this.c.push(color.r,color.g,color.b);this.uv.push(u,v)
       if(k&&j){
         let d=this.p.length/3-1,a=d-n-2,b=a+1,e=d-1
         if(flip)this.i.push(a,e,b,b,e,d)
         else this.i.push(a,b,e,b,d,e)
       }
     }
     if(closed)this.seams.push(start+j*(n+1),start+j*(n+1)+n)
   }
 }
 // [height, horizontal radius, depth radius, centre x, centre z].
 form(c,rows,n=14,m=rows.length*2,warp=null){
   const rings=Array.from({length:m+1},(_,j)=>spline(rows.map(([y,w,d,x=0,z=0])=>[y,w,d,x,z]),j/m))
   this.surface(c,n,m,(u,v)=>{
     let [y,w,d,x,z]=rings[Math.round(m*v)],a=u*tau
     const p=[x+sin(a)*max(.0001,w),y,z-cos(a)*max(.0001,d),.83+.24*v+.055*cos(2*a)]
     return warp?warp(p,a,v):p
   },true)
 }
 oval(c,x,y,z,w,h,d,tilt=0,n=12,m=8){
   this.surface(c,n,m,(u,v)=>{
     let a=tau*u,b=PI*(v-.5),r=cos(b),X=w*sin(a)*r,Y=h*sin(b)
     return [x+X*cos(tilt)-Y*sin(tilt),y+Y*cos(tilt)+X*sin(tilt),z-d*cos(a)*r,.78+.3*v]
   },true)
 }
 // Tapered path with parallel-transported cross-section. Used for locks, seams and wood.
 strand(c,path,n=7,m=(path.length-1)*3,flat=1){
   const rows=Array.from({length:m+1},(_,j)=>spline(path,j/m))
   let prev
   const frames=rows.map((p,j)=>{
     let t=new T.Vector3().fromArray(rows[min(m,j+1)]).sub(new T.Vector3().fromArray(rows[max(0,j-1)])).normalize()
     let e=prev?prev.clone().addScaledVector(t,-t.dot(prev)).normalize():t.clone().cross(abs(t.z)<.94?front:up).normalize()
     prev=e
     return [e,t.clone().cross(e)]
   })
   this.surface(c,n,m,(u,v)=>{
     let j=Math.round(m*v),[x,y,z,r]=rows[j],[e,d]=frames[j],a=tau*u
     let l=cos(a)*max(.0001,r),b=sin(a)*max(.0001,r)*flat
     return [x+e.x*l+d.x*b,y+e.y*l+d.y*b,z+e.z*l+d.z*b,.87+.13*cos(a)]
   })
 }
 star(c,x,y,z,r,angle=0,points=4){
   this.surface(c,points*2,2,(u,v)=>{
     let a=tau*u+angle,R=(Math.round(u*points*2)%2?.38:1)*r*sin(v*PI)
     return [x+sin(a)*R,y+cos(a)*R,z+r*.24*cos(v*PI),.9+.35*cos(a)]
   },true)
 }
 finish(glow=false){
   const g=new T.BufferGeometry()
   for(let [key,data,size] of [['position',this.p,3],['color',this.c,3],['uv',this.uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
   g.setIndex(this.i);g.computeVertexNormals()
   const N=g.attributes.normal,v=new T.Vector3(),w=new T.Vector3()
   for(let j=0;j<this.seams.length;j+=2){
     const a=this.seams[j],b=this.seams[j+1]
     v.fromBufferAttribute(N,a).add(w.fromBufferAttribute(N,b)).normalize()
     N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)
   }
   mat??=new T.MeshStandardMaterial({vertexColors:true,roughness:.71,metalness:.035,side:T.DoubleSide,map:fabric()})
   light??=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
   const mesh=new T.Mesh(g,glow?light:mat)
   mesh.full=g
   const low=new T.BufferGeometry()
   for(let key in g.attributes)low.setAttribute(key,g.attributes[key])
   low.setIndex(this.low);mesh.low=low
   mesh.castShadow=!glow;mesh.receiveShadow=false;this.parent.add(mesh)
   return mesh
 }
}
