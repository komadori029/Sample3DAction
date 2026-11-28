export type MusicMode='title'|'battle'|'win'|'lose';
export class BGM {
 private mode:MusicMode='title';
 private step=0;private next=0;
 private timer?:number;
 private voices=new Set<OscillatorNode>();
 constructor(private context:AudioContext,private output:GainNode){}
 start(){if((this.mode==='win'||this.mode==='lose')&&this.step>=4)return;if(this.timer===undefined){this.next=this.context.currentTime+.05;this.timer=window.setInterval(()=>this.schedule(),40);this.schedule();}}
 setMode(mode:MusicMode){if(mode===this.mode)return;this.mode=mode;for(const o of this.voices){try{o.stop();}catch{}}this.step=0;this.next=this.context.currentTime+.035;this.start();}
 private note(midi:number,time:number,length:number,volume:number,type:OscillatorType='sine',cutoff=1200){
  const c=this.context,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();
  o.type=type;o.frequency.value=440*Math.pow(2,(midi-69)/12);f.type='lowpass';f.frequency.value=cutoff;
  g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(volume,time+.015);g.gain.exponentialRampToValueAtTime(.0001,time+length);
  o.connect(f).connect(g).connect(this.output);this.voices.add(o);o.onended=()=>{this.voices.delete(o);o.disconnect();f.disconnect();g.disconnect();};o.start(time);o.stop(time+length+.02);
 }
 private schedule(){
  const c=this.context;if(c.state!=='running')return;
  if(this.next<c.currentTime)this.next=c.currentTime+.025;
  const battle=this.mode==='battle',interval=60/(battle?132:92)/2;
  while(this.next<c.currentTime+.16){
   const t=this.next,s=this.step++,i=s%16;
   if(this.mode==='win'||this.mode==='lose'){
    if(s>=4){if(this.timer!==undefined)window.clearInterval(this.timer);this.timer=undefined;return;}
    const notes=this.mode==='win'?[60,67,72,76]:[60,55,51,48];
    if(s<notes.length)this.note(notes[s],t,s===3?.85:.30,.075,'triangle');
   }else{
    const roots=[36,36,39,34],root=roots[Math.floor(s/16)%4];
    if(battle||i%2===0)this.note(root+(i%8===6?12:0),t,interval*.85,battle?.095:.055,'sawtooth',battle?500:300);
    if(i%4===0){for(const n of [root+24,root+27,root+31])this.note(n,t,interval*3.7,.018,'triangle');}
    const arp=[0,7,12,7,3,10,15,10];
    if(battle||i%2===1)this.note(root+36+arp[i%8],t,interval*.78,battle?.038:.026,'triangle',2000);
    if(battle&&i%2===0)this.note(i%4===0?28:42,t,.09,.09,'sine');
   }
   this.next+=interval;
  }
 }
}
