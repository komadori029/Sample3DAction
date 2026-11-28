import * as THREE from 'three';
import {CameraConfig as C} from '../config/GameConfig';
import type {InputFrame} from '../input/GamepadInput';
export class ThirdPersonCamera {
  readonly camera=new THREE.PerspectiveCamera(55,1,.1,100);
  yaw=0;
  private pitch=.43;
  private target=new THREE.Vector3();
  private desired=new THREE.Vector3();
  reset(position:THREE.Vector3){this.target.copy(position).add(new THREE.Vector3(0,1.1,0));this.place();}
  input(dt:number,p:InputFrame){
    this.yaw=THREE.MathUtils.euclideanModulo(this.yaw-p.cameraX*C.yawSpeed*dt+Math.PI,2*Math.PI)-Math.PI;
    this.pitch=THREE.MathUtils.clamp(this.pitch+p.cameraY*C.pitchSpeed*dt,C.minPitch,C.maxPitch);
  }
  follow(dt:number,position:THREE.Vector3){
    const target=this.desired.set(position.x,1.1+position.y*.6,position.z);
    this.target.lerp(target,1-Math.exp(-C.followSpeed*dt));this.place();
  }
  private place(){
    const h=C.distance*Math.cos(this.pitch);
    this.camera.position.set(this.target.x+Math.sin(this.yaw)*h,this.target.y+C.distance*Math.sin(this.pitch),this.target.z+Math.cos(this.yaw)*h);
    this.camera.lookAt(this.target);
  }
  resize(w:number,h:number){this.camera.aspect=w/Math.max(1,h);this.camera.updateProjectionMatrix();}
}
