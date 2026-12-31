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

// Both hands must keep the same plain steel and leather outfit in every
// animation. A spell originates on the separate node between them.
{
 const root=player(true),actor=root.actor
 const [left,right]=actor.limbs
 assert.notEqual(left.blade,right.blade)
 for(const arm of actor.limbs){
   assert.equal(arm.blade.parent,arm.hand)
   assert.equal(arm.blade.children.length,2)
   for(const part of arm.blade.children){
     assert(part.isMesh&&part.material.isMeshStandardMaterial)
     assert.equal(part.material.emissive.getHex(),0)
   }
 }
 assert.equal(actor.tip.parent,actor.chest)
 for(let j=0;j<2;j++){
   assert.equal(left.blade.children[j].geometry,right.blade.children[j].geometry)
   assert.equal(left.blade.children[j].material,right.blade.children[j].material)
 }
 const check=(state,casting)=>{
   actor.pose(state)
   root.updateMatrixWorld(true)
   const visible=[]
   root.traverseVisible(o=>{if(o.isSprite||o.isPoints||o.material?.isMeshBasicMaterial&&o.parent===actor.tip.children[1])visible.push(o)})
   assert.equal(visible.length>0,casting)
   for(const {blade} of actor.limbs){
     const point=blade.position.clone()
     for(const y of [.12,.2,.3,.4,.5,.6,.7,.8,.91]){
       point.set(0,y,0).applyMatrix4(blade.matrixWorld)
       actor.head.worldToLocal(point)
       assert(Math.hypot(point.x,point.y,point.z)>.30,'blade near the face')
     }
   }
 }
 check({t:.4,portrait:true},false)
 for(let j=0;j<=100;j++){
   let u=j/100
   check({t:4.35*u,scene:u},u>.42&&u<.76)
   check({t:u*6,run:u,phase:20*u,dodge:Math.sin(u*6)},false)
   check({t:u*2,hit:u,hp:1,win:u},false)
 }
 check({t:1,cast:.24},true)
 actor.dispose()
 console.log('Dual grips, head clearance and spell-only effects OK')
}
