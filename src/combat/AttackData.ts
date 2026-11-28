export interface AttackData { damage:number; windup:number; duration:number; range:number; angle:number; color:number }
export const Attacks = {
 weak:{damage:10,windup:.15,duration:.45,range:2.1,angle:Math.PI*.40,color:0x45eaff},
 strong:{damage:25,windup:.45,duration:1,range:2.6,angle:Math.PI*.48,color:0x82ddff},
 enemy:{damage:30,windup:.8,duration:2,range:2.5,angle:Math.PI*.42,color:0xff315f}
} satisfies Record<string,AttackData>;
export class Attack {
 elapsed=0;
 private struck=false;
 constructor(readonly data:AttackData){}
 advance(dt:number){this.elapsed+=dt;const hit=!this.struck&&this.elapsed>=this.data.windup;if(hit)this.struck=true;return hit;}
 get done(){return this.elapsed>=this.data.duration;}
}
