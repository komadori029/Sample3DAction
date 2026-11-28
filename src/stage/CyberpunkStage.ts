import * as THREE from 'three';
export function createCyberpunkStage(scene:THREE.Scene){
 scene.background=new THREE.Color(0x08091c);scene.fog=new THREE.FogExp2(0x10112a,.023);
 const stage=new THREE.Group();scene.add(stage);
 const metal=new THREE.MeshStandardMaterial({color:0x222b3d,metalness:.65,roughness:.48});
 const dark=new THREE.MeshStandardMaterial({color:0x101525,metalness:.3,roughness:.75});
 const cyan=new THREE.MeshBasicMaterial({color:new THREE.Color(0x28dfff).multiplyScalar(2)});
 const pink=new THREE.MeshBasicMaterial({color:new THREE.Color(0xff39b6).multiplyScalar(2)});
 const box=(w:number,h:number,d:number,x:number,y:number,z:number,m:THREE.Material)=>{
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);stage.add(mesh);return mesh;
 };
 box(30,.6,30,0,-.31,0,metal);
 const grid=new THREE.GridHelper(30,30,0x3693ab,0x253c55);grid.position.y=.006;stage.add(grid);
 for(const sign of [-1,1]){
  box(30,.035,.12,0,.025,sign*14.7,cyan);
  box(.12,.035,30,sign*14.7,.025,0,pink);
  for(let i=-12;i<=12;i+=4){box(.8,.04,.25,i,.03,sign*13.8,pink);box(.25,.04,.8,sign*13.8,.03,i,cyan);}
 }
 let seed=513;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const windows: {x:number;y:number;z:number;axis:boolean;pink:boolean}[]=[];
 for(let ring=0;ring<2;ring++)for(let i=0;i<32;i++){
  const theta=i*Math.PI/16+ring*.08;const radius=23+ring*13+rand()*3;
  const x=Math.cos(theta)*radius,z=Math.sin(theta)*radius;
  const w=3+rand()*3,d=3+rand()*3,h=10+rand()*25;
  const top=h*.55-7;box(w,h,d,x,top-h/2,z,dark);
  const axis=Math.abs(x)>Math.abs(z);const sign=axis?Math.sign(x):Math.sign(z);
  for(let y=-5;y<top-1;y+=1.5)for(let col=-1;col<=1;col++)if(rand()>.3){
   windows.push({x:axis?x-sign*(w/2+.02):x+col*w*.25,y,z:axis?z+col*d*.25:z-sign*(d/2+.02),axis,pink:rand()>.7});
  }
  box(w*.65,.12,d*.65,x,top+.08,z,i%3?cyan:pink);
  if(i%4===0){const panel=box(axis?.08:w*.7,1.1,axis?d*.7:.08,axis?x-sign*(w/2+.06):x,top-2,axis?z:z-sign*(d/2+.06),i%2?cyan:pink);panel.scale.y=.65;}
 }
 const dummy=new THREE.Object3D();
 for(const isPink of [false,true]){
  const items=windows.filter(w=>w.pink===isPink);
  const mat=new THREE.MeshBasicMaterial({color:isPink?0xce357c:0x2089b0});
  const mesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(.48,.65),mat,items.length);mat.side=THREE.DoubleSide;
  items.forEach((w,i)=>{dummy.position.set(w.x,w.y,w.z);dummy.rotation.y=w.axis?Math.PI/2:0;dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});stage.add(mesh);
 }
 scene.add(new THREE.HemisphereLight(0xc4deff,0x493350,1.65));
 const key=new THREE.DirectionalLight(0xd5e9ff,2.3);key.position.set(4,8,5);scene.add(key);
 const rim=new THREE.DirectionalLight(0x42bfff,2);rim.position.set(-5,3,-5);scene.add(rim);
 const accent=new THREE.DirectionalLight(0xff4cb8,1.1);accent.position.set(6,3,-4);scene.add(accent);
 return stage;
}
