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
export function separate(a:THREE.Vector3,b:THREE.Vector3){
 if(Math.abs(a.y-b.y)>1.5)return;
 let dx=b.x-a.x,dz=b.z-a.z;const d=Math.hypot(dx,dz);
 if(d>=.9)return;
 if(d<.001){dx=0;dz=1;}else{dx/=d;dz/=d;}
 const push=(.9-d)/2;
 a.x-=dx*push;a.z-=dz*push;b.x+=dx*push;b.z+=dz*push;
 for(const p of [a,b]){p.x=THREE.MathUtils.clamp(p.x,-Movement.arenaLimit,Movement.arenaLimit);p.z=THREE.MathUtils.clamp(p.z,-Movement.arenaLimit,Movement.arenaLimit);}
}
