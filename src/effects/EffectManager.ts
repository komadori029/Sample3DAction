import * as THREE from 'three';
import type {AttackData} from '../combat/AttackData';
type Effect={object:THREE.Object3D;life:number;duration:number;materials:THREE.MeshBasicMaterial[];velocity?:THREE.Vector3;expand?:number;gravity?:number};
export class EffectManager {
 private effects:Effect[]=[];
 private warning?:THREE.Group;
 constructor(private scene:THREE.Scene){}
 private material(color:number,opacity=.9){return new THREE.MeshBasicMaterial({color:new THREE.Color(color).multiplyScalar(1.8),transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});}
 private add(geometry:THREE.BufferGeometry,color:number,duration:number,position:THREE.Vector3,velocity?:THREE.Vector3,expand?:number,gravity?:number){
  const material=this.material(color);const mesh=new THREE.Mesh(geometry,material);
  mesh.position.copy(position);this.scene.add(mesh);this.effects.push({object:mesh,life:duration,duration,materials:[material],velocity,expand,gravity});return mesh;
 }
 // Ring/Circle geometry faces +Y in its XY plane; rotate +90° around X to map +Y to local forward +Z.
 slash(root:THREE.Object3D,data:AttackData){
  const heavy=data.damage>10;
  for(let i=0;i<(heavy?3:2);i++){
   const mesh=this.add(new THREE.RingGeometry(data.range*(.72+i*.075),data.range*(.81+i*.08),48,1,Math.PI/2-data.angle,data.angle*2),i===0?data.color:0xdafaff,heavy?.32:.22,root.position.clone().add(new THREE.Vector3(0,1+i*.045,0)),undefined,.5);
   mesh.rotation.order='YXZ';mesh.rotation.x=Math.PI/2;mesh.rotation.y=root.rotation.y; 
  }
 }
 hit(position:THREE.Vector3,heavy=false){
  const center=position.clone().add(new THREE.Vector3(0,1,0));
  const flash=this.add(new THREE.IcosahedronGeometry(heavy?.32:.19,0),0xffffff,.12,center,undefined,2);
  flash.scale.setScalar(1);
  for(let i=0;i<(heavy?26:13);i++){
   const v=new THREE.Vector3(Math.random()-.5,Math.random()*.8+.1,Math.random()-.5).multiplyScalar(heavy?9:6);
   const spark=this.add(new THREE.BoxGeometry(.045,.22,.045),i%3?0xffb64b:0xffffff,heavy?.45:.28,center,v,undefined,9);
   spark.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
  }
  if(heavy){const ring=this.add(new THREE.RingGeometry(.3,.38,36),0x9ceeff,.32,position.clone().add(new THREE.Vector3(0,.06,0)),undefined,8);ring.rotation.x=-Math.PI/2;}
 }
 dodge(root:THREE.Object3D){
  const ghost=new THREE.Group(),mat=this.material(0x45eaff,.32);
  ghost.position.copy(root.position);ghost.quaternion.copy(root.quaternion);
  root.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert();
  root.traverse(o=>{if(o instanceof THREE.Mesh){const mesh=new THREE.Mesh(o.geometry.clone(),mat);mesh.matrixAutoUpdate=false;mesh.matrix.multiplyMatrices(inverse,o.matrixWorld);ghost.add(mesh);}});
  this.scene.add(ghost);this.effects.push({object:ghost,life:.19,duration:.19,materials:[mat]});
 }
 telegraph(root:THREE.Object3D,data:AttackData,progress:number){
  if(!this.warning){
   const g=new THREE.Group();
   const fill=new THREE.Mesh(new THREE.CircleGeometry(data.range,48,Math.PI/2-data.angle,data.angle*2),this.material(0xff164d,.18));
   const edge=new THREE.Mesh(new THREE.RingGeometry(data.range-.07,data.range,48,1,Math.PI/2-data.angle,data.angle*2),this.material(0xff4466,.8));
   g.add(fill,edge);g.rotation.order='YXZ';g.rotation.x=Math.PI/2;this.scene.add(g);this.warning=g;
  }
  this.warning.position.copy(root.position);this.warning.position.y=.055;this.warning.rotation.y=root.rotation.y;
  const fill=this.warning.children[0] as THREE.Mesh<THREE.BufferGeometry,THREE.MeshBasicMaterial>;fill.material.opacity=.10+.33*progress;
 }
 clearTelegraph(){if(this.warning){this.destroy(this.warning);this.warning=undefined;}}
 update(dt:number){
  for(let i=this.effects.length-1;i>=0;i--){const e=this.effects[i];e.life-=dt;if(e.life<=0){this.destroy(e.object);this.effects.splice(i,1);continue;}
   for(const m of e.materials)m.opacity=(e.object instanceof THREE.Group?.32:.9)*e.life/e.duration;
   if(e.velocity){e.object.position.addScaledVector(e.velocity,dt);e.velocity.y-=(e.gravity??0)*dt;}
   if(e.expand)e.object.scale.addScalar(e.expand*dt);
  }
 }
 private destroy(o:THREE.Object3D){this.scene.remove(o);const mats=new Set<THREE.Material>();o.traverse(n=>{if(n instanceof THREE.Mesh){n.geometry.dispose();for(const m of Array.isArray(n.material)?n.material:[n.material])mats.add(m);}});mats.forEach(m=>m.dispose());}
 dispose(){this.clearTelegraph();for(const e of this.effects)this.destroy(e.object);this.effects=[];}
}
