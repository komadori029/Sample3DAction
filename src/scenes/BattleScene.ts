import * as THREE from 'three';
import type {Game} from '../core/Game';
import type {Scene} from '../core/SceneManager';
import {Pad,type InputFrame} from '../input/GamepadInput';
export class BattleScene implements Scene {
  private scene=new THREE.Scene();
  private camera=new THREE.PerspectiveCamera(55,1,.1,100);
  private renderer?:THREE.WebGLRenderer;
  private player=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x3377cc}));
  private velocity=0;
  constructor(private game:Game){}
  enter(){
    this.game.screen.innerHTML='<div id="battle-hud"><strong>PHASE 2 / BATTLE TEST</strong><p>Lスティック 移動　× ジャンプ</p><p>仮操作：□ WIN　△ LOSE　○ タイトル</p><p>戦闘・人型モデルは未実装</p><span id="fps"></span></div>';
    this.scene.background=new THREE.Color(0x10182b);
    this.scene.add(new THREE.HemisphereLight(0xffffff,0x667755,2));
    const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(4,8,5);this.scene.add(light);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshStandardMaterial({color:0x283747}));
    floor.rotation.x=-Math.PI/2;floor.position.y=-.01;
    this.scene.add(floor,new THREE.GridHelper(30,30,0x42d8ec,0x25566d));
    this.player.position.set(0,.5,0);this.scene.add(this.player);
    try{this.renderer=new THREE.WebGLRenderer({antialias:true});this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.game.screen.prepend(this.renderer.domElement);this.resize();}
    catch{this.game.screen.querySelector('#battle-hud')!.insertAdjacentHTML('beforeend','<p>WebGL初期化失敗。○でタイトルに戻る。</p>');}
  }
  update(dt:number,p:InputFrame){
    if(p.pressed(Pad.circle)){this.game.title();return;}
    if(p.pressed(Pad.square)){this.game.result(true);return;}
    if(p.pressed(Pad.triangle)){this.game.result(false);return;}
    this.player.position.x=THREE.MathUtils.clamp(this.player.position.x+p.x*5*dt,-14,14);
    this.player.position.z=THREE.MathUtils.clamp(this.player.position.z+p.z*5*dt,-14,14);
    if(p.pressed(Pad.cross)&&this.player.position.y<=.5){this.velocity=6;this.game.audio.jump();}
    this.velocity-=18*dt;this.player.position.y+=this.velocity*dt;
    if(this.player.position.y<.5){this.player.position.y=.5;this.velocity=0;}
    this.camera.position.set(this.player.position.x+5,7,this.player.position.z+8);this.camera.lookAt(this.player.position.x,.5,this.player.position.z);
    const fps=this.game.screen.querySelector('#fps');if(fps)fps.textContent='FPS (approx): '+Math.round(1/Math.max(.001,dt));
    this.renderer?.render(this.scene,this.camera);
  }
  resize(){this.camera.aspect=innerWidth/innerHeight;this.camera.updateProjectionMatrix();this.renderer?.setSize(innerWidth,innerHeight);}
  exit(){
    this.scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.LineSegments){o.geometry.dispose();const m=o.material;for(const item of Array.isArray(m)?m:[m])item.dispose();}});
    this.renderer?.dispose();this.renderer?.forceContextLoss();this.game.screen.replaceChildren();
  }
}
