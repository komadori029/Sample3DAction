import * as THREE from 'three';
import {MaxHP} from '../combat/CombatSystem';
export class BattleHUD {
 private playerBar:HTMLDivElement;private enemyBar:HTMLDivElement;private enemyWrap:HTMLDivElement;private hp:HTMLSpanElement;private debug:HTMLDivElement;
 private lastPlayer=-1;private lastEnemy=-1;private projected=new THREE.Vector3();
 constructor(private screen:HTMLElement,debug=false){
  screen.insertAdjacentHTML('beforeend','<div id="battle-hud"><div class="hp-label">PLAYER <span id="player-hp"></span></div><div class="hp-track"><div id="player-fill"></div></div><p>□ 弱攻撃　△ 強攻撃　○ 回避　× ジャンプ</p><p>OPTIONS タイトル</p><div id="battle-debug"></div></div><div id="enemy-hp" class="hp-track"><div id="enemy-fill"></div></div>');
  this.playerBar=screen.querySelector('#player-fill')!;this.enemyBar=screen.querySelector('#enemy-fill')!;this.enemyWrap=screen.querySelector('#enemy-hp')!;this.hp=screen.querySelector('#player-hp')!;this.debug=screen.querySelector('#battle-debug')!;this.debug.hidden=!debug;
 }
 update(player:number,enemy:number,root:THREE.Object3D,camera:THREE.Camera,debug:string){
  if(player!==this.lastPlayer){this.playerBar.style.width=(player/MaxHP*100)+'%';this.hp.textContent=player+' / '+MaxHP;this.lastPlayer=player;}
  if(enemy!==this.lastEnemy){this.enemyBar.style.width=(enemy/MaxHP*100)+'%';this.lastEnemy=enemy;}
  if(!this.debug.hidden&&this.debug.textContent!==debug)this.debug.textContent=debug;
  const v=this.projected.copy(root.position);v.y+=2.35;v.project(camera);
  const visible=v.z>=-1&&v.z<=1&&Math.abs(v.x)<1&&Math.abs(v.y)<1;
  this.enemyWrap.style.display=visible?'block':'none';
  if(visible){this.enemyWrap.style.left=((v.x+1)*50)+'%';this.enemyWrap.style.top=((1-v.y)*50)+'%';}
 }
}
