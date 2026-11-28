import {GamepadInput} from '../input/GamepadInput';
import {AudioManager} from '../audio/AudioManager';
import {SceneManager} from './SceneManager';
import {GameLoop} from './GameLoop';
import {TitleScene} from '../scenes/TitleScene';
import {OptionScene} from '../scenes/OptionScene';
import {BattleScene} from '../scenes/BattleScene';
import {ResultScene} from '../scenes/ResultScene';
export class Game {
  readonly audio=new AudioManager();
  readonly screen=document.querySelector<HTMLDivElement>('#screen')!;
  private readonly input=new GamepadInput();
  private readonly scenes=new SceneManager();
  private readonly loop=new GameLoop();
  private started=false;
  start(){
    if(this.started)return;this.started=true;
    const button=document.querySelector<HTMLButtonElement>('#audio')!;
    button.addEventListener('click',async()=>{try{await this.audio.enable();button.textContent=this.audio.enabled?'音声有効':'音声を有効化';}catch{button.textContent='音声有効化を再試行';}});
    const connection=document.querySelector<HTMLSpanElement>('#connection')!;
    addEventListener('resize',()=>this.scenes.resize());
    this.title();
    this.loop.start(dt=>{const p=this.input.read();const label=p.connected?'CONTROLLER CONNECTED':'コントローラーのボタンを押してください';if(connection.textContent!==label)connection.textContent=label;this.scenes.update(dt,p);});
  }
  title(){this.audio.setMusic('title');this.scenes.change(new TitleScene(this));}
  option(){this.scenes.change(new OptionScene(this));}
  battle(){this.audio.setMusic('battle');this.scenes.change(new BattleScene(this));}
  result(win:boolean){this.audio.setMusic(win?'win':'lose');this.scenes.change(new ResultScene(this,win));}
}
