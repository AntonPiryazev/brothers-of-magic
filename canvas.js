import {Matrix4, Vector3, Color} from './three.js'
// Lightweight painter for devices with WebGL disabled. Reuse the actual
// animated scene, camera, inputs and collision model at reduced detail.
export function paintScene(canvas,scene,cam){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 scene.updateMatrixWorld();cam.updateMatrixWorld()
 c.drawImage(scene.background.image,0,0,w,h)
 const m=new Matrix4(),world=new Matrix4(),local=new Matrix4(),v=new Vector3()
 const col=new Color(),inst=new Color(),draw=[]
 const f=h/2*cam.projectionMatrix.elements[5]
 function project(a){const k=f/-a.z;return [w/2+a.x*k,h/2-a.y*k]}
 function face(points,shade){
   let visible=[],prev=points.at(-1)
   for(let p of points){
     if((prev.z<-.06)!==(p.z<-.06))visible.push(prev.clone().lerp(p,(-.06-prev.z)/(p.z-prev.z)))
     if(p.z<-.06)visible.push(p)
     prev=p
   }
   if(visible.length<3)return
   const xy=visible.map(project)
   if(xy.every(p=>p[0]<0)||xy.every(p=>p[1]<0)||xy.every(p=>p[0]>w)||xy.every(p=>p[1]>h))return
   let [a,b,d]=xy
   if((b[0]-a[0])*(d[1]-a[1])>(d[0]-a[0])*(b[1]-a[1]))return
   draw.push({z:visible.reduce((t,q)=>t+q.z,0)/visible.length,xy,fill:col.clone().multiplyScalar(shade).getStyle()})
 }
 scene.traverseVisible(o=>{
   if(!o.isMesh)return
   const {geometry:g,material:mat}=o
   if(!g.boundingBox)g.computeBoundingBox()
   let a=g.boundingBox.min,b=g.boundingBox.max
   for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
     col.copy(mat.color)
     if(o.isInstancedMesh){
       o.getMatrixAt(i,local);world.multiplyMatrices(o.matrixWorld,local)
       if(o.instanceColor){o.getColorAt(i,inst);col.multiply(inst)}
     }else world.copy(o.matrixWorld)
     m.multiplyMatrices(cam.matrixWorldInverse,world)
     v.setFromMatrixPosition(m)
     const size=m.getMaxScaleOnAxis()
     if(v.z>size||Math.abs(v.x)>size-v.z*w/f*.6||Math.abs(v.y)>size-v.z*h/f*.6||size<-.012*v.z)continue
     if(g.type==='SphereGeometry'||g.type==='OctahedronGeometry'){
       if(v.z<-.06)draw.push({z:v.z,xy:[project(v)],r:-size*f/v.z*.85,fill:col.getStyle()})
       continue
     }
     if(g.type==='TorusGeometry'){
       if(v.z<-.06)draw.push({z:v.z,xy:[project(v)],r:-size*f/v.z,stroke:true,fill:col.getStyle()})
       continue
     }
     let pts=Array.from({length:8},(_,j)=>new Vector3(j&1?b.x:a.x,j&2?b.y:a.y,j&4?b.z:a.z).applyMatrix4(m))
     ;[[0,2,3,1],[4,5,7,6],[1,3,7,5],[0,4,6,2],[2,6,7,3],[0,1,5,4]].forEach((q,j)=>face(q.map(k=>pts[k]),[.67,.88,.72,.72,1.22,.55][j]))
   }
 })
 draw.sort((a,b)=>a.z-b.z)
 for(const {xy,fill,r,stroke} of draw){
   c.fillStyle=c.strokeStyle=fill;c.beginPath()
   if(r)c.arc(...xy[0],r,0,Math.PI*2)
   else for(let point of xy)c.lineTo(...point)
   c.closePath()
   if(stroke){c.lineWidth=2;c.stroke()}else c.fill()
 }
}
