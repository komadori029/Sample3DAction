import type {InputFrame} from '../input/GamepadInput';
export interface Scene {
  enter():void;
  update(dt:number,input:InputFrame):void;
  exit():void;
  resize?():void;
}
export class SceneManager {
  private current?:Scene;
  change(next:Scene){this.current?.exit();this.current=next;next.enter();}
  update(dt:number,input:InputFrame){this.current?.update(dt,input);}
  resize(){this.current?.resize?.();}
}
