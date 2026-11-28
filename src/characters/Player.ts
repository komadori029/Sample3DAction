import * as THREE from 'three';
import {Movement as M} from '../config/GameConfig';
import {Pad,type InputFrame} from '../input/GamepadInput';
import {CharacterModel,type Pose} from './CharacterModel';
import {Attack,Attacks,type AttackData} from '../combat/AttackData';
import {MaxHP} from '../combat/CombatSystem';
export class Player {
  hp=MaxHP;
  private attack?:Attack;
  readonly model=new CharacterModel();
  readonly velocity=new THREE.Vector3();
  private direction=new THREE.Vector3();
  private dodgeDirection=new THREE.Vector3();
  private vertical=0;
  private dodgeTime=0;
  private cooldown=0;
  pose:Pose='idle';
  get position(){return this.model.root.position;}
  get grounded(){return this.position.y<=0;}
  get invulnerable(){return this.dodgeTime> M.dodgeDuration-M.invulnerableDuration;}
  update(dt:number,p:InputFrame,yaw:number){
    const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
    const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
    this.direction.copy(right).multiplyScalar(p.x).addScaledVector(forward,-p.z);
    this.cooldown=Math.max(0,this.cooldown-dt);
    if(!this.attack&&this.grounded&&this.dodgeTime<=0&&!p.pressed(Pad.circle)&&!p.pressed(Pad.cross)&&(p.pressed(Pad.square)||p.pressed(Pad.triangle))){
      this.attack=new Attack(p.pressed(Pad.triangle)?Attacks.strong:Attacks.weak);
      if(this.direction.lengthSq()>.001)this.model.root.rotation.y=Math.atan2(this.direction.x,this.direction.z);
      this.velocity.set(0,0,0);
    }
    if(this.attack){
      const a=this.attack;const hit:AttackData|undefined=a.advance(dt)?a.data:undefined;
      this.pose='attack';this.model.animateAttack(dt,a.elapsed,a.data.windup,a.data.duration,a.data===Attacks.strong);
      if(a.done)this.attack=undefined;
      return {jumped:false,dodged:false,hit};
    }
    let jumped=false,dodged=false;
    if(p.pressed(Pad.circle)&&this.grounded&&this.dodgeTime<=0&&this.cooldown<=0){
      this.dodgeDirection.copy(this.direction);
      if(this.dodgeDirection.lengthSq()<.001)this.dodgeDirection.set(Math.sin(this.model.root.rotation.y),0,Math.cos(this.model.root.rotation.y));
      this.dodgeDirection.normalize();this.dodgeTime=M.dodgeDuration;dodged=true;
    }
    if(p.pressed(Pad.cross)&&this.grounded&&this.dodgeTime<=0){this.vertical=M.jumpSpeed;jumped=true;}
    const dodging=this.dodgeTime>0;
    if(dodging){
      this.velocity.copy(this.dodgeDirection).multiplyScalar(M.dodgeSpeed);
      this.dodgeTime=Math.max(0,this.dodgeTime-dt);
      if(this.dodgeTime===0){this.cooldown=M.dodgeCooldown;this.velocity.set(0,0,0);}
    }else{
      const target=this.direction.clone().multiplyScalar(M.speed);
      const delta=target.sub(this.velocity);
      const limit=(this.direction.lengthSq()>.001?M.acceleration:M.deceleration)*dt;
      if(delta.length()>limit)delta.setLength(limit);
      this.velocity.add(delta);
    }
    this.position.addScaledVector(dodging?this.dodgeDirection:this.velocity,dodging?M.dodgeSpeed*dt:dt);
    this.position.x=THREE.MathUtils.clamp(this.position.x,-M.arenaLimit,M.arenaLimit);
    this.position.z=THREE.MathUtils.clamp(this.position.z,-M.arenaLimit,M.arenaLimit);
    this.vertical-=M.gravity*dt;this.position.y+=this.vertical*dt;
    if(this.position.y<=0){this.position.y=0;this.vertical=0;}
    const facing=dodging?this.dodgeDirection:this.direction;
    if(facing.lengthSq()>.001){
      const target=Math.atan2(facing.x,facing.z), current=this.model.root.rotation.y;
      const diff=Math.atan2(Math.sin(target-current),Math.cos(target-current));
      this.model.root.rotation.y=current+diff*(1-Math.exp(-M.turnSpeed*dt));
    }
    this.pose=dodging?'dodge':!this.grounded?'jump':this.velocity.length()>.15?'run':'idle';
    this.model.animate(dt,this.pose,this.velocity.length());
    return {jumped,dodged,hit:undefined as AttackData|undefined};
  }
}
