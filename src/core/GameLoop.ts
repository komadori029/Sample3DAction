export class GameLoop {
 private last=0;
 start(update:(dt:number)=>void){
  document.addEventListener('visibilitychange',()=>{this.last=0;});
  const tick=(now:number)=>{
   const dt=this.last?Math.min(.05,Math.max(0,(now-this.last)/1000)):0;
   this.last=now;if(!document.hidden)update(dt);requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
 }
}
