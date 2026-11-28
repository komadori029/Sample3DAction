export type VolumeKey='master'|'bgm'|'se';
const keys:VolumeKey[]=['master','bgm','se'];
export class AudioManager {
  private context?:AudioContext;
  private master?:GainNode;
  private bgm?:GainNode;
  private se?:GainNode;
  readonly volumes:Record<VolumeKey,number>={master:80,bgm:70,se:80};
  constructor(){
    try {
      const stored=JSON.parse(localStorage.getItem('sample3daction.volumes')??'{}');
      for(const k of keys) if(typeof stored[k]==='number'&&Number.isFinite(stored[k])) this.volumes[k]=Math.max(0,Math.min(100,stored[k]));
    }catch{/* storage unavailable */}
  }
  get enabled(){return this.context?.state==='running';}
  async enable(){
    if(!this.context){
      const c=this.context=new AudioContext();
      this.master=c.createGain();this.bgm=c.createGain();this.se=c.createGain();
      this.bgm.connect(this.master);this.se.connect(this.master);this.master.connect(c.destination);
      this.apply();
    }
    await this.context.resume();
  }
  setVolume(key:VolumeKey,value:number){
    this.volumes[key]=Math.max(0,Math.min(100,value));this.apply();
    try{localStorage.setItem('sample3daction.volumes',JSON.stringify(this.volumes));}catch{/* storage unavailable */}
  }
  private apply(){
    for(const k of keys){const node=this[k];if(node) node.gain.value=this.volumes[k]/100;}
  }
  private tone(from:number,to:number,duration:number){
    const c=this.context;if(!c||c.state!=='running'||!this.se)return;
    const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;
    o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);
    g.gain.setValueAtTime(.1,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);
    o.connect(g).connect(this.se);o.start(t);o.stop(t+duration);o.onended=()=>{o.disconnect();g.disconnect();};
  }
  attack(heavy:boolean){this.tone(heavy?260:650,heavy?75:180,heavy?.22:.12);}
  hit(){this.tone(180,48,.19);}
  jump(){this.tone(440,660,.15);}
  select(){this.tone(500,740,.07);}
  confirm(){this.tone(660,990,.12);}
}
