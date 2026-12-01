import type {MeshLambertMaterial} from 'three';

// One world-space field crosses every road seam. The soft penumbra moves at walking-cloud speed.
export function skyShadow(){
 const clock={value:0},amount={value:.075};
 function apply(material:MeshLambertMaterial){
  const previous=material.onBeforeCompile.bind(material),key=material.customProgramCacheKey();
  material.onBeforeCompile=(shader,renderer)=>{
   previous(shader,renderer);if(shader.uniforms.cloudTime)return;
   shader.uniforms.cloudTime=clock;shader.uniforms.cloudStrength=amount;
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 cloudGround;')
    .replace('#include <project_vertex>',`#include <project_vertex>
    vec4 cloudP=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      cloudP=instanceMatrix*cloudP;
    #endif
    cloudGround=(modelMatrix*cloudP).xz;`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 cloudGround; uniform float cloudTime;uniform float cloudStrength;')
    .replace('#include <color_fragment>',`#include <color_fragment>
    vec2 q=cloudGround*.193+vec2(.088,-.042)*cloudTime;
    q+=.27*vec2(sin(q.y*.69+q.x*.31),cos(q.x*.76));
    float shade=smoothstep(-.16,1.13,sin(q.x+.64*sin(q.y))+.55*cos(q.y*1.22+q.x*.63));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.35,.52,.76),shade*cloudStrength);`);
  };
  material.customProgramCacheKey=()=>key+'-skyprint';material.needsUpdate=true;
 }
 return {apply,update(t:number,night:number){clock.value=t;amount.value=.16*(1-night);}};
}
