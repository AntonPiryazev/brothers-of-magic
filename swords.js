import * as T from './three.js'
import {Cut,joint} from './atelier.js?v=12'
import {finishSurface} from './surfaces.js'

// One shared, unadorned short sword. Separate faces give the two edges a
// narrow bevel and the middle ridge its own changing specular reflection.
let steel,metal,grip,leather
function smith(){
 const pos=[],rgb=[],uv=[]
 function panel(a,b,c,d,shade){
   const col=new T.Color(shade)
   for(let p of [a,b,c,a,c,d]){pos.push(...p);uv.push(.5+p[1]*2.1,.5+p[0]*2.2+p[2]);rgb.push(col.r,col.g,col.b)}
 }
 const stations=[[.116,.061,.018],[.178,.061,.018],[.432,.055,.015],[.676,.048,.013],[.683,.047,.013],[.692,.048,.013],[.764,.037,.011],[.913,.0001,.0001]]
 for(let side of [-1,1])for(let i=1;i<stations.length;i++){
   const band=([y,w,t])=>[[-w,y,0],[-w*.78,y,t*.58*side],[0,y,t*side],[w*.78,y,t*.58*side],[w,y,0]]
   let a=band(stations[i-1]),b=band(stations[i])
   for(let k=0;k<4;k++){
     let c=[0xffffff,0x98aaba,0xedf2f7,0xf6faff][k]
     if(side===1)panel(a[k],a[k+1],b[k+1],b[k],c)
     else panel(a[k+1],a[k],b[k],b[k+1],c)
   }
 }
 // Straight forged crossguard and a plain flattened wheel pommel.
 function extrude(profile,depth,shade){
   let last
   for(let [x,y,h,d] of profile){
     let next=[[-.82,-1],[.82,-1],[1,-.68],[1,.68],[.82,1],[-.82,1],[-1,.68],[-1,-.68]].map(([u,v])=>[x,y+u*h,depth+v*d])
     if(last)for(let k=0;k<8;k++){
       let j=(k+1)%8
       panel(last[k],last[j],next[j],next[k],shade)
     }
     last=next
   }
 }
 extrude([[-.177,.1,0,0],[-.177,.1,.015,.022],[-.166,.1,.02,.027],[0,.1,.025,.037],[.166,.1,.02,.027],[.177,.1,.015,.022],[.177,.1,0,0]],0,0xc0c8ce)
 const rim=Array.from({length:15},(_,j)=>{
   let a=j*Math.PI/14
   return [-.042*Math.cos(a),-.13,.041*Math.sin(a),.024*Math.sin(a)**.18]
 })
 extrude(rim,0,0xaab4c0)
 metal=new T.BufferGeometry()
 metal.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 metal.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 metal.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 metal.computeVertexNormals()
 steel=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.27,side:T.DoubleSide})
 finishSurface(steel,'forge')
 const wrap=new Cut(new T.Group(),2)
 wrap.form(0x39251f,[[-.111,.028,.027],[-.04,.031,.029],[.082,.027,.027]],10,4)
 let winding=[]
 for(let i=0;i<=80;i++){
   let a=i*Math.PI/5
   winding.push([.028*Math.cos(a),-.102+.00225*i+.004*Math.sin(a),.028*Math.sin(a),.003])
 }
 wrap.strand(0x57382a,winding,4,80)
 const mesh=wrap.finish()
 grip=mesh.geometry;mesh.low.dispose()
 leather=mesh.material
}
export function shortSword(parent){
 if(!metal)smith()
 const sword=joint(parent,0,-.055,-.052)
 sword.name='Короткий меч'
 for(let [geo,mat] of [[metal,steel],[grip,leather]]){
   const mesh=new T.Mesh(geo,mat)
   mesh.castShadow=true
   sword.add(mesh)
 }
 return sword
}
