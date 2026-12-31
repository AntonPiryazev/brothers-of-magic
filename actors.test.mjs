import assert from 'node:assert/strict'
import {player} from './players.js'

// Only the glow texture needs a canvas. Geometry and animation run on the CPU.
globalThis.document={createElement:()=>({getContext:()=>({
 createRadialGradient:()=>({addColorStop(){}}),fillRect(){}
})})}
for(const evil of [false,true]){
 const root=player(evil),actor=root.actor
 root.position.set(-11,13,7)
 root.rotation.y=1.5
 const start=root.position.clone()
 const triangles=[]
 for(const high of [false,true]){
   actor.detail(high)
   let count=0
   root.traverse(o=>{
     if(!o.full)return
     const g=o.geometry
     count+=g.index.count/3
     for(const i of g.index.array)assert(i<g.attributes.position.count)
     assert(g.attributes.normal.array.every(Number.isFinite))
   })
   triangles.push(count)
 }
 assert(triangles[0]<triangles[1]&&triangles[1]<30000)
 const tips=new Set()
 for(let j=0;j<125;j++){
   const t=j/25,u=t%1
   actor.pose({t,run:u,phase:t*12,air:j%3===0,vy:9-18*u,jump:u,land:u,hit:u,cast:u,style:Math.floor(t),
     scene:u,win:u,slip:u,speech:u,hp:j%6,dead:j>110?u:10,enter:t})
   root.updateMatrixWorld(true)
   assert(root.position.equals(start));assert.equal(root.rotation.y,1.5)
   root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
   for(const mesh of [actor.hat,actor.mouth,actor.cloth])assert(mesh.geometry.attributes.position.array.every(Number.isFinite))
   tips.add(actor.tip.matrixWorld.elements[13].toFixed(3))
 }
 assert(tips.size>50)
 actor.dispose()
 console.log(root.name,'125 poses OK, triangles',triangles)
}
