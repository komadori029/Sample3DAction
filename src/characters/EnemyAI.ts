import * as THREE from 'three';
import {CharacterModel} from './CharacterModel';
import {Attack,Attacks} from '../combat/AttackData';
import {face,MaxHP} from '../combat/CombatSystem';
import {Movement} from '../config/GameConfig';
export class EnemyAI {
 readonly model=new CharacterModel(true);
 hp=MaxHP;
 attack?:Attack;
 state='APPROACH';
 private wait=.5;
 get position(){return this.model.root.position;}
 update(dt:number,target:THREE.Vector3){
  if(this.hp<=0)return undefined;
  if(this.attack){
   const a=this.attack;const hit=a.advance(dt);
   this.state=a.elapsed<a.data.windup?'WINDUP':'RECOVERY';
   this.model.animateAttack(dt,a.elapsed,a.data.windup,a.data.duration,true);
   if(a.done){this.attack=undefined;this.wait=.25;}
   return hit?a.data:undefined;
  }
  face(this.model.root,target);
  const delta=new THREE.Vector3(target.x-this.position.x,0,target.z-this.position.z);
  const distance=delta.length();
  this.wait=Math.max(0,this.wait-dt);
  if(distance>1.85){
   this.state='APPROACH';this.position.addScaledVector(delta.normalize(),Math.min(2.7*dt,distance-1.85));this.model.animate(dt,'run',2.7);
  }else if(this.wait===0){
   this.attack=new Attack(Attacks.enemy);this.state='WINDUP';this.model.animateAttack(dt,0,.8,2,true);
  }else{this.state='WAIT';this.model.animate(dt,'idle');}
  this.position.x=THREE.MathUtils.clamp(this.position.x,-Movement.arenaLimit,Movement.arenaLimit);
  this.position.z=THREE.MathUtils.clamp(this.position.z,-Movement.arenaLimit,Movement.arenaLimit);
  return undefined;
 }
}
