import * as T from './three.js'
// InstancedMesh normally culls one sphere around an entire floor. Compact
// only static display batches. Never rewrite a collision or animation node.
export function visibility(root){
 const bins=[],sphere=new T.Sphere(),world=new T.Matrix4(),frustum=new T.Frustum()
 const center=new T.Vector3(),extent=new T.Vector3(),clip=new T.Matrix4()
 root.updateMatrixWorld(true)
 root.traverse(obj=>{
   if(!obj.isInstancedMesh||obj.count<7||!obj.instanceColor)return
   const positions=obj.instanceMatrix.array.slice(),colors=obj.instanceColor.array.slice()
   const bounds=[]
   const geo=obj.geometry
   if(!geo.boundingBox)geo.computeBoundingBox()
   geo.boundingBox.getSize(extent).multiplyScalar(.5)
   for(let j=0;j<obj.count;j++){
     obj.getMatrixAt(j,world);world.premultiply(obj.matrixWorld)
     geo.boundingBox.getCenter(center).applyMatrix4(world)
     const e=world.elements
     const r=Math.sqrt((e[0]**2+e[1]**2+e[2]**2)*extent.x**2+(e[4]**2+e[5]**2+e[6]**2)*extent.y**2+(e[8]**2+e[9]**2+e[10]**2)*extent.z**2)
     bounds.push(center.x,center.y,center.z,r)
   }
   obj.instanceMatrix.setUsage(T.DynamicDrawUsage);obj.instanceColor.setUsage(T.DynamicDrawUsage)
   obj.frustumCulled=false
   bins.push({obj,positions,colors,bounds,active:new Int32Array(obj.count).fill(-1)})
 })
 return (cam,q)=>{
   cam.updateMatrixWorld()
   frustum.setFromProjectionMatrix(clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
   const min=[.008,.004,.002][q]
   for(const {obj,positions,colors,bounds,active} of bins){
     if(!obj.layers.test(cam.layers))continue
     const rows=obj.instanceMatrix.array,tints=obj.instanceColor.array
     let i=0,dirty=false
     for(let j=0;j<active.length;j++){
       sphere.center.fromArray(bounds,4*j)
       const r=bounds[4*j+3]
       if(r<.5&&r*r<min*min*cam.position.distanceToSquared(sphere.center))continue
       sphere.radius=r+(obj.castShadow&&q?1.7:.28)
       if(!frustum.intersectsSphere(sphere))continue
       if(active[i]!==j){
         for(let k=0;k<16;k++)rows[16*i+k]=positions[16*j+k]
         for(let k=0;k<3;k++)tints[3*i+k]=colors[3*j+k]
         dirty=true;active[i]=j
       }
       i++
     }
     obj.count=i;obj.visible=i>0
     if(dirty){obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true}
   }
 }
}
const variants=new WeakMap()
function simpler(g){
 if(variants.has(g))return variants.get(g)
 let p=g.parameters||{},alt=g
 if(g.type==='TorusGeometry')alt=new T.TorusGeometry(p.radius,p.tube,4,18,p.arc)
 if(g.type==='LatheGeometry')alt=new T.LatheGeometry(p.points,8)
 if(g.type==='TubeGeometry')alt=new T.TubeGeometry(p.path,13,p.radius,4,p.closed)
 if(g.type==='SphereGeometry'&&p.widthSegments>9&&!g.userData.flame)alt=new T.SphereGeometry(1,9,6)
 if(g.type==='CylinderGeometry'&&p.radialSegments>9)alt=new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,9)
 if(g.type==='BoxGeometry'&&p.heightSegments===4)alt=new T.BoxGeometry()
 if(g.userData.lite)alt=g.userData.lite
 variants.set(g,alt)
 return alt
}
export function geometryBudget(scene){
 const list=[]
 scene.traverse(o=>{
   if(!o.isMesh||o.full)return
   const g=o.geometry,lite=simpler(g)
   if(lite!==g)list.push({o,g,lite})
 })
 return q=>{
   for(const {o,g,lite} of list)o.geometry=q===0||q===1&&o.isInstancedMesh&&o.instanceMatrix.count>14?lite:g
 }
}
