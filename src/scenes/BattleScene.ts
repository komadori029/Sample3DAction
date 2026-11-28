import * as THREE from 'three';
import type {Game} from '../core/Game';
import type {Scene} from '../core/SceneManager';
import {HitstopInput} from '../input/HitstopInput';
import type {InputFrame} from '../input/GamepadInput';
import {Player} from '../characters/Player';
import {EnemyAI} from '../characters/EnemyAI';
import {ThirdPersonCamera} from '../camera/ThirdPersonCamera';
import {inRange,separate,damageHP,resolveWinner} from '../combat/CombatSystem';
import type {AttackData} from '../combat/AttackData';
import {EffectManager} from '../effects/EffectManager';
import {BattleHUD} from '../ui/BattleHUD';
import {createCyberpunkStage} from '../stage/CyberpunkStage';
import {BattleRenderer} from '../render/BattleRenderer';
export class BattleScene implements Scene {
 private scene=new THREE.Scene();
 private view=new ThirdPersonCamera();
 private renderer?:BattleRenderer;
 private hitstop=0;
 private shake=0;
 private ghostTimer=0;
 private player=new Player();
 private enemy=new EnemyAI();
 private effects=new EffectManager(this.scene);
 private hud?:BattleHUD;
 private readonly debug=new URLSearchParams(location.search).has('debug');
 private inputBuffer=new HitstopInput();
 private fps=60;
 private resultTime=0;
 private winner?:boolean;
 constructor(private game:Game){}
 enter(){
  this.hud=new BattleHUD(this.game.screen,this.debug);
  createCyberpunkStage(this.scene);
  this.player.position.set(0,0,3);this.player.model.root.rotation.y=Math.PI;
  this.enemy.position.set(0,0,-3);
  this.scene.add(this.player.model.root,this.enemy.model.root);
  for(const name of ['player-shadow','enemy-shadow']){
   const shadow=new THREE.Mesh(new THREE.CircleGeometry(.55,24),new THREE.MeshBasicMaterial({color:0x080d19,transparent:true,opacity:.5,depthWrite:false}));
   shadow.rotation.x=-Math.PI/2;shadow.position.y=.012;shadow.name=name;this.scene.add(shadow);
  }
  this.view.reset(this.player.position);
  try{this.renderer=new BattleRenderer(this.scene,this.view.camera);this.game.screen.prepend(this.renderer.domElement);this.resize();}
  catch{this.game.screen.querySelector('#battle-hud')!.insertAdjacentHTML('beforeend','<p>WebGL初期化失敗。OPTIONSでタイトルに戻る。</p>');}
 }
 private strike(from:THREE.Object3D,to:THREE.Object3D,data:AttackData,immune:boolean){
  this.effects.slash(from,data);this.game.audio.attack(data.damage>10);
  if(immune||!inRange(from,to,data))return false;
  const heavy=data.damage>10;this.effects.hit(to.position,heavy);this.game.audio.hit(heavy);this.hitstop=Math.max(this.hitstop,heavy?.09:.04);this.shake=Math.max(this.shake,heavy?.14:.065);return true;
 }
 update(dt:number,p:InputFrame){
  if(p.pressed(9)){this.game.title();return;}
  const frozen=Math.min(dt,this.hitstop);this.hitstop=Math.max(0,this.hitstop-dt);const simDt=dt-frozen;
  if(this.winner!==undefined){
   this.resultTime+=dt;
   if(this.resultTime>=.65){this.game.result(this.winner);return;}
  }else if(simDt<=0){this.inputBuffer.capture(p);
  }else{
   this.view.input(simDt,p);
   const action=this.player.update(simDt,this.inputBuffer.consume(p),this.view.yaw);
   if(action.jumped)this.game.audio.jump();if(action.dodged){this.game.audio.dodge();this.ghostTimer=0;}
   if(this.player.pose==='dodge'){this.ghostTimer-=simDt;if(this.ghostTimer<=0){this.effects.dodge(this.player.model.root);this.ghostTimer=.065;}}
   const enemyHit=this.enemy.update(simDt,this.player.position);
   separate(this.player.position,this.enemy.position);
   const playerHit=action.hit&&this.strike(this.player.model.root,this.enemy.model.root,action.hit,false);
   const received=enemyHit&&this.strike(this.enemy.model.root,this.player.model.root,enemyHit,this.player.invulnerable);
   if(playerHit&&action.hit)this.enemy.hp=damageHP(this.enemy.hp,action.hit.damage);
   if(received&&enemyHit)this.player.hp=damageHP(this.player.hp,enemyHit.damage);
   this.winner=resolveWinner(this.player.hp,this.enemy.hp);
  }
  if(this.winner===undefined&&this.enemy.attack&&this.enemy.state==='WINDUP'){const a=this.enemy.attack;this.effects.telegraph(this.enemy.model.root,a.data,Math.min(1,a.elapsed/a.data.windup));}else this.effects.clearTelegraph();
  this.effects.update(dt);
  for(const [name,root] of [['player-shadow',this.player.model.root],['enemy-shadow',this.enemy.model.root]] as const){
   const shadow=this.scene.getObjectByName(name);if(shadow){shadow.position.x=root.position.x;shadow.position.z=root.position.z;}
  }
  this.view.follow(dt,this.player.position);
  this.shake=Math.max(0,this.shake-dt*.65);if(this.shake>0){this.view.camera.position.x+=(Math.random()-.5)*this.shake;this.view.camera.position.y+=(Math.random()-.5)*this.shake;}
  this.view.camera.updateMatrixWorld();
  if(this.debug&&dt>0)this.fps=this.fps*.95+.05/dt;
  this.hud?.update(this.player.hp,this.enemy.hp,this.enemy.model.root,this.view.camera,'FPS '+Math.round(this.fps)+' / '+this.player.pose.toUpperCase()+(this.player.invulnerable?' / I-FRAME':'')+' / ENEMY '+this.enemy.state);
  this.renderer?.render();
 }
 resize(){this.view.resize(innerWidth,innerHeight);this.renderer?.resize(innerWidth,innerHeight);}
 exit(){
  this.effects.dispose();const materials=new Set<THREE.Material>();const geometries=new Set<THREE.BufferGeometry>();
  this.scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.LineSegments){geometries.add(o.geometry);if(o instanceof THREE.InstancedMesh)o.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});
  geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());this.renderer?.dispose();this.game.screen.replaceChildren();
 }
}
