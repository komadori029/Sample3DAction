export interface InputFrame {
  x: number; z: number; cameraX: number; cameraY: number;
  connected: boolean;
  down: (index: number) => boolean;
  pressed: (index: number) => boolean;
  released: (index: number) => boolean;
  up: boolean; menuDown: boolean; left: boolean; right: boolean;
}
export const Pad = { cross:0, circle:1, square:2, triangle:3, up:12, down:13, left:14, right:15 } as const;
function stick(x:number,z:number):[number,number] {
  const length=Math.hypot(x,z);
  if(length<.18) return [0,0];
  const scale=Math.min(1,(length-.18)/.82)/length;
  return [x*scale,z*scale];
}
export class GamepadInput {
  private previous:boolean[]=[];
  private directions:boolean[]=[];
  private index:number|undefined;
  read():InputFrame {
    const pads=Array.from(navigator.getGamepads?.()??[]);
    const pad=pads.find(p=>p?.connected && p.mapping==='standard' && p.index===this.index) ?? pads.find(p=>p?.connected && p.mapping==='standard');
    const [x,z]=stick(pad?.axes[0]??0,pad?.axes[1]??0);
    const [cameraX,cameraY]=stick(pad?.axes[2]??0,pad?.axes[3]??0);
    const buttons=Array.from(pad?.buttons??[],b=>b.pressed);
    const dirs=[z<-.5||!!buttons[12],z>.5||!!buttons[13],x<-.5||!!buttons[14],x>.5||!!buttons[15]];
    const same=!!pad && this.index===pad.index;
    const old=this.previous, oldDirs=this.directions;
    const edges=dirs.map((v,i)=>same&&v&&!oldDirs[i]);
    this.previous=buttons;this.directions=dirs;this.index=pad?.index;
    return {x,z,cameraX,cameraY,connected:!!pad,down:i=>!!buttons[i],pressed:i=>same&&!!buttons[i]&&!old[i],released:i=>same&&!buttons[i]&&!!old[i],up:edges[0],menuDown:edges[1],left:edges[2],right:edges[3]};
  }
}
