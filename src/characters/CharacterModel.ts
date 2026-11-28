import * as THREE from 'three';
export type Pose = 'idle'|'run'|'jump'|'dodge'|'attack';
export class CharacterModel {
  readonly root=new THREE.Group();
  private body=new THREE.Group();
  private arms:THREE.Group[]=[];
  private legs:THREE.Group[]=[];
  private knees:THREE.Group[]=[];
  private elbows:THREE.Group[]=[];
  private phase=0;
  constructor(enemy=false){
    const armor=new THREE.MeshStandardMaterial({color:enemy?0x171a22:0xc1d2df,metalness:.55,roughness:.42});
    const joint=new THREE.MeshStandardMaterial({color:0x343e50,metalness:.3,roughness:.65});
    const glow=new THREE.MeshStandardMaterial({color:enemy?0xff315f:0x45eaff,emissive:enemy?0xff1744:0x09dfff,emissiveIntensity:1.5});
    const blade=new THREE.MeshStandardMaterial({color:0xc6e3ef,metalness:.8,roughness:.25});
    const box=(parent:THREE.Group,w:number,h:number,d:number,x:number,y:number,z:number,mat:THREE.Material)=>{
      const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);parent.add(m);return m;
    };
    this.root.add(this.body);
    box(this.body,.48,.23,.32,0,.97,0,joint);
    box(this.body,.65,.55,.34,0,1.35,0,armor);
    box(this.body,.42,.045,.025,0,1.43,.185,glow);
    box(this.body,.18,.12,.18,0,1.67,0,joint);
    box(this.body,.36,.36,.34,0,1.88,0,armor);
    box(this.body,.32,.075,.025,0,1.91,.18,glow);
    // Local +Z is forward, so anatomical right is -X. Keep the sword arm at index 0.
    for(const side of [-1,1]){
      const shoulder=new THREE.Group();shoulder.position.set(side*.4,1.56,0);this.body.add(shoulder);this.arms.push(shoulder);
      box(shoulder,.23,.23,.28,0,0,0,armor);
      box(shoulder,.17,.32,.19,0,-.19,0,armor);
      const elbow=new THREE.Group();elbow.position.y=-.38;shoulder.add(elbow);this.elbows.push(elbow);
      box(elbow,.17,.29,.18,0,-.14,0,armor);
      box(elbow,.15,.14,.16,0,-.33,0,joint);
      if(side===-1){
        const sword=new THREE.Group();sword.position.set(0,-.34,.08);sword.rotation.x=Math.PI/2;elbow.add(sword);
        box(sword,.08,.24,.08,0,0,0,joint);
        box(sword,.28,.065,.12,0,.15,0,armor);
        box(sword,.13,.85,.055,0,.61,0,blade);
        box(sword,.045,.82,.066,0,.61,0,glow);
        const tip=new THREE.Mesh(new THREE.ConeGeometry(.075,.19,4),blade);tip.position.y=1.13;sword.add(tip);
      }
      const hip=new THREE.Group();hip.position.set(side*.17,.94,0);this.body.add(hip);this.legs.push(hip);
      box(hip,.23,.41,.26,0,-.205,0,armor);
      const knee=new THREE.Group();knee.position.y=-.43;hip.add(knee);this.knees.push(knee);
      box(knee,.20,.37,.23,0,-.19,0,armor);
      box(knee,.23,.14,.36,0,-.44,.065,joint);
      box(knee,.19,.045,.025,0,-.27,.13,glow);
    }
  }
  animateAttack(dt:number,time:number,windup:number,duration:number,heavy:boolean){
    const pre=Math.min(1,time/windup), post=Math.min(1,Math.max(0,(time-windup)/Math.max(.01,duration-windup)));
    const swing=Math.min(1,post*4);
    const recover=Math.max(0,(post-.45)/.55);
    const a=1-Math.exp(-dt*28);
    const raised=heavy?-2.6:-1.4;
    const arm=time<windup?THREE.MathUtils.lerp(-.24,raised,pre):THREE.MathUtils.lerp(THREE.MathUtils.lerp(raised,.9,swing),-.24,recover);
    this.body.rotation.x=THREE.MathUtils.lerp(this.body.rotation.x,time<windup?-.12*pre:.25*(1-recover),a);
    this.body.rotation.y=THREE.MathUtils.lerp(this.body.rotation.y,time<windup?.55*pre:-.65*(1-recover),a);
    this.body.position.y=THREE.MathUtils.lerp(this.body.position.y,0,a);
    this.arms[0].rotation.x=THREE.MathUtils.lerp(this.arms[0].rotation.x,arm,a);
    this.arms[0].rotation.z=THREE.MathUtils.lerp(this.arms[0].rotation.z,time<windup?-.65:-.12,a);
    this.elbows[0].rotation.x=THREE.MathUtils.lerp(this.elbows[0].rotation.x,-.35,a);
    this.arms[1].rotation.x=THREE.MathUtils.lerp(this.arms[1].rotation.x,-.35,a);
    for(let i=0;i<2;i++){this.legs[i].rotation.x=THREE.MathUtils.lerp(this.legs[i].rotation.x,i===0?-.18:.18,a);this.knees[i].rotation.x=THREE.MathUtils.lerp(this.knees[i].rotation.x,.15,a);}
  }
  animate(dt:number,pose:Pose,speed=0){
    this.phase+=dt*(pose==='run'?7+speed:3);
    const wave=Math.sin(this.phase);
    let lean=0,bob=0;
    const arm=[-.24,.12],leg=[0,0],knee=[0,0],elbow=[-.65,-.15];
    if(pose==='run'){
      const stride=wave*.78*Math.min(1,speed/3);
      leg[0]=stride;leg[1]=-stride;
      knee[0]=Math.max(0,-stride)*.85;knee[1]=Math.max(0,stride)*.85;
      arm[0]=-.4-stride*.25;arm[1]=stride*.7;lean=.14;bob=Math.abs(wave)*.055;
    }else if(pose==='jump'){
      leg[0]=-.5;leg[1]=.28;knee[0]=.9;knee[1]=.55;arm[0]=-.65;arm[1]=-.45;lean=.08;
    }else if(pose==='dodge'){
      lean=.55;bob=-.20;leg[0]=-.75;leg[1]=.35;knee[0]=1.15;knee[1]=.65;arm[0]=.3;arm[1]=-.8;
    }else{bob=Math.sin(this.phase)*.018;}
    const a=1-Math.exp(-dt*18);
    this.body.rotation.y=THREE.MathUtils.lerp(this.body.rotation.y,0,a);
    this.body.rotation.x=THREE.MathUtils.lerp(this.body.rotation.x,lean,a);
    this.body.position.y=THREE.MathUtils.lerp(this.body.position.y,bob,a);
    for(let i=0;i<2;i++){
      this.arms[i].rotation.x=THREE.MathUtils.lerp(this.arms[i].rotation.x,arm[i],a);
      this.arms[i].rotation.z=i===0?-.12:.12;
      this.elbows[i].rotation.x=THREE.MathUtils.lerp(this.elbows[i].rotation.x,elbow[i],a);
      this.legs[i].rotation.x=THREE.MathUtils.lerp(this.legs[i].rotation.x,leg[i],a);
      this.knees[i].rotation.x=THREE.MathUtils.lerp(this.knees[i].rotation.x,knee[i],a);
    }
  }
}
