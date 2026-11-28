export class AudioManager {
  private context?: AudioContext;
  async enable() { this.context ??= new AudioContext(); await this.context.resume(); }
  jump() {
    const c = this.context;
    if (!c || c.state !== 'running') return;
    const o=c.createOscillator(), g=c.createGain(), t=c.currentTime;
    o.frequency.setValueAtTime(440,t); o.frequency.exponentialRampToValueAtTime(660,t+.12);
    g.gain.setValueAtTime(.08,t); g.gain.exponentialRampToValueAtTime(.001,t+.15);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t+.16);
    o.onended=()=>{o.disconnect();g.disconnect();};
  }
}
