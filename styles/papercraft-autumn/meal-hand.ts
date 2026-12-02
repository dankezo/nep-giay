import type {Material} from 'three';

// The same deformation is used in the visible pass and in the shadow pass.
export function animateMealHand(material:Material, clock:{value:number}){
 const previous=material.onBeforeCompile;
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  shader.uniforms.mealTime=clock;
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
    attribute vec3 mealHand;
    uniform float mealTime;
    mat2 mealRotation(){
      float offset=dot(instanceMatrix[3].xz,vec2(.71,.37));
      float lift=smoothstep(.30,.95,sin(mealTime*1.52+offset));
      float angle=mealHand.x*lift*-.72;
      float c=cos(angle),s=sin(angle);
      return mat2(c,s,-s,c);
    }`)
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal.yz=mealRotation()*objectNormal.yz;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.yz=mealHand.yz+mealRotation()*(transformed.yz-mealHand.yz);');
 };
 material.customProgramCacheKey=()=>'street-meal-hand-v1';
}
