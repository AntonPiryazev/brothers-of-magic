import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PerspectiveCamera} from './three.js'
import {modes} from './difficulty.js'
import {room,spawn} from './climb.js'
import {prepare,beginEvent} from './quest.js'
import {stage} from './staging.js'

// Exercise scene construction, geometry and culling without a WebGL context.
// This test makes no claims about pixel output or GPU performance.
const ctx=new Proxy({}, {get:(target,key)=>target[key]??(()=>({addColorStop(){}}))})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
globalThis.Image=class {set src(url){
 const data=readFileSync(new URL(url))
 assert.equal(data.toString('ascii',8,12),'WEBP')
}}
const {buildManor}=await import('./manor.js')
const {player}=await import('./players.js')
const cam=new PerspectiveCamera(65,1.56,.05,110)
const seen=new Set()
function check(mesh){
 assert(mesh.matrixWorld.elements.every(Number.isFinite))
 const g=mesh.geometry
 if(g&&!seen.has(g)){
   seen.add(g)
   for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),g.type)
   if(g.index)assert(g.index.array.every(i=>i<g.attributes.position.count))
 }
 if(mesh.isInstancedMesh){
   assert(mesh.count<=mesh.instanceMatrix.count)
   assert(mesh.instanceMatrix.array.subarray(0,mesh.count*16).every(Number.isFinite))
 }
}
for(const mode of modes){
 for(let floor=0;floor<=5;floor++){
   const map=prepare(room(floor,mode)),h=spawn(map)
   map.finale=0;map.stage=stage(map)
   if(map.quest)beginEvent(map,h)
   const original=JSON.stringify(map)
   const view=buildManor(map)
   const john=player()
   view.live.add(john)
   for(const q of [0,2,1,2,0]){
     view.quality(q);john.actor.detail(q===2)
     const mat=john.actor.cloth.material
     assert.equal(!!mat.normalMap,q!==0)
     assert.equal(!!mat.aoMap,q===2)
     assert.equal(mat.map.userData.pbr,'tailor')
     for(const side of [-1,1]){
       cam.position.set(side*9,4+q,8)
       cam.lookAt(-side*9,4,0)
       view.render(h.time,h,cam)
       view.scene.updateMatrixWorld(true)
       view.scene.traverseVisible(check)
     }
     assert.equal(JSON.stringify(map),original,'a display operation modified gameplay')
   }
   view.dispose();john.actor.dispose()
 }
 console.log(mode.name,'5 floors + arena, LOD switches, instance buffers, simulation isolation OK')
}
