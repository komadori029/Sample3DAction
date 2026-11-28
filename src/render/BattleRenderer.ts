import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
export class BattleRenderer {
 readonly renderer=new THREE.WebGLRenderer({antialias:true});
 private composer?:EffectComposer;
 private renderPass?:RenderPass;
 private bloom?:UnrealBloomPass;
 private output?:OutputPass;
 constructor(private scene:THREE.Scene,private camera:THREE.PerspectiveCamera){
  this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1;
  try{
   this.composer=new EffectComposer(this.renderer);
   this.renderPass=new RenderPass(scene,camera);this.composer.addPass(this.renderPass);
   this.bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.65,.45,.85);this.composer.addPass(this.bloom);
   this.output=new OutputPass();this.composer.addPass(this.output);
  }catch{this.disposeComposer();}
 }
 get domElement(){return this.renderer.domElement;}
 resize(w:number,h:number){this.renderer.setSize(w,h);this.composer?.setSize(w,h);}
 render(){if(this.composer){try{this.composer.render();return;}catch{this.disposeComposer();}}this.renderer.render(this.scene,this.camera);}
 private disposeComposer(){this.bloom?.dispose();this.output?.dispose();this.renderPass?.dispose();this.composer?.dispose();this.composer=undefined;this.bloom=undefined;this.output=undefined;this.renderPass=undefined;}
 dispose(){this.disposeComposer();this.renderer.dispose();this.renderer.forceContextLoss();}
}
