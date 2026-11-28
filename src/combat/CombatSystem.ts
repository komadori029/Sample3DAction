import * as THREE from 'three';
import type {AttackData} from './AttackData';
import {Movement} from '../config/GameConfig';
export const MaxHP=100;
export function inRange(attacker:THREE.Object3D,target:THREE.Object3D,data:AttackData){
 const dx=target.position.x-attacker.position.x,dz=target.position.z-attacker.position.z;
 const distance=Math.hypot(dx,dz);
 if(distance>data.range||Math.abs(target.position.y-attacker.position.y)>1.1)return false;
 return distance<.001||(dx*Math.sin(attacker.rotation.y)+dz*Math.cos(attacker.rotation.y))/distance>=Math.cos(data.angle);
}
export function face(root:THREE.Object3D,target:THREE.Vector3){
 const dx=target.x-root.position.x,dz=target.z-root.position.z;
 if(Math.hypot(dx,dz)>.001)root.rotation.y=Math.atan2(dx,dz);
}
export function damageHP(hp:number,damage:number){return Math.max(0,Math.min(MaxHP,hp-Math.max(0,damage)));}
export function resolveWinner(player:number,enemy:number):boolean|undefined {
 if(player<=0)return false;
 if(enemy<=0)return true;
 return undefined;
}
export function separate(a:THREE.Vector3,b:THREE.Vector3){
 if(Math.abs(a.y-b.y)>1.5)return;
 const limit=Movement.arenaLimit;
 const clamp=(p:THREE.Vector3)=>{p.x=THREE.MathUtils.clamp(p.x,-limit,limit);p.z=THREE.MathUtils.clamp(p.z,-limit,limit);};
 for(let i=0;i<4;i++){
  let dx=b.x-a.x,dz=b.z-a.z;const d=Math.hypot(dx,dz);
  if(d>=.9-1e-8)return;
  if(d<1e-8){dx=0;dz=1;}else{dx/=d;dz/=d;}
  const room=(p:THREE.Vector3,x:number,z:number)=>Math.max(0,Math.min(x>0?(limit-p.x)/x:x<0?(-limit-p.x)/x:Infinity,z>0?(limit-p.z)/z:z<0?(-limit-p.z)/z:Infinity));
  const need=.9-d,ra=room(a,-dx,-dz),rb=room(b,dx,dz);
  const pa=Math.min(ra,need/2+Math.max(0,need/2-rb));
  const pb=Math.min(rb,need-pa);
  a.x-=dx*pa;a.z-=dz*pa;b.x+=dx*pb;b.z+=dz*pb;clamp(a);clamp(b);
  if(pa+pb<need-1e-8){
   // At opposite blocked axes, choose an inward displacement rather than overlap.
   const dir=b.x>=0?-1:1;
   b.x=THREE.MathUtils.clamp(a.x+dir*.9,-limit,limit);clamp(b);
  }
 }
}
