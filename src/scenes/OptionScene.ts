import type {Game} from '../core/Game';
import type {Scene} from '../core/SceneManager';
import type {VolumeKey} from '../audio/AudioManager';
import {Pad,type InputFrame} from '../input/GamepadInput';
const keys:VolumeKey[]=['master','bgm','se'];
const labels=['MASTER','BGM','SE'];
export class OptionScene implements Scene {
  private selected=0;
  constructor(private game:Game){}
  enter(){
    this.game.screen.innerHTML='<main class="menu"><p class="eyebrow">AUDIO SETTINGS</p><h1>OPTION</h1><div id="options" class="choices"></div><p class="hint">↑↓ 選択　←→ 音量調整　○ 戻る / × BACK決定</p><p class="hint">BGMは後のフェーズで実装予定。音量設定は自動保存。</p></main>';this.paint();
  }
  private paint(){
    this.game.screen.querySelector('#options')!.innerHTML=keys.map((k,i)=>'<div class="choice volume '+(i===this.selected?'selected':'')+'"><span>'+labels[i]+'</span><meter min="0" max="100" value="'+this.game.audio.volumes[k]+'"></meter><span>'+this.game.audio.volumes[k]+'%</span></div>').join('')+'<div class="choice '+(this.selected===3?'selected':'')+'">BACK</div>';
  }
  update(_dt:number,p:InputFrame){
    if(p.pressed(Pad.circle)||(this.selected===3&&p.pressed(Pad.cross))){this.game.audio.confirm();this.game.title();return;}
    if(p.up||p.menuDown){this.selected=(this.selected+(p.up?3:1))%4;this.game.audio.select();this.paint();}
    if(this.selected<3&&(p.left||p.right)){const k=keys[this.selected];this.game.audio.setVolume(k,this.game.audio.volumes[k]+(p.right?10:-10));this.game.audio.select();this.paint();}
  }
  exit(){this.game.screen.replaceChildren();}
}
