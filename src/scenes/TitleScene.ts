import type {Game} from '../core/Game';
import type {Scene} from '../core/SceneManager';
import {Pad,type InputFrame} from '../input/GamepadInput';
export class TitleScene implements Scene {
  private selected=0;
  constructor(private game:Game){}
  enter(){
    this.game.screen.innerHTML='<main class="menu"><p class="eyebrow">CYBER DUEL / DEVELOPMENT BUILD</p><h1>Sample3DAction</h1><div class="choices"><div class="choice">GAME START</div><div class="choice">OPTION</div></div><section class="controls"><span>□ 弱攻撃</span><span>△ 強攻撃</span><span>○ 回避</span><span>× ジャンプ</span><span>Lスティック 移動</span><span>Rスティック カメラ</span></section><p class="hint">方向キー / Lスティック 選択　× 決定</p><p class="hint">開発中：現在は人型モデル・移動・カメラ・ジャンプ・回避のテスト</p></main>';
    this.paint();
  }
  private paint(){this.game.screen.querySelectorAll('.choice').forEach((e,i)=>e.classList.toggle('selected',i===this.selected));}
  update(_dt:number,p:InputFrame){
    if(p.up||p.menuDown){this.selected=1-this.selected;this.paint();this.game.audio.select();}
    if(p.pressed(Pad.cross)){this.game.audio.confirm();if(this.selected===0)this.game.battle();else this.game.option();}
  }
  exit(){this.game.screen.replaceChildren();}
}
