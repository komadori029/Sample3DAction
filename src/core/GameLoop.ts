export class GameLoop {
  private last=0;
  start(update:(dt:number)=>void){
    const tick=(now:number)=>{
      const dt=this.last?Math.min(.05,Math.max(0,(now-this.last)/1000)):0;
      this.last=now;update(dt);requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
