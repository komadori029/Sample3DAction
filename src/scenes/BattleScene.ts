import * as THREE from 'three';
import type {Game} from '../core/Game';
import type {Scene} from '../core/SceneManager';
import {Pad,type InputFrame} from '../input/GamepadInput';
import {Player} from '../characters/Player';
import {CharacterModel} from '../characters/CharacterModel';
import {ThirdPersonCamera} from '../camera/ThirdPersonCamera';
export class BattleScene implements Scene {
  private scene=new THREE.Scene();
  private view=new ThirdPersonCamera();
  private renderer?:THREE.WebGLRenderer;
  private player=new Player();
  private enemy=new CharacterModel(true);
  private fps=60;
  constructor(private game:Game){}
  enter(){
    this.game.screen.innerHTML='<div id="battle-hud"><strong>PHASE 3 / CHARACTER TEST</strong><p>Lスティック 移動　Rスティック カメラ</p><p>× ジャンプ　○ 回避</p><p>仮操作：□ WIN　△ LOSE　OPTIONS タイトル</p><p>敵は静止・攻撃判定なし</p><span id="fps"></span></div>';
    this.scene.background=new THREE.Color(0x10182b);
    this.scene.add(new THREE.HemisphereLight(0xe6f6ff,0x556677,2));
    const light=new THREE.DirectionalLight(0xffffff,2.4);light.position.set(4,8,5);this.scene.add(light);
    const rim=new THREE.DirectionalLight(0x60bfff,1.2);rim.position.set(-5,3,-5);this.scene.add(rim);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshStandardMaterial({color:0x283747}));
    floor.rotation.x=-Math.PI/2;floor.position.y=-.01;
    this.scene.add(floor,new THREE.GridHelper(30,30,0x42d8ec,0x25566d));
    this.player.position.set(0,0,3);this.player.model.root.rotation.y=Math.PI;
    this.enemy.root.position.set(0,0,-3);
    this.scene.add(this.player.model.root,this.enemy.root);
    for(const root of [this.player.model.root,this.enemy.root]){
      const shadow=new THREE.Mesh(new THREE.CircleGeometry(.55,24),new THREE.MeshBasicMaterial({color:0x080d19,transparent:true,opacity:.5,depthWrite:false}));
      shadow.rotation.x=-Math.PI/2;shadow.position.y=.012;this.scene.add(shadow);
      shadow.name=root===this.player.model.root?'player-shadow':'enemy-shadow';
    }
    this.view.reset(this.player.position);
    try{this.renderer=new THREE.WebGLRenderer({antialias:true});this.renderer.setPixelRatio(Math.min(devicePixelRatio,2));this.game.screen.prepend(this.renderer.domElement);this.resize();}
    catch{this.game.screen.querySelector('#battle-hud')!.insertAdjacentHTML('beforeend','<p>WebGL初期化失敗。OPTIONSでタイトルに戻る。</p>');}
  }
  update(dt:number,p:InputFrame){
    if(p.pressed(9)){this.game.title();return;}
    if(p.pressed(Pad.square)){this.game.result(true);return;}
    if(p.pressed(Pad.triangle)){this.game.result(false);return;}
    this.view.input(dt,p);
    const action=this.player.update(dt,p,this.view.yaw);
    if(action.jumped)this.game.audio.jump();
    if(action.dodged)this.game.audio.select();
    this.enemy.animate(dt,'idle');
    for(const [name,root] of [['player-shadow',this.player.model.root],['enemy-shadow',this.enemy.root]] as const){
      const shadow=this.scene.getObjectByName(name);if(shadow){shadow.position.x=root.position.x;shadow.position.z=root.position.z;}
    }
    this.view.follow(dt,this.player.position);
    if(dt>0)this.fps=this.fps*.95+.05/dt;
    const hud=this.game.screen.querySelector('#fps');if(hud)hud.textContent='FPS (approx): '+Math.round(this.fps)+' / '+this.player.pose.toUpperCase()+(this.player.invulnerable?' / I-FRAME':'');
    this.renderer?.render(this.scene,this.view.camera);
  }
  resize(){this.view.resize(innerWidth,innerHeight);this.renderer?.setSize(innerWidth,innerHeight);}
  exit(){
    const materials=new Set<THREE.Material>();
    this.scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.LineSegments){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});
    materials.forEach(m=>m.dispose());this.renderer?.dispose();this.renderer?.forceContextLoss();this.game.screen.replaceChildren();
  }
}
