import {BGM,type MusicMode} from './BGM';
export type VolumeKey='master'|'bgm'|'se';
const keys:VolumeKey[]=['master','bgm','se'];
export class AudioManager {
  private context?:AudioContext;
  private music?:BGM;
  private mode:MusicMode='title';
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
      this.apply();this.music=new BGM(c,this.bgm);this.music.setMode(this.mode);
    }
    await this.context.resume();this.music?.start();
  }
  setMusic(mode:MusicMode){this.mode=mode;this.music?.setMode(mode);}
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
  private noise(duration:number,frequency:number,volume:number){
    const c=this.context;if(!c||!this.se||c.state!=='running')return;
    const buffer=c.createBuffer(1,Math.ceil(c.sampleRate*duration),c.sampleRate),samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    const source=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),t=c.currentTime;
    source.buffer=buffer;filter.type='bandpass';filter.frequency.setValueAtTime(frequency,t);filter.frequency.exponentialRampToValueAtTime(Math.max(100,frequency*.25),t+duration);filter.Q.value=.8;
    gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.001,t+duration);
    source.connect(filter).connect(gain).connect(this.se);source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};source.start(t);
  }
  attack(heavy:boolean){this.tone(heavy?260:650,heavy?75:180,heavy?.22:.12);this.noise(heavy?.24:.12,heavy?1200:3000,.16);}
  hit(heavy=false){this.tone(180,48,.19);this.tone(heavy?930:1250,heavy?420:720,.11);this.noise(heavy?.25:.12,2400,.19);}
  dodge(){this.tone(390,110,.17);this.noise(.18,3400,.12);}
  jump(){this.tone(440,660,.15);}
  select(){this.tone(500,740,.07);}
  confirm(){this.tone(660,990,.12);}
}
