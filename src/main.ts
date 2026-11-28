import * as THREE from 'three';
import {GamepadInput} from './input/GamepadInput';
import {AudioManager} from './audio/AudioManager';
import './style.css';
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fc8e6);
const camera = new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,100);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x667755,2));
const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(4,8,5);scene.add(light);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshStandardMaterial({color:0x758d70}));
floor.rotation.x=-Math.PI/2;scene.add(floor,new THREE.GridHelper(30,30));
const player=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x3377cc}));
player.position.y=.5;scene.add(player);
const input=new GamepadInput(), audio=new AudioManager();
const status=document.querySelector<HTMLDivElement>('#status')!;
const button=document.querySelector<HTMLButtonElement>('#audio')!;
button.addEventListener('click',async()=>{try{await audio.enable();button.textContent='音声有効';}catch{button.textContent='音声有効化を再試行';}});
let last=performance.now(), velocity=0, fps=0;
renderer.setAnimationLoop((now)=>{
  const elapsed=Math.max(.001,(now-last)/1000), dt=Math.min(.05,elapsed);last=now;
  fps=fps*.95+(.05/elapsed);
  const p=input.read();
  player.position.x=THREE.MathUtils.clamp(player.position.x+p.x*5*dt,-14,14);
  player.position.z=THREE.MathUtils.clamp(player.position.z+p.z*5*dt,-14,14);
  if(p.jump && player.position.y<=.5){velocity=6;audio.jump();}
  velocity-=18*dt;player.position.y+=velocity*dt;
  if(player.position.y<.5){player.position.y=.5;velocity=0;}
  camera.position.set(player.position.x+5,7,player.position.z+8);camera.lookAt(player.position.x,.5,player.position.z);
  status.textContent='Gamepad: '+(p.connected?'Connected':'未接続（ボタンを押してください）')+' / FPS: '+Math.round(fps);
  renderer.render(scene,camera);
});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
