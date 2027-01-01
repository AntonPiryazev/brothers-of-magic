// Floor-local coordinates for camera, actor, spell and the object it strikes.
export function stage(map){
 const H=map.y
 switch(map.n){
 case 1:return {actor:[-7.5,H-4.25,5.6],aim:[-12.8,H-1.6,12],eye:[-3.2,H-2.25,4.8],wide:[-3,H-2.6,3]}
 case 2:return {actor:[2.68,.17,-2.36],aim:[0,1.81,-1.7],eye:[2,2.1,2.5],wide:[.1,3.6,4.4]}
 case 3:return {actor:[8.7,12.6,1.6],aim:[6,14,-1.4],eye:[7.4,14.8,6.8],wide:[.4,17.1,8.3]}
 case 4:return {actor:[-9.4,H-4.45,8.75],aim:[-6.5,H-1,12],eye:[-6,H-2.6,6.2],wide:[-4.5,H-3,4.6]}
 }
}
export const duration=n=>n===0?4.35:5.7
