import {Matrix4, Vector3, Color} from './three.js'
// Rendered from the same jointed characters. Three poses at eight bearings.
const sheets=[]
export function flatActor(c,o,x,y,k,yaw){
 const id=+o.actor.evil
 if(!sheets[id]){
   const img=new Image()
   img.src=new URL('./atlas'+id+'.webp?v=12',import.meta.url)
   sheets[id]=img
 }
 const img=sheets[id]
 if(!img.naturalWidth)return false
 const i=(Math.round((o.rotation.y-yaw+Math.PI)*4/Math.PI)%8+8)%8
 c.drawImage(img,i*240,o.actor.frame*240,240,240,x-1.47*k,y-2.85*k,k*2.94,k*2.94)
 return true
}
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
 let bias=0
 function face(points,shade,image){
   if(image&&points.some(p=>p.z>=-.06))image=null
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
   draw.push({z:bias+visible.reduce((t,q)=>t+q.z,0)/visible.length,xy,image,fill:col.clone().multiplyScalar(shade).getStyle()})
 }
 const hidden=[]
 scene.traverseVisible(o=>{
   if(o.actor){
     for(let child of o.children)if(child.visible){hidden.push(child);child.visible=false}
     v.copy(o.position).applyMatrix4(cam.matrixWorldInverse)
     if(v.z<-.06)draw.push({actor:o,z:v.z+.3,xy:[project(v)],k:-f*o.scale.x/v.z})
     return
   }
   if(o.isSprite){
     m.multiplyMatrices(cam.matrixWorldInverse,o.matrixWorld);v.setFromMatrixPosition(m)
     if(v.z<-.35)draw.push({z:v.z+.34,xy:[project(v)],glow:true,r:-m.getMaxScaleOnAxis()*f/v.z*.58,fill:o.material.color.getStyle()})
   }
   if(!o.layers.test(cam.layers)||!o.isMesh||o.material.opacity<.4)return
   const {geometry:g,material:mat}=o
   if(mat.userData.effect==='shield'){
     v.setFromMatrixPosition(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse)
     if(v.z<-.12){
       const r=-f*o.matrixWorld.getMaxScaleOnAxis()/v.z
       draw.push({z:v.z+.35,xy:[project(v)],r,ry:r,fill:'#98ffe5',stroke:2})
     }
     return
   }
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
     if(g.type==='PlaneGeometry'&&mat.transparent){
       if(v.z<-.12)draw.push({z:v.z+.08,xy:[project(v)],contact:true,r:-.47*f*size/v.z})
       continue
     }
     const image=mat.map&&!mat.map.userData.pbr&&mat.map.image.width>256?mat.map.image:null
     bias=(mat.map?.userData.pbr==='pantiles'||world.elements[13]<0&&world.elements[5]<.6)?-42:0
     if(image){
       if(image.width===image.height){col.set(0x9d3944);if(world.elements[13]<.1)bias=-23}
       else col.set(0x9ccede)
     }
     if(g.type==='CylinderGeometry'&&f*size/Math.max(1,-v.z)>7){
       let {radiusTop:t,radiusBottom:b,height,radialSegments:seg}=g.parameters
       let N=Math.min(seg,(-v.z>10)?6:12),bottom=[],top=[]
       for(let j=0;j<N;j++){
         const a=2*Math.PI*j/N,x=Math.sin(a),z=Math.cos(a)
         bottom.push(new Vector3(x*b,-height/2,z*b).applyMatrix4(m))
         top.push(new Vector3(x*t,height/2,z*t).applyMatrix4(m))
       }
       for(let j=0;j<N;j++){
         let l=(j+1)%N
         face(t?[bottom[j],bottom[l],top[l],top[j]]:[bottom[j],bottom[l],top[l]],.91+.28*Math.sin(j*2*Math.PI/N))
       }
       if(t)face(top,1.27)
       face(bottom.reverse(),.64)
       continue
     }
     if(g.type==='OctahedronGeometry'){
       let q=[new Vector3(0,1,0),new Vector3(0,-1,0),new Vector3(1,0,0),new Vector3(0,0,-1),new Vector3(-1,0,0),new Vector3(0,0,1)].map(p=>p.applyMatrix4(m))
       for(let j=0;j<4;j++){
         let l=2+(j+1)%4
         face([q[0],q[2+j],q[l]],1.3);face([q[1],q[l],q[2+j]],.83)
       }
       continue
     }
     if(g.type==='SphereGeometry'){
       if(v.z<-.06){
         let e=m.elements,k=-f/v.z
         draw.push({z:v.z,xy:[project(v)],r:k*Math.hypot(e[0],e[4],e[8]),ry:k*Math.hypot(e[1],e[5],e[9]),fill:col.getStyle()})
       }
       continue
     }
     if(g.type==='TorusGeometry'){
       let xy=[]
       for(let j=0;j<28;j++){
         let a=j*Math.PI/14,u=new Vector3(Math.sin(a),Math.cos(a),0).applyMatrix4(m)
         if(u.z<-.08)xy.push(project(u))
       }
       if(xy.length===28)draw.push({z:v.z+.04,xy,stroke:Math.max(1,-size*f/v.z*g.parameters.tube*2),fill:col.getStyle()})
       continue
     }
     let pts=Array.from({length:8},(_,j)=>new Vector3(j&1?b.x:a.x,j&2?b.y:a.y,j&4?b.z:a.z).applyMatrix4(m))
     ;[[0,2,3,1],[4,5,7,6],[1,3,7,5],[0,4,6,2],[6,7,3,2],[0,1,5,4]].forEach((q,j)=>face(q.map(k=>pts[k]),[.67,.88,.72,.72,1.22,.55][j],(j===1||j===4)?image:null))
   }
 })
 for(const node of hidden)node.visible=true
 draw.sort((a,b)=>a.z-b.z)
 for(const {xy,fill,r,ry,stroke,image,glow,actor,k,contact} of draw){
   if(actor){flatActor(c,actor,...xy[0],k,Math.atan2(cam.position.x-actor.position.x,cam.position.z-actor.position.z));continue}
   if(contact){
     c.save();c.translate(...xy[0]);c.scale(1,.4)
     const shade=c.createRadialGradient(0,0,0,0,0,r)
     shade.addColorStop(0,'#1c1027aa');shade.addColorStop(1,'#1c102700')
     c.fillStyle=shade;c.fillRect(-r,-r,r*2,r*2);c.restore();continue
   }
   if(glow){
     let [x,y]=xy[0],g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,fill);g.addColorStop(1,'transparent')
     c.globalCompositeOperation='lighter';c.globalAlpha=.38;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
     c.globalCompositeOperation='source-over';c.globalAlpha=1;continue
   }
   if(image){
     // An affine triangle pair maps the hand-painted canvas onto its 3D quad.
     for(let i of [0,2]){
       let [x,y]=xy[i],[a,b]=xy[(i+1)%4],[u,v]=xy[(i+3)%4]
       c.save();c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineTo(u,v);c.closePath();c.clip()
       c.transform(a-x,b-y,u-x,v-y,x,y)
       if(i){c.translate(1,0);c.scale(-1,1)}else{c.translate(0,1);c.scale(1,-1)}
       c.drawImage(image,0,0,1,1);c.restore()
     }
     continue
   }
   c.fillStyle=c.strokeStyle=fill;c.beginPath()
   if(r)c.ellipse(...xy[0],r,ry,0,0,Math.PI*2)
   else for(let point of xy)c.lineTo(...point)
   c.closePath()
   if(stroke){c.lineWidth=stroke;c.stroke()}else{c.fill();c.lineWidth=.53;c.stroke()}
 }
}
