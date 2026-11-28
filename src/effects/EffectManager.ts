import * as THREE from 'three';
import type {AttackData} from '../combat/AttackData';
type Effect={mesh:THREE.Mesh<THREE.BufferGeometry,THREE.MeshBasicMaterial>;life:number;duration:number;velocity?:THREE.Vector3};
export class EffectManager {
 private effects:Effect[]=[];
 constructor(private scene:THREE.Scene){}
 private add(geometry:THREE.BufferGeometry,color:number,duration:number,position:THREE.Vector3,velocity?:THREE.Vector3){
  const mesh=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
  mesh.position.copy(position);this.scene.add(mesh);this.effects.push({mesh,life:duration,duration,velocity});return mesh;
 }
 slash(root:THREE.Object3D,data:AttackData){
  const mesh=this.add(new THREE.RingGeometry(data.range*.73,data.range,32,1,Math.PI/2-data.angle,data.angle*2),data.color,.22,root.position.clone().add(new THREE.Vector3(0,1,0)));
  mesh.rotation.order='YXZ';mesh.rotation.x=Math.PI/2;mesh.rotation.y=root.rotation.y;
 }
 hit(position:THREE.Vector3){
  for(let i=0;i<12;i++){const v=new THREE.Vector3(Math.random()-.5,Math.random()*.8+.1,Math.random()-.5).multiplyScalar(5);this.add(new THREE.BoxGeometry(.09,.09,.09),i%2?0xffdf7a:0xffffff,.32,position.clone().add(new THREE.Vector3(0,1,0)),v);}
 }
 update(dt:number){
  for(let i=this.effects.length-1;i>=0;i--){const e=this.effects[i];e.life-=dt;if(e.life<=0){this.remove(e);this.effects.splice(i,1);continue;}e.mesh.material.opacity=.9*e.life/e.duration;if(e.velocity)e.mesh.position.addScaledVector(e.velocity,dt);}
 }
 private remove(e:Effect){this.scene.remove(e.mesh);e.mesh.geometry.dispose();e.mesh.material.dispose();}
 dispose(){for(const e of this.effects)this.remove(e);this.effects=[];}
}
