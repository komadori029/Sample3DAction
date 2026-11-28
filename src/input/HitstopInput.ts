import {Pad,type InputFrame} from './GamepadInput';
// Preserve action edges only until the next simulation frame; no recovery buffering.
export class HitstopInput {
 private pending=new Set<number>();
 capture(p:InputFrame){
  if(!p.connected){this.pending.clear();return;}
  for(const key of [Pad.cross,Pad.circle,Pad.square,Pad.triangle])if(p.pressed(key))this.pending.add(key);
 }
 consume(p:InputFrame):InputFrame{
  this.capture(p);const edges=new Set(this.pending);this.pending.clear();
  return {...p,pressed:i=>p.pressed(i)||edges.has(i)};
 }
}
