// Original seamless material sets. ORM = cavity, roughness, metallic.
// Retain one GPU copy per channel, and load relief only when requested.
import * as T from './three.js'
const tiles=new Map()
let quality=1
function upload(entry){
 const {texture,source}=entry
 if(!source?.naturalWidth)return
 const size=Math.min(source.naturalWidth,[192,384,1024][quality])
 if(texture.image.width===size)return
 let img=source
 if(size<source.naturalWidth){
   img=document.createElement('canvas');img.width=img.height=size
   const c=img.getContext('2d')
   c.imageSmoothingQuality='high';c.drawImage(source,0,0,size,size)
 }
 // Changing the size of a live texture requires new storage.
 texture.dispose();texture.image=img;texture.anisotropy=quality+1;texture.needsUpdate=true
}
export function tile(name,channel='base'){
 const id=name+'-'+channel
 if(tiles.has(id))return tiles.get(id).texture
 if(typeof Image==='undefined')return null
 const bg=document.createElement('canvas');bg.width=bg.height=1
 const ctx=bg.getContext('2d')
 ctx.fillStyle=channel==='n'?'#8080ff':channel==='orm'?'#ffbf05':'#ffffff'
 ctx.fillRect(0,0,1,1)
 const texture=new T.Texture(bg)
 texture.userData.pbr=name
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 if(channel==='base')texture.colorSpace=T.SRGBColorSpace
 texture.needsUpdate=true
 const source=new Image(),entry={texture,source}
 tiles.set(id,entry)
 source.decoding='async';source.onload=()=>upload(entry)
 source.src=new URL('./'+id+'.webp',import.meta.url)
 return texture
}
// Project board-space UVs before lighting. Repetition and grain follow beam
// lengths even when a unit box is drawn hundreds of times in a single batch.
function boards(shader){
 shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 mat4 frame=modelMatrix;
 #ifdef USE_INSTANCING
   frame=frame*instanceMatrix;
 #endif
 vec3 span=vec3(length(frame[0].xyz),length(frame[1].xyz),length(frame[2].xyz));
 vec2 face=abs(normal.x)>.7?span.zy:abs(normal.y)>.7?span.xz:span.xy;
 vec2 panel=uv*face;
 #ifdef TIMBER
   if(face.x<face.y)panel=vec2(panel.y,-panel.x);
   panel=panel/vec2(4.3,1.9);
 #else
   panel=panel/vec2(5.4,4.6);
 #endif
 #ifdef USE_INSTANCING
   panel+=fract(instanceMatrix[3].xz*.721+instanceMatrix[3].y*.548);
 #endif
 vMapUv=panel;
 #ifdef USE_NORMALMAP
   vNormalMapUv=panel;
 #endif
 #ifdef USE_ROUGHNESSMAP
   vRoughnessMapUv=panel;
 #endif
 #ifdef USE_AOMAP
   vAoMapUv=panel;
 #endif`)
}
export function finishSurface(m,kind=m.map?.userData.pbr){
 if(!kind||!m.isMeshStandardMaterial||m.userData.rank===quality&&(!['oak','masonry'].includes(kind)||m.onBeforeCompile===boards))return m
 const orm=quality?tile(kind,'orm'):null
 m.userData.rank=quality
 m.map=tile(kind)
 m.normalMap=quality?tile(kind,'n'):null
 m.normalScale.setScalar(kind==='masonry'?1.18:kind==='tailor'?.49:.78)
 m.roughnessMap=orm;m.roughness=orm?1:kind==='forge'?.39:.79
 m.aoMap=quality===2?orm:null;m.aoMapIntensity=.86
 m.metalnessMap=kind==='forge'||kind==='tailor'?orm:null
 m.metalness=m.metalnessMap?(quality===1&&kind==='tailor'?.56:1):kind==='forge'?.64:0
 m.envMapIntensity=kind==='forge'?1.15:kind==='tailor'?.58:.25
 if(kind==='oak'||kind==='masonry'){
   if(kind==='oak')m.defines.TIMBER=1
   m.onBeforeCompile=boards
 }
 m.needsUpdate=true
 return m
}
export function materials(scene,q,probe=null){
 if(quality!==q){
   quality=q
   for(const e of tiles.values())upload(e)
 }
 const seen=new Set()
 scene.traverse(o=>{
   const m=o.material
   if(!m?.map?.userData.pbr||!m.isMeshStandardMaterial||seen.has(m))return
   seen.add(m)
   if(['forge','tailor'].includes(m.map.userData.pbr)){
     const env=quality===2||quality===1&&m.map.userData.pbr==='forge'?probe:null
     if(m.envMap!==env){m.envMap=env;m.needsUpdate=true}
   }
   finishSurface(m)
 })
}
// Diffuse-only substitutes eliminate normal, environment and ORM samples on
// entry-level devices. Keep the same UV projection and all gameplay colours.
const cheap=new WeakMap()
export function variants(scene){
 const pairs=[]
 scene.traverse(o=>{
   const m=o.material,kind=m?.map?.userData.pbr
   if(!kind||!m.isMeshStandardMaterial||kind==='tailor')return
   if(!cheap.has(m)){
     const mat=new T.MeshLambertMaterial({color:m.color,map:m.map,vertexColors:m.vertexColors,side:m.side})
     if(kind==='oak'||kind==='masonry'){
       mat.defines=kind==='oak'?{TIMBER:1}:{}
       mat.onBeforeCompile=boards
     }
     cheap.set(m,mat)
   }
   pairs.push([o,m,cheap.get(m),kind==='oak'||kind==='damask'||kind==='masonry'||kind==='shale'])
 })
 return q=>{
   for(const [o,m,lite,diffuse] of pairs)o.material=q===0||q===1&&diffuse?lite:m
 }
}
