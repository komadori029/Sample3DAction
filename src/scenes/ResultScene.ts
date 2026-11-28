import type {Game} from '../core/Game';
import type {Scene} from '../core/SceneManager';
import {Pad,type InputFrame} from '../input/GamepadInput';
export class ResultScene implements Scene {
  constructor(private game:Game,private win:boolean){}
  enter(){this.game.screen.innerHTML='<main class="menu result '+(this.win?'win':'lose')+'"><h1>'+(this.win?'WIN':'LOSE')+'</h1><p class="hint">× TO TITLE</p></main>';}
  update(_dt:number,p:InputFrame){if(p.pressed(Pad.cross)){this.game.audio.confirm();this.game.title();}}
  exit(){this.game.screen.replaceChildren();}
}
