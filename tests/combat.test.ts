import test from 'node:test';
import assert from 'node:assert/strict';
import {Object3D,Vector3} from 'three';
import {Attack,Attacks} from '../src/combat/AttackData';
import {inRange,separate,damageHP,resolveWinner} from '../src/combat/CombatSystem';
import {HitstopInput} from '../src/input/HitstopInput';
import {Pad,type InputFrame} from '../src/input/GamepadInput';
import {Movement} from '../src/config/GameConfig';
test('attack balance and single strike',()=>{
 assert.deepEqual(Object.values(Attacks).map(a=>[a.damage,a.windup,a.duration]),[[10,.15,.45],[25,.45,1],[30,.8,2]]);
 for(const data of Object.values(Attacks)){const a=new Attack(data);assert.equal(a.advance(data.windup/2),false);assert.equal(a.advance(data.windup/2),true);assert.equal(a.advance(data.duration),false);assert.equal(a.done,true);}
});
test('range, direction, height and rotation',()=>{
 const a=new Object3D(),b=new Object3D();b.position.set(0,0,2);assert.equal(inRange(a,b,Attacks.weak),true);
 b.position.z=-2;assert.equal(inRange(a,b,Attacks.weak),false);a.rotation.y=Math.PI;assert.equal(inRange(a,b,Attacks.weak),true);
 b.position.z=-2.2;assert.equal(inRange(a,b,Attacks.weak),false);b.position.set(0,1.2,-1);assert.equal(inRange(a,b,Attacks.strong),false);
});
test('separation at wall, corner and coincident position',()=>{
 for(const [x,z] of [[0,0],[14,0],[14,14],[-14,-14]]){
 const a=new Vector3(x,0,z),b=a.clone();separate(a,b);assert.ok(a.distanceTo(b)>=.9-1e-7);for(const p of [a,b])assert.ok(Math.abs(p.x)<=14&&Math.abs(p.z)<=14);
 }
 const a=new Vector3(14,0,0),b=new Vector3(13.8,0,0);separate(a,b);assert.ok(a.distanceTo(b)>=.9-1e-7);
 const c=new Vector3(0,2,0),d=new Vector3();separate(c,d);assert.equal(c.x,0);assert.equal(c.z,0);
});
test('damage and KO rules',()=>{assert.equal(damageHP(100,25),75);assert.equal(damageHP(10,30),0);assert.equal(resolveWinner(100,100),undefined);assert.equal(resolveWinner(1,0),true);assert.equal(resolveWinner(0,1),false);assert.equal(resolveWinner(0,0),false);});
const frame=(keys:number[]=[],connected=true):InputFrame=>({x:0,z:0,cameraX:0,cameraY:0,connected,pressed:i=>keys.includes(i),down:()=>false,released:()=>false,up:false,menuDown:false,left:false,right:false});
test('hitstop input consumed once and discarded on disconnect',()=>{const b=new HitstopInput();b.capture(frame([Pad.square]));b.capture(frame([Pad.circle]));const p=b.consume(frame());assert.ok(p.pressed(Pad.square)&&p.pressed(Pad.circle));assert.equal(b.consume(frame()).pressed(Pad.square),false);b.capture(frame([Pad.cross]));b.capture(frame([],false));assert.equal(b.consume(frame()).pressed(Pad.cross),false);});
test('movement balance unchanged',()=>{assert.equal(Movement.speed,5);assert.equal(Movement.jumpSpeed,8);assert.equal(Movement.dodgeDuration,.45);assert.equal(Movement.invulnerableDuration,.25);});
